/* Rules for practice: which phrase comes next, when it comes back, and which price to say.
   log = { id: [step, day it is due] }, for phrases, verb forms (v.pagar.past.0) and missed prices (n.small.6500). Kept on the phone only. */
(function (root) {
  'use strict';
  const WAIT = [0, 1, 3, 7, 14, 30];   // days until a phrase comes back, by step
  const ROUND = 10;                    // phrases or prices in one round
  const SOON = 3;                      // a miss comes back after this many others

  // Day number by the phone's own clock, so "tomorrow" starts at midnight
  const today = (d) => { d = d || new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); };
  const due = (e, day) => !!e && (e[1] <= day || e[1] > day + 30);   // the second part covers a phone whose date was wrong

  // guessable: a lucky guess is possible, so a first right answer still comes back tomorrow
  function grade(e, got, day, guessable) {
    if (!got) return [0, day];
    if (!e) { const s = guessable ? 1 : 2; return [s, day + WAIT[s]]; }
    if (!due(e, day)) return e;                    // extra practice doesn't push it further away
    const step = Math.min(e[0] + 1, WAIT.length - 1);
    return [step, day + WAIT[step]];
  }

  // Blends several lists evenly, so replies turn up among the phrases and not all at the end
  const blend = (lists) => lists.flatMap((l) => l.map((x, i) => [(i + 0.5) / l.length, x])).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

  // Due ones first (missed before the rest), then new ones, then whatever is due soonest
  function pick(ids, log, day, size) {
    const old = ids.filter((id) => due(log[id], day)).sort((a, b) => log[a][0] - log[b][0] || log[a][1] - log[b][1]);
    const later = ids.filter((id) => log[id] && !due(log[id], day)).sort((a, b) => log[a][1] - log[b][1]);
    return old.concat(ids.filter((id) => !log[id]), later).slice(0, size || ROUND);
  }
  const counts = (ids, log, day) => ({ due: ids.filter((id) => due(log[id], day)).length, fresh: ids.filter((id) => !log[id]).length });

  // Takes the first item off the queue. A miss goes back in, a few places down.
  function next(queue, got) { const [x, ...rest] = queue; if (!got) rest.splice(Math.min(SOON, rest.length), 0, x); return rest; }

  const LEVELS = { small: 'Under 100', market: '100 to 999', big: '1,000 to 20,000', cents: 'With centavos' };
  // In centavos. Leans toward pairs that sound alike: sesenta and setenta, 500, 600, 700 and 900.
  function price(level, rnd) {
    rnd = rnd || Math.random;
    const int = (a, b) => a + Math.floor(rnd() * (b - a + 1)), one = (l) => l[int(0, l.length - 1)], tricky = rnd() < 0.4;
    const tens = () => (tricky ? one([60, 70]) + int(0, 9) : int(5, 99));
    const hundreds = () => (tricky ? one([500, 600, 700, 900]) : int(1, 9) * 100) + one([0, 20, 50, 60, 70, 80, int(1, 99)]);
    const n = { small: tens, market: hundreds, big: () => int(1, 19) * 1000 + one([0, 100, 200, 500, 600, 700, 900, 250, 750, 950]), cents: () => (rnd() < 0.5 ? tens() : hundreds()) }[level]();
    return n * 100 + (level === 'cents' ? one([10, 20, 50, 60, 70, 90]) : 0);
  }
  function prices(level, size, rnd) { const s = new Set(); while (s.size < (size || ROUND)) s.add(price(level, rnd)); return [...s]; }

  // A round starts from prices missed on other days (half the round at most): second, fourth and so on
  const priceId = (level, cents) => 'n.' + level + '.' + cents;
  function priceRound(level, log, day, rnd) {
    const start = priceId(level, '');
    const old = pick(Object.keys(log).filter((k) => k.startsWith(start) && due(log[k], day)), log, day, ROUND / 2).map((k) => +k.slice(start.length));
    const fresh = prices(level, ROUND * 2, rnd).filter((c) => !old.includes(c)).slice(0, ROUND - old.length);
    return fresh.flatMap((c, i) => (i < old.length ? [c, old[i]] : [c]));
  }
  // Only missed prices are remembered, and only until they've been right four rounds in a row on different days
  function gradePrice(log, level, cents, got, day) {
    const k = priceId(level, cents);
    if (got && !log[k]) return;
    log[k] = grade(log[k], got, day);
    if (log[k][0] > 3) delete log[k];
  }

  /* Caption timing for voices that don't say which word they are on.
     samples = [[syllables, milliseconds]] from earlier playback. Returns the lead-in and the time per syllable.
     Starts from a usual speaking speed and trusts the samples more as they vary in length. */
  function pace(samples, slow) {
    const usual = slow ? 330 : 190, TRUST = 5, n = samples.length;
    if (!n) return { lead: 300, each: usual };
    const avg = (i) => samples.reduce((t, s) => t + s[i], 0) / n, mx = avg(0), my = avg(1);
    const sum = (f) => samples.reduce((t, s) => t + f(s), 0);
    const each = Math.min(900, Math.max(60, (sum((s) => (s[0] - mx) * (s[1] - my)) + TRUST * usual) / (sum((s) => (s[0] - mx) ** 2) + TRUST)));
    const lead = my - each * mx;
    return lead >= 0 ? { lead: Math.min(lead, 5000), each } : { lead: 0, each: Math.max(60, my / mx) };
  }

  const api = { pace, ROUND, LEVELS, today, due, grade, blend, pick, counts, next, price, prices, priceId, priceRound, gradePrice };
  if (typeof module !== 'undefined') module.exports = api; else root.Practice = api;
})(this);
