// Full Firestore backup: every collection, one JSON file per document.
// Usage: FIREBASE_SERVICE_ACCOUNT='<service account JSON>' node scripts/backup.mjs <output-folder>
import admin from 'firebase-admin';
import fs from 'node:fs';
import path from 'node:path';

const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
if (!raw) { console.error('FIREBASE_SERVICE_ACCOUNT is not set'); process.exit(1); }
const sa = JSON.parse(raw);
admin.initializeApp({ credential: admin.credential.cert(sa) });
const db = admin.firestore();

const out = process.argv[2] || 'backup';
fs.mkdirSync(out, { recursive: true });

const counts = {};
let bytes = 0;
for (const col of await db.listCollections()) {
  const snap = await col.get();
  const dir = path.join(out, col.id);
  fs.mkdirSync(dir, { recursive: true });
  for (const doc of snap.docs) {
    const json = JSON.stringify(doc.data());
    bytes += json.length;
    fs.writeFileSync(path.join(dir, encodeURIComponent(doc.id) + '.json'), json);
  }
  counts[col.id] = snap.size;
}

const summary = { at: new Date().toISOString(), project: sa.project_id, counts, bytes };
fs.writeFileSync(path.join(out, '_summary.json'), JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));
if (!counts.settlements && !counts.config) { console.error('Backup looks empty — check the service account.'); process.exit(1); }
