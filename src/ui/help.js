// The "How to drive" panel of the title screen and the pause menu (0.19.0): the keyboard and Quest tables that used to be the
// start screen, plus the phone buttons. Kept here rather than in the dictionaries: these are tables, not lines.
export const HELP = {
  en: {
    kb: ['Keyboard', [
      ['W / ↑', 'gas'],
      ['S / ↓', 'brake (short: gentle, longer: harder); hold at a standstill: reverse'],
      ['A D / ← →', 'steer'],
      ['Space', 'handbrake (slide)'],
      ['Wild ride', 'auto-gas ≈ 70 km/h (or W: gas), S brake, Space handbrake (drift), Shift nitro (the tank, up to 120 km/h), T restart the run (twice)'],
      ['Shift (hold)', 'nitro: in the tour a burst to 60 km/h for 4 s, then 10 s to recharge; the tourists shout "oy", −10 mood'],
      ['K', 'cab tilt: full / half / off'],
      ['R', 'back onto the nearest road'],
      ['C', 'camera: cockpit / behind'],
      ['F', 'FPS counter on the dashboard'],
      ['H', 'horn'],
      ['T', 'tour: a new one after the summary; twice: restart'],
      ['M', 'full-screen map (a click on the minimap too)'],
      ['B · V · O · J', 'the story of what is in the yellow frame: read · listen or stop · the next thing · all the stories'],
      ['I', 'hints about places off / on (a click on a place opens its story all the same)'],
      ['N', 'minimap on / off'],
      ['Esc', 'main menu'],
      ['Drag with the mouse', 'turn the camera; from the cockpit view: the right button'],
      ['X', 'free ride: out of the tuk-tuk, back in, or call it to you'],
      ['On foot', 'W A S D walk, Shift run, Space jump; hold Space: the jetpack, Q down, Shift turbo; drag the mouse to look'],
    ]],
    quest: ['Quest 3 (play seated)', [
      ['Both grips', '"hands on the bar": hold the grips, steer by turning your hands'],
      ['Twist the right grip towards you', 'gas ("hands on the bar")'],
      ['Right trigger', 'gas (always)'],
      ['Left trigger', 'brake; hold at a standstill: reverse'],
      ['Left stick ← →', 'steer (in the hands mode: when the bar is released)'],
      ['A', 'handbrake (slide)'],
      ['B (hold)', 'nitro (a burst up to 4 s, 10 s to recharge; in the tour: "oy", −10 mood)'],
      ['Right stick forward', 'horn'],
      ['Right stick press', 'steering mode: stick / hands'],
      ['X / hold X 1 s', 'FPS counter / load test'],
      ['Left stick press', 'vignette strength'],
      ['Y short', 'tour: a new one after the summary; twice: restart'],
      ['Y (hold 1 s)', 're-centre the seat'],
      ['A + B (1 s)', 'back onto the road (in the stick mode: both grips 1 s as well)'],
    ]],
    phone: ['Phone', [
      ['◄ ►', 'steer (or the slider: Settings)'],
      ['GAS', 'gas; in the wild ride the auto-gas holds ≈ 70 km/h by itself'],
      ['BRAKE', 'brake; hold at a standstill: reverse'],
      ['HAND', 'handbrake: the drift'],
      ['NITRO', 'hold: up to 120 km/h while the tank lasts; exact gates refill it'],
      ['📯 · ⟲', 'horn · back onto the road'],
      ['≡ · 🗺 · 📷 · ⛶', 'pause menu · map · camera · full screen'],
      ['🔔', 'hints about places: off and on (a tap on a place opens its story all the same)'],
      ['Drag the view', 'turn the camera all the way round (it returns by itself while you drive); the ⌖ button puts it straight at once'],
      ['Look at a statue, a house, an icon', 'the yellow frame goes to it by itself: tap it to read its story, ▸ at the top goes to the next thing; on the map tap a picture or a pin; all the stories: ≡, 📖'],
      ['🚶 Get out', 'free ride: walk with the left stick; hold ▲ to fly with the jetpack, ▼ to land'],
    ]],
  },
  es: {
    kb: ['Teclado', [
      ['W / ↑', 'gas'],
      ['S / ↓', 'freno (corto: suave, largo: fuerte); parado, mantener: marcha atrás'],
      ['A D / ← →', 'girar'],
      ['Espacio', 'freno de mano (derrape)'],
      ['Tour loco', 'gas automático ≈ 70 km/h (o W: gas), S freno, Espacio freno de mano (derrape), Mayús nitro (depósito, hasta 120 km/h), T empezar de nuevo (dos veces)'],
      ['Mayús (mantener)', 'nitro: en el tour, un acelerón hasta 60 km/h durante 4 s y 10 s de recarga; los pasajeros gritan «¡uy!», −10 de ánimo'],
      ['K', 'inclinación de la cabina: completa / media / no'],
      ['R', 'volver a la calle más cercana'],
      ['C', 'cámara: cabina / detrás'],
      ['F', 'contador de FPS en el salpicadero'],
      ['H', 'bocina'],
      ['T', 'tour: uno nuevo tras el resultado; dos veces: reiniciar'],
      ['M', 'mapa grande (o un clic en el minimapa)'],
      ['B · V · O · J', 'la historia de lo que está en el marco amarillo: leer · escuchar o parar · el siguiente lugar · todas las historias'],
      ['I', 'avisos de lugares no / sí (un clic en un lugar abre su historia igual)'],
      ['N', 'minimapa sí / no'],
      ['Esc', 'menú principal'],
      ['Arrastrar con el ratón', 'girar la cámara; en la cabina, con el botón derecho'],
      ['X', 'paseo libre: bajar del tuk-tuk, volver a subir o llamarlo'],
      ['A pie', 'W A S D andar, Mayús correr, Espacio saltar; mantener Espacio: mochila propulsora, Q bajar, Mayús turbo; mirar con el ratón'],
    ]],
    quest: ['Quest 3 (jugar sentado)', [
      ['Los dos grips', '«manos en el manillar»: sujeta los mandos y gira con las manos'],
      ['Girar el mando derecho hacia ti', 'gas («manos en el manillar»)'],
      ['Gatillo derecho', 'gas (siempre)'],
      ['Gatillo izquierdo', 'freno; parado, mantener: marcha atrás'],
      ['Stick izquierdo ← →', 'girar (en el modo manos: con el manillar suelto)'],
      ['A', 'freno de mano (derrape)'],
      ['B (mantener)', 'nitro (hasta 4 s, 10 s de recarga; en el tour: «¡uy!», −10 de ánimo)'],
      ['Stick derecho hacia delante', 'bocina'],
      ['Pulsar el stick derecho', 'modo de dirección: stick / manos'],
      ['X / mantener X 1 s', 'contador de FPS / prueba de carga'],
      ['Pulsar el stick izquierdo', 'fuerza de la viñeta'],
      ['Y corto', 'tour: uno nuevo tras el resultado; dos veces: reiniciar'],
      ['Y (mantener 1 s)', 'centrar el asiento'],
      ['A + B (1 s)', 'volver a la calle (en el modo stick, también los dos grips 1 s)'],
    ]],
    phone: ['Móvil', [
      ['◄ ►', 'girar (o el deslizador: Ajustes)'],
      ['GAS', 'gas; en el tour loco el gas automático mantiene ≈ 70 km/h'],
      ['FRENO', 'freno; parado, mantener: marcha atrás'],
      ['MANO', 'freno de mano: el derrape'],
      ['NITRO', 'mantener: hasta 120 km/h mientras quede depósito; las puertas perfectas lo llenan'],
      ['📯 · ⟲', 'bocina · volver a la calle'],
      ['≡ · 🗺 · 📷 · ⛶', 'menú de pausa · mapa · cámara · pantalla completa'],
      ['🔔', 'avisos de lugares: apagar y encender (si tocas un lugar, su historia se abre igual)'],
      ['Arrastrar por la pantalla', 'girar la cámara alrededor (al conducir vuelve sola); el botón ⌖ la endereza al momento'],
      ['Mirar una estatua, una casa o una imagen', 'el marco amarillo va solo hasta ella: tócalo para leer su historia, ▸ arriba pasa a lo siguiente; en el mapa, toca un dibujo o un pin; todas las historias: ≡, 📖'],
      ['🚶 Bajar', 'paseo libre: anda con el stick izquierdo; mantén ▲ para volar con la mochila, ▼ para aterrizar'],
    ]],
  },
  de: {
    kb: ['Tastatur', [
      ['W / ↑', 'Gas'],
      ['S / ↓', 'Bremse (kurz: sanft, länger: kräftig); im Stand halten: rückwärts'],
      ['A D / ← →', 'lenken'],
      ['Leertaste', 'Handbremse (rutschen)'],
      ['Wilde Fahrt', 'automatisches Gas ≈ 70 km/h (oder W: Gas), S Bremse, Leertaste Handbremse (Drift), Umschalt Nitro (Tank, bis 120 km/h), T Fahrt neu starten (zweimal)'],
      ['Umschalt (halten)', 'Nitro: auf der Stadttour ein Schub bis 60 km/h für 4 s, dann 10 s laden; die Gäste rufen „Huch“, −10 Stimmung'],
      ['K', 'Neigung der Kabine: voll / halb / aus'],
      ['R', 'zurück auf die nächste Straße'],
      ['C', 'Kamera: Kabine / von hinten'],
      ['F', 'FPS-Anzeige am Armaturenbrett'],
      ['H', 'Hupe'],
      ['T', 'Tour: nach dem Ergebnis eine neue; zweimal: neu starten'],
      ['M', 'große Karte (oder Klick auf die Minikarte)'],
      ['B · V · O · J', 'die Geschichte im gelben Rahmen: lesen · hören oder stoppen · der nächste Ort · alle Geschichten'],
      ['I', 'Hinweise zu Orten aus / an (ein Klick auf einen Ort öffnet seine Geschichte trotzdem)'],
      ['N', 'Minikarte ein / aus'],
      ['Esc', 'Hauptmenü'],
      ['Mit der Maus ziehen', 'Kamera drehen; in der Kabine mit der rechten Taste'],
      ['X', 'freie Fahrt: aussteigen, wieder einsteigen oder das Tuk-Tuk rufen'],
      ['Zu Fuß', 'W A S D gehen, Umschalt rennen, Leertaste springen; Leertaste halten: Jetpack, Q runter, Umschalt Turbo; mit der Maus umsehen'],
    ]],
    quest: ['Quest 3 (im Sitzen spielen)', [
      ['Beide Grips', '„Hände am Lenker“: Griffe halten und mit den Händen lenken'],
      ['Rechten Griff zu dir drehen', 'Gas („Hände am Lenker“)'],
      ['Rechter Trigger', 'Gas (immer)'],
      ['Linker Trigger', 'Bremse; im Stand halten: rückwärts'],
      ['Linker Stick ← →', 'lenken (im Hände-Modus: wenn der Lenker losgelassen ist)'],
      ['A', 'Handbremse (rutschen)'],
      ['B (halten)', 'Nitro (Schub bis 4 s, 10 s laden; auf der Tour: „Huch“, −10 Stimmung)'],
      ['Rechter Stick nach vorn', 'Hupe'],
      ['Rechten Stick drücken', 'Lenkart: Stick / Hände'],
      ['X / X 1 s halten', 'FPS-Anzeige / Lasttest'],
      ['Linken Stick drücken', 'Stärke der Vignette'],
      ['Y kurz', 'Tour: nach dem Ergebnis eine neue; zweimal: neu starten'],
      ['Y (1 s halten)', 'Sitz neu zentrieren'],
      ['A + B (1 s)', 'zurück auf die Straße (im Stick-Modus auch beide Grips 1 s)'],
    ]],
    phone: ['Handy', [
      ['◄ ►', 'lenken (oder der Schieber: Einstellungen)'],
      ['GAS', 'Gas; in der wilden Fahrt hält die Automatik ≈ 70 km/h von selbst'],
      ['BREMSE', 'Bremse; im Stand halten: rückwärts'],
      ['HAND', 'Handbremse: der Drift'],
      ['NITRO', 'halten: bis 120 km/h, solange der Tank reicht; perfekte Tore füllen ihn'],
      ['📯 · ⟲', 'Hupe · zurück auf die Straße'],
      ['≡ · 🗺 · 📷 · ⛶', 'Pausenmenü · Karte · Kamera · Vollbild'],
      ['🔔', 'Hinweise zu Orten: aus und an (ein Tippen auf einen Ort öffnet seine Geschichte trotzdem)'],
      ['Über das Bild wischen', 'Kamera rundum drehen (beim Fahren kehrt sie von selbst zurück); die Taste ⌖ stellt sie sofort gerade'],
      ['Statue, Haus oder Ikone ansehen', 'der gelbe Rahmen springt von selbst dorthin: Antippen öffnet die Geschichte, ▸ oben führt zum Nächsten; auf der Karte ein Bild oder eine Nadel antippen; alle Geschichten: ≡, 📖'],
      ['🚶 Aussteigen', 'freie Fahrt: mit dem linken Stick gehen; ▲ halten: mit dem Jetpack fliegen, ▼: landen'],
    ]],
  },
  uk: {
    kb: ['Клавіатура', [
      ['W / ↑', 'газ'],
      ['S / ↓', 'гальмо (коротко — м’яко, довше — сильніше); утримуй на місці — задній хід'],
      ['A D / ← →', 'поворот'],
      ['Пробіл', 'ручник (занос)'],
      ['Шалена їзда', 'автогаз ≈ 70 км/год (або W — газ), S — гальмо, Пробіл — ручник (дрифт), Shift — нітро (бак, до 120 км/год), T — забіг заново (двічі)'],
      ['Shift (утримувати)', 'нітро: у турі ривок до 60 км/год до 4 с, потім 10 с перезарядка; туристи кричать «ой», −10 настрою'],
      ['K', 'нахил кабіни: повний / половина / вимкнено'],
      ['R', 'повернутися на найближчу дорогу'],
      ['C', 'камера: кабіна / ззаду'],
      ['F', 'лічильник FPS на панелі'],
      ['H', 'гудок'],
      ['T', 'тур: новий після підсумку; двічі — почати заново'],
      ['M', 'карта на весь екран (клік по мінікарті теж)'],
      ['B · V · O · J', 'історія того, що в жовтій рамці: читати · слухати чи зупинити · сусіднє місце · усі історії'],
      ['I', 'підказки місць викл / вкл (клац по місцю відкриває розповідь завжди)'],
      ['N', 'мінікарта вкл / викл'],
      ['Esc', 'головне меню'],
      ['Тягни мишею', 'повернути камеру; у кабіні правою кнопкою'],
      ['X', 'вільна їзда: вийти з тук-тука, сісти назад або покликати його'],
      ['Пішки', 'W A S D — іти, Shift — бігти, Пробіл — стрибок; тримай Пробіл — летючий ранець, Q — вниз, Shift — турбо; тягни мишею — озирнутися'],
    ]],
    quest: ['Quest 3 (грати сидячи)', [
      ['Обидва grip', '«руки на кермі»: тримати ручки, кермо — поворотом рук'],
      ['Крутити праву ручку на себе', 'газ («руки на кермі»)'],
      ['Правий тригер', 'газ (завжди)'],
      ['Лівий тригер', 'гальмо; утримуй на місці — задній хід'],
      ['Лівий стік ← →', 'поворот (у режимі рук — коли кермо відпущене)'],
      ['A', 'ручник (занос)'],
      ['B (утримувати)', 'нітро (ривок до 4 с, перезарядка 10 с; у турі — «ой», −10 настрою)'],
      ['Правий стік уперед', 'гудок'],
      ['Натиск правого стіка', 'режим керування: стік / руки'],
      ['X / утримати X 1 с', 'лічильник FPS / тест навантаження'],
      ['Натиск лівого стіка', 'сила віньєтки'],
      ['Y коротко', 'тур: новий після підсумку; двічі — почати заново'],
      ['Y (утримати 1 с)', 'перецентрувати сидіння'],
      ['A + B (1 с)', 'повернутися на дорогу (у режимі стіка — ще й обидва grip 1 с)'],
    ]],
    phone: ['Телефон', [
      ['◄ ►', 'поворот (або повзунок: Налаштування)'],
      ['ГАЗ', 'газ; у шаленій їзді автогаз сам тримає ≈ 70 км/год'],
      ['ГАЛЬМО', 'гальмо; утримуй на місці — задній хід'],
      ['РУЧНИК', 'ручник: дрифт'],
      ['НІТРО', 'тримай: до 120 км/год, поки є бак; точні ворота доливають його'],
      ['📯 · ⟲', 'гудок · назад на дорогу'],
      ['≡ · 🗺 · 📷 · ⛶', 'меню паузи · карта · камера · повний екран'],
      ['🔔', 'підказки місць: вимкнути й увімкнути (дотик до місця відкриває розповідь завжди)'],
      ['Веди пальцем по екрану', 'повернути камеру навколо тука (у русі повертається сама); кнопка ⌖ вирівнює одразу'],
      ['Подивись на статую, будинок, ікону', 'жовта рамка стане на неї сама: торкнись, і відкриється історія; ▸ вгорі веде до сусідньої; на карті торкнись малюнка чи значка; усі історії: ≡, 📖'],
      ['🚶 Вийти', 'вільна їзда: ходи лівим стіком; тримай ▲ — летиш на ранці, ▼ — сідаєш'],
    ]],
  },
};

