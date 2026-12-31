/* Verb tenses for practice, built from the verbs in each section.
   People, in order: yo, tú, usted/él/ella, nosotros, ustedes/ellos.
   Sentence lists for the pharmacy and emergency sections are in phrases-health.js. */
(function (root) {
  'use strict';
  const PEOPLE = ['yo', 'tú', 'usted, él, ella', 'nosotros', 'ustedes, ellos'];
  const TENSES = { present: 'Present', past: 'Past', future: 'Future' };
  const ENDS = { ar: ['o as a amos an', 'é aste ó amos aron'], er: ['o es e emos en', 'í iste ió imos ieron'], ir: ['o es e imos en', 'í iste ió imos ieron'] };
  // Only the parts that break the regular pattern: 'present', 'past'. '' means regular.
  const ODD = {
    buscar: ['', 'busqué buscaste buscó buscamos buscaron'],
    conocer: ['conozco conoces conoce conocemos conocen', ''],
    decir: ['digo dices dice decimos dicen', 'dije dijiste dijo dijimos dijeron'],
    dormir: ['duermo duermes duerme dormimos duermen', 'dormí dormiste durmió dormimos durmieron'],
    encontrar: ['encuentro encuentras encuentra encontramos encuentran', ''],
    entender: ['entiendo entiendes entiende entendemos entienden', ''],
    estar: ['estoy estás está estamos están', 'estuve estuviste estuvo estuvimos estuvieron'],
    hacer: ['hago haces hace hacemos hacen', 'hice hiciste hizo hicimos hicieron'],
    ir: ['voy vas va vamos van', 'fui fuiste fue fuimos fueron'],
    llegar: ['', 'llegué llegaste llegó llegamos llegaron'],
    pagar: ['', 'pagué pagaste pagó pagamos pagaron'],
    pedir: ['pido pides pide pedimos piden', 'pedí pediste pidió pedimos pidieron'],
    perder: ['pierdo pierdes pierde perdemos pierden', ''],
    platicar: ['', 'platiqué platicaste platicó platicamos platicaron'],
    poner: ['pongo pones pone ponemos ponen', 'puse pusiste puso pusimos pusieron'],
    probar: ['pruebo pruebas prueba probamos prueban', ''],
    recoger: ['recojo recoges recoge recogemos recogen', ''],
    repetir: ['repito repites repite repetimos repiten', 'repetí repetiste repitió repetimos repitieron'],
    salir: ['salgo sales sale salimos salen', ''],
    sentir: ['siento sientes siente sentimos sienten', 'sentí sentiste sintió sentimos sintieron'],
    tener: ['tengo tienes tiene tenemos tienen', 'tuve tuviste tuvo tuvimos tuvieron'],
    ver: ['veo ves ve vemos ven', 'vi viste vio vimos vieron']
  };
  const SELF = ['me', 'te', 'se', 'nos', 'se'];

  // All five forms of a verb in one tense. "Future" is voy a + verb, the everyday way in Mexico.
  function forms(verb, tense) {
    const self = verb.endsWith('se'), inf = self ? verb.slice(0, -2) : verb, i = tense === 'past' ? 1 : 0;
    const me = (l) => (self ? l.map((f, n) => SELF[n] + ' ' + f) : l);
    if (tense === 'future') return me(ODD.ir[0].split(' ').map((v) => v + ' a ' + inf));
    if (ODD[inf] && ODD[inf][i]) return me(ODD[inf][i].split(' '));
    return me(ENDS[inf.slice(-2)][i].split(' ').map((e) => inf.slice(0, -2) + e));
  }

  // verb | what follows it | English now | English past | what follows it in English
  const USES = {
    basics: ['hablar|inglés|speak|spoke|English', 'entender|un poco de español|understand|understood|a little Spanish', 'escribir|una palabra|write|wrote|a word', 'repetir|la pregunta|repeat|repeated|the question',
      'decir|gracias|say|said|thank you', 'ayudar|a un amigo|help|helped|a friend', 'estar|aquí|be|was|here'],
    restaurant: ['pedir|tacos al pastor|order|ordered|tacos al pastor', 'pagar|la cuenta|pay|paid|the bill', 'comer|sin chile|eat|ate|without chile', 'tomar|un café con leche|drink|drank|a coffee with milk',
      'dejar|la propina|leave|left|the tip', 'probar|la salsa verde|try|tried|the green salsa', 'reservar|una mesa|book|booked|a table'],
    taxi: ['ir|al centro|go|went|downtown', 'llegar|en taxi|arrive|arrived|by taxi', 'manejar|más despacio|drive|drove|more slowly', 'esperar|en la esquina|wait|waited|at the corner',
      'caminar|a la gasolinera|walk|walked|to the gas station', 'poner|gasolina|put|put|gas in the car', 'perderse|en el centro|get lost|got lost|downtown', 'estacionarse|aquí|park|parked|here'],
    transit: ['viajar|en autobús|travel|travelled|by bus', 'comprar|los boletos|buy|bought|the tickets', 'llegar|al aeropuerto|get|got|to the airport', 'bajarse|en el centro|get off|got off|downtown',
      'recoger|el equipaje|pick up|picked up|the luggage', 'perder|el vuelo|miss|missed|the flight', 'salir|a las tres|leave|left|at three'],
    hotel: ['quedarse|dos noches|stay|stayed|two nights', 'reservar|un cuarto|book|booked|a room', 'dejar|las maletas aquí|leave|left|the bags here', 'pedir|más toallas|ask for|asked for|more towels',
      'dormir|en el hotel|sleep|slept|at the hotel', 'salir|a las doce|leave|left|at noon', 'tener|una reservación|have|had|a reservation'],
    shopping: ['comprar|una bolsa|buy|bought|a bag', 'pagar|con tarjeta|pay|paid|by card', 'buscar|un cajero|look for|looked for|a bank machine', 'cambiar|dinero|change|changed|money',
      'probarse|otra talla|try on|tried on|another size', 'encontrar|un buen precio|find|found|a good price', 'ver|otro color|see|saw|another colour'],
    beach: ['nadar|en la playa|swim|swam|at the beach', 'rentar|un camastro|rent|rented|a lounge chair', 'tomar|fotos|take|took|photos', 'regresar|a las tres|come back|came back|at three',
      'usar|bloqueador|use|used|sunscreen', 'hacer|un tour|take|took|a tour', 'comprar|los boletos|buy|bought|the tickets'],
    smalltalk: ['visitar|México|visit|visited|Mexico', 'platicar|con la familia|chat|chatted|with the family', 'conocer|un lugar bonito|discover|discovered|a pretty place', 'comer|muy rico|eat|ate|very well',
      'aprender|español|learn|learned|Spanish', 'viajar|con la familia|travel|travelled|with the family', 'tomar|una foto|take|took|a photo']
  };
  const use = (s) => { const [verb, es, now, then, en] = s.split('|'); return { verb, es, now, then, en }; };
  const uses = (section) => (USES[section] || []).map(use);

  function third(v) {
    const [w, ...rest] = v.split(' ');
    const s = { have: 'has', be: 'is' }[w] || (/(s|sh|ch|o)$/.test(w) ? w + 'es' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : w + 's');
    return [s, ...rest].join(' ');
  }
  // who: 0-4 as in PEOPLE. alt picks between "you", "he" and "she", or "you all" and "they".
  function sentence(u, tense, who, alt) {
    const subj = [['I', ''], ['You', ''], [['You', 'usted'], ['He', 'él'], ['She', 'ella']][(alt || 0) % 3], ['We', ''], [['You all', 'ustedes'], ['They', 'ellos']][(alt || 0) % 2]][who];
    const [I, el] = subj, is = who === 0 ? 'am' : who === 2 && I !== 'You' ? 'is' : 'are', single = is === 'is';
    const verb = tense === 'future' ? is + ' going to ' + u.now
      : u.now === 'be' ? (tense === 'past' ? (is === 'are' ? 'were' : 'was') : is)
        : tense === 'past' ? u.then : single ? third(u.now) : u.now;
    const en = `${I} ${verb} ${u.en}${{ present: '', past: ' yesterday', future: ' tomorrow' }[tense]}.`;
    const lead = { present: '', past: 'Ayer ', future: 'Mañana ' }[tense] + (el ? el + ' ' : '');
    const form = forms(u.verb, tense)[who], cap = (t) => t[0].toUpperCase() + t.slice(1);
    return { en, form, es: cap(lead + form + ' ' + u.es) + '.', blank: cap(lead + '____ ' + u.es) + '.', pronoun: el || PEOPLE[who] };
  }

  // Every verb with every person, in an order that keeps changing the person (and the tense, when mixed)
  const id = (verb, tense, who) => `v.${verb}.${tense}.${who}`;
  function cards(list, tense) {
    const verbs = [...new Set(list.map((u) => u.verb))], ts = tense === 'mixed' ? Object.keys(TENSES) : [tense], out = [];
    for (let t = 0; t < ts.length; t++) for (let r = 0; r < 5; r++) verbs.forEach((v, i) => out.push(id(v, ts[(i + t) % ts.length], (i + r) % 5)));
    return out;
  }
  const parse = (card) => { const [, verb, tense, who] = card.split('.'); return { verb, tense, who: +who }; };

  // Four answers: the right one, two other people in the same tense, and one other tense
  function choices(verb, tense, who, rnd) {
    rnd = rnd || Math.random;
    const mix = (l) => l.map((x) => [rnd(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    const right = forms(verb, tense)[who], other = Object.keys(TENSES).filter((t) => t !== tense);
    const people = mix(forms(verb, tense)), tenses = mix(other.map((t) => forms(verb, t)[who]));
    const out = [right], add = (l, max) => l.forEach((f) => { if (out.length < max && !out.includes(f)) out.push(f); });
    add(tenses, 2); add(people, 4); add(tenses, 4);
    return mix(out);
  }

  const api = { PEOPLE, TENSES, USES, use, uses, forms, sentence, cards, parse, choices };
  if (typeof module !== 'undefined') module.exports = api; else root.Verbs = api;
})(this);
