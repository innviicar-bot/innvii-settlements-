# Innvii Settlement System — project guide for Claude

Internal web app for Innvii (peer-to-peer car rental, Egypt) to prepare, review, approve and send
renter deposit settlements, track delivery/pickup profit, owner payouts and courier custody.
The owner is Sherif (founder). He is not a developer: talk to him in Egyptian Arabic, briefly, and
explain anything he must click step by step with links.

## Live system
- Production: https://innvii-settlements.pages.dev — Cloudflare Pages deploys `main` automatically on every push (about 1 minute). Other branches get preview URLs.
- Database and login: Firebase project `innvii-settlements` (Firestore + Email/Password auth). Config is embedded in `js/app.js` (`FB_EMBED`); a Firebase web config is public by design, security lives in the rules.
- Admin account: innviicar@gmail.com.

## Files
- `index.html` — page shell only.
- `js/app.js` — the whole app (vanilla JS, no build step). The pure calculation code sits between `/*CALC-START*/` and `/*CALC-END*/`; keep it free of DOM and Firebase so the tests can load it.
- `css/app.css` — styles. Brand: yellow `#FFC800` and black; font IBM Plex Sans Arabic; RTL Arabic first.
- `assets/` — icons and login image. `manifest.webmanifest` — home-screen install.
- `firestore.rules` — security rules. The app also carries the same rules as the `RULES` template in `js/app.js` (Settings → "copy updated rules"). Change both together, and remember rules only take effect after they are published in the Firebase console (Firestore → Rules → Publish).
- `tests/calc.test.mjs` — run `node --test tests/*.test.mjs` before every push. Add a test for every change to money logic.
- `scripts/backup.mjs`, `scripts/restore.mjs`, `.github/workflows/backup.yml` — daily backup (see README).
- `sw.js` + `scripts/notify.mjs` + `.github/workflows/notify.yml` — delivery schedule push notifications (hourly). VAPID keys are derived from the service-account key; the public key is written to Firestore `config/push`. Collections: `tasks` (schedule), `push` (device subscriptions), `dir` (directory of renters, owners and cars: saved automatically from settlements, the schedule and courier entries; first-letter search fills the related fields; managed in Settings).

