/* SEPARATE LIST: medical, allergy and emergency phrases.
   Not yet checked by a fluent speaker. Fix wording here only. */
(function (root) {
  'use strict';
  const HEALTH = {
    allergies: [
      { id: 'a1', en: 'I have a severe peanut allergy. Does this dish contain peanuts?', es: 'Tengo una alergia grave al cacahuate. ¿Este platillo lleva cacahuate?', kw: 'allergic nut food' },
      { id: 'a2', en: 'I have a severe allergy to tree nuts: walnuts, pecans, almonds, pistachios and cashews. Does this dish contain any of those?', es: 'Tengo una alergia grave a las nueces, las almendras, los pistaches y las nueces de la India. ¿Este platillo lleva algo de eso?', kw: 'allergic food' },
      { id: 'a3', en: 'I have a severe shellfish allergy. Does this dish contain shrimp, crab or any other shellfish?', es: 'Tengo una alergia grave a los mariscos. ¿Este platillo lleva camarón, cangrejo o algún otro marisco?', kw: 'allergic seafood food' },
      { id: 'a4', en: 'I can’t eat dairy. Does this have milk, cheese, cream or butter?', es: 'No puedo comer lácteos. ¿Esto lleva leche, queso, crema o mantequilla?', kw: 'allergy allergic lactose food' },
      { id: 'a5', en: 'I can’t eat gluten. Does this have wheat flour?', es: 'No puedo comer gluten. ¿Esto lleva harina de trigo?', kw: 'allergy allergic celiac coeliac food bread' },
      { id: 'a6', en: 'Is it cooked in the same oil or on the same grill as other foods?', es: '¿Lo cocinan en el mismo aceite o en la misma plancha que otros alimentos?', kw: 'allergy allergic cross contamination fryer' }
    ],
    health: {
      phrases: [
        { id: 'm1', en: 'Do you have something for a headache?', es: '¿Tiene algo para el dolor de cabeza?', kw: 'pain medicine head' },
        { id: 'm2', en: 'My stomach hurts a lot.', es: 'Me duele mucho el estómago.', kw: 'pain ache sick' },
        { id: 'm3', en: 'I’ve had diarrhea for {} days. What do you recommend?', es: 'Tengo diarrea desde hace {}. ¿Qué me recomienda?', fill: 'days', kw: 'stomach sick medicine diarrhoea' },
        { id: 'm4', en: 'I have a fever and I’ve been vomiting.', es: 'Tengo fiebre y he estado vomitando.', kw: 'sick temperature throwing up' },
        { id: 'm5', en: 'I have a cough and a sore throat.', es: 'Tengo tos y me duele la garganta.', kw: 'cold flu sick' },
        { id: 'm6', en: 'Do you have oral rehydration salts?', es: '¿Tiene suero oral?', kw: 'electrolytes dehydrated diarrhea' },
        { id: 'm7', en: 'Something bit or stung me and it’s swelling up.', es: 'Me picó algo y se me está hinchando.', kw: 'insect bite sting bug scorpion' },
        { id: 'm8', en: 'I’m allergic to penicillin.', es: 'Tengo alergia a la penicilina.', kw: 'allergy medicine antibiotic' },
        { id: 'm9', en: 'I already take other medication. Can I take this with it?', es: 'Ya tomo otros medicamentos. ¿Puedo tomar este al mismo tiempo?', kw: 'medicine pills interaction' },
        { id: 'm10', en: 'How much do I take, and how often?', es: '¿Cuánto me tomo y cada cuántas horas?', kw: 'dose medicine pills' },
        { id: 'm11', en: 'Do I need a prescription for this?', es: '¿Necesito receta para esto?', kw: 'medicine' },
        { id: 'm12', en: 'It hurts here. It started {} hours ago. (point to it)', es: 'Me duele aquí. Empezó hace {}.', fill: 'hours', kw: 'pain doctor' },
        { id: 'm13', en: 'I need to see a doctor today. Is there a clinic nearby?', es: 'Necesito ver a un médico hoy. ¿Hay un consultorio cerca?', kw: 'hospital sick' },
        { id: 'm14', en: 'I need a receipt for my travel insurance, please.', es: 'Necesito un recibo para mi seguro de viaje, por favor.', kw: 'claim bill' }
      ],
      replies: [
        { id: 'mr1', en: 'Are you allergic to any medication?', es: '¿Tiene alergia a algún medicamento?' },
        { id: 'mr2', en: 'How long have you felt this way?', es: '¿Desde cuándo se siente así?' },
        { id: 'mr3', en: 'Take one pill every eight hours, with food.', es: 'Tome una pastilla cada ocho horas, con alimentos.' },
        { id: 'mr4', en: 'Where does it hurt?', es: '¿Dónde le duele?' }
      ]
    },
    emergency: {
      phrases: [
        { id: 'e1', en: 'Help! Call the police!', es: '¡Auxilio! ¡Llamen a la policía!', kw: 'danger attack' },
        { id: 'e2', en: 'Call 911, please. It’s an emergency.', es: 'Llame al 911, por favor. Es una emergencia.', say: 'Llame al nueve once, por favor. Es una emergencia.', kw: 'help phone' },
        { id: 'e3', en: 'I need an ambulance. It’s urgent.', es: 'Necesito una ambulancia. Es urgente.', kw: 'help hospital hurt' },
        { id: 'e4', en: 'Take me to the nearest hospital, please. It’s urgent.', es: 'Lléveme al hospital más cercano, por favor. Es urgente.', kw: 'emergency room er doctor' },
        { id: 'e5', en: 'I can’t breathe properly.', es: 'No puedo respirar bien.', kw: 'breathing asthma choking' },
        { id: 'e6', en: 'I’m having a severe allergic reaction. I need epinephrine.', es: 'Tengo una reacción alérgica grave. Necesito epinefrina, adrenalina.', kw: 'allergy epipen anaphylaxis' },
        { id: 'e7', en: 'My chest hurts a lot.', es: 'Me duele mucho el pecho.', kw: 'heart attack pain' },
        { id: 'e8', en: 'This person passed out and isn’t responding.', es: 'Esta persona se desmayó y no responde.', kw: 'unconscious faint collapsed' },
        { id: 'e9', en: 'There’s been an accident. Someone is hurt.', es: 'Hubo un accidente. Hay una persona herida.', kw: 'crash injured car' },
        { id: 'e10', en: 'There’s a fire!', es: '¡Hay un incendio!', kw: 'burning smoke' },
        { id: 'e11', en: 'I’m at {}. (for the 911 operator)', es: 'Estoy en {}.', fill: 'address', kw: 'location address where' },
        { id: 'e12', en: 'Someone is following me. Can you help me?', es: 'Alguien me está siguiendo. ¿Me puede ayudar?', kw: 'danger scared stalking' },
        { id: 'e13', en: 'I was robbed. I need to talk to the police.', es: 'Me robaron. Necesito hablar con la policía.', kw: 'stolen theft thief wallet phone' },
        { id: 'e14', en: 'I lost my passport. I need to contact my consulate.', es: 'Perdí mi pasaporte. Necesito comunicarme con mi consulado.', kw: 'embassy stolen' },
        { id: 'e15', en: 'Is there anyone here who speaks English?', es: '¿Hay alguien aquí que hable inglés?', kw: 'translate interpreter' }
      ],
      replies: [
        { id: 'er1', en: 'Emergency services. What is your emergency?', es: 'Emergencias. ¿Cuál es su emergencia?' },
        { id: 'er2', en: 'Where are you?', es: '¿Dónde se encuentra?' },
        { id: 'er3', en: 'Help is on the way.', es: 'La ayuda ya va en camino.' },
        { id: 'er4', en: 'Stay calm and don’t hang up.', es: 'Mantenga la calma y no cuelgue.' }
      ]
    }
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
  if (typeof module !== 'undefined') module.exports = { HEALTH, merge };
  else merge(root.Phrases);
})(this);
