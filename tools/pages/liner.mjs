// The pages about calls of ships: what is the same on all of them. A call (tools/pages/calls/*.mjs) is a date, the hours, the walk and its own words; the weekday, the open and shut doors, the ports before and after come from here.
// uk is only for the owner's preview, it is not published.
import { lists, weekday } from './doors.mjs';
const LANGS = ['es', 'en', 'de', 'uk'], per = (f) => Object.fromEntries(LANGS.map((l) => [l, f(l)]));
const DAYS = { es: ['', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'], en: ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], de: ['', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'], uk: ['', 'понеділок', 'вівторок', 'середа', 'четвер', 'п’ятниця', 'субота', 'неділя'] };
const ON = { uk: ['', 'в понеділок', 'у вівторок', 'в середу', 'в четвер', 'у п’ятницю', 'в суботу', 'в неділю'] };
const MONTHS = { es: ['', 'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio'], en: ['', 'January', 'February', 'March', 'April', 'May', 'June'], de: ['', 'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni'], uk: ['', 'січня', 'лютого', 'березня', 'квітня', 'травня', 'червня'] };
const cap = (s) => s[0].toUpperCase() + s.slice(1), hm = (t) => t.replace(/^0/, ''), du = (t) => hm(t).replace(/:00$/, '');
export const dayMonth = (date, l) => { const [, m, d] = date.split('-').map(Number); return l === 'es' ? `${d} de ${MONTHS.es[m]}` : l === 'de' ? `${d}. ${MONTHS.de[m]}` : `${d} ${MONTHS[l][m]}`; };
export const span = ([a, b], l) => ({ es: `de ${hm(a)} a ${hm(b)}`, en: `from ${hm(a)} to ${hm(b)}`, de: `von ${du(a)} bis ${du(b)} Uhr`, uk: `з ${hm(a)} до ${hm(b)}` })[l];
const year = (d) => d.slice(0, 4);

