// Hourly: sends push notifications for the delivery/pickup schedule (Firestore collection "tasks").
//  - when a request is assigned to a courier, and to the previous courier when it is taken from them
//  - when a courier transfers a request to a colleague (or the colleague cancels the transfer): the courier and staff
//  - 24 hours before it (delivery and pickup are separate tasks, so each gets its own reminder)
//  - to staff when a courier completes a request; to the courier when staff return it for changes
//  - to staff, if a request has no courier 24 hours before its slot
//  - to staff, if 3 hours after the slot the courier has not logged the odometer reading
//  - settlements: to reviewers when one is sent for review; to the accountant who sent it when it is returned or approved
// Usage: FIREBASE_SERVICE_ACCOUNT='<json>' node scripts/notify.mjs [--dry]
import admin from 'firebase-admin';
import webpush from 'web-push';
import crypto from 'node:crypto';

const DRY = process.argv.includes('--dry');
const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || 'null');
if (!sa) { console.error('FIREBASE_SERVICE_ACCOUNT is not set'); process.exit(1); }
admin.initializeApp({ credential: admin.credential.cert(sa) });
const db = admin.firestore();

// VAPID keys are derived from the service-account key, so there is no extra secret to manage.
const b64u = b => Buffer.from(b).toString('base64url');
const priv = crypto.createHash('sha256').update('innvii-vapid:' + sa.private_key).digest();
const ecdh = crypto.createECDH('prime256v1'); ecdh.setPrivateKey(priv);
const vapidPublic = b64u(ecdh.getPublicKey());
webpush.setVapidDetails('mailto:innviicar@gmail.com', vapidPublic, b64u(priv));
const cfgRef = db.doc('config/push');
const cfg = await cfgRef.get();
if (!cfg.exists || cfg.data().vapidPublic !== vapidPublic) await cfgRef.set({ vapidPublic, updated: Date.now() });

// ---- Cairo time helpers (Egypt observes daylight saving time) ----
const TZ = 'Africa/Cairo';
const fmtParts = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
const parts = ms => { const p = Object.fromEntries(fmtParts.formatToParts(new Date(ms)).map(x => [x.type, x.value])); return p; };
const offset = ms => { const p = parts(ms); return Date.UTC(+p.year, p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - ms; };
function cairoToUtc(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(s || ''); if (!m) return null;
  const naive = Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5]);
  let t = naive - offset(naive); t = naive - offset(t); return t;
}
const dayName = ms => new Intl.DateTimeFormat('ar-EG', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(ms));
const timeStr = ms => new Intl.DateTimeFormat('ar-EG', { timeZone: TZ, hour: 'numeric', minute: '2-digit' }).format(new Date(ms));

