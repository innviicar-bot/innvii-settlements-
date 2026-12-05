// Tests for the settlement calculations (the block between /*CALC-START*/ and /*CALC-END*/ in js/app.js).
// Run: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const src = fs.readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const block = src.slice(src.indexOf('/*CALC-START*/'), src.indexOf('/*CALC-END*/'));
const L = new Function('cxFor', 'cxAmt', 'CXC', 'oOrder', 'cxCell', 'cxOther',
  block + '; return {calc, blank, ownerCalc, reportHTML, waText, fmt, P, RND, parseJob, jobOrderNo, tipShares, tgtCount, tgtState, aTgtCount, payCalc};')(
  () => [], x => 0, { owner: {} }, o => o && o.order, () => 0, () => []);

const mk = f => { const s = L.blank(); s.info.order = 'T-1'; s.info.renter = 'اختبار'; s.info.deposit = '20000'; f(s); return s; };
const acc = o => Object.assign({ date: '', desc: '', damage: '', report: '', excess: '', repair: '', dtDays: '', dtRate: '', notes: '', files: [] }, o);
const EGP = n => n * 100; // amounts are kept in piasters

test('case 1: wash + fine', () => {
  const r = L.calc(mk(s => { s.wash = [{ desc: '', amount: '350' }]; s.fines = [{ date: '', type: '', amount: '600', notes: '' }]; }));
  assert.equal(r.gross, EGP(950)); assert.equal(r.net, EGP(19050)); assert.equal(r.state, 'refund');
});

test('case 2: accident excess + downtime', () => {
  const r = L.calc(mk(s => { s.acc = [acc({ excess: '15000', dtDays: '10', dtRate: '1000' })]; }));
  assert.equal(r.gross, EGP(25000)); assert.equal(r.net, EGP(-5000)); assert.equal(r.state, 'pay');
});

test('case 3: no deductions', () => {
  const r = L.calc(mk(() => {}));
  assert.equal(r.gross, 0); assert.equal(r.net, EGP(20000)); assert.equal(r.state, 'refund');
});

test('case 4: net zero', () => {
  const r = L.calc(mk(s => { s.damage = [{ desc: '', amount: '20000' }]; }));
  assert.equal(r.net, 0); assert.equal(r.state, 'even');
});

test('downtime is capped at 14 days in total', () => {
  const r = L.calc(mk(s => { s.acc = [acc({ dtDays: '10', dtRate: '100' }), acc({ dtDays: '10', dtRate: '100' })]; }));
  assert.equal(r.by.down, EGP(1400));
});

test('mileage: 150 km/day allowed, extra km = 0.5% of daily rate', () => {
  const r = L.calc(mk(s => {
    s.info.rate = '1000'; s.info.start = '2026-01-01T10:00'; s.info.end = '2026-01-04T10:00';
    s.km.out = '1000'; s.km.in = '1600';
  }));
  // 3 days -> 450 km allowed, 150 km extra x 5 EGP
  assert.equal(r.by.km, EGP(750));
});

test('amounts round to the nearest pound', () => {
  assert.equal(L.calc(mk(s => { s.wash = [{ desc: '', amount: '350.4' }]; })).by.wash, EGP(350));
  assert.equal(L.calc(mk(s => { s.wash = [{ desc: '', amount: '350.5' }]; })).by.wash, EGP(351));
});

const late = (ret) => L.calc(mk(s => {
  s.info.rate = '1000'; s.info.start = '2025-12-29T10:00'; s.info.end = '2026-01-01T10:00'; s.info.ret = ret;
})).by.delay || 0;

test('late return: up to 4 hours at 150/hour, a new hour only after 30 minutes', () => {
  assert.equal(late('2026-01-01T10:25'), 0);
  assert.equal(late('2026-01-01T10:30'), 0);
  assert.equal(late('2026-01-01T10:31'), EGP(150));
  assert.equal(late('2026-01-01T10:45'), EGP(150));
  assert.equal(late('2026-01-01T12:20'), EGP(300));
  assert.equal(late('2026-01-01T12:40'), EGP(450));
  assert.equal(late('2026-01-01T14:20'), EGP(600));
});

test('late return: more than 4 hours is a full day at the daily rate', () => {
  assert.equal(late('2026-01-01T14:35'), EGP(1000));
  assert.equal(late('2026-01-02T12:00'), EGP(1300)); // 1 day + 2 h
  assert.equal(late('2026-01-02T16:00'), EGP(2000)); // 1 day + 6 h -> 2 days
});

