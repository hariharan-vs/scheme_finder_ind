/* Run with: node tests/test.js   (no dependencies) */
'use strict';
const assert = require('assert');
const path = require('path');
const D = require(path.join(__dirname, '../js/schemes.js'));
const M = require(path.join(__dirname, '../js/matcher.js'));
const I = require(path.join(__dirname, '../js/i18n.js'));

let passed = 0;
function test(name, fn) { try { fn(); passed++; console.log('  ok  ' + name); } catch (e) { console.error('FAIL  ' + name + '\n      ' + e.message); process.exitCode = 1; } }

/* ── data integrity ── */
test('scheme ids are unique', () => {
  const ids = D.list.map(s => s.id);
  assert.strictEqual(new Set(ids).size, ids.length);
});
test('every scheme has name/desc/eligibility in en, ta, hi', () => {
  D.list.forEach(s => ['n', 'd', 'e'].forEach(f => ['en', 'ta', 'hi'].forEach(l => assert.ok(s[f] && s[f][l] && s[f][l].length > 3, s.id + '.' + f + '.' + l))));
});
test('links are https and category/state codes are valid', () => {
  const codes = D.states.map(x => x[0]);
  D.list.forEach(s => {
    assert.ok(/^https:\/\/[^ ]+$/.test(s.link), s.id + ' link');
    assert.ok(D.categories.includes(s.cat), s.id + ' category');
    if (s.lvl === 's') assert.ok(codes.includes(s.st), s.id + ' state');
    if (s.lvl === 'c') assert.ok(!s.st, s.id + ' central should have no state');
  });
});
test('i18n languages have identical key sets', () => {
  const en = Object.keys(I.en).sort();
  ['ta', 'hi'].forEach(l => assert.deepStrictEqual(Object.keys(I[l]).sort(), en, l));
});
test('all option / reason labels exist', () => {
  const need = [];
  ['farmer','student','salaried','selfemp','worker','artisan','vendor','homemaker','unemployed','retired'].forEach(o => need.push('occ_' + o, 'r_occ_' + o));
  [0,1,2,3,4,5].forEach(i => need.push('inc' + i));
  ['general','obc','sc','st'].forEach(c => need.push('cat_' + c, 'r_cat_' + c));
  ['rural','urban'].forEach(a => need.push('area_' + a, 'r_area_' + a));
  ['female','male','other'].forEach(g => need.push(g, 'r_gender_' + g));
  ['disability','widow','bpl','pregnant','girlchild','landowner','nohouse','minority'].forEach(f => need.push('flag_' + f, 'r_flag_' + f));
  D.categories.forEach(c => need.push('cat_' + c));
  need.push('r_inc_ok', 'c_inc_edge', 'c_inc_unknown', 'r_state', 'r_age');
  ['en','ta','hi'].forEach(l => need.forEach(k => assert.ok(I[l][k], l + ':' + k)));
});
test('every rule value used in data is understood by the matcher', () => {
  const okKeys = ['ageMin','ageMax','gender','occ','cat','area','inc','flags','flagsAny','notFlags','anyOf'];
  const occ = ['farmer','student','salaried','selfemp','worker','artisan','vendor','homemaker','unemployed','retired'];
  const flags = ['disability','widow','bpl','pregnant','girlchild','landowner','nohouse','minority'];
  D.list.forEach(s => {
    Object.keys(s.rules || {}).forEach(k => assert.ok(okKeys.includes(k), s.id + ' unknown rule ' + k));
    (s.rules.occ || []).forEach(o => assert.ok(occ.includes(o), s.id + ' occ ' + o));
    [].concat(s.rules.flags || [], s.rules.flagsAny || [], s.rules.notFlags || []).forEach(f => assert.ok(flags.includes(f), s.id + ' flag ' + f));
  });
});

/* ── matcher behaviour ── */
const ids = (p) => M.matchAll(D.list, p).map(m => m.scheme.id);
const status = (p, id) => { const m = M.matchAll(D.list, p).find(x => x.scheme.id === id); return m && m.status; };

