/* Rules for practice: which phrase comes next, when it comes back, and which price to say.
   log = { phraseId: [step, day it is due] }. Kept on the phone only. */
(function (root) {
  'use strict';
  const WAIT = [0, 1, 3, 7, 14, 30];   // days until a phrase comes back, by step
  const ROUND = 10;                    // phrases or prices in one round
  const SOON = 3;                      // a miss comes back after this many others

  // Day number by the phone's own clock, so "tomorrow" starts at midnight
  const today = (d) => { d = d || new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); };
  const due = (e, day) => !!e && (e[1] <= day || e[1] > day + 30);   // the second part covers a phone whose date was wrong

  function grade(e, got, day) {
    if (!got) return [0, day];
    if (!e) return [2, day + WAIT[2]];             // knew it the first time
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

  const api = { pace, ROUND, LEVELS, today, due, grade, blend, pick, counts, next, price, prices };
  if (typeof module !== 'undefined') module.exports = api; else root.Practice = api;
})(this);