test('manual late-return amount overrides the calculation', () => {
  const r = L.calc(mk(s => { s.info.rate = '1000'; s.info.end = '2026-01-01T10:00'; s.info.ret = '2026-01-01T18:00'; s.delay.manual = '500'; }));
  assert.equal(r.by.delay, EGP(500));
});

test('owner dues: full items in full, mileage after commission, tip excluded', () => {
  const s = mk(s => {
    s.info.rate = '1000'; s.info.start = '2026-01-01T10:00'; s.info.end = '2026-01-04T10:00';
    s.km.out = '1000'; s.km.in = '1600'; s.wash = [{ desc: '', amount: '350' }]; s.tip = { amount: '100' };
  });
  const o = L.ownerCalc(s, L.calc(s), { comm: '20', owner: 'مالك' });
  assert.equal(o.tot, EGP(350 + 600)); assert.equal(o.comm, EGP(150));
});

test('report shows only non-zero items', () => {
  const s = mk(s => { s.wash = [{ desc: '', amount: '350' }]; });
  const h = L.reportHTML(s, 'ar');
  assert.match(h, /data-k="wash"/);
  assert.doesNotMatch(h, /data-k="fine"/);
  assert.doesNotMatch(h, /data-k="km"/);
});

test('firestore.rules matches the RULES template inside the app', () => {
  const i = src.indexOf('const RULES=adm=>`');
  const a = src.indexOf('`', i) + 1, b = src.indexOf('}`;', a) + 1;
  const fromApp = src.slice(a, b).split('${adm}').join('innviicar@gmail.com') + '\n';
  const file = fs.readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
  assert.equal(file, fromApp);
});

test('accident: remaining paid days beyond the chargeable downtime are credited to the renter (booking 4306)', () => {
  const r = L.calc(mk(s => { s.info.deposit = '15000'; s.acc = [acc({ excess: '29780', dtDays: '14', dtRate: '1780', paid: '18', ex: [{ desc: 'مصروفات نقل السيارة بالونش', amount: '2300' }] })]; }));
  assert.equal(r.by.down || 0, 0);
  assert.equal(r.credTot, EGP(7120));
  assert.equal(r.bal, EGP(22120));
  assert.equal(r.gross, EGP(32080));
  assert.equal(r.net, EGP(-9960)); assert.equal(r.state, 'pay');
});

test('accident: remaining paid days short of the downtime charge the missing days', () => {
  const r = L.calc(mk(s => { s.acc = [acc({ dtDays: '14', dtRate: '1000', paid: '10' })]; }));
  assert.equal(r.by.down, EGP(4000)); assert.equal(r.credTot, 0);
});

test('accident: without remaining paid days the downtime is charged as before', () => {
  const r = L.calc(mk(s => { s.acc = [acc({ dtDays: '20', dtRate: '1000' })]; }));
  assert.equal(r.by.down, EGP(14000));
});

test('accident statement uses the three-part letter layout', () => {
  const h = L.reportHTML(mk(s => { s.info.deposit = '15000'; s.acc = [acc({ excess: '29780', dtDays: '14', dtRate: '1780', paid: '18', ex: [{ desc: 'ونش', amount: '2300' }] })]; }), 'ar');
  for (const t of ['أولًا: المبالغ المسددة والمحتسبة', 'ثانيًا: مصروفات الحادث', 'ثالثًا: صافي التسوية المالية', '9,960', '22,120', '32,080']) assert.ok(h.includes(t), t);
});

test('mileage needs the number of rental days', () => {
  const r = L.calc(mk(s => { s.km.out = '1000'; s.km.in = '1500'; s.km.rate = '1000'; }));
  assert.ok(r.err.some(e => e.includes('عدد أيام الإيجار')));
  assert.equal(r.by.km || 0, 0);
  const r2 = L.calc(mk(s => { s.km.out = '1000'; s.km.in = '1500'; s.km.rate = '1000'; s.km.days = '2'; }));
  assert.equal(r2.by.km, EGP(1000)); // 500 km − 300 allowed = 200 km × 5 EGP
});

test('transfer method shows in the renter statement in the chosen language', () => {
  const s = mk(x => { x.info.deposit = '5000'; x.status = 'refunded'; x.transfer = { date: '2026-12-05', method: 'تحويل بنكي' }; });
  assert.ok(L.reportHTML(s, 'en').includes('Bank transfer'));
  assert.ok(L.reportHTML(s, 'ar').includes('تحويل بنكي'));
});

