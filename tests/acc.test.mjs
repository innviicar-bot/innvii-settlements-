// Tests for the accounts ledger (accSum, accChain, accCheck, accParseSheet, accGuess) in the calc block of js/app.js.
// Run: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const src = fs.readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const block = src.slice(src.indexOf('/*CALC-START*/'), src.indexOf('/*CALC-END*/'));
const L = new Function('cxFor', 'cxAmt', 'CXC', 'oOrder', 'cxCell', 'cxOther',
  block + '; return {accSum, accChain, accCheck, accParseSheet, accGuess, accNorm, prevMonth, nextMonth};')(
  () => [], x => 0, { owner: {} }, o => o && o.order, () => 0, () => []);
const EGP = n => n * 100;
const inc = (order, amount, date, k = 'rent') => ({ order, amount: String(amount), date, k, desc: '' });
const exp = (desc, amount, cat) => ({ desc, amount: String(amount), cat: cat || L.accGuess(desc) });

test('month totals: advances leave the cash but are not an expense', () => {
  const s = L.accSum({ inc: [inc('1', 1000), inc('2', 500, '', 'cancel')], exp: [exp('ايجار الشركة', 300), exp('سلفة لمحمود', 200)] }, 0);
  assert.equal(s.income, EGP(1500)); assert.equal(s.exp, EGP(300)); assert.equal(s.adv, EGP(200));
  assert.equal(s.net, EGP(1200)); assert.equal(s.cash, EGP(1000)); assert.equal(s.n, 1);
});

test('delivery/pickup net is added automatically unless the month is imported (opsAuto false)', () => {
  assert.equal(L.accSum({ inc: [inc('1', 1000)] }, EGP(250)).income, EGP(1250));
  assert.equal(L.accSum({ inc: [inc('1', 1000), { k: 'ops', amount: '400' }], opsAuto: false }, EGP(250)).income, EGP(1400));
});

test('balance chain: opening = previous closing; a set opening wins', () => {
  const all = { '2026-01': { ob: '100', inc: [inc('1', 1000)], exp: [exp('ايجار', 600)] }, '2026-02': { inc: [inc('2', 50)] }, '2026-03': { ob: '0', inc: [] } };
  const c = L.accChain(all);
  assert.equal(c['2026-01'].open, EGP(100)); assert.equal(c['2026-01'].close, EGP(500));
  assert.equal(c['2026-02'].open, EGP(500)); assert.equal(c['2026-02'].close, EGP(550));
  assert.equal(c['2026-03'].open, 0); assert.equal(c['2026-03'].carry, EGP(550));
  const g = L.accChain({ '2026-09': { ob: '10', inc: [] }, '2026-12': { inc: [inc('9', 5)] } });
  assert.equal(g['2026-12'].open, EGP(10)); // a gap of empty months still carries the last balance
  assert.ok(L.accCheck('2026-03', all, { chain: c }).some(x => x.code === 'ob'));
});

test('checks: booking twice in a month and in another month are errors', () => {
  const all = { '2026-07': { inc: [inc('4128', 7538, '2026-07-25'), inc('4131', 807, '2026-07-26')] }, '2026-08': { inc: [inc('4128', 7538, '2026-07-25'), inc('4131', 807), inc('#4131', 807)] } };
  const c = L.accCheck('2026-08', all, {});
  assert.ok(c.some(x => x.code === 'dup' && x.lvl === 'e' && x.t.includes('4131')));
  assert.ok(c.some(x => x.code === 'dupm' && x.orders.includes('4128')));
  assert.ok(c.some(x => x.code === 'month'));
});

test('checks: missing recurring expense and income jump', () => {
  const m = (n, e) => ({ inc: [inc('x' + n, n)], exp: e });
  const all = { '2026-04': m(100000, [exp('ايجار الشركة', 1), exp('تجديد السيرفر', 1)]), '2026-05': m(100000, [exp('ايجار الشركة', 1), exp('تجديد السيرفر', 1)]), '2026-06': m(100000, [exp('ايجار الشركة', 1)]), '2026-07': m(600000, [exp('ايجار الشركة', 1), exp('تجديد السيرفر', 1)]) };
  assert.ok(L.accCheck('2026-06', all, {}).some(x => x.code === 'recur' && x.miss.includes('تجديد السيرفر')));
  assert.ok(L.accCheck('2026-07', all, {}).some(x => x.code === 'jump'));
  assert.ok(!L.accCheck('2026-05', all, {}).some(x => x.code === 'jump'));
});

test('categories are guessed from the description', () => {
  assert.equal(L.accGuess('سلفة لابراهيم'), 'adv');
  assert.equal(L.accGuess('اعلانات فيسبوك'), 'ads');
  assert.equal(L.accGuess('تجديد ال cpanal'), 'tech');
  assert.equal(L.accGuess('عقد صيانة متريكس كلاوود'), 'tech');
  assert.equal(L.accGuess('فرق تسوية تامين ( محمد ) ريكوست رقم 3259'), 'refund');
  assert.equal(L.accGuess('تامينات اجتماعية'), 'ins');
  assert.equal(L.accGuess('مرتب ريهام'), 'sal');
  assert.equal(L.accGuess('ايجار الشركة'), 'rent');
  assert.equal(L.accNorm('دفعه اعلان يلوبيدجز (باقى 20 الف )'), L.accNorm('دفعه اعلان يلوبيدجز (باقى 15 الف )'));
});

test('old Excel sheet import: balances and headers skipped, bookings, cancel fee and delivery line read', () => {
  const rows = [['ايرادات ومصروفات شهر يناير 2023'], ['مدين ', 'دائن', 'البيان', 'رقم الريكوست', 'التاريخ'],
    [50958, null, 'رصيد مرحل ( سنة 2022 )', null, null],
    [2090, null, 'كيا سبورتاج ( ا ج ن 5129 ) محمد بهجت', 594, new Date(2023, 0, 4)],
    [2200, 'رسوم الغاء', 'هافال جوليان احمد', 3750, '25-5-2026'],
    [6450, null, 'مصاريف تسليم واستلام ', null, null], [null, null, 'اعلانات جوجل', null, null],
    [61698, 0, null, 61698, null], ['تابع ايرادات ومصروفات شهر يناير 2023'],
    [61698, 0, 'رصيد مرحل ', 61698, null], [null, 16500, 'ايجار الشركة', null, null], [null, 5000, 'سلفة لابراهيم', null, null],
    [61698, 21500, 'الرصيد', 40198, null]];
  const r = L.accParseSheet(rows, 'شهر يناير 2023');
  assert.equal(r.m, '2023-01'); assert.equal(r.ob, 50958);
  assert.deepEqual(r.inc.map(x => [x.order, x.k, x.amount, x.date]), [['594', 'rent', '2090', '2023-01-04'], ['3750', 'cancel', '2200', '2026-05-25'], ['', 'ops', '6450', '']]);
  assert.deepEqual(r.exp.map(x => [x.cat, x.amount]), [['rent', '16500'], ['adv', '5000']]);
  assert.equal(L.accParseSheet([[1, null, 'x', 1, null]], 'Sheet1'), null);
});

test('month helpers', () => {
  assert.equal(L.prevMonth('2026-01'), '2025-12'); assert.equal(L.nextMonth('2026-12'), '2027-01');
});
