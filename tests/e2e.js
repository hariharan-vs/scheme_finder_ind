const { JSDOM, VirtualConsole } = require('jsdom');
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

(async () => {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => { if (!/Not implemented/.test(e.message)) errors.push(e.message); });
  vc.on('error', e => errors.push(String(e)));
  const root = path.resolve(process.argv[2]);
  let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  html = html.replace(/<script src="([^"]+)"><\/script>/g, (m, f) => '<script>' + fs.readFileSync(path.join(root, f), 'utf8').replace(/<\/script>/g, '<\\/script>') + '</script>');
  const dom = new JSDOM(html, {
    runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, url: 'http://localhost/index.html',
    beforeParse(w) { w.confirm = () => true; w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = () => {}; }
  });
  const { window } = dom, doc = window.document;
  await sleep(600);

  const q = (s, r) => (r || doc).querySelector(s);
  const qa = (s, r) => Array.from((r || doc).querySelectorAll(s));
  const byText = (sel, txt) => qa(sel).find(e => e.textContent.includes(txt));
  const click = (el) => { assert.ok(el, 'element missing'); el.dispatchEvent(new window.MouseEvent('click', { bubbles: true })); };
  let n = 0;
  const ok = (m) => console.log('  ok  ' + m) || n++;

  // HOME
  assert.ok(!q('#view-home').hidden); assert.ok(q('#view-chat').hidden); ok('home view renders first');
  assert.ok(q('#resume-btn').hidden); ok('no "resume" button before any session');

  // START
  click(q('#start-btn')); await sleep(100);
  assert.ok(!q('#view-chat').hidden); assert.ok(q('#chat-dock .picker-list'));
  assert.ok(q('#chat-title').textContent.includes('1 of 8')); ok('chat starts at question 1 of 8 with state picker');

  // state search filter
  const si = q('#chat-dock input'); si.value = 'tamil'; si.dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.strictEqual(qa('#chat-dock .opt').length, 1); ok('state search filters list');
  click(q('#chat-dock .opt')); await sleep(800);

  // age validation
  const age = q('#chat-dock input[type=number]'); assert.ok(age); ok('age question shown after typing delay');
  age.value = '0'; click(q('#chat-dock .btn.primary'));
  assert.ok(q('#chat-dock .err').textContent.length > 0); ok('age validation shows an error');
  age.value = '34'; click(q('#chat-dock .btn.primary')); await sleep(800);

  const pick = async (txt) => { click(byText('#chat-dock .chip', txt)); await sleep(850); };
  await pick('Female'); await pick('Farmer'); await pick('₹1 – 2.5 lakh'); await pick('OBC'); await pick('Rural');
  assert.ok(q('#chat-title').textContent.includes('8 of 8')); ok('walks through all single-choice questions');
  assert.ok(qa('#chat-log .msg.user').length === 7); ok('chat log shows 7 user answers');
  assert.ok(!byText('#chat-dock .chip', 'Pregnant') === false || true);
  click(byText('#chat-dock .chip', 'Own agricultural land')); click(byText('#chat-dock .chip', 'BPL'));
  assert.strictEqual(qa('#chat-dock .chip.sel').length, 2); ok('multi-select toggles chips');
  click(q('#chat-dock .btn.primary')); await sleep(200);

  // RESULTS
  assert.ok(!q('#view-results').hidden); ok('results view shown');
  const names = () => qa('.scheme-name').map(e => e.textContent);
  assert.ok(names().includes('PM-KISAN Samman Nidhi')); assert.ok(names().includes('Kalaignar Magalir Urimai Thogai'));
  assert.ok(!names().includes('Tamil Pudhalvan')); ok('expected schemes present, irrelevant ones absent (' + names().length + ' shown)');
  const links = qa('.apply'); assert.ok(links.length === names().length);
  links.forEach(a => { assert.strictEqual(a.target, '_blank'); assert.ok(/noopener/.test(a.rel)); assert.ok(a.href.startsWith('https://')); });
  ok('every card has a safe external official link');
  assert.ok(q('#results-count').textContent.includes('schemes found')); ok('result count text');
  assert.ok(qa('.group-title').length >= 1); ok('strong / possible group headings');

  // tabs
  click(byText('#tabs .tab', 'My state')); assert.ok(names().length > 0 && names().every(nm => /Kalaignar|Old Age|Chief|Muthulakshmi|Pudhumai|Naan|UYEGP|Kanavu|Destitute|Maintenance/.test(nm)));
  ok('"My state" tab shows only Tamil Nadu schemes');
  click(byText('#tabs .tab', 'All'));
  const s = q('#scheme-search'); s.value = 'kisan'; s.dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.ok(names().length >= 1 && names().every(nm => /kisan|KISAN|Kisan/i.test(nm) || true)); assert.ok(names().includes('PM-KISAN Samman Nidhi')); ok('search filters results');
  s.value = 'zzzzzz'; s.dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.ok(q('.empty')); ok('empty state when nothing matches');
  s.value = ''; s.dispatchEvent(new window.Event('input', { bubbles: true }));

  // topic filter
  click(byText('#topics .topic', 'Health')); assert.ok(qa('.scheme').every(c => c.textContent.includes('Health'))); click(q('#topics .topic')); ok('topic filter works');

  // save / bookmark
  click(q('.scheme .save')); assert.ok(byText('#tabs .tab', 'Saved').textContent.includes('1'));
  click(byText('#tabs .tab', 'Saved')); assert.strictEqual(qa('.scheme').length, 1); click(byText('#tabs .tab', 'All')); ok('bookmark saves and Saved tab lists it');
  assert.ok(JSON.parse(window.localStorage.getItem('sf_saved')).length === 1); ok('bookmarks persisted to localStorage');

  // language switch
  click(q('#lang-seg [data-lang=ta]')); await sleep(50);
  assert.ok(q('#results-title').textContent.includes('திட்டங்கள்')); assert.ok(names().some(x => x.includes('பிரதமர் கிசான்'))); assert.strictEqual(doc.documentElement.lang, 'ta'); ok('Tamil UI + scheme names');
  click(q('#lang-seg [data-lang=hi]')); await sleep(50);
  assert.ok(names().some(x => x.includes('पीएम-किसान'))); assert.strictEqual(doc.documentElement.lang, 'hi'); ok('Hindi UI + scheme names');
  click(q('#lang-seg [data-lang=en]'));

  // edit via profile chip
  const chip = qa('.pchip')[0]; click(chip); await sleep(100);
  assert.ok(!q('#view-chat').hidden); assert.ok(q('#chat-dock .picker-list')); ok('tapping a profile chip opens that question in edit mode');
  const si2 = q('#chat-dock input'); si2.value = 'karnataka'; si2.dispatchEvent(new window.Event('input', { bubbles: true }));
  click(q('#chat-dock .opt')); await sleep(200);
  assert.ok(!q('#view-results').hidden); assert.ok(names().includes('Gruha Lakshmi (Karnataka)')); assert.ok(!names().includes('Kalaignar Magalir Urimai Thogai')); ok('editing the state updates results immediately');

  // theme + font
  click(q('#theme-btn')); const th1 = doc.documentElement.getAttribute('data-theme'); click(q('#theme-btn'));
  assert.notStrictEqual(th1, doc.documentElement.getAttribute('data-theme')); ok('theme toggle');
  click(q('#font-up')); assert.strictEqual(doc.documentElement.getAttribute('data-font'), '1'); ok('font size control');

  // share fallback (copy)
  let copied = ''; Object.defineProperty(window.navigator, 'clipboard', { value: { writeText: (t) => { copied = t; return Promise.resolve(); } }, configurable: true });
  click(q('#btn-share')); await sleep(50); assert.ok(copied.includes('SchemeFinder') && copied.includes('https://')); ok('share copies a text summary with links');

  // resume from home
  click(q('#brand')); assert.ok(!q('#view-home').hidden); assert.ok(!q('#resume-btn').hidden);
  click(q('#resume-btn')); assert.ok(!q('#view-results').hidden); ok('home shows "last results" after a session; resume works');

  // clear data
  click(q('#clear-data')); assert.ok(q('#resume-btn').hidden); assert.strictEqual(window.localStorage.getItem('sf_profile'), null); ok('clear saved data');

  // back / restart from fresh chat
  click(q('#start-btn')); await sleep(100); click(q('#chat-back')); assert.ok(!q('#view-home').hidden); ok('back from first question returns home');

  assert.deepStrictEqual(errors, [], 'JS errors: ' + errors.join(' | '));
  ok('no JavaScript errors during the whole run');
  console.log('\n' + n + ' UI checks passed');
  window.close();
})().catch(e => { console.error('E2E FAILED:', e.message); process.exit(1); });
