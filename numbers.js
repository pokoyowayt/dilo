/* Turns numbers into Mexican Spanish words.
   form: 'bare' (uno, veintiuno)   on its own, room numbers, gates
         'm'    (un, veintiún)     before a masculine noun: un peso
         'f'    (una, doscientas)  before a feminine noun: doscientas personas */
(function (root) {
  'use strict';
  const MAX = 999999999;

  const LOW = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve',
    'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve',
    'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis',
    'veintisiete', 'veintiocho', 'veintinueve'];
  const TENS = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
  const HUNDREDS = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos',
    'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];

  function under100(n, form) {
    if (n === 1) return { bare: 'uno', m: 'un', f: 'una' }[form];
    if (n === 21) return { bare: 'veintiuno', m: 'veintiún', f: 'veintiuna' }[form];
    if (n < 30) return LOW[n];
    const t = TENS[Math.floor(n / 10)], u = n % 10;
    return u ? t + ' y ' + under100(u, form) : t;
  }

  // onesForm is separate because "mil" shortens uno (treinta y un mil) while
  // the hundreds still agree with a feminine noun (doscientas mil personas).
  function under1000(n, form, onesForm) {
    if (n === 100) return 'cien';
    const h = Math.floor(n / 100), r = n % 100, out = [];
    if (h) out.push(form === 'f' ? HUNDREDS[h].replace(/os$/, 'as') : HUNDREDS[h]);
    if (r) out.push(under100(r, onesForm || form));
    return out.join(' ');
  }

  function words(n, form) {
    form = form || 'bare';
    if (!Number.isInteger(n) || n < 0 || n > MAX) throw new RangeError('0 to 999,999,999 only');
    if (n === 0) return 'cero';
    const mill = Math.floor(n / 1e6), thou = Math.floor(n / 1000) % 1000, rest = n % 1000, out = [];
    if (mill) out.push(mill === 1 ? 'un millón' : under1000(mill, 'm') + ' millones');
    if (thou) out.push(thou === 1 ? 'mil' : under1000(thou, form, 'm') + ' mil');
    if (rest) out.push(under1000(rest, form));
    return out.join(' ');
  }

  // "un millón DE pesos", but "un millón quinientos mil pesos"
  function count(n, one, many, form) {
    const noun = n === 1 ? one : many;
    const de = n >= 1e6 && n % 1e6 === 0 ? 'de ' : '';
    return words(n, form) + ' ' + de + noun;
  }

  function pesos(n, cents) {
    cents = cents || 0;
    const c = cents ? count(cents, 'centavo', 'centavos', 'm') : '';
    if (n === 0 && cents) return c;
    return count(n, 'peso', 'pesos', 'm') + (c ? ' con ' + c : '');
  }

  // ampm: '', 'am' or 'pm'. Hours 0 and 13-23 already say which half of the day it is.
  function time(h, m, ampm) {
    if (!(h >= 0 && h <= 23 && m >= 0 && m <= 59)) throw new RangeError('not a time');
    let h24 = null;
    if (h > 12 || h === 0) h24 = h;
    else if (ampm === 'am') h24 = h % 12;
    else if (ampm === 'pm') h24 = (h % 12) + 12;
    const hour = (x) => { x = x % 12 || 12; return x === 1 ? 'la una' : 'las ' + LOW[x]; };
    let part = '';
    if (h24 !== null) {
      part = h24 === 0 ? ' de la noche' : h24 < 12 ? ' de la mañana' : h24 === 12 ? ' del día'
        : h24 < 19 ? ' de la tarde' : ' de la noche';
    }
    const tail = m === 0 ? '' : m === 15 ? ' y cuarto' : m === 30 ? ' y media' : ' y ' + under100(m, 'bare');
    const out = { text: hour(h) + tail + part, also: '' };
    if (m >= 35 && m % 5 === 0) {
      const left = 60 - m;
      out.also = (left === 15 ? 'cuarto' : LOW[left]) + ' para ' + hour(h + 1);
    }
    return out;
  }

  function digits(s) { return s.replace(/\D/g, '').split('').map((d) => LOW[+d]).join(', '); }

  function group(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  /* Reads what was typed on the pad. Returns {ok, digits, text, also} or {ok:false, msg}.
     kind: plain | pesos | time | digits | count (count needs one, many, form) */
  function read(raw, kind, o) {
    o = o || {};
    if (!raw) return { ok: false, msg: '' };
    if (kind === 'digits') return { ok: true, digits: raw, text: digits(raw) };
    if (kind === 'time') {
      const bad = { ok: false, msg: 'Not a time. Type 130 for 1:30, or 1330 for 1:30 pm.' };
      if (!/^\d{1,4}$/.test(raw)) return bad;
      const h = raw.length <= 2 ? +raw : +raw.slice(0, -2), m = raw.length <= 2 ? 0 : +raw.slice(-2);
      if (h > 23 || m > 59) return bad;
      const half = h > 12 || h === 0 ? '' : o.ampm || '';
      const t = time(h, m, half);
      return { ok: true, digits: h + ':' + String(m).padStart(2, '0') + (half ? ' ' + half : ''), text: t.text, also: t.also };
    }
    const parts = raw.split('.'), n = +(parts[0] || '0');
    if (n > MAX) return { ok: false, msg: 'Too big. The limit is 999,999,999. For phone numbers use “Digits”.' };
    if (kind === 'pesos') {
      const c = parts[1] ? +parts[1].slice(0, 2).padEnd(2, '0') : 0;
      return { ok: true, digits: '$' + group(n) + (c ? '.' + String(c).padStart(2, '0') : ''), text: pesos(n, c) };
    }
    if (kind === 'count') return { ok: true, digits: group(n), text: count(n, o.one, o.many, o.form) };
    return { ok: true, digits: group(n), text: words(n, 'bare') };
  }

  const api = { MAX, words, count, pesos, time, digits, group, read };
  if (typeof module !== 'undefined') module.exports = api; else root.Numbers = api;
})(this);