const TYPE = { d: 'تسليم للمستأجر', p: 'استلام من المستأجر' };
const normO = v => String(v || '').replace(/[\s#]/g, '').toUpperCase();
const H = 3600e3;

// ---- load data ----
const [tasksSnap, pushSnap, rolesDoc] = await Promise.all([db.collection('tasks').get(), db.collection('push').get(), db.doc('config/roles').get()]);
const roles = rolesDoc.exists ? rolesDoc.data() : { emails: {} };
const names = roles.names || {};
const staff = [roles.admin, ...Object.entries(roles.emails || {}).filter(([, r]) => r === 'accountant' || r === 'reviewer' || r === 'cfo').map(([e]) => e)].filter(Boolean);
const subs = {};
for (const d of pushSnap.docs) { const x = d.data(); if (x && x.by && x.sub) (subs[x.by] = subs[x.by] || []).push({ ref: d.ref, sub: x.sub }); }
const cexpSnap = await db.collection('cexp').get();
const cexp = cexpSnap.docs.map(d => d.data());
const odoLogged = async (order, stage) => {
  return cexp.some(d => normO(d.order) === normO(order) && d.odo && d.odo[stage] && String(d.odo[stage].km || '').trim());
};

let sent = 0, failed = 0;
async function push(email, msg) {
  for (const s of subs[email] || []) {
    if (DRY) { console.log('[dry]', email, msg.title, '|', msg.body); sent++; continue; }
    try { await webpush.sendNotification(s.sub, JSON.stringify({ ...msg, url: './' }), { TTL: 24 * 3600, urgency: 'high' }); sent++; }
    catch (e) { failed++; if (e.statusCode === 404 || e.statusCode === 410) await s.ref.delete(); else console.error('push failed', email, e.statusCode || e.message); }
  }
}

// ---- process tasks ----
const now = Date.now();
for (const doc of tasksSnap.docs) {
  const t = doc.data();
  if (t.status === 'done') continue;
  const at = cairoToUtc(t.at); if (!at) continue;
  if (t.prevCourier && t.prevCourier !== t.courier && !(t.sent || {}).pulled) {
    // The request was taken from this courier (given to another one or left unassigned).
    await push(t.prevCourier, { title: '↩️ ريكوست اتسحب منك', body: `${TYPE[t.type] || ''} — حجز ${t.order}${t.renter ? ' (' + t.renter + ')' : ''}\n${dayName(at)} الساعة ${timeStr(at)} — مش محتاج تروحه`, tag: `${doc.id}-pulled` });
    t.sent = { ...(t.sent || {}), pulled: now };
    if (!DRY) await doc.ref.update({ sent: t.sent });
  }
  if (!t.courier) {
    // No courier yet: warn staff once when the slot is less than 24 hours away.
    const s0 = t.sent || {};
    if (!s0.unassigned && at - now <= 24 * H && at - now > 0) {
      for (const e of staff) await push(e, { title: 'ريكوست لسه مالوش مندوب', body: `${TYPE[t.type] || ''} — حجز ${t.order}${t.renter ? ' (' + t.renter + ')' : ''}\n${dayName(at)} الساعة ${timeStr(at)}`, tag: `${doc.id}-unassigned` });
      if (!DRY) await doc.ref.update({ sent: { ...s0, unassigned: now } });
    }
    continue;
  }
  const s = { ...(t.sent || {}) }, before = JSON.stringify(s), left = at - now;
  const what = `${TYPE[t.type] || ''} — حجز ${t.order}${t.renter ? ' (' + t.renter + ')' : ''}`, where = t.place ? `\n📍 ${t.place}` : '';
  const tag = id => `${doc.id}-${id}`;

  if (!s.assign) {
    const nm = e => names[e] || String(e || '').split('@')[0], gtag = `${t.grp || doc.id}-xf-${(t.xf || t.xfBack || {}).at || ''}`;
    if (t.xfBack) {
      // A colleague cancelled the transfer: the request is back with this courier.
      if (left > -3 * H) await push(t.courier, { title: '↩️ ريكوست رجعلك', body: `${nm(t.xfBack.by)} لغى التحويل — ${what}\n${dayName(at)} الساعة ${timeStr(at)}${where}`, tag: gtag + '-c' });
      for (const e of staff) await push(e, { title: 'إلغاء تحويل ريكوست', body: `${nm(t.xfBack.by)} رجّع حجز ${t.order} لـ ${nm(t.courier)}`, tag: gtag });
    } else if (t.xf) {
      // A colleague transferred the request (whole, or the pickup to complete it).
      const kind = t.xf.k === 'part' ? 'لإكماله (الاستلام من المستأجر)' : 'بالكامل';
      if (left > -3 * H) await push(t.courier, { title: '🔁 ريكوست محول ليك من زميل', body: `${nm(t.xf.from)} حوّلك ${what} ${kind}\n${dayName(at)} الساعة ${timeStr(at)}${where}`, tag: gtag + '-c' });
      for (const e of staff) await push(e, { title: 'تحويل ريكوست بين المناديب', body: `${nm(t.xf.from)} حوّل حجز ${t.order} ${kind} لـ ${nm(t.courier)}`, tag: gtag });
    } else if (left > -3 * H) await push(t.courier, { title: 'ريكوست جديد ليك 🚗', body: `${what}\n${dayName(at)} الساعة ${timeStr(at)}${where}`, tag: tag('assign') });
    s.assign = now;
    if (left <= 24 * H) s.d1 = now;
  }
  if (!s.d1 && left <= 24 * H && left > 0) {
    await push(t.courier, { title: `تذكير: بكرة ${TYPE[t.type] || ''}`, body: `${what}\n${dayName(at)} الساعة ${timeStr(at)}${where}`, tag: tag('d1') });
    s.d1 = now;
  }
  if (!s.late && now > at + 3 * H) {
    if (!(await odoLogged(t.order, t.type === 'p' ? 'rIn' : 'rOut'))) {
      const who = names[t.courier] || String(t.courier).split('@')[0];
      for (const e of staff) await push(e, { title: 'تنبيه: قراءة عداد ناقصة', body: `${what}: عدّى الميعاد بـ3 ساعات ولسه ${who} ماسجّلش قراءة العداد`, tag: tag('late') });
    }
    s.late = now;
  }
  if (JSON.stringify(s) !== before && !DRY) await doc.ref.update({ sent: s });
}
// ---- courier request status changes ----
for (const doc of cexpSnap.docs) {
  const d = doc.data(), nt = { ...(d.nt || {}) }, before = JSON.stringify(nt);
  const who = d.name || names[d.by] || String(d.by || '').split('@')[0];
  if (d.status === 'done' && !nt.done) {
    for (const e of staff) await push(e, { title: '✅ ريكوست اكتمل', body: `${who} خلّص ريكوست حجز ${d.order} — جاهز للمراجعة${d.rep && (d.rep.acc || d.rep.dmg) ? '\n⚠️ فيه تقرير ' + [d.rep.acc && 'حادث', d.rep.dmg && 'تلفيات'].filter(Boolean).join(' و') : ''}`, tag: `${doc.id}-done` });
    nt.done = now;
  }
  if (d.status === 'returned' && !nt.ret) {
    await push(d.by, { title: '↩️ ريكوست رجعلك للتعديل', body: `حجز ${d.order}: ${d.retNote || 'افتحه وشوف المطلوب'}`, tag: `${doc.id}-ret` });
    nt.ret = now;
  }
  if (JSON.stringify(nt) !== before && !DRY) await doc.ref.update({ nt });
}
// ---- settlement workflow: sent for review → reviewers; returned / approved → the accountant who sent it ----
{
  const stlSnap = await db.collection('settlements').get();
  const ntRef = db.doc('config/ntstl'), ntDoc = await ntRef.get(), firstRun = !ntDoc.exists;
  const seen = { ...((ntDoc.exists && ntDoc.data().seen) || {}) }, before = JSON.stringify(seen);
  const reviewers = [roles.admin, ...Object.entries(roles.emails || {}).filter(([, r]) => r === 'reviewer' || r === 'cfo').map(([e]) => e)].filter(Boolean);
  const nm = e => names[e] || String(e || '').split('@')[0];
  for (const doc of stlSnap.docs) {
    const s = doc.data(), log = (s.log || []).filter(l => ['submitted', 'returned', 'approved'].includes(l.a)), ev = log[log.length - 1];
    if (!ev) continue;
    const key = `${ev.a}|${ev.at}`; if (seen[doc.id] === key) continue; seen[doc.id] = key;
    if (firstRun || now - ev.at > 48 * H) continue; // do not replay old history
    const I = s.info || {}, o = I.order || '', who = nm(ev.by), tag = `stl-${s.id || doc.id}-${ev.a}-${ev.at}`;
    const sender = ((s.log || []).filter(l => l.a === 'submitted' || l.a === 'created').pop() || {}).by;
    if (ev.a === 'submitted' && s.status === 'review') {
      for (const e of reviewers) if (e !== ev.by) await push(e, { title: '📝 تسوية جديدة للمراجعة', body: `حجز ${o}${I.renter ? ' — ' + I.renter : ''}\nمن ${who}`, tag });
    } else if (ev.a === 'returned' && s.status === 'returned' && sender && sender !== ev.by) {
      await push(sender, { title: '↩️ تسوية رجعتلك للتعديل', body: `حجز ${o}: ${ev.note || s.reviewNote || 'افتحها وشوف المطلوب'}`, tag });
    } else if (ev.a === 'approved' && sender && sender !== ev.by) {
      await push(sender, { title: '✅ التسوية اتعتمدت', body: `حجز ${o}${I.renter ? ' — ' + I.renter : ''} — اعتمدها ${who}`, tag });
    }
  }
  if (!DRY && (firstRun || JSON.stringify(seen) !== before)) await ntRef.set({ seen, updated: now });
}
console.log(JSON.stringify({ tasks: tasksSnap.size, devices: pushSnap.size, sent, failed }));
