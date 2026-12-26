/* SchemeFinder – app logic (vanilla JS, no dependencies) */
(function () {
  'use strict';

  var D = window.SF_DATA, M = window.SF_MATCHER, I = window.SF_I18N;
  var LANGS = ['en', 'ta', 'hi'];
  var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia && matchMedia('(pointer: fine)').matches;

  /* ───────── storage (safe) ───────── */
  var LS = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
  };

  /* ───────── state ───────── */
  var st = {
    lang: 'en', view: 'home', step: 0, editing: false, profile: {}, saved: [],
    filter: { tab: 'all', q: '', topic: 'all' }, typingTimer: null
  };

  var $ = function (id) { return document.getElementById(id); };

  /* ───────── helpers ───────── */
  function t(k, p) {
    var s = I[st.lang] && I[st.lang][k];
    if (s == null) s = I.en[k];
    if (s == null) return k;
    if (p) s = s.replace(/\{(\w+)\}/g, function (m, n) { return p[n] != null ? p[n] : m; });
    return s;
  }
  function pick(obj) { return (obj && (obj[st.lang] || obj.en)) || ''; }

  function append(el, kids) {
    if (kids == null || kids === false) return;
    if (Array.isArray(kids)) { kids.forEach(function (k) { append(el, k); }); return; }
    el.appendChild(typeof kids === 'object' ? kids : document.createTextNode(String(kids)));
  }
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v; // only ever used with static icon markup
      else if (k.indexOf('on') === 0 && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    });
    append(el, kids);
    return el;
  }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }

  var ICON = {
    ext: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    mark: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg>',
    markOn: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg>',
    pencil: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z"/></svg>'
  };

  function stateName(code) {
    for (var i = 0; i < D.states.length; i++) if (D.states[i][0] === code) return D.states[i][1];
    return code || '';
  }
  function money(n) {
    if (n >= 100000) return '₹' + String(Math.round(n / 10000) / 10) + ' ' + t('lakh');
    return '₹' + n.toLocaleString('en-IN');
  }

  /* ───────── questions ───────── */
  var OCC = ['farmer', 'student', 'salaried', 'selfemp', 'worker', 'artisan', 'vendor', 'homemaker', 'unemployed', 'retired'];
  var Q = [
    { id: 'state', type: 'state', key: 'qState' },
    { id: 'age', type: 'number', key: 'qAge' },
    { id: 'gender', type: 'single', key: 'qGender', opts: function () { return [['female', 'female'], ['male', 'male'], ['other', 'other']]; } },
    { id: 'occ', type: 'single', key: 'qOcc', opts: function () { return OCC.map(function (o) { return [o, 'occ_' + o]; }); } },
    { id: 'income', type: 'single', key: 'qIncome', opts: function () { return [0, 1, 2, 3, 4, 5].map(function (i) { return [i, 'inc' + i]; }); } },
    { id: 'cat', type: 'single', key: 'qCat', opts: function () { return ['general', 'obc', 'sc', 'st'].map(function (c) { return [c, 'cat_' + c]; }); } },
    { id: 'area', type: 'single', key: 'qArea', opts: function () { return [['rural', 'area_rural'], ['urban', 'area_urban']]; } },
    {
      id: 'flags', type: 'multi', key: 'qFlags', opts: function () {
        var g = st.profile.gender, out = [];
        ['disability', 'widow', 'bpl', 'pregnant', 'girlchild', 'landowner', 'nohouse', 'minority'].forEach(function (f) {
          if (f === 'pregnant' && g === 'male') return;
          if (f === 'widow' && g === 'male') return;
          out.push([f, 'flag_' + f]);
        });
        return out;
      }
    }
  ];

  function optLabelKey(q, v) {
    var o = q.opts ? q.opts() : [];
    for (var i = 0; i < o.length; i++) if (o[i][0] === v) return o[i][1];
    return null;
  }
  function answerLabel(q, v) {
    if (v == null) return '';
    if (q.type === 'state') return stateName(v);
    if (q.type === 'number') return String(v);
    if (q.type === 'multi') {
      if (!v.length) return t('noneApply');
      return v.map(function (f) { return t('flag_' + f); }).join(', ');
    }
    var k = optLabelKey(q, v);
    return k ? t(k) : String(v);
  }
  function plain(label) { return label.replace(/^[^\p{L}\p{N}₹]+/u, '').trim(); } // strip leading emoji for chips

  /* ───────── persistence ───────── */
  function saveProfile() { LS.set('sf_profile', st.profile); }
  function profileComplete() {
    var p = st.profile;
    return !!(p.state && typeof p.age === 'number' && p.gender && p.occ && p.income != null && p.cat && p.area && Array.isArray(p.flags));
  }
  function cleanProfile() {
    var p = JSON.parse(JSON.stringify(st.profile));
    p.flags = Array.isArray(p.flags) ? p.flags : [];
    return p;
  }

  /* ───────── toast ───────── */
  var toastTimer;
  function toast(msg) {
    var el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2400);
  }

  /* ───────── i18n application ───────── */
  function applyI18n() {
    document.documentElement.lang = I[st.lang]._html;
    document.title = 'SchemeFinder – ' + t('tagline');
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-aria]'), function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'))); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-ph]'), function (el) { el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph'))); });
    Array.prototype.forEach.call(document.querySelectorAll('#lang-seg button'), function (b) {
      var on = b.getAttribute('data-lang') === st.lang;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.classList.toggle('on', on);
    });
  }
  function setLang(l) {
    if (LANGS.indexOf(l) === -1) return;
    st.lang = l; LS.set('sf_lang', l);
    applyI18n();
    if (st.view === 'chat') renderChat({ keepFocus: true });
    if (st.view === 'results') renderResults();
  }

  /* ───────── theme & font ───────── */
  function setTheme(th) {
    document.documentElement.setAttribute('data-theme', th);
    LS.set('sf_theme', th);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', th === 'dark' ? '#0e1517' : '#0d7c66');
  }
  function setFont(n) {
    n = Math.max(0, Math.min(2, n));
    document.documentElement.setAttribute('data-font', n);
    LS.set('sf_font', n);
    $('font-down').disabled = n === 0;
    $('font-up').disabled = n === 2;
  }

  /* ───────── view routing ───────── */
  function go(view, push) {
    st.view = view;
    ['home', 'chat', 'results'].forEach(function (v) { $('view-' + v).hidden = v !== view; });
    if (push !== false) { try { history.pushState({ view: view }, '', '#' + view); } catch (e) {} }
    window.scrollTo(0, 0);
    var head = { home: 'home-title', chat: 'chat-title', results: 'results-title' }[view];
    var el = $(head); if (el) { try { el.focus({ preventScroll: true }); } catch (e) {} }
    if (view === 'home') updateHome();
  }
  function updateHome() { $('resume-btn').hidden = !(LS.get('sf_done', false) && profileComplete()); }

  /* ───────── CHAT ───────── */
  function bubble(from, content, extraClass) {
    var wrap = h('div', { class: 'msg ' + from + (extraClass ? ' ' + extraClass : '') }, [
      from === 'bot' ? h('span', { class: 'avatar', 'aria-hidden': 'true', html: '<svg viewBox="0 0 64 64" width="20" height="20"><circle cx="28" cy="28" r="12" fill="none" stroke="#fff" stroke-width="6"/><path d="M37 37l11 11" stroke="#fbbf24" stroke-width="7" stroke-linecap="round"/></svg>' }) : null,
      h('div', { class: 'bubble' }, content)
    ]);
    return wrap;
  }
  function typingBubble() {
    return bubble('bot', h('span', { class: 'dots', role: 'img', 'aria-label': t('typing') }, [h('i'), h('i'), h('i')]), 'typing');
  }

  function renderChat(opts) {
    opts = opts || {};
    clearTimeout(st.typingTimer);
    var q = Q[st.step];
    var log = $('chat-log'), dock = $('chat-dock');
    clear(log); clear(dock);

    // progress
    var n = st.step + 1, total = Q.length;
    $('chat-title').textContent = st.editing ? t('editAnswers') : t('step', { n: n, t: total });
    $('progress').setAttribute('aria-valuenow', String(st.editing ? total : st.step));
    $('progress-bar').style.width = (st.editing ? 100 : (st.step / total) * 100) + '%';
    $('chat-back').querySelector('span').textContent = t('back');

    if (!st.editing) {
      log.appendChild(bubble('bot', t('botIntro')));
      for (var i = 0; i < st.step; i++) {
        log.appendChild(bubble('bot', t(Q[i].key)));
        log.appendChild(bubble('user', answerLabel(Q[i], st.profile[Q[i].id])));
      }
    }

    var animate = !!opts.typing && !reduceMotion;
    if (animate) {
      var tb = typingBubble();
      log.appendChild(tb);
      scrollEnd();
      st.typingTimer = setTimeout(function () {
        log.removeChild(tb);
        showCurrent();
      }, 520);
    } else {
      showCurrent();
    }

    function showCurrent() {
      log.appendChild(bubble('bot', t(q.key), 'current'));
      dock.appendChild(renderDock(q));
      scrollEnd();
      if (!opts.keepFocus) focusDock(q);
    }
  }

  function scrollEnd() {
    var dock = $('chat-dock');
    var target = dock || $('chat-log');
    try { target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'end' }); } catch (e) {}
  }
  function focusDock(q) {
    if (!finePointer) return;
    var f = $('chat-dock').querySelector('input');
    if (f) { try { f.focus({ preventScroll: true }); } catch (e) {} }
  }

  function renderDock(q) {
    if (q.type === 'state') return dockState();
    if (q.type === 'number') return dockNumber();
    if (q.type === 'multi') return dockMulti(q);
    return dockSingle(q);
  }

  function dockState() {
    var input = h('input', { type: 'search', class: 'input', placeholder: t('searchState'), 'aria-label': t('qState'), autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
    var list = h('div', { class: 'picker-list', role: 'group', 'aria-label': t('qState') });
    function fill() {
      var q = input.value.trim().toLowerCase(), n = 0;
      clear(list);
      D.states.forEach(function (s) {
        if (q && s[1].toLowerCase().indexOf(q) === -1) return;
        n++;
        var on = st.profile.state === s[0];
        list.appendChild(h('button', { type: 'button', class: 'opt' + (on ? ' sel' : ''), 'aria-pressed': on ? 'true' : 'false', onclick: function () { answer(s[0]); } }, s[1]));
      });
      if (!n) list.appendChild(h('p', { class: 'muted pad' }, t('noState')));
    }
    input.addEventListener('input', fill);
    input.addEventListener('keydown', function (e) {
      var first = list.querySelector('button');
      if (e.key === 'Enter' && first) { e.preventDefault(); first.click(); }
      if (e.key === 'ArrowDown' && first) { e.preventDefault(); first.focus(); }
    });
    list.addEventListener('keydown', function (e) {
      var btns = Array.prototype.slice.call(list.querySelectorAll('button'));
      var i = btns.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' && i < btns.length - 1) { e.preventDefault(); btns[i + 1].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); if (i > 0) btns[i - 1].focus(); else input.focus(); }
    });
    fill();
    return h('div', { class: 'dock-inner picker' }, [input, list]);
  }

  function dockNumber() {
    var cur = st.profile.age;
    var input = h('input', { type: 'number', inputmode: 'numeric', min: '1', max: '110', class: 'input big', placeholder: t('agePh'), 'aria-label': t('qAge'), value: cur != null ? String(cur) : null });
    var err = h('p', { class: 'err', role: 'alert' });
    function submit() {
      var v = parseInt(input.value, 10);
      if (!(v >= 1 && v <= 110)) {
        err.textContent = t('ageErr'); input.setAttribute('aria-invalid', 'true'); input.focus(); return;
      }
      answer(v);
    }
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
    input.addEventListener('input', function () { err.textContent = ''; input.removeAttribute('aria-invalid'); });
    return h('div', { class: 'dock-inner' }, [
      h('div', { class: 'row' }, [input, h('button', { type: 'button', class: 'btn primary lg', onclick: submit }, t('cont'))]),
      err
    ]);
  }

  function dockSingle(q) {
    var cur = st.profile[q.id];
    var chips = q.opts().map(function (o) {
      var on = cur === o[0];
      return h('button', {
        type: 'button', class: 'chip' + (on ? ' sel' : ''), 'aria-pressed': on ? 'true' : 'false',
        onclick: function (e) {
          var b = e.currentTarget; b.classList.add('sel');
          setTimeout(function () { answer(o[0]); }, reduceMotion ? 0 : 140);
        }
      }, t(o[1]));
    });
    return h('div', { class: 'dock-inner' }, h('div', { class: 'chips' + (chips.length > 4 ? ' many' : '') }, chips));
  }

  function dockMulti(q) {
    var sel = (st.profile.flags || []).slice();
    var opts = q.opts();
    sel = sel.filter(function (f) { return opts.some(function (o) { return o[0] === f; }); });
    var btns = [];
    var none = h('button', { type: 'button', class: 'chip none', onclick: function () { sel = []; paint(); } }, t('noneApply'));
    function paint() {
      btns.forEach(function (b) {
        var on = sel.indexOf(b.v) !== -1;
        b.el.classList.toggle('sel', on); b.el.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      var n = sel.length === 0;
      none.classList.toggle('sel', n); none.setAttribute('aria-pressed', n ? 'true' : 'false');
    }
    opts.forEach(function (o) {
      var el = h('button', {
        type: 'button', class: 'chip', onclick: function () {
          var i = sel.indexOf(o[0]);
          if (i === -1) sel.push(o[0]); else sel.splice(i, 1);
          paint();
        }
      }, t(o[1]));
      btns.push({ v: o[0], el: el });
    });
    paint();
    var cta = h('button', { type: 'button', class: 'btn primary lg block', onclick: function () { answer(sel.slice()); } }, st.editing ? t('done') : t('showResults'));
    return h('div', { class: 'dock-inner' }, [
      h('div', { class: 'chips many' }, btns.map(function (b) { return b.el; }).concat([none])),
      cta
    ]);
  }

  function answer(v) {
    var q = Q[st.step];
    st.profile[q.id] = v;
    saveProfile();
    if (st.editing) { st.editing = false; finishToResults(); return; }
    st.step++;
    if (st.step >= Q.length) { finishToResults(); return; }
    renderChat({ typing: true });
  }

  function finishToResults() {
    LS.set('sf_done', true);
    st.filter = { tab: 'all', q: '', topic: 'all' };
    $('scheme-search').value = '';
    go('results');
    renderResults();
  }

  function chatBack() {
    if (st.editing) { st.editing = false; go('results'); renderResults(); return; }
    if (st.step === 0) { go('home'); return; }
    st.step--;
    renderChat();
  }
  function chatRestart() {
    st.profile = {}; st.step = 0; st.editing = false; LS.del('sf_profile'); LS.del('sf_done');
    renderChat({ typing: false });
  }
  function startNew() {
    st.profile = {}; st.step = 0; st.editing = false; LS.del('sf_profile'); LS.del('sf_done');
    go('chat'); renderChat({ typing: false });
  }

  /* ───────── RESULTS ───────── */
  var matches = [];

  function renderResults() {
    var p = cleanProfile();
    matches = M.matchAll(D.list, p);
    var n = matches.length;
    $('results-count').textContent = n === 1 ? t('resCountOne') : t('resCount', { n: n });

    // profile chips (tap to edit)
    var pc = $('profile-chips'); clear(pc);
    pc.setAttribute('aria-label', t('yourProfile'));
    Q.forEach(function (q, i) {
      var label = plain(answerLabel(q, st.profile[q.id]));
      if (q.id === 'flags' && st.profile.flags && st.profile.flags.length > 2) label = st.profile.flags.length + ' ✓';
      pc.appendChild(h('button', { type: 'button', class: 'pchip', title: t('editAnswers'), onclick: function () { editQuestion(i); } }, [
        h('span', { class: 'pchip-text' }, label || '—'), h('span', { class: 'pchip-ic', html: ICON.pencil })
      ]));
    });

    renderTabs();
    renderTopics();
    renderList();
  }

  function editQuestion(i) { st.editing = true; st.step = i; go('chat'); renderChat({}); }

  function savedItems() {
    var byId = {};
    matches.forEach(function (m) { byId[m.scheme.id] = m; });
    var out = [];
    st.saved.forEach(function (id) {
      if (byId[id]) { out.push(byId[id]); return; }
      for (var i = 0; i < D.list.length; i++) if (D.list[i].id === id) { out.push({ scheme: D.list[i], status: null, reasons: [], checks: [] }); break; }
    });
    return out;
  }

  function counts() {
    var c = { all: matches.length, central: 0, state: 0, saved: st.saved.length };
    matches.forEach(function (m) { if (m.scheme.lvl === 'c') c.central++; else c.state++; });
    return c;
  }

  function renderTabs() {
    var c = counts(), box = $('tabs'); clear(box);
    [['all', 'fAll'], ['central', 'fCentral'], ['state', 'fState'], ['saved', 'fSaved']].forEach(function (x) {
      var on = st.filter.tab === x[0];
      box.appendChild(h('button', {
        type: 'button', role: 'tab', class: 'tab' + (on ? ' on' : ''), 'aria-selected': on ? 'true' : 'false',
        onclick: function () { st.filter.tab = x[0]; renderTabs(); renderList(); }
      }, [t(x[1]), h('span', { class: 'cnt' }, String(c[x[0]]))]));
    });
  }

  function renderTopics() {
    var box = $('topics'); clear(box);
    box.setAttribute('aria-label', t('allTopics'));
    var present = {};
    matches.forEach(function (m) { present[m.scheme.cat] = true; });
    var cats = D.categories.filter(function (c) { return present[c]; });
    var ico = { agri: '🌾', health: '🩺', edu: '🎓', housing: '🏠', women: '👩', business: '🏪', jobs: '🛠️', social: '🤝' };
    var mk = function (id, label) {
      var on = st.filter.topic === id;
      return h('button', { type: 'button', class: 'topic' + (on ? ' on' : ''), 'aria-pressed': on ? 'true' : 'false', onclick: function () { st.filter.topic = id; renderTopics(); renderList(); } }, label);
    };
    box.appendChild(mk('all', t('allTopics')));
    cats.forEach(function (c) { box.appendChild(mk(c, ico[c] + ' ' + t('cat_' + c))); });
  }

  function applyFilters() {
    var base = st.filter.tab === 'saved' ? savedItems() : matches.slice();
    var q = st.filter.q.trim().toLowerCase();
    return base.filter(function (m) {
      var s = m.scheme;
      if (st.filter.tab === 'central' && s.lvl !== 'c') return false;
      if (st.filter.tab === 'state' && s.lvl !== 's') return false;
      if (st.filter.topic !== 'all' && s.cat !== st.filter.topic) return false;
      if (q) {
        var hay = (pick(s.n) + ' ' + s.n.en + ' ' + pick(s.d) + ' ' + t('cat_' + s.cat)).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function renderList() {
    var box = $('results-list'); clear(box);
    var items = applyFilters();
    if (!items.length) {
      box.appendChild(h('div', { class: 'empty' }, [
        h('div', { class: 'empty-ic', 'aria-hidden': 'true' }, '🔍'),
        h('h2', null, t('emptyTitle')),
        h('p', null, t('emptyText')),
        h('button', { type: 'button', class: 'btn primary', onclick: function () { st.filter = { tab: 'all', q: '', topic: 'all' }; $('scheme-search').value = ''; renderTabs(); renderTopics(); renderList(); } }, t('fAll'))
      ]));
      return;
    }
    var strong = items.filter(function (m) { return m.status === 'strong'; });
    var possible = items.filter(function (m) { return m.status === 'possible'; });
    var other = items.filter(function (m) { return !m.status; });
    var group = function (title, arr) {
      if (!arr.length) return;
      if (title) box.appendChild(h('h2', { class: 'group-title' }, [title, h('span', { class: 'cnt' }, String(arr.length))]));
      var grid = h('div', { class: 'grid' });
      arr.forEach(function (m) { grid.appendChild(card(m)); });
      box.appendChild(grid);
    };
    var showHeadings = (strong.length && possible.length) || st.filter.tab !== 'saved';
    group(showHeadings ? t('groupStrong') : null, strong);
    group(showHeadings ? t('groupPossible') : null, possible);
    group(null, other);
  }

  function isSaved(id) { return st.saved.indexOf(id) !== -1; }
  function toggleSave(id) {
    var i = st.saved.indexOf(id);
    if (i === -1) st.saved.push(id); else st.saved.splice(i, 1);
    LS.set('sf_saved', st.saved);
    renderTabs();
    if (st.filter.tab === 'saved') renderList();
  }

  function reasonText(r) {
    var p = { state: stateName(st.profile.state) };
    if (r.p) Object.keys(r.p).forEach(function (k) { p[k] = r.p[k]; });
    if (p.max != null) p.max = money(p.max);
    return t((r.k.indexOf('inc_') === 0 && r.k !== 'inc_ok' ? 'c_' : 'r_') + r.k, p);
  }

  function card(m) {
    var s = m.scheme;
    var cat = { agri: '🌾', health: '🩺', edu: '🎓', housing: '🏠', women: '👩', business: '🏪', jobs: '🛠️', social: '🤝' }[s.cat];
    var saved = isSaved(s.id);
    var el = h('article', { class: 'scheme' + (m.status ? ' ' + m.status : ''), 'data-id': s.id });

    el.appendChild(h('div', { class: 'scheme-top' }, [
      h('span', { class: 'pill' }, cat + ' ' + t('cat_' + s.cat)),
      h('span', { class: 'pill ' + (s.lvl === 'c' ? 'central' : 'statept') }, s.lvl === 'c' ? t('centralTag') : t('stateTag', { state: stateName(s.st) })),
      m.status ? h('span', { class: 'badge ' + m.status }, m.status === 'strong' ? '✓ ' + t('strong') : '≈ ' + t('possible')) : null,
      h('button', {
        type: 'button', class: 'save' + (saved ? ' on' : ''), 'aria-pressed': saved ? 'true' : 'false',
        'aria-label': (saved ? t('saved') : t('save')) + ': ' + pick(s.n), title: saved ? t('saved') : t('save'),
        html: saved ? ICON.markOn : ICON.mark,
        onclick: function (e) {
          toggleSave(s.id);
          var b = e.currentTarget, on = isSaved(s.id);
          if (document.body.contains(b)) {
            b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
            b.innerHTML = on ? ICON.markOn : ICON.mark; b.title = on ? t('saved') : t('save');
          }
        }
      })
    ]));

    el.appendChild(h('h3', { class: 'scheme-name' }, pick(s.n)));
    el.appendChild(h('p', { class: 'scheme-desc' }, pick(s.d)));

    if (m.reasons && m.reasons.length) {
      var seen = {}, lis = [];
      m.reasons.forEach(function (r) { var tx = reasonText(r); if (!seen[tx] && lis.length < 4) { seen[tx] = 1; lis.push(h('li', null, tx)); } });
      el.appendChild(h('ul', { class: 'why', 'aria-label': t('why') }, lis));
    }
    if (m.checks && m.checks.length) {
      el.appendChild(h('ul', { class: 'warn', 'aria-label': t('check') }, m.checks.map(function (c) { return h('li', null, reasonText(c)); })));
    }
    if (s.closed) el.appendChild(h('p', { class: 'closed' }, '⚠ ' + t('closed')));

    el.appendChild(h('details', { class: 'who' }, [h('summary', null, t('who')), h('p', null, pick(s.e))]));

    el.appendChild(h('div', { class: 'actions' }, [
      h('a', { class: 'btn primary apply', href: s.link, target: '_blank', rel: 'noopener noreferrer', title: t('openLink') }, [t('apply'), h('span', { html: ICON.ext, 'aria-hidden': 'true' })])
    ]));
    return el;
  }

  /* ───────── share / print ───────── */
  function shareText() {
    var lines = [t('shareTitle') + ':', ''];
    matches.slice(0, 15).forEach(function (m) { lines.push('• ' + pick(m.scheme.n) + ' – ' + m.scheme.link); });
    lines.push('', t('shareFooter'));
    return lines.join('\n');
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { toast(t('copied')); }, function () { fallbackCopy(text); });
    }
    fallbackCopy(text);
  }
  function fallbackCopy(text) {
    var ta = h('textarea', { style: 'position:fixed;opacity:0;top:0;left:0' }); ta.value = text;
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast(t('copied')); } catch (e) {}
    document.body.removeChild(ta);
  }
  function doShare() {
    var text = shareText();
    if (navigator.share) {
      navigator.share({ title: t('shareTitle'), text: text }).catch(function (e) { if (e && e.name !== 'AbortError') copyText(text); });
    } else copyText(text);
  }
  var openedForPrint = [];
  window.addEventListener('beforeprint', function () {
    openedForPrint = [];
    Array.prototype.forEach.call(document.querySelectorAll('details.who'), function (d) { if (!d.open) { d.open = true; openedForPrint.push(d); } });
  });
  window.addEventListener('afterprint', function () { openedForPrint.forEach(function (d) { d.open = false; }); openedForPrint = []; });

  /* ───────── init ───────── */
  function init() {
    // language
    var l = LS.get('sf_lang', null);
    if (!l) { var nav = (navigator.language || 'en').slice(0, 2); l = LANGS.indexOf(nav) !== -1 ? nav : 'en'; }
    st.lang = l;
    st.profile = LS.get('sf_profile', {}) || {};
    st.saved = LS.get('sf_saved', []) || [];
    if (!Array.isArray(st.saved)) st.saved = [];
    setFont(parseInt(LS.get('sf_font', 0), 10) || 0);
    setTheme(document.documentElement.getAttribute('data-theme') || 'light');
    applyI18n();

    // events
    Array.prototype.forEach.call(document.querySelectorAll('#lang-seg button'), function (b) { b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); }); });
    $('theme-btn').addEventListener('click', function () { setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'); });
    $('font-up').addEventListener('click', function () { setFont((parseInt(document.documentElement.getAttribute('data-font'), 10) || 0) + 1); });
    $('font-down').addEventListener('click', function () { setFont((parseInt(document.documentElement.getAttribute('data-font'), 10) || 0) - 1); });
    $('brand').addEventListener('click', function (e) { e.preventDefault(); go('home'); });
    $('start-btn').addEventListener('click', startNew);
    $('resume-btn').addEventListener('click', function () { if (profileComplete()) { go('results'); renderResults(); } else startNew(); });
    $('chat-back').addEventListener('click', chatBack);
    $('chat-restart').addEventListener('click', chatRestart);
    $('btn-edit').addEventListener('click', function () { st.editing = false; st.step = 0; go('chat'); renderChat({}); });
    $('btn-share').addEventListener('click', doShare);
    $('btn-print').addEventListener('click', function () { window.print(); });
    $('scheme-search').addEventListener('input', function (e) { st.filter.q = e.target.value; renderList(); });
    $('clear-data').addEventListener('click', function () {
      if (!window.confirm(t('clearConfirm'))) return;
      ['sf_profile', 'sf_done', 'sf_saved'].forEach(LS.del);
      st.profile = {}; st.saved = []; st.step = 0; st.editing = false;
      toast(t('cleared'));
      go('home'); updateHome();
    });

    window.addEventListener('popstate', function (e) {
      var v = e.state && e.state.view || 'home';
      if (v === 'results' && !profileComplete()) v = 'home';
      if (v === 'chat') { st.editing = false; if (st.step >= Q.length) st.step = Q.length - 1; }
      go(v, false);
      if (v === 'chat') renderChat({ keepFocus: true });
      if (v === 'results') renderResults();
    });

    try { history.replaceState({ view: 'home' }, '', location.pathname + location.search); } catch (e) {}
    go('home', false);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
