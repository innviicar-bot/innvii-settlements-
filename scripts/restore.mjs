// Restore a backup made by backup.mjs into Firestore.
// Usage: FIREBASE_SERVICE_ACCOUNT='<json>' node scripts/restore.mjs <backup-folder> [collection ...] --yes
//  - With no collection names, every collection in the folder is restored.
//  - Documents in the backup overwrite documents with the same id. Documents that exist only
//    in Firestore are left untouched (nothing is deleted).
import admin from 'firebase-admin';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const yes = args.includes('--yes');
const [dir, ...only] = args.filter(a => a !== '--yes');
if (!dir || !fs.existsSync(dir)) { console.error('Usage: node scripts/restore.mjs <backup-folder> [collection ...] --yes'); process.exit(1); }

const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || 'null');
if (!sa) { console.error('FIREBASE_SERVICE_ACCOUNT is not set'); process.exit(1); }
admin.initializeApp({ credential: admin.credential.cert(sa) });
const db = admin.firestore();

const cols = fs.readdirSync(dir).filter(c => fs.statSync(path.join(dir, c)).isDirectory() && (!only.length || only.includes(c)));
const plan = cols.map(c => [c, fs.readdirSync(path.join(dir, c)).filter(f => f.endsWith('.json'))]);
console.log('Project:', sa.project_id);
for (const [c, files] of plan) console.log(`  ${c}: ${files.length} documents`);
if (!yes) { console.log('\nDry run only. Add --yes to write these documents.'); process.exit(0); }

for (const [c, files] of plan) {
  let n = 0;
  for (const f of files) {
    const id = decodeURIComponent(f.slice(0, -5));
    await db.collection(c).doc(id).set(JSON.parse(fs.readFileSync(path.join(dir, c, f), 'utf8')));
    n++;
  }
  console.log(`restored ${c}: ${n}`);
}