test('job order PDF: fields are read from their label positions (booking 4577)', () => {
  const J = {"W": 595, "items": [{"s": "Job Order", "x": 30, "y": 139, "h": 23}, {"s": "OWNER INFORMATION", "x": 82, "y": 188, "h": 12}, {"s": "FULL", "x": 59, "y": 227, "h": 8}, {"s": "NAME", "x": 83, "y": 227, "h": 8}, {"s": "Yomna Mohamed", "x": 59, "y": 243, "h": 11}, {"s": "MOBILE", "x": 315, "y": 227, "h": 8}, {"s": "NUMBER", "x": 349, "y": 227, "h": 8}, {"s": "(+ 20) 1068105094", "x": 315, "y": 243, "h": 11}, {"s": "RENTER INFORMATION", "x": 82, "y": 313, "h": 12}, {"s": "FULL", "x": 59, "y": 351, "h": 8}, {"s": "NAME", "x": 83, "y": 351, "h": 8}, {"s": "ﻋﻤﺮ ﻋﺼﺎم ﻋﺒﺪاﻟﻌﺰﻳﺰ ﻋﺮام", "x": 59, "y": 368, "h": 11}, {"s": "MOBILE", "x": 315, "y": 351, "h": 8}, {"s": "NUMBER", "x": 349, "y": 351, "h": 8}, {"s": "(+ 971) 503382360", "x": 315, "y": 368, "h": 11}, {"s": "VEHICLE INFORMATION", "x": 82, "y": 437, "h": 12}, {"s": "VEHICLE", "x": 59, "y": 475, "h": 8}, {"s": "MODEL", "x": 98, "y": 475, "h": 8}, {"s": "Chery Arrizo 5 2025", "x": 59, "y": 492, "h": 11}, {"s": "COLOR", "x": 315, "y": 475, "h": 8}, {"s": "dark Blue", "x": 315, "y": 492, "h": 11}, {"s": "LICENSE", "x": 52, "y": 536, "h": 8}, {"s": "PLATE", "x": 90, "y": 536, "h": 8}, {"s": "NUMBER", "x": 119, "y": 536, "h": 8}, {"s": "ك ب ج 3718", "x": 493, "y": 553, "h": 11}, {"s": "TRIP DETAILS", "x": 82, "y": 622, "h": 12}, {"s": "TRIP", "x": 59, "y": 660, "h": 8}, {"s": "START", "x": 82, "y": 660, "h": 8}, {"s": "DATE", "x": 111, "y": 660, "h": 8}, {"s": "&", "x": 137, "y": 660, "h": 8}, {"s": "TIME", "x": 147, "y": 660, "h": 8}, {"s": "10/12/2026 02:30 PM", "x": 59, "y": 677, "h": 11}, {"s": "TRIP", "x": 315, "y": 660, "h": 8}, {"s": "END", "x": 337, "y": 660, "h": 8}, {"s": "DATE", "x": 358, "y": 660, "h": 8}, {"s": "&", "x": 384, "y": 660, "h": 8}, {"s": "TIME", "x": 394, "y": 660, "h": 8}, {"s": "18/12/2026 02:30 PM", "x": 315, "y": 677, "h": 11}, {"s": "PICKUP", "x": 59, "y": 714, "h": 8}, {"s": "LOCATION", "x": 92, "y": 714, "h": 8}, {"s": "Cairo international airport, Cairo", "x": 59, "y": 730, "h": 11}, {"s": "DROP-OFF", "x": 315, "y": 714, "h": 8}, {"s": "LOCATION", "x": 360, "y": 714, "h": 8}, {"s": "Al-Sharqia Governorate, Al-Sharqia", "x": 315, "y": 730, "h": 11}, {"s": "Governorate", "x": 315, "y": 744, "h": 11}]};
  const r = L.parseJob(J.items, J.W);
  assert.equal(r.owner, 'Yomna Mohamed'); assert.equal(r.ownerPhone, '+201068105094');
  assert.equal(r.renter, 'عمر عصام عبدالعزيز عرام'); assert.equal(r.renterPhone, '+971503382360');
  assert.equal(r.car, 'Chery Arrizo 5 2025'); assert.equal(r.color, 'dark Blue'); assert.equal(r.plate, 'ك ب ج 3718');
  assert.equal(r.start, '2026-12-10T14:30'); assert.equal(r.end, '2026-12-18T14:30');
  assert.equal(r.from, 'Cairo international airport, Cairo'); assert.equal(r.to, 'Al-Sharqia Governorate, Al-Sharqia Governorate');
  assert.equal(L.jobOrderNo('pickup-invoice-4577.pdf'), '4577');
});