// The tables as DOM (0.19.2): used by the title screen's Help drawer and by the in-game Help layer (pause menu), so Help never has to
// reopen the title screen (and never moves the tuk-tuk).
import { getLang } from '../i18n.js';
export function fillHelpTables(body, isPhone) {
  body.textContent = '';
  const HL = HELP[getLang()] || HELP.en;
  for (const k of isPhone ? ['phone', 'kb', 'quest'] : ['kb', 'quest', 'phone']) {
    const [title, lines] = HL[k];
    const box = document.createElement('div'); body.appendChild(box);
    const h = document.createElement('h3'); h.textContent = title; box.appendChild(h);
    const table = document.createElement('table'); box.appendChild(table);
    for (const [a, b] of lines) { const tr = document.createElement('tr'); table.appendChild(tr); for (const x of [a, b]) { const td = document.createElement('td'); td.textContent = x; tr.appendChild(td); } }
  }
}
const CSS = /* css */ `
.hp-layer { position: fixed; inset: 0; z-index: 120; display: none; align-items: flex-start; justify-content: center; overflow-y: auto; overscroll-behavior: contain; padding: 0 env(safe-area-inset-right) 0 env(safe-area-inset-left); background: rgba(10, 14, 20, .88); color: #fff; font-family: system-ui, sans-serif; touch-action: pan-y; }
.hp-layer.open { display: flex; }
.hp-layer .card { margin: 8px; width: min(96vw, 820px); box-sizing: border-box; padding: 10px 16px 14px; border-radius: 14px; background: rgba(15, 30, 45, .97); }
.hp-layer h2 { margin: 0 0 8px; font-size: 18px; display: flex; justify-content: space-between; align-items: center; }
.hp-layer h2 button { font: 700 14px system-ui, sans-serif; min-height: 40px; padding: 6px 16px; border-radius: 10px; border: 0; background: #ffd166; color: #222; cursor: pointer; touch-action: manipulation; }
.hp-layer .body { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 24px; }
.hp-layer h3 { margin: 8px 0 2px; font-size: 15px; color: #cfe3f5; }
.hp-layer table { border-collapse: collapse; font-size: 12.5px; width: 100%; }
.hp-layer td { padding: 2px 8px 2px 0; vertical-align: top; } .hp-layer td:first-child { color: #ffd166; white-space: nowrap; font-weight: 600; }
@media (max-height: 460px) and (orientation: landscape), (orientation: portrait) { .hp-layer .body { grid-template-columns: 1fr; } }
`;
export function createHelpLayer({ isPhone, title, onOpen, onClose }) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const layer = document.createElement('div'); layer.className = 'hp-layer'; document.body.appendChild(layer);
  const card = document.createElement('div'); card.className = 'card'; layer.appendChild(card);
  const h = document.createElement('h2'); card.appendChild(h);
  const ttl = document.createElement('span'); h.appendChild(ttl);
  const x = document.createElement('button'); x.textContent = '✕'; h.appendChild(x);
  const body = document.createElement('div'); body.className = 'body'; card.appendChild(body);
  const close = () => { if (!layer.classList.contains('open')) return; layer.classList.remove('open'); if (onClose) onClose(); };
  x.addEventListener('click', close); layer.addEventListener('click', (e) => { if (e.target === layer) close(); });
  const fill = () => { ttl.textContent = title(); fillHelpTables(body, isPhone); };
  addEventListener('tuktuk-lang', fill);
  return { open() { fill(); layer.classList.add('open'); if (onOpen) onOpen(); }, close, get isOpen() { return layer.classList.contains('open'); } };
}
