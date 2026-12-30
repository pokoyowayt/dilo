/* Uses the phone's own Spanish voice. Mexican first, then other Latin American, then Spain. */
(function (root) {
  'use strict';
  const synth = root.speechSynthesis;
  const LATAM = ['MX', 'US', '419', 'CO', 'PE', 'CL', 'AR', 'VE', 'EC', 'GT', 'CR', 'PA', 'DO', 'CU', 'BO', 'HN', 'SV', 'NI', 'PY', 'UY', 'PR'];
  const PLACE = { MX: 'Mexico', US: 'Latin America, US', 419: 'Latin America', ES: 'Spain', CO: 'Colombia', AR: 'Argentina', PE: 'Peru', CL: 'Chile' };
  let voices = [], current = null, checked = false, keep = null, timer = 0;
  const listeners = [];
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } } };

  const code = (v) => (v.lang || '').replace(/_/g, '-');          // some phones write es_MX
  const region = (v) => (code(v).split('-').slice(1).find((p) => /^([A-Z]{2}|419)$/i.test(p)) || '').toUpperCase();
  const isSpanish = (v) => /^(es|spa)(-|$)/i.test(code(v));
  // A voice that works offline beats a closer accent that needs internet.
  const score = (v) => { const i = LATAM.indexOf(region(v)); return (v.localService === false ? 1000 : 0) + (i < 0 ? 100 : i); };

  function label(v) { const r = region(v); return 'Spanish' + (r ? ' (' + (PLACE[r] || r) + ')' : ''); }

  function refresh() {
    if (!synth) { checked = true; return; }
    const all = synth.getVoices() || [];
    voices = all.filter(isSpanish).sort((a, b) => score(a) - score(b));
    const saved = store.get('dilo.voice');
    current = voices.find((v) => v.voiceURI === saved) || voices[0] || null;
    if (all.length) checked = true;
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
    return { ok: false, label: 'none', text: 'No Spanish voice found on this phone. Read the pronunciation guide aloud instead.' };
  }

  function speak(text, slow, onFail) {
    const failed = (m) => { clearTimeout(timer); onFail(m); };
    if (!synth || (!current && checked)) { refresh(); if (!current) return failed(status().text); }
    synth.cancel(); clearTimeout(timer);
    const u = new SpeechSynthesisUtterance(text);
    if (current) u.voice = current;
    u.lang = current ? code(current) : 'es-MX';
    u.rate = slow ? 0.55 : 0.95;
    const stuck = 'No sound? The Spanish voice may not be downloaded. Go to Home, then Help.';
    u.onstart = () => clearTimeout(timer);
    u.onerror = (e) => { if (keep === u && e.error !== 'interrupted' && e.error !== 'canceled') failed(stuck); };
    keep = u;                                   // Chrome can drop an utterance nobody holds on to
    timer = setTimeout(() => { if (keep === u) { synth.cancel(); failed(stuck); } }, 5000);
    setTimeout(() => { if (keep === u) synth.speak(u); }, 60);  // Android can lose speech sent right after cancel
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
