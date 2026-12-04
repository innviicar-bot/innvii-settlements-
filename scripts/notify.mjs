// Hourly: sends push notifications for the delivery/pickup schedule (Firestore collection "tasks").
//  - when a request is assigned to a courier
//  - 48 hours before it
//  - on the morning of the day (from 07:00 Cairo time, or 3 hours before for very early slots)
//  - to staff, if 3 hours after the slot the courier has not logged the odometer reading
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
const cairoDate = ms => { const p = parts(ms); return `${p.year}-${p.month}-${p.day}`; };
const cairoHour = ms => +parts(ms).hour;
const dayName = ms => new Intl.DateTimeFormat('ar-EG', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(ms));
const timeStr = ms => new Intl.DateTimeFormat('ar-EG', { timeZone: TZ, hour: 'numeric', minute: '2-digit' }).format(new Date(ms));

const TYPE = { d: 'تسليم للمستأجر', p: 'استلام من المستأجر' };
const normO = v => String(v || '').replace(/[\s#]/g, '').toUpperCase();
const H = 3600e3;

// ---- load data ----
const [tasksSnap, pushSnap, rolesDoc] = await Promise.all([db.collection('tasks').get(), db.collection('push').get(), db.doc('config/roles').get()]);
const roles = rolesDoc.exists ? rolesDoc.data() : { emails: {} };
const names = roles.names || {};
const staff = [roles.admin, ...Object.entries(roles.emails || {}).filter(([, r]) => r === 'accountant' || r === 'reviewer').map(([e]) => e)].filter(Boolean);
const subs = {};
for (const d of pushSnap.docs) { const x = d.data(); if (x && x.by && x.sub) (subs[x.by] = subs[x.by] || []).push({ ref: d.ref, sub: x.sub }); }
let cexp = null;
const odoLogged = async (order, stage) => {
  if (!cexp) cexp = (await db.collection('cexp').get()).docs.map(d => d.data());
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
  if (t.status === 'done' || !t.courier) continue;
  const at = cairoToUtc(t.at); if (!at) continue;
  const s = { ...(t.sent || {}) }, before = JSON.stringify(s), left = at - now;
  const what = `${TYPE[t.type] || ''} — حجز ${t.order}`, where = t.place ? ` — ${t.place}` : '';
  const tag = id => `${doc.id}-${id}`;

  if (!s.assign) {
    if (left > -3 * H) await push(t.courier, { title: 'ريكوست جديد ليك 🚗', body: `${what}\n${dayName(at)} الساعة ${timeStr(at)}${where}`, tag: tag('assign') });
    s.assign = now;
    if (left <= 48 * H) s.d2 = now;
    if (left <= 12 * H) s.day = now;
  }
  if (!s.d2 && left <= 48 * H && left > 0) { await push(t.courier, { title: 'تذكير: باقي يومين', body: `${what}\n${dayName(at)} الساعة ${timeStr(at)}${where}`, tag: tag('d2') }); s.d2 = now; }
  if (!s.day && left > 0 && ((cairoDate(now) === cairoDate(at) && cairoHour(now) >= 7) || left <= 3 * H)) {
    await push(t.courier, { title: `النهارده: ${TYPE[t.type] || ''}`, body: `حجز ${t.order} الساعة ${timeStr(at)}${where}`, tag: tag('day') }); s.day = now;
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
console.log(JSON.stringify({ tasks: tasksSnap.size, devices: pushSnap.size, sent, failed }));
