(function () {
  'use strict';
  const N = window.Numbers, P = window.Phrases, V = window.Voice, R = window.Practice, C = window.Verbs, guide = window.Pronounce.guide;
  const $ = (id) => document.getElementById(id);
  const main = $('main'), dock = $('dock'), nav = $('nav');

  const VERSION = 10;   // same number as in sw.js, shown in Help

  // iPads call themselves Macs, but Macs have no touch screen
  const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

  /* ---------- small helpers ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('dilo.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('dilo.' + k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } }
  };
  function h(tag, props, ...kids) {
    const e = document.createElement(tag);
    Object.entries(props || {}).forEach(([k, v]) => {
      if (v === null || v === undefined || v === false) return;
      if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k === 'class') e.className = v;
      else e.setAttribute(k, v === true ? '' : v);
    });
    kids.flat().forEach((c) => { if (c || c === 0) e.append(c.nodeType ? c : String(c)); });
    return e;
  }
  const put = (el, ...kids) => kids.flat().forEach((c) => { if (c) el.append(c); });
  const ICONS = {
    home: 'M3 11 12 3l9 8M6 9v11h12V9',
    search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13M15.5 15.5 21 21',
    star: 'm12 3 2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.9 6.4 20l1.3-6.2L3 9.5l6.3-.7z',
    numbers: 'M9 4 7 20M17 4l-2 16M4 9h17M3 15h17',
    back: 'M15 4 7 12l8 8',
    sound: 'M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12',
    moon: 'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z',
    sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M5 5l1.7 1.7M17.3 17.3 19 19M5 19l1.7-1.7M17.3 6.7 19 5',
    del: 'M9 5h12v14H9l-6-7zM12 9l6 6M18 9l-6 6',
    practice: 'M8 3h12v13H8zM8 7H4v14h12v-5M11 9.5l2 2 4-4',
    basics: 'M4 4h16v12h-8l-5 4v-4H4zM8 8.5h8M8 12h5',
    beach: 'M12 3a9 9 0 0 0-9 8h18a9 9 0 0 0-9-8M12 3v17M4 20h16',
    restaurant: 'M6 3v7a2.5 2.5 0 0 0 5 0V3M8.5 3v18M17 21V3c-2.5 1-3.5 4-3.5 7 0 2 1 3 3.5 3',
    taxi: 'M4 17v-5l2.5-5h11L20 12v5zM9.5 7V4h5v3M4 12h16M7 17v2.5M17 17v2.5',
    hotel: 'M3 6v13M3 16h18v3M21 16v-3a3 3 0 0 0-3-3h-7v6M7 9.5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6',
    shopping: 'M5 8h14l1 13H4zM8.5 11V7a3.5 3.5 0 0 1 7 0v4',
    transit: 'M5 4h14v13H5zM5 11h14M8 17v3M16 17v3M8 14h.010M16 14h.010',
    health: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
    smalltalk: 'M3 5h13v9H9l-4 3v-3H3zM19 9h2v9h-2v3l-4-3h-4',
    emergency: 'M12 3 2 20h20zM12 10v4.5M12 17.3v.010',
    help: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7M12 16.8v.010',
    out: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6', phone: 'M5 3h4l2 5-2.5 1.5a12 12 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2'
  };
  function icon(name) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS(s.namespaceURI, 'path'); p.setAttribute('d', ICONS[name]); s.append(p);
    return s;
  }
  let toastTimer;
  function toast(msg) {
    const t = $('toast'); t.textContent = msg; t.className = msg ? 'on' : '';
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.className = ''; }, /…$/.test(msg) ? 20000 : 6000);
  }

  /* ---------- phrases ---------- */
  const ALL = [], BY_ID = {};
  P.SCENARIOS.forEach((s) => ['phrases', 'allergies', 'replies'].forEach((part) => (s[part] || []).forEach((p) => {
    const item = Object.assign({ scene: s.name, reply: part === 'replies' }, p);
    ALL.push(item); BY_ID[p.id] = item;
  })));
  const fold = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '');
  ALL.forEach((p) => { p.hay = ' ' + fold([p.en, p.es, p.kw || '', p.scene].join(' ')).replace(/[^a-z0-9]+/g, ' '); });
  const SKIP = ['the', 'a', 'an', 'is', 'to', 'of', 'i', 'me', 'my', 'do', 'you', 'please', 'can', 'could'];
  function search(q) {
    let words = fold(q).split(/[^a-z0-9]+/).filter(Boolean);
    const useful = words.filter((w) => !SKIP.includes(w));
    if (useful.length) words = useful;
    if (!words.length) return [];
    const rank = (p) => (p.reply ? 1 : 0) - (words.every((w) => fold(p.en).includes(w)) ? 2 : 0);
    return ALL.filter((p) => words.every((w) => p.hay.includes(' ' + w))).sort((a, b) => rank(a) - rank(b));
  }

  let favs = store.get('favs', []);
  const isFav = (id) => favs.includes(id);
  function toggleFav(id) { favs = isFav(id) ? favs.filter((x) => x !== id) : favs.concat(id); store.set('favs', favs); }

  const blankEn = (p) => p.en.replace('{}', '__');
  const blankEs = (p) => p.es.replace('{}', '___');
  // Spanish joins a + el and de + el
  const join = (t) => t.replace(/(^|[\s¿])a el /g, '$1al ').replace(/(^|[\s¿])de el /g, '$1del ');

  /* ---------- Google Translate ---------- */
  function translateLink(text, label) {
    const q = 'sl=en&tl=es&op=translate' + (text ? '&text=' + encodeURIComponent(text) : '');
    const web = 'https://translate.google.com/?' + q;
    const href = /Android/i.test(navigator.userAgent)
      ? 'intent://translate.google.com/?' + q + '#Intent;scheme=https;package=com.google.android.apps.translate;S.browser_fallback_url=' + encodeURIComponent(web) + ';end'
      : web;
    return h('a', { class: 'btn translate', href, target: href === web ? '_blank' : null, rel: 'noopener noreferrer' }, icon('out'), label || 'Open Google Translate');
  }

  /* ---------- shared pieces ---------- */
  const say = (text, slow) => V.speak(text, slow, toast);
  function playButtons(getText, speak) {
    const mk = (label, slow) => h('button', { class: 'btn play' + (V.status().ok ? '' : ' off'), type: 'button', onclick: () => {
      const t = getText(); if (t) (speak || say)(t, slow); else toast('Fill in the blank first.');
    } }, icon('sound'), label);
    return [mk('Normal', false), mk('Slow', true)];
  }
  function voiceWarning() { const s = V.status(); return s.ok ? null : h('p', { class: 'warn' }, s.text); }

  /* Number pad. st = {raw, kind, ampm}; calls change() after every tap */
  function pad(st, change) {
    const press = (k) => {
      if (k === 'del') st.raw = st.raw.slice(0, -1);
      else if (k === 'clear') { st.raw = ''; st.ampm = ''; }
      else if (k === 'am' || k === 'pm') st.ampm = st.ampm === k ? '' : k;
      else if (k === '.') { if (!st.raw.includes('.')) st.raw = (st.raw || '0') + '.'; }
      else {
        const dot = st.raw.indexOf('.');
        const limit = st.kind === 'time' ? 4 : st.kind === 'digits' ? 20 : 12;
        if (dot >= 0) st.raw = (st.raw + k).slice(0, dot + 3);
        else if (st.raw.length + k.length <= limit) st.raw += k;
        if (/^(count|plain|pesos)$/.test(st.kind)) st.raw = st.raw.replace(/^0+(?=\d)/, '');
      }
      $('toast').className = '';
      if (navigator.vibrate) navigator.vibrate(8);
      change();
    };
    const key = (k, label, cls, aria) => h('button', { type: 'button', class: 'key ' + (cls || ''), 'aria-label': aria,
      // act on touch, not release, so fast typing never drops a digit
      onpointerdown: (e) => { if (e.button === 0) press(k); }, onclick: (e) => { if (e.detail === 0) press(k); } }, label);
    const time = st.kind === 'time';
    const left = time ? key('am', 'am', 'alt' + (st.ampm === 'am' ? ' on' : '')) : st.kind === 'pesos' ? key('.', '.', 'alt', 'decimal point') : h('span', { class: 'key none' });
    const right = time ? key('pm', 'pm', 'alt' + (st.ampm === 'pm' ? ' on' : '')) : key('000', '000', 'alt');
    return h('div', { class: 'pad' },
      '123'.split('').map((d) => key(d, d)), key('del', icon('del'), 'side', 'Delete last digit'),
      '456'.split('').map((d) => key(d, d)), key('clear', 'Clear', 'side small'),
      '789'.split('').map((d) => key(d, d)), left, key('0', '0'), right);
  }

  /* Shrinks the big text until it fits its box */
  function fit(box, el, max, min) {
    let size = max;
    el.style.overflowWrap = 'normal';   // so a long word shrinks the text and never splits
    el.style.fontSize = size + 'px';
    while (size > min && (box.scrollHeight > box.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1)) { size -= 2; el.style.fontSize = size + 'px'; }
    if (el.scrollWidth > el.clientWidth + 1) el.style.overflowWrap = 'anywhere';
  }

  function row(p) {
    return h('li', {}, h('button', { type: 'button', class: 'row', onclick: () => go('p/' + p.id) },
      h('span', { class: 'en' }, blankEn(p)), h('span', { class: 'es', lang: 'es' }, blankEs(p)),
      isFav(p.id) ? h('span', { class: 'mark', 'aria-label': 'Favourite' }, icon('star')) : null));
  }
  const list = (items) => h('ul', { class: 'list' }, items.map(row));
  // Splits a section into [heading, phrases] pairs. A phrase with a group name starts a new one
  const groups = (items) => items.reduce((out, p) => { if (p.group || !out.length) out.push([p.group || '', []]); out[out.length - 1][1].push(p); return out; }, []);

  /* ---------- screens ---------- */
  let installEvent = null, offlineReady = false;

  const ORDER = ['basics', 'restaurant', 'taxi', 'transit', 'hotel', 'shopping', 'beach', 'smalltalk', 'health', 'emergency'];

  function home() {
    const s = V.status();
    put(main, 
      h('header', { class: 'top' }, h('h1', {}, 'Dilo'),
        h('div', { class: 'headbtns' },
          h('button', { type: 'button', class: 'btn helpbtn', 'aria-label': window.Theme.isDark() ? 'Light colours' : 'Dark colours', onclick: () => { window.Theme.toggle(); render(true); } }, icon(window.Theme.isDark() ? 'sun' : 'moon')),
          h('button', { type: 'button', class: 'btn helpbtn', onclick: () => go('help') }, icon('help'), 'Help'))),
      h('p', { class: 'state' }, offlineReady ? 'Saved on this phone. Works offline.' : 'Not saved for offline use yet. Stay online for a moment.'),
      s.ok ? null : voiceWarning(),
      installEvent ? h('button', { type: 'button', class: 'btn install', onclick: async () => { installEvent.prompt(); await installEvent.userChoice; installEvent = null; render(); } }, 'Install on this phone') : null,
      IOS && !navigator.standalone ? h('button', { type: 'button', class: 'btn install', onclick: () => go('help') }, 'How to install on iPhone') : null,
      h('div', { class: 'tiles' }, ORDER.map((id) => {
        const sc = P.SCENARIOS.find((x) => x.id === id);
        return h('button', { type: 'button', class: 'tile ' + id, onclick: () => go('s/' + id) }, icon(id), h('span', {}, sc.name));
      })),
      h('div', { class: 'pair' }, h('button', { type: 'button', class: 'btn', onclick: () => go('practice') }, icon('practice'), 'Practice'), translateLink('', 'Google Translate')));
  }

  function scene(id) {
    const s = P.SCENARIOS.find((x) => x.id === id);
    if (!s) return home();
    const unchecked = s.phrases.some((p) => p.check);
    const note = 'A fluent speaker hasn’t checked these yet.';
    const parts = groups(s.phrases).concat(s.allergies ? [['Allergies', s.allergies, true]] : [], [['You might hear', s.replies]])
      .map(([name, items, warn]) => ({ name, head: h('h2', {}, name), body: [warn ? h('p', { class: 'note' }, note) : null, list(items)] }));
    put(main, 
      h('header', { class: 'top' }, h('h1', {}, s.name)),
      id === 'emergency' ? h('a', { class: 'btn call', href: 'tel:911' }, icon('phone'), 'Call 911 (opens the dialler)') : null,
      unchecked ? h('p', { class: 'note' }, note) : null,
      h('div', { class: 'jump', role: 'group', 'aria-label': 'Jump to' }, parts.map((g) =>
        h('button', { type: 'button', class: 'btn', onclick: () => g.head.scrollIntoView({ block: 'start' }) }, g.name))),
      parts.map((g) => [g.head, ...g.body]).flat(), translateLink());
  }

  let query = '';
  function searchScreen() {
    const out = h('div', {});
    const draw = () => {
      const hits = search(query);
      out.replaceChildren(...(query.trim()
        ? [hits.length ? list(hits) : h('p', { class: 'empty' }, 'Nothing in the app for “' + query.trim() + '”.'),
          translateLink(query.trim(), 'Open “' + query.trim() + '” in Google Translate')]
        : [h('p', { class: 'empty' }, 'Type in English or Spanish, such as “bill”, “towels” or “cuenta”.'), translateLink()]));
    };
    const box = h('input', { type: 'search', class: 'field', placeholder: 'Search phrases', 'aria-label': 'Search phrases', autocomplete: 'off', autocapitalize: 'none', enterkeyhint: 'search',
      oninput: (e) => { query = e.target.value; draw(); }, onkeydown: (e) => { if (e.key === 'Enter') e.target.blur(); } });
    box.value = query;
    put(main, h('div', { class: 'searchbar' }, box), out);
    draw();
    if (!query) box.focus();
  }

  function favScreen() {
    const items = favs.map((id) => BY_ID[id]).filter(Boolean);
    put(main, h('header', { class: 'top' }, h('h1', {}, 'Favourites')),
      items.length ? list(items) : h('p', { class: 'empty' }, 'Open a phrase and tap the star. It will show up here.'));
  }

  /* Numbers */
  const num = { raw: '', kind: 'plain', ampm: '' };
  const MODES = [['plain', 'Number'], ['pesos', 'Pesos'], ['time', 'Time'], ['digits', 'Digits']];
  function numbers() {
    const r = N.read(num.raw, num.kind, num);
    const words = h('p', { class: 'words', lang: 'es' }, r.ok ? r.text : '');
    const shown = h('p', { class: 'digits' + (num.raw.length > 9 ? ' long' : '') }, r.ok ? (num.kind === 'pesos' && /\.\d?$/.test(num.raw) && !/\.\d\d$/.test(r.digits) ? r.digits + '.' : r.digits) : num.raw || '0');
    const hint = { plain: 'Type a number', pesos: 'Type a price in pesos', time: 'Type 130 for 1:30, or 1330 for 1:30 pm', digits: 'Type a phone or room number' }[num.kind];
    const box = h('div', { class: 'result', 'aria-live': 'polite' }, shown,
      r.ok ? [words, h('p', { class: 'guide' }, guide(r.text)), r.also ? h('p', { class: 'also' }, 'You might also hear: ', h('span', { lang: 'es' }, r.also)) : null] : h('p', { class: 'hint' }, r.msg || hint));
    put(main, box);
    const change = () => { V.stop(); render(true); };
    put(dock, 
      voiceWarning(),
      h('div', { class: 'modes', role: 'group', 'aria-label': 'Say it as' }, MODES.map(([k, label]) =>
        h('button', { type: 'button', class: num.kind === k ? 'on' : '', 'aria-pressed': String(num.kind === k), onclick: () => { num.raw = num.raw.split('.')[0]; num.kind = k; change(); } }, label))),
      h('div', { class: 'plays' }, playButtons(() => (N.read(num.raw, num.kind, num).text || '')),
        h('button', { type: 'button', class: 'btn', onclick: () => (N.read(num.raw, num.kind, num).ok ? go('big') : toast('Type a number first.')) }, 'Show')),
      pad(num, change));
    fit(box, words, 32, 20);
  }

  /* One phrase, big enough to hand over */
  let fillState = null, padOpen = false;
  const texts = store.get('texts', {});
  function big(p, number) {
    const f = p && p.fill ? P.FILLS[p.fill] : null;
    if (f && (!fillState || fillState.id !== p.id)) {
      fillState = { id: p.id, raw: f.kind === 'text' ? texts[p.fill] || '' : '', kind: f.kind, ampm: '' };
      padOpen = f.kind !== 'text';
    }
    let val = null, es, spoken, sound, figure = '';
    const compute = () => {
      if (number) { es = spoken = number.text; sound = guide(es); figure = number.digits; return; }
      if (!f) { es = p.es; spoken = p.say || p.es; sound = guide(spoken); return; }
      if (f.kind === 'text') { const t = fillState.raw.trim(); val = t ? { ok: true, text: t } : { ok: false }; }
      else { val = N.read(fillState.raw, f.kind, Object.assign({ ampm: fillState.ampm }, f)); figure = val.ok ? val.digits : ''; }
      const put = (tpl, x) => tpl.replace('{}', () => x);
      es = val.ok ? join(put(p.es, val.text)) : blankEs(p);
      spoken = val.ok ? es : '';
      // typed names stay as typed in the guide, everything else is spelled out
      if (f.kind === 'text' && val.ok) {
        const name = es.includes(val.text) ? val.text : val.text.replace(/^el /, '');
        const at = es.indexOf(name);
        sound = guide(es.slice(0, at)) + '“' + name + '”' + guide(es.slice(at + name.length));
      } else sound = guide(es);
    };
    compute();
    const esEl = h('p', { class: 'bigtext', lang: 'es' }, es);
    const gEl = h('p', { class: 'guide' }, sound);
    const figEl = figure ? h('p', { class: 'figure' }, figure) : null;
    const box = h('div', { class: 'show' },
      p ? h('p', { class: 'en' }, blankEn(p)) : null, esEl, figEl, gEl,
      p && p.note ? h('p', { class: 'note' }, p.note) : null,
      val && val.also ? h('p', { class: 'also' }, 'You might also hear: ', h('span', { lang: 'es' }, val.also)) : null,
      val && !val.ok && val.msg ? h('p', { class: 'warn' }, val.msg) : null);
    const size = () => fit(box, esEl, 60, 26);

    if (f && f.kind === 'text') {
      const input = h('input', { class: 'field', type: 'search', placeholder: f.ask, 'aria-label': f.ask, autocomplete: 'off', enterkeyhint: 'done',
        oninput: (e) => { fillState.raw = e.target.value; texts[p.fill] = e.target.value; store.set('texts', texts); compute(); esEl.textContent = es; gEl.textContent = sound; size(); },
        onkeydown: (e) => { if (e.key === 'Enter') e.target.blur(); } });
      input.value = fillState.raw;
      put(main, h('div', { class: 'searchbar' }, input));
    }
    put(main, box);

    const change = () => { V.stop(); render(true); };
    put(dock, voiceWarning());
    if (f && f.kind !== 'text') {
      if (padOpen) put(dock, h('p', { class: 'ask' }, f.ask), pad(fillState, change));
      put(dock, h('button', { type: 'button', class: 'btn fillbtn', onclick: () => { padOpen = !padOpen; render(true); } }, padOpen ? 'Done' : 'Change the number'));
    }
    const star = p ? h('button', { type: 'button', class: 'btn star' + (isFav(p.id) ? ' on' : ''), 'aria-pressed': String(isFav(p.id)), 'aria-label': 'Favourite', onclick: () => { toggleFav(p.id); render(true); } }, icon('star')) : null;
    put(dock, h('div', { class: 'plays last' }, h('button', { type: 'button', class: 'btn', 'aria-label': 'Back', onclick: back }, icon('back')), playButtons(() => spoken), star));
    size();
  }

  /* ---------- practice ---------- */
  const log = store.get('practice', {});
  const setIds = (id) => {
    const of = (s) => [s.phrases, s.replies].map((l) => l.map((p) => p.id));
    const sc = P.SCENARIOS.find((s) => s.id === id);
    if (id === 'mix') return R.blend(ORDER.map((x) => P.SCENARIOS.find((s) => s.id === x)).filter((s) => !s.phrases.some((p) => p.check)).flatMap(of));
    if (id === 'fav') return favs.filter((x) => BY_ID[x]);
    if (id === 'allergies') return P.SCENARIOS.flatMap((s) => s.allergies || []).map((p) => p.id);
    return sc ? R.blend(of(sc)) : [];
  };
  const setName = (id) => ({ mix: 'A mix of everyday phrases', fav: 'Favourites', allergies: 'Allergies' }[id] || (P.SCENARIOS.find((s) => s.id === id) || {}).name);

  // Verbs for a topic. The mix uses every everyday topic.
  const verbUses = (id) => (id === 'mix' ? ORDER.flatMap(C.uses) : C.uses(id).concat((window.HealthVerbs[id] || []).map(C.use)));
  const TENSE = { present: 'Present: what you do', past: 'Past: what you did', future: 'Future: what you’ll do', mixed: 'All three mixed' };
  const left = (c) => [c.due ? c.due + ' to review' : '', c.fresh ? c.fresh + ' new' : ''].filter(Boolean).join(', ') || 'All done for today';

  // One topic: its phrases, or its verbs in each tense
  function topic(id) {
    const uses = verbUses(id), day = R.today();
    if (!uses.length) return practiceMenu();
    const row = (name, es, ids, onclick) => h('li', {}, h('button', { type: 'button', class: 'row', onclick }, h('span', { class: 'en' }, name), es ? h('span', { class: 'es', lang: 'es' }, es) : null, h('span', { class: 'es' }, left(R.counts(ids, log, day)))));
    put(main, h('header', { class: 'top' }, h('button', { type: 'button', class: 'btn', 'aria-label': 'Back', onclick: back }, icon('back')), h('h1', {}, setName(id))),
      h('ul', { class: 'list' }, row('Phrases', '', setIds(id), () => { card = null; go('practice/' + id); })),
      h('h2', {}, 'Verb tenses'), h('p', {}, 'Pick the right form of the verb. Dilo marks it for you.'),
      h('ul', { class: 'list' }, Object.keys(TENSE).map((t) => row(TENSE[t], t === 'mixed' ? '' : C.sentence(uses[0], t, 0).es, C.cards(uses, t), () => { drill = null; go('tense/' + id + '/' + t); }))));
  }

  function practiceMenu() {
    const day = R.today();
    const sets = ['mix', 'fav', ...ORDER, 'allergies'].map((id) => [id, setIds(id)]).filter(([, ids]) => ids.length);
    put(main, h('header', { class: 'top' }, h('h1', {}, 'Practice')),
      h('h2', {}, 'Listen to prices'), h('p', {}, 'Dilo says a price. You type what you heard. Captions show each word as it’s said, and you can turn them off. Prices you miss come back sooner.'),
      V.status().ok ? null : h('p', { class: 'warn' }, 'This needs a Spanish voice, and this phone has none yet. See Help.'),
      h('div', { class: 'pair' }, Object.entries(R.LEVELS).map(([k, label]) => h('button', { type: 'button', class: 'btn', onclick: () => { ear = null; go('listen/' + k); } }, label))),
      h('h2', {}, 'Phrases and verb tenses'), h('p', {}, 'Pick a topic. Rounds of ' + R.ROUND + '. The ones you miss come back sooner.'),
      h('ul', { class: 'list' }, sets.map(([id, ids]) => {
        const c = R.counts(ids, log, day), uses = verbUses(id);
        c.due += R.counts(C.cards(uses, 'mixed'), log, day).due;
        return h('li', {}, h('button', { type: 'button', class: 'row', onclick: () => { card = null; go((uses.length ? 'topic/' : 'practice/') + id); } }, h('span', { class: 'en' }, setName(id)), h('span', { class: 'es' }, left(c))));
      })));
  }

  // Blanks get a believable example, so you practise a whole sentence
  const any = (l) => l[Math.floor(Math.random() * l.length)];
  const SAMPLE = { people: [2, 3, 4, 5, 6], nights: [2, 3, 4, 5], days: [3, 4, 5, 7, 10], minutes: [5, 10, 15, 20], hours: [2, 3, 4, 6], tacos: [2, 3, 4, 5], kilos: [2, 3], tickets: [2, 3, 4],
    pesos: [50, 80, 100, 150, 200, 300, 500], time: [130, 200, 415, 600, 1000], digits: [104, 215, 307, 412], number: [2, 3, 4, 5],
    place: [['the airport', 'el aeropuerto'], ['the market', 'el mercado'], ['the beach', 'la playa']], address: [['the main square', 'la plaza principal']], name: [['López', 'López']], me: [['Ana', 'Ana']], home: [['London', 'Londres']] };
  function example(p) {
    if (!p.fill) return { en: p.en, es: p.es, say: p.say || p.es };
    const f = P.FILLS[p.fill], x = any(SAMPLE[p.fill]);
    const val = f.kind === 'text' ? { digits: x[0], text: x[1] } : N.read(String(x), f.kind, f);
    const es = join(p.es.replace('{}', () => val.text));
    return { en: p.en.replace('{}', () => val.digits.replace('$', '')), es, say: es };
  }

  let card = null, ear = null, drill = null;
  const backBtn = () => h('button', { type: 'button', class: 'btn', 'aria-label': 'Back', onclick: back }, icon('back'));
  const wide = (label, onclick, cls) => h('button', { type: 'button', class: 'btn grow ' + (cls || ''), onclick }, label);
  const progress = (s) => h('p', { class: 'state' }, (s.total - new Set(s.queue).size + 1) + ' of ' + s.total + (s.missed.has(s.queue[0]) ? ' · again' : ''));

  function practise(id) {
    if (!card || card.set !== id) {
      const queue = R.pick(setIds(id), log, R.today());
      if (!queue.length) return practiceMenu();
      card = { set: id, queue, total: queue.length, missed: new Set(), open: false, ex: example(BY_ID[queue[0]]) };
    }
    const c = card;
    if (!c.queue.length) {
      put(main, h('div', { class: 'show' }, h('h1', {}, 'Round done'),
        h('p', { class: 'words' }, (c.total - c.missed.size) + ' of ' + c.total + ' right the first time'),
        c.missed.size ? [h('h2', {}, 'Coming back tomorrow'), list([...c.missed].map((x) => BY_ID[x]))] : h('p', {}, 'Nothing missed.')));
      put(dock, h('div', { class: 'plays last' }, backBtn(), wide('Another round', () => { card = null; render(); }, 'play')));
      return;
    }
    const p = BY_ID[c.queue[0]], listen = p.reply && V.status().ok;
    const esEl = c.open || p.reply && !listen ? h('p', { class: 'bigtext', lang: 'es' }, c.ex.es) : null;
    const enEl = c.open || !p.reply ? h('p', { class: c.open ? 'en' : 'bigtext' }, c.ex.en) : null;
    const box = h('div', { class: 'show' }, progress(c),
      c.open ? null : h('p', { class: 'ask' }, !p.reply ? 'Say this in Spanish:' : listen ? 'Listen. What does it mean?' : 'What does this mean?'),
      enEl, esEl, c.open || p.reply && !listen ? h('p', { class: 'guide' }, guide(c.ex.say)) : null,
      c.open && p.note ? h('p', { class: 'note' }, p.note) : null,
      p.check ? h('p', { class: 'note' }, 'A fluent speaker hasn’t checked this yet.') : null);
    put(main, box);
    const plays = c.open || p.reply ? playButtons(() => c.ex.say) : null;
    put(dock, voiceWarning());
    if (c.open) {
      const mark = (got) => () => {
        log[p.id] = R.grade(log[p.id], got, R.today()); store.set('practice', log);
        if (!got) c.missed.add(p.id);
        c.queue = R.next(c.queue, got); c.open = false; V.stop();
        const n = BY_ID[c.queue[0]];
        if (n) { c.ex = example(n); if (n.reply && V.status().ok) say(c.ex.say, false); }
        render();
      };
      put(dock, h('div', { class: 'plays' }, plays), h('div', { class: 'plays last' }, backBtn(), wide('Missed it', mark(false)), wide('Got it', mark(true), 'gold')));
    } else {
      if (plays) put(dock, h('div', { class: 'plays' }, plays));
      put(dock, h('div', { class: 'plays last' }, backBtn(), wide('Show answer', () => { c.open = true; render(); }, 'gold')));
    }
    const big = esEl || enEl;
    if (big && big.className === 'bigtext') fit(box, big, 48, 26);
  }

  /* Verb tenses: pick the form that fits the sentence */
  function tenses(id, tense) {
    const uses = TENSE[tense] ? verbUses(id) : [];
    if (!uses.length) return practiceMenu();
    const deal = (c) => {
      const k = C.parse(c), u = any(uses.filter((x) => x.verb === k.verb));
      return Object.assign(k, C.sentence(u, k.tense, k.who, any([0, 1, 2, 3, 4, 5])), { options: C.choices(k.verb, k.tense, k.who) });
    };
    if (!drill || drill.set !== id + '/' + tense) {
      const queue = R.pick(C.cards(uses, tense), log, R.today());
      drill = { set: id + '/' + tense, queue, total: queue.length, missed: new Set(), chose: null, q: deal(queue[0]) };
    }
    const d = drill;
    if (!d.queue.length) {
      put(main, h('div', { class: 'show' }, h('h1', {}, 'Round done'), h('p', { class: 'words' }, (d.total - d.missed.size) + ' of ' + d.total + ' right the first time'),
        d.missed.size ? [h('h2', {}, 'Coming back tomorrow'), h('ul', { class: 'list' }, [...d.missed].map((c) => { const q = deal(c); return h('li', {}, h('button', { type: 'button', class: 'row', onclick: () => say(q.es, true) }, h('span', { class: 'en' }, q.en), h('span', { class: 'es', lang: 'es' }, q.es))); })), h('p', {}, 'Tap one to hear it slowly.')] : h('p', {}, 'Nothing missed.')));
      put(dock, h('div', { class: 'plays last' }, backBtn(), wide('Another round', () => { drill = null; render(); }, 'play')));
      return;
    }
    const q = d.q, open = d.chose !== null, got = d.chose === q.form;
    const note = P.SCENARIOS.some((s) => s.id === id && s.phrases.some((p) => p.check)) ? h('p', { class: 'note' }, 'A fluent speaker hasn’t checked this yet.') : null;
    if (!open) {
      const box = h('div', { class: 'show' }, progress(d), h('p', { class: 'ask' }, 'Which form of ', h('span', { lang: 'es' }, q.verb), ' goes with ', h('span', { lang: 'es' }, q.pronoun), '?'), h('p', { class: 'bigtext' }, q.en), h('p', { class: 'words blank', lang: 'es' }, q.blank), note);
      put(main, box);
      put(dock, h('div', { class: 'pair options', lang: 'es' }, q.options.map((o) => h('button', { type: 'button', class: 'btn', onclick: () => {
        d.chose = o; log[d.queue[0]] = R.grade(log[d.queue[0]], o === q.form, R.today(), true); store.set('practice', log);
        render(); if (V.status().ok) say(q.es, false);
      } }, o))), h('div', { class: 'plays last' }, backBtn()));
      fit(box, box.querySelector('.bigtext'), 34, 22);
      return;
    }
    put(main, h('div', { class: 'show' }, progress(d), h('h1', { class: 'verdict' }, got ? 'Correct' : 'Not quite'), got ? null : h('p', {}, 'You picked ', h('b', { lang: 'es' }, d.chose), '. It’s:'),
      h('p', { class: 'words', lang: 'es' }, q.es), h('p', { class: 'guide' }, guide(q.es)), h('p', { class: 'en' }, q.en),
      h('ul', { class: 'forms', lang: 'es' }, C.forms(q.verb, q.tense).map((f, i) => h('li', { class: i === q.who ? 'on' : '' }, h('span', {}, C.PEOPLE[i]), h('b', {}, f))))));
    put(dock, voiceWarning(), h('div', { class: 'plays' }, playButtons(() => q.es)), h('div', { class: 'plays last' }, backBtn(), wide('Next', () => {
      if (!got) d.missed.add(d.queue[0]);
      d.queue = R.next(d.queue, got); d.chose = null; V.stop();
      if (d.queue.length) d.q = deal(d.queue[0]);
      render();
    }, 'gold')));
  }

  /* Captions: words appear as the voice says them */
  let captions = store.get('captions', true), cap = { text: '', shown: 0, at: -1 }, capTimers = [];
  const pace = store.get('pace', {});
  const syllables = (w) => guide(w).split('-').length;
  function paintCaption() {
    const el = $('caption');
    if (!el) return;
    const all = el.dataset.all === '1', live = cap.text === el.dataset.text;
    if (!all && !live) { el.replaceChildren('Listen, then type the price.'); return; }
    el.replaceChildren(...el.dataset.text.split(' ').flatMap((w, i) => {
      if (!all && i >= cap.shown) return [];
      const m = /^(se)([st])(enta)$/.exec(w);     // the one letter that tells 60 from 70
      return [h('span', { class: live && i === cap.at ? 'now' : '' }, m ? [m[1], h('u', {}, m[2]), m[3]] : w), ' '];
    }));
  }
  const captionLine = (text, all) => h('p', { id: 'caption', class: 'words', lang: 'es', 'data-text': text, 'data-all': all ? '1' : '0' });
  function stopCaption() { capTimers.forEach(clearTimeout); capTimers = []; }
  function sayCaptioned(text, slow) {
    const words = text.split(' '), size = words.map(syllables), key = slow ? 'slow' : 'normal';
    const show = (i) => { cap.shown = Math.max(cap.shown, i + 1); cap.at = i; paintCaption(); };
    stopCaption(); cap = { text, shown: 0, at: -1 }; paintCaption();
    const mine = cap;
    V.speak(text, slow, toast, {
      start() {
        if (cap !== mine) return;
        const p = R.pace(pace[key] || [], slow);
        let t = p.lead;
        words.forEach((w, i) => { capTimers.push(setTimeout(() => { if (cap === mine) show(i); }, t)); t += p.each * size[i]; });
      },
      word(at) { if (cap !== mine) return; stopCaption(); show(text.slice(0, at + 1).split(' ').length - 1); },
      end(ms) {
        if (cap !== mine) return;
        stopCaption(); cap.shown = words.length; cap.at = -1; paintCaption();
        if (ms > 200) { pace[key] = (pace[key] || []).concat([[size.reduce((a, b) => a + b, 0), ms]]).slice(-12); store.set('pace', pace); }
      }
    });
  }

  function listening(level) {
    if (!R.LEVELS[level]) return practiceMenu();
    if (!ear || ear.set !== level) { const queue = R.priceRound(level, log, R.today()); ear = { set: level, queue, total: queue.length, missed: new Set(), st: { raw: '', kind: 'pesos' }, open: false }; }
    const e = ear, read = (c) => N.read((c / 100).toFixed(2), 'pesos');
    if (!e.queue.length) {
      put(main, h('div', { class: 'show' }, h('h1', {}, 'Round done'), h('p', { class: 'words' }, (e.total - e.missed.size) + ' of ' + e.total + ' right the first time'),
        e.missed.size ? [h('h2', {}, 'Coming back tomorrow'), h('ul', { class: 'list' }, [...e.missed].map((c) => h('li', {}, h('button', { type: 'button', class: 'row', onclick: () => say(read(c).text, true) }, h('span', { class: 'en' }, read(c).digits), h('span', { class: 'es', lang: 'es' }, read(c).text))))), h('p', {}, 'Tap one to hear it slowly.')] : h('p', {}, 'Nothing missed.')));
      put(dock, h('div', { class: 'plays last' }, backBtn(), wide('Another round', () => { ear = null; render(); }, 'play')));
      return;
    }
    const price = e.queue[0], right = read(price), typed = N.read(e.st.raw, 'pesos');
    const same = typed.ok && Math.round(+e.st.raw * 100) === price;
    const toggle = h('button', { type: 'button', class: 'btn cc' + (captions ? ' on' : ''), 'aria-pressed': String(captions), onclick: () => { captions = !captions; store.set('captions', captions); render(true); } }, captions ? 'Captions on' : 'Captions off');
    put(main, h('div', { class: 'show' }, h('div', { class: 'bar' }, progress(e), e.open ? null : toggle), e.open
      ? [h('h1', { class: 'verdict' }, same ? 'Correct' : 'Not quite'), same ? null : h('p', {}, 'You typed ' + typed.digits + '. It was:'),
        h('p', { class: 'digits' }, right.digits), captionLine(right.text, true), h('p', { class: 'guide' }, guide(right.text))]
      : [h('p', { class: 'digits' }, e.st.raw ? (/\.\d?$/.test(e.st.raw) ? '$' + N.group(+e.st.raw.split('.')[0]) + '.' + e.st.raw.split('.')[1] : typed.digits) : '$'), typed.msg ? h('p', { class: 'warn' }, typed.msg) : null, captions ? captionLine(right.text, false) : h('p', { class: 'words' }, 'Listen, then type the price.')]));
    paintCaption();
    const plays = h('div', { class: 'plays' }, playButtons(() => right.text, sayCaptioned));
    put(dock, voiceWarning(), plays);
    if (e.open) {
      put(dock, h('div', { class: 'plays last' }, backBtn(), wide('Next', () => {
        if (!same) e.missed.add(price);
        e.queue = R.next(e.queue, same); e.open = false; e.st = { raw: '', kind: 'pesos' }; V.stop();
        if (e.queue.length) sayCaptioned(read(e.queue[0]).text, false);
        render();
      }, 'gold')));
    } else put(dock, pad(e.st, () => render(true)), h('div', { class: 'plays last' }, backBtn(), wide('Check', () => { if (!typed.ok) return toast('Type the price first.'); R.gradePrice(log, level, price, same, R.today()); store.set('practice', log); e.open = true; render(); }, 'gold')));
  }

  /* Step-by-step setup, with the reader's own kind of phone opened first */
  function guides() {
    const part = (title, open, ...blocks) => h('details', { open }, h('summary', {}, title),
      blocks.map(([name, steps]) => [h('h3', {}, name), h('ol', {}, steps.map((t) => h('li', {}, t)))]).flat());
    const iphone = part('iPhone and iPad', IOS,
      ['Install Dilo', [
        'Open this page in Safari.',
        'Tap the Share button. If you don’t see it, tap ••• first.',
        'Scroll down and tap Add to Home Screen. If you see Open as Web App, leave it on. Tap Add.',
        'While you still have wifi, open Dilo from its new icon. Wait until Home says “Works offline”. The icon keeps its own copy, so don’t skip this.']],
      ['Get the Spanish voice', [
        'Most iPhones already have one. Tap a voice above to hear it.',
        'No sound? Turn off silent mode and turn the volume up.',
        'Still no Spanish, or it sounds poor? Open the iPhone’s Settings, then Accessibility, then Read & Speak. On iOS 18 and earlier it’s called Spoken Content.',
        'Tap Voices. If you don’t see it, turn on Speak Selection first.',
        'Tap Spanish and find the voices for Mexico. Paulina is a good choice. Tap the download button if there is one, and wait for it to finish.',
        'Close Dilo fully and open it again. In Help, choose “Spanish (Mexico) · chosen by your device”.',
        'Turn on airplane mode and test it.']]);
    const android = part('Most Android phones', !IOS,
      ['Install Dilo', ['Open this page in Chrome and wait until Home says “Works offline”.', 'Tap Install on this phone. If you don’t see it, tap ⋮, then Add to Home screen, then Install.']],
      ['Get the Spanish voice', [
        'Open your phone’s Settings and search for “text-to-speech”.',
        'Open the text-to-speech settings, choose Install voice data, and download Spanish (Mexico). If Mexico isn’t listed, choose Spanish (United States). Menu names vary by phone.',
        'Close Dilo fully and open it again.', 'Turn on airplane mode and test it.']]);
    const graphene = part('Android with GrapheneOS', false,
      ['Get the Spanish voice', [
        'The built-in voice is English only. Install the free app SherpaTTS from f-droid.org.',
        'Inside SherpaTTS, download the voice es_MX-ald-medium.',
        'Tick “Apply system settings” there, so Dilo’s Slow button works.',
        'In the phone’s text-to-speech settings, choose SherpaTTS as the preferred engine.',
        'Restart the phone. Then turn on airplane mode and test it.']]);
    return IOS ? [iphone, android, graphene] : [android, graphene, iphone];
  }

  /* Looks online for a newer version, waits until all of it is saved, then reopens Help on it */
  const newer = async () => (await caches.keys()).some((k) => +k.replace('dilo-', '') > VERSION);
  let checking = false;
  async function checkUpdate() {
    if (checking) return;
    checking = true;
    try {
      if (!navigator.onLine) throw new Error('offline');
      toast('Checking for updates…');
      const reg = await navigator.serviceWorker.getRegistration();
      await reg.update();
      const sw = reg.installing || reg.waiting;
      if (sw && sw.state !== 'activated') {
        toast('Getting the new version…');
        await new Promise((done, fail) => {
          const look = () => (sw.state === 'activated' ? done() : sw.state === 'redundant' ? fail() : null);
          sw.addEventListener('statechange', look); look(); setTimeout(fail, 60000);
        });
      }
      if (await newer()) location.reload();
      else toast('You have the latest version.');
    } catch (e) { toast('Couldn’t check. Make sure you’re online, then try again.'); }
    checking = false;
  }

  function help() {
    const s = V.status(), cur = V.current();
    put(main, h('header', { class: 'top' }, h('h1', {}, 'Help')),
      h('section', { class: 'card' }, h('h2', {}, 'Offline'), h('p', {}, offlineReady ? 'The app is saved on this phone and works with no internet.' : 'Not saved yet. Keep the app open online for a few seconds.'),
        h('p', {}, 'Google Translate is a separate app. To use it offline, open it while you have wifi, tap the language at the bottom, then tap the download arrow beside Spanish.')),
      h('section', { class: 'card' }, h('h2', {}, 'Voice'), h('p', { class: s.ok ? '' : 'warn' }, s.text),
        V.list().length ? h('p', {}, 'Tap one to hear it and use it:') : null,
        h('div', { class: 'voices' }, V.list().map((v) => h('button', { type: 'button', class: 'btn' + (v === cur ? ' on' : ''), onclick: () => { V.choose(v.voiceURI); render(true); say('Buenas tardes. Son doscientos cincuenta pesos.', false); } }, V.label(v) + (v.localService === false ? ', online' : '') + ' · ' + v.name))),
        V.list().length ? null : h('button', { type: 'button', class: 'btn', onclick: () => say('Buenas tardes. Son doscientos cincuenta pesos.', false) }, icon('sound'), 'Test the voice'),
        h('p', {}, 'No sound, or an English accent? Use the steps for your phone below, while you have wifi.')),
      h('section', { class: 'card' }, h('h2', {}, 'Updates'), h('p', {}, 'You have version ' + VERSION + '. Dilo updates itself when you open it online. To check now:'),
        h('ol', {}, ['Connect to wifi or data.', 'Tap Check for updates.', 'If there’s a new version, Dilo reloads and the number above goes up.'].map((t) => h('li', {}, t))),
        h('button', { type: 'button', class: 'btn update', onclick: checkUpdate }, 'Check for updates'),
        h('p', {}, 'Didn’t work? Close Dilo fully, open it online, wait 10 seconds, then close and open it again. Your favourites stay.')),
      h('section', { class: 'card' }, h('h2', {}, 'Set up your phone'), guides()),
      h('section', { class: 'card' }, h('h2', {}, 'Reading the pronunciation guide'),
        h('p', {}, 'Say it as if it were English. Lean on the part in CAPITALS.'),
        h('ul', {}, ['ah = father', 'eh = bed', 'ee = see', 'oh = go', 'oo = food', 'ow = cow', 'ay = day', 's = always as in sun, never z', 'rr = rolled', 'g and gh = go'].map((x) => h('li', {}, x)))),
      h('section', { class: 'card' }, h('h2', {}, 'Privacy'), h('p', {}, 'No login and no tracking. Your favourites, practice progress, chosen voice and colours, and any place or name you type stay on this phone. Text leaves the app only if you tap the Google Translate button.'),
        h('button', { type: 'button', class: 'btn', onclick: () => { Object.keys(texts).forEach((k) => delete texts[k]); store.set('texts', texts); fillState = null; toast('Typed names and places cleared.'); } }, 'Clear names and places I typed')));
  }

  /* ---------- moving around ---------- */
  const scrolls = {};
  let depth = 0, last = null;
  const route = () => decodeURIComponent(location.hash.slice(1));
  function go(r) { if (r === route()) return; depth++; location.hash = r; }
  function back() { if (depth > 0) { depth--; history.back(); } else location.replace('#'); }

  function render(same) {
    const r = route(), [kind, id, sub] = r.split('/');
    if (last !== null && last !== r) scrolls[last] = main.scrollTop;
    const keepTop = same ? main.scrollTop : kind === 'p' || kind === 'big' || kind === 'listen' || kind === 'tense' || id && kind === 'practice' ? 0 : scrolls[r] || 0;
    main.replaceChildren(); dock.replaceChildren();
    let full = false;
    if (kind === 's') scene(id);
    else if (kind === 'p' && BY_ID[id]) { full = true; document.body.className = 'full'; big(BY_ID[id]); }
    else if (kind === 'big') {
      const val = N.read(num.raw, num.kind, num);
      if (val.ok) { full = true; document.body.className = 'full'; big(null, val); } else home();
    }
    else if (kind === 'search') searchScreen();
    else if (kind === 'fav') favScreen();
    else if (kind === 'numbers') { document.body.className = 'nums'; numbers(); }
    else if (kind === 'practice' && id) { document.body.className = 'full'; practise(id); full = !!dock.childNodes.length; }
    else if (kind === 'practice') practiceMenu();
    else if (kind === 'topic') topic(id);
    else if (kind === 'tense') { document.body.className = 'full'; tenses(id, sub); full = !!dock.childNodes.length; }
    else if (kind === 'listen') { document.body.className = 'full'; listening(id); full = !!dock.childNodes.length; }
    else if (kind === 'help') help();
    else home();
    document.body.className = full ? 'full' : kind === 'numbers' ? 'nums' : '';
    nav.replaceChildren(...[['', 'home', 'Home'], ['search', 'search', 'Search'], ['fav', 'star', 'Favourites'], ['numbers', 'numbers', 'Numbers']].map(([to, ic, label]) =>
      h('button', { type: 'button', class: (r === to ? 'on ' : '') + ic, 'aria-current': r === to ? 'page' : null, onclick: () => { if (to === 'search' && r !== 'search') query = ''; go(to); } }, icon(ic), h('span', {}, label))));
    main.scrollTop = keepTop;
    last = r;
  }

  window.addEventListener('hashchange', () => { V.stop(); stopCaption(); if (!route().startsWith('p/')) fillState = null; $('toast').className = ''; render(); });
  window.addEventListener('resize', () => { if (document.activeElement && document.activeElement.tagName === 'INPUT') return; render(true); });
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvent = e; if (route() === '') render(true); });
  window.addEventListener('appinstalled', () => { installEvent = null; if (route() === '') render(true); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { V.stop(); stopCaption(); } else V.refresh(); });
  let voiceSeen = '';
  V.onChange(() => {
    const now = V.status().text + V.list().length;
    if (now === voiceSeen) return;
    voiceSeen = now;
    if (!(document.activeElement && document.activeElement.tagName === 'INPUT')) render(true);
  });

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
    navigator.serviceWorker.ready.then(() => {
      offlineReady = true;
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
      if (['', 'help'].includes(route())) render(true);
    });
  }
  render();
})();