## Roles
admin (everything + users/settings) · reviewer (approves, can edit after approval) · accountant (prepares, sends to reviewer, edits courier entries) · courier (only own records: one record per booking with odometer readings + photos for 4 stages and request expenses, plus optional accident and damage reports (description + up to 6 photos each, camera or gallery; shown to accounting in the matching settlement section with «أضف للتسوية»); status open → done when the courier presses «اكتملت المهمة بنجاح» (locked for the courier, push to staff); staff can return it (status returned + note, push to courier); the courier's next save locks it again).

## Business rules (do not change without Sherif)
- All amounts are whole pounds (round to nearest; stored in piasters internally).
- Mileage: 150 km allowed per rental day; extra km = 0.5% of the daily rate.
- Rental day = 24 h from pickup.
- Late return: up to 4 hours at 150 EGP/hour, a new hour counts only after more than 30 minutes; more than 4 hours = a full day at the daily rate; each full 24 h late = one day. A manual amount overrides.
- Downtime: max 14 chargeable days in total.
- Accident with remaining paid rental days: chargeable downtime (max 14) is covered by those days; surplus days × daily rate are credited to the renter ("amounts paid and credited"), missing days × rate are charged. Extra accident expenses (towing…) are charged in full. A settlement with an accident prints as a letter in three parts: amounts paid and credited, accident expenses, net settlement.
- Final deposit settlement after 14 working days (Sun–Thu).
- Owner share: wash, fuel difference, damages, accidents, fines in full; mileage and late return after Innvii's per-owner commission (e.g. 20% or 23%); courier tip and other charges are not the owner's. Courier expenses on the owner side are deducted from owner dues.
- Delivery/pickup: revenue minus courier expenses (tip, fuel for out-of-governorate, tolls, transport) = company profit; each request counts in the month it starts.
- Settlements are identified by booking (request) number; the STL-… id is internal only.
- Courier entries link to settlements by booking number (normalised: spaces and # ignored, upper case). A courier entry for a booking with no settlement shows the accountant a "new requests from couriers" list.
- Delivery schedule: staff assign each delivery/pickup (booking, type, Cairo date-time, place, courier). A request has a delivery leg and a pickup leg (same courier by default, can differ), plus renter name. The courier gets a push when assigned and 24 h before each leg; the courier is optional at creation (staff are alerted 24 h before a slot that still has no courier); staff get an alert if 3 h after the slot there is no odometer reading. iPhone push works only after Add to Home Screen (iOS 16.4+).
- Job order upload (schedule form «📄 ارفع أمر الشغل»): PDF text via pdf.js, photo via Tesseract OCR (both CDN, loaded on first use); `parseJob` (calc block, tested) reads owner/renter name+phone, car, colour, plate, trip start/end, pickup/drop-off from label positions; booking number comes from the file name. The extra data is saved on the task (`info`, editable in the form under «بيانات أمر الشغل»), shown to the courier as a card inside the request (`jobCard`), and fills empty settlement fields (renter, phone, car, plate, start/end, owner, phone, commission from the directory) when the accountant types the booking number or starts from a courier request (`jobFill`). Flow: reviewer creates the request from the job order → courier works it → accountant → reviewer. Old bookings without a job order: the courier opens the request by booking number himself. Changing a task's courier stores `prevCourier`; the hourly job tells that courier the request was taken from them, and the new courier gets the normal assignment push.
- Courier menu: «المهام» (filter in the horizontal sub-bar: ريكوستاتي / محولة بالكامل / محولة لإكمالها, then the request cards and the record form), «العهدة» (balance and history, `renderMyCust`), settings, logout.
- Courier transfers: the courier sees one short card per request (booking, renter, owner, delivery and pickup dates; details inside). «حوّل لزميل» always moves the whole request (both legs) to the chosen courier. If the delivery reading (rOut) is not recorded yet it is «محول بالكامل» (`xf.k='full'`, tip all to the colleague); if it is, «محول لإكماله» (`xf.k='part'`, `xf.dBy` = who delivered, the delivery leg is marked done) and the colleague records the pickup readings and expenses. Inside the request (`xfWho`) it says who did each stage. The colleague sees it under «محولة من زميل» and can cancel (back to the sender, `xfBack`) or pass it to a third courier (not the sender). Readings, expenses and custody deduction stay under each courier's own name; accounting sees each reading with the courier's name. Tip: basic or fully transferred → all to the delivery courier; transferred to complete → half each (`tipShares`, shown in the settlement tip section). «اكتملت المهمة» requires only the readings of the open legs the courier holds. The hourly job pushes the new courier and staff once per transfer. Couriers may update only `courier, xf, xfBack, prevCourier, sent, updated, status, doneAt` on their own tasks (rules).
- Monthly courier target: the reviewer sets one target (number of requests) and reward for all couriers per month in «عُهد المناديب» → «تارجت المناديب» (Firestore `config/targets.months['YYYY-MM'] = {n, reward}`; read by every member, written by reviewer/admin). A request counts when the courier presses «اكتملت المهمة» (cexp status done), in the month of its start date; a request transferred to complete counts ½ for each courier (`share`, the sender's record gets `xfOut:'part'` and then only needs the delivery readings). `tgtCount`/`tgtState` (calc block, tested). The courier sees a progress card on «المهام» with an encouraging message; when the target is hit a clapping/confetti celebration shows once per month per device; staff see «حقق التارجت — يستحق مكافأة».
- Accountant target: the reviewer sets one monthly target (approved settlements) and reward for all accountants in «المرتبات» (`config/targets.months[m].an/.ar`). A settlement counts for the accountant who sent it, in the month the reviewer first approved it (`aTgtCount`). The accountant sees a progress card on the register page and the same celebration.
- Payroll «المرتبات» (reviewer/admin only; Firestore `pay/emp` {emps:{email:{base,ins}},insPct (default 11)} and `pay/m-YYYY-MM` {ded:{email:[{desc,amount}]}}; rules: reviewer only). Base salary and insured wage are set once per employee (editable); employee social insurance = insPct% of the insured wage; deductions are entered monthly; the target reward is added automatically when the target is hit; courier tips are added automatically by the delivery date (half when the request was shared, `tipWho`). `payCalc` (calc block, tested) leaves out zero lines. Each payslip can be sent by WhatsApp to the employee's phone (`config/roles.phones`, set with the email in Settings → users).
- Notifications are controlled per device in Settings → «الإشعارات» (every role, couriers included). On by default: after login the app subscribes the device (asks for browser permission once); turning it off unsubscribes the device and mutes in-app alerts.
- Settlement alerts: sent for review → reviewers + admin; returned for changes or approved → the accountant who sent it. Shown instantly in the app while it is open (toast + system notification) and pushed by the hourly job (same tag, so no duplicate); `config/ntstl` remembers what was pushed.
- Renter message/statement: Arabic, English or both; only non-zero items; transfer receipt attached once the remaining deposit is transferred; ask for a rating.

## Working rules
- Keep the app dependency-free (CDN only: html2canvas, jsPDF, Firebase compat SDK).
- Escape every user value with `esc()` before putting it in HTML; only render images whose data starts with `data:image/`.
- Never commit service-account keys or other secrets; the backup key lives only in the GitHub secret `FIREBASE_SERVICE_ACCOUNT`.
- After pushing, tell Sherif what changed in plain Arabic and whether the Firebase rules must be republished.