// what a stop is called: in the day, and on the picture of the town
const NAMES = {
  off: { es: 'Baja del barco', en: 'Off the ship', de: 'Von Bord', uk: 'З корабля' }, back: { es: 'De vuelta al barco', en: 'Back to the ship', de: 'Zurück zum Schiff', uk: 'Назад на корабель' },
  lift: { es: 'El ascensor del castillo', en: 'The lift to the castle', de: 'Der Aufzug zur Burg', uk: 'Ліфт до замку' }, castle: { es: 'Castillo de Santa Bárbara', en: 'Santa Bárbara Castle', de: 'Burg Santa Bárbara', uk: 'Замок Санта-Барбара' },
  cruz: { es: 'Santa Cruz', en: 'Santa Cruz', de: 'Santa Cruz', uk: 'Санта-Крус' }, maria: { es: 'Basílica de Santa María', en: 'Basilica of Santa María', de: 'Basilika Santa María', uk: 'Базиліка Санта-Марія' },
  hall: { es: 'Ayuntamiento', en: 'Town Hall', de: 'Rathaus', uk: 'Мерія' }, expl: { es: 'La Explanada', en: 'The Explanada', de: 'Die Explanada', uk: 'Еспланада' }, beach: { es: 'Playa del Postiguet', en: 'El Postiguet beach', de: 'Strand El Postiguet', uk: 'Пляж Постігет' },
  market: { es: 'Mercado Central', en: 'Central Market', de: 'Zentralmarkt', uk: 'Центральний ринок' }, nicolas: { es: 'San Nicolás', en: 'San Nicolás', de: 'San Nicolás', uk: 'Сан-Ніколас' }, maca: { es: 'MACA', en: 'MACA', de: 'MACA', uk: 'MACA' },
  race: { es: 'Museo The Ocean Race', en: 'The Ocean Race Museum', de: 'Museum The Ocean Race', uk: 'Музей The Ocean Race' }, luceros: { es: 'Plaza de los Luceros', en: 'Plaza de los Luceros', de: 'Plaza de los Luceros', uk: 'Площа Лусерос' },
  canalejas: { es: 'Parque de Canalejas', en: 'Canalejas Park', de: 'Canalejas-Park', uk: 'Парк Каналехас' }, castanos: { es: 'Calle Castaños', en: 'Calle Castaños', de: 'Calle Castaños', uk: 'Вулиця Кастаньйос' },
};
const LABELS = {
  lift: { es: 'Ascensor', en: 'Lift', de: 'Aufzug', uk: 'Ліфт' }, castle: { es: 'Castillo', en: 'Castle', de: 'Burg', uk: 'Замок' }, cruz: { es: 'Santa Cruz', en: 'Santa Cruz', de: 'Santa Cruz', uk: 'Санта-Крус' }, maria: { es: 'Santa María', en: 'Santa María', de: 'Santa María', uk: 'Санта-Марія' },
  hall: { es: 'Ayuntamiento', en: 'Town Hall', de: 'Rathaus', uk: 'Мерія' }, expl: { es: 'Explanada', en: 'Explanada', de: 'Explanada', uk: 'Еспланада' }, beach: { es: 'Playa', en: 'Beach', de: 'Strand', uk: 'Пляж' }, market: { es: 'Mercado', en: 'Market', de: 'Markt', uk: 'Ринок' },
  nicolas: { es: 'San Nicolás', en: 'San Nicolás', de: 'San Nicolás', uk: 'Сан-Ніколас' }, maca: { es: 'MACA', en: 'MACA', de: 'MACA', uk: 'MACA' }, race: { es: 'Ocean Race', en: 'Ocean Race', de: 'Ocean Race', uk: 'Ocean Race' }, luceros: { es: 'Luceros', en: 'Luceros', de: 'Luceros', uk: 'Лусерос' },
  canalejas: { es: 'Canalejas', en: 'Canalejas', de: 'Canalejas', uk: 'Каналехас' }, castanos: { es: 'Castaños', en: 'Castaños', de: 'Castaños', uk: 'Кастаньйос' }, crafts: { es: 'Artesanía', en: 'Crafts', de: 'Handwerk', uk: 'Ремесла' }, stamps: { es: 'Monedas', en: 'Coins', de: 'Münzen', uk: 'Монети' },
};
// the stops that have a page of their own; the link says what is to be read there
export const MORE = {
  lift: ['lift', { es: 'Precio, horario y el viaje por dentro de la montaña', en: 'Price, hours and the ride inside the mountain', de: 'Preis, Zeiten und die Fahrt durch den Berg', uk: 'Ціна, години й дорога крізь гору' }],
  castle: ['castle', { es: 'Siete cosas que buscar arriba', en: 'Seven things to find at the top', de: 'Sieben Dinge, die es oben zu finden gibt', uk: 'Сім речей, які варто знайти нагорі' }],
  cruz: ['santacruzbarrio', { es: 'Cuánta cuesta hay y en qué fijarse', en: 'How steep the lanes are, and what to look for', de: 'Wie steil es ist und worauf du achten kannst', uk: 'Чи круто йти й на що дивитися' }],
  maria: ['santaMaria', { es: 'Ocho cosas que ver dentro', en: 'Eight things to see inside', de: 'Acht Dinge, die du drinnen siehst', uk: 'Вісім речей усередині' }],
  hall: ['townHall', { es: 'Cómo encontrar la cota cero', en: 'How to find the zero mark', de: 'So findest du die Nullmarke', uk: 'Як знайти нульову позначку' }],
  expl: ['explanada', { es: 'Quién dibujó las olas y qué ver en el paseo', en: 'Who drew the waves, and what stands beside them', de: 'Wer die Wellen entwarf und was am Weg steht', uk: 'Хто намалював хвилі й що стоїть уздовж них' }],
  beach: ['postiguet', { es: 'Cómo está el agua, mes a mes', en: 'How warm the sea is, month by month', de: 'Wie warm das Meer ist, Monat für Monat', uk: 'Яке тепле море, місяць за місяцем' }],
  market: ['mercado', { es: 'Qué está en temporada y qué llevarte a casa', en: 'What is in season, and what to take home', de: 'Was gerade reif ist und was du mitnehmen kannst', uk: 'Що зараз стигле і що взяти з собою' }],
  nicolas: ['nicolas', { es: 'Cuándo se ve la iglesia entera', en: 'When you can see the whole church', de: 'Wann du die ganze Kirche siehst', uk: 'Коли можна побачити всю церкву' }],
  luceros: ['luceros', { es: 'Qué significan los caballos y las cuatro mujeres', en: 'What the horses and the four women mean', de: 'Was die Pferde und die vier Frauen bedeuten', uk: 'Що означають коні й чотири жінки' }],
  canalejas: ['canalejas', { es: 'Los ficus gigantes, medidos', en: 'The giant fig trees, measured', de: 'Die Riesenfeigen und ihre Maße', uk: 'Велетенські фікуси з розмірами' }],
};
// the same for the list of doors (doors.mjs)
export const ROOMS = { castle: 'castle', lift: 'lift', maria: 'santaMaria', nicolas: 'nicolas', market: 'mercado', hall: 'townHall', marq: 'marq', shelters: 'seneca' };
const file = (f) => `https://commons.wikimedia.org/wiki/File:${f}`, photo = (name, by, license, url) => ({ file: name, credit: { author: by, license, sourceUrl: file(url) } });
export const PICS = {
  castle: { ...photo('castle', 'Michael Kranewitter', 'CC BY-SA 3.0', 'Alicante_-_Castillo_de_Santa_B%C3%A1rbara_22.11.2010_16.JPG'), name: { en: 'castle', es: 'castillo', de: 'Burg', uk: 'замок' } },
  sanrafael: { ...photo('sanrafael', 'Varondán', 'CC BY-SA 4.0', 'Calle_San_Rafael,_Alicante.jpg'), name: { en: 'San Rafael steps', es: 'calle San Rafael', de: 'Treppe San Rafael', uk: 'сходи Сан-Рафаель' } },
  santacruz: { ...photo('santacruz', 'Joanbanjo', 'CC BY-SA 4.0', 'Barri_de_la_santa_Creu_des_del_parc_de_l%27Ereta,_Alacant.JPG'), name: { en: 'Santa Cruz from above', es: 'Santa Cruz desde arriba', de: 'Santa Cruz von oben', uk: 'Санта-Крус згори' } },
  santaMaria: { ...photo('santamaria', 'Diego Delso', 'CC BY-SA 3.0', 'Bas%C3%ADlica_de_Santa_Mar%C3%ADa,_Alicante,_Espa%C3%B1a,_2014-07-04,_DD_41.JPG'), name: { en: 'basilica', es: 'basílica', de: 'Basilika', uk: 'базиліка' } },
  townHall: { ...photo('townhall', 'Diego Delso', 'CC BY-SA 3.0', 'Ayuntamiento_de_Alicante,_Espa%C3%B1a,_2014-07-04,_DD_34.JPG'), name: { en: 'Town Hall', es: 'Ayuntamiento', de: 'Rathaus', uk: 'мерія' } },
  explanada: { ...photo('explanada', 'kallerna', 'CC BY-SA 4.0', 'Explanada_de_Espa%C3%B1a_Alicante_1.jpg'), name: { en: 'Explanada', es: 'Explanada', de: 'Explanada', uk: 'Еспланада' } },
  carbonell: { ...photo('carbonell', 'Choinowski', 'CC BY-SA 4.0', 'Casa_Carbonell_2017.jpg'), name: { en: 'Casa Carbonell', es: 'Casa Carbonell', de: 'Casa Carbonell', uk: 'Casa Carbonell' } },
  postiguet: { ...photo('postiguet', 'kallerna', 'CC BY-SA 4.0', 'Playa_del_Postiguet_2.jpg'), name: { en: 'beach', es: 'playa', de: 'Strand', uk: 'пляж' } },
  moor: { ...photo('moor', 'Joanbanjo', 'CC BY-SA 3.0', 'Cara_del_Moro,_Castell_de_santa_B%C3%A0rbara_d%27Alacant.JPG'), name: { en: 'the Moor’s Face', es: 'Cara del Moro', de: 'Gesicht des Mauren', uk: 'Обличчя мавра' } },
  market: { ...photo('market', 'Varondán', 'CC BY-SA 4.0', 'Mercado_Central_de_Alicante_03.jpg'), name: { en: 'Central Market', es: 'Mercado Central', de: 'Zentralmarkt', uk: 'ринок' } },
  nicolas: { ...photo('nicolas', 'PiotrMig', 'CC BY-SA 4.0', 'Alacant_co-cathedral.jpg'), name: { en: 'San Nicolás', es: 'San Nicolás', de: 'San Nicolás', uk: 'Сан-Ніколас' } },
  maca: { ...photo('maca', 'Joanbanjo', 'CC BY-SA 3.0', 'Casa_de_l%27Assegurada,_Museu_d%27Art_Contemporani_d%27Alacant.jpg'), name: { en: 'MACA', es: 'MACA', de: 'MACA', uk: 'MACA' } },
  oceanrace: { ...photo('oceanrace', 'Varondán', 'CC BY-SA 4.0', 'Museo_The_Ocean_Race_01.jpg'), name: { en: 'The Ocean Race Museum', es: 'museo The Ocean Race', de: 'Museum The Ocean Race', uk: 'музей The Ocean Race' } },
  canalejas: { ...photo('canalejas', 'Varondán', 'CC BY-SA 4.0', 'Casa_Alberola_y_monumento_a_Canalejas,_Alicante_02.jpg'), name: { en: 'Canalejas monument', es: 'monumento a Canalejas', de: 'Canalejas-Denkmal', uk: 'пам’ятник Каналехасу' } },
  icarus: { ...photo('icarus', 'Jumk18', 'CC BY-SA 4.0', 'El_Regreso_de_%C3%8Dcaro_con_su_ala_de_surf.jpg'), name: { en: 'Icarus', es: 'Ícaro', de: 'Ikarus', uk: 'Ікар' } },
};

