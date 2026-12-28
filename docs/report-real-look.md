# Фотореалістична Рамбла: прототип `?look=real` (22.12.2026)

З 0.39.1 це типовий вигляд; `?look=old` повертає старий.

- `?look=real` — вечір; `&time=day` — день; `&q=low` / `&q=high` — якість (на телефоні сама стає `low`).
- Код: `src/city/real/` (`street.js` — фасади й дорога, `props.js` — дерева, ліхтарі, авто, `textures.js` — матеріали, `index.js` — світло й збірка).
- Ділянка: Rambla de Méndez Núñez від Explanada до Carrer de Sant Tomàs, 81 фасад, 2331 вікно.
- Справжнє: контури, висоти й положення будинків (OSM), фото-текстури поверхонь (Poly Haven, CC0, `assets/real/CREDITS.md`).
- Вигадане: малюнок кожного фасаду, вивіски, місця дерев, ліхтарів, терас і авто.
- Рельєф уздовж вулиці вирівняно впоперек (лише в цьому режимі), фізика бере ту саму сітку.
- Навантаження (якість `low`): 0,7–0,9 млн трикутників і 104–149 викликів на кадр на Рамблі, плюс прохід тіней, коли камера зсувається на 12 м. Раніше приблизно 0,25–0,4 млн і 40–75. FPS на справжньому телефоні ще не міряли.

## Прохожі

`src/city/real/people.js`: пішоходи (по одному, парами, з дітьми), гості за столиками, офіціанти, люди на лавках. На телефоні (`q=low`) 171 людина, у режимі `high` 243. Хода рахується на відеокарті. Пішоходи відступають від тук-тука; гості за столиками й на лавках поки не реагують. Зблизька обличчя прості, без рис.

## Усе місто

- `src/city/real/wide.js`: фасади всіх 4254 будинків рахує шейдер у кожному пікселі: заглиблені вікна, рами, ролети, освітлені кімнати, вітрини, вивіски. Нових трикутників це не додає. Форма й висота будинків з OSM, малюнок фасадів, вітрини й вивіски вигадані. Асфальт, плитка, земля, трава, скеля: фото Poly Haven (CC0).
- `src/city/real/wideProps.js`: балкони, карнизи, маркізи, дерева, ліхтарі, припарковані авто, пальми. Малюються лише клітинки поруч із камерою. Авто мають зіткнення, стоять з одного боку вулиць `residential` і не стоять на лініях ботів перегонів.
- `people.js`, `roam`: натовп (60 на телефоні, 110 у `high`), що завжди ходить тротуарами навколо тук-тука.
- `src/city/border.js` працює і без `?look=real`: бар'єри по краю ігрової зони, щити «FIN DE ZONA» над дорогами, буї на воді. На мінікарті й великій карті край червоно-білий, усе за ним затемнене.
- Навантаження в `low` без проходу тіней, п'ять вулиць поза Рамблою: 0,13–0,75 млн трикутників, 36–206 викликів. На справжньому телефоні не міряно.

## Плавність, справжні заклади й будинки з фото (22.12.2026)

