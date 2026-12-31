/* SEPARATE LIST: medical, allergy and emergency phrases.
   Not yet checked by a fluent speaker. Fix wording here only. */
(function (root) {
  'use strict';
  const HEALTH = {
    allergies: [
      { id: 'a1', en: 'I have a severe peanut allergy. Does this have peanuts?', es: 'Tengo una alergia grave al cacahuate. ¿Esto lleva cacahuate?', kw: 'allergic nut food' },
      { id: 'a2', en: 'I have a severe allergy to all tree nuts, including almonds, pistachios, hazelnuts and cashews. Does this have any?', es: 'Tengo una alergia grave a todas las nueces: almendra, pistache, avellana, nuez de la India. ¿Esto lleva alguna?', kw: 'allergic food walnut pecan' },
      { id: 'a3', en: 'I have a severe shellfish allergy. Does this have any shellfish?', es: 'Tengo una alergia grave a los mariscos. ¿Esto lleva mariscos?', kw: 'allergic seafood food shrimp crab' },
      { id: 'a9', en: 'I have a severe fish allergy. Does this have fish?', es: 'Tengo una alergia grave al pescado. ¿Esto lleva pescado?', kw: 'allergic seafood food' },
      { id: 'a7', en: 'I have a severe egg allergy. Does this have egg?', es: 'Tengo una alergia grave al huevo. ¿Esto lleva huevo?', kw: 'allergic food' },
      { id: 'a8', en: 'I have a severe sesame allergy. Does this have sesame?', es: 'Tengo una alergia grave al ajonjolí. ¿Esto lleva ajonjolí?', kw: 'allergic food mole' },
      { id: 'a4', en: 'I can’t eat dairy. Does this have milk, cheese, cream or butter?', es: 'No puedo comer lácteos. ¿Esto lleva leche, queso, crema o mantequilla?', kw: 'allergy allergic lactose food' },
      { id: 'a5', en: 'I can’t eat gluten. Does this have wheat flour?', es: 'No puedo comer gluten. ¿Esto lleva harina de trigo?', kw: 'allergy allergic celiac coeliac food bread' },
      { id: 'a6', en: 'Do you use the same oil or grill for everything?', es: '¿Usan el mismo aceite o la misma plancha para todo?', kw: 'allergy allergic cross contamination fryer' },
      { id: 'a10', en: 'It’s very serious. I could stop breathing.', es: 'Es muy grave. Puedo dejar de respirar.', kw: 'allergy allergic anaphylaxis' }
    ],
    health: {
      phrases: [
        { group: 'Asking for something', id: 'm1', en: 'Do you have something for a headache?', es: '¿Tiene algo para el dolor de cabeza?', kw: 'pain medicine head' },
        { id: 'm15', en: 'Do you have something for a cold?', es: '¿Tiene algo para la gripa?', kw: 'flu medicine sick' },
        { id: 'm16', en: 'Do you have something for motion sickness?', es: '¿Tiene algo para el mareo?', kw: 'dizzy boat car nausea medicine' },
        { id: 'm17', en: 'Do you have an antihistamine?', es: '¿Tiene un antihistamínico?', kw: 'allergy allergic medicine itch' },
        { id: 'm6', en: 'Do you have oral rehydration salts?', es: '¿Tiene suero oral?', kw: 'electrolytes dehydrated diarrhea' },
        { id: 'm18', en: 'Do you have sunscreen?', es: '¿Tiene bloqueador solar?', kw: 'sun lotion' },
        { id: 'm19', en: 'Do you have mosquito repellent?', es: '¿Tiene repelente de mosquitos?', kw: 'bug spray insect' },
        { id: 'm20', en: 'Do you have bandages? (Band-Aids)', es: '¿Tiene curitas?', kw: 'plaster cut' },
        { id: 'm21', en: 'Do you have pads or tampons?', es: '¿Tiene toallas sanitarias o tampones?', kw: 'period' },
        { id: 'm23', en: 'Do you have diapers?', es: '¿Tiene pañales?', kw: 'baby nappies' },
        { group: 'Before you take it', id: 'm11', en: 'Do I need a prescription?', es: '¿Necesito receta?', kw: 'medicine' },
        { id: 'm10', en: 'How much do I take, and how often?', es: '¿Cuánto me tomo y cada cuántas horas?', kw: 'dose medicine pills' },
        { id: 'm9', en: 'Can I take this with other medication?', es: '¿Lo puedo tomar con otros medicamentos?', kw: 'medicine pills interaction' },
        { id: 'm8', en: 'I’m allergic to penicillin.', es: 'Tengo alergia a la penicilina.', kw: 'allergy medicine antibiotic' },
        { id: 'm29', en: 'I’m pregnant.', es: 'Estoy embarazada.', kw: 'pregnancy baby' },
        { id: 'm30', en: 'I have diabetes.', es: 'Tengo diabetes.', kw: 'diabetic condition' },
        { id: 'm31', en: 'I have high blood pressure.', es: 'Tengo la presión alta.', kw: 'hypertension condition' },
        { id: 'm32', en: 'I have asthma.', es: 'Tengo asma.', kw: 'breathing condition' },
        { group: 'What’s wrong', id: 'm12', en: 'It hurts here. (point to it)', es: 'Me duele aquí.', kw: 'pain doctor' },
        { id: 'm28', en: 'It started {} hours ago.', es: 'Empezó hace {}.', fill: 'hours', kw: 'pain doctor when' },
        { id: 'm2', en: 'My stomach hurts a lot.', es: 'Me duele mucho el estómago.', kw: 'pain ache sick' },
        { id: 'm3', en: 'I’ve had diarrhea for {} days.', es: 'Tengo diarrea desde hace {}.', fill: 'days', kw: 'stomach sick diarrhoea' },
        { id: 'm24', en: 'I’ve been vomiting.', es: 'He estado vomitando.', kw: 'sick throwing up' },
        { id: 'm4', en: 'I have a fever.', es: 'Tengo fiebre.', kw: 'sick temperature calentura', note: 'You may also hear “calentura”.' },
        { id: 'm5', en: 'I have a cough and a sore throat.', es: 'Tengo tos y dolor de garganta.', kw: 'cold flu sick' },
        { id: 'm27', en: 'I have a bad sunburn.', es: 'Me quemé mucho con el sol.', kw: 'skin burn' },
        { id: 'm7', en: 'Something bit me and it’s swelling.', es: 'Me picó algo y se está hinchando.', kw: 'insect bite sting bug' },
        { id: 'm25', en: 'A scorpion stung me.', es: 'Me picó un alacrán.', kw: 'bite sting emergency' },
        { id: 'm26', en: 'A dog bit me.', es: 'Me mordió un perro.', kw: 'bite rabies' },
        { group: 'Seeing a doctor', id: 'm13', en: 'Is there a doctor’s office nearby?', es: '¿Hay un consultorio cerca?', kw: 'hospital sick clinic', note: 'Many pharmacies have one next door.' },
        { id: 'm33', en: 'I need to see a doctor today.', es: 'Necesito ver a un médico hoy.', kw: 'hospital sick clinic' },
        { id: 'm14', en: 'Could I have a receipt for my insurance?', es: '¿Me da un recibo para mi seguro?', kw: 'claim bill travel' }
      ],
      replies: [
        { id: 'mr4', en: 'Where does it hurt?', es: '¿Dónde le duele?' },
        { id: 'mr2', en: 'How long have you felt this way?', es: '¿Desde cuándo se siente así?' },
        { id: 'mr1', en: 'Are you allergic to any medication?', es: '¿Tiene alergia a algún medicamento?' },
        { id: 'mr5', en: 'Are you taking any medication?', es: '¿Está tomando algún medicamento?' },
        { id: 'mr3', en: 'One pill every eight hours, with food.', es: 'Una pastilla cada ocho horas, con comida.' }
      ]
    },
    emergency: {
      phrases: [
        { group: 'Get help now', id: 'e1', en: 'Help! Call the police!', es: '¡Auxilio! ¡Llamen a la policía!', kw: 'danger attack' },
        { id: 'e2', en: 'Call 911, please. It’s an emergency.', es: 'Llame al 911, por favor. Es una emergencia.', say: 'Llame al nueve once, por favor. Es una emergencia.', kw: 'help phone' },
        { id: 'e3', en: 'I need an ambulance.', es: 'Necesito una ambulancia.', kw: 'help hospital hurt urgent' },
        { id: 'e4', en: 'Take me to the nearest hospital. It’s urgent.', es: 'Lléveme al hospital más cercano. Es urgente.', kw: 'emergency room er doctor' },
        { id: 'e11', en: 'I’m at {}. (for the 911 operator)', es: 'Estoy en {}.', fill: 'address', kw: 'location address where' },
        { id: 'e15', en: 'Does anyone speak English?', es: '¿Alguien habla inglés?', kw: 'translate interpreter' },
        { id: 'e10', en: 'There’s a fire!', es: '¡Hay un incendio!', kw: 'burning smoke' },
        { group: 'Medical', id: 'e5', en: 'I can’t breathe.', es: 'No puedo respirar.', kw: 'breathing asthma choking' },
        { id: 'e6', en: 'I’m having a severe allergic reaction. I need epinephrine.', es: 'Tengo una reacción alérgica grave. Necesito adrenalina, epinefrina.', kw: 'allergy epipen anaphylaxis' },
        { id: 'e7', en: 'My chest hurts a lot.', es: 'Me duele mucho el pecho.', kw: 'heart attack pain' },
        { id: 'e8', en: 'This person passed out and isn’t responding.', es: 'Esta persona se desmayó y no responde.', kw: 'unconscious faint collapsed' },
        { id: 'e17', en: 'This person is choking.', es: 'Esta persona se está ahogando.', kw: 'food throat breathe drowning', note: 'It also means “is drowning”.' },
        { id: 'e16', en: 'This person is bleeding a lot.', es: 'Esta persona está sangrando mucho.', kw: 'blood cut hurt' },
        { id: 'e9', en: 'There’s been an accident. Someone is hurt.', es: 'Hubo un accidente. Hay una persona herida.', kw: 'crash injured car' },
        { group: 'Theft and safety', id: 'e12', en: 'Someone is following me.', es: 'Alguien me está siguiendo.', kw: 'danger scared stalking' },
        { id: 'e13', en: 'I was robbed.', es: 'Me robaron.', kw: 'stolen theft thief police' },
        { id: 'e21', en: 'My phone was stolen.', es: 'Me robaron el celular.', kw: 'theft thief robbed cell' },
        { id: 'e22', en: 'My wallet was stolen.', es: 'Me robaron la cartera.', kw: 'theft thief robbed cards money' },
        { id: 'e20', en: 'I want to file a police report.', es: 'Quiero hacer una denuncia.', kw: 'stolen theft insurance' },
        { id: 'e14', en: 'I lost my passport.', es: 'Perdí mi pasaporte.', kw: 'stolen embassy' },
        { id: 'e23', en: 'I need to call my consulate.', es: 'Necesito llamar a mi consulado.', kw: 'embassy passport arrested' },
        { id: 'e24', en: 'I can’t find my son.', es: 'No encuentro a mi hijo.', kw: 'lost child kid missing' },
        { id: 'e25', en: 'I can’t find my daughter.', es: 'No encuentro a mi hija.', kw: 'lost child kid missing' }
      ],
      replies: [
        { id: 'er1', en: 'Emergency services. What is your emergency?', es: 'Emergencias. ¿Cuál es su emergencia?' },
        { id: 'er2', en: 'Where are you?', es: '¿Dónde se encuentra?' },
        { id: 'er6', en: 'Is the person breathing?', es: '¿La persona está respirando?' },
        { id: 'er3', en: 'Help is on the way.', es: 'La ayuda ya va en camino.' },
        { id: 'er4', en: 'Stay calm and don’t hang up.', es: 'Mantenga la calma y no cuelgue.' }
      ]
    }
  };

  /* Sentences for verb practice in these two sections. Same layout as in verbs.js */
  const VERB_USES = {
    health: ['tomar|una pastilla|take|took|a pill', 'comprar|el medicamento|buy|bought|the medicine', 'ir|a la farmacia|go|went|to the pharmacy', 'necesitar|una receta|need|needed|a prescription',
      'tener|fiebre|have|had|a fever', 'sentirse|mal|feel|felt|sick', 'ver|a un médico|see|saw|a doctor'],
    emergency: ['llamar|a la policía|call|called|the police', 'necesitar|ayuda|need|needed|help', 'perder|el pasaporte|lose|lost|the passport', 'encontrar|la cartera|find|found|the wallet',
      'hablar|con la policía|talk|talked|to the police', 'ir|al hospital|go|went|to the hospital', 'ver|el accidente|see|saw|the accident']
  };

  function merge(P) {
    const by = (id) => P.SCENARIOS.find((s) => s.id === id);
    const mark = (l) => l.map((p) => Object.assign({ check: true }, p));
    by('restaurant').allergies = mark(HEALTH.allergies);
    ['health', 'emergency'].forEach((id) => {
      by(id).phrases = mark(HEALTH[id].phrases);
      by(id).replies = mark(HEALTH[id].replies);
    });
  }
  if (typeof module !== 'undefined') module.exports = { HEALTH, VERB_USES, merge };
  else { merge(root.Phrases); root.HealthVerbs = VERB_USES; }
})(this);