// the ports before and after: in is the word with its preposition where the language needs it
export const PORTS = {
  malaga: { es: 'Málaga', en: 'Málaga', de: 'Málaga', uk: 'Малазі' }, cartagena: { es: 'Cartagena', en: 'Cartagena', de: 'Cartagena', uk: 'Картахені' }, valencia: { es: 'Valencia', en: 'Valencia', de: 'Valencia', uk: 'Валенсії' }, barcelona: { es: 'Barcelona', en: 'Barcelona', de: 'Barcelona', uk: 'Барселоні' },
  gibraltar: { es: 'Gibraltar', en: 'Gibraltar', de: 'Gibraltar', uk: 'Гібралтарі' }, ceuta: { es: 'Ceuta', en: 'Ceuta', de: 'Ceuta', uk: 'Сеуті' }, lisbon: { es: 'Lisboa', en: 'Lisbon', de: 'Lissabon', uk: 'Лісабоні' }, civitavecchia: { es: 'Civitavecchia, el puerto de Roma', en: 'Civitavecchia, the port of Rome', de: 'Civitavecchia, dem Hafen von Rom', uk: 'Чивітавекк’ї, порту Рима' },
};
const until = (t, l) => ({ es: `hasta las ${hm(t)}`, en: `until ${hm(t)}`, de: `bis ${du(t)} Uhr`, uk: `до ${hm(t)}` })[l], since = (t, l) => ({ es: `desde las ${hm(t)}`, en: `from ${hm(t)}`, de: `ab ${du(t)} Uhr`, uk: `з ${hm(t)}` })[l];
const when = ([, date, a, b], l) => `${{ es: 'el ', en: 'on ', de: 'am ', uk: '' }[l]}${dayMonth(date, l).replace(/^(\d+)\. /, l === 'de' ? '$1. ' : '$1 ')}${a && b ? `, ${span([a, b], l)}` : b ? `, ${until(b, l)}` : a ? `, ${since(a, l)}` : ''}`;
const at = (p, l) => ({ es: 'En ', en: 'In ', de: 'In ', uk: 'У ' })[l] + PORTS[p[0]][l];
const around = (before, after, l) => { const A = `${at(before, l)}, ${when(before, l)}`, B = at(after, l), sea = after[4]; return { es: `Antes: ${A[0].toLowerCase()}${A.slice(1)}. Después: ${sea ? 'un día de navegación y ' : ''}${B[0].toLowerCase()}${B.slice(1)}, ${when(after, l)}.`, en: `Before: ${A[0].toLowerCase()}${A.slice(1)}. After: ${sea ? 'a day at sea, then ' : ''}${B[0].toLowerCase()}${B.slice(1)}, ${when(after, l)}.`, de: `Davor: ${A[0].toLowerCase()}${A.slice(1)}. Danach: ${sea ? 'ein Seetag, dann ' : ''}${B[0].toLowerCase()}${B.slice(1)}, ${when(after, l)}.`, uk: `До нас: ${A[0].toLowerCase()}${A.slice(1)}. Після нас: ${sea ? 'день у морі, а далі ' : ''}${B[0].toLowerCase()}${B.slice(1)}, ${when(after, l)}.` }[l]; };