const farmerTN = { state: 'TN', age: 45, gender: 'female', occ: 'farmer', income: 1, cat: 'obc', area: 'rural', flags: ['landowner', 'bpl'] };
test('rural BPL woman farmer in TN', () => {
  const r = ids(farmerTN);
  ['pmkisan', 'pmfby', 'pmkusum', 'pmjay', 'ujjwala', 'vbgramg', 'daynrlm', 'tn_kmut', 'tn_cmchis'].forEach(x => assert.ok(r.includes(x), 'missing ' + x));
  ['tn_pudhalvan', 'nsp_sc', 'pmay_u', 'svanidhi', 'ka_gruha', 'mh_ladki'].forEach(x => assert.ok(!r.includes(x), 'unexpected ' + x));
  assert.strictEqual(status(farmerTN, 'tn_kmut'), 'strong');
  assert.strictEqual(status(farmerTN, 'tn_cmchis'), 'possible'); // 1–2.5L band straddles the ₹1.2L cut-off
});
test('SC boy student in TN', () => {
  const p = { state: 'TN', age: 19, gender: 'male', occ: 'student', income: 1, cat: 'sc', area: 'urban', flags: [] };
  const r = ids(p);
  ['nsp_sc', 'tn_pudhalvan', 'tn_naan', 'nsp_merit', 'pmkvy'].forEach(x => assert.ok(r.includes(x), 'missing ' + x));
  ['tn_pudhumai', 'tn_kmut', 'nsp_st', 'nsp_obc'].forEach(x => assert.ok(!r.includes(x), 'unexpected ' + x));
});
test('girl student gets Pudhumai Penn, boy does not', () => {
  const g = { state: 'TN', age: 18, gender: 'female', occ: 'student', income: 0, cat: 'obc', area: 'urban', flags: [] };
  assert.ok(ids(g).includes('tn_pudhumai'));
  assert.ok(!ids(Object.assign({}, g, { gender: 'male' })).includes('tn_pudhumai'));
});
test('state schemes only appear for the chosen state', () => {
  const p = { state: 'KA', age: 30, gender: 'female', occ: 'homemaker', income: 1, cat: 'general', area: 'urban', flags: [] };
  const r = ids(p);
  assert.ok(r.includes('ka_gruha'));
  assert.ok(!r.some(x => x.startsWith('tn_')));
});
test('70+ citizen gets Vay Vandana; age limits are enforced', () => {
  const p = { state: 'DL', age: 72, gender: 'male', occ: 'retired', income: 4, cat: 'general', area: 'urban', flags: [] };
  assert.ok(ids(p).includes('vayvandana'));
  assert.ok(!ids(Object.assign({}, p, { age: 69 })).includes('vayvandana'));
  assert.ok(!ids(p).includes('apy')); // over 40
});
test('unknown income downgrades to "possible" instead of excluding', () => {
  const p = Object.assign({}, farmerTN, { income: 5 });
  assert.strictEqual(status(p, 'tn_kmut'), 'possible');
});
test('income well above the limit excludes the scheme', () => {
  const p = Object.assign({}, farmerTN, { income: 4 });
  assert.ok(!ids(p).includes('tn_kmut'));
});
test('either/or rule (Stand-Up India: women OR SC/ST)', () => {
  const base = { state: 'DL', age: 30, gender: 'male', occ: 'selfemp', income: 2, cat: 'general', area: 'urban', flags: [] };
  assert.ok(!ids(base).includes('standup'));
  assert.ok(ids(Object.assign({}, base, { cat: 'sc' })).includes('standup'));
  assert.ok(ids(Object.assign({}, base, { gender: 'female' })).includes('standup'));
});
test('notFlags: rooftop solar excluded when no pucca house', () => {
  const p = { state: 'DL', age: 30, gender: 'male', occ: 'salaried', income: 3, cat: 'general', area: 'urban', flags: [] };
  assert.ok(ids(p).includes('suryaghar'));
  assert.ok(!ids(Object.assign({}, p, { flags: ['nohouse'] })).includes('suryaghar'));
});
test('results are sorted: strong matches before possible ones', () => {
  const m = M.matchAll(D.list, farmerTN);
  const firstPossible = m.findIndex(x => x.status === 'possible');
  if (firstPossible > -1) m.slice(firstPossible).forEach(x => assert.strictEqual(x.status, 'possible'));
});
test('every scheme can be matched by some profile (no dead rules)', () => {
  const occs = ['farmer','student','salaried','selfemp','worker','artisan','vendor','homemaker','unemployed','retired'];
  const allFlags = ['disability','widow','bpl','pregnant','girlchild','landowner','nohouse','minority'];
  const hit = new Set();
  D.states.forEach(([code]) => ['female', 'male'].forEach(g => occs.forEach(o => ['sc', 'st', 'obc', 'general'].forEach(c => ['rural', 'urban'].forEach(a => [0, 1].forEach(inc => [25, 45, 75].forEach(age => {
    [[], allFlags].forEach(fl => M.matchAll(D.list, { state: code, age, gender: g, occ: o, income: inc, cat: c, area: a, flags: fl }).forEach(m => hit.add(m.scheme.id)));
  })))))));
  D.list.forEach(s => assert.ok(hit.has(s.id), 'never matches: ' + s.id));
});

console.log('\n' + passed + ' checks passed' + (process.exitCode ? ' – WITH FAILURES' : ''));