test('courier tip: full to one courier, split in half when transferred to complete', () => {
  assert.deepEqual(L.tipShares(L.P(300), false), [L.P(300)]);
  assert.deepEqual(L.tipShares(L.P(300), true), [L.P(150), L.P(150)]);
  const odd = L.tipShares(L.P(301), true);
  assert.equal(odd[0] + odd[1], L.P(301));
  assert.ok(odd.every(x => x % 100 === 0));
});

test('owner dues: courier transport for delivery and pickup is deducted', () => {
  const ents = [{ cat: 'transD', amount: '120' }, { cat: 'transP', amount: '80' }];
  const CXC = { owner: { transD: 'مواصلات تسليم', transP: 'مواصلات استلام' } };
  const M = new Function('cxFor', 'cxAmt', 'CXC', 'oOrder', 'cxCell', 'cxOther', block + '; return {calc, blank, ownerCalc};')(
    (o, side) => side === 'owner' ? ents : [], e => Math.round(Number(e.amount) * 100), CXC, o => o && o.order, () => 0, () => []);
  const s = M.blank(); s.info.order = 'T-9'; s.info.deposit = '1000';
  const o = M.ownerCalc(s, M.calc(s), { comm: '20', owner: 'مالك' });
  assert.equal(o.cx, EGP(200)); assert.equal(o.tot, -EGP(200));
  assert.ok(o.rows.some(r => r.ar.includes('مواصلات تسليم')) && o.rows.some(r => r.ar.includes('مواصلات استلام')));
});

test('courier target: completed requests in the start month, half for a transfer to complete', () => {
  const docs = [
    { status: 'done', date: '2026-12-03' }, { status: 'done', date: '2026-12-20', share: 0.5 },
    { status: 'open', date: '2026-12-05' }, { status: 'returned', date: '2026-12-06' }, { status: 'done', date: '2026-11-30' }];
  assert.equal(L.tgtCount(docs, '2026-12'), 1.5);
  assert.deepEqual(L.tgtState(1.5, 30), { target: 30, left: 28.5, hit: false, pct: 5 });
  assert.equal(L.tgtState(30, 30).hit, true);
  assert.equal(L.tgtState(5, '').target, 0);
});

test('accountant target: approved settlements of the month, credited to the sender', () => {
  const t = (y, m, d) => new Date(y, m - 1, d, 12).getTime();
  const list = [
    { log: [{ a: 'created', by: 'acc@x', at: t(2026, 12, 1) }, { a: 'submitted', by: 'acc@x', at: t(2026, 12, 2) }, { a: 'approved', by: 'rev@x', at: t(2026, 12, 3) }] },
    { log: [{ a: 'created', by: 'acc@x', at: t(2026, 11, 28) }, { a: 'submitted', by: 'acc@x', at: t(2026, 11, 29) }, { a: 'approved', by: 'rev@x', at: t(2026, 11, 30) }] },
    { log: [{ a: 'created', by: 'other@x', at: t(2026, 12, 1) }, { a: 'submitted', by: 'other@x', at: t(2026, 12, 2) }, { a: 'approved', by: 'rev@x', at: t(2026, 12, 4) }] },
    { log: [{ a: 'created', by: 'acc@x', at: t(2026, 12, 5) }, { a: 'submitted', by: 'acc@x', at: t(2026, 12, 6) }] }];
  assert.equal(L.aTgtCount(list, 'acc@x', '2026-12'), 1);
  assert.equal(L.aTgtCount(list, 'other@x', '2026-12'), 1);
});

test('payslip: base + tips + reward − 11% insurance − deductions; zero lines hidden', () => {
  const r = L.payCalc({ base: '6000', insWage: '5000', insPct: 11, bonus: '1000', tips: L.P(450), ded: [{ desc: 'سلفة', amount: '500' }, { desc: '', amount: '' }] });
  assert.equal(r.ins, L.P(550));
  assert.equal(r.plus, L.P(7450)); assert.equal(r.minus, L.P(1050)); assert.equal(r.net, L.P(6400));
  assert.deepEqual(r.lines.map(l => l.k), ['base', 'tips', 'bonus', 'ins', 'ded']);
  assert.deepEqual(L.payCalc({ base: '4000' }).lines.map(l => l.k), ['base']);
});