// words that every page shares
const WORDS = {
  es: {
    toDay: 'Ver el día hora a hora', terminal: 'Tu barco', picAlt: 'Alicante desde el mar en 3D: el barco en su muelle y el paseo por la ciudad en rojo', centre: ['Hasta el centro', '1 km a pie', 'Llano, un cuarto de hora por el muelle'],
    weather: { 3: ['Tiempo', 'Unos 20 °C de día', 'Tres o cuatro días de lluvia en todo marzo'], 4: ['Tiempo', 'Unos 21 °C de día', 'Cuatro días de lluvia en todo abril'] },
    dayTitle: 'Tu día, hora a hora', open: 'Abierto', shut: 'Cerrado', wayTitle: 'Del barco al centro', shortTitle: '¿Solo tres horas?', faqTitle: 'Preguntas frecuentes', ports: '¿Dónde está el barco antes y después?', shipsTitle: 'Otros barcos esta primavera', shipsText: 'Cada escala tiene su propia página, con el horario y las puertas abiertas de ese día.',
    next: (n) => `Siguiente parada: ${n} ${n === 1 ? 'minuto' : 'minutos'} a pie`, none: 'Nada de nuestra lista. Buen día para venir.',
    way: [['A pie', 'Un kilómetro desde la terminal de cruceros por el muelle, en llano, hasta la plaza Puerta del Mar.'], ['Lanzadera', 'Algunos días un autobús o un trenecito llega hasta la salida del puerto. Cambia en cada escala: pregunta en recepción la noche antes.'], ['Autobús al castillo', 'Sale de la Puerta del Mar cada 40 minutos y cuesta 1,50 € con tarjeta. Cuando llegan cruceros, la ciudad puede poner más.'], ['Tuk-tuk', 'No puede llegar hasta el barco. Te recoge en la plaza Puerta del Mar.']],
    airport: ['Desde el aeropuerto', 'Autobús C-6 hasta la Puerta del Mar: unos 3,85 €, cada 20 minutos durante el día, de 20 a 30 minutos de viaje.'],
    game: ['Recórrelo antes de zarpar', 'Ensaya el día en el móvil', 'La misma calle, en un juego'], gameText: [(g) => `${g} es un juego gratuito en las calles reales de Alicante. Lleva el tuk-tuk desde el puerto hasta el castillo con el móvil, toca cualquier edificio y escucha su historia.`, (g) => `En ${g}, un juego gratuito, conduces un tuk-tuk por el Alicante de verdad. Haz hoy el camino de esta página y el día de la escala ya sabrás dónde se gira.`, (g) => `${g} es Alicante hecho juego: las mismas calles, el mismo castillo y un tuk-tuk al volante. Es gratis y funciona en el navegador, sin instalar nada.`],
    gameAlt: 'Un tuk-tuk sobre las olas de la Explanada, delante de la Casa Carbonell, en el juego', play: 'Abrir el juego',
    not: (by) => `Esta página la hacemos nosotros, no ${by}, y no tenemos relación con ellos. Las horas salen de los calendarios públicos de cruceros y pueden cambiar.`,
  },
  en: {
    toDay: 'See the day hour by hour', terminal: 'Your ship', picAlt: 'Alicante from the sea in 3D: the ship at its berth and the walk through the city in red', centre: ['To the centre', '1 km on foot', 'Flat, a quarter of an hour along the quay'],
    weather: { 3: ['Weather', 'About 20 °C by day', 'That is 68 °F. Three or four days with rain in the whole of March'], 4: ['Weather', 'About 21 °C by day', 'That is 70 °F. Four days with rain in the whole of April'] },
    dayTitle: 'Your day, hour by hour', open: 'Open', shut: 'Shut', wayTitle: 'From the ship to the centre', shortTitle: 'Only three hours?', faqTitle: 'Questions people ask', ports: 'Where is the ship before and after?', shipsTitle: 'Other ships this spring', shipsText: 'Each call has a page of its own, with that day’s hours and that day’s open doors.',
    next: (n) => `${n} ${n === 1 ? 'minute' : 'minutes'} on foot to the next stop`, none: 'Nothing on our list. A good day to be here.',
    way: [['On foot', 'One kilometre from the cruise terminal along the quay, flat, to Plaza Puerta del Mar.'], ['Shuttle', 'On some days a bus or a small road train runs to the port gate. It changes from call to call, so ask at reception the evening before.'], ['Bus to the castle', 'From Puerta del Mar every 40 minutes, €1.50 by card. When ships are in, the city can add buses.'], ['Tuk-tuk', 'It cannot drive up to the ship. Meet it at Plaza Puerta del Mar.']],
    airport: ['From the airport', 'Bus C-6 to Puerta del Mar: about €3.85, every 20 minutes by day, 20 to 30 minutes on the road.'],
    game: ['Drive it before you sail', 'Rehearse the day on your phone', 'The same streets, in a game'], gameText: [(g) => `${g} is a free game set in the real streets of Alicante. Take the tuk-tuk from the port up to the castle on your phone, tap any building and have its story read to you.`, (g) => `In ${g}, a free game, you drive a tuk-tuk through the real Alicante. Do the walk on this page tonight, and on the day you will know where to turn.`, (g) => `${g} is Alicante as a game: the same streets, the same castle, and you at the wheel of a tuk-tuk. It is free and runs in the browser, with nothing to install.`],
    gameAlt: 'A tuk-tuk on the waves of the Explanada in front of Casa Carbonell, in the game', play: 'Open the game',
    not: (by) => `We made this page, not ${by}, and we are not connected with them. The times come from public cruise schedules and can change.`,
  },
  de: {
    toDay: 'Tagesplan ansehen', terminal: 'Dein Schiff', picAlt: 'Alicante vom Meer aus in 3D: das Schiff am Liegeplatz und der Weg durch die Stadt in Rot', centre: ['Bis ins Zentrum', '1 km zu Fuß', 'Eben, eine Viertelstunde am Kai entlang'],
    weather: { 3: ['Wetter', 'Tagsüber rund 20 °C', 'Drei bis vier Regentage im ganzen März'], 4: ['Wetter', 'Tagsüber rund 21 °C', 'Vier Regentage im ganzen April'] },
    dayTitle: 'Dein Tag, Stunde für Stunde', open: 'Offen', shut: 'Zu', wayTitle: 'Vom Schiff ins Zentrum', shortTitle: 'Nur drei Stunden?', faqTitle: 'Häufige Fragen', ports: 'Wo liegt das Schiff davor und danach?', shipsTitle: 'Weitere Schiffe im Frühjahr', shipsText: 'Jeder Anlauf hat eine eigene Seite, mit den Zeiten und den offenen Türen genau dieses Tages.',
    next: (n) => `Weiter: ${n} ${n === 1 ? 'Minute' : 'Minuten'} zu Fuß`, none: 'Nichts von unserer Liste. Ein guter Tag für einen Besuch.',
    way: [['Zu Fuß', 'Ein Kilometer vom Kreuzfahrtterminal am Kai entlang, eben, bis zur Plaza Puerta del Mar.'], ['Shuttle', 'An manchen Tagen fährt ein Bus oder eine kleine Bahn bis zum Hafentor. Das ist bei jedem Anlauf anders: Frag am Abend vorher an der Rezeption.'], ['Bus zur Burg', 'Ab Puerta del Mar alle 40 Minuten, 1,50 € mit Karte. Liegen Schiffe im Hafen, kann die Stadt mehr Busse einsetzen.'], ['Tuk-Tuk', 'Es darf nicht bis ans Schiff. Es holt dich auf der Plaza Puerta del Mar ab.']],
    airport: ['Vom Flughafen', 'Bus C-6 bis Puerta del Mar: rund 3,85 €, tagsüber alle 20 Minuten, 20 bis 30 Minuten Fahrt.'],
    game: ['Fahr die Strecke vor der Reise', 'Üb den Tag auf dem Handy', 'Dieselben Straßen, im Spiel'], gameText: [(g) => `${g} ist ein kostenloses Spiel in den echten Straßen von Alicante. Fahr mit dem Tuk-Tuk auf dem Handy vom Hafen zur Burg, tipp ein Gebäude an und hör seine Geschichte.`, (g) => `In ${g}, einem kostenlosen Spiel, fährst du mit dem Tuk-Tuk durch das echte Alicante. Fahr den Weg von dieser Seite heute Abend ab, dann weißt du am Tag selbst, wo du abbiegst.`, (g) => `${g} ist Alicante als Spiel: dieselben Straßen, dieselbe Burg und du am Steuer eines Tuk-Tuks. Es ist kostenlos und läuft im Browser, ohne Installation.`],
    gameAlt: 'Ein Tuk-Tuk auf den Wellen der Explanada vor der Casa Carbonell, im Spiel', play: 'Spiel öffnen',
    not: (by) => `Diese Seite machen wir, nicht ${by}, und wir gehören nicht zu ihnen. Die Zeiten stammen aus öffentlichen Kreuzfahrtplänen und können sich ändern.`,
  },
  uk: {
    toDay: 'День по годинах', terminal: 'Твій лайнер', picAlt: 'Аліканте з моря в 3D: лайнер біля причалу й червоний маршрут містом', centre: ['До центру', '1 км пішки', 'Рівно, чверть години вздовж причалу'],
    weather: { 3: ['Погода', 'Удень близько 20 °C', 'Три-чотири дощові дні за весь березень'], 4: ['Погода', 'Удень близько 21 °C', 'Чотири дощові дні за весь квітень'] },
    dayTitle: 'Твій день по годинах', open: 'Відчинено', shut: 'Зачинено', wayTitle: 'Від корабля до центру', shortTitle: 'Маєш лише три години?', faqTitle: 'Що питають', ports: 'Де лайнер до і після?', shipsTitle: 'Інші лайнери цієї весни', shipsText: 'Кожен захід у порт має свою сторінку, з годинами й відчиненими дверима саме того дня.',
    next: (n) => `До наступної зупинки ${n} хв пішки`, none: 'Із нашого списку нічого. Вдалий день, щоб приїхати.',
    way: [['Пішки', 'Кілометр від круїзного термінала вздовж причалу, рівно, до площі Puerta del Mar.'], ['Автобус', 'У деякі дні до воріт порту ходить автобус або маленький потяг. Щоразу по-різному, тож спитай на рецепції ввечері напередодні.'], ['Автобус до замку', 'Від Puerta del Mar що 40 хвилин, 1,50 € карткою. Коли в порту лайнери, місто може додати автобусів.'], ['Тук-тук', 'До самого корабля йому не можна. Зустрічайтеся на площі Puerta del Mar.']],
    airport: ['З аеропорту', 'Автобус C-6 до Puerta del Mar: близько 3,85 €, удень що 20 хвилин, їхати 20–30 хвилин.'],
    game: ['Проїдь дорогу ще вдома', 'Прорепетируй день на телефоні', 'Ті самі вулиці, у грі'], gameText: [(g) => `${g} це безплатна гра на справжніх вулицях Аліканте. Проїдь на тук-туку з телефона від порту до замку, торкнися будь-якого будинку й послухай його історію.`, (g) => `У безплатній грі ${g} ти ведеш тук-тук справжнім Аліканте. Проїдь дорогу з цієї сторінки ввечері, і в день прибуття знатимеш, де повертати.`, (g) => `${g} це Аліканте у вигляді гри: ті самі вулиці, той самий замок, а за кермом тук-тука ти. Безплатно, просто в браузері, нічого не встановлюєш.`],
    gameAlt: 'Тук-тук на хвилях Еспланади перед Casa Carbonell, у грі', play: 'Відкрити гру',
    not: (by) => `Цю сторінку робимо ми, а не ${by}, і ми з ними не пов’язані. Години взято з відкритих розкладів круїзів, вони можуть змінитися.`,
  },
};
const FOLDER = { es: 'es/cruceros/', en: 'en/cruises/', de: 'de/kreuzfahrt/' };
const COMMON = [['Castillo de Santa Bárbara, alicante.es', 'https://www.alicante.es/es/equipamientos/castillo-santa-barbara'], ['AEMET', 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?k=val&l=8025']];
export const NEXT = per((l) => WORDS[l].next);

export function call(o) {
  const day = weekday(o.date), month = +o.date.slice(5, 7), ids = o.doors, id = `${o.slug}-${o.date}`;
  const page = { kind: 'liner', id, ship: o.ship, checked: o.checked || '2026-12-24', date: o.date, port: o.port.map(hm), path: Object.fromEntries(Object.entries(FOLDER).map(([l, f]) => [l, `${f}${o.slug}/`])), geo: [38.33635, -0.4791], phone: '+34 965 216 026', walk: o.walk, holiday: o.holiday, doors: ids,
    stops: o.stops, pics: Object.fromEntries(o.stops.filter((s) => s.photo).map((s) => [s.photo, PICS[s.photo]])), sources: [...o.sources, ...COMMON, ...(o.more || [])] };
  for (const l of LANGS) {
    const w = WORDS[l], t = o[l], D = lists(ids, o, l), dm = dayMonth(o.date, l), v = o.variant || 0;
    page[l] = {
      title: t.title, desc: t.desc, h1: `${o.ship} ${{ es: 'en Alicante', en: 'in Alicante', de: 'in Alicante', uk: 'в Аліканте' }[l]}`,
      when: { es: `${cap(DAYS.es[day])} ${dm} de ${year(o.date)}, en puerto ${span(o.port, 'es')}`, en: `${DAYS.en[day]} ${dm} ${year(o.date)}, in port ${span(o.port, 'en')}`, de: `${DAYS.de[day]}, ${dm} ${year(o.date)}, im Hafen ${span(o.port, 'de')}`, uk: `${cap(DAYS.uk[day])}, ${dm} ${year(o.date)}, у порту ${span(o.port, 'uk')}` }[l],
      lead: t.lead, toDay: w.toDay, terminal: w.terminal, picAlt: w.picAlt, labels: Object.fromEntries(o.stops.filter((s) => s.n).map((s) => [s.n, LABELS[s.label || s.key][l]])), facts: [w.centre, w.weather[month], ...t.facts], next: w.next,
      dayTitle: w.dayTitle, dayIntro: t.dayIntro, s: Object.fromEntries(o.stops.map((s) => { const q = t.s[s.key]; if (!q) throw new Error(`${id} ${l}: no words for ${s.key}`); const [name, text] = Array.isArray(q) ? q : [NAMES[s.key][l], q]; return [s.key, [name, text]]; })),
      doorsTitle: { es: `Qué abre y qué cierra el ${DAYS.es[day]} ${dm}`, en: `Open and shut on ${DAYS.en[day]} ${dm}`, de: `Was am ${DAYS.de[day]}, dem ${dm}, offen und was zu ist`, uk: `Що відчинено й що зачинено ${ON.uk[day]}, ${dm}` }[l], open: w.open, shut: w.shut, none: w.none, openList: D.open, shutList: D.shut, doorsTip: t.doorsTip,
      wayTitle: w.wayTitle, way: o.airport ? [...w.way, w.airport] : w.way, shortTitle: t.shortTitle || w.shortTitle, short: t.short, faqTitle: w.faqTitle, faq: [...t.faq, [w.ports, around(o.before, o.after, l)]],
      shipsTitle: w.shipsTitle, shipsText: w.shipsText, game: w.game[v % 3], gameText: w.gameText[v % 3], gameAlt: w.gameAlt, play: w.play, tour: { es: `Pedir un tuk-tuk para el ${dm}`, en: `Ask for a tuk-tuk on ${dm}`, de: `Tuk-Tuk für den ${dm} anfragen`, uk: `Попросити тук-тук на ${dm}` }[l], notMsc: w.not(o.by[l] || o.by.en || o.by),
    };
  }
  return page;
}