- На телефоні власника було 14 FPS. Для `low` фасади тепер беруться з атласу, що малюється під час завантаження (`bake.js`), небо з кубічної карти, матеріали Lambert, тіні з одним зчитуванням, а `src/perf/autoRes.js` знижує чіткість, коли кадр довгий. У headless-рендері кадр став коротшим приблизно втричі (567–941 мс → 196–298 мс). На телефоні після змін ще не міряно.
- Заклади: `data/shops.json`, 993 місця з OpenStreetMap (`tools/fetch-shops.mjs`, `tools/build-shops.mjs`, `shops.js`). Назви й місця справжні, вигляд вітрин намальований. Вигаданих вивісок більше немає.
- Прибрано 9 пальм, що стояли на смугах. Прохожі й гості кафе відстрибують від тук-тука.
- `data/house-looks.json`: 25 будинків уздовж Explanada описано за вуличними фото (колір, стиль, балкони, цегла, маркізи, засклені еркери). Фото не використано як текстури. Відповідність «фото ↔ будинок» визначено на око, GPS фото має похибку до кількох метрів, тож окремі будинки можуть бути переплутані. Вікна, двері й ритм балконів лишаються узагальненими. Нові будинки додаються рядком у цьому файлі.
- Фото: Đuro Jiří, 29.01.2026, [Panoramax](https://panoramax.xyz), CC BY-SA 4.0. Автора вказано в подяках гри.

## Вивіски й Explanada (22.12.2026, вечір)

- 223 заклади мають у OpenStreetMap адресу з вулицею, яку гра знає: вони стають лише на стіну, що дивиться на цю вулицю. Решта стоїть на найближчій стіні. 33 з 1026 місць у грі не стали (немає вільної стіни до 20 м).
- На кожній вивісці емблема виду закладу (чашка, ножиці, виделка…) і табличка поперек тротуару. Відомі мережі мають свої кольори. Емблеми й літери намальовано в коді (`shops.js`: `EMBLEM`, `BRANDS`), файлів логотипів немає: це торгові марки. Для закладу, чий власник дасть логотип, його можна додати окремо.
- `esplanade.js`: живопліт, вазони, тераси зі столиками, парасолі, навіси, ліхтарі, кущі під пальмами; рожевувата плитка вздовж Explanada; товщі стовбури пальм. Місця речей узагальнені за фото, не виміряні. Живопліт має зіткнення, лінії ботів і дороги вільні.
- Час кадру в headless-рендері не змінився понад похибку заміру.

## Пам'ятки: Casa Carbonell і ратуша (22.12.2026)

- `landmarks.js` будує обидва будинки з власної геометрії, `kit.js` це набір деталей (стіни з отворами, карнизи, вікна, балкони, балюстради, куполи). Загальні фасади ці будинки пропускають (`skip` у `buildCity`), зіткнення лишилися за контуром.
- Контур узято з OpenStreetMap. Поверхи, вікна, балкони й оздоблення прочитано з фото на око, тож розміри окремих деталей і висота веж приблизні. Герб, різьблення й годинник спрощені. Бічні та задні стіни узагальнені, бо їх на фото майже не видно. Проходи під вежами ратуші намальовані, але проїхати крізь них не можна.
- Зблизька модель має 40 тис. (Carbonell) і 20 тис. (ратуша) трикутників, здалеку 7 і 4 тис. Перемикання: 130 м на телефоні, 230 м інакше.
- Заклади на Casa Carbonell стоять в арках (`landmarkBays`).
- Зразки: Diego Delso, «Casa Carbonell, Alicante, España, 2014-07-04, DD 26» (CC BY-SA 3.0); Michael Kranewitter, «Alicante town hall 2010» (CC BY-SA 3.0 ES); Zarateman, «Alicante - Casa Carbonell 01» (CC0); усі з Wikimedia Commons. Файлів фото в грі немає.

## Будинки, намальовані по одному (22.12.2026)

- `houseSpecs.js`: один запис = один будинок (контур OpenStreetMap): перший поверх, вікна, балкони, колір, карниз, вежа. `houses.js` будує з цього геометрію деталями `kit.js`. Новий будинок = новий запис. Будинки кварталу мають спільні меші; здалеку (65 м на телефоні, 150 м інакше) їх замінює легка версія.
- Перший квартал: Plaça de l'Ajuntament (східний бік, Audiencia Provincial, арка над Carrer de Cervantes, будинок ліворуч від ратуші), білий будинок поруч із Casa Carbonell, Rafael Altamira 14.
- Західний бік площі (`guess: true`) намальовано як близнюк східного: на фото видно лише його край. Задні й бічні стіни повторюють фасад, внутрішній бік умовний.
- Місце будинку підтверджено адресами закладів в OpenStreetMap (Carrefour Express, Plaça de l'Ajuntament 2; Rafael Altamira 14).
- Зразки з Wikimedia Commons: Zarateman, «Alicante - Plaza del Ayuntamiento 1» (CC0) і «Alicante - Casa Carbonell 01» (CC0); Varondán, «Edificio Rafael Altamira 14, Alicante» (CC BY-SA 4.0); «Alicante en julio de 2022 57» (автор і ліцензія на сторінці файла). Файлів фото в грі немає.

## Mercado Central і базиліка Santa María (22.12.2026)

- `market.js`: фасад на Avinguda d'Alfons el Savi, круглий корпус із куполом, задній вхід. Довгі бічні стіни й дах спрощені. Фотофасад ринку в цьому вигляді не вантажиться.
- `church.js`: базиліка з двома вежами (три контури OpenStreetMap), змодельована наново. Фасад знято з прямого фото (45 пікселів на метр). Південна стіна, дах і точне місце синього купола приблизні. Скан порталу в цьому вигляді не використовується.
- `carvings.js`: різьблення намальоване кодом; той самий малюнок дає висоту рельєфу, тож воно об'ємне.
- Зразки з Wikimedia Commons: Diego Delso, «Basílica de Santa María, Alicante, 2014-07-04, DD 41» (CC BY-SA 3.0); Varondán, «Mercado Central de Alicante 03» (CC BY-SA 4.0); Zarateman, «Alicante - Mercado Central 1» (CC0); Joanbanjo, «Mercat Central d'Alacant, cos lateral» і «façana posterior», «Església de santa Maria d'Alacant per darrere» (CC BY-SA 3.0). Файлів фото в грі немає.

## Teatro Principal і собор San Nicolás (22.12.2026)

- `theatre.js` (way/264946784): портик із шести колон, фронтон, бічні стіни, сценічна вежа. `cathedral.js` (way/83998999, клуатр relation/1256494): західний фасад із порталом і написами, південний портал, контрфорси, купол, дзвіниця, каплиця Причастя.
- Розміри зняті з фото на око. Умовне: північна стіна собору, клуатр, будинки капітулу поруч із каплицею, форма даху апсиди; південний портал повторює західний.
- Поруч у `low` на 4 % більше трикутників (з тінями).
- Зразки з Wikimedia Commons: Varondán, «Teatro Principal, Alicante 01» (CC BY-SA 4.0); Zarateman, «Alicante - Teatro Principal 1», «3» (CC0); Joanbanjo, «Lateral del teatre Principal, Alacant», «Part posterior del teatre Principal, Alacant»; Fernando, «Alicante Cocathedral 2021 - west façade» (CC BY-SA 4.0); PiotrMig, «Alacant co-cathedral» (CC BY-SA 4.0); Joanbanjo, «Vista de la cocatedral de sant Nicolau des del parc de l'Ereta, Alacant» (CC BY-SA 4.0), «Portalada de la cocatedral de sant Nicolau de Bari, Alacant» (CC BY-SA 3.0).

## Наріжні будинки Рамбли (22.12.2026)

- `rambla.js`: Marimón (way/269008163), Roma (way/266885263), Caturla (way/266885262), Grupo Vitalicio (way/265182125), La Adriática (way/266881079), колишній Banco Español de Crédito (way/33198098). Фасад кожного це одна стіна, що огинає ріг (`CornerWall`).
- Місце п'яти підтверджують заклади з карти, видимі на фото (Koala Bay, Starbucks, El Molí, Skechers, Santander). La Adriática визначена за сусідством із Vitalicio та округлим контуром.
- Висоти поверхів зняті на око. Бічні вулиці, яких не видно на фото, продовжують той самий малюнок. Вивіски на даху Marimón немає.
- У `low` на 3–13 % менше трикутників, ніж було на цих місцях, і на 1–12 викликів більше.
- Зразки: Varondán, Wikimedia Commons, CC BY-SA 4.0: «Edificio Marimón, Alicante 01, 02», «Edificio Roma, Alicante 01, 02», «Edificio Caturla, Alicante 01», «Edificio Grupo Vitalicio, Alicante 01, 02», «Edificio La Adriática, Alicante 01», «Edificio del Banco Español de Crédito, Alicante 02».

## Вісім будинків центру (22.12.2026)

- `centre.js`: Alberola (way/265997340), колишня Central de Teléfonos (way/265997346), Banco Central (way/265997616), Gobierno Militar (way/265997615), La Unión y el Fénix (way/266302624), Baena (way/266831636), Mora-Otero (way/266831642), Codesa (way/268677423).
- Місце звірене так: Alberola за Centro Médico Asisa, Fénix за кафе Miami, Mora-Otero за Azorín; Teléfonos, Banco Central, Gobierno Militar і Baena за сусідами на тих самих фото; Codesa за рогом Colón і Navas та контуром.
- Розміри зняті на око, бічні й задні стіни спрощені. Вивіска CaixaBank на Teléfonos не стоїть: у даних OSM її там немає.
- Не намальовані, бо місце не певне: Caja de Ahorros, Gabriel Miró 8, Montahud, Roig, Sevilla, La Equitativa, Torrent, Borja.
- У `low` поруч до 1,3 % більше трикутників і на 9–38 викликів більше.
- Зразки: Varondán, Wikimedia Commons, CC BY-SA 4.0: «Edificio Alberola, Alicante 01», «Edificio Central de Teléfonos, Alicante», «Edificio del Banco Central, Alicante 01», «Edificio Gobierno Militar, Alicante 01», «Edificio La Unión y el Fénix, Alicante 01, 02», «Edificio Baena, Alicante 01», «Edificio Mora-Otero, Alicante 01», «Edificio Codesa, Alicante 01».

## Місця й режими, додані 22.12 увечері
- Площа Luceros із фонтаном (`luceros.js`), вулиця з грибами (`mushrooms.js`), сходи й площа перед базилікою (`santaMaria.js`), марина (`marina.js`), дахи (`roofs.js`).
- `?time=evening|navidad|day`; новорічні прикраси в `src/city/xmas/`.
- Базиліка зсередини (`basilica.js`, вхід пішки через `src/game/indoors.js`), за фото Joanbanjo (CC BY-SA 3.0).
- Підйом до Santa Bárbara: `docs/report-castle-walk.md`.
- Вежа Gran Sol (`granSol.js`): мозаїка-сонце, балкони, літери на даху. Мозаїка на східному торці є припущенням.
- Замок San Fernando (`fort.js`): мури, круглий бастіон, щогли, парк із соснами; за фото Varondán (CC BY-SA 4.0). Висоти, щогли й дерева на око.
- Типові будинки (`types.js`): кожен будинок без фото отримує тип (старе місто, 1920-ті, 60–70-ті, новобудова) за районом, висотою й випадковим числом. Це не портрет будинку. Року побудови в OSM немає, а сервер Catastro (INSPIRE) з цього середовища з'єднання обриває; з роком вибір був би точнішим. Маркізи над балконами: зблизька об'ємні, здалеку намальовані.

## Готелі й дорожні знаки (22.12.2026)
- `towers.js`: Estudiotel (way/264348530, близько 114 м), Eurostars Lucentum (way/46166208), Meliá (way/156841485). Зразки: Zarateman, Joanbanjo і Foundling (CC BY-SA 3.0), Varondán (CC BY-SA 4.0). Деталі зняті на око.
- `signs.js` + `data/signs.json`: світлофори, пішохідні переходи, «дай дорогу», STOP і зупинки стоять там, де вони є в OSM. «В'їзд заборонено», «односторонній рух» і «житлова зона» поставлені за правилами, з напрямків вулиць на карті: справжнє місце знака може відрізнятися.
- Світлофори перемикаються (цикл 24 с) і керують машинами у вільній їзді (розділ нижче). У справжніх світлофорів фази інші.
- Оновити дані: `NODE_USE_ENV_PROXY=1 node tools/fetch-signs.mjs`, потім `node tools/build-signs.mjs`.
- Малюється квадратами по 200 м, один матеріал; далі 130 м (`low`) знаки сховані.

## Рух на вулицях, Diputación, El Corte Inglés, Hospes Amérigo (22.12.2026)
- `src/game/traffic.js` (без three.js) + `trafficView.js`: 12 машин на телефоні, 20 на комп'ютері, лише у вільній їзді. Тримаються правого боку й одностороннього руху, стоять на червоному й на STOP, гальмують перед тук-туком, пішоходом і одна перед одною. Удар відкидає тук-тук. Перевірка: `node tools/test-traffic.mjs`.
- Пішоходів-перехожих на зебрах машини поки не пропускають, у перегонах, турі й місії машин немає.
- `civic.js`: палац Diputación (relation/1209621), El Corte Inglés біля Glorieta de la Estrella (way/20929405), Hospes Amérigo (relation/1256496). Назви написані звичайним шрифтом, логотипів немає. Висоти на око; задні боки, північний фасад Amérigo і друга вежа палацу за симетрією є припущенням. Друга будівля El Corte Inglés (way/20929398) не намальована: за фото не визначено, який це бік.
- Зразки (Wikimedia Commons): Joanbanjo «Palau de la Diputació - Alacant», «Palau de la Diputació provincial d'Alacant des dels jardins»; Zarateman «Alicante - El Corte Inglés 1, 4»; Keizers «El Corte Inglés Alicante 2023-12-26» (CC BY-SA 4.0); Zarateman «Alicante - Hospes Amérigo 1, 3». Місце магазину підтверджують координати фото Keizers.

## Carrer de Jorge Juan і арена для кориди (23.12.2026)
- Ряд на Jorge Juan (`houseSpecs.js`, блок `jorge`): 11 (way/269125360), 13–19 (один контур way/269125359, чотири фасади за `parts`), 21 (way/269125358), 23 (way/269125363). Місце визначено за вивісками Lovely Lofts (13) і Obrador (15), які є в OSM, і за сусідами на фото. № 17 і задній будинок на Carrer Major вигадані за сусідами, ширини 13–19 на око.
- `arena.js`: Plaza de Toros (relation/3585366). Кільця, пісок і блок воріт за контуром OSM, висоти за фото на око; афіш немає, північний бік і службові прибудови спрощені.
- Нове в `houses.js`: `parts`, `bows` (засклені еркери), `foot`, `blind`, вікна на першому поверсі.
- Зразки (Wikimedia Commons, CC BY-SA 4.0, якщо не вказано інше): Varondán «Edificio calle Jorge Juan, 13 / 15 / 19 / 21 / 23», «Plaza de toros de Alicante 2026 (01), (03)», «Andanada de la plaza de toros de Alicante 01»; PiotrMig «Plaza de toros de Alicante», «Plaza de toros de Alicante (2)»; Zarateman «Alicante - Plaza de Toros 1, 2» (CC0).
- Заставка завантаження (`assets/title-bg.jpg`): кадр із самої гри, Casa Carbonell увечері (`?look=real&time=navidad`).

## Canalejas, пам'ятники, майданчики (23.12.2026)
- `canalejas.js`: парк за контуром OSM (піщана земля, газони, живоплоти, цегляні клумби, лавки, ліхтарі, кіоск way/825140859, карусель way/1483722941). `ficus.js`: 26 охоронних фікусів із місцем, висотою й кроною з OSM.
- `monuments.js` + `figures.js`: 22 пам'ятники й скульптури на місцях з OSM. Висоти й дрібні фігури на око, портретної схожості немає. Без фото, лише за назвою: Emilio Varela, Jorge Juan, Dickson, Rubén Darío. «San Juan Bautista» Далі не поставлено: за картою він усередині ратуші.
- Бики на Plaza de España зсунуті на 10 м від точки OSM: дорога в грі ширша й інакше огинає площу.
- `play.js`: 21 майданчик на місцях з OSM; гірки, гойдалки й паркан типові.
- Ялинка-атракціон (лише `time=navidad`): преса пише про ялинку 13 м з кабінками-кулями в Parque de Canalejas. Точне місце, кольори й кількість кабінок є здогадом.
- Дані: `NODE_USE_ENV_PROXY=1 node tools/fetch-art.mjs` -> `data/raw/art.osm.json`.
- Зразки (Wikimedia Commons): Zarateman (суспільне надбання), Joanbanjo, Varondán, Kolforn, Foundling, Benoît Prieur, Jumk18, Carlos Quesada, Manuel Ramallo (ліцензії на сторінках файлів).

## Доріжки парків, церкви центру, MACA (23.12.2026)
- `paths.js` + `data/paths.json` (`tools/build-paths.mjs`, з OSM): 199 доріжок і 28 сходів, 130 лавок, 20 спортмайданчиків, зокрема на San Fernando. Ширина, поруччя, ліхтарі, світла трава й розмітка типові. Стежки замку Santa Bárbara лишилися в `castlePath.js`.
- `churches.js`: Nuestra Señora de Gracia (way/22736202), ермітаж San Roque (way/269541557), монастир Capuchinas (way/33197893), музей MACA (way/22588102). Висоти за фото на око.
- San Roque в OSM не підписана: контур знайдено за координатами фото й формою ділянки. Її північний бік і задні боки всіх чотирьох є припущенням. У Capuchinas фото показує один ріг; решту стін і місце дверей повторено за ним. У MACA справжні лише фасад на площу й західний бік.
- Без відкритих фото зовні: Monjas de la Sangre (relation/3607914), ермітаж Santa Cruz (way/86300369). Стоять у типовому вигляді.
- Новий матеріал `tile`: фото черепиці для дахів і куполів у `Kit`.
- Зразки (Wikimedia Commons): Zarateman «Alicante - Iglesia de Nuestra Señora de Gracia 01–08» (суспільне надбання); Varondán «Iglesia de Nuestra Señora de Gracia, Alicante 01–05» (CC BY-SA 4.0); Joanbanjo «Església de la Mare de Déu de Gràcia d'Alacant, exterior», «Campanar de l'ermita de sant Roc, Alacant», «Vista de l'ermita de sant Roc des del parc de l'Ereta», «Convent de les Caputxines d'Alacant», «Alacant, MACA» (CC BY-SA 3.0); Diego Delso «Ermita de San Roque, Alicante, España, 2014-07-04, DD 91» (CC BY-SA); Lumadel17 «Fachada ermita san roque» (суспільне надбання); Tijs Huisman «Ermita de San Roque (Alicante)» (CC BY-SA 4.0).

## Calle San Fernando, Real Casino, Gabriel Miró 8 (23.12.2026)
- `fernando.js`: Casa Bardín (way/268678964), Edificio Bardín (way/268997028), Caja de Ahorros (way/313649850), Real Casino (way/266302588), його білий сусід (way/266302585), plaza Gabriel Miró 8 (way/268678857). Висоти за фото на око.
- Адреси взято з міського каталогу охорони (Catálogo de Protecciones, memoria), контури звірено за сусідами на фото.
- Припущення: нижній поверх Casa Bardín (на фото видно лише його верх і ріг), задні й бічні боки, корпус консерваторії за Caja de Ahorros, фасади Casino й сусіда на San Fernando.
- Морозиво Gioelia за фото стоїть у білому будинку, а не в сусідньому: виправлено в `tools/build-shops.mjs` (`SEEN`).
- На телефоні детальні моделі тепер видно до 95 м (було 130), далі полегшені.
- Зразки (Wikimedia Commons): Joanbanjo «Façana de la casa Bardín, Alacant», «Edifici Bardin d'Alacant», «Edifici Bardin, Alacant» (CC BY-SA 3.0); Varondán «Edificio Caja de Ahorros de Alicante -1», «-2», «Real Casino de Alicante 01», «02», «Edificio Plaza Gabriel Miró, 8. Alicante 01» (CC BY-SA 4.0).

## Montahud, Borja, Roig, Sevilla, Torrent, Rafael Altamira 11 (23.12.2026)
- `corners.js`: Edificio Montahud (way/265486438, Castaños 36), Edificio Borja (way/264343000, plaza de España 5), Edificio Roig (way/266881082, ріг Girona і Bailén), Edificio Sevilla (relation/3609281, avenida de la Estación 2), Casa Torrent (way/269005862, plaza Doctor Balmis 4), Rafael Altamira 11 (way/268430897) і 13 (way/268430896). Висоти за фото на око.
- Адреси з міського каталогу охорони; контури звірено за сусідами й вивісками на фото. Вулиця Teniente Coronel Chápuli тепер Girona, тому Roig стоїть поруч із La Adriática.
- Припущення: Rafael Altamira 13 (на фото лише край, решта за описом каталогу), задні й бічні боки, бік Casa Torrent на вулицю, праве крило Borja за деревами, нижні поверхи за вивісками.
- Навантаження на телефонному режимі в шести точках: трикутників +0…+2 %, викликів малювання +7…+26.
- Зразки (Wikimedia Commons): Varondán «Edificio Montahud, Alicante 01», «02», «Edificio Borja, Alicante», «Edificio Roig, Alicante 01»–«04», «Edificio Sevilla, Alicante 01», «02», «Edificio Torrent, Alicante 01»–«03», «Edificio Rafael Altamira 11, Alicante» (CC BY-SA 4.0); Gonzalogramàtica «Alacant, Casa Torrent» (суспільне надбання).

## Calvo Sotelo, другий El Corte Inglés, Alfonso el Sabio 1, Representantes (23.12.2026)
- `avenue.js`: plaza Calvo Sotelo 11 (way/268628138), 12 (way/268628134), 13 (way/268628136) і сусід на розі (way/268628133); El Corte Inglés de Soto, колишні Galerías Preciados (way/20929398); Alfonso el Sabio 1 (way/264931106); Edificio de los Representantes (way/265832868, у даних OSM лише 18 м, насправді 23 житлові поверхи над двома нижніми).
- Припущення: way/268628133 видно на фото лише краєм; тил усіх будинків, нижній поверх Calvo Sotelo 12 і 13, глибина вежі Representantes, висоти на око. Напис на універмазі простим шрифтом, не логотип.
- Навантаження на телефонному режимі в шести точках: трикутників +1…+4 %, викликів малювання +7…+44.
- Зразки: Varondán, Wikimedia Commons, CC BY-SA 4.0: «Edificio Plaza de Calvo Sotelo 11, Alicante 01», «Edificio plaza Calvo Sotelo 12, Alicante», «El Corte Inglés de Soto (antiguo Galerías Preciados), Alicante 01»–«03», «Edificio Alfonso el Sabio 1, Alicante 01», «02», «Edificio de los Representantes, Alicante 01», «02».

## Ще п'ять церков (23.12.2026)
- `chapels.js`: Maria Auxiliadora (way/22780277), La Misericordia (way/1267691583, фасад зі сходу), San Antonio de Padua (way/80695443), каплиця Santa Cruz (way/86300369) із низьким будинком поруч (way/269365848), монастир Monjas de la Sangre (relation/3607914).
- Припущення: висоти на око; у Maria Auxiliadora і San Antonio задні частини, місце купола San Antonio; у Misericordia боки й дах; у монастирі на розі San Agustín бік із вікнами, місце купола й дахи навколо двору (за одним фото згори), північний і східний боки.
- Зразки (Wikimedia Commons): Varondán «Iglesia de María Auxiliadora, Alicante», «Ermita de Santa Cruz, Alicante 01», «03» (CC BY-SA 4.0); Zarateman «Alicante - Iglesia de María Auxliadora y Casa Salesiana 1», «3», «Alicante - Convent de Canongesses de Sant Agustí (Monges de la Sang) 1–3»; Joanbanjo «Església de Maria Auxiliadora, Alacant», «Església de la mare de Déu de la Misericòrdia d'Alacant», «Campanar de l'església de la mare de Déu de la Misericòrdia d'Alacant», «Ermita de la santa Creu d'Alacant», «Convent de les agustines o de les monges de la Sang, Alacant», «Portada secundària…», «Vista del convent… des del parc de l'Ereta», «Exterior del convent de les Agustines d'Alacant», «Portada del convent de les agustines d'Alacant»; Carlos Quesada Granja «Parroquia de San Antonio de Padua»; Millars «Ermita de la Santa Creu d'Alacant 01» (CC BY-SA 3.0 або 4.0, роботи Zarateman у суспільному надбанні).
- Навантаження на телефонному режимі в семи точках: трикутників 0…+3 %, викликів малювання +10…+28.

## Сім будинків старого міста й Рамбли (23.12.2026)
- `oldtown.js`: Casa del Ascensor (way/266881086), Casa Campos Carrera (way/265435789), San Fernando 18 (way/269008949), Rafael Altamira 9 (way/268430903), plaza de la Santísima Faz 1 (way/268452771), San Nicolás 2–4 (way/268452761), Edificio Galiana (way/269122036).
- Припущення: висоти на око; тильні стіни прості; у Campos Carrera бічні фасади, у San Nicolás увесь ритм вікон (фото знято вздовж вулиці), у Rafael Altamira 9 другий поверх балконів і карниз (фото старе, без верху), у Galiana перший поверх.
- Зразки (Wikimedia Commons): Zarateman «Alicante - Rambla de Méndez Núñez, Casa del Ascensor 1–3», «Alicante - Plaza de Santa María 5», «8»; Joanbanjo «Alacant, casa Campos Carrera», «Edifici al carrer Rafael Altamira, 9, Alacant», «Edifici a la plaça de la Santísima Faç, 1, Alacant», «Edifici al carrer Sant Nicolau, 2-4, Alacant», «Edifici Galiana, Alacant», фото San Fernando 18 (CC BY-SA 3.0 або 4.0).
- Навантаження на телефонному режимі в дев'яти точках: трикутників 0…+3 %, викликів малювання +27…+41.

## Перезапуски й пам'ять (23.12.2026)
- Нова версія приватної копії перезавантажує сторінку в усіх, хто її відкрив (правило сервера сторінок). Оновлювати рідко, одним пакетом.
- `src/game/resume.js`: вільна їзда записується на пристрій щодві секунди; після перезапуску головне меню пів години пропонує «Продовжити з того самого місця». Втрачений WebGL-контекст перезавантажує гру з тією самою кнопкою. Тест `node tools/test-resume.mjs`.
- `src/city/real/slim.js`: нормалі та кольори нерухомих сіток стиснуто (Int8, half float), копію вершин у пам'яті сторінки прибрано після передачі на відеокарту, великі canvas спорожнено. У телефонному режимі без екрана: пам'ять сторінки 428 → 329 МБ, буфери відеокарти 180 → 160 МБ, ще 66 МБ canvas; текстури 283 МБ без змін. Повторно передати ці сітки на відеокарту не можна. Те, чим ходить водій (`PAVED`, `ROOFED`, `walkable`), лишається в пам'яті.
- Під час їзди пам'ять не росте (25 точок).

## Ще чотири будинки: Banco de Vizcaya, Torregrosa 10, Anta-Barrio, Torre Alicante (23.12.2026)
- `gates.js`: Banco de Vizcaya на розі Рамбли й San Fernando (way/83999008; місце визначено за сусідами Fénix і Marimón на фото), López Torregrosa 10 на розі Pintor Sorolla (way/265998243), Edificio Reyes de Anta-Barrio (way/270281451), Torre Alicante (way/270523701).
- Припущення: висоти на око (у OSM для Torre Alicante 47 м, на фото близько 24 поверхів); обрис самої вежі всередині контуру будинку, її низ, нижче крило не відтворено; тильні стіни прості.
- Зразки (Wikimedia Commons, CC BY-SA 4.0 або 3.0): Varondán «Edificio del Banco de Vizcaya, Alicante», «… 02», «Edificio calle López Torregrosa 10, Alicante 01», «02», «Edificio Reyes de Anta-Barrio 01», «02», «Glorieta de la Estrella y edificio Reyes de Anta-Barrio, Alicante 01»; Zarateman «Alicante - Edificio Torre Alicante 1», «3», «4»; Joanbanjo «Edifici Alacant, Alacant».

## Ще сім будинків: Casa de Socorro, Gomis-Iborra, Arquitectos, Farmacéuticos, Sede Universitaria, Militares, Casa Rojas (23.12.2026)
- `squares.js`: Casa de Socorro, Constitución 1 (way/265486433), Casa Gomis-Iborra, Alfonso el Sabio 9 (way/265997337 і way/265997350, на карті два контури), Colegio de Arquitectos, Gabriel Miró 2 (way/46431597), Colegio de Farmacéuticos, ріг Jorge Juan і Bendicho (way/269121313, за табличкою вулиці на фото), Sede Universitaria (way/20929388), квартал Militares, Teatro 40 (relation/3585062), Conde de Casa Rojas, ріг Girona і Bailén (way/265182119, за магазином Natural India).
- Умовне: задні й бічні стіни; у Militares з фото лише ріг Álvarez Sereix і Pascual Pérez та вулиця Álvarez Sereix, решта сторін повторює той самий малюнок. Висоту Casa Rojas узято з поверхів на фото (у карті 4 поверхи).
- Навантаження в легкому режимі: +1…+4 % трикутників, біля Militares +6 %, викликів +8…+27.
- Зразки (Wikimedia Commons, CC BY-SA 4.0), Varondán: «Casa de Socorro, Alicante 03–05», «Casa Gomis-Iborra 01–04», «Colegio Territorial de Arquitectos de Alicante 01–03», «Colegio Oficial Farmacéuticos Alicante -1», «Sede Universitaria Ciudad de Alicante 01, 02», «Manzana de los Militares, Alicante 01, 02», «Edificio Conde de Casa Rojas, Alicante».

## Ще шість будинків: Casa de las Brujas, Carlton, Les Monges, Lamaignere, San Fernando 15, Miguel Soler 12 (23.12.2026)
- `brujas.js`: Casa de las Brujas (way/22780079), колишній Hotel Carlton на розі Рамбли й Explanada (way/53270808), Hostal Les Monges Palace (way/269125014), Casa Lamaignere (relation/21057400, раніше спрощена в `houseSpecs.js`), San Fernando 15 (relation/21063191), Miguel Soler 12 (way/265435393).
- Умовне: перший поверх Lamaignere, San Fernando 15 і башт Casa de las Brujas (на фото закрито), тильні стіни.
- Навантаження в легкому режимі: −10…+3 % трикутників, викликів +1…+24.
- Зразки (Wikimedia Commons, CC BY-SA або суспільне надбання): Joanbanjo «Alacant, casa de les Bruixes», «Casa de les Bruixes - Alacant», «Casa Lamaignere, Alacant», «Edifici al carrer sant Ferran, 15, Alacant», «Edifici al carrer Miguel Soler, 12, Alacant»; Etnacila «Alicante042010CasaGadea»; Varondán «Antiguo Hotel Carlton, Alicante 01, 02»; Zarateman «Alicante - Hostal Les Monges Palace 2».

## Plaza de los Luceros, Alfonso el Sabio, верх Рамбли, три готелі: 29 будинків (23.12.2026)
- `estels.js`: 18 будинків навколо Plaza de los Luceros. `savi.js`: way/267065956 (круглий ріг), way/267065955 (синє скло), way/267065957, relation/3644736, El Corte Inglés way/46192045, way/266301926, верх Рамбли way/269331782 і way/269331778, DormirDCine way/269121310, B&B Hotel way/270281066, Reina Victoria way/265183549.
- Місця визначено за сусідами, висотами й закладами на фото. Найменш певні: way/266301926, way/269331782, way/269331778. Висоти B&B і Reina Victoria в OSM занижені (14 м), у грі за поверхами на фото; `roofline` передає справжній дах і ходьбі з ранцем.
- Умовне: перші поверхи, закриті деревами, бічні й тильні стіни.
- `houseBatch.js`: усі намальовані будинки (`landmarks.js`, `houses.js`) малюються гуртом, один виклик на матеріал (`BatchedMesh`). Легкий режим, ті самі 21 точка: трикутників +1…+8 %, викликів проти 0.51.0 від −83 до +24, у більшості точок менше. Без `WEBGL_multi_draw` працює старий спосіб.
- Зразки (Wikimedia Commons): Zarateman «Alicante - Plaza de los Luceros …», «Alicante - Avenida de Alfonfo X El Sabio 1–4» (суспільне надбання); Varondán «B&B Hotel Alicante Centro», «Apartotel Reina Victoria El Mercado», «Hotel DormirdCine Alicante» (CC BY-SA 4.0); PiotrMig «Alicante, C. Díaz Moreu, 4» (CC BY-SA 4.0).

## La Concha і зайві поверхи (23.12.2026)
- Власник помітив на Еспланаді будинок, якого в житті немає. Це була сцена La Concha (way/515871894): у карті немає її висоти, а `tools/build-city.mjs` дає таким контурам випадкові 10–19 м, тож виходив будинок на чотири поверхи з балконами.
- Тепер там справжня сцена, `src/city/real/concha.js`: вохриста мушля на трьох балках без колон, близько 8 м заввишки й 8 м вильоту (Docomomo Ibérico; Miguel López González, 1954), спиною до моря, відкрита до алеї. Глибина вигину й решітки в цоколі зняті на око за фото й відео концертів.
- Та сама помилка була ще в 17 місцях. Висоти вписано в `data/facades.json` (поле `note` каже, звідки число): каса Kontiki, кіоски, кав'ярні Noray і Samoa, бар у парку Canalejas, павільйони на Postiguet, El Refugio в один поверх; Tourist Info в порту у два (так і в проєкті, alicanteplaza.es). Павільйони на молі Levante (два поверхи) і дві дрібні будки поставлено на око: перевірити на місці.
- Без висоти в карті лишається ще близько 95 будинків, здебільшого звичайні квартали; список дає рядок `src: 'default'` у `heightOf`.
- Дві пальми біля сцени відсунуто до 9 м, щоб крони не росли крізь мушлю. Люди, що чекають на тур (`fares.js`), більше не стають усередині будівлі: якщо біля дороги стіна, вони стоять за кілька кроків уздовж вулиці.

## Вуличні знімки в 3D
Google Street View не можна: правила забороняють завантажувати знімки, склеювати їх і діставати з них дані.
Можливі джерела: власна зйомка з тук-тука, Wikimedia, Mapillary (CC BY-SA, для програм потрібен ключ доступу).

## Перша лінія Explanada (`firstline.js`) і нові пам'ятники (`statues.js`) (23.12.2026)
- 19 будинків від way/268713517 до way/1534643762 на око за фото вулиці: Đuro Jiří, 29.01.2026, Panoramax, CC BY-SA 4.0. Знято вздовж бульвару, тому бічні й задні стіни та частина низів умовні. San Fernando 15 тепер має такий самий фасад і з боку Explanada.
- 14 пам'ятників за фото з Wikimedia Commons (Varondán, Joanbanjo, Zarateman; моделі зроблено на око, фото не використано). Місця з OSM: Quijano, Héroes de la Independencia, лучник, гармата, Como una estrella (Sempere). Місця за фото з точністю до кількох метрів: жаба, Chapí, Arniches, Balmis, Barrejón, Gracias Alicante, списник, плита 25 de Mayo. Лицарі пересунуті на рівну терасу замку.
- Місце невідоме, тож не поставлено: Natividad, Bocas que vuelan, колесо Rotary, EO, ротор тунелепрохідника, Tuno. Без фото: Velero (The Ocean Race), Caídos del Ejército del Aire.
- «Despertar» (Margot González) додано в 0.65.2 за фото Halina Frederiksen, 29.10.2013, Wikimedia Commons, CC BY 3.0 («Alicante - panoramio (68)», на табличці читається назва). Місце: OSM node/10795400524. Висота на око: статуя 2,4 м, постамент 0,75 м.
- Навантаження в режимі телефона проти 0.53.0, 14 місць: трикутники 0…+6 %, виклики -1…+20.

## Набережна Postiguet: бібліотека, вежі, скеля (`postiguet.js`, `cliff.js`) (23.12.2026)
- 23 будинки від way/269160706 до way/732906981 на око за фото вулиці: Đuro Jiří, 29.01.2026, Panoramax, CC BY-SA 4.0. Знято вздовж берега, тому тильні й бічні стіни та перші поверхи веж умовні.
- `cliff.js`: стіна на скелі, темний офісний корпус, довга будівля з помаранчевими смугами під верхньою вулицею, пішохідний міст із ліфтом, білі труби й бар'єри вздовж дороги. Висоти на око. Піднятися мостом поки не можна.
- Сітка висот усереднює скелю, тому дорога під нею горбилася: `levelCliff` вирівнює її, а верхня вулиця тримає старі висоти. Полотно `terrace` малюється першим, щоб нижня дорога не просвічувала крізь верхню.
- Навантаження в режимі телефона проти 0.55.1, 6 місць: трикутники +6…+15 %, виклики до +25.

## Будинки біля парку Canalejas (`cajal.js`), велодоріжка (`canalejas.js`) (23.12.2026)
- 8 будинків на Doctor Ramón y Cajal на око за фото: Đuro Jiří, 29.01.2026, Panoramax, CC BY-SA 4.0; Joanbanjo «Casa Alberola, Alacant», «Alacant, casa Alberola», «Cúpula de la casa Alberola, Alacant», «Part inferior de la casa Alberola, Alacant» (Wikimedia Commons, CC BY-SA).
- Casa Alberola (way/269003089): кругла вежа, кільцеві балкони, ліхтар з арками, мідний купол. Висоти поверхів виміряно на око від сусіднього будинку. Сусідні: way/269003096, relation/3604218, way/269003095, way/270523705, way/270619817, way/270619815, way/270619819.
- Низ більшості будинків на фото закривають дерева, тому він умовний; тильні й глухі стіни прості. Білий будинок має 7 поверхів балконів за висотою з OSM.
- Велодоріжка між живоплотом і газоном, рудий сталевий бортик, смугасті переходи: за фото, ширина на око. На тротуарі навпроти тепер листяні дерева замість пальм.
- Навантаження в режимі телефона проти 0.56.0, 4 місця: трикутники +4…+12 %, виклики до +15.

## Набережна біля Meliá (`waterfront.js`) (23.12.2026)
- Сцену La Concha робить `concha.js` (окремий розділ). Решта за фото вулиці: Đuro Jiří, 29.01.2026, Panoramax, CC BY-SA 4.0.
- Tourist Info (way/1025678113), стара митниця Aduana (way/156841467), Samoa (way/119312919), Mediterraneum (way/1107971350), Miramar (way/1107971351). Висоти з OSM для них були хибні (до 16 м), тепер на око за фото.
- Умовне: південне крило митниці, тильні стіни, план вітрил і столиків, низка сталевих щогл (місце на око).
- Скульптура біля Tourist Info лишилася «El adivinador»; на фото січня 2026 там двоголова бронзова фігура, її ще не зроблено.
- Навантаження в режимі телефона проти 0.57.0, 4 місця: трикутники −3…+9 %, виклики −3…+5.
- Після злиття з 0.39.2 три балки на спині мушлі La Concha тимчасово вимкнено: крізь тонку плиту вони світилися білими цятками (`beams` у `concha.js`).

## Barrio de Santa Cruz: білі й сині будиночки під замком (`santaCruz.js`) (23.12.2026)
- 118 будинків. Лише 9 (`KNOWN`) зіставлено з конкретними будинками на фото, на око. Решта має справжні контур, висоту й місце з OSM, а кольори, вікна, балкони, квіти й тераси складено в стилі кварталу. На карті прогресу вони «частково».
- Фото, Wikimedia Commons, CC BY-SA 4.0 (Joanbanjo частково також 3.0), використано лише як зразок: Joanbanjo «Barri de la santa Creu des del parc de l'Ereta, Alacant», «Vista del barri de la santa Creu des del parc de l'Ereta, Alacant», «Vista d'Alacant i el barri de la santa Creu des del parc de l'Ereta», «Placeta mirador del barri de Santa Creu, Alacant», «Barri de la santa Creu, Alacant», «Carrer del barri de la santa Creu d'Alacant»; Falk2 «J29 459 Alicante, barrio de Santa Cruz», «J29 472 Alicante, Plaza Santa Cruz»; Varondán «Calle San Roque, Alicante», «Alicante desde la calle San Antonio».
- Вулички: підпірні стінки з поруччям, сходи, ліхтарі, горщики, червоні столики на терасі Carrer de Sant Antoni. Місця горщиків, ліхтарів і столиків умовні, назв барів немає.
- Рельєф у кварталі дрібніший (`terrain.fine`), бо груба сітка ховала вулички. Низькі стіни OSM, що перетинали вулички, обрізано; міський мур лишився.
- Навантаження в режимі телефона проти 0.58.1, 4 місця, без тіней: трикутники +2…+10 %, виклики +9…+26 у повторному замірі одного місця; тіні перемальовуються лише під час руху.

## Верх Рамбли: 22 будинки за відкритою зйомкою з авто (`upper.js`) (23.12.2026)
- Зразок: кадри «Mapillary (eHniCjgxE7K1qAMT8LNDaG) (robertogeb) 2024-03-25 …», автор robertogeb, CC BY-SA 4.0, копії на Wikimedia Commons. Кадр кожні 2 секунди: Explanada, Postiguet, Gravina, ратуша, Altamira, уся Rambla. Дивилися лише очима, у гру кадри не потрапили.
- Banco de España way/33197578, вежа з бірюзовими балконами й рельєфом way/53273841, BBVA way/33197572, скляна призма way/267936223, темний ріг way/53276521, цегляний way/265998453, ріг Ocaso way/265998433, жовті краї way/265391551 та сусіди (список у `PLAN`).
- Умовне: висоти поверхів на око, низ за деревами, тильні стіни, обриси двох фігур рельєфу. Висота Banco de España в OSM (12,7 м) хибна, взято близько 16 м.
- Навантаження в режимі телефона проти 0.58.1, 8 місць: трикутники −6…+14 %, виклики −1…+33.

## Rafael Altamira, Sant Elm, Gravina й низ Рамбли (`altamira.js`) (23.12.2026)

- 25 контурів за тією самою зйомкою з авто, що й `upper.js`: Wikimedia Commons, «Mapillary … (robertogeb) 2024-03-25», CC BY-SA 4.0, кадри 085840–090044 і 090116–090122. Кадри лише зразок, у грі їх немає.
- Rafael Altamira, Sant Elm і Gravina: 19 контурів, від старого будинку міськради біля порту до рогу D'Tablas зі скляною мансардою. Дерев на цих вулицях і на Jorge Juan на кадрах немає, тож прибрано (`wideProps.js`).
- Низ Рамбли: way/265182116 (банк), 265182124 (вузький, скляні еркери), 265182122 (білий, ковані балкони), 265182121 (кремова вежа з балясинами), 265273159 і 265273168 (один новий кремовий будинок на двох контурах; висота в OSM 14 і 17 м, на кадрах сім поверхів). Їх частково закривають дерева, тому кількість осей і поверхів приблизна.
- Скляна прибудова ратуші (`landmarks.js`) перероблена за кадром 085914: травертинова основа з двома широкими отворами, світле скло між вертикальними ребрами. Прибудова на Gravina й Sant Elm має вітрини замість аркад (`houseSpecs.js`).
- Припущення: задні стіни, перші поверхи за припаркованими авто, частина назв на вивісках із карти за липень.
- Навантаження (q=low, 12 місць, до й після): трикутники від −23 до +38 %, найбільше зростання біля рогу Altamira й Rambla; на телефоні не міряно.

## Окремі будинки центру (`strays.js`, `girona.js`, `jorgeJuan.js`) (23.12.2026)

- `strays.js`, 5 контурів за зйомкою з авто robertogeb: ріг Rambla і Carrer Major way/266884878, лососевий way/266885261, помаранчевий way/269125366 навпроти ратуші, way/269122035 і way/269122033 біля Postiguet.
- `girona.js`, 12 контурів за фото Emijrp «Alicante en julio de 2022» 41, 42, 43, 151, 152 (Wikimedia Commons, CC BY-SA 4.0): Carrer de Girona від Portal d'Elx (way/266881083, 266881081, 266881084, 266881085, 266885398, 266885399, 266886619, 266886623, 265189859) і початок Carrer de Sant Francesc (way/268944070, 268985253, 268630992).
- `jorgeJuan.js`, 7 контурів за фото тієї самої серії 45, 47, 50, 52, 75, 76: Jorge Juan (way/265207922, 265207920), Sant Nicolau (way/268434608, 268434618), Carrer Major (way/268452767), біля собору (way/265273175, 266884876; в останньому контурі три фасади).
- Координати цих фото однакові для цілих груп, тому будинки знайдено за напрямком вулиць, формою кутів і вивісками (Santagloria, Gabino, Sale & Pepe). Найменш певні way/268434618, way/268630992 і way/266881085.
- Припущення: задні стіни, перші поверхи в тіні, кількість осей на боках, яких не видно.

## Avinguda Doctor Gadea й Carrer de Sant Josep (`gadea.js`, `houseSpecs.js`) (23.12.2026)

- `gadea.js`, 7 контурів за фото «Alicante - panoramio» 54, 55, 57 (Wikimedia Commons, автор chisloup, CC BY 3.0): way/270284427, 270284431, 270284424, 270284425, 269007673, 270416956 і relation/3618171, від plaza Calvo Sotelo до Maisonnave.
- `houseSpecs.js`, блок `josep`, 4 будинки північного боку Carrer de Sant Josep за фото 10 і 44 тієї самої серії: way/265435782, 265435790, 265435788, 265435781. На фото видно фасади лише вздовж вулиці: кольори й ряди балконів справжні, кількість осей і межі кольорів між контурами приблизні.
- Посередині Doctor Gadea і Federico Soto стоять пальми, на тротуарах інші дерева (`wideProps.js`, `avenue`), як на тих самих фото.
- Припущення: задні стіни, перші поверхи за деревами.
- Навантаження (q=low, 7 місць, проти 0.63.0): трикутники від −2 до +5 %, виклики +7…+25; на телефоні не міряно.

## Будинки за міським каталогом охорони (`cardSpecs.js`) (23.12.2026)

- 134 контури за картками «Catálogo de protecciones» (Ayuntamiento de Alicante, версія 2017 року, файли `fichas-c…-patrimonio-cultural…pdf`). У картці є адреса, план і зазвичай два фото фасаду. Фото лише зразок: ні в грі, ні в репозиторії їх немає, тексти карток не копіювалися.
- Коди карток: C51, C52, C54, C122, C123, C124, C126, C184, C185, C186, C187, C193, C197, C274, C276, C277, C279, C280, C281, C282, C283, C286, C322, C337, C338, C345, C346, C349, C350, C357, C365, C367, C369, C373, C375, C380, C382, C384, C385, C386, C387, C388, C389, C390, C391, C392, C393, C394, C395, C396, C400, C401, C402, C403, C404, C405, C406, C409, C410, C415, C420, C421, C428, C429, C430, C431, C432, C433, C434, C435, C436, C437, C438, C439, C441, C443, C444, C449, C452, C453, C454, C457, C463, C464, C470, C476, C477, C478, C479, C480, C482, C484, C485, C486, C487, C489, C490, C495, C496, C498, C499, C500, C501, C502, C503, C504, C505, C506, C507, C508, C509, C510, C511, C512, C513, C515, C517, C524, C525, C530, C532, C535, C536, C537, C538, C539, C540, C541, C542, C543, C544, C546, C547, C548.
- Контур знайдено за адресою й планом картки. Фото 2017 року або старші, тому колір міг змінитися.
- Припущення: висота за кількістю поверхів на фото, дворові стіни прості, розкладка дверей і вітрин на першому поверсі, кутова башта C452 не намальована.
- Навантаження (q=low, 8 місць, проти 0.64.0): трикутники від +6 до +22 % (найбільше Labradores), виклики +10…+26; на телефоні не міряно.

## 0.66.0: Barrio de Santa Cruz, redrawn after photos

- Photos by Varondán on Wikimedia Commons (CC BY-SA 4.0), used only to look at: Calle San Antonio 01 to 09, Calle San Rafael and 02, Calle San Juan and 02, Calle Toledo 1 and 2, Calle San Roque, Fuente de la calle Toledo.
- About 18 of the 118 houses are matched with a photo (`KNOWN` in `src/city/real/santaCruz.js`). The colours, pots and awnings of the other houses follow the same set but are chosen by the game.
- New drawn sheet `santaCruzArt.js`: flowers, Talavera pots, patterned tiles, straw blinds, striped awnings, bellied grilles. Nothing in it is copied from a photo.
- The square on Carrer de Sant Antoni is a level terrace (walkable) with trees, benches, a lamp post and a parapet with pots. Its height and outline are estimates.
- The lanes are paved from wall to wall. The drawn slope next to them is pressed down (`sinkGround`), because it stood up to 0.6 m above the height used for walking.
- Not found on the map: the fountain of Calle Toledo. Names of bars and a guesthouse seen in the photos are left out.
- Load (q=low, six places in the quarter): 0 to 4 % more triangles than 0.65.1.

## 0.69.0: MARQ, railway station, bullring

- **MARQ** (`marq.js`, way/22749867): towers, colonnade, round bays, terraces, tile picture (drawn anew), yellow street wall with fence (`streetWall`), three fig trees placed by eye. Photos by Concepcion AMAT ORTA (Wikimedia Commons, CC BY 3.0), used as reference only. By eye: all heights, the far end behind the wards, the north-western street wall is missing.
- **Station** (`station.js`, way/20987191): granite wings, mirror boxes, clock, steps, six palms. Photos by Zarateman (CC0) and FDV (CC BY-SA 4.0). By eye: heights, sides, the roof of the long hall. The operator's logo is left out.
- **Bullring** (`arena.js`): posters without a real event, cloth on the gallery rail, lower entrances in the stand, paler roof. Photos by Zarateman (CC0) and Varondán (CC BY-SA 4.0).
- Load at q=low, navidad, against 0.65.1: MARQ square 207k to 319k triangles, station 201k to 217k, bullring 548k to 572k; draw calls +25, +15, +5. Not measured on a phone.

## 0.67.0–0.68.0: statues, the pyramid, ADDA, the garden of the Diputación (23.12.2026)
- Statues (`figures.js`, `monuments.js`, `statues.js`): faces, coats, El Adivinador with his signs, the ceramic walls of the monument to the Constitution, the bed of the Pieds-noirs. Seen by eye on photos from Wikimedia Commons: Carlos Quesada (El adivinador), Varondán (Constitución, Pieds-noirs, Miró, Varela), Foundling (Maisonnave), CC BY-SA 4.0. The faces are simple, not portraits.
- Edificio Montreal, "La Pirámide" (`pyramid.js`, way/266286896): it stands outside the play area and is seen from afar. Storeys, lift towers and shop wings come from the building parts of OpenStreetMap, windows and colours from photos by Zarateman (CC0) and Choinowski (CC BY-SA 4.0). The garden is a guess. Its long faces never meet the sun of the game, so they are lifted in colour.
- ADDA (`adda.js`, way/138298706): two photos, by Jesús Alenda (CC BY 2.0) and Victoriano Javier Tornel (CC BY-SA 2.0). The south and east sides are not on them and repeat the bands of the north corner; heights are measured by eye. The square keeps the palms of the map, the photo shows small trees.
- Palace of the Diputación: stone fence with railings and gate, four figs, four date palms after a photo by Joaquin Hidrobo (Commons, Palaciodeladiputaciondealicante.jpg). Places along the fence are estimates; the tuk-tuk stops at the fence.
- Load (q=low, navidad, six places): 1 to 7 % more triangles and 4 to 17 more draw calls than 0.65.1.

## 0.70.0: what the phone draws, against the public 0.39.1 (23.12.2026)

Measured at 75 places of the streets (one every ~450 m of road, both ways), phone mode, an ordinary frame without the shadow map:

| | triangles, thousand: median | mean | 90 % | most | draw calls: median | most |
|---|---|---|---|---|---|---|
| public 0.39.1 | 318 | 362 | 596 | 674 | 168 | 328 |
| 0.70.0 before the change | 351 | 453 | 808 | 923 | 194 | 313 |
| 0.70.0 | 334 | 399 | 658 | 731 | 194 | 313 |
| 0.73.1, with the city beyond the edge | 380 | 430 | 676 | 759 | 211 | 317 |
| 0.76.1, with its real hills | 378 | 430 | 677 | 759 | 225 | 320 |
| 0.86.0, wider map, statues along the tours | 396 | 439 | 679 | 756 | 218 | 305 |
| 0.86.1, coarser statues at q=low | 395 | 430 | 663 | 731 | 216 | 305 |
| 0.103.0, the mole round the Meliá | 428 | 450 | 682 | 756 | 219 | 310 |
| 0.103.1, the letters "tuk" in yellow (colours only) | 428 | 450 | 682 | 756 | 219 | 310 |

The extra came from one place: from the outskirts the far copies of all 416 redrawn houses are in the picture, 200k triangles, most of them behind other houses. Now `houseBatch.js`
sorts the triangles of a far copy by size, and the farther the house, the earlier its draw stops (from 200 m without parts shorter than 0.75 m, from 400 m 1.5 m, from 800 m 3 m;
twice as far on a computer). At street level the pictures before and after differ in 0 to 2 pixels, from the castle and from the air in at most 0.06 % of them.
In the evening of these holidays, at 16 statues and 10 streets: 0.76.1 432 thousand triangles in the middle and 844 at most, 0.86.0 472 and 938, 0.86.1 445 and 881, with as many draw calls.
Memory of the page after the start: 365 MB against 371. Not measured on a phone: the counter (`src/count.js`, pace) will tell after the release.

## 0.72.0–0.73.0: Barrio de Santa Cruz again, and the city beyond the edge

- Santa Cruz: the lanes are level from wall to wall (`src/city/real/cruzLevel.js`), the way in with the blue house, the white corner, the wall with the hedge and the raised pavement is drawn after photos 08 and 09 of the series "Calle San Antonio, Alicante" by Varondán (Wikimedia Commons, CC BY-SA 4.0), `src/city/real/cruzGate.js`. The photos were references only; the private name on the tiles is left out.
- Beyond the edge of the play area: 4027 real outlines, streets and parks up to 950 m farther (OpenStreetMap, ODbL; `tools/build-outskirts.mjs`, `data/outskirts.json`, `src/city/real/outskirts.js`). Outlines, streets and, where the map has them, storeys are real; walls, windows, roofs and trees are not. The ground there was a level continuation of the edge until 0.74.0 (see below). The file loads after the first picture.
- Phone mode: about 20 to 35 more draw calls and 20 to 60 thousand more triangles per view, measured in a headless browser, not on a phone.

## 0.71.0–0.73.3: Santa Cruz on foot, the stairs of the postcard

- **Stairs** (`cruzWays.js`, `cruzStairs.js`): Carrer de Sant Rafael from Plaza del Carmen to the end of its lane, the short flight to Carrer de Sant Antoni and five side stairs. Where they run comes from OpenStreetMap (`highway=steps`, ODbL). The rise of a step (about 16 cm), the landings and the width between the houses are laid by the game over the height map, so the number of steps is not the real one.
- **Houses** (`cruzPostcard.js`): after two photos by Varondán on Wikimedia Commons (CC BY-SA 4.0), "Calle San Rafael, Alicante" and "Calle San Rafael, Alicante 02", used as reference only. Which outline is which house: number 22 with the striped awning is way/269493376, the one with a red edge way/269493370, the white one with the mint door way/269492858, the low wall with tiles way/269492857; in the second photo the one with the tall green window is way/269534840, the one with ochre hoods way/269534843, the pink one way/269534842, the white wall at the end way/269492599. Before 0.71.0 these fronts stood about 20 m too high up the lane.
- **Slope**: the height map is too coarse for the lane. By the second photo the steep part lies about 5 m farther up than on the map, so `hill` in `cruzWays.js` gives four heights there; they are estimates (a door in the photo taken as 2.1 m high).
- **Leaves**: the painted plants of the quarter are lit alike from both sides (`mats.cruz`), before they were almost black against the sun.
- **Garden** at the top (`cruzGarden.js`): the wall of rubble, the shrubs over it, the handrail, the palm and the tree are after the second photo. Heights, the outline on the hill side and the kinds of plants are by eye.
- **Rubble** (`rubbleSheet` in `santaCruzArt.js`): a drawn tile of 2 m, nothing in it is copied from a photo.
- **Walk** (`data/walks.json`, `src/game/walks.js`): the way up is found on the stairs and lanes of the map. `tools/test-cruz-walk.mjs` climbs every flight up and down, `tools/test-walks.mjs` follows the whole way.
- By eye: the colours of what the photos do not show, the balconies of the upper floors, all pots.

### 0.74.0–0.76.0: real hills, the row on Carrer de Sant Antoni, Carrer de Sant Joan

- Beyond the edge of the map the ground now has its real heights (IGN, MDT05, CC BY 4.0; `tools/build-outskirts-dem.mjs`, `data/outskirts-dem.bin`): Serra Grossa and the coast to the north-east stand where they are.
- Nine houses on the square of Carrer de Sant Antoni were lifted by the slope behind them to four or five floors. They now have one or two floors on the square and climb the hill in terraces, as in the photos by Varondán (`stepped()` in `santaCruz.js`). The rooms on the upper terraces are guesses.
- Carrer de Sant Joan under the castle rock (`sanJuan.js`), after "Calle San Juan, Alicante" 01 and 02 by Varondán (Wikimedia Commons, CC BY-SA 4.0): the new row (relation/3609183), the white pair with the pergola (way/269011560) and ten old coloured houses. Backs, ground floors behind the cars and the colours of the houses farthest from the camera are guesses. The street has no trees, as in the photos.

### 0.77.0: the map up to La Pirámide, Plaza Mar 2

- The play area grew to the north-east (`tools/area.mjs`): 5006 houses instead of 4254, 1128 streets instead of 928. The old houses keep their ids, outlines and heights. New OSM elements were read from the map tiles and merged with `merge.py` and `merge2.py` (`/mnt/project-files/game/tools/real/`); new heights are IGN MDT05, the old lattice was kept. New data inside the old area was left out on purpose.
- `STOP_AT` in `tools/build-city.mjs` keeps the stops of Postiguet and ADDA where they were, so races, records and tours do not change. The stadium Rico Pérez is still beyond the edge.
- La Pirámide stands on a level terrace of the play terrain, `way/266286896` is no longer drawn as an ordinary block.
- `plazaMarShape.js`, `plazaMar.js`: Plaza Mar 2 (`way/1457824001`). By photos (Wikimedia Commons: Zarateman, public domain; Carlos Quesada, CC BY-SA 4.0; Varondán): pillars, framed pink panels, the porch, the cinemas, the vault, posters, names, the footbridge. A guess: the back, the north-east side, the rows of parked cars, all numbers of bays. The tuk-tuk can drive on the lower car park (33.7 m, as in the height model); the upper one and its ramps are only drawn; the footbridge cannot be walked yet.
- Brand names are plain letters, no logo files.
- Santa Cruz: the ground no longer climbs through the wall of the square, and the paving beside the stairs does not lean on it.
- Load at q=low, 9 views: the old centre is as before or lighter (far carriageway cells are left out at street level), near the new district up to a quarter more triangles (up to about 320 thousand). Not measured on a phone.
- `test-valet.mjs`: 7 % instead of 5 % of the calls may take longer than 20 s, because the land round Plaza Mar 2 is open.

### 0.79.0: Puerta del Mar, Teatro Arniches

- `puertaMar.js`: the round fountain (`way/592793240`), lawns, palms, the flag (`node/9456720881`). The mound of the height model under the fountain is levelled. By photos «Puerta del Mar, Alicante» 01–04 (Wikimedia Commons, Varondán, CC BY-SA 4.0). A guess: heights, where each palm stands. The coat of arms on the flag is left out.
- `statues.js`: the monument to the fallen of the Air Force (`node/13610250128`), by the same photos; its back is not on them.
- `arniches.js`: Teatro Arniches (`way/274134319`) with the offices above it, by «Teatro Arniches, Alicante» 01–03 (Varondán, CC BY-SA 4.0) and «Alicante - Teatro Arniches» (Zarateman, public domain). The offices also stand on `way/274134323`, which the city data has no block for; `ARNICHES_YARD` stops the tuk-tuk there. The posters are plain colours, no faces. A guess: the south and the west side.
- `water.js`: the moving water of both fountains, taken out of `luceros.js`.
- Load at q=low: at Puerta del Mar +4 % triangles (724 thousand), elsewhere as before. Not measured on a phone.
- The advertising columns with events come from their own branch (0.78.0).

### 0.80.0: the boulevard of Óscar Esplà, Glorieta de la Estrella

- `boulevard.js`: the three middle strips of Avinguda d'Òscar Esplà (the edges follow from the carriageways in `data/city.json`): grooved paving in two tones, lawns, wavy railing, blue benches, palms, figs. By «Avenida Óscar Esplá -1» (Varondán, CC BY-SA 4.0), «… (hacia el sur)» and «… (hacia el norte)» (Carlos Quesada). A guess: the drawing of the paving is simplified, and so is the place of every tree and bench.
- `statues.js`, `sempere`: the round fountain under the steel star, without water as in «Alicante - Plaza de la Estrella» (Zarateman, public domain). The mound of the height model is levelled (`levelDisc`).
- The bulls on Plaza de España: no palms inside the fence (three points of the map stood there), bars in the fence.
- Fixed: a dark strip 100 m long in the sky from the roof of Teatro Arniches (0.79.0).
- Load at q=low: the boulevard 309 thousand triangles (was 257), the roundabout 309 (was 293). Not measured on a phone.

### After 0.80.0: the monument to the Nativity

- `statues.js`, `nativity`: by «Monumento a la Natividad en Alicante» and its 01–03 (Wikimedia Commons, Varondán, CC BY-SA 4.0). It stands on the boulevard of Óscar Esplà; the place is worked out from the paving, the railing and the bank sign on the photos, so it may be some twenty metres off. The words on the ribbon and the plate are left out.

### 0.81.0: the two bronzes of Puerta del Mar

- `portStatues.js`, `guardian`: «Santos Ángeles Custodios» (Juan José Quirós Illán, 2022): the angel, the girl in the dress of a bellea, the block of red marble. It stood in the wrong place (571, 162) and was another figure; now (562.5, 177), measured from open street photos (Panoramax, January 2026): the striped tower stands behind it on the left, the castle on the right. The figures are by eye after the photos of the unveiling (alicante.es, only looked at, not used). A guess: the back of the wings.
- `portStatues.js`, `conscripts`: OpenStreetMap calls `node/13610250128` a memorial to the fallen of the Air Force. It is «Al Soldado de Reemplazo» (Martín de Vidales, 2001): a sailor, a soldier and an airman, behind them the eagle with the sword, the sail and the wings with the crown, the signs of the three forces. By «Puerta del Mar, Alicante 04» (Varondán, CC BY-SA 4.0); place, turn and height of the pillar agree with an open street photo from the west. The key in `MONUMENTS` stays `caidos aire`. A guess: the back, and everything below the hedge. The two inscribed stones on the lawn are not drawn.
- `puertaMar.js`: six small sago palms in the bed behind the angel.
- `monuments.js`: a monument can say how near one must be to see it in full (`share`); these two 25 and 27 m at q=low, 47 and 51 m otherwise.
- Load at q=low: on the square 689 thousand triangles (was 665), beside the angel 344 (was 323), beside the soldiers 435 to 448 (was 398). Building the two takes about 90 ms here. Not measured on a phone.

### 0.84.0: mistakes on the owner's screenshots

- `monuments.js`, `bulls`: one rider behind the herd instead of two, grey worn bronze instead of almost black, pale ground, as on «Monumento a los toros, Alicante» 01 and 05 (Varondán, CC BY-SA 4.0).
- `cruzGate.js`, `drawEdge`: where Carrer de Sant Antoni ends for cars the pavement hung over the slope and a house showed under it. A stone wall with a rail now carries it; it is solid for the tuk-tuk. No photo of this side: the wall copies the one beside it.

### 0.85.0: the statues along the tours

Modelled again by eye after photos on Wikimedia Commons; nothing of the photos is in the game, except that the words on the stones are the same.

- `tourStatues.js`: a head with eye sockets, lids, lips and combed hair (`portrait`), a man in a suit or coat (`gentleman`) with lapels laid on the cloth (`dress`), a sheet of letters (`lettersMaterial`). Emilio Varela («Estatua del pintor Emilio Varela -1», Varondán): on the mosaic without a pedestal. Gabriel Miró («Monumento a Gabriel Miró, Alicante 01», Varondán). Archibald Dickson («Busto del capitán del Stanbrook, Archibald Dickson», Varondán): of the text on the plate only the beginning is written, the other languages are lines. Rubén Darío («Monumento a Rubén Darío, Alicante, España», Foundling). Carlos Arniches («Monumento a Carlos Arniches 01» and 02, Varondán).
- `parkStatues.js`: Canalejas («Alicante - Monumento a Canalejas y rotonda ajardinada 5», Zarateman; «Monument a Canalejas d'Alacant, lleó», Joanbanjo), the hounds («Gos d'Alcibíades, parc de Canalejas d'Alacant», Joanbanjo), the boy with the flute («Xiquet flautista, parc de Canalejas, Alacant», Joanbanjo; «Fuente del Niño Flautista -1», Varondán), Maisonnave («Monumento a Eleuterio Maisonnave», Foundling; «… Maisonnave 2», Zarateman).
- Guesses: all heights, the backs, the groups on the sides of Canalejas that no photo shows from near, the likeness of the faces. All three hounds are one model.
- `sculpt.js`: a limb with a negative melt radius is cut out; blocks far from the skin and limbs far from a block are skipped.
- Load at q=low in the evening beside them: 628 to 927 thousand triangles, 284 to 466 draw calls; the busiest place of the town had 1120. Building all monuments takes about half a second longer here. Not measured on a phone.
- Not done again: Jorge Juan (no photo).

### 0.86.0: more statues, the water carrier and the warriors of the castle

Modelled again by eye after photos on Wikimedia Commons (`townStatues.js`); only the words on the stones are taken from the photos.

- Balmis («Monumento a Francisco Javier Balmis en Alicante», Varondán), Barrejón («Monumento a Eugenio Barrejón, Plaza de Calvo Sotelo», Foundling), Chapí («Monumento a Ruperto Chapí 01», Varondán), Campoamor («Monumento a Campoamor, Alicante 01», Varondán), the water carrier («Fuente de La Aguadora, Alicante 02», Varondán), the knights («Conjunto escultórico de MAM Romero», Varondán), the lancer and the archer («… estàtua de llancer», «Estàtua d'arquer …», Joanbanjo).
- Guesses: all heights, backs and the likeness of the faces. The lions at the gate are after small street pictures only: a walking lion with a paw on a ball. The small line under the plate of Balmis and the last line of the plate of Barrejón are left out: they cannot be read.
- Load at q=low in the evening beside them: 411 to 886 thousand triangles, 186 to 406 draw calls. Building all monuments cold: 0.9 to 1.2 s here. Not measured on a phone.
- Not done again: Jorge Juan (no photo).

### 0.86.1: lighter on a phone in the evening

At q=low the bodies of the statues are cut coarser (cell 1.8 instead of 1.35 times), a statue is drawn in full up to 38 m instead of 45, small parts of the landmarks go from 140 m instead of 200. Measured here at q=low, time=navidad, without the shadow pass: the gate of Canalejas 871 → 813 thousand triangles, the park by the hounds 817 → 771, the monument to Canalejas 680 → 628, the water carrier 609 → 572. Pictures before and after side by side look the same. The repeated warning of `toNonIndexed` came from `pyramid.js` and is gone.

### 0.86.2: slits of sky beside pavements

At (67, −691.9) near the Plaza de Toros the sky showed between two pavements: the ground is cut by a mask of 1.1 m texels, and its soft edge reached past the pavement by some centimetres. The shader now cuts at 0.72 of the mask instead of 0.5 (`footprint.js`). Compared before and after at 12 places, three of them from high up: the slits I found are closed and nothing else changed.

## 0.103.0: the mole round the Hotel Meliá (28.12.2026)

- Tours, races and Wild ride start there, and the ground was bare. `port.js`: roads with markings and kerbs, the median, the roundabout with its fountain, the quay walk, palms, lamps, benches, café canopies and parked cars; the lower floors of the hotel are in `towers.js`. The grid of the height map is lowered to 2 m on the mole, where roofs read as hills.
- Road lines from OpenStreetMap (ODbL); where the small things stand is a guess, and no photo of the place was checked.
- Load at q=low against 0.102.3: by day the median 420 → 428 thousand triangles, the most 756 → 756; in the holiday evening 481 → 488 and 914 → 917. Beside the start up to 55 thousand more. Measured in a headless browser, not on a phone.
