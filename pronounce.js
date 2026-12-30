/* Writes Spanish the way an English speaker would read it aloud.
   Spanish spelling is regular, so this works for any phrase or number. */
(function (root) {
  'use strict';
  // Words that don't follow Spanish spelling rules
  const SPECIAL = { 'méxico': 'MEH-hee-koh', 'whatsapp': 'WAHTS-ahp', 'wifi': 'WEE-fee', 'gps': 'heh-peh-EH-seh', 'uber': 'OO-behr', 'tour': 'toor', 'telcel': 'tehl-SEHL', 'premium': 'PREH-mee-oom',
    'ticket': 'TEE-keht', 'incluida': 'een-kloo-EE-dah', 'incluido': 'een-kloo-EE-doh', 'incluidos': 'een-kloo-EE-dohs' };
  const V = 'aeiouáéíóúü';
  const plain = (c) => ({ 'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u', 'ü': 'u' }[c] || c);
  const strong = (c) => 'aeoáéóíú'.includes(c);   // í and ú stand alone
  const PAIRS = ['pl', 'bl', 'cl', 'gl', 'fl', 'pr', 'br', 'cr', 'gr', 'dr', 'tr', 'fr'];

  // Split into units: {v:true,s:'ie'} vowels, {s:'b',snd:'b'} consonants
  function units(w) {
    const out = [];
    let i = 0;
    const con = (s, snd, len) => { out.push({ s, snd }); i += len; };
    while (i < w.length) {
      const c = w[i], n = w[i + 1] || '', nn = w[i + 2] || '';
      const soft = 'eéií'.includes(n) && n;
      if (V.includes(c) || (c === 'y' && !V.includes(n || '#'))) {
        let g = c === 'y' ? 'i' : c; i++;
        // grow the vowel group while the letters glide together
        while (i < w.length) {
          const x = w[i] === 'y' && !V.includes(w[i + 1] || '#') ? 'i' : w[i];
          if (!V.includes(x)) break;
          if (strong(g[g.length - 1]) && strong(x)) break;
          if (g.length === 1 && 'íú'.includes(g)) break;
          g += x; i++;
        }
        out.push({ v: true, s: g });
      } else if (c === 'c' && n === 'h') con('ch', 'ch', 2);
      else if (c === 'l' && n === 'l') con('ll', 'y', 2);
      else if (c === 'r' && n === 'r') con('rr', 'rr', 2);
      else if (c === 'q' && n === 'u') con('k', 'k', 2);
      else if (c === 'g' && n === 'u' && 'eéií'.includes(nn) && nn) con('g', 'g', 2);
      else if (c === 'c' && soft) con('s', 's', 1);
      else if (c === 'g' && soft) con('j', 'h', 1);
      else if (c === 'x') { out.push({ s: 'k', snd: 'k' }, { s: 's', snd: 's' }); i++; if (w[i] === 'c' && 'eéií'.includes(w[i + 1] || '#')) i++; }
      else if (c === 'h') i++;
      else con(c, { v: 'b', j: 'h', z: 's', c: 'k', 'ñ': 'ny' }[c] || c, 1);
    }
    return out;
  }

  function syllables(w) {
    const u = units(w), syl = [];
    let pend = [];
    u.forEach((x) => {
      if (!x.v) { pend.push(x); return; }
      let keep = 0;
      if (syl.length && pend.length > 1) {
        const last2 = pend.slice(-2).map((p) => p.s).join('');
        keep = pend.length - (PAIRS.includes(last2) ? 2 : 1);
      }
      if (keep) syl[syl.length - 1].coda.push(...pend.slice(0, keep));
      syl.push({ on: pend.slice(keep), nuc: x.s, coda: [] });
      pend = [];
    });
    if (syl.length) syl[syl.length - 1].coda.push(...pend);
    return syl;
  }

  function stress(w, syl) {
    const a = syl.findIndex((s) => /[áéíóú]/.test(s.nuc));
    if (a >= 0) return a;
    return /[aeiouns]$/.test(w) ? Math.max(0, syl.length - 2) : syl.length - 1;
  }

  const SND = { a: 'ah', e: 'eh', i: 'ee', o: 'oh', u: 'oo' };
  function spell(s) {
    let on = s.on.map((c) => c.snd).join('');
    const coda = s.coda.map((c) => c.snd).join('');
    let g = s.nuc.split('').map(plain).join('');
    let glide = '';
    if (g.length > 1 && (g[0] === 'i' || g[0] === 'u')) { glide = g[0] === 'i' ? 'y' : 'w'; g = g.slice(1); }
    let v;
    if (g === 'ai') v = on || glide ? (coda ? 'igh' : 'y') : 'eye';
    else if (g === 'ei') v = 'ay';
    else if (g === 'oi') v = 'oy';
    else if (g === 'au') v = 'ow';
    else if (g === 'eu') v = 'eh-oo';
    else v = g.split('').map((c) => SND[c]).join('-');
    if (glide === 'y' && on.endsWith('y')) glide = '';          // señ-io, ll-ie
    if (on.endsWith('g') && !glide && /^e/.test(v)) on += 'h';  // hard g: gheh, not jeh
    // "says" would be misread, so the s is doubled after ay
    return on + glide + v + (v === 'ay' && coda === 's' ? 'ss' : coda);
  }

  function word(w) {
    w = w.toLowerCase();
    if (SPECIAL[w]) return SPECIAL[w];
    const syl = syllables(w);
    if (!syl.length) return w;
    const k = stress(w, syl);
    return syl.map((s, i) => (i === k && syl.length > 1 ? spell(s).toUpperCase() : spell(s))).join('-');
  }

  function guide(text) {
    return text.replace(/[¿¡]/g, '').replace(/[a-záéíóúüñ]+/gi, word);
  }

  const api = { guide, word };
  if (typeof module !== 'undefined') module.exports = api; else root.Pronounce = api;
})(this);
