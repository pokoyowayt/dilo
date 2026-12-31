/* Uses the phone's own Spanish voice. Mexican first, then other Latin American, then Spain. */
(function (root) {
  'use strict';
  const synth = root.speechSynthesis;
  const LATAM = ['MX', 'US', '419', 'CO', 'PE', 'CL', 'AR', 'VE', 'EC', 'GT', 'CR', 'PA', 'DO', 'CU', 'BO', 'HN', 'SV', 'NI', 'PY', 'UY', 'PR'];
  const PLACE = { MX: 'Mexico', US: 'Latin America, US', 419: 'Latin America', ES: 'Spain', CO: 'Colombia', AR: 'Argentina', PE: 'Peru', CL: 'Chile' };
  let voices = [], current = null, checked = false, listed = false, unlisted = '', keep = null, timer = 0;
  const listeners = [];
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } } };

  const code = (v) => (v.lang || '').replace(/_/g, '-');          // some phones write es_MX
  const region = (v) => (code(v).split('-').slice(1).find((p) => /^([A-Z]{2}|419)$/i.test(p)) || '').toUpperCase();
  const isSpanish = (v) => /^(es|spa)(-|$)/i.test(code(v));
  // iPhones list robotic novelty voices (Grandma, Rocko...) and often hide the good ones. Asking for
  // Mexican Spanish without naming a voice lets the iPhone use its own normal one.
  const isApple = (v) => /^com\.apple\./.test(v.voiceURI || '');
  const isNovelty = (v) => /eloquence/i.test(v.voiceURI || '') || /^(Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b/.test(v.name || '');
  const AUTO = { auto: true, lang: 'es-MX', voiceURI: 'auto', name: 'chosen by your device', localService: true };
  // A voice that works offline beats a closer accent that needs internet.
  const score = (v) => { const i = LATAM.indexOf(region(v)); return (v.localService === false ? 1000 : 0) + (i < 0 ? 100 : i) + (v.auto ? 0.5 : 0); };

  function label(v) { const r = region(v); return 'Spanish' + (r ? ' (' + (PLACE[r] || r) + ')' : ''); }

  function refresh() {
    if (!synth) { checked = true; return; }
    const all = synth.getVoices() || [];
    const seen = new Set();
    voices = all.filter((v) => isSpanish(v) && !isNovelty(v) && !seen.has(v.voiceURI) && seen.add(v.voiceURI));
    if (all.some((v) => isSpanish(v) && (isApple(v) || isNovelty(v)))) voices.push(AUTO);
    voices.sort((a, b) => score(a) - score(b));
    const saved = store.get('dilo.voice');
    current = voices.find((v) => v.voiceURI === saved) || voices[0] || null;
    listed = all.length > 0;
    if (listed) checked = true;
    listeners.forEach((f) => f());
  }

  function status() {
    if (current) {
      const mx = region(current) === 'MX';
      return { ok: true, mx, label: label(current),
        text: 'Voice: ' + label(current) + (mx ? '' : '. No Mexican voice found, so this is the closest one.') +
          (current.localService === false ? ' It may need internet.' : '') };
    }
    if (!checked) return { ok: true, pending: true, label: 'checking', text: 'Checking for a Spanish voice…' };
    // Some speech apps (SherpaTTS is one) work but never tell the browser which voices they have.
    if (synth && !listed && unlisted !== 'failed') {
      return { ok: true, label: 'unlisted', text: unlisted === 'works' ? 'Voice: your phone’s speech app, set to Mexican Spanish.'
        : 'Your phone doesn’t list its voices, so I can’t tell if it has Spanish. Test it below.' };
    }
    return { ok: false, label: 'none', text: 'No Spanish voice found on this phone. Read the pronunciation guide aloud instead.' };
  }

  // watch (optional) follows along: start(), word(position in the text), end(milliseconds). Not every voice reports words.
  function speak(text, slow, tell, watch) {
    if (!synth || (!current && listed)) { refresh(); if (!synth || (!current && listed)) return tell(status().text); }
    const guessing = !current;
    keep = null; synth.cancel(); clearTimeout(timer);
    const u = new SpeechSynthesisUtterance(text);
    if (current && !current.auto) u.voice = current;
    u.lang = current ? code(current) : 'es-MX';
    u.rate = slow ? 0.55 : 0.95;
    const result = (r) => { if (guessing && unlisted !== r) { unlisted = r; listeners.forEach((f) => f()); } };
    const failed = () => {
      if (keep !== u) return;
      stop(); result('failed');
      tell('No sound. The Spanish voice may not be set up. Go to Home, then Help.');
    };
    let began = 0;
    u.onstart = () => { if (keep !== u) return; clearTimeout(timer); tell(''); result('works'); began = Date.now(); if (watch) watch.start(); };
    if (watch) {
      u.onboundary = (e) => { if (keep === u && e.name !== 'sentence') watch.word(e.charIndex); };
      u.onend = () => { if (keep === u) watch.end(began ? Date.now() - began : 0); };
    }
    u.onerror = (e) => { if (e.error !== 'interrupted' && e.error !== 'canceled') failed(); };
    keep = u;                                   // Chrome can drop an utterance nobody holds on to
    // Offline voices can take several seconds to load the first time
    timer = setTimeout(() => { if (keep !== u) return; tell('Getting the voice ready…'); timer = setTimeout(failed, 18000); }, 2000);
    // Android can lose speech sent right after cancel. iPhones only allow speech sent during the tap itself.
    if (/Android/i.test(navigator.userAgent)) setTimeout(() => { if (keep === u) synth.speak(u); }, 60);
    else synth.speak(u);
  }

  function stop() { keep = null; clearTimeout(timer); if (synth) synth.cancel(); }
  function choose(uri) { store.set('dilo.voice', uri); refresh(); }

  if (synth) {
    refresh();
    if (synth.addEventListener) synth.addEventListener('voiceschanged', refresh); else synth.onvoiceschanged = refresh;
    setTimeout(refresh, 800);
  }
  setTimeout(() => { checked = true; refresh(); listeners.forEach((f) => f()); }, 2500);

  root.Voice = { speak, stop, status, choose, refresh, label, list: () => voices, current: () => current, onChange: (f) => listeners.push(f) };
})(this);
