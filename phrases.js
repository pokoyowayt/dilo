/* Everyday phrases. {} marks the blank.
   fill kinds: people, nights, days, minutes, hours, tacos, kilos, tickets, pesos, time, digits, number, text
   check:true = medical, allergy or emergency wording, see phrases-health.js */
(function (root) {
  'use strict';
  const FILLS = {
    people: { kind: 'count', one: 'persona', many: 'personas', form: 'f', ask: 'How many people?' },
    nights: { kind: 'count', one: 'noche', many: 'noches', form: 'f', ask: 'How many nights?' },
    days: { kind: 'count', one: 'día', many: 'días', form: 'm', ask: 'How many days?' },
    minutes: { kind: 'count', one: 'minuto', many: 'minutos', form: 'm', ask: 'How many minutes?' },
    hours: { kind: 'count', one: 'hora', many: 'horas', form: 'f', ask: 'How many hours?' },
    tacos: { kind: 'count', one: 'taco', many: 'tacos', form: 'm', ask: 'How many tacos?' },
    kilos: { kind: 'count', one: 'kilo', many: 'kilos', form: 'm', ask: 'How many kilos?' },
    tickets: { kind: 'count', one: 'boleto', many: 'boletos', form: 'm', ask: 'How many tickets?' },
    pesos: { kind: 'pesos', ask: 'How many pesos?' },
    time: { kind: 'time', ask: 'What time? Type 130 for 1:30' },
    digits: { kind: 'digits', ask: 'Which number?' },
    number: { kind: 'plain', ask: 'Which number?' },
    place: { kind: 'text', ask: 'Type the place name' },
    address: { kind: 'text', ask: 'Type the address or a landmark' },
    name: { kind: 'text', ask: 'Type the name on the booking' },
    home: { kind: 'text', ask: 'Type your city or country' }
  };

  const SCENARIOS = [
    { id: 'restaurant', name: 'Restaurant', phrases: [
      { id: 'r1', en: 'A table for {} people, please.', es: 'Una mesa para {}, por favor.', fill: 'people', kw: 'seat reservation' },
      { id: 'r2', en: 'Could you take my order, please?', es: '¿Me toma la orden, por favor?', kw: 'ready waiter' },
      { id: 'r3', en: 'What do you recommend?', es: '¿Qué me recomienda?', kw: 'best suggestion' },
      { id: 'r4', en: 'I’d like this dish, please. (point to it)', es: 'Quisiera este platillo, por favor.', kw: 'menu order want food' },
      { id: 'r5', en: 'Could I have {} tacos al pastor, please?', es: '¿Me da {} al pastor, por favor?', fill: 'tacos', kw: 'pork order' },
      { id: 'r6', en: 'Is it very spicy?', es: '¿Pica mucho?', kw: 'hot chili chile' },
      { id: 'r7', en: 'Sauce on the side, please.', es: 'La salsa aparte, por favor.', kw: 'salsa separate' },
      { id: 'r8', en: 'Is the ice made with purified water?', es: '¿El hielo es de agua purificada?', kw: 'safe drink cold' },
      { id: 'r9', en: 'Could I have a bottle of still water, please?', es: '¿Me da una botella de agua sin gas, por favor?', kw: 'drink thirsty' },
      { id: 'r10', en: 'Where is the washroom, please?', es: '¿Dónde está el baño, por favor?', kw: 'bathroom toilet restroom' },
      { id: 'r11', en: 'Could you pack this up to go, please?', es: '¿Me lo puede poner para llevar, por favor?', kw: 'takeout leftovers box bag' },
      { id: 'r12', en: 'Could you bring me the bill, please?', es: '¿Me trae la cuenta, por favor?', kw: 'check pay cheque' },
      { id: 'r13', en: 'Is the tip already included?', es: '¿Ya está incluida la propina?', kw: 'service gratuity bill' }
    ], replies: [
      { id: 'rr1', en: 'What would you like to drink?', es: '¿Qué le traigo de tomar?' },
      { id: 'rr2', en: 'Can I get you anything else?', es: '¿Se le ofrece algo más?' },
      { id: 'rr3', en: 'For here or to go?', es: '¿Para comer aquí o para llevar?' },
      { id: 'rr4', en: 'I’ll bring it in a bit.', es: 'Ahorita se lo traigo.', note: '“Ahorita” can mean right now or quite a while from now.' }
    ] },

    { id: 'taxi', name: 'Taxi and directions', phrases: [
      { id: 't1', en: 'Could you take me to {}, please?', es: '¿Me lleva a {}, por favor?', fill: 'place', kw: 'drive go hotel ride' },
      { id: 't2', en: 'Could you take me to this address, please? (show it)', es: '¿Me lleva a esta dirección, por favor?', kw: 'drive go map' },
      { id: 't3', en: 'How much would you charge to take me there?', es: '¿Cuánto me cobra por llevarme ahí?', kw: 'price fare cost' },
      { id: 't4', en: 'Would you take me for {} pesos?', es: '¿Me lleva por {}?', fill: 'pesos', kw: 'price fare bargain haggle can you do it for' },
      { id: 't5', en: 'Could you turn on the meter, please?', es: '¿Puede poner el taxímetro, por favor?', kw: 'fare' },
      { id: 't6', en: 'About how long will it take us to get there?', es: '¿Como cuánto tiempo hacemos hasta allá?', kw: 'time far minutes' },
      { id: 't7', en: 'Could you wait for me {} minutes, please?', es: '¿Me puede esperar {}, por favor?', fill: 'minutes', kw: 'stay' },
      { id: 't8', en: 'Could you drive more slowly, please?', es: '¿Puede manejar más despacio, por favor?', kw: 'slow fast speed safe' },
      { id: 't9', en: 'You can let me off here, please.', es: 'Aquí me puede dejar, por favor.', kw: 'stop drop' },
      { id: 't10', en: 'Do you have change for {} pesos?', es: '¿Tiene cambio de {}?', fill: 'pesos', kw: 'bill note cash money' },
      { id: 't11', en: 'Excuse me, how do I get to {}?', es: 'Disculpe, ¿cómo llego a {}?', fill: 'place', kw: 'directions where find' },
      { id: 't12', en: 'Can I walk there, or is it too far?', es: '¿Se puede ir caminando o está muy lejos?', kw: 'foot distance' },
      { id: 't13', en: 'I’m lost. Could you show me on the map where we are?', es: 'Me perdí. ¿Me puede mostrar en el mapa dónde estamos?', kw: 'directions location' },
      { id: 't14', en: 'Is it safe to walk around here at night?', es: '¿Es seguro caminar por aquí de noche?', kw: 'dangerous safety' }
    ], replies: [
      { id: 'tr1', en: 'Where are you going?', es: '¿A dónde va?' },
      { id: 'tr2', en: 'Go straight and turn left.', es: 'Siga derecho y dé vuelta a la izquierda.', note: 'Derecho = straight. Derecha = right. They sound almost the same.' },
      { id: 'tr3', en: 'It’s two blocks from here, on the right.', es: 'Está a dos cuadras de aquí, a mano derecha.' },
      { id: 'tr4', en: 'There’s a lot of traffic at this hour.', es: 'Hay mucho tráfico a esta hora.' }
    ] },

    { id: 'hotel', name: 'Hotel', phrases: [
      { id: 'h1', en: 'I have a reservation under the name {}.', es: 'Tengo una reservación a nombre de {}.', fill: 'name', kw: 'booking check in' },
      { id: 'h2', en: 'Do you have a room available for {} nights?', es: '¿Tiene un cuarto disponible para {}?', fill: 'nights', kw: 'vacancy book' },
      { id: 'h3', en: 'How much is it per night, taxes included?', es: '¿Cuánto cuesta por noche, con impuestos incluidos?', kw: 'price rate cost' },
      { id: 'h4', en: 'I’m going to stay {} nights.', es: 'Me voy a quedar {}.', fill: 'nights', kw: 'staying' },
      { id: 'h5', en: 'What time do I need to leave the room?', es: '¿A qué hora hay que dejar el cuarto?', kw: 'check out checkout' },
      { id: 'h6', en: 'Can I leave my bags here until {}?', es: '¿Puedo dejar mis maletas aquí hasta {}?', fill: 'time', kw: 'luggage suitcase store' },
      { id: 'h7', en: 'Could you give me the wifi password, please?', es: '¿Me da la contraseña del wifi, por favor?', kw: 'internet' },
      { id: 'h8', en: 'The air conditioning isn’t working.', es: 'No funciona el aire acondicionado.', kw: 'broken ac hot' },
      { id: 'h9', en: 'There’s no hot water in my room.', es: 'No hay agua caliente en mi cuarto.', kw: 'shower broken cold' },
      { id: 'h10', en: 'Could you bring me more towels, please?', es: '¿Me puede traer más toallas, por favor?', kw: 'bathroom' },
      { id: 'h11', en: 'There’s a lot of noise. Could you move me to another room?', es: 'Hay mucho ruido. ¿Me puede cambiar de cuarto?', kw: 'loud change sleep' },
      { id: 'h12', en: 'I’m in room {}.', es: 'Estoy en el cuarto {}.', fill: 'digits', kw: 'number' },
      { id: 'h13', en: 'Is it safe to drink the tap water?', es: '¿Se puede tomar el agua de la llave?', kw: 'drinking' },
      { id: 'h14', en: 'Could you call me a taxi for {}, please?', es: '¿Me puede pedir un taxi para {}, por favor?', fill: 'time', kw: 'cab order' }
    ], replies: [
      { id: 'hr1', en: 'Could I see some ID?', es: '¿Me permite una identificación?' },
      { id: 'hr2', en: 'The room isn’t ready yet.', es: 'El cuarto todavía no está listo.' },
      { id: 'hr3', en: 'Breakfast is from seven to eleven.', es: 'El desayuno es de siete a once.' },
      { id: 'hr4', en: 'It’s on the third floor. The elevator is at the back.', es: 'Está en el tercer piso. El elevador está al fondo.' }
    ] },

    { id: 'shopping', name: 'Shopping', phrases: [
      { id: 's1', en: 'Excuse me, what’s the price of this?', es: 'Disculpe, ¿qué precio tiene esto?', kw: 'how much cost' },
      { id: 's2', en: 'Can you do it for {} pesos?', es: '¿Me lo deja en {}?', fill: 'pesos', kw: 'bargain haggle price discount' },
      { id: 's3', en: 'What’s the lowest you can go?', es: '¿Cuánto es lo menos?', kw: 'bargain haggle price discount best' },
      { id: 's4', en: 'If I take {}, can you give me a better price?', es: 'Si me llevo {}, ¿me da mejor precio?', fill: 'number', kw: 'bargain discount haggle' },
      { id: 's5', en: 'I’m just looking, thank you.', es: 'Solo estoy viendo, gracias.', kw: 'browsing' },
      { id: 's6', en: 'Can I try it on?', es: '¿Me lo puedo probar?', kw: 'fitting clothes size' },
      { id: 's7', en: 'Do you have this in a bigger size?', es: '¿Tiene esto en una talla más grande?', kw: 'large clothes' },
      { id: 's8', en: 'Do you have this in a smaller size?', es: '¿Tiene esto en una talla más chica?', kw: 'small clothes' },
      { id: 's9', en: 'Do you take cards, or only cash?', es: '¿Aceptan tarjeta o solo efectivo?', kw: 'credit debit pay' },
      { id: 's10', en: 'I’ll take it.', es: 'Me lo llevo.', kw: 'buy' },
      { id: 's11', en: 'Could I have {} kilos of this, please?', es: '¿Me da {} de esto, por favor?', fill: 'kilos', kw: 'market fruit weight' },
      { id: 's12', en: 'Is it handmade?', es: '¿Está hecho a mano?', kw: 'craft souvenir' },
      { id: 's13', en: 'Could you give me the receipt, please?', es: '¿Me da el ticket, por favor?', kw: 'bill' },
      { id: 's14', en: 'Is there a bank machine near here?', es: '¿Hay un cajero automático por aquí cerca?', kw: 'atm cash money' }
    ], replies: [
      { id: 'sr1', en: 'What size are you looking for?', es: '¿Qué talla busca?' },
      { id: 'sr2', en: 'Card or cash?', es: '¿Con tarjeta o en efectivo?' },
      { id: 'sr3', en: 'I’ll give it to you for three hundred and fifty.', es: 'Se lo dejo en trescientos cincuenta.' },
      { id: 'sr4', en: 'I don’t have change. Do you have any smaller bills?', es: 'No tengo cambio. ¿No trae billetes más chicos?' }
    ] },

    { id: 'transit', name: 'Airport and bus', phrases: [
      { id: 'b1', en: 'I’m here on vacation and I’m staying {} days.', es: 'Vengo de vacaciones y me quedo {}.', fill: 'days', kw: 'immigration customs border holiday' },
      { id: 'b2', en: 'Where do I pick up my luggage?', es: '¿Dónde recojo mi equipaje?', kw: 'bags baggage suitcase' },
      { id: 'b3', en: 'My suitcase didn’t arrive.', es: 'No llegó mi maleta.', kw: 'lost luggage bag baggage' },
      { id: 'b4', en: 'Where are the authorized taxis?', es: '¿Dónde están los taxis autorizados?', kw: 'cab official' },
      { id: 'b5', en: 'Where is gate {}?', es: '¿Dónde está la puerta {}?', fill: 'number', kw: 'boarding flight' },
      { id: 'b6', en: 'Do you know if the flight is delayed?', es: '¿Sabe si el vuelo está retrasado?', kw: 'late plane' },
      { id: 'b7', en: 'I missed my flight. What can I do?', es: 'Perdí mi vuelo. ¿Qué puedo hacer?', kw: 'late plane connection' },
      { id: 'b8', en: 'Could I have a one-way ticket to {}, please?', es: '¿Me da un boleto sencillo a {}, por favor?', fill: 'place', kw: 'bus single' },
      { id: 'b9', en: 'Could I have {} round-trip tickets, please?', es: '¿Me da {} de ida y vuelta, por favor?', fill: 'tickets', kw: 'bus return' },
      { id: 'b10', en: 'What time does the next bus leave?', es: '¿A qué hora sale el próximo autobús?', kw: 'departure schedule' },
      { id: 'b11', en: 'Is it direct, or does it make stops?', es: '¿Es directo o hace paradas?', kw: 'bus express' },
      { id: 'b12', en: 'Which platform does it leave from?', es: '¿De qué andén sale?', kw: 'bus bay gate' },
      { id: 'b13', en: 'Does this bus go downtown?', es: '¿Este camión va al centro?', kw: 'centre center city', note: 'In Mexico a city bus is a “camión”.' },
      { id: 'b14', en: 'Could you tell me when we get to {}, please?', es: '¿Me avisa cuando lleguemos a {}, por favor?', fill: 'place', kw: 'stop bus' }
    ], replies: [
      { id: 'br1', en: 'Your passport and boarding pass, please.', es: 'Su pasaporte y su pase de abordar, por favor.' },
      { id: 'br2', en: 'How long are you staying?', es: '¿Cuánto tiempo se va a quedar?' },
      { id: 'br3', en: 'It leaves at half past three from platform five.', es: 'Sale a las tres y media del andén cinco.' },
      { id: 'br4', en: 'There are no seats left on that one.', es: 'Ya no hay lugares en ese.' }
    ] },

    { id: 'health', name: 'Pharmacy and doctor', phrases: [], replies: [] },
    { id: 'emergency', name: 'Emergency', phrases: [], replies: [] },

    { id: 'smalltalk', name: 'Small talk', phrases: [
      { id: 'c1', en: 'I’m from {}. And you?', es: 'Soy de {}. ¿Y usted?', fill: 'home', kw: 'country where' },
      { id: 'c2', en: 'I’m learning Spanish. Could you speak more slowly?', es: 'Estoy aprendiendo español. ¿Me puede hablar más despacio?', kw: 'slow understand' },
      { id: 'c3', en: 'Sorry, I didn’t understand. Could you repeat that, please?', es: 'Perdón, no entendí. ¿Me lo repite, por favor?', kw: 'again what' },
      { id: 'c4', en: 'Could you write it down for me, please?', es: '¿Me lo puede escribir, por favor?', kw: 'type spell' },
      { id: 'c5', en: 'How do you say this in Spanish?', es: '¿Cómo se dice esto en español?', kw: 'word mean' },
      { id: 'c6', en: 'I’ve been here {} days and I love it.', es: 'Llevo {} aquí y me encanta.', fill: 'days', kw: 'vacation holiday' },
      { id: 'c7', en: 'Are you from here?', es: '¿Usted es de aquí?', kw: 'local' },
      { id: 'c8', en: 'What do you do for work?', es: '¿A qué se dedica?', kw: 'job' },
      { id: 'c9', en: 'What do you recommend I see around here?', es: '¿Qué me recomienda conocer por aquí?', kw: 'visit places sights' },
      { id: 'c10', en: 'Where’s a good place to eat around here?', es: '¿Dónde se come rico por aquí?', kw: 'food restaurant local' },
      { id: 'c11', en: 'It was delicious. Thank you very much.', es: 'Estuvo muy rico. Muchas gracias.', kw: 'food compliment' },
      { id: 'c12', en: 'Could you take a photo of me, please?', es: '¿Me puede tomar una foto, por favor?', kw: 'picture camera' },
      { id: 'c13', en: 'It was a pleasure chatting with you.', es: 'Fue un gusto platicar con usted.', kw: 'goodbye bye nice meet' },
      { id: 'c14', en: 'Have a nice day.', es: 'Que tenga bonito día.', kw: 'goodbye bye' }
    ], replies: [
      { id: 'cr1', en: 'Where are you visiting us from?', es: '¿De dónde nos visita?' },
      { id: 'cr2', en: 'Is it your first time in Mexico?', es: '¿Es su primera vez en México?' },
      { id: 'cr3', en: 'You speak Spanish very well!', es: '¡Habla muy bien español!' },
      { id: 'cr4', en: 'Make yourself at home.', es: 'Está en su casa.', note: 'Literally “You are in your house.” It’s a friendly welcome.' }
    ] }
  ];

  const api = { FILLS, SCENARIOS };
  if (typeof module !== 'undefined') module.exports = api; else root.Phrases = api;
})(this);
