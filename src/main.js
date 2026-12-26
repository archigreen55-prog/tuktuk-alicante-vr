import * as THREE from 'three';
import { VRButton } from 'three/addons/webxr/VRButton.js';
import { VERSION } from './version.js';
import { buildCity } from './city/buildCity.js';
import { Terrain } from './city/terrain.js';
import { buildTiles, showTilesPage } from './city/tiles.js';
import { loadPhotoFacades, creditLine } from './city/landmarks.js';
import { loadModels, modelCreditLine } from './city/models.js';
import { buildProto } from './city/proto.js';
import { applyLook } from './city/looks.js';
import { buildBorder } from './city/border.js';
import { buildReal, applyLooks, prepareTerrain, streetBuildings, drawnIds, realShore, timeOfDay } from './city/real/index.js';
import { CollisionWorld, KIND } from './vehicle/collision.js';
import { TukTukPhysics, TUNING, TOURING, ARCADE } from './vehicle/physics.js';
import { Pickups, PICK, feed, cornerSpeed } from './game/pickups.js';
import { PickupsView } from './game/pickupsView.js';
import { Arcade } from './game/arcade.js';
import { levelFromTour, validateLevel, levelTitle, LEVEL, BUILTIN_TITLES } from './game/levels.js';
import { mergePlaces, applyStories, arcadeLines } from './game/placesData.js';
import { loadMine, saveMine } from './game/levelStore.js';
import { editorEnabled } from './game/editorAccess.js';
import { driveGraph } from './game/pathfind.js';
import { createRoutePicker } from './ui/routePicker.js';
import { createLevelEditor } from './ui/levelEditor.js';
import { createSoundLab } from './ui/soundLab.js';
import { ArcadeCam, freeBack, orbit } from './game/arcadeCam.js';
import { ArcadeFx } from './game/arcadeFx.js';
import { Smashables, SMASH_TYPES } from './game/smashables.js';
import { WallsDebug, wallsReason } from './diag/wallsDebug.js';
import { ArcadeSound } from './audio/arcadeSound.js';
import { CoinTune } from './audio/coinTune.js';
import { createArcadeHud } from './ui/arcadeHud.js';
import { createTukTuk, SEATS } from './vehicle/tuktuk.js';
import { Horn, shout } from './vehicle/horn.js';
import { KeyboardInput } from './input/keyboard.js';
import { XRInput } from './input/xrInput.js';
import { HandlebarControl } from './input/handlebarInput.js';
import { GpuTimer } from './perf/gpuTimer.js';
import { loadSetting, saveSetting } from './settings.js';
import { createFullMap } from './ui/fullMap.js';
import { createPlaceDetail, photoCreditText } from './ui/placeDetail.js';
import { createStoryBook } from './game/storyBook.js';
import { createWalks } from './game/walks.js';
import { WalkMarks } from './game/walkMarks.js';
import { createWalkUi } from './ui/walkUi.js';
import { MONUMENTS } from './city/real/monuments.js';
import { hangPosters } from './city/real/kiosk.js';
import { iconOf, setIconVersion, drawBadge, zoneColor } from './ui/placeIcons.js';
import { XRRig } from './xr/xrRig.js';
import { ComfortOverlay, VIGNETTE_LEVELS } from './comfort/vignette.js';
import { RoadGraph } from './game/route.js';
import { Tour } from './game/tour.js';
import { StopMarker } from './game/markers.js';
import { Tourists } from './game/tourists.js';
import { Fares } from './game/fares.js';
import { FARE } from './game/fareRules.js';
import { Driver } from './game/driver.js';
import { Minimap } from './ui/minimap.js';
import { DesktopHud } from './ui/hud.js';
import { clock as fmtClock, euro, euroWhole } from './ui/dashboard.js';
import { IS_PHONE, UI, installRotateGuard, startWatch, TEXTURE_MAX } from './diag/device.js';
import { t, pick, field, getLang } from './i18n.js';
import { startCount, count, Pace } from './count.js';
import { startCrowd } from './crowd.js';
import { shareUrl } from './config.js';
import { garage, tuned, offroad, CLASSES, cleanClass, cleanStyle, STYLE, carName, carHash } from './vehicle/style.js';
import { fleetCar } from './vehicle/fleet.js';
import { Recorder, encodeGhost, decodeGhost, ghostFromText } from './game/ghost.js';
import { Race, RaceLine, RACE, GRID } from './game/race.js';
import { LiveRoom } from './game/live.js';
import { LocalRoom } from './game/localRoom.js';
import { MISSION } from './game/mission.js';
import { MissionRun } from './game/missionRun.js';
import { TOWN, makeNick, nickText, cleanNick } from './game/townRules.js';
import { TownRoom } from './game/townRoom.js';
import { LocalTown } from './game/localTown.js';
import { TownRun } from './game/townRun.js';
import { TownView } from './game/townView.js';
import { createTownUi } from './ui/townUi.js';
import { createOfferUi } from './ui/offerUi.js';
import { cleanCode } from './game/liveCode.js';
import { standing, medal, MEDALS, MEDAL_PRIZE } from './game/champ.js';
import { tipShift } from './game/contact.js';
import { Traffic } from './game/traffic.js';
import { Rivals, label } from './game/rivals.js';
import { createFoot } from './game/foot.js';
import { createRaceUi, fmtRace } from './ui/raceUi.js';
import { createTitleScreen } from './ui/titleScreen.js';
import { VIEW } from './ui/poster.js';
import { createResume, reloadOnLostContext } from './game/resume.js';
import { createFirstRun } from './ui/firstRun.js';
import { createHelpLayer } from './ui/help.js';
import { FrameCap } from './perf/frameCap.js';
import { AutoRes } from './perf/autoRes.js';
import { FrameStats } from './diag/frameStats.js';
import { Bench, buildStations } from './diag/bench.js';
import { buildReport } from './diag/report.js';
import { createDiagUI } from './diag/ui.js';
import { TouchControls } from './input/touchControls.js';
import { verticalFov, orbitDrag, lookReturn } from './input/touchMath.js';
import './ui/press.js';
import { saw } from './game/seen.js';
import { createPhoneUi } from './ui/phoneUi.js';
import { screenReport } from './ui/screenMode.js';

const DT = 1 / 72;                 // fixed physics step
const EYE_HEIGHT = 1.42;           // eye height above the cab floor (desktop camera, VR recentre target)
const SKY = 0xbfe3f5;
const params = new URLSearchParams(location.search);
const STRESS_LEVELS = [1, 2, 3, 4, 6, 8];  // ?stress=N: the scene is rendered N times per frame
let stress = Math.max(1, Math.round(+params.get('stress') || 1));
// ?tex=0 plain vertex colours (0.5.0 look), ?tex=low facades only, default: everything textured
const texMode = ['0', 'off', 'no'].includes(params.get('tex')) ? 'off' : params.get('tex') === 'low' ? 'low' : 'full';
// ?look=old: the city as it was up to 0.24. The photoreal look is the default since 0.39.1, except in the Quest browser, where it was never measured.
const boot = startWatch(VERSION);   // iPhone: a start that died takes the plain city the next time (src/diag/device.js)
const LOOK = params.get('look') || (boot.plain || /OculusBrowser/.test(navigator.userAgent) ? 'old' : 'real');
// ?photo=0: landmarks without photo facades (procedural walls, as in 0.7.0), for A/B FPS checks
const photoMode = !['0', 'off', 'no'].includes(params.get('photo'));
// ?model=0: without the 3D models (scans) of landmarks, for A/B FPS checks
const modelMode = boot.plain ? false : LOOK === 'real' ? params.get('model') === '1' : !['0', 'off', 'no'].includes(params.get('model'));
// ?terrain=0: flat city (every height 0), for A/B comparison of FPS and driving
const terrainMode = !['0', 'off', 'no'].includes(params.get('terrain'));
// cab tilt with the road (plan-terrain.md 6): full / half / off, remembered
const TILT_LEVELS = [{ id: 'full', label: 'tilt.full', k: 1 }, { id: 'half', label: 'tilt.half', k: 0.5 }, { id: 'off', label: 'tilt.off', k: 0 }];   // label: a dictionary key
let tilt = TILT_LEVELS.find((l) => l.id === loadSetting('tilt', 'full')) || TILT_LEVELS[0];
const cab = { pitch: 0, roll: 0, pitchRate: 0, snap: false }; // smoothed cab attitude (snap: jump to the ground after a teleport)
let chaseInit = false;  // chase camera placed (reset after teleports)
let showcaseWas = false; // the side view after a finish was on last frame
// phone stage F0 (docs/plan-phone.md): ?bench[=N] runs the automatic FPS measurement (N rounds), ?diag shows
// the FPS widget on any device, ?cap=N limits the frame rate (default 60 on a phone, none elsewhere; not in VR),
// ?dpr=N sets the pixel ratio (default min(devicePixelRatio, 1.5)); ?ui=phone|desktop is handled in index.html
const benchOn = params.has('bench');
const benchPasses = Math.max(1, Math.min(20, Math.round(+params.get('bench') || 1)));
const capFps = params.has('cap') ? Math.max(0, +params.get('cap') || 0) : IS_PHONE ? 60 : 0;
const benchTime = (() => { const [w, m] = String(params.get('benchTime') || '').split(',').map(Number); return w >= 0 && m > 0 ? { warmup: w, measure: m } : {}; })(); // tests only: ?benchTime=0.5,2
const frameCap = new FrameCap(capFps);
const frameStats = new FrameStats();
// ?nitro=80: nitro top speed in km/h for tests (TUNING.nitroMaxKmh, default 60)
if (+params.get('nitro') > 0) TUNING.nitroMaxKmh = Math.min(160, +params.get('nitro'));

const $ = (id) => document.getElementById(id);
// the loading screen (src/ui/titleScreen.js): the stage text and the share done (weights measured on the phone, docs/plan-title-screen.md 2)
const G = {};   // filled when the game is up (play, levels, best...); the title screen calls through it
const titleApi = { version: VERSION + (boot.plain ? ' · спрощене місто' : TEXTURE_MAX ? ' · iOS' : ''), canResume: () => !!G.canResume && G.canResume(), resume: (e) => G.resume && G.resume(e), resumeLabel: () => (G.resumeLabel ? G.resumeLabel() : t('title.resume')), openRaces: () => G.openRaces && G.openRaces(), openFriends: () => G.openFriends && G.openFriends(), openTown: () => G.openTown && G.openTown(), openGarage: () => G.openGarage && G.openGarage(), get vrButton() { return G.vrButton; }, play: (m, e) => G.play && G.play(m, e), levels: () => (G.levels ? G.levels() : []), level: () => (G.level ? G.level() : ''), setLevel: (id) => G.setLevel && G.setLevel(id), openRoutes: (after) => G.openRoutes && G.openRoutes(after),
  tours: () => (G.tours ? G.tours() : []), tour: () => (G.tour ? G.tour() : ''), setTour: (id) => G.setTour && G.setTour(id), best: () => (G.best ? G.best() : ''), wallet: () => garage.wallet, hasTour: () => (G.hasTour ? G.hasTour() : true),
  get settingsDefs() { return G.settingsDefs ? G.settingsDefs() : []; }, get credit() { return G.credit ? G.credit() : ''; } };
const title = createTitleScreen({ root: $('overlay'), isPhone: IS_PHONE, api: titleApi });
const status = (key, frac, vars) => { title.setProgress(frac, key, vars); };   // key of src/i18n/*.js
const shown = () => new Promise((go) => { requestAnimationFrame(() => setTimeout(go, 0)); setTimeout(go, 150); });   // the loading screen has drawn its last step: it goes on moving by itself while the page is busy

// ---------- renderer / scene ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); // antialias = MSAA 4x in XR too
if (TEXTURE_MAX) renderer.capabilities.maxTextureSize = TEXTURE_MAX;   // three.js then shrinks every larger picture on its way to the graphics chip
// Pixel ratio. PC / VR: min(devicePixelRatio, 1.5) as before. Phone: also a budget of pixels per frame (the GPU is the
// limit there: 0.82 Mp in full screen cost ~20 % of the FPS on the castle climb that 0.63 Mp did not), "стандартна" 0.65 Mp;
// ?mp=N sets the budget in megapixels, ?dpr=N the ratio itself.
const RES_BUDGET = { std: 0.65, high: 0.85, eco: 0.42 };   // Mp
const autoRes = IS_PHONE && LOOK === 'real' && !benchOn && !params.has('mp') && !params.has('dpr') ? new AutoRes(() => applyRes(), params.has('cap') ? null : (fps) => frameCap.setFps(fps)) : null;   // 120 on fast screens, when the phone holds it
function wantedPixelRatio(w, h) {
  if (params.has('dpr')) return Math.min(3, Math.max(0.5, +params.get('dpr') || 1));
  let r = Math.min(window.devicePixelRatio, 1.5);
  if (IS_PHONE) {
    const mp = params.has('mp') ? Math.max(0.1, +params.get('mp') || 0.65) : (RES_BUDGET[loadSetting('phone.res', 'std')] || 0.65) * (autoRes ? autoRes.share : 1);
    r = Math.min(r, Math.sqrt(mp * 1e6 / (w * h)));
  }
  return Math.max(0.5, r);
}
renderer.setPixelRatio(wantedPixelRatio(window.innerWidth, window.innerHeight));
renderer.setSize(window.innerWidth, window.innerHeight);
function applyRes() {
  if (renderer.xr.isPresenting) return;
  renderer.setPixelRatio(wantedPixelRatio(innerWidth, innerHeight));
  renderer.setSize(innerWidth, innerHeight);
}
renderer.xr.enabled = true;
renderer.xr.setReferenceSpaceType('local-floor');
renderer.xr.setFoveation(params.has('fov') ? +params.get('fov') : 1);           // three.js scale 0..1
renderer.xr.setFramebufferScaleFactor(params.has('fbs') ? +params.get('fbs') : 1);
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(SKY);
scene.fog = new THREE.Fog(SKY, 300, 1150);
const CULL_DIST = 1150;          // m: city chunks farther than this from the camera are not drawn (inside the fog)

const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 3000);

scene.add(new THREE.HemisphereLight(0xe8f4ff, 0xb59c74, 1.6));
const sun = new THREE.DirectionalLight(0xfff0d8, 2.4);
sun.position.set(-0.45, 0.8, 0.4).multiplyScalar(100); // Mediterranean sun from the south-west
scene.add(sun);

// the phone has a wide screen (20:9): the field of view is set HORIZONTALLY (100 deg by default), the vertical one follows
function applyFov() {
  if (!IS_PHONE || renderer.xr.isPresenting) return;
  camera.fov = verticalFov(loadSetting('phone.fov', 100), camera.aspect);
  camera.updateProjectionMatrix();
}
addEventListener('resize', () => {
  if (renderer.xr.isPresenting) return;
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  applyFov();
  applyRes();
});
applyFov();

// ---------- textures (drawn by code) ----------
const ANISOTROPY = Math.min(8, renderer.capabilities.getMaxAnisotropy());
status('st.textures', 0.02);
const tiles = texMode === 'off' ? null : buildTiles(ANISOTROPY);
if (params.has('tiles')) { showTilesPage(tiles || buildTiles(ANISOTROPY)); title.show(false); }
if (tiles) console.log(`Tiles drawn in ${tiles.ms.toFixed(0)} ms, ${(tiles.bytes / 1048576).toFixed(1)} MB (+mips), anisotropy ${ANISOTROPY}`);

// ---------- load city ----------
status('st.city', 0.05);
// city.json is the big file (a few MB): read it in chunks so the bar moves with the bytes
const city = await (async () => {
  const res = await fetch(`data/city.json?v=${VERSION}`);
  const total = +res.headers.get('content-length') || 0;
  if (!res.body || !total) return res.json();
  const reader = res.body.getReader(), chunks = []; let got = 0;
  for (;;) { const { done, value } = await reader.read(); if (done) break; chunks.push(value); got += value.length; status('st.city', 0.05 + 0.12 * Math.min(1, got / total)); }
  const buf = new Uint8Array(got); let o = 0; for (const c of chunks) { buf.set(c, o); o += c.length; }
  return JSON.parse(new TextDecoder().decode(buf));
})();
// tour texts and routes: edited by hand, so always fresh (no cache) and never fatal
const { early = {} } = window.__boot || {};   // index.html has asked for them already
let tourSpec = null, tourError = '';
try {
  const res = await (early.tour || fetch(`data/tour.json?t=${Date.now()}`, { cache: 'no-store' }));
  const text = await res.text();
  try { tourSpec = JSON.parse(text); } catch (e) { tourError = `помилка в data/tour.json: ${e.message}`; }
  if (tourSpec && (!Array.isArray(tourSpec.tours) || !tourSpec.places)) { tourError = 'data/tour.json: немає "tours" або "places"'; tourSpec = null; }
} catch (e) { tourError = `data/tour.json не завантажився: ${e.message}`; }
// the points of TukTuk OS (names, texts, photos, icons; tools/sync-tuktuk-os.mjs), their English texts and the Crazy Tuk lines are merged into the places of the tour
if (tourSpec) {
  const fresh = async (name) => { try { return await (await fetch(`data/${name}?v=${VERSION}`)).json(); } catch (e) { console.warn(`data/${name}: ${e.message}`); return null; } };
  const [osPlaces, osEn, osLines] = await Promise.all([fresh('places-os.json'), fresh('places-os.en.json'), fresh('tuktuk-os-arcade.json')]);
  mergePlaces(tourSpec, osPlaces, osEn, osLines);
}
if (!city.tour) tourError = tourError || 'city.json без даних туру (node tools/build-city.mjs)';
// Crazy Tuk: the smashable things; the dropped edges of the drivable graph
let arcadeSmash = {}, driveDropped = [];
try { arcadeSmash = await (await fetch(`data/smashables.json?v=${VERSION}`)).json(); } catch (e) { console.warn(`data/smashables.json: ${e.message}`); }
// Crazy Tuk levels (data/levels/index.json -> <id>.json, src/game/levels.js); the three tours of data/tour.json when they cannot be loaded
// builtinLevels: the files of data/levels; mineLevels: the owner's own levels from the editor (this device only, localStorage); levels: what can be chosen to play
const builtinLevels = [], levels = [];
let mineLevels = [];
const rebuildLevels = () => { levels.length = 0; levels.push(...builtinLevels, ...mineLevels.filter((l) => !validateLevel(l, { places: city.tour && city.tour.places }).length)); };
async function loadLevels() {
  try {
    const idx = await (await fetch(`data/levels/index.json?v=${VERSION}`)).json();
    for (const row of idx.levels || []) {
      try {
        const lv = await (await fetch(`data/levels/${row.file || row.id + '.json'}?v=${VERSION}`)).json();
        const er = validateLevel(lv, { places: city.tour && city.tour.places });
        if (er.length) { console.warn(`рівень ${row.id}: ${er.join('; ')}`); continue; }
        if (row.group) lv.group = row.group;
        builtinLevels.push(lv);
      } catch (e) { console.warn(`рівень ${row.id}: ${e.message}`); }
    }
  } catch (e) { console.warn(`data/levels/index.json: ${e.message}`); }
  if (!builtinLevels.length && tourSpec) for (const tr of tourSpec.tours) { try { builtinLevels.push(levelFromTour(tourSpec, tr.id)); } catch (e) { console.warn(e.message); } }
  mineLevels = loadMine();
  rebuildLevels();
}
await loadLevels();
// the races (0.21.0): the tracks (the level format) and the recordings of the bots
const raceTracks = []; let raceBots = {}, raceServer = '';
try {
  const get = async (f) => (await fetch(`data/races/${f}?v=${VERSION}`)).json();
  raceBots = await get('bots.json');
  const list = await get('index.json'); raceServer = /^wss:\/\//.test(list.live || '') ? list.live : '';
  for (const row of list.races) { const lv = await get(row.file), er = validateLevel(lv, { places: city.tour && city.tour.places }); if (er.length || !raceBots[lv.id]) console.warn(`race ${row.id}: ${er.join('; ')}`); else raceTracks.push(lv); }
} catch (e) { console.warn(`data/races: ${e.message}`); }
const editorOn = editorEnabled(params);
if (editorEnabled(params) || levels.some((l) => l.type === 'stay-on-road')) { try { const dg = await (await fetch(`data/drive-graph.json?v=${VERSION}`)).json(); if (dg.edges === city.tour.graph.e.length / 3) driveDropped = dg.dropped; } catch (e) { console.warn(`data/drive-graph.json: ${e.message}`); } }   // the editor and the stay-on-road levels need it (45 numbers)
if (tourError) console.warn(tourError);
// terrain heights (data/terrain.bin, IGN MDT05): the ground, the roads and the physics read one grid
let terrain = null;
if (city.meta.terrain) {
  status('st.terrain', 0.18);
  terrain = Terrain.fromBin(city.meta.terrain, await (await fetch(`${city.meta.terrain.file}?v=${VERSION}`)).arrayBuffer());   // without it another game would open, the flat town of the first versions: then rather none (index.html tries again)
  if (!terrainMode) terrain = Terrain.flat(terrain);
}
const realLook = LOOK === 'real' && !!terrain;   // the photoreal city (src/city/real)
if (realLook) prepareTerrain(terrain, city);
const groundY = (x, z) => (terrain ? terrain.height(x, z) : 0);
// photo facades and 3D models of landmarks (data/facades.json is edited by hand: always fresh, never fatal)
let photos = null, models = null, facadeSpec = null;
if (photoMode || modelMode) {
  try { facadeSpec = await (await (early.facades || fetch(`data/facades.json?t=${Date.now()}`, { cache: 'no-store' }))).json(); } catch (e) { console.warn(`data/facades.json: ${e.message}`); }
}
if (realLook && facadeSpec) for (const id of drawnIds()) delete facadeSpec[id];   // these are modelled in src/city/real: no photo walls and no scan
if (photoMode && facadeSpec) {
  status('st.photos', 0.24);
  try {
    photos = await loadPhotoFacades(city, facadeSpec, { version: VERSION, anisotropy: ANISOTROPY });
    if (photos) console.log(`Photo facades: ${photos.stats.photos} photos, atlas ${photos.stats.atlas} (${photos.stats.mb} MB with mips), ${photos.stats.ms} ms`);
  } catch (e) { console.warn(`photo facades: ${e.message}`); }
}
if (modelMode && facadeSpec) {
  status('st.models', 0.3);
  try {
    models = await loadModels(city, facadeSpec, { renderer, version: VERSION, groundY });
    if (models) console.log(`Landmark models: ${models.stats.models} models, ${models.stats.tris} triangles, ${models.stats.ms} ms`);
  } catch (e) { console.warn(`landmark models: ${e.message}`); }
}
// the tour card of a place shows who took the photos / made the scans of its building
const placeCredits = () => { if (city.tour) for (const pl of Object.values(city.tour.places)) pl.credit = [creditLine(photos, pl.osm), modelCreditLine(models, pl.osm)].filter(Boolean).join(' · '); };
placeCredits();   // the photo / scan credits of the landmark cards (in the language of the interface; redone on a language change)
status('st.build', 0.36, { n: city.buildings.length });
await shown();
const t0 = performance.now();
// ?mask=0: ground drawn under the roads too (the 0.10.2 look), for A/B comparison
if (realLook) await fetch(`data/house-looks.json?v=${VERSION}`).then((r) => r.json()).then((j) => applyLooks(city, j.houses)).catch((e) => console.warn(`house looks: ${e.message}`));   // before buildCity: the style decides the floors
const signs = realLook ? await fetch(`data/signs.json?v=${VERSION}`).then((r) => r.json()).catch(() => null) : null; if (signs) city.zebras = signs.zebras;   // traffic lights, signs, zebras from OpenStreetMap (tools/build-signs.mjs)
const { group: cityGroup, stats: cityStats } = buildCity(city, { texMode, tiles, sky: SKY, photos, cuts: models && models.cuts, omit: realLook ? streetBuildings(city) : null, skip: realLook ? drawnIds() : null, terrain, rise: realLook, shore: realLook ? realShore(city) : null, footprint: !['0', 'off', 'no'].includes(params.get('mask')), skin: !['0', 'off', 'no'].includes(params.get('skin')) });
scene.add(cityGroup);
// distance culling of the chunked meshes (buildings, ground): from the castle the whole city is in view
const cullable = cityGroup.children.filter((m) => /^(buildings|ground|curb skirts) /.test(m.name)).map((m) => ({ m, far: m.userData.cull || CULL_DIST, c: m.geometry.boundingSphere.center, r: m.geometry.boundingSphere.radius }));
const R = city.meta.rect, M = 5; // play-area bounds, a few metres inside the data bbox
const bounds = { minX: R.minX + M, maxX: R.maxX - M, minZ: R.minZ + M, maxZ: R.maxZ - M };
const border = buildBorder({ city, bounds, H: groundY }); scene.add(border.group);   // the visible edge of the play area
// where a parked car must not stand (the photoreal look): the lines of the race drivers, every 2 m, and the stops of the tour
const keepClear = () => { const out = []; for (const lv of Object.values(raceBots)) for (const text of Object.values(lv)) { const g = decodeGhost(text); if (g) for (let i = 1; i < g.pts.length; i++) { const [ax, az] = g.pts[i - 1], [bx, bz] = g.pts[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 2)); for (let k = 0; k < n; k++) out.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]); } } for (const pl of Object.values(city.tour?.places || {})) out.push(pl.p); return out; };
const shops = realLook ? await fetch(`data/shops.json?v=${VERSION}`).then((r) => r.json()).then((j) => j.shops).catch(() => []) : [];   // real shops from OpenStreetMap (tools/build-shops.mjs)
const paths = realLook ? await fetch(`data/paths.json?v=${VERSION}`).then((r) => r.json()).catch(() => null) : null;   // footpaths, benches, courts of the parks (tools/build-paths.mjs)
const real = realLook ? await buildReal({ terrain, shops, signs, paths, renderer, scene, city, groundY, params, isPhone: IS_PHONE, tiles, photos, cuts: models && models.cuts, bounds, keepClear: keepClear() }) : null;
const traffic = real && signs && city.tour ? new Traffic({ graph: city.tour.graph, signs: signs.signs, count: real.traffic.count, half: real.traffic.half }) : null, viewCone = new THREE.Vector3();
const inView = (x, z) => { camera.getWorldDirection(viewCone); const dx = x - camera.position.x, dz = z - camera.position.z; return dx * viewCone.x + dz * viewCone.z > 0.35 * Math.hypot(dx, dz); };   // so that no car appears or vanishes before his eyes
console.log('border', JSON.stringify(border.counts));
if (real) console.log('look: real', JSON.stringify(real.stats));
else if (!['real', 'old'].includes(LOOK)) console.log('look:', JSON.stringify(applyLook(LOOK, { renderer, scene, city, groundY, glow: params.get('glow') === '1' })));   // look prototypes (src/city/looks.js), off by default
if (params.get('proto') === '1') { const pr = buildProto(city, groundY); scene.add(pr.group); if (pr.notes.length) console.warn('proto:', pr.notes.join('; ')); }   // look prototype (docs/plan-missions-and-look.md §4), off by default
if (models) { scene.add(models.group); Object.assign(cityStats, { models: models.stats.models, modelTris: models.stats.tris }); }

// ---------- collision world ----------
const world = new CollisionWorld(R);
for (const b of city.buildings) {
  world.addPolygon(b.p);
  for (const h of b.holes || []) world.addPolygon(h);
}
for (const f of models ? models.footprints : []) world.addPolygon(f, true, KIND.model); // parts of 3D models standing out of a wall
for (const f of real ? real.footprints : []) world.addPolygon(f, true, KIND.model);   // parked cars
for (const f of real ? real.fences : []) world.addPolygon(f.p, f.closed, KIND.wall);   // stairs and drops: only the tuk-tuk stops there
for (const w of city.walls || []) world.addPolygon(w.p, !!w.closed, KIND.wall); // castle and city walls
world.addPolygon(city.sea, true, KIND.sea);
// hard wall as a last resort only: the soft edge in physics stops the tuk-tuk before it
world.addPolygon([bounds.minX, bounds.minZ, bounds.maxX, bounds.minZ, bounds.maxX, bounds.maxZ, bounds.minX, bounds.maxZ], true, KIND.bounds);
world.finalize();

// ---------- tuk-tuk ----------
const tuk = createTukTuk({ version: VERSION });
scene.add(tuk.group);
const dressTuk = () => { tuk.setStyle(garage.style, garage.name); driver.setCostume(tuk.car === 'sleigh' ? 'santa' : null); tourists.setSeats(tuk.seats); };   // the player's own tuk-tuk (the garage)
const phys = new TukTukPhysics(world, city.start, bounds, terrain);
const debugWalls = params.get('debug') === 'walls' ? new WallsDebug(scene, world, terrain, groundY) : null;   // ?debug=walls: what blocks the tuk-tuk (docs/plan-arcade-a2.md A.0)
if (!phys.fits(phys.x, phys.z, phys.heading)) resetToRoad();

const cameraHolder = new THREE.Group(); // mouse-look yaw/pitch inside the cab
tuk.seat.add(cameraHolder);
cameraHolder.position.y = EYE_HEIGHT;
cameraHolder.add(camera);

const xrRig = new XRRig(renderer, tuk.seat, EYE_HEIGHT);
const comfort = new ComfortOverlay();
scene.add(comfort.mesh);
const horn = new Horn();
const bars = new HandlebarControl(tuk.handlebar);
let steeringMode = loadSetting('steering', 'stick') === 'hands' ? 'hands' : 'stick';
// Engine vibration is off by default since 0.6.0 (it got in the way in the headset). A value saved by
// an earlier version is reset to "off" once; after that the checkbox on the start screen decides.
if (loadSetting('engineVibrationReset', 0) < 1) { saveSetting('engineVibration', false); saveSetting('engineVibrationReset', 1); }
bars.engineVibration = loadSetting('engineVibration', false) === true;
let pedal = 0;

// ---------- tour (stage 6) ----------
const graph = city.tour ? new RoadGraph(city.tour.graph) : null;
const minimap = new Minimap(city);
minimap.mesh.position.set(-0.375, 1.134, -0.875);
minimap.mesh.rotation.x = -0.45;
tuk.group.add(minimap.mesh);
// on a phone the interface is HTML (src/ui/phoneUi.js): the 3D panel and minimap are not drawn, which also saves a
// 768 x 384 canvas upload with mipmap generation several times a second
const hudIn3D = !IS_PHONE;
tuk.dashboard.mesh.visible = hudIn3D;
const marker = new StopMarker(scene);
const tourists = new Tourists(scene, tuk.group, SEATS, groundY);
const driver = new Driver(tuk.group, tuk.handlebar);   // the figure at the handlebar (src/game/driver.js): the racer in Crazy Tuk, the taxi driver otherwise, Santa in his sleigh
// …/#tuk=alicante-tours-nl: he sits in that vehicle at once. The word leaves the address, so that a reload gives him the one he has taken since
if (garage.takeHash(location.hash)) history.replaceState(history.state, '', location.pathname + location.search);
dressTuk();
const hud = new DesktopHud(minimap);
let mapOn = loadSetting('minimap', true) !== false;
let gameMode = benchOn ? 'free' : ['free', 'tour', 'arcade'].includes(params.get('mode')) ? params.get('mode') : loadSetting('mode', 'tour');
let tourId = params.get('tour') || loadSetting('tourId', 'short');
if (tourSpec && !tourSpec.tours.some((x) => x.id === tourId)) tourId = tourSpec.tours[0]?.id;
let levelId = params.get('level') || params.get('tour') || loadSetting('arcade.level', 'centre');   // the Crazy Tuk level (?tour= still works: the three tours are levels with the same ids)
if (!levels.some((l) => l.id === levelId)) levelId = levels[0] ? levels[0].id : null;
const levelById = (id) => levels.find((l) => l.id === id) || null;
let tour = null, freeConfirm = -1e9;
// the first-run hint (src/ui/firstRun.js): the countdown waits for "Got it"; then, on a phone, "tap" arrows on the nitro and handbrake buttons for 20 s
let hintHold = false, tapHintsUntil = 0;
const firstRun = createFirstRun({ isPhone: IS_PHONE, onDone: () => { hintHold = false; if (run) { runCountdown = 3.2; arcadeHud.setCountdown(3); } if (touch) { touch.setTapHints(true); tapHintsUntil = clock.t + 23.2; } } });
const helpLayer = createHelpLayer({ isPhone: IS_PHONE, title: () => t('ph.help') });
// Crazy Tuk (docs/plan-arcade.md): the run, its countdown before the start, the sounds and the HTML interface
let run = null, runCountdown = 0, runRestartAt = -1e9;
let hornHeld = false, hornSynth = false;
const smashPop = { n: 0, tips: 0, t: 0 };   // the smashes of the last half second are shown as one line
let frameTag = '';   // what happened in this frame (gate, hit, drift...), for the slow-frame list of the diagnostics
const arcadeSound = new ArcadeSound(horn);
// the CC BY works among the sounds must be credited (name, author, link, licence): a line in the credits at the bottom and in the phone menu
const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Crazy Tuk's one-line facts in the language of the interface (data/tuktuk-os-arcade.json, merged into the places)
const factsOf = (lang) => (tourSpec ? arcadeLines(tourSpec, lang) : null);
const tourTitleOf = (tr) => (BUILTIN_TITLES[tr.id] ? BUILTIN_TITLES[tr.id] : { uk: tr.title || tr.id, en: tr.title_en || tr.title || tr.id });
// data/tour.json (with the data of TukTuk OS merged in) in the language of the interface: the place titles and short texts (title_en, fact_en, ..., i18n.js
// field()), the reviews (reviews_en), the tour titles; the placeholder intro / outro become generic lines
let specMemo = null;   // { lang, spec }: the map asks for the titles every frame
function localizedSpec() {
  if (!tourSpec) return null;
  const lang = getLang();
  if (specMemo && specMemo.lang === lang) return specMemo.spec;
  const places = {};
  const isStub = (v) => !v || /^(ЗАГЛУШКА|PLACEHOLDER)/.test(Array.isArray(v) ? v[0] || '' : v);
  for (const [id, pl] of Object.entries(tourSpec.places)) {
    places[id] = {
      ...pl, title: field(pl, 'title'), fact: field(pl, 'fact') || '', lang: lang === 'uk' || pl[`fact_${lang}`] ? lang : pl.fact_en ? 'en' : 'uk',   // lang: the language the text is really in
      ...(pl.long ? { long: field(pl, 'long') } : {}), ...(pl.questions ? { questions: field(pl, 'questions') } : {}),
    };
  }
  const tours = tourSpec.tours.map((tr) => {
    const stops = tr.route.filter((r) => r.stop).map((r) => places[r.stop] && places[r.stop].title).filter(Boolean).join(', ');
    const intro = isStub(tr.intro) ? t('tour.intro', { stops }) : field(tr, 'intro'), outro = isStub(tr.outro) ? t('tour.outro') : field(tr, 'outro');
    return { ...tr, title: pick(tourTitleOf(tr)), intro, outro };
  });
  specMemo = { lang, spec: { ...tourSpec, places, tours, reviews: field(tourSpec, 'reviews') } };
  return specMemo.spec;
}
const soundAttribution = () => { const a = arcadeSound.attribution; return a.length ? t('credit.sounds') + a.map((x) => `«${esc(x.title)}», ${esc(x.author)}, <a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.license)}</a>`).join('; ') : ''; };
const fullCredit = () => [t('credit.base'), soundAttribution(), t('credit.count')].filter(Boolean).join('<br>');
arcadeSound.init(VERSION).then(() => { placeAttr(); });   // the sound files of assets/audio (manifest.json); none yet = silent
const arcadeHud = createArcadeHud({ onAgain: () => startArcade(), onTour: () => setGameMode('tour'), showSpeed: !IS_PHONE });
const trail = []; let trailLast = null;   // where the tuk-tuk has been during the tour (grey line on the full map)

const buildMs = performance.now() - t0;
console.log(`City built in ${buildMs.toFixed(0)} ms`, cityStats, `collision edges: ${world.edgeCount}`);
// compile the shaders now (loading screen), not in the first frame
if (window.__boot) window.__boot.local = true;   // from here on the start waits for the phone only, not for the network (the watch in index.html)
status('st.shaders', 0.86);
await shown();
const tc0 = performance.now();
renderer.compile(scene, camera);
const compileMs = performance.now() - tc0;
console.log(`Shaders compiled in ${compileMs.toFixed(0)} ms`);
// One throw-away draw of everything (frustum culling off, a 1 x 1 px scissor): the GPU buffers and textures of every
// mesh are uploaded NOW, behind the loading screen, not in the first frame in which the mesh comes into view
// (that was a hitch of several ms on a phone each time a new chunk of the city appeared).
const warmStart = performance.now();
{
  const saved = [];
  scene.traverse((o) => { if (o.isMesh || o.isPoints || o.isLine) { saved.push([o, o.frustumCulled]); o.frustumCulled = false; } });
  renderer.setScissorTest(true); renderer.setScissor(0, 0, 1, 1);
  try { renderer.render(scene, camera); } catch (e) { console.warn(`warm-up draw: ${e.message}`); }
  renderer.setScissorTest(false);
  for (const [o, f] of saved) o.frustumCulled = f;
}
const warmMs = performance.now() - warmStart;
console.log(`Warm-up draw in ${warmMs.toFixed(0)} ms`);

// ---------- input & camera modes ----------
const keys = new KeyboardInput();
const xrIn = new XRInput();
const input = { throttle: 0, brake: 0, steer: 0, handbrake: false, horn: false, nitro: false, reverseDelay: undefined };
let nitroUses = 0, nitroHeld = false; // nitro bursts already handled, the button's last state
// phone, mode "За столом" (docs/plan-phone.md): on-screen controls; none in ?bench (the autopilot drives)
let paused = false, phone = null;
const touch = IS_PHONE && !benchOn ? new TouchControls({
  steer: loadSetting('phone.steer', 'buttons'), gas: loadSetting('phone.gas', 'analog'),
  lookReturn: loadSetting('phone.lookReturn', true) !== false, vibrate: loadSetting('phone.vibrate', true) !== false,
}) : null;
const buzz = (ms) => { if (touch) touch.buzz(ms); };
let camMode = params.get('cam') === 'chase' ? 'chase' : 'cockpit';
let lookYaw = 0, lookPitch = 0, dragging = false, lookIdle = 0, clickAt = null;
let gaze = null;   // after "Take me there": what the camera looks up at, see gazeUp()
renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
renderer.domElement.addEventListener('mousedown', (e) => { if (e.button === 2 || (e.button === 0 && camMode === 'chase')) dragging = true; clickAt = e.button === 0 ? [e.clientX, e.clientY] : null; });
addEventListener('mouseup', (e) => { dragging = false; lookIdle = 0; if (clickAt && e.button === 0 && !touch && Math.hypot(e.clientX - clickAt[0], e.clientY - clickAt[1]) < 6) tapCity(e.clientX, e.clientY); clickAt = null; });
addEventListener('mousemove', (e) => {
  if (!dragging) return;
  if (camMode === 'chase') { [lookYaw, lookPitch] = orbitDrag(lookYaw, lookPitch, e.movementX, e.movementY, 0.005); return; }   // round the tuk-tuk, as in the big driving games
  lookYaw = THREE.MathUtils.clamp(lookYaw - e.movementX * 0.004, -2.9, 2.9); // far enough to see the passengers
  lookPitch = THREE.MathUtils.clamp(lookPitch - e.movementY * 0.004, -1.0, 0.9);
});
renderer.domElement.addEventListener('dblclick', () => { lookYaw = 0; lookPitch = 0; });
addEventListener('keydown', () => horn.unlock(), { once: true });

function setCamMode(mode) {
  camMode = mode;
  if (mode === 'cockpit') {
    cameraHolder.add(camera);
    camera.position.set(0, 0, 0);
    camera.rotation.set(0, 0, 0);
  } else {
    scene.add(camera);
  }
}
setCamMode(camMode);

// Nearest road vertex where the tuk-tuk fits (away from the play-area edge); heading along the road.
function resetToRoad() {
  if (touch) touch.unlockGas();
  if (race) race.tip.reset();
  let best = null, bestD = Infinity;
  const edge = phys.T.edgeZone + 5;
  for (const r of city.roads) {
    if (r.k === 'pedestrian' && r.w < 5) continue;
    const p = r.p;
    for (let i = 0; i < p.length / 2; i++) {
      const x = p[i * 2], z = p[i * 2 + 1];
      const d = (x - phys.x) ** 2 + (z - phys.z) ** 2;
      if (d >= bestD) continue;
      if (x < bounds.minX + edge || x > bounds.maxX - edge || z < bounds.minZ + edge || z > bounds.maxZ - edge) continue;
      const j = i < p.length / 2 - 1 ? i + 1 : i - 1;
      let dx = p[j * 2] - x, dz = p[j * 2 + 1] - z;
      if (j < i) { dx = -dx; dz = -dz; }
      let h = Math.atan2(-dx, -dz);
      // a two-way street: face the way the tuk-tuk was going (a crash reset keeps the direction of travel)
      if (!r.o && Math.cos(h - phys.heading) < 0) h += Math.PI;
      if (phys.fits(x, z, h)) { best = { x, z, h }; bestD = d; }
    }
  }
  if (best) phys.teleport(best.x, best.z, best.h);
  cab.snap = true; chaseInit = false; // no swing of the cab or the chase camera after the jump
  if (tour) tour.onReset();
}

// ---------- dashboard messages ----------
let flashText = '', flashT = 0, flashColor = '#ffd166';
function flash(text, seconds = 2, color = '#ffd166') { flashText = text; flashT = seconds; flashColor = color; dashTimer = 0; }

// ---------- tour control ----------
function startTour() {
  if (!tourSpec || !graph) { tour = null; flash(tourError || t('msg.tourUnavailable'), 5, '#ff7a5c'); return false; }
  try { tour = new Tour(localizedSpec(), city.tour, graph, tourId); } catch (e) {
    tour = null; tourError = `Тур: ${e.message}`; flash(tourError, 6, '#ff7a5c'); console.warn(tourError); return false;
  }
  const cands = tour.spawnCandidates();
  const spawn = cands.find((c) => phys.fits(c.x, c.z, c.heading)) || cands[0];
  phys.teleport(spawn.x, spawn.z, spawn.heading);
  trail.length = 0; trailLast = null;
  tourists.setup(tour.group, tour.groupPos, tour.groupFacing);
  tourists.live = false; tourists.visible = true; driver.setLook('taxi');
  lookYaw = 0; lookPitch = 0;
  if (touch) touch.resetLook();
  return true;
}
// ---------- Crazy Tuk ----------
let trialLevel = null;   // the level of the editor's test drive (not a record run): restarts replay it until another level is chosen
let driveG = null;
const getDrive = () => driveG || (driveG = driveGraph(city, driveDropped));   // the streets a tuk-tuk can drive (for the stay-on-road levels)
const arcadeBestKey = () => `arcade.best.${run ? run.level.id : levelId}${garage.cls ? '.c' + garage.cls : ''}`;   // a faster class has records of its own
function startArcade() {
  if (raceCfg && raceCfg.live && raceCfg.on) { flash(t('live.noRestart'), 2.5, '#ffd166'); return true; }   // a live race waits for nobody
  if (!tourSpec || !graph) { flash(tourError || t('msg.tourUnavailable'), 5, '#ff7a5c'); return false; }
  const level = raceCfg ? raceCfg.level : trialLevel || levelById(levelId);
  if (!level) { flash(t('msg.levelNotFound'), 5, '#ff7a5c'); return false; }
  try { run = new Arcade(level, { places: city.tour.places, spec: localizedSpec(), graph, drive: level.type === 'stay-on-road' ? getDrive() : null }, { facts: factsOf(getLang()), useRoute: false }); run.trial = !!trialLevel && !raceCfg; if (!raceCfg) run.estimatePar(); } catch (e) {
    run = null; flash(`${t('ph.crazy')}: ${e.message}`, 6, '#ff7a5c'); console.warn(e); return false;
  }
  tour = null; tourists.dispose();
  runCls = raceCfg ? raceCfg.cls : garage.cls; phys.T = offroad(tuned(ARCADE, garage.ups, runCls), garage.style.car);
  run.offroad = tuk.car === 'monster';   // no fine for leaving the street
  const back = run.start.back && run.start.back.length ? run.start.back.map(([x, z, heading]) => ({ x, z, heading })) : [{ x: city.start.x, z: city.start.z, heading: city.start.heading }];
  const spawn = back.find((c) => phys.fits(c.x, c.z, c.heading)) || back[0];
  phys.teleport(spawn.x, spawn.z, spawn.heading);
  if (raceCfg && raceCfg.live) {   // everybody in the own place of the grid
    raceCfg.on = true; const g = GRID[raceCfg.order.findIndex((p) => p.id === live.you) - 1], c = Math.cos(spawn.heading), n = Math.sin(spawn.heading);
    if (g && phys.fits(spawn.x + c * g[0] - n * g[1], spawn.z - n * g[0] - c * g[1], spawn.heading)) phys.teleport(spawn.x + c * g[0] - n * g[1], spawn.z - n * g[0] - c * g[1], spawn.heading);
  }
  phys.nitro.charge = 0.7; phys.nitro.free = 0; phys.hit = null;
  trail.length = 0; trailLast = null;
  cab.snap = true; chaseInit = false;
  if (camMode !== 'chase' && !inVR) setCamMode('chase');
  lookYaw = 0; lookPitch = 0; if (touch) { touch.resetLook(); touch.setArcade(true); touch.setAutoGas(!manualGas()); }
  runCountdown = 3.2;
  setupRace(); setupPicks();
  arcadeHud.hideSummary(); arcadeHud.show(true); arcadeHud.setCountdown(3);
  firstRun.hide(); hintHold = false;
  if (!inVR && !title.isOpen && !trialLevel && !(raceCfg && raceCfg.live) && firstRun.due(params)) { hintHold = true; arcadeHud.setCountdown(null); if (touch) touch.releaseAll(); firstRun.show(); }   // once per device, before the countdown
  arcadeSound.setOn(true); arcadeSound.setSection('menu');
  { const fx = -Math.sin(phys.heading), fz = -Math.cos(phys.heading); tourists.setup(2, [phys.x, phys.z], [fx, fz], 2); tourists.live = true; driver.setLook('racer'); tourists.seatAll(); tourists.visible = true; }   // two passengers on the back seat who feel the ride
  if (params.get('smash') !== '0') {
    if (!smash) smash = new Smashables(scene, groundY);
    const frac = parseFloat(params.get('smash')), all = arcadeSmash[run.level.smash || run.level.id] || [];   // ?smash=0.5: half of the things (the frame-rate test: fewer or none)
    smash.load(frac > 0 && frac < 1 ? all.filter((_, i) => (i * frac) % 1 < frac) : all); smash.enable(true); smash.reset();
  }
  if (!arcadeFx) { arcadeFx = new ArcadeFx(scene); arcadeFx.precompile(renderer, scene, camera); }   // compile the shaders now, not in the middle of the first drift
  arcadeFx.enable(true); arcadeFx.setGate(run, groundY);
  updateBestLabel();
  return true;
}
function leaveArcade() {
  trialLevel = null; firstRun.hide(); hintHold = false; if (touch) touch.setTapHints(false);
  picks = null; if (!run) return;
  race = null; raceCfg = null; phys.down = false; rivals.clear(); raceUi.hud(false);
  run = null; phys.hit = null; phys.nitro.charge = 1; phys.nitro.active = false;
  arcadeHud.show(false); arcadeSound.setOn(false);
  tourists.live = false; tourists.dispose(); driver.setLook('taxi');
  if (smash) smash.enable(false);
  if (arcadeFx) arcadeFx.enable(false);
  if (touch) touch.setArcade(false);
  if (camMode === 'chase' && !IS_PHONE) setCamMode('cockpit');
  chaseInit = false; cab.snap = true;
}
// ---------- races and the garage (0.21.0): src/game/race.js, rivals.js, ghost.js, src/vehicle/style.js, src/ui/raceUi.js ----------
const coinTune = new CoinTune(); let picks = null, freePicks = null, runCls = 0;   // the things on the road of this run / of the free ride; the class of the tuk-tuk in this run
const pickView = new PickupsView(scene, groundY); pickView.onArrive = (k, color) => { if (!foot.on) tuk.pulse(color, k === 'coin' ? 0.7 : 1.4); }; tourists.bits = pickView.bits;
const roomy = (x, z) => world.penetration(x, z, 1) === 0;
// along the race's line; in Crazy Tuk along the shortest way through the gates (the player may take another one)
function setupPicks() {
  coinTune.rows.clear();
  const way = race ? race.line.pts : (graph.routeVia([[phys.x, phys.z], ...run.gates.map((g) => g.p)]) || { pts: null }).pts;
  picks = way && way.length > 1 ? new Pickups([way], { free: roomy, guard: race ? 'shield' : 'time' }) : null;
}
// the free ride: on every street wide enough
function freeRidePicks() {
  if (!freePicks) freePicks = new Pickups(city.roads.filter((r) => r.k !== 'pedestrian' && r.w >= 5).map((r) => Array.from({ length: r.p.length / 2 }, (_, i) => [r.p[i * 2], r.p[i * 2 + 1]])), { free: roomy, guard: null, again: true });
  return freePicks;
}
// the calm tuk-tuk only for the headset (comfort) and, faster than before, for the guided tour; the free ride drives the garage's own (0.25.0)
let freeT = { key: '', T: null };
function calmProfile() {
  if (inVR || benchOn) return TUNING; if (gameMode === 'tour') return TOURING;
  const key = JSON.stringify([garage.ups, garage.cls, garage.style.car]); if (key !== freeT.key) freeT = { key, T: offroad(tuned(ARCADE, garage.ups, garage.cls), garage.style.car) }; return freeT.T;
}
let freeEuro = 0;   // € found in the free ride, paid into the garage now and then
function takePicks(dt) {
  const P = run ? picks : gameMode === 'free' && !inVR && !benchOn && !title.isOpen ? freeRidePicks() : null;
  if (P && (!run || run.state === 'running')) {
    const got = P.update(dt, foot.on ? (foot.walker.above < 2.5 ? foot.walker : { x: 1e6, z: 1e6 }) : phys, race ? race.s : null); if (race) race.shield = P.shield;
    for (const it of got) {
      pickView.take(it, foot.on ? foot.walker : tuk.group.position); feed(phys.nitro, it.k); if (it.k !== 'coin') buzz(45);
      if (it.k === 'coin') { if (run) run.pocket += PICK.coin.eur; else { freeEuro += PICK.coin.eur; coinHint(); } const n = run || stories.hints ? coinTune.take(it.row, clock.t) : -1; if (n >= 0) { arcadeSound.play('coin', { variant: n }); buzz(8); } continue; }   // one strum for a whole row; with the bell off the free ride is silent
      if (it.k === 'time') run.timeLeft += PICK.time, arcadeHud.bonusTime(PICK.time);
      const text = t('pick.' + it.k), secs = it.k === 'magnet' ? 3.5 : 1.5, color = { nitro: '#7fd6ff', super: '#ff8a5c', magnet: '#c9a2ff' }[it.k] || '#8ff0b4';
      if (run) arcadeHud.pop(text, color); else flash(text, secs, color);
      arcadeSound.play(it.k === 'super' ? 'combo' : 'gate.good', {}, 0.1); if (it.k === 'super') driver.cheer();
    }
  } else if (P && run) P.update(0, { x: 1e6, z: 1e6 });
  if (P && run && run.state === 'ready') { P.reset(); P.update(0, phys, race ? race.s : null); if (P.count) P.reset(); }
  if (freeEuro >= 10 || (freeEuro && gameMode !== 'free')) { garage.earn(freeEuro); freeEuro = 0; }
  return P;
}
// what the coins are for: said at the first coin of a free ride, a few times on a device
let coinTold = false;
function coinHint() { if (coinTold || flashT > 0) return; coinTold = true; const n = loadSetting('coin.told', 0) || 0; if (n >= 3) return; saveSetting('coin.told', n + 1); flash(t('pick.coins', { v: euroWhole(garage.wallet + freeEuro) }), 4.5); }
const picksNow = () => (run ? picks : freePicks);
const effects = () => [phys.nitro.free > 0 && `🔥${Math.ceil(phys.nitro.free)}`, picksNow() && picksNow().magnet > 0 && `🧲${Math.ceil(picksNow().magnet)}`, picksNow() && picksNow().shield > 0 && `⛱${Math.ceil(picksNow().shield)}`].filter(Boolean).join(' ');
// the help in the corners: the auto-gas slows down for them by itself; the nitro switches it off
const cornerHelp = () => loadSetting('race.help', true) !== false;
let race = null, raceCfg = null, raceRec = null, raceLast = null;   // raceCfg: { level, ghost } while the mode is on; raceLast: the ghost of the player's last finished race
const rivals = new Rivals(scene, groundY), raceLines = new Map();
let raceTrack = raceTracks.some((l) => l.id === loadSetting('race.track', '')) ? loadSetting('race.track', '') : raceTracks[0] && raceTracks[0].id;
let raceLevel = ['easy', 'normal', 'hard'].includes(loadSetting('race.level', '')) ? loadSetting('race.level', '') : 'easy';
const BOTS = [   // who drives which recording: the slowest starts first
  { name: 'Paco', driver: 'beginner', style: { body: 2, roof: 1, livery: 5, neon: 0, topper: 2, rims: 4 } },
  { name: 'Lola', driver: 'normal', style: { body: 3, roof: 2, livery: 1, neon: 2, topper: 0, rims: 1 } },
  { name: 'Vicente', driver: 'pro', style: { body: 7, roof: 3, livery: 3, neon: 4, topper: 3, rims: 2 } },
].map((b) => ({ ...b, style: cleanStyle(b.style) }));
let raceGhost = decodeGhost((/[#&]r=([\w-]+)/.exec(location.hash) || [])[1]);   // the page was opened from a friend's challenge
if (raceGhost && !raceTracks.some((l) => l.id === raceGhost.track)) raceGhost = null;
const trackOf = (id) => raceTracks.find((l) => l.id === id);
function setupRace() {
  race = null; rivals.clear(); raceUi.hud(!!raceCfg); if (!raceCfg) return;
  const id = raceCfg.level.id, bots = raceBots[id][runCls], ghost = raceCfg.ghost, lineId = `${id}@${runCls}`;
  if (!raceLines.has(lineId)) raceLines.set(lineId, new RaceLine(decodeGhost(bots.pro).pts, run.gates));
  const list = raceCfg.live ? raceCfg.order.filter((p) => p.id !== live.you).map((p) => ({ name: liveName(p), style: p.style, id: p.id, kind: 'live', remote: () => (live ? live.remote(p.id) : null) })) : BOTS.slice(ghost ? 1 : 0).map((b) => ({ ...decodeGhost(bots[b.driver]), name: b.name, style: b.style, kind: 'bot' }));   // with a friend: the friend and two bots
  if (ghost) list.unshift({ ...ghost, name: ghost.name || '?', kind: 'friend' });
  race = new Race(run, raceLines.get(lineId), list, { fast: CLASSES[runCls].cruise / CLASSES[0].cruise, difficulty: raceLevel, name: garage.name, free: roomy });
  if (raceCfg.live) race.onKnock = (to, d) => live && live.say({ t: 'hit', to, vx: d.vx, vz: d.vz, w: d.w });
  raceRec = new Recorder(); rivals.setup(race.rivals); rivals.update(0, camera.position);
}
function startRace(ghost = null) {
  const level = trackOf(ghost ? ghost.track : raceTrack); if (!level) { flash(t('race.unavailable'), 4, '#ff7a5c'); return; }
  raceUi.close(); raceCfg = { level, ghost, cls: ghost ? ghost.cls : garage.cls }; play('race', { isTrusted: true });
}
function finishRace() {
  count('end'); const tips = run.result.tips, r = race.finish(), key = raceKey(run.level.id, runCls), best = loadSetting(key, null), record = !best || r.time < best;
  raceRec.end(phys.x, phys.z, phys.heading);
  raceLast = { track: run.level.id, cls: runCls, name: garage.name, style: garage.style, ups: garage.ups, time: r.time, pts: raceRec.pts };
  garage.earn(tips + r.prize); if (record) saveSetting(key, r.time);
  if (record) { sendBest(); r.medal = giveMedal(run.level.id, runCls, r.time); }
  if (raceCfg.live) {
    livePaid = null; Object.assign(liveCfg, { result: r, tips, record });
    if (live) { live.say({ t: 'fin', time: r.time, missed: r.missed }); liveResult(true); } else raceUi.result(r, { title: levelTitle(run.level, getLang()), tips, record });
    return;
  }
  if (r.place === 1) driver.cheer();
  raceUi.result(r, { title: levelTitle(run.level, getLang()), tips, record });
}
// a knock, a cut-off, somebody on the side: the texts, the sounds, the nitro
function raceEvent(ev) {
  if (ev.nitro) phys.nitro.charge = Math.min(1, phys.nitro.charge + ev.nitro);
  const near = ev.x === undefined ? 0 : Math.max(0, 1 - Math.hypot(ev.x - phys.x, ev.z - phys.z) / 60);
  if (ev.type === 'hit') { arcadeSound.hit(ev.closing * 1.4); buzz(40 + Math.min(120, ev.closing * 14)); driver.hit(Math.min(1, ev.closing / 8)); passengers('gasp', 2.5); if (ev.closing > 2.5) arcadeHud.pop(t('race.bump', { n: ev.name }), '#ffb36b'); if (arcadeFx) arcadeFx.sparks(ev.x, groundY(ev.x, ev.z) + 0.7, ev.z, ev.closing); }
  else if (ev.type === 'cut') arcadeHud.pop(t('race.cut', { n: ev.name }), '#9fe0ff');
  else if (ev.type === 'wall') { if (near > 0) arcadeSound.play('hit.medium', { gain: near }, 0.2); }
  else if (ev.type === 'fell' && ev.me) { arcadeSound.play('hit.heavy', {}, 0.2); buzz(220); passengers('gasp', 0); arcadeHud.flashText(t('race.fell'), '#ff7a5c'); }
  else if (ev.type === 'fell') { if (near > 0) arcadeSound.play('hit.heavy', { gain: near }, 0.2); if (ev.mine) { arcadeHud.flashText(t('race.knocked', { n: ev.name, v: euroWhole(RACE.knockPrize) }), '#ffd166'); driver.cheer(); passengers('laugh'); } }
}

// ---------- the championship (0.24.0): src/game/champ.js, the common table: server/board.js ----------
// every class has its own times, medals and rating. best2: since 0.25.0 (longer nitro, things on the road) the older times cannot be compared
function raceKey(id, cls) { return `race.best2.${id}@${cls}`; }
const champRefs = CLASSES.map((_, cls) => Object.fromEntries(raceTracks.map((l) => [l.id, Object.fromEntries(['beginner', 'normal', 'pro'].map((k) => [k, decodeGhost(raceBots[l.id][cls][k]).time]))])));
const champ = (cls = garage.cls) => standing(Object.fromEntries(raceTracks.map((l) => [l.id, loadSetting(raceKey(l.id, cls), null)])), champRefs[cls]);
// a better medal than before on this track: its money once; returns the medal or null
function giveMedal(id, cls, time) {
  const had = loadSetting('champ.medals2', {}) || {}, k = `${id}@${cls}`, m = medal(time, champRefs[cls][id]), old = had[k] || null; if (!m || (old && MEDALS.indexOf(m) >= MEDALS.indexOf(old))) return null;
  garage.earn(MEDAL_PRIZE[m] - (old ? MEDAL_PRIZE[old] : 0)); saveSetting('champ.medals2', { ...had, [k]: m });
  if (champ(cls).medals.gold === raceTracks.length) saveSetting('garage.gold', true);
  return { id: m, eur: MEDAL_PRIZE[m] - (old ? MEDAL_PRIZE[old] : 0) };
}
// the common table is joined by the player's own choice; the key stays on this device and is the only thing that ties the times to the player
const boardUrl = () => (liveUrl ? liveUrl.replace(/^ws/, 'http') + '/board' : null);
const boardKey = () => { let k = loadSetting('board.key', ''); if (!k) { k = crypto.randomUUID(); saveSetting('board.key', k); } return k; };
async function boardPost(o) { const r = await fetch(boardUrl(), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ key: boardKey(), ...o }) }); return r.json(); }
// the recordings of the own best times wait here until the server has them
async function sendBest() {
  const g = { ...raceLast, name: garage.name }; saveSetting(`race.bestRun2.${g.track}@${g.cls}`, encodeGhost(g));
  if (boardUrl() && loadSetting('board.on', false)) await sendAll([`${g.track}@${g.cls}`]);
}
async function sendAll(ids = raceTracks.flatMap((l) => CLASSES.map((_, c) => `${l.id}@${c}`))) {
  let out = { ok: true };
  try { for (const id of ids) { const g = decodeGhost(loadSetting(`race.bestRun2.${id}`, '')); if (!g) continue; const r = await boardPost({ code: encodeGhost({ ...g, name: garage.name, style: garage.style }) }); if (r.id) saveSetting('board.id', r.id); if (!r.ok) out = r; } } catch { out = { ok: false, why: 'net' }; }
  return out;
}

// ---------- live races by a room code (0.23.0): src/game/live.js here, server/ there ----------
// the server's address: this page's own host when the server serves it, else data/races/index.json "live"; ?live=ws://localhost:8787 for tests
const liveUrl = (() => { const q = params.get('live'); if (q && /^ws:\/\/(localhost|127\.0\.0\.1|game\.local)(:\d+)?$/.test(q)) return q; return /\.workers\.dev$/.test(location.host) ? `wss://${location.host}` : raceServer; })();
startCount({ url: liveUrl ? liveUrl.replace(/^ws/, 'http') + '/count' : null, params, phone: IS_PHONE, version: VERSION, test: params.has('live') }); const pace = new Pace();
startCrowd({ url: liveUrl, show: (c) => title.setCrowd(c) });
let live = null, liveCfg = null, livePaid = null;   // liveCfg: the raceCfg of the live race on the screen; livePaid: { race, eur } the prize already given
let liveCode = liveUrl ? cleanCode((/[#&]k=[A-Za-z0-9]+/.exec(location.hash) || [])[0]) : null;   // the page was opened from an invitation
let liveTown = liveUrl ? +(/[#&]t=([1-9])\b/.exec(location.hash) || [])[1] || 0 : 0;   // the page was opened from an invitation into the common town
const liveRacing = () => !!(live && liveCfg && raceCfg === liveCfg && run && race);
const liveName = (p) => p.name || t('live.player', { n: p.id });
function openRoom(code) {
  if (live) live.leave();
  liveCode = null; livePaid = null;
  const me = () => ({ name: garage.name, style: garage.style, ups: garage.ups }), hear = (what, d) => { if (live === room) liveEvent(what, d); };
  const room = live = code === 'bot' ? new LocalRoom(me, hear, { route: (a, b) => (graph.routeVia([a, b]) || { pts: null }).pts, where: (id) => city.tour.places[id].p, bot: BOTS[1] }) : new LiveRoom(liveUrl, me, hear);
  if (code === 'bot') { /* nobody to call */ } else if (code) room.join(code); else room.create();
  raceUi.lobby();
}
function liveEvent(what, d) {
  if (what === 'emo') { if (live.inTown) { if (mission && mission.free) mission.said(d.from, `${TOWN.say[d.i][0]} ${t('town.say.' + TOWN.say[d.i][1])}`); return; } raceUi.emote(d.from, d.i); return; }
  if (what === 'fare') { if (fares && fares.town) { mission.lend(); fares.take(d.i); } return; }
  if (what === 'hit') { if (!liveRacing()) return; const q = race.struck(d.from, d, phys); if (q) { phys.shove(q.push); raceEvent(q.hit); } return; }
  if (what === 'end') { live = null; if (mission && !mission.over) { mission.over = true; if (!title.isOpen) goHome(true); } if (race) for (const r of race.rivals) if (r.live) r.gone = true; if (d) { flash(t('live.end.' + d), 5, '#ff7a5c'); } if (raceUi.lobbyOpen) raceUi.openMenu(d); return; }
  const v = live.view; if (!v) { raceUi.lobby(true); return; }
  if (v.mode === 'town') { if (mission) { mission.heard(v); townUi.refresh(); } else if (v.players.some((p) => p.id === live.you)) startTown(); return; }
  const me = v.players.find((p) => p.id === live.you);
  if (v.mode === 'mission') {
    if (v.state === 'race' && me && me.in && !(mission && mission.race === v.race)) startMission(); else if (mission) mission.heard(v);
    raceUi.lobby(true); return;
  }
  if (v.state === 'race' && me && me.in && me.time == null && !(liveCfg && liveCfg.race === v.race)) { startLive(v); return; }
  if (liveRacing() && liveCfg.race === v.race) {
    for (const r of race.rivals) { const p = v.players.find((x) => x.id === r.id); r.gone = !p || !p.in || p.off; if (p && p.time != null && r.finished == null) r.finished = p.time; }
    if (run.done) liveResult(); else if (v.state === 'lobby') { flash(t('live.timeUp'), 4, '#ffd166'); goHome(true); raceUi.lobby(); }
  }
  raceUi.lobby(true);   // redraws an open lobby only
}
function startLive(v) {
  const level = trackOf(v.track); if (!level) { live.leave('track'); return; }
  raceUi.close(); if (fullMap.isOpen) fullMap.close(); if (phone) phone.closeMenu(); paused = false;
  raceCfg = liveCfg = { level, live: true, cls: cleanClass(v.cls), race: v.race, order: v.players.filter((p) => p.in) }; play('race', { isTrusted: true });
}
// ---------- the common mission of a room (0.33.0): src/game/mission.js (the rules), missionRun.js (this player) ----------
let mission = null;
function startMission() {
  raceUi.close(); if (fullMap.isOpen) fullMap.close(); if (phone) phone.closeMenu(); paused = false; liveCfg = null; play('mission', { isTrusted: true });
}
// ---------- the common town (0.36.0): src/game/townRules.js (the rules), townRun.js (this player), server/town.js ----------
let townView = null;
const townNick = () => { let n = loadSetting('town.nick', 0); if (!n || cleanNick(n) !== n) saveSetting('town.nick', n = makeNick()); return n; };
const townName = (p) => (p.bot ? t('mis.bot', { n: nickText(p.nick) }) : nickText(p.nick)), bodyColor = (s) => `#${STYLE.body[s.body][1].toString(16).padStart(6, '0')}`;
function openTown(no = 1) {
  if (live) live.leave(); liveCode = null; liveTown = 0;
  const me = () => ({ nick: townNick(), style: garage.style, ups: garage.ups }), hear = (what, d) => { if (live === room) liveEvent(what, d); };
  const room = live = liveUrl ? new TownRoom(liveUrl, me, hear) : new LocalTown(me, hear, { route: (a, b) => (graph.routeVia([a, b]) || { pts: null }).pts, where: (id) => city.tour.places[id].p, bots: BOTS });
  room.inTown = true; if (!room.local) { room.join(no); raceUi.lobby(); }
}
function startTown() { raceUi.close(); if (fullMap.isOpen) fullMap.close(); if (phone) phone.closeMenu(); paused = false; liveCfg = null; play('town', { isTrusted: true }); }
// gives a link away: 'shared' | 'copied' | the link itself when neither works
async function giveLink(text, hash) {
  const url = shareUrl(hash);
  if (IS_PHONE && navigator.share) { try { await navigator.share({ text, url }); return 'shared'; } catch (e) { if (e.name === 'AbortError') return 'shared'; } }
  try { await navigator.clipboard.writeText(`${text} ${url}`); return 'copied'; } catch { return url; }
}
const shareTown = () => giveLink(t('town.shareText'), `#t=${live.no}`);
const townUi = createTownUi({
  say: (i) => live && live.say({ t: 'say', i }), invite: shareTown, get canInvite() { return !!live && !live.local; },
  people: () => (live && live.inTown && live.view ? live.view.players.map((p) => ({ name: townName(p), color: bodyColor(p.style), me: p.id === live.you, off: p.off, n: live.view.round ? live.view.round.done.filter((d) => d === p.id).length : 0 })) : []),
});
function townHud() {
  const a = mission.aim, S = mission.state, n = S.jobs.length, done = n - S.left, gifts = mission.round.kind === 'gifts', walk = foot.on, me = walk ? foot : phys;
  const text = mission.phase === 'run' ? (!a ? (fares && fares.busy ? '' : t(gifts ? 'town.none' : 'mis.wait')) : gifts ? t('town.gift', { v: mission.g.title(a.id) }) : walk ? t('town.needTuk') : t(a.carry ? 'mis.to' : 'mis.from', { v: mission.g.title(a.id) }) + (mission.near && Math.abs(phys.forwardSpeed) > MISSION.stop ? ' · ' + t('mis.stop') : '')) : mission.phase === 'wait' ? t('town.next', { v: t('town.' + mission.round.kind) }) : t('town.rest');
  arcadeHud.update({ timeLeft: mission.left, clock: null, pocket: mission.earned, stake: 0, combo: 1, effects: effects(), kmh: (walk ? foot.walker.speed : phys.forwardSpeed) * 3.6, card: null, off: false, gateIndex: done - 1, gateCount: n, gateTitle: text, gateDist: a ? Math.hypot(a.x - me.x, a.z - me.z) : null });
}
function beginMission() {
  const spec = localizedSpec(), town = live.inTown; if (town && !townView) townView = new TownView(scene, groundY, real ? 0.34 : 0);
  const lend = { places: city.tour.places, title: (id) => (id === MISSION.port ? t('mis.port') : ((spec && spec.places[id] && spec.places[id].title) || city.tour.places[id].name).split(/ — |, /)[0]), name: town ? townName : (p) => (p.bot ? t('mis.bot', { n: p.name }) : liveName(p)), phys, tourists, rivals, groundY, on: missionEvent };
  mission = town ? new TownRun(live, { ...lend, view: townView, foot, busy: () => !!fares && fares.busy, color: (s) => STYLE.body[s.body][1] }) : new MissionRun(live, lend); townUi.show(town);
  if (!arcadeFx) { arcadeFx = new ArcadeFx(scene); arcadeFx.precompile(renderer, scene, camera); }
  arcadeFx.enable(true); missionAim = ''; phys.nitro.charge = 0.7; phys.nitro.free = 0; trail.length = 0; trailLast = null; cab.snap = true; chaseInit = false; if (camMode !== 'chase' && !inVR) setCamMode('chase');
  lookYaw = 0; lookPitch = 0; if (touch) touch.resetLook(); driver.setLook('racer'); arcadeHud.hideSummary(); arcadeHud.show(true); missionHud();
}
function endMission() {
  if (!mission) return; mission.end(); mission = null; townUi.show(false); arcadeHud.show(false); arcadeHud.setCountdown(null); driver.setLook('taxi'); if (arcadeFx) arcadeFx.enable(false);
}
// ---------- people on the street who want a tour (0.39.0): src/game/fares.js; in the free ride and in the common town ----------
let fares = null, fareHud = false, fareCard = null;
const offerUi = createOfferUi({ isPhone: IS_PHONE, onAnswer: (ok) => { buzz(20); if (!ok) faresOffHint(); if (fares && fares.answer(ok)) return; if (mission && mission.free) mission.answer(ok); }, onSwitch: () => { buzz(15); setFaresOn(!faresOn); }, onHaggle: () => { buzz(12); if (fares) { fares.haggle(); fareSaid = ''; } }, onTurn: (d) => { buzz(6); if (fares) fares.turn(d); }, onName: () => { buzz(20); if (fares) fares.name(); } });
let fareSaid = '';   // what the people answered to his price
// the tours switched off (0.99.0): he only wants to drive about, so nobody waits at the kerb and nobody asks; a tour already begun goes on. Kept on the device
let faresOn = loadSetting('fares.on', true) !== false, faresAgain = false;
function setFaresOn(on) {
  faresOn = !!on; saveSetting('fares.on', faresOn); faresAgain = faresOn; if (!faresOn) { endFares(); saveSetting('fares.told', 9); }
  if (!title.isOpen) flash(t(faresOn ? 'fare.switchOn' : 'fare.switchOff'), 4);
}
// he says no to somebody: the first few times the line tells him that there is a switch
function faresOffHint() { const n = loadSetting('fares.told', 0) || 0; if (n >= 3) return; saveSetting('fares.told', n + 1); flash(t('fare.switchHint'), 4.5); }
function offerFrame() {
  const o = fares && !paused && (fares.offer || (fares.yes != null && fares.groups.get(fares.yes))); 
  if (!o) {   // in the common town the people of the ship ask too: nobody gets in by himself
    const a = faresOn && mission && mission.free && !mission.over && !paused && mission.offer; offerUi.set(a ? { title: t('fare.ship'), text: t('fare.shipTo', { v: mission.g.title(mission.state.jobs[a.i].to) }) } : null); return;
  }
  if (!mission) flashT = 0;   // the hint gives way to the card
  const yes = fares.yes != null, K = FARE.kinds[o.kind], h = o.h, v = euroWhole(h.offer), talk = fares.talk != null;
  offerUi.set({ yes, title: yes ? t('fare.wait', { v }) : talk ? fareSaid || t('fare.say') : t('fare.ask', { v }), text: yes ? t(fares.still ? 'fare.coming' : 'fare.closer') : talk ? t(h.last ? 'fare.lastWord' : 'fare.now', { v }) : t('fare.what.' + o.kind, { n: K.stops }), take: v, haggle: true, talk: talk ? { ask: euroWhole(h.ask), firm: h.firm } : null });
}
// a tap on the people themselves (or on the sign over them) = yes
function tapFare(px, py) {
  if (!fares || foot.on || inVR) return false; let best = 0, seed = null;
  for (const [s, q] of fares.groups) {
    const gy = groundY(...q.pos), a = tmpV.set(q.pos[0], gy, q.pos[1]).project(camera); if (a.z > 1) continue; const x = (a.x + 1) / 2 * innerWidth, y0 = (1 - a.y) / 2 * innerHeight; const b = tmpV.set(q.pos[0], gy + 3, q.pos[1]).project(camera), y1 = (1 - b.y) / 2 * innerHeight;
    const h = Math.max(24, y0 - y1), d = Math.hypot(q.pos[0] - phys.x, q.pos[1] - phys.z); if (d < FARE.wave && Math.abs(px - x) < Math.max(34, h * 0.6) && py > y1 - 20 && py < y0 + 20 && 1 / d > best) { best = 1 / d; seed = s; }
  }
  return seed != null && fares.answer(true, seed);
}
// the finger on the city: the people who want a tour first, then a monument, a house, a sign with its story
const tapCity = (px, py) => tapFare(px, py) || stories.tap(px, py);
if (touch) touch.hooks.tap = tapCity;
function endFares() { offerUi.set(null); if (!fares) return; fares.end(); fares = null; if (fareHud) { fareHud = false; if (!mission) { arcadeHud.show(false); if (arcadeFx) arcadeFx.enable(false); } } }
const indoorsAt = (x, z) => city.buildings.some(({ p }) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c; });   // inside the outline of a building
function fareFrame(dt) {
  const on = gameMode === 'free' && !run && !tour && !inVR && !benchOn && !title.isOpen && (!mission || (mission.free && !mission.over)); offerUi.toggle(on && !(fares && fares.busy), faresOn); if (!on) { endFares(); return; }
  if (!faresOn) { offerFrame(); return; }   // nobody at the kerb; in the common town the card of the ship's people stays away too
  if (!fares) {
    if (!arcadeFx) { arcadeFx = new ArcadeFx(scene); arcadeFx.precompile(renderer, scene, camera); }
    fares = new Fares({ places: city.tour.places, phys, tourists, group: () => new Tourists(scene, tuk.group, SEATS, groundY), sign: fareSign, fits: (x, z) => world.penetration(x, z, 0.7) === 0 && !indoorsAt(x, z), on: fareEvent },
      mission ? { list: () => (live && live.view && live.view.fares) || [], hail: (i) => live && live.say({ t: 'hail', i }) } : null);
    if (!mission && !faresAgain) { flash(t('fare.hint'), 5); if (camMode === 'cockpit') setCamMode('chase'); }   // from behind the people at the kerb are seen
  }
  faresAgain = false; const me = foot.on ? { x: foot.x, z: foot.z } : phys; fares.frame(dt, me, !mission || mission.idle, !foot.on); offerFrame();
  const show = !!fares && !!fares.tour; if (show !== fareHud) { fareHud = show; missionAim = '-'; if (!mission) { arcadeHud.setCountdown(null); arcadeHud.show(show); arcadeFx.enable(show); } }
}
const fareSign = (f, euro) => { const s = label(t('fare.sign.' + f.kind, { v: euroWhole(euro) }), true); s.scale.multiplyScalar(1.7); return s; };
const placeName = (id) => { const sp = localizedSpec(), p = sp && sp.places[id]; return ((p && p.title) || city.tour.places[id].name || id).split(/ — |, | \(| \/ /)[0]; };
function fareDash() {
  const R = fares.tour, a = fares.aim, me = foot.on ? foot : phys, v = Math.abs(phys.forwardSpeed), d = a ? Math.hypot(a.x - me.x, a.z - me.z) : null, slow = a && fares.near && v > FARE.stop ? ' · ' + t('mis.stop') : a && !a.carry && d < 70 && v > FARE.slow ? ' · ' + t('fare.slow') : '';
  arcadeHud.update({ timeLeft: R.left, clock: null, pocket: R.euro * R.seen / R.stops.length, stake: 0, combo: 1, effects: effects(), kmh: phys.forwardSpeed * 3.6, card: fareCard && fareCard.until > clock.t ? fareCard : null, off: false, gateIndex: R.at, gateCount: R.stops.length,
    gateTitle: R.boarding ? t('fare.boarding') : R.late ? t('fare.late') : foot.on ? t('town.needTuk') : t(a.carry ? 'fare.last' : 'fare.show', { v: placeName(a.id) }) + slow, gateDist: d });
}
function fareEvent(ev) {
  if (ev.type === 'near') { arcadeSound.play('tourist.cheer', { gain: 0.5, rate: 0.92 + Math.random() * 0.16 }, 5); buzz(25); }   // they call him; the card says the rest
  else if (ev.type === 'price') { fareSaid = t(ev.how === 'last' ? 'fare.r.last' : 'fare.r.more'); arcadeSound.play('gate.ok'); buzz(25); }
  else if (ev.type === 'walk') { const s = t('fare.r.gone'); arcadeSound.play('fare.no'); buzz(60); if (mission) arcadeHud.pop(s, '#ff9f7c'); else flash(s, 3.5); }
  else if (ev.type === 'yes') { arcadeSound.play('gate.good'); driver.cheer(); }
  else if (ev.type === 'gone') { const s = t(ev.taken ? 'fare.taken' : 'fare.far'); if (mission) arcadeHud.pop(s, '#ffd166'); else flash(s, 3); }
  else if (ev.type === 'take') { arcadeSound.play('gate.good'); buzz(40); driver.cheer(); }
  else if (ev.type === 'go') { arcadeHud.flashText(t('fare.go.' + fares.tour.kind), '#ffd166'); passengers('cheer'); }
  else if (ev.type === 'see') {   // slowly past a sight: photos, its name and a line about it
    saw(ev.id);
    placeDetail.flash(); arcadeSound.play('photo.click', {}, 0); setTimeout(() => { if (fares && fares.tour) arcadeSound.play('photo.click', {}, 0); }, 900); buzz(30); passengers('cheer', 2.5);
    const facts = factsOf(getLang()), f = facts && facts[ev.id]; fareCard = { id: `${fares.tour.seed}.${ev.id}`, title: `📸 ${placeName(ev.id)}`, text: (f && (f.fact || f.text || (typeof f === 'string' ? f : ''))) || '', until: clock.t + 5 };
  } else if (ev.type === 'late') arcadeHud.flashText(t('fare.late'), '#ff7a5c');
  else if (ev.type === 'done') {
    count('end'); garage.earn(ev.euro + ev.tip); arcadeSound.play('gate.exact'); buzz(80); if (ev.seen === ev.total) driver.cheer(); const text = t(ev.seen === ev.total ? 'fare.done' : 'fare.part', { v: euroWhole(ev.euro), t: euroWhole(ev.tip), n: ev.seen, m: ev.total });
    if (arcadeFx) arcadeFx.beacon.flash({ p: [phys.x, phys.z] }, 'exact', groundY(phys.x, phys.z)); if (mission) { mission.earned += ev.euro + ev.tip; arcadeHud.flashText(text, '#6fe06f'); } else flash(text, 5, '#6fe06f');
  }
}
let missionAim = '';
function missionBeacon(a) { const k = a ? a.id + a.carry : ''; if (k === missionAim) return; missionAim = k; arcadeFx.beacon.set(a ? { p: [a.x, a.z], finish: a.carry } : null, a ? groundY(a.x, a.z) : 0); }
function missionFrame(dt) {
  mission.frame(dt, camera.position); if (!mission) return;
  if (mission.free) { arcadeHud.setCountdown(null); live.send(dt, mission.report, mission.near2); return; }
  arcadeHud.setCountdown(mission.over || live.left <= -0.8 ? null : Math.max(0, Math.ceil(live.left)));
  live.send(dt, { x: phys.x, z: phys.z, h: phys.heading, vx: phys.vx, vz: phys.vz, w: phys.yawRate, phi: 0, s: 0, nitro: phys.nitro.active, down: false, done: false });
}
function missionHud() {
  if (fares && fares.tour) { fareDash(); return; }
  if (mission.free) { townHud(); return; }
  const a = mission.aim, S = mission.state, n = S.jobs.length, name = a ? mission.g.title(a.id) : '';
  arcadeHud.update({ timeLeft: mission.left, clock: null, pocket: S.done.filter(Boolean).length * MISSION.euro, stake: 0, combo: 1, effects: effects(), kmh: phys.forwardSpeed * 3.6, card: null, off: false, gateIndex: n - S.left - 1, gateCount: n,
    gateTitle: mission.over ? '' : !a ? t('mis.wait') : t(a.carry ? 'mis.to' : 'mis.from', { v: name }) + (mission.near && Math.abs(phys.forwardSpeed) > MISSION.stop ? ' · ' + t('mis.stop') : ''), gateDist: a && !mission.over ? Math.hypot(a.x - phys.x, a.z - phys.z) : null });
}
function missionEvent(ev) {
  const v = ev.to ? mission.g.title(ev.to) : '';
  if (mission && mission.free) {   // in the common town
    if (ev.type === 'done') garage.earn(MISSION.euro);
    if (ev.type === 'round') { arcadeHud.flashText(t('town.' + ev.kind), '#ffd166'); arcadeSound.play('gate.good'); return; }
    if (ev.type === 'gift') { garage.earn(ev.euro); arcadeHud.flashText(t('town.gotGift', { v: euroWhole(ev.euro) }), '#6fe06f'); arcadeFx.beacon.flash({ p: [ev.x, ev.z] }, 'exact', groundY(ev.x, ev.z)); arcadeSound.play('gate.exact'); buzz(60); return; }
    if (ev.type === 'mateGift') { arcadeHud.pop(t('town.mateGift', { n: ev.name }), '#8ff0b4'); arcadeSound.play('gate.ok'); return; }
    if (ev.type === 'roundEnd') { if (ev.bonus) garage.earn(ev.bonus); if (ev.own) { const had = loadSetting('mission.stats', {}) || {}; saveSetting('mission.stats', { ...had, runs: (had.runs || 0) + 1, wins: (had.wins || 0) + (ev.won ? 1 : 0), groups: (had.groups || 0) + (ev.kind === 'ship' ? ev.own : 0) }); } arcadeHud.flashText(ev.won ? t('town.won') + (ev.bonus ? ` +${euroWhole(ev.bonus)}` : '') : t('town.lost', { n: ev.done, m: ev.total }), ev.won ? '#6fe06f' : '#ffd166'); if (ev.won) { driver.cheer(); arcadeSound.play('combo'); } return; }
    if (ev.type === 'came' || ev.type === 'left') { arcadeHud.pop(t('town.' + ev.type, { n: ev.name }), '#9fe0ff'); return; }
    if (ev.type === 'said') { arcadeHud.pop(`${ev.name || t('race.you')}: ${ev.text}`, '#ffffff'); return; }
  }
  if (ev.type === 'take') { arcadeHud.pop(t('mis.take', { v }), '#ffd166'); arcadeSound.play('gate.good'); buzz(40); }
  else if (ev.type === 'done') { arcadeHud.flashText(t('mis.done', { v: euroWhole(MISSION.euro) }), '#6fe06f'); if (arcadeFx) arcadeFx.beacon.flash({ p: [phys.x, phys.z] }, 'exact', groundY(phys.x, phys.z)); arcadeSound.play('gate.exact'); buzz(80); driver.cheer(); phys.nitro.charge = Math.min(1, phys.nitro.charge + 0.35); }
  else if (ev.type === 'mateTake') arcadeHud.pop(t('mis.mateTake', { n: ev.name, v }), '#9fe0ff');
  else if (ev.type === 'mateDone') { arcadeHud.pop(t('mis.mateDone', { n: ev.name }), '#8ff0b4'); arcadeSound.play('gate.ok'); }
  else if (ev.type === 'hit') { arcadeSound.hit(ev.closing * 1.4); buzz(40 + Math.min(120, ev.closing * 14)); passengers('gasp', 2.5); if (arcadeFx) arcadeFx.sparks(ev.x, groundY(ev.x, ev.z) + 0.7, ev.z, ev.closing); }
  else if (ev.type === 'end') {
    count('end'); const r = mission.result, own = r.rows.find((q) => q.me), had = loadSetting('mission.stats', {}) || {}, best = r.won && r.left > (had.best || 0);
    const stats = { runs: (had.runs || 0) + 1, wins: (had.wins || 0) + (r.won ? 1 : 0), groups: (had.groups || 0) + (own ? own.groups : 0), stars: (had.stars || 0) + r.stars, best: best ? Math.round(r.left) : had.best || 0 };
    saveSetting('mission.stats', stats); garage.earn(r.euro); if (r.won) { driver.cheer(); arcadeSound.play('combo'); } arcadeHud.show(false); raceUi.missionResult(r, stats, best);
  }
}
// the table of the room after the own finish: it fills as the others come in; the prize for the place is settled when all are in
function liveResult(first = null) {
  const v = live && live.view, own = liveCfg.result; if (!own || !v) return;
  const rows = liveCfg.order.map((o) => { const p = v.players.find((x) => x.id === o.id) || { ...o, off: true }, me = o.id === live.you; return { me, name: me ? garage.name : liveName(o), time: me ? own.time : p.time, missed: me ? own.missed : p.missed, off: p.off }; }).sort((a, b) => (a.time ?? 1e9) - (b.time ?? 1e9));
  const place = rows.findIndex((r) => r.me) + 1, final = v.state === 'lobby';
  if (final && !livePaid) { livePaid = { eur: RACE.prize[place - 1] || 0 }; garage.earn(livePaid.eur); if (place === 1) driver.cheer(); }
  if (first || raceUi.resultOpen) raceUi.liveResult({ rows, place, final, prize: (livePaid ? livePaid.eur : 0) + own.prize, tips: liveCfg.tips, record: liveCfg.record, title: levelTitle(run.level, getLang()) });
}
const shareRoom = () => giveLink(t('live.shareText', { c: live.code }), `#k=${live.code}`);
// the challenge: the race inside a link
function shareRace() {
  const g = { ...raceLast, name: garage.name || t('race.you') };
  return giveLink(t('race.shareText', { n: g.name, tr: levelTitle(trackOf(g.track), getLang()), s: fmtRace(g.time) }), `#r=${encodeGhost(g)}`);
}
const raceUi = createRaceUi({
  garage, onStyle: () => { dressTuk(); if (live) live.hello(); }, look: (car) => { if (car == null) dressTuk(); else { tuk.setStyle({ ...garage.style, car }, garage.name, true); driver.setCostume(tuk.car === 'sleigh' ? 'santa' : null); } titleAngle = 0; }, onGarage: (on) => { title.setGarage(on); titleAngle = 0; if (title.isOpen) titleSpot(); },
  tracks: () => raceTracks.map((l) => [l.id, levelTitle(l, getLang())]), track: () => raceTrack, setTrack: (id) => { raceTrack = id; saveSetting('race.track', id); },
  help: cornerHelp, setHelp: (on) => saveSetting('race.help', on), onClass: () => updateBestLabel(),
  difficulty: () => raceLevel, setDifficulty: (id) => { raceLevel = id; saveSetting('race.level', id); },
  start: () => startRace(), startChallenge: (g) => startRace(g), challenge: (text) => { const g = ghostFromText(text); return g && trackOf(g.track) ? g : null; }, pending: () => raceGhost,
  live: { get on() { return !!liveUrl; }, url: () => shareUrl(`#k=${live.code}`), stats: () => loadSetting('mission.stats', null), get room() { return live; }, get code() { return liveCode; }, get town() { return liveTown; }, openTown, name: liveName, open: openRoom, parse: cleanCode, share: shareRoom, leave: () => { if (live) live.leave(); }, hello: () => { if (live) live.hello(); },
    back: () => { goHome(true); if (live) raceUi.lobby(); else raceUi.openFriends(); } },
  champ: { standing: champ, race: (id) => { raceTrack = id; saveSetting('race.track', id); startRace(); },
    get server() { return !!boardUrl(); }, get on() { return loadSetting('board.on', false) === true; }, get id() { return loadSetting('board.id', 0); },
    table: async (cls) => { const d = await (await fetch(boardUrl(), { cache: 'no-store' })).json(); return d.classes ? d.classes[cls] : cls ? { all: [], tracks: {} } : d; },
    join: async () => { const r = await sendAll(); if (r.ok) saveSetting('board.on', true); return r; }, forget: async () => { await boardPost({ forget: true }); saveSetting('board.on', false); saveSetting('board.id', 0); },
    ghost: async (track, cls, id) => decodeGhost((await (await fetch(`${boardUrl()}/ghost?track=${track}&cls=${cls}&id=${id}`)).json()).code) },
  giveCar: () => giveLink(t('garage.giveText', { n: fleetCar(carName(garage.style)).brand }), carHash(garage.style.car)), again: () => startArcade(), rematch: () => { const g = { ...raceLast, name: garage.name || t('race.you') }; startRace(g); }, share: shareRace, home: () => goHome(),
});
G.openRaces = () => raceUi.openMenu(); G.openFriends = () => (live ? raceUi.lobby() : raceUi.openFriends()); G.openTown = () => openTown(); G.openGarage = () => raceUi.openGarage();
document.addEventListener('visibilitychange', () => { if (live && !document.hidden) live.wake(); });
raceUi.banner(title.offerEl, null);
const manualGas = () => loadSetting('arcade.manualGas', false) === true;
// what the full-screen map and the trail need from a run, in the tour's shape
function arcadeAsTour() {
  if (!run) return null;
  return { items: run.gates.map((g) => ({ kind: g.finish ? 'finish' : 'stop', place: { id: g.id, p: g.p, title: g.title } })),
    done: run.results.map((r) => (r === 'missed' || r === 'skipped' ? 'missed' : r ? 'done' : null)), state: run.done ? 'summary' : 'driving',
    start: run.start, target: run.target, route: null, routeVersion: 0, next: run.next, spec: localizedSpec() };
}
// the passengers: a body reaction + a voice from the sound bank (one voice per ~1.5 s, `gap` s for the rare ones)
let passengersAt = -9;
// voice: the sound to play (default the same as the body's reaction); null = the body only, no voice
function passengers(kind, gap = 1.5, voice = kind) {
  tourists.react(kind);
  if (!voice || clock.t - passengersAt < gap) return;
  passengersAt = clock.t; arcadeSound.play('tourist.' + voice);
}
function handleRunEvents() {
  for (const ev of run.events) {
    frameTag += `${ev.type}${ev.kind ? ':' + ev.kind : ''} `;
    // an exact gate: the body cheer (a voice only once there is a cheer file; the scream is gone for good, 0.19.1)
    if (race && ev.type === 'gate' && ev.kind === 'missed') setTimeout(() => arcadeHud.pop(t('race.miss', { s: 10 }), '#ff7a5c'), 0);
    if (ev.type === 'gate' && ev.kind !== 'missed' && ev.kind !== 'skipped' && city.tour.places[run.gates[ev.index].id]) saw(run.gates[ev.index].id);
    if (ev.type === 'gate') { if (arcadeFx) { arcadeFx.beacon.flash(run.gates[ev.index], ev.kind, groundY(run.gates[ev.index].p[0], run.gates[ev.index].p[1])); arcadeHud.flashScreen(); } arcadeHud.flashGate(ev); arcadeHud.bonusTime(ev.time); arcadeSound.gate(ev.kind); if (ev.kind === 'exact') driver.cheer(); else if (ev.kind === 'missed') driver.shake(); else if (ev.kind !== 'skipped') driver.nod(); if (ev.kind !== 'missed' && ev.kind !== 'skipped') buzz(40); if (ev.kind === 'exact') passengers('cheer', 1.5, arcadeSound.has('tourist.cheer') ? 'cheer' : null); else if (ev.kind === 'good') passengers('laugh'); }
    else if (ev.type === 'hit') { arcadeHud.flashText(ev.burnt > 0.5 ? t('ev.hitBurn', { v: euroWhole(ev.burnt) }) : t('ev.hit')); passengers('gasp'); driver.hit(ev.impact / 8); }
    else if (ev.type === 'offRoad') { arcadeHud.flashText(t(ev.on ? 'ev.offRoadOn' : 'ev.offRoadOff'), ev.on ? '#ff5a3c' : '#9be08a'); if (ev.on) { buzz(60); arcadeSound.play('hit.light', {}, 0.3); passengers('gasp', 2.5); driver.shake(); } }
    else if (ev.type === 'nearMiss') { arcadeHud.pop(t('ev.nearMiss', { v: euroWhole(ev.tips) }) + (run.combo > 1 ? ' · ×' + run.combo : ''), '#9fe0ff'); arcadeSound.play('nearmiss', {}, 0.4); passengers(Math.random() < 0.5 ? 'gasp' : 'laugh', 2.5); }
    else if (ev.type === 'drift') { arcadeHud.pop(t('ev.drift', { s: ev.secs.toFixed(1), v: euroWhole(ev.tips) }) + (run.combo > 1 ? ' · ×' + run.combo : ''), '#ffb36b'); arcadeSound.play('drift.end', {}, 0.4); passengers('laugh'); }
    else if (ev.type === 'combo' && ev.combo >= 3) { arcadeSound.play('combo', {}, 1); }
    else if (ev.type === 'stuck') { resetToRoad(); comfort.flashBlack(0.25); arcadeHud.flashText(t(race ? 'msg.backOnRoad' : 'ev.stuck')); if (!race) arcadeHud.bonusTime(-3); }
    else if (ev.type === 'finish' && race) finishRace();
    else if (ev.type === 'finish') {
      const r = ev.result, b = loadSetting(arcadeBestKey(), null); count('end');
      const isRecord = !run.trial && (!b || r.tips > b.tips);
      if (isRecord) saveSetting(arcadeBestKey(), { tips: r.tips, stars: r.stars, time: Math.round(r.time) });
      if (!run.trial) garage.earn(r.tips);
      updateBestLabel();
      arcadeHud.summary(r, { gates: run.gates.map((g, i) => ({ title: g.title, text: g.short, kind: run.results[i] })), best: b, isRecord, tourTitle: (run.trial ? t('sum.trial') : '') + levelTitle(run.level, getLang()) });
      if (window.__onArcadeFinish) window.__onArcadeFinish(r);
    }
  }
  run.events = [];
}

function setGameMode(mode) {
  foot.end(); endFares(); endMission();
  if (touch) touch.unlockGas();
  gameMode = mode === 'race' ? 'arcade' : mode === 'mission' || mode === 'town' ? 'free' : mode;
  if (mode === 'mission' || mode === 'town') raceCfg = null; else if (mode !== 'race') { raceCfg = null; saveSetting('mode', mode); }
  if (mode === 'arcade' || mode === 'race') { if (!startArcade()) gameMode = 'free'; }
  else if (mode === 'tour') { leaveArcade(); if (inVR) comfort.fadeIn(0.35); startTour(); }
  else {
    leaveArcade();
    tour = null; tourists.dispose();
    phys.teleport(city.start.x, city.start.z, city.start.heading);
    if (!phys.fits(phys.x, phys.z, phys.heading)) resetToRoad();
    if (mode === 'mission' || mode === 'town') beginMission(); if (mode !== 'mission' && !inVR) foot.prepare();   // here nobody notices the fraction of a second
  }
  updateBestLabel();
}
// ---------- out of the tuk-tuk (0.26.0): on foot and with the jetpack, src/game/foot.js ----------
let camBefore = 'chase';
const foot = createFoot({
  renderer, scene, city, groundY, bounds, real, drawn: drawnIds, phys, horn, isPhone: IS_PHONE, touch, buzz, onTap: (x, y) => stories.tap(x, y),
  color: () => STYLE.body[garage.style.body][1], allowed: () => gameMode === 'free' && (!mission || mission.free) && !run && !tour && !inVR && !benchOn && !title.isOpen,
  drive: () => getDrive(), warm: (g) => { const v = g.visible; g.visible = true; try { renderer.compile(g, camera, scene); } finally { g.visible = v; } },   // no shader is built at the first step out
  call: (x, z) => { phys.teleport(x, z, phys.heading); resetToRoad(); },   // the nearest road to him
  onChange: (on) => {
    if (on) { camBefore = camMode; setCamMode('foot'); return; }
    setCamMode(camBefore); chaseInit = false; lookYaw = 0; lookPitch = 0; if (touch) touch.resetLook();
    if (IS_PHONE) applyFov(); else { camera.fov = 72; camera.updateProjectionMatrix(); }
  },
});
// Y (VR) / T: new tour after the summary; restart / start from free ride needs a second press
function tourButton() {
  if (run) {   // T / the menu in Crazy Tuk: once more (a second press within 2 s while the run is on)
    if (run.done || clock.t - runRestartAt < 2) startArcade();
    else { runRestartAt = clock.t; flash(t('msg.againRun'), 2); }
    return;
  }
  if (!tour) {
    if (clock.t - freeConfirm < 2) setGameMode('tour');
    else { freeConfirm = clock.t; flash(t('msg.againTour'), 2); }
    return;
  }
  if (tour.action()) { if (inVR) comfort.fadeIn(0.35); startTour(); }
  else handleTourEvents();
}
// the tourists take their photos at a stop: the click of a camera, a flash, and another click a moment later (the card with the photo of the place is on the screen)
function photoMoment() {
  placeDetail.flash(); arcadeSound.play('photo.click', {}, 0);
  setTimeout(() => { if (tour && (tour.state === 'photo' || tour.state === 'afterPhoto')) arcadeSound.play('photo.click', {}, 0); }, 2300);
}
function handleTourEvents() {
  for (const ev of tour.events) {
    if (ev.type === 'flash') flash(ev.text, ev.seconds || 2, ev.color);
    else if (ev.type === 'board') tourists.board();
    else if (ev.type === 'boardAbort') tourists.abortBoard();
    else if (ev.type === 'seated') tourists.seatAll();
    else if (ev.type === 'dropoff') tourists.dropOff(tour.start.look);
    else if (ev.type === 'summary') { saveBest(tour.result); count('end'); }
    else if (ev.type === 'oy') shout(horn, tour.group);
    else if (ev.type === 'pass') saw(ev.id);
    else if (ev.type === 'stop') { saw(ev.id); photoMoment(); const pl = city.tour.places[ev.id]; if (pl) { const side = tuk.group.worldToLocal(tmpV.set(pl.look ? pl.look[0] : pl.p[0], 0, pl.look ? pl.look[1] : pl.p[1])).x < 0 ? -1 : 1; driver.point(side, 1.6); } }   // the guide shows the landmark
  }
  tour.events = [];
}
const bestKey = () => `best.${tourId}`;
function saveBest(r) {
  const b = loadSetting(bestKey(), null);
  const better = !b || r.stars > b.stars || (r.stars === b.stars && r.tips > b.tips);
  tour.result.prevBest = b;
  if (better) saveSetting(bestKey(), { stars: r.stars, tips: r.tips, time: Math.round(r.time) });
  updateBestLabel();
}
const starsOf = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);
function bestText(b) { return b ? t('best.text', { stars: starsOf(b.stars), v: euro(b.tips), t: fmtClock(b.time) }) : ''; }
function bestLine(b) { return b ? `${euro(b.tips)} · ${starsOf(b.stars)} · ${fmtClock(b.time)}` : ''; }   // the record without the word in front (the tour summary, the title screen)
function updateBestLabel() { title.refresh(); }
// the record of the chosen level for the button of the title; its name stands beside it
function titleBest() {
  const b = loadSetting(`arcade.best.${levelId}`, null);
  return b ? `${t('title.best')}: ${euroWhole(b.tips)} · ${starsOf(b.stars)} · ${fmtClock(b.time)}` : '';
}
const fmtDist = (d) => (d < 1000 ? `${Math.round(d / 10) * 10} ${t('hud.m')}` : `${(d / 1000).toFixed(1)} ${t('hud.km')}`);
// what the dashboard and the desktop HUD show for the tour (null in free ride)
function tourPanel() {
  if (!tour) return null;
  const T = tour, st = T.state, btn = inVR ? 'Y' : touch ? null : 'T';
  if (st === 'summary') {
    const r = T.result;
    const ev = Object.entries(r.counts).filter(([, n]) => n > 0).map(([k, n]) => `${t('ev.s.' + k)} ×${n}`).join(', ');
    return {
      mode: 'summary', stars: r.stars, tips: r.tips, time: r.time, target: r.target, onTime: r.onTime,
      events: t('tour.moodEvents', { m: r.mood, ev: ev ? ': ' + ev : t('tour.noEvents') }) + (r.passCount ? t('tour.passes', { a: r.passes, b: r.passCount }) : ''),
      review: r.reviewText, best: r.prevBest ? t('tour.wasBest', { v: bestLine(r.prevBest) }) : t('tour.firstSaved'),
      footer: btn ? t('tour.newTourBtn', { btn }) : t('tour.newTourBelow'),
    };
  }
  if (T.card && (st === 'photo' || st === 'afterPhoto')) {
    const pl = T.card.place || {};   // the photo (thumbnail) and the author of TukTuk OS; "Read more" when the place has a long text
    return { mode: 'card', title: T.card.title, body: T.card.body, footer: T.card.footer, credit: [photoCreditText(pl.photo), T.card.credit].filter(Boolean).join(' · '), counter: `${T.stopsDone + (st === 'photo' ? 1 : 0)}/${T.stopCount}`,
      photo: pl.photo ? pl.photo.thumb || pl.photo.src : pl.icon || null, more: !!(pl.long && pl.long.length) };
  }
  const rc = T.recent && T.t < T.recent.until ? { title: T.recent.title } : null;   // the stop just left: a chip with "Read more"
  const tg = T.target;
  const d = tg ? Math.hypot(tg.x - phys.x, tg.z - phys.z) : 0;
  if (st === 'waiting' || st === 'boarding') {
    return { mode: 'drive', line1: t('tour.boardingLine', { v: T.def.title }), title: t('tour.waiting', { v: T.start.title }), line3: fmtDist(d), dial: true, group: T.group,
      hint: t(st === 'boarding' ? 'tour.seating' : 'tour.approach'), text: T.text };
  }
  if (!tg) return { mode: 'drive', line1: T.def.title, title: t('tour.leaving'), line3: '', mood: T.mood, tips: T.tipsEstimate, group: T.group, text: T.text, recent: rc };
  const line1 = tg.kind === 'pass' ? t('tour.factAhead', { a: T.stopIndex, b: T.stopCount }) : tg.kind === 'finish' ? t('tour.finishLine') : t('tour.stop', { a: T.stopIndex, b: T.stopCount });
  return { mode: 'drive', line1, title: tg.title, line3: `${fmtDist(d)} · ⏱ ${fmtClock(T.clock)} / ${fmtClock(T.targetTime)}`,
    mood: T.mood, tips: T.tipsEstimate, group: T.group, dial: true, text: T.text, recent: rc };
}

// ---------- VR session ----------
let inVR = false, firstRecenter = false, vrStart = 0, autoHzDone = false;
const fpsWindow = { frames: 0, since: 0 }; // 3 s window for the automatic 72 Hz fallback
renderer.xr.addEventListener('sessionstart', () => {
  inVR = true; foot.end();
  if (run) setGameMode('tour');   // Crazy Tuk is a screen mode; VR stays the real tour
  firstRecenter = true;
  setCamMode('cockpit');
  xrRig.group.add(camera);
  camera.position.set(0, 0, 0);
  camera.rotation.set(0, 0, 0);
  xrRig.recenter();
  comfort.blackout(); // black until the head pose is known, then fade in
  horn.unlock();
  title.show(false);
  // the system recentre (holding the Meta button) resets the reference space: recentre the seat too
  const space = renderer.xr.getReferenceSpace();
  if (space && space.addEventListener) space.addEventListener('reset', () => xrRig.recenter());
  const session = renderer.xr.getSession();
  vrStart = performance.now();
  fpsWindow.frames = 0; fpsWindow.since = vrStart;
  if (params.has('hz') && session.updateTargetFrameRate) session.updateTargetFrameRate(+params.get('hz')).catch(() => {});
  session.addEventListener('inputsourceschange', (e) => {
    for (const i of e.added) console.log(`XR input ${i.handedness}: ${i.profiles[0]}, ${i.gamepad ? i.gamepad.buttons.length + ' buttons, ' + i.gamepad.axes.length + ' axes' : 'no gamepad'}`);
  });
});
renderer.xr.addEventListener('sessionend', () => {
  inVR = false;
  horn.set(false);
  cameraHolder.add(camera);
  camera.position.set(0, 0, 0);
  camera.quaternion.identity();
  camera.scale.set(1, 1, 1);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  applyFov();
  renderer.setSize(innerWidth, innerHeight);
  comfort.fade = 0;
  title.show(true);
});

// ---------- stats / FPS ----------
const perf = { fps: 0, frames: 0, since: performance.now(), calls: 0, tris: 0 };
const debugEl = $('debug');
let showStats = params.has('fps');
tuk.dashboard.showFps = showStats;
let dashTimer = 0;
const vignetteOnDesktop = params.has('vignette'); // debugging: the vignette is a VR comfort feature
const gpu = new GpuTimer(renderer.getContext());
const cpu = { sum: 0, n: 0, ms: null };
if (stress > 1) showStats = tuk.dashboard.showFps = true;

// ---------- loop ----------
let acc = 0, last = performance.now(), mapTimer = 0, gpuLatest = null;
// the full-screen map: opened by a tap / click on the minimap (or M); the game stands still while it is open
let levelEditor = null, soundLab = null;
// the pictures of the places on the minimap (the illustrations of TukTuk OS, prototypes): [{ x, z, img, zone }] of those that have loaded
setIconVersion(VERSION);
// who waits for a ride, on the map
const spots = () => [...(mission && !(fares && fares.tour) ? mission.waiting : []), ...(fares ? fares.waiting : [])];
function mapIcons() {
  const sp = localizedSpec(); if (!sp || !city.tour) return null;
  const out = [];
  for (const [id, pl] of Object.entries(city.tour.places)) { const ps = sp.places[id], img = ps && iconOf(ps); if (img) out.push({ x: pl.p[0], z: pl.p[1], img, zone: ps.zone }); }
  return out;
}
// the full description of a place ("Read more" on the card of a stop); the game stands still while it is open, like for the full map
const pauseFor = (p) => { paused = p; if (p) { foot.hush(); arcadeSound.silence(); } arcadeSound.duck(p); if (p && touch) touch.releaseAll(); if (!p) last = performance.now(); };
const pauseOver = (p) => { if (p || !fullMap.isOpen) pauseFor(p); else fullMap.heading(); };   // a story that was opened from the map: the game stays paused when it closes
const placeDetail = createPlaceDetail({ setPaused: pauseOver, book: () => (stories.data ? stories : null), onMap: (x, z, id) => fullMap.show({ x, z, id }), canGo: (s) => canGo() && (s.room ? !foot.inside : Math.hypot(s.at[0] - (foot.on ? foot : phys).x, s.at[1] - (foot.on ? foot : phys).z) > 45), onGo: (id) => goThere(id) });
// the stories of the town (0.60.0, src/game/storyBook.js): beside a thing, or by a tap on it, its story can be read or heard
const stories = createStoryBook({ scene, camera, version: VERSION, city, groundY, when: real && real.festive ? 'navidad' : '', day: params.get('day'), hang: real ? hangPosters : null, spec: localizedSpec, foot, phys, isPhone: IS_PHONE, setPaused: pauseOver, flash, buzz, monuments: MONUMENTS.map(([name, x, z, , , r]) => ({ name, x, z, r, ...(real && real.monumentSizes[name]) })),
  earn: (v) => garage.earn(v), sound: (n) => arcadeSound.play(n), whisper: (on) => arcadeSound.whisper(on), page: (q) => placeDetail.show(q) });
stories.card.onVoice = () => placeDetail.voice(); stories.card.slot = () => placeDetail.slot;
// when: not in a race, not on the title; a guided tour and a mission have the top of the screen for themselves, there only a tap opens a story
const storyTime = () => (title.isOpen || inVR || benchOn || run ? null : { quiet: !!(tour || mission), low: !!(tour || mission || (fares && fares.tour)), held: offerUi.open, shut: !!(tour && tour.card && /hoto$/.test(tour.state)), kmh: Math.abs(phys.forwardSpeed) * 3.6 });
// walks on foot (0.68.0, src/game/walks.js): the stairs of the Barrio de Santa Cruz; in the plain look they are not there
let walks = null; const walkUi = createWalkUi({ onMain: () => walks.main(), onClose: () => walks.close() });
if (real) fetch(`data/walks.json?v=${VERSION}`).then((r) => r.json()).then((data) => { walks = createWalks({ data, ui: walkUi, marks: new WalkMarks(scene, groundY), onFoot: () => foot.on, out: () => foot.act(), story: (id) => stories.offer(id), flash, buzz, sound: (n) => arcadeSound.play(n), earn: (v) => garage.earn(v),
  me: () => (foot.on ? { x: foot.x, z: foot.z, low: !foot.inside && foot.walker.above < 2.6 } : { x: phys.x, z: phys.z, low: false }) }); }).catch((e) => console.warn('walks:', e.message));
const walkTime = () => (title.isOpen || inVR || benchOn || run || tour || gameMode !== 'free' || (mission && !mission.free) || (fares && fares.tour) ? null : { kmh: Math.abs(phys.forwardSpeed) * 3.6, held: offerUi.open || !!foot.inside || (!!mission && stories.ui.up), told: stories.ui.telling, quiet: !stories.hints });   // inside a building, beside the card of the passengers and under the clock of the town there is no place for it
hud.onMore = (recent) => { const pl = recent ? tour && tour.recent && tour.recent.place : tour && tour.card && tour.card.place; if (pl) placeDetail.open((pl.id && stories.text(pl.id)) || pl); };
const fullMap = createFullMap({
  city, graph, getTour: () => tour || arcadeAsTour(), getTrail: () => (tour || run ? trail : null), getWalk: () => (walks ? walks.line : null),
  getTuk: () => ({ x: foot.x, z: foot.z, heading: foot.heading }),
  setPaused: (p) => { paused = p; if (p) foot.hush(); arcadeSound.duck(p); if (p && touch) touch.releaseAll(); if (!p) last = performance.now(); },
  canOpen: () => !renderer.xr.isPresenting && !(rotateGuard && rotateGuard.portrait),
  placeTitle: (id) => { const sp = localizedSpec(); return sp && sp.places[id] && sp.places[id].title; },
  placeSpec: (id) => { const sp = localizedSpec(); return sp && sp.places[id]; },   // the names of TukTuk OS in the language of the interface, in every mode
  shortName: (id) => { const q = stories.text(id); return q ? q.name : ''; }, standsAt: (id) => stories.middle(id), pins: () => stories.pins(), signOf: (id) => stories.signOf(id), onPick: (id) => stories.read(id), onBook: () => stories.album(), busy: () => placeDetail.isOpen || stories.ui.albumOpen,
});
{ const mm = $('miniMap'); if (mm) { mm.style.cursor = 'pointer'; mm.addEventListener('click', () => fullMap.open()); } }
// the level editor: only for the owner (src/game/editorAccess.js); not even created for anybody else
function tryLevel(lv) {   // the editor's test drive: this level, no record; restarts replay it until another level is chosen
  trialLevel = lv;
  if (gameMode === 'arcade') startArcade(); else setGameMode('arcade');
  flash(t('msg.trial'), 6, '#9fe0ff');
}
// the sound lab (menu ≡ -> «Звуки», PC: L): the candidates of assets/audio-cand, only on the owner's device (the editor key)
if (editorOn) {
  soundLab = createSoundLab({ version: VERSION, onOpen: () => { paused = true; arcadeSound.musicPlayer.setDuck(0); if (touch) touch.releaseAll(); }, onClose: () => { arcadeSound.musicPlayer.setDuck(1); if (!(phone && phone.menuOpen) && !fullMap.isOpen) { paused = false; last = performance.now(); } } });
  addEventListener('keydown', (e) => {
    if (e.code !== 'KeyL' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || (e.target && /^(input|select|textarea)$/i.test(e.target.tagName))) return;
    e.preventDefault(); if (soundLab.isOpen) soundLab.close(); else soundLab.open();
  });
}
if (editorOn && tourSpec && graph) {
  levelEditor = createLevelEditor({
    fullMap, graph, places: city.tour.places, spec: tourSpec, facts: factsOf('uk'),   // the editor stays Ukrainian (the owner's tool)
    drive: getDrive(), clear: (x, z, r) => world.penetration(x, z, r) === 0,
    builtin: () => builtinLevels, mine: mineLevels,
    saveMine: (list) => saveMine(list), tryLevel, getTuk: () => ({ x: foot.x, z: foot.z, heading: foot.heading }),
    onChange: (lv, list) => {
      mineLevels = list; rebuildLevels();
      if (trialLevel && lv && trialLevel.id === lv.id) trialLevel = lv;
      if (!levelById(levelId)) levelId = levels[0] ? levels[0].id : null;
      title.refresh();
    },
  });
  addEventListener('keydown', (e) => {
    if (e.code !== 'KeyE' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || (e.target && /^(input|select|textarea)$/i.test(e.target.tagName))) return;
    if (levelEditor.isOpen) return;
    e.preventDefault(); levelEditor.open();
  });
}
const rotateGuard = IS_PHONE ? installRotateGuard() : null;
const clock = { t: 0 };
const arcadeCam = new ArcadeCam();
let smash = null;   // the smashable street things (src/game/smashables.js); ?smash=0 switches them off (an A/B for the frame rate)
let arcadeFx = null;   // the beacon, the arrow and the drift effects: built on the first Crazy Tuk run
const chasePos = new THREE.Vector3(), chaseLook = new THREE.Vector3(), tmpV = new THREE.Vector3();
function setTilt(level) { tilt = level; saveSetting('tilt', level.id); }
function cycleTilt() { setTilt(TILT_LEVELS[(TILT_LEVELS.indexOf(tilt) + 1) % TILT_LEVELS.length]); flash(t('msg.tilt', { v: t(tilt.label) })); }

function toggleStats() { showStats = !showStats; tuk.dashboard.showFps = showStats; dashTimer = 0; }
function nextStress() {
  stress = STRESS_LEVELS[(STRESS_LEVELS.indexOf(stress) + 1) % STRESS_LEVELS.length] || 1;
  showStats = tuk.dashboard.showFps = true;
  flash(stress > 1 ? t('msg.stress', { n: stress }) : t('msg.stressOff'));
}
function setSteeringMode(mode) {
  steeringMode = mode;
  saveSetting('steering', mode);
}
const modeHint = () => t(steeringMode === 'hands' ? 'vr.hintHands' : 'vr.hintStick');
// Drop to 72 Hz once if the headset cannot hold its current rate (plan: steady 72 beats jittery 80-90).
function autoFrameRate(now) {
  fpsWindow.frames++;
  if (autoHzDone || stress > 1 || params.has('hz') || now - vrStart < 6000) { if (now - fpsWindow.since > 3000) { fpsWindow.frames = 0; fpsWindow.since = now; } return; }
  if (now - fpsWindow.since < 3000) return;
  const fps = fpsWindow.frames * 1000 / (now - fpsWindow.since);
  fpsWindow.frames = 0; fpsWindow.since = now;
  const s = renderer.xr.getSession();
  const rates = s && s.supportedFrameRates;
  if (!s || !s.updateTargetFrameRate || !rates || !Array.from(rates).includes(72) || !(s.frameRate > 73)) return;
  if (fps < 86) {
    autoHzDone = true;
    s.updateTargetFrameRate(72).then(() => flash(t('msg.hz', { v: fps.toFixed(0) }), 4)).catch(() => {});
  }
}
function cycleVignette() {
  const level = comfort.cycleLevel();
  flash(t('msg.vignette', { v: t(level.label) }));
}

function frame(now, xrFrame) {
  frameStats.raf(now);
  if (!inVR) {
    // phone held upright: the game waits (and the measuring clocks stop); frame limiter: skipped frames cost nothing
    if (((rotateGuard && rotateGuard.portrait && !title.isOpen) || paused) && !liveRacing() && !mission) { last = now; frameStats.pause(); return; }
    if (!frameCap.allow(now)) return;
  }
  const cpuStart = performance.now();
  let dashMs = 0;   // time spent on the panel / HUD part of this frame (for the slow-frame report)
  if (autoRes && !inVR) { const st = autoRes.step, fp = autoRes.fps; autoRes.frame((now - last) / 1000, frameCap.hz); if (autoRes.step !== st || autoRes.fps !== fp) frameTag += 'res '; }
  const frameDt = Math.min(0.1, Math.max(0, (now - last) / 1000));
  last = now;
  clock.t += frameDt;

  // one-shot keys
  if (keys.take('KeyR') && !foot.on) resetToRoad();
  if (keys.take('KeyY') && !foot.on && !(fares && fares.answer(true)) && faresOn && mission && mission.free) mission.answer(true);
  if (keys.take('KeyC') && !inVR && !foot.on) { setCamMode(camMode === 'cockpit' ? 'chase' : 'cockpit'); chaseInit = false; }
  if (keys.take('KeyF')) toggleStats();
  if (keys.take('KeyG')) nextStress();
  if (keys.take('KeyT')) tourButton();
  if (keys.take('KeyN')) { mapOn = !mapOn; saveSetting('minimap', mapOn); }   // M opens the full map (src/ui/fullMap.js)
  if (keys.take('KeyK')) cycleTilt();
  for (const k of ['KeyB', 'KeyV', 'KeyO', 'KeyI']) if (keys.take(k) && !title.isOpen) stories.key(k); if (keys.take('KeyJ') && !title.isOpen && !inVR) stories.album();
  input.reverseDelay = undefined;
  keys.read(frameDt, input);
  if (touch) touch.read(frameDt, input);
  const onFoot = foot.update(frameDt, keys, title.isOpen || (raceUi.sheetOpen && !inVR));
  if (onFoot || foot.leaving) { input.throttle = 0; input.brake = foot.rolling ? 0.35 : 1; input.steer = 0; input.handbrake = onFoot && !foot.rolling; input.nitro = false; input.reverseDelay = Infinity; if (onFoot) input.horn = foot.honk; }   // the empty tuk-tuk stands
  if (title.isOpen && !inVR) { input.throttle = 0; input.brake = 1; input.steer = 0; input.handbrake = false; input.nitro = false; input.horn = false; input.reverseDelay = Infinity; }   // the title: the tuk-tuk stands

  if (inVR) {
    if (xrRig.update(xrFrame)) {
      comfort.fadeIn(firstRecenter ? 0.5 : 0.25);
      if (!firstRecenter) flash(t('msg.recentered'));
      else flash(modeHint(), 5);
      firstRecenter = false;
    }
    const act = xrIn.read(renderer.xr.getSession(), frameDt, input, steeringMode);
    if (act.fps) toggleStats();
    if (act.stress) nextStress();
    if (act.vignette) cycleVignette();
    if (act.recenter) xrRig.recenter();
    if (act.tour) tourButton();
    if (act.reset) { resetToRoad(); comfort.fadeIn(0.3); }
    if (act.mode) {
      setSteeringMode(steeringMode === 'hands' ? 'stick' : 'hands');
      flash(t(steeringMode === 'hands' ? 'msg.steerHands' : 'msg.steerStick'));
    }
    autoFrameRate(now);
  }
  bars.update(frameDt, {
    vr: inVR, mode: steeringMode, xrFrame, refSpace: inVR ? renderer.xr.getReferenceSpace() : null,
    rig: xrRig.group, xrIn, speed: phys.forwardSpeed, now,
  }, input);
  if (inVR) {
    xrRig.showController('left', !bars.leftHeld);
    xrRig.showController('right', !bars.rightHeld);
  }
  if (bench && bench.state === 'running') bench.update(frameDt, input, phys);   // ?bench drives the tuk-tuk itself
  pedal += (input.brake - pedal) * (1 - Math.exp(-frameDt / 0.06));
  tuk.setPedal(pedal);
  // Crazy Tuk plays the horn from the sound files when there are some (the synthesized one stays for the tour and VR)
  // the horn: the recorded one in Crazy Tuk when its file is decoded and plays; otherwise (no file, not decoded, the tour, free ride) the synthesized one, never silence
  if (run && arcadeSound.canPlay('horn')) {
    if (input.horn && !hornHeld) hornSynth = !arcadeSound.play('horn');   // the sample did not start: the synthesized horn for this press
    hornHeld = input.horn; if (!input.horn) hornSynth = false;
    horn.set(hornSynth && input.horn);
  } else { hornHeld = false; hornSynth = false; horn.set(input.horn); }
  if (window.__autopilot) window.__autopilot(input, phys, clock.t);
  input.cruiseKmh = 0; input.slideBoost = false; if (!run) phys.T = calmProfile();
  if (touch) latchedGas(onFoot);
  if (run) {
    // Crazy Tuk: the throttle is automatic (the tuk-tuk keeps 60+ km/h unless braking), the countdown holds it still,
    // after the finish it rolls out on the brake
    if (liveRacing() && run.state === 'ready') runCountdown = Math.max(1e-4, live.left + frameDt);   // the room's clock starts everybody at once
    if (runCountdown > 0 && !hintHold) { runCountdown -= frameDt; arcadeHud.setCountdown(Math.ceil(runCountdown - 0.2)); if (runCountdown <= 0) { arcadeHud.setCountdown(null); run.begin(phys.x, phys.z); } }
    if (run.state === 'ready') { input.throttle = 0; input.brake = 1; input.nitro = false; input.reverseDelay = Infinity; }
    else if (run.done) { input.throttle = 0; input.brake = 0.6; input.nitro = false; input.reverseDelay = Infinity; }
    else if (!manualGas()) { input.throttle = input.brake > 0 ? 0 : 1; input.cruiseKmh = phys.T.autoGasKmh; }
    if (race && run.state === 'running' && !input.nitro && phys.nitro.free <= 0 && !input.brake && !phys.down && cornerHelp()) {
      const v = phys.forwardSpeed, top = cornerSpeed(race.line.pts, race.line.cum, race.s, v, phys.T.latAccelMax * 0.5, phys.T.brakeDecel * 0.7);
      if (v > top + 0.7) { input.throttle = 0; input.brake = Math.min(0.8, (v - top) * 0.2); } else if (input.cruiseKmh) input.cruiseKmh = Math.min(input.cruiseKmh, top * 3.6);
    }   // the auto-gas holds ARCADE.autoGasKmh; the nitro goes past it
  }
  // a slide with the nitro (or, with the pedal, the gas) held keeps its speed: physics.js driftBoost*
  if (run) input.slideBoost = !!input.nitro || (manualGas() && input.throttle > 0.3);
  // tour: while boarding / taking photos, holding the brake keeps the tuk-tuk still (no reversing)
  if (tour && tour.holdBrake) input.reverseDelay = Infinity;

  if (mission && !mission.free && !mission.running) { input.throttle = 0; input.brake = 1; input.nitro = false; input.reverseDelay = Infinity; }   // before the start and after the end
  if (((mission && mission.hold > 0) || (fares && fares.still)) && input.brake > 0) input.reverseDelay = Infinity;   // stopped beside the group: the held brake does not turn into reverse. Only there: near them he may back up
  if (fares && fares.still && (fares.tour ? fares.tour.boarding : !(input.throttle > 0))) { input.throttle = 0; input.brake = Math.max(input.brake, 0.7); input.nitro = false; input.reverseDelay = Infinity; }   // he said yes, or they are getting in: the tuk-tuk stops by itself (the gas pedal drives on)
  // the live race: nothing stops it. Left for another mode = left the room; behind the menu the tuk-tuk brakes
  if (live && liveCfg && raceCfg !== liveCfg && !mission && !title.isOpen) { liveCfg = null; live.leave(); }
  if ((liveRacing() || mission) && (paused || (rotateGuard && rotateGuard.portrait))) { input.throttle = 0; input.brake = 1; input.nitro = false; input.steer = 0; input.reverseDelay = Infinity; }

  acc += frameDt; if (foot.coming) acc = 0;   // the called tuk-tuk is moved by foot.js
  let steps = 0, impact = 0;
  let verge = 0;
  while (acc >= DT && steps < 8) {
    phys.step(DT, input);
    impact = Math.max(impact, phys.lastImpact);
    verge = Math.max(verge, phys.slopeHit);
    acc -= DT; steps++;
  }
  if (steps === 8) acc = 0;
  // nitro: a new burst (tour: the tourists shout, −10), or why the button did nothing
  const nitroPress = input.nitro && !nitroHeld;
  nitroHeld = input.nitro;
  let nitroStarted = false;
  if (phys.nitro.uses > nitroUses) {
    nitroUses = phys.nitro.uses; nitroStarted = true;
    if (!tour && !run) flash(t('msg.nitroTo', { v: Math.round(phys.T.nitroMaxKmh) }), 1.5, '#ff9f43');
    if (run) { arcadeSound.play('nitro.start', {}, 0.6); passengers('gasp', 3, null); }   // nitro: the passengers flinch, but no scream (the owner: it sounds awful there)
    if (inVR) xrIn.pulse('right', 0.5, 120); else buzz(70);
  } else if (nitroPress && !phys.nitro.active && !phys.T.nitroTank) {
    if (phys.nitro.charge < 1) flash(t('msg.nitroCharge', { s: Math.ceil((1 - phys.nitro.charge) * phys.T.nitroRecharge) }), 1.5, '#9fb3c8');
    else if (phys.forwardSpeed < TUNING.nitroMinSpeed) flash(t('msg.nitroForward'), 1.5, '#9fb3c8');
  }
  // a hard wall hit at speed: a short blackout and back onto the road, no camera jolt
  if (phys.crash) {
    phys.crash = false;
    comfort.flashBlack(0.3);
    resetToRoad();
    flash(t('msg.hitReset'), 2.5, '#ff7a5c');
    if (inVR) xrIn.pulse('both', 1, 160); else buzz(140);
  }
  if (inVR && Math.max(impact, verge) > 1.5) {
    xrIn.pulse('both', Math.min(1, impact / 6), 40 + Math.min(80, impact * 15));
    bars.quietUntil = now + 150;
  } else if (!inVR && Math.max(impact, verge) > 1.5) buzz(30 + Math.min(70, impact * 10));

  // interpolate between the last two physics states for smooth motion at any refresh rate
  const a = acc / DT;
  const x = phys.prev.x + (phys.x - phys.prev.x) * a;
  const z = phys.prev.z + (phys.z - phys.prev.z) * a;
  let dh = phys.heading - phys.prev.heading;
  dh = Math.atan2(Math.sin(dh), Math.cos(dh));
  // the cab follows the ground: height under the centre, pitch and roll from the wheels (smoothed,
  // roll limited: the cab as a stable frame matters more than a faithful lean)
  const pitchT = THREE.MathUtils.clamp(phys.pitch, -0.21, 0.21) * tilt.k, rollT = THREE.MathUtils.clamp(phys.roll, -0.087, 0.087) * tilt.k;
  const pitchPrev = cab.snap ? pitchT : cab.pitch;
  if (cab.snap) { cab.pitch = pitchT; cab.roll = rollT; cab.snap = false; }
  cab.pitch += (pitchT - cab.pitch) * (1 - Math.exp(-frameDt / 0.25));
  cab.roll += (rollT - cab.roll) * (1 - Math.exp(-frameDt / 0.35));
  cab.pitchRate = frameDt > 0 ? Math.abs(cab.pitch - pitchPrev) / frameDt : 0;
  tuk.group.position.set(x, groundY(x, z) + tuk.lift, z);
  tuk.group.rotation.set(cab.pitch, phys.prev.heading + dh * a, -cab.roll, 'YXZ');
  if (race && race.tip.phi) {   // tipped by a knock: on two wheels or on the side; from the driver's seat (and in VR) only a hint of it
    const phi = race.tip.phi * (inVR ? 0 : camMode === 'cockpit' ? 0.2 : 1), [side, up] = tipShift(phi);
    tuk.group.rotation.z -= phi; tuk.group.position.x += Math.cos(tuk.group.rotation.y) * side; tuk.group.position.z -= Math.sin(tuk.group.rotation.y) * side; tuk.group.position.y += up;
  }
  tuk.roll(phys.forwardSpeed * frameDt, frameDt);
  tuk.group.updateMatrixWorld();

  if (debugWalls) debugWalls.update(frameDt, phys.x, phys.z, now / 1000, wallsReason(phys, impact, verge));
  // ---------- Crazy Tuk ----------
  if (run) {
    if (phys.hit) { arcadeSound.hit(phys.hit.into); buzz(60 + Math.min(120, phys.hit.into * 12)); phys.hit = null; }
    if (run.nitroBonus) { phys.nitro.charge = Math.min(1, phys.nitro.charge + run.nitroBonus); run.nitroBonus = 0; }
    // the gap between the body and the nearest wall (a 1.8 m probe round the middle; the body is 0.72 m from its axis), for the near miss
    const pen = world.penetration(phys.x, phys.z, 1.8), clearance = pen > 0 ? 1.8 - pen - 0.72 : null;
    const drifting = phys.grip < 0.8 && phys.slipSpeed > ARCADE.driftSmoke && phys.contactTimer <= 0 && phys.loose <= 0 && !phys.down;   // a slide after a knock earns nothing
    if (liveRacing() && run.state === 'running') run.clock = Math.max(run.clock, -live.left - frameDt);   // and times them, also through a hidden page
    run.update({ dt: frameDt, x: phys.x, z: phys.z, speed: phys.forwardSpeed, impact, contact: phys.contactTimer > 0, blocked: verge > 0, nitroActive: phys.nitro.active, clearance, drifting });
    if (smash && smash.on && run.state === 'running') {
      const hit = smash.update(frameDt, phys.x, phys.z, phys.heading, phys.vx, phys.vz);
      if (hit.length) {
        for (const h of hit) { const k = SMASH_TYPES[h.t].slow; phys.vx *= k; phys.vz *= k; }
        const tips = run.smashed(hit.map((h) => h.t));
        smashPop.n += hit.length; smashPop.tips += tips; smashPop.t = 0.5;
        arcadeSound.smash(hit[0].t, { gain: Math.min(1, 0.6 + hit.length * 0.15) }, 0.12); buzz(20 + 8 * hit.length);
        if (hit.some((h) => h.t === 't')) passengers('laugh', 2.5);
      }
    } else if (smash) smash.update(frameDt, phys.x, phys.z, phys.heading, 0, 0);
    if (smashPop.n && (smashPop.t -= frameDt) <= 0) { arcadeHud.pop(t('ev.smashed', { x: smashPop.n > 1 ? ' ×' + smashPop.n : '', v: euroWhole(smashPop.tips) }) + (run.combo > 1 ? ' · ×' + run.combo : ''), '#ffe27a'); smashPop.n = smashPop.tips = 0; }
    if (race) {
      race.update(frameDt, phys);
      if (race.push) phys.shove(race.push);
      if (liveRacing()) live.send(frameDt, { x: phys.x, z: phys.z, h: phys.heading, vx: phys.vx, vz: phys.vz, w: phys.yawRate, phi: race.tip.phi, s: race.s, nitro: phys.nitro.active, down: race.tip.down, done: run.done });
      phys.down = race.tip.state === 'down' || (race.tip.state === 'rise' && race.tip.t < 0.3);
      if (run.state === 'running') raceRec.add(run.clock, phys.x, phys.z, phys.heading);
      for (const ev of race.events) raceEvent(ev);
      if (arcadeFx) arcadeFx.spark.update(frameDt);
      rivals.update(frameDt, camera.position);
    }
    handleRunEvents();
    if (arcadeFx) arcadeFx.setGate(run, groundY);
    arcadeSound.setSection(run.state === 'running' ? 'drive' : 'menu');
    arcadeSound.update(Math.abs(phys.forwardSpeed) * 3.6, phys.nitro.active, input.throttle, phys.slipSpeed * (phys.grip < 0.7 || phys.slipSpeed > 5 ? 1 : 0), frameDt);
  }
  if (!run && arcadeSound.on) { if (title.isOpen || paused || onFoot) arcadeSound.silence(); else arcadeSound.update(Math.abs(phys.forwardSpeed) * 3.6, phys.nitro.active, input.throttle, phys.slipSpeed * (phys.grip < 0.7 || phys.slipSpeed > 5 ? 1 : 0), frameDt); }
  const onRoad = takePicks(frameDt);
  if (mission) missionFrame(frameDt);
  fareFrame(frameDt);
  // ---------- tour ----------
  if (tour) {
    tour.update({ dt: frameDt, x: phys.x, z: phys.z, speed: phys.forwardSpeed, accel: phys.accel, yawRate: phys.yawRate,
      brake: input.brake, reversing: phys.reversing, impact, contact: phys.contactTimer > 0, handbrake: input.handbrake, grade: phys.grade });
    if (nitroStarted && !tour.onNitro()) flash(t('msg.nitroTo', { v: phys.T.nitroMaxKmh }), 1.5, '#ff9f43');
    handleTourEvents();
  }
  if (tourists.live) {
    const sliding = !onFoot && phys.grip < 0.8 && phys.slipSpeed > ARCADE.driftSmoke && phys.contactTimer <= 0 && !phys.down;
    tourists.setRide(phys.yawRate * phys.forwardSpeed, phys.accel, Math.abs(phys.forwardSpeed) * 3.6, sliding ? Math.min(1, phys.slipSpeed / 8) : 0, phys.vx, phys.vz);
  }
  tourists.update(frameDt);
  for (const ev of tourists.events.splice(0)) { const c = { sick: '#b7e06a', jump: '#ffb36b', back: '#8ff0b4' }[ev]; if (run) arcadeHud.pop(t('ride.' + ev), c); else flash(t('ride.' + ev), 1.8, c); if (ev === 'jump') arcadeSound.play('tourist.gasp'); }
  driver.setRide(phys.yawRate * phys.forwardSpeed, phys.accel, Math.abs(phys.forwardSpeed) * 3.6, phys.slip || 0, phys.nitro.active);
  driver.setBodyVisible(!inVR && !onFoot && (camMode !== 'cockpit' || title.isOpen));   // the player sits there in VR and in the cockpit view
  driver.update(frameDt, { held: { left: bars.leftHeld, right: bars.rightHeld } });
  camera.getWorldPosition(tmpV);
  border.update(tmpV.x, tmpV.z);
  for (const { m, c: cc, r, far } of cullable) m.visible = Math.hypot(cc.x - tmpV.x, cc.z - tmpV.z, far < CULL_DIST ? cc.y - tmpV.y : 0) - r < far;
  const zone = tour ? tour.zone : null;
  if (zone) zone.y = groundY(zone.x, zone.z);
  marker.update(frameDt, zone, tmpV, !!(tour && tour.holdBrake));
  const target = tour ? tour.target : run ? run.target : fares && fares.tour ? fares.aim : mission ? mission.aim : null;
  const h = tuk.group.rotation.y;
  const stroll = walks && !tour && !race ? walks.line : null, routeNow = tour ? tour.route : race ? race.line.pts : stroll, routeV = tour ? tour.routeVersion : race ? run.level.id : stroll ? `walk ${walks.version}` : -1;   // Crazy Tuk draws no route: the player picks the streets
  minimap.mesh.visible = hudIn3D && (mapOn || inVR);
  if (hudIn3D) {
    minimap.setRoute(routeNow, routeV);
    minimap.update(frameDt, x, z, h, phys.forwardSpeed, target);
  }
  const tvx = target ? target.x - x : 0, tvz = target ? target.z - z : 0;
  if (target && Math.hypot(tvx, tvz) > 10 && (!tour || (tour.state !== 'boarding' && tour.state !== 'photo' && tour.state !== 'afterPhoto'))) {
    const vx = tvx, vz = tvz, dist = Math.hypot(vx, vz);
    const ang = Math.atan2(vx * Math.cos(h) - vz * Math.sin(h), -vx * Math.sin(h) - vz * Math.cos(h));
    if (hudIn3D) tuk.dashboard.setArrow(ang, Math.abs(ang) > 2.1 ? 0xff9f43 : dist < 50 ? 0x55ee77 : 0xffcc33);
  } else if (hudIn3D) tuk.dashboard.setArrow(null);
  if (((tour && tour.state !== 'summary') || (run && !run.done)) && !inVR) {
    if (!trailLast || Math.hypot(x - trailLast[0], z - trailLast[1]) > 6) {
      trailLast = [x, z]; trail.push(trailLast);
      if (trail.length > 4000) trail.splice(0, 1000);
    }
  }
  mapTimer -= frameDt;
  if (run && !hudIn3D) minimap.radius += (150 + 250 * Math.max(0, Math.min(1, (phys.forwardSpeed - 16.7) / 25)) - minimap.radius) * (1 - Math.exp(-frameDt / 0.8));   // the phone map grows with the speed
  if (mapTimer <= 0) { mapTimer = 0.1; hud.drawMap(!inVR && mapOn && !title.isOpen, onFoot ? foot.x : x, onFoot ? foot.z : z, onFoot ? foot.cam.yaw : h, run ? null : target, routeNow, run && !run.done ? { list: run.gates.slice(run.next).map((g) => ({ x: g.p[0], z: g.p[1] })), next: 0, vias: run.gate ? run.gate.vias.slice(run.viaI).map((v) => ({ x: v.p[0], z: v.p[1] })) : [] } : spots().length ? { list: spots(), next: -1, vias: [] } : null, mapIcons(), onFoot ? [{ x: phys.x, z: phys.z, color: '#ffd166' }, ...(mission ? mission.mates.filter((m) => m.seen && !m.gone).map((m) => ({ x: m.x, z: m.z, color: bodyColor(m.style) })) : [])] : race || mission ? (race ? race.rivals : mission.mates.filter((m) => m.seen && !m.gone)).map((r) => ({ x: r.x, z: r.z, color: r.kind === 'friend' ? '#ffd166' : `#${STYLE.body[r.style.body][1].toString(16).padStart(6, '0')}` })) : null); }

  if (touch && touch.visible) { const l = touch.update(frameDt, camMode === 'chase', Math.abs(phys.forwardSpeed) < 1.5); lookYaw = l.yaw; lookPitch = l.pitch; touch.setSpeed(phys.forwardSpeed * 3.6); touch.setReverse(phys.reversing || (Math.abs(phys.forwardSpeed) < 0.5 && !(fares && fares.still))); }
  else if (camMode === 'chase' && !dragging && Math.abs(phys.forwardSpeed) > 1.5) { lookIdle += frameDt; lookYaw = lookReturn(lookYaw, lookIdle, frameDt); lookPitch = lookReturn(lookPitch, lookIdle, frameDt); }   // the mouse: back behind the tuk-tuk while it drives
  if (inVR) {
    // head pose comes from the headset, under xrRig
  } else if (onFoot && foot.on) {
    const fovW = verticalFov((IS_PHONE ? 92 : 84) + foot.look(frameDt, camera), camera.aspect);
    if (Math.abs(camera.fov - fovW) > 0.05) { camera.fov = fovW; camera.updateProjectionMatrix(); }
  } else if (camMode === 'cockpit') {
    cameraHolder.rotation.set(lookPitch, lookYaw, 0, 'YXZ');
  } else if (camMode === 'chase') {
    const h = tuk.group.rotation.y;
    const gy = groundY(x, z);
    const showcase = (run && run.done) || (tour && (tour.state === 'summary' || tour.state === 'dropoff'));
    if (showcase) {
      if (!showcaseWas) { chasePos.copy(camera.position); chaseInit = true; }   // glide from wherever the camera is now
      showcaseWas = true;
      // after the finish: from the right side, a little ahead, looking at the cab: the driver and the passengers are seen (the pose of the mock-ups)
      const fx = -Math.sin(h), fz = -Math.cos(h), rx = Math.cos(h), rz = -Math.sin(h);
      tmpV.set(x + fx * 1.6 + rx * 3.1, gy + 1.9, z + fz * 1.6 + rz * 3.1);
      tmpV.y = Math.max(tmpV.y, groundY(tmpV.x, tmpV.z) + 1.2);
      if (!chaseInit) { chasePos.copy(tmpV); chaseInit = true; }
      chasePos.lerp(tmpV, 1 - Math.exp(-frameDt * 2.5));
      camera.position.copy(chasePos);
      chaseLook.set(x - fx * 0.3, gy + 1.1, z - fz * 0.3);
      camera.lookAt(chaseLook);
      if (run && Math.abs(camera.fov - verticalFov(IS_PHONE ? 100 : 95, camera.aspect)) > 0.05) { camera.fov = verticalFov(IS_PHONE ? 100 : 95, camera.aspect); camera.updateProjectionMatrix(); }
    } else if (run || phys.T.arcade) {   // the free ride too: at its speeds the plain camera fell behind
      if (showcaseWas) { showcaseWas = false; chaseInit = false; }
      // Crazy Tuk (src/game/arcadeCam.js): higher and farther with the speed, a wider view, the nitro shakes it lightly,
      // never inside the tuk-tuk and never behind a wall
      if (!chaseInit) { arcadeCam.reset(); chaseInit = true; }
      const c = arcadeCam.update(frameDt, { x, z, gy, heading: h, vx: phys.vx, vz: phys.vz, kmh: Math.abs(phys.forwardSpeed) * 3.6, nitro: phys.nitro.active, lookYaw, lookPitch }, world, groundY);
      camera.position.set(c.px, c.py, c.pz);
      chaseLook.set(c.lx, c.ly, c.lz);
      camera.lookAt(chaseLook);
      if (gaze) gazeUp(frameDt, x, gy, z);
      if (c.roll) camera.rotateZ(c.roll);
      const fovV = verticalFov((IS_PHONE ? 100 : 95) + c.fovAdd, camera.aspect);
      if (Math.abs(camera.fov - fovV) > 0.05) { camera.fov = fovV; camera.updateProjectionMatrix(); }
    } else {
      if (showcaseWas) { showcaseWas = false; chasePos.copy(camera.position); }
      const a = h + lookYaw, [far, high] = orbit(7, 3.2, lookPitch), back = freeBack(world, x, z, -Math.sin(a), -Math.cos(a), far);   // a wall behind: nearer and higher
      tmpV.set(Math.sin(a) * back + x, gy + high + (1 - back / far) * 3, Math.cos(a) * back + z);
      tmpV.y = Math.max(tmpV.y, groundY(tmpV.x, tmpV.z) + 1.5);
      if (!chaseInit) { chasePos.copy(tmpV); chaseInit = true; }
      chasePos.lerp(tmpV, 1 - Math.exp(-frameDt * 4));
      camera.position.copy(chasePos);
      chaseLook.set(x, gy + 1.2, z);
      camera.lookAt(chaseLook);
    }
  }
  if (title.isOpen && !inVR) {
    if (camera.parent !== scene) scene.add(camera);   // the camera is free of the cab (the cockpit holder) while the title is up
    titleAngle += frameDt; titleLive = true;
    if (raceUi.garageOpen) {   // the garage: slowly round the tuk-tuk, which stays in the part of the screen the panel leaves free
      const gy = groundY(x, z), th = tuk.group.rotation.y, a = th + 0.6 + titleAngle * 0.28, wide = innerWidth > innerHeight, sl = tuk.car === 'sleigh' ? 1 : 0, d = (wide ? 7.4 : 9) + sl * 2.6, ahead = sl * 0.7, cx = x - Math.sin(th) * ahead, cz = z - Math.cos(th) * ahead, px = cx + Math.sin(a) * d, pz = cz + Math.cos(a) * d, k = wide ? 2.1 + sl * 0.9 : 0;   // the reindeer need more room
      camera.position.set(px, Math.max(gy + 2.7, groundY(px, pz) + 1), pz); camera.lookAt(cx + Math.cos(a) * k, gy + (wide ? 1.05 : -0.6), cz - Math.sin(a) * k); straightLens(verticalFov(IS_PHONE ? 78 : 68, innerWidth / innerHeight));
    } else titleView();
  } else if (titleLive) { titleLive = false; straightLens(camera.fov); setCamMode(camMode); chaseInit = false; applyFov(); if (!IS_PHONE) { camera.fov = 72; camera.updateProjectionMatrix(); } }   // the PC cockpit's own field of view
  camera.updateMatrixWorld(); pickView.update(frameDt, title.isOpen ? null : onRoad, onFoot ? foot : { x: tuk.group.position.x, z: tuk.group.position.z, vx: phys.vx, vz: phys.vz }, camera, title.isOpen || inVR || onFoot ? 0 : Math.abs(phys.forwardSpeed) * 3.6);
  stories.frame(frameDt, storyTime()); if (walks) walks.frame(paused ? 0 : frameDt, walkTime());
  if (run && arcadeFx) {
    // gate beacon, arrow over the tuk-tuk, drift smoke and tyre marks (src/game/arcadeFx.js), after the camera moved
    const g = run.done ? null : run.gate, sliding = phys.slipSpeed > ARCADE.driftSmoke && phys.grip < 0.8 && Math.abs(phys.forwardSpeed) > 6;
    if (sliding) frameTag += 'drift '; if (phys.nitro.active) frameTag += 'nitro ';
    arcadeFx.beacon.update(frameDt, camera.position.x, camera.position.z);
    arcadeFx.arrow.update(frameDt, x, groundY(x, z), z, g && run.state === 'running' ? run.aim : null, h, camera.position.x, camera.position.y, camera.position.z);
    arcadeFx.drift.update(frameDt, { x, z, heading: h, groundAt: groundY, sliding, amount: Math.min(1, phys.slipSpeed / 9), cam: camera, viewH: renderer.domElement.height });
  }
  if ((mission || (fares && fares.tour)) && arcadeFx) {
    const own = fares && fares.tour, a = own ? fares.aim : mission.aim, sliding = phys.slipSpeed > ARCADE.driftSmoke && phys.grip < 0.8 && Math.abs(phys.forwardSpeed) > 6; missionBeacon(a);
    arcadeFx.beacon.update(frameDt, camera.position.x, camera.position.z); arcadeFx.spark.update(frameDt);
    arcadeFx.arrow.update(frameDt, onFoot ? foot.x : x, onFoot ? foot.walker.y : groundY(x, z), onFoot ? foot.z : z, own || mission.running ? a : null, onFoot ? foot.cam.yaw : h, camera.position.x, camera.position.y, camera.position.z);
    arcadeFx.drift.update(frameDt, { x, z, heading: h, groundAt: groundY, sliding, amount: Math.min(1, phys.slipSpeed / 9), cam: camera, viewH: renderer.domElement.height });
  }
  freeDrift(frameDt, x, z, h);
  comfort.update(frameDt, phys, Math.max(impact, verge), (inVR || vignetteOnDesktop) && camMode === 'cockpit', cab.pitchRate, phys.nitro.active);

  if (traffic) {   // moving cars, in the free ride only: the races, the tours and the mission count on empty streets
    const on = gameMode === 'free' && !mission && !run && !tour && !benchOn; if (!on) traffic.cars = []; traffic.on = on;
    if (!paused) traffic.update(Math.min(frameDt, 0.1), performance.now() / 1000, onFoot ? { x: foot.x, z: foot.z, h: 0, vx: 0, vz: 0, solid: false, also: [[phys.x, phys.z]] } : { x: phys.x, z: phys.z, h: phys.heading, vx: phys.vx, vz: phys.vz, w: phys.spin, solid: !title.isOpen, shove: (p) => phys.shove(p) }, inView);
    for (const k of traffic.hits) { arcadeSound.play(k.closing > 7 ? 'hit.heavy' : 'hit.medium', {}, 0.2); buzz(k.closing > 7 ? 120 : 50); }
    real.traffic.draw(traffic.cars, camera);
  }
  if (real && real.shadows.todo) frameTag += 'shadow ';
  if (real) real.tick(frameDt, foot.x, foot.z, foot.scare);   // passers-by
  gpu.poll();
  gpu.begin();
  const renderStart = performance.now();
  for (let i = 0; i < stress; i++) { if (real) real.render(camera); else renderer.render(scene, camera); }
  if (title.isOpen) title.drawn(performance.now());
  const renderMs = performance.now() - renderStart;   // CPU time to submit the frame (not the GPU time)
  gpu.end();
  perf.calls = renderer.info.render.calls;
  perf.tris = renderer.info.render.triangles;

  perf.frames++;
  if (now - perf.since >= 500) {
    perf.fps = (perf.frames * 1000) / (now - perf.since);
    perf.frames = 0; perf.since = now;
  }
  flashT -= frameDt;
  dashTimer -= frameDt;
  if (dashTimer <= 0) {
    const dashStart = performance.now();
    dashTimer = 0.2;
    let msg = '', msgColor;
    if (flashT > 0) { msg = flashText; msgColor = flashColor; }
    else if (phys.edgeDist < TUNING.edgeZone) msg = t('vr.center');
    else if (bars.invalid) msg = t('vr.hands');
    else if (steeringMode === 'hands' && inVR && bars.releasedFor > 1.5 && Math.abs(phys.forwardSpeed) > 1 && !xrIn.stickActive) msg = t('vr.grab');
    const session = inVR && renderer.xr.getSession();
    const gpuMs = gpu.take(), cpuMs = cpu.n ? (cpu.ms = cpu.sum / cpu.n, cpu.sum = cpu.n = 0, cpu.ms) : cpu.ms;
    if (gpuMs != null) gpuLatest = gpuMs;
    const panel = tourPanel();
    if (hudIn3D) tuk.dashboard.draw({
      speed: phys.forwardSpeed, msg, msgColor, tour: panel,
      nitro: { state: phys.nitro.active ? 'active' : phys.nitro.charge < 1 ? 'charge' : 'ready', level: phys.nitro.active && !phys.T.nitroTank ? 1 - phys.nitro.t / phys.T.nitroTime : phys.nitro.charge, left: Math.ceil((1 - phys.nitro.charge) * phys.T.nitroRecharge) },
      stats: showStats ? { fps: Math.round(perf.fps), calls: perf.calls, tris: perf.tris, hz: session && session.frameRate ? Math.round(session.frameRate) : 0,
        gpuMs: gpuMs == null ? null : Math.round(gpuMs * 10) / 10, cpuMs: cpuMs == null ? null : Math.round(cpuMs * 10) / 10, stress } : null,
    });
    hud.update(!inVR && !title.isOpen, panel);
    if (phone) phone.update({ msg, msgColor, panel });
    if (touch && tapHintsUntil && clock.t > tapHintsUntil) { tapHintsUntil = 0; touch.setTapHints(false); }
    if (touch && phys.T.nitroTank) touch.setNitro({ state: phys.nitro.active ? 'active' : phys.nitro.charge > 0.05 ? 'ready' : 'charge', level: phys.nitro.charge, left: Math.round(phys.nitro.charge * 100) });
    else if (touch) touch.setNitro({ state: phys.nitro.active ? 'active' : phys.nitro.charge < 1 ? 'charge' : 'ready', level: phys.nitro.active && !phys.T.nitroTank ? 1 - phys.nitro.t / phys.T.nitroTime : phys.nitro.charge, left: Math.ceil((1 - phys.nitro.charge) * phys.T.nitroRecharge) });
    if (mission || (fares && fares.tour)) missionHud();
    if (run) {
      const g = run.gate;
      if (race) raceUi.update(race);
      arcadeHud.update({ timeLeft: run.timeLeft, clock: race ? fmtRace(run.clock) : null, pocket: run.pocket, stake: run.stake, combo: run.combo, effects: effects(), kmh: phys.forwardSpeed * 3.6, card: run.card, off: run.off.on && run.state === 'running',
        gateIndex: run.gates.slice(0, run.next).filter((q) => !q.bonus).length - (g && g.bonus ? 1 : 0), gateCount: run.regular, gateTitle: g ? (g.finish ? t('hud.finishGate', { v: g.title }) : g.bonus ? t('hud.bonusGate', { v: g.title }) : g.title) : '', gateDist: g ? Math.hypot(g.p[0] - phys.x, g.p[1] - phys.z) : null });
    }
    dashMs = performance.now() - dashStart;
    debugEl.style.display = showStats && !inVR ? 'block' : 'none';
    if (showStats) {
      debugEl.textContent = `${perf.fps.toFixed(0)} FPS\ncalls ${perf.calls}  tris ${perf.tris}\n` +
        `speed ${(phys.forwardSpeed * 3.6).toFixed(1)} km/h  pos ${phys.x.toFixed(0)}, ${phys.z.toFixed(0)}  h ${phys.y.toFixed(1)} m  grade ${(phys.grade * 100).toFixed(0)}%  roll ${(phys.roll * 57.3).toFixed(1)}°`;
    }
  }
  keys.endFrame(); resume.tick(frameDt);
  const frameMs = performance.now() - cpuStart;
  cpu.sum += frameMs; cpu.n++;
  pace.frame(now, !title.isOpen && !inVR); frameStats.frame(now, { calls: perf.calls, tris: perf.tris, cpuMs: frameMs, gpuMs: gpuLatest, renderMs, dashMs, tag: frameTag });
frameTag = '';
}
const loadedAt = performance.now();   // since the navigation start: how long the whole loading took
if (real) real.warm(camera);
renderer.setAnimationLoop(frame);
if (real) setTimeout(async () => { for (const m of await real.later()) { const s = m.boundingSphere || m.geometry.boundingSphere || (m.geometry.computeBoundingSphere(), m.geometry.boundingSphere); cullable.push({ m, far: CULL_DIST, c: s.center, r: s.radius }); } }, 2500);   // the menu stands first

// ---------- the title screen (src/ui/titleScreen.js, 0.19.0) ----------
// The old start card is gone: the title shows Crazy Tuk (with the level), Real tour (with the tour), Free ride, Settings, Help, EN | UA.
// While it is open the game stands at the hotel behind it and the camera circles the tuk-tuk (the live background, frame()).
const vrButton = VRButton.createButton(renderer);
vrButton.id = 'vrbutton'; vrButton.hidden = true;   // in the menu only where there is a headset: "VR not supported" is no use to a guest
if (navigator.xr) navigator.xr.isSessionSupported('immersive-vr').then((ok) => { vrButton.hidden = !ok; }, () => { /* not allowed here */ });
const levelName = (l) => (l.mine ? '✎ ' : '') + levelTitle(l, getLang());
// the Crazy Tuk level: chosen on the title screen or in the phone's menu; in a run it starts the level at once
function setLevel(id) {
  if (!levelById(id)) return false;
  trialLevel = null; levelId = id; saveSetting('arcade.level', id); updateBestLabel();
  raceCfg = null; if (run) startArcade();
  return true;
}
function setTour(id) {
  if (!tourSpec || !tourSpec.tours.some((x) => x.id === id)) return false;
  tourId = id; saveSetting('tourId', id); if (gameMode === 'tour') startTour(); updateBestLabel();
  return true;
}
// the gas latched by a swipe up on the pedal (touchControls.js), for drifts outside Crazy Tuk's own auto-gas: the brake holds it back, a stop switches it off,
// and so does a guest who has said yes (the tuk-tuk must stand for him)
let gasLockWas = false;
function latchedGas(onFoot) {
  touch.setLockable(!!phys.T.arcade && !onFoot && !foot.leaving && !title.isOpen);
  if (touch.gasLock && fares && fares.still) { touch.unlockGas(); input.throttle = touch.gas; }
  if (touch.gasLock && input.brake > 0) { input.throttle = 0; if (Math.abs(phys.forwardSpeed) < 1.5) touch.unlockGas(); }
  if (touch.gasLock && !gasLockWas) {   // what it is for, the first times on a device
    const n = loadSetting('gas.told', 0) || 0; if (n < 3) { saveSetting('gas.told', n + 1); flash(t('msg.gasLock'), 4.5); }
  }
  gasLockWas = touch.gasLock;
}
// the smoke and the tyre marks of a drift in the free ride too (in a run, a mission and a guest's tour they are drawn with their beacons above)
function freeDrift(dt, x, z, h) {
  if (run || mission || (fares && fares.tour)) return;
  const here = gameMode === 'free' && !tour && !inVR && !benchOn && !title.isOpen;
  if (!arcadeFx) { if (!here || !(input.handbrake || (touch && touch.gasLock))) return; arcadeFx = new ArcadeFx(scene); arcadeFx.precompile(renderer, scene, camera); }
  if (arcadeFx.on !== here) arcadeFx.enable(here);
  if (!here) return;
  const sliding = !foot.on && phys.slipSpeed > ARCADE.driftSmoke && phys.grip < 0.8 && Math.abs(phys.forwardSpeed) > 6;
  arcadeFx.drift.update(dt, { x, z, heading: h, groundAt: groundY, sliding, amount: Math.min(1, phys.slipSpeed / 9), cam: camera, viewH: renderer.domElement.height });
}
// settings kept for every viewer: auto-gas (Crazy Tuk), sound, music (the phone's menu rows and the title's rows use the same keys)
function applyAutoGas() { if (touch && run) touch.setAutoGas(!manualGas()); }
function applySound() {
  const sound = loadSetting('sound.on', true) !== false, music = loadSetting('music.on', true) !== false;
  horn.setMuted(!sound); arcadeSound.setSound(sound); arcadeSound.setMusic(music);
}
applySound();
const storyDefs = [{ label: 'sto.hints', group: 'game', check: true, get: () => stories.hints, set: (v) => stories.setHints(!!v, true) }, { label: 'sto.marks', group: 'game', check: true, get: () => loadSetting('stories.marks', true) !== false, set: (v) => saveSetting('stories.marks', v) }, { label: 'sto.auto', group: 'sound', check: true, get: () => loadSetting('stories.auto', false) === true, set: (v) => saveSetting('stories.auto', v) }];
const fareDef = { label: 'fare.setting', group: 'game', check: true, get: () => faresOn, set: (v) => setFaresOn(v) };
const helpDef = { label: 'cls.help', group: 'drive', check: true, get: cornerHelp, set: (v) => saveSetting('race.help', v) };
// the PC rows of the title's Settings drawer (the phone's are the phone menu's, phone.settingsDefs)
const pcDefs = [
  { label: 'set.autoGas', group: 'drive', check: true, get: () => !manualGas(), set: (v) => { saveSetting('arcade.manualGas', !v); applyAutoGas(); } },
  { label: 'set.sound', group: 'sound', check: true, get: () => loadSetting('sound.on', true) !== false, set: (v) => { saveSetting('sound.on', v); applySound(); } },
  { label: 'set.music', group: 'sound', check: true, get: () => loadSetting('music.on', true) !== false, set: (v) => { saveSetting('music.on', v); applySound(); } },
  { label: 'set.vrSteer', group: 'vr', options: () => [['stick', t('set.vrStick')], ['hands', t('set.vrHands')]], get: () => steeringMode, set: (v) => setSteeringMode(v) },
  { label: 'set.vrVignette', group: 'vr', options: () => VIGNETTE_LEVELS.map((l) => [l.id, t(l.label)]), get: () => comfort.level.id, set: (v) => comfort.setLevel(VIGNETTE_LEVELS.find((l) => l.id === v)) },
  { label: 'set.tilt', group: 'picture', options: () => TILT_LEVELS.map((l) => [l.id, t(l.label)]), get: () => tilt.id, set: (v) => setTilt(TILT_LEVELS.find((l) => l.id === v) || TILT_LEVELS[0]) },
  { label: 'set.vrVibration', group: 'vr', check: true, get: () => bars.engineVibration, set: (v) => { bars.engineVibration = v; saveSetting('engineVibration', v); } },
];
if (tourError) console.warn(tourError);
if (!tourSpec || !graph) { if (gameMode !== 'free') gameMode = 'free'; }
// the game behind the title: the tour's start (the tuk-tuk at the hotel, the tourists waiting) when there is one
let titleBgMode = gameMode;   // the mode the player will get on the first "play" (?mode=, or the last one)
if (tourSpec && graph) { gameMode = 'tour'; if (!startTour()) gameMode = 'free'; }
let titleAngle = 0, titleLive = false;   // s since the title opened; whether it has the camera
// Where the tuk-tuk stands: for the title on the mosaic of the Explanada, facing the sea end of it, where the loading screen has drawn the avenue (src/ui/poster.js); for the
// garage in the Rambla, where the camera has room to go round it
const TITLE_SPOT = { x: 452.33, z: 179.2, heading: -1.0976 }, GARAGE_SPOT = realLook ? { x: 235.6, z: 143.5, heading: 0.41 } : { x: 467.7, z: 190.6, heading: 2.04 };
const LAMP = 1.3, LAMP_UP = { monster: 0.8, sleigh: null };   // m: from the middle of the tuk-tuk to its headlamp; the vehicles that have it higher, or none in the middle (nor have those of fleet.js)
function titleSpot() { const S = raceUi.garageOpen ? GARAGE_SPOT : TITLE_SPOT; phys.teleport(S.x, S.z, S.heading); cab.snap = true; chaseInit = false; trail.length = 0; trailLast = null; }
// The camera stands before the tuk-tuk and keeps its headlamp at the point of the screen where the logo had it (title.stand()): not by turning, which would move the avenue,
// but by shifting the lens. After the first look it sways slowly round the lamp.
function titleView() {
  const S = title.stand(), s = title.lit ? titleAngle : 0, go = Math.min(1, s / 9), ease = go * go * (3 - 2 * go), a = TITLE_SPOT.heading + Math.PI + ease * 0.15 * Math.sin(s * 0.21), D = VIEW.d * (1 - ease * 0.07 * (1 - Math.cos(s * 0.13))), eye = VIEW.eye + ease * 0.18 * (1 - Math.cos(s * 0.17));
  const lx = TITLE_SPOT.x - Math.sin(TITLE_SPOT.heading) * LAMP, lz = TITLE_SPOT.z - Math.cos(TITLE_SPOT.heading) * LAMP, gy = groundY(TITLE_SPOT.x, TITLE_SPOT.z);
  camera.position.set(lx + Math.sin(a) * D, gy + eye, lz + Math.cos(a) * D); camera.rotation.set(0, a, 0);
  const f = S.m * VIEW.d, up = S.y - (eye - VIEW.lamp) * f / D, w = 2 * Math.max(S.x, S.w - S.x), h = 2 * Math.max(up, S.h - up);   // px: the focal length, the height of the horizon, the picture of which the screen is a part
  camera.fov = 2 * Math.atan(h / 2 / f) * 180 / Math.PI; camera.setViewOffset(w, h, w / 2 - S.x, h / 2 - up, S.w, S.h);
  title.lamp = fleetCar(tuk.car) ? null : tuk.car in LAMP_UP ? LAMP_UP[tuk.car] : 0;
}
function straightLens(fov) { if (camera.view && camera.view.enabled) camera.clearViewOffset(); else if (Math.abs(camera.fov - fov) < 0.05) return; camera.aspect = innerWidth / innerHeight; camera.fov = fov; camera.updateProjectionMatrix(); }
// an interrupted free ride (src/game/resume.js): the title offers to go on from the same place
const resume = createResume({ riding: () => gameMode === 'free' && !mission && !run && !tour && !title.isOpen && !benchOn && !inVR, state: () => ({ x: phys.x, z: phys.z, h: phys.heading, euro: freeEuro }) });
reloadOnLostContext(renderer.domElement, resume.keep);
function resumeRide(e) {
  const r = resume.take(); if (!r) return; play('free', e); phys.teleport(r.x, r.z, r.h); if (!phys.fits(r.x, r.z, r.h)) resetToRoad();
  freeEuro = Number.isFinite(r.euro) ? Math.max(0, Math.min(10, r.euro)) : 0; cab.snap = true; chaseInit = false;
}
// "Take me there" on the card of a story, in the free ride only: the tuk-tuk stands on the road in front of the thing, and its story is offered
const canGo = () => gameMode === 'free' && !mission && !race && !tour && !run && !title.isOpen && !inVR && !benchOn && !(fares && (fares.busy || fares.tour));
// a road sign between the camera, 7 m behind (x, z), and what it looks at along (ux, uz)
const signInView = (x, z, ux, uz) => !!signs && signs.signs.some(([, sx, sz]) => { const a = (sx - x) * ux + (sz - z) * uz + 7, b = Math.abs((sx - x) * uz - (sz - z) * ux); return a > 0 && a < 13 && b < 0.7 + a * 0.09; });
function goThere(id) {
  const p = canGo() && stories.halt(id, (x, z, h) => phys.fits(x, z, h) && x > bounds.minX + 30 && x < bounds.maxX - 30 && z > bounds.minZ + 30 && z < bounds.maxZ - 30, (x, z, ux, uz) => freeBack(world, x, z, ux, uz, 7.5) > 6 && !signInView(x, z, ux, uz)); if (!p) return false; if (touch) touch.unlockGas(); if (fullMap.isOpen) fullMap.close(); foot.end(); phys.teleport(p[0], p[1], p[2]); cab.snap = true; chaseInit = false; trail.length = 0; trailLast = null; stories.offer(id);
  // the camera turns to the thing and looks up at it; it goes back behind the tuk-tuk by itself on the way
  const s = stories.data.byId.get(stories.current); if (s && s.at) { const turn = Math.atan2(-(s.at[0] - p[0]), -(s.at[1] - p[1])) - p[2], tall = s.ground + s.h - groundY(p[0], p[1]) > 5; lookYaw = Math.atan2(Math.sin(turn), Math.cos(turn)); lookPitch = tall ? 0.2 : 0; lookIdle = 0; if (touch) Object.assign(touch, { yaw: lookYaw, pitch: lookPitch, idle: 0, centring: false });
    gaze = { x: s.at[0], z: s.at[1], y: s.ground + Math.min(s.h, 24) * 0.6, yaw: lookYaw, pitch: lookPitch, k: 0, go: false }; }   // a small thing too: the line of its story would lie over it
  return true;
}
// the look goes up to the thing, no farther than the roof of the tuk-tuk stays in the picture, until he drives off or turns the camera himself
function gazeUp(dt, x, gy, z) {
  if (Math.abs(phys.forwardSpeed) > 1.5 || Math.abs(lookYaw - gaze.yaw) > 0.03 || Math.abs(lookPitch - gaze.pitch) > 0.03) gaze.go = true; gaze.k = gaze.go ? gaze.k * Math.exp(-dt * 3) : Math.min(1, gaze.k + dt * 0.9); if (gaze.go && gaze.k < 0.02) { gaze = null; return; }
  const c = camera.position, now = Math.asin(camera.getWorldDirection(tmpV).y), up = Math.min(Math.atan2(gaze.y - c.y, Math.hypot(gaze.x - c.x, gaze.z - c.z)), Math.atan2(gy + 2 - c.y, Math.hypot(x - c.x, z - c.z)) + camera.fov * Math.PI / 360 * 0.8); if (up > now) camera.rotateX((up - now) * gaze.k * gaze.k * (3 - 2 * gaze.k));
}
// index.html?place=townHall (the ids of data/stories-map.json): a link to one place, for TukTuk OS and for friends; the title offers to ride there
let link = params.get('place') || null;
function linkRide(e) { const id = link; link = null; play('free', e); if (!goThere(id)) stories.read(id); }
stories.ready.then((S) => { if (S && tourSpec) { applyStories(tourSpec, stories.texts); specMemo = null; } if (link && !(S && S.of(link))) link = null; if (link) title.relabel(); });
// the player pressed a mode: close the title, start the mode; on a phone the full screen and the landscape lock go with the tap
function play(mode, e) {
  if (!['arcade', 'tour', 'free', 'race', 'mission', 'town'].includes(mode)) mode = titleBgMode;
  horn.unlock();
  if (phone) phone.onStart({ gesture: !!(e && e.isTrusted) });
  if (phone && title.isOpen) phone.closeMenu();
  title.show(false); count('play');
  setGameMode(mode);   // a fresh start of the mode (the background tour had the tuk-tuk at the title spot)
  if (!run) { arcadeSound.setOn(true); arcadeSound.setSection(mode === 'mission' ? 'drive' : null); }   // no music in the free ride, the common town and the guided tour: only the sounds of the road
  if (mode === 'tour' && tour) handleTourEvents();
  renderer.domElement.focus();
}
// the pause menu's "Main menu" (and Esc on the PC): back to the title with the game reset to the hotel behind it
// keep: the live room stays open (back to its lobby)
function goHome(keep = false) {
  if (keep !== true && live) live.leave();
  if (title.isOpen || inVR) return;
  raceUi.close(); stories.stop();
  if (fullMap.isOpen) fullMap.close();
  if (phone) phone.onHome();
  if (tourSpec && graph) setGameMode('tour'); else setGameMode('free');
  resume.forget(); title.show(true);
}
// the cards of the routes (src/ui/routePicker.js): for each level the way it goes along the streets, as the little map shows it
const routeLines = new Map();   // the level as text -> { line, stopsAt }
function routeOf(l) {
  const key = JSON.stringify([l.start, l.items]); let r = routeLines.get(key); if (r) return r;
  const places = city.tour.places, at = (it) => it.p || (it.place && places[it.place] && places[it.place].p), first = at(l.start || {});
  const way = [first, ...l.items.map(at)].filter(Boolean), found = graph && way.length > 1 ? graph.routeVia(way) : null;
  r = { line: found ? found.pts : way, stopsAt: l.items.filter((i) => i.k === 'gate' && !i.bonus && !i.finish).map(at).filter(Boolean) };
  routeLines.set(key, r); return r;
}
const routeAbout = (id) => { const k = `route.about.${id}`, s = t(k); return s === k ? '' : s; };
const routePicker = city.tour ? createRoutePicker({
  city, current: () => levelId, pick: setLevel,
  routes: () => levels.map((l) => ({ id: l.id, name: levelName(l), about: l.mine ? '' : routeAbout(l.id), minutes: l.time && l.time.par ? Math.round(l.time.par / 60) : 0, stops: l.items.filter((i) => i.k === 'gate' && !i.bonus).length, hard: l.group === 'hard', ...routeOf(l) })),
}) : null;
const openRoutes = (after) => { if (routePicker) routePicker.open(after); };
Object.assign(G, {
  play, levels: () => levels.map((l) => [l.id, levelName(l), l.group]), level: () => levelId, setLevel, openRoutes,
  tours: () => (tourSpec ? tourSpec.tours.map((tr) => [tr.id, pick(tourTitleOf(tr))]) : []), tour: () => tourId, setTour,
  canResume: () => !!link || !!resume.offer, resume: (e) => (link ? linkRide(e) : resumeRide(e)), resumeLabel: () => { const q = link && stories.text(link); return q ? t('title.toPlace', { v: q.name }) : t('title.resume'); },
  best: titleBest, hasTour: () => !!(tourSpec && graph), settingsDefs: () => [...(touch ? phone.settingsDefs.filter((d) => d.group !== 'level') : pcDefs), helpDef, fareDef, ...storyDefs],
  credit: fullCredit,
});
// on open: the menu track (Crazy Tuk keeps it on its countdown and summary)
// one line over the game; the long list opens with a click
function placeAttr() { $('attr').innerHTML = `<details><summary>© OpenStreetMap contributors · © IGN · <u>${t('title.creditsLink')}</u></summary>${fullCredit()}</details>`; }
title.onOpen = () => { titleAngle = 0; titleSpot(); arcadeSound.musicPlayer.set('menu'); if (rotateGuard) rotateGuard.quiet = true; $('attr').style.display = 'none'; };
title.onLit = () => { titleAngle = 0; driver.cheer(); };
title.onClose = () => { chaseInit = false; cab.snap = true; if (rotateGuard) rotateGuard.quiet = false; $('attr').style.display = ''; };
$('attr').style.display = 'none';
if (rotateGuard) rotateGuard.quiet = true;
if (tourSpec && graph) titleSpot();
// the menu music needs a tap first (autoplay): the first touch, click or key starts it; the 'Музика' switch rules as usual. The end of a touch, not its beginning: only that is a tap
// for an iPhone. Every later tap brings back the sound that a phone call has stopped; out of sight the game is silent (in the headset the page itself may count as hidden)
arcadeSound.musicPlayer.set('menu');
const soundTap = () => { horn.wake(); arcadeSound.musicPlayer.tapped(); };
for (const ev of ['touchend', 'click', 'keydown']) addEventListener(ev, soundTap, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { const off = document.hidden && !inVR; if (off) horn.sleep(); else horn.wake(); arcadeSound.musicPlayer.setHidden(off); if (off && touch) touch.unlockGas(); });   // and the latched gas: the tuk-tuk must not drive off by itself on coming back
title.onLang = () => { placeCredits(); if (tour && gameMode === 'tour' && tour.state === 'waiting') { startTour(); if (title.isOpen) titleSpot(); } placeAttr(); };
placeAttr();
// Esc on a PC: the pause menu (a second Esc closes it, Help closes first); the title is reached through "Main menu"
addEventListener('keydown', (e) => {
  if (e.code !== 'Escape' || e.repeat || title.isOpen || inVR || fullMap.isOpen || raceUi.sheetOpen || firstRun.isOpen || (levelEditor && levelEditor.isOpen) || (soundLab && soundLab.isOpen)) return;
  if (helpLayer.isOpen) helpLayer.close(); else if (phone.menuOpen) phone.closeMenu(); else phone.openMenu();
});
updateBestLabel();

// ---------- diagnostics UI and ?bench (phone stage F0, docs/plan-phone.md) ----------
let bench = null;
const benchStations = benchOn && graph ? buildStations(city, graph, groundY) : [];
const benchApi = {
  place(x, z, heading) { phys.teleport(x, z, heading); cab.snap = true; chaseInit = false; },
  look(yaw, pitch) { lookYaw = yaw; lookPitch = pitch; },
  air(x, y, z, tx, ty, tz) { setCamMode('free'); camera.position.set(x, y, z); camera.lookAt(tx, ty, tz); },
  cockpit() { if (camMode !== 'cockpit') setCamMode('cockpit'); lookYaw = 0; lookPitch = 0; },
  groundY,
};
const reportCtx = {
  renderer, stats: frameStats, get cap() { return frameCap.fps; },
  get bench() { return bench; },
  game: () => ({
    version: VERSION,
    info: {
      'інтерфейс': `${UI}${IS_PHONE ? ' (телефон)' : ''}; ?bench ${benchOn ? benchPasses + ' пр.' : 'ні'}`,
      'режим / камера': `${gameMode}${run ? ' (шалена їзда, ' + run.state + ')' : ''} / ${camMode}; нахил кабіни: ${tilt.label}`,
      'місто': `${city.buildings.length} будинків, ${city.roads.length} вулиць; terrain=${terrainMode ? 'так' : 'ні'} tex=${texMode} photo=${photoMode} model=${modelMode}`,
      'завантаження': `усього ${(loadedAt / 1000).toFixed(1)} с від відкриття; місто ${buildMs.toFixed(0)} мс, шейдери ${compileMs.toFixed(0)} мс${tiles ? `, плитки ${tiles.ms.toFixed(0)} мс (${(tiles.bytes / 1048576).toFixed(1)} МБ)` : ''}`,
      'побудова міста': JSON.stringify(cityStats).slice(0, 400),
      'позиція': `x ${phys.x.toFixed(0)}, z ${phys.z.toFixed(0)}, висота ${phys.y.toFixed(1)} м, швидкість ${(phys.forwardSpeed * 3.6).toFixed(0)} км/год`,
      'відсікання / туман': `${CULL_DIST} м / 300–1150 м`,
      'звук': arcadeSound.report() + ` · збережено: sound.on=${loadSetting('sound.on', 'типово')}, music.on=${loadSetting('music.on', 'типово')}`,
      'підігрів і маска': `warm-up ${warmMs.toFixed(0)} мс; маска слідів: ${cityStats.footMs != null ? cityStats.footMs + ' мс, ' + cityStats.footRoads + ' доріг' : 'вимкнена'}; 3D-панель кабіни: ${hudIn3D ? 'так' : 'ні (HTML-інтерфейс)'}`,
      ...screenReport(),
    },
  }),
};
let diagUI = null;
// A guest has no use for the FPS button: it stands on the owner's device, where somebody has already used it, and after the first look at the diagnostics (pause menu, Settings)
const fpsButton = () => editorOn || benchOn || params.has('diag') || loadSetting('diagWidget.v2', null) !== null;
function runBench() {
  if (!graph || benchStations.length < 3) { flash('Замір недоступний: немає графа доріг або місць', 5, '#ff7a5c'); return; }
  bench = new Bench({ stations: benchStations, stats: frameStats, api: benchApi, passes: benchPasses, ...benchTime });
  bench.onDone = () => { diagUI.setProgress(null); diagUI.open(); };
  title.show(false);
  diagUI.close();
  if (IS_PHONE && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
  bench.start();
}
function benchUrl() {
  const u = new URL(location.href);
  for (const k of ['mode', 'tour', 'autostart']) u.searchParams.delete(k);
  if (!u.searchParams.has('bench')) u.searchParams.set('bench', '1');
  return u.href;
}
if (IS_PHONE || benchOn || params.has('diag')) {
  diagUI = createDiagUI({ stats: frameStats, get cap() { return frameCap.fps; }, visible: benchOn || (IS_PHONE && !touch), side: touch ? 'right' : 'left', getReport: () => buildReport(reportCtx), onBench: () => (benchOn ? runBench() : (location.href = benchUrl())) });
  setInterval(() => { if (bench) diagUI.setProgress(bench.status()); }, 250);
  if (touch) diagUI.setVisible(false);   // the phone start screen is crowded: the FPS button appears when the game starts (fpsButton)
  if (benchOn) {
    title.show(false);
    if (benchStations.length < 3) diagUI.open();
    else diagUI.showIntro({ passes: benchPasses, stations: benchStations.length, per: (benchTime.warmup ?? 2.5) + (benchTime.measure ?? 8), onStart: runBench });
  }
}

// ---------- phone interface (docs/plan-phone.md, stage F1) ----------
{   // the pause menu: the phone's, and on a PC (Esc) the same one without the phone-only rows
  phone = createPhoneUi({
    touch, pc: !touch,
    api: {
      timeOfDay: realLook ? timeOfDay : null,
      moreSettings: () => [helpDef, fareDef, ...storyDefs],
      setPaused: (p) => { paused = p; if (p) { foot.hush(); stories.hold(); } else { last = performance.now(); stories.goOn(); } },
      resetToRoad: () => { foot.end(); resetToRoad(); flash(t('msg.backOnRoad'), 2); },
      restartTour: () => { if (mission) flash(t('live.noRestart'), 2.5, '#ffd166'); else if (run) startArcade(); else if (gameMode !== 'tour') setGameMode('tour'); else startTour(); },
      startArcade: () => setGameMode('arcade'), applyAutoGas, applySound, levels: () => levels.map((l) => [l.id, levelName(l), l.group]), editorEnabled: () => !!levelEditor, soundLabEnabled: () => !!soundLab, openSoundLab: () => { if (soundLab) soundLab.open(); }, openEditor: () => { if (levelEditor) levelEditor.open(); }, level: () => levelId, openRoutes: (after) => G.openRoutes && G.openRoutes(after),
      newTour: () => tourButton(),
      freeRide: () => setGameMode('free'),
      hasTour: () => !!tour || !!run, isArcade: () => !!run, hasTourSpec: () => !!(tourSpec && graph),
      cycleTilt, tiltLabel: () => t(tilt.label),
      toggleCamera: () => { if (foot.on) return; setCamMode(camMode === 'cockpit' ? 'chase' : 'cockpit'); chaseInit = false; },
      camLabel: () => t(camMode === 'cockpit' ? 'cam.cockpit' : 'cam.chase'), camIsCockpit: () => camMode === 'cockpit',
      toggleMap: () => { mapOn = !mapOn; saveSetting('minimap', mapOn); },
      openMap: () => fullMap.open(), openStories: () => stories.album(),
      mapOn: () => mapOn,
      openDiagnostics: () => { if (!diagUI) return; if (!fpsButton()) saveSetting('diagWidget.v2', false); diagUI.setVisible(true); diagUI.open(); },
      applyFov, applyRes, version: VERSION, onStarted: () => { if (diagUI && fpsButton()) diagUI.setVisible(true); },
      get credit() { return fullCredit(); },
      get creditBase() { return t('credit.base'); },
      goHome, openHelp: () => helpLayer.open(),
    },
  });
}
G.vrButton = vrButton; title.ready(); title.relabel(); if ((performance.getEntriesByType('navigation')[0] || { type: 'navigate' }).type === 'navigate' ? !(window.__diag.side && window.__diag.side.again) : window.__boot && window.__boot.again) count('open');   // not a reload, unless the first try did not come through; not the same guest once more in the turned frame; the title's buttons: now, after the phone interface exists (its settings rows)
if (params.has('autostart')) play(titleBgMode);

// test / debugging hook
boot.up();
window.__game = { stories, get walks() { return walks; }, traffic, get fares() { return fares; }, foot, pickView, tourists, tuk, real, border, get race() { return race; }, get live() { return live; }, get mission() { return mission; }, openRoom, openTown, raceUi, startRace, rivals, garage, title, play, goHome, localizedSpec, photoMoment, placeDetail, get run() { return run; }, horn, driver, get soundLab() { return soundLab; }, levels, setLevel, get levelEditor() { return levelEditor; }, get mineLevels() { return mineLevels; }, fullMap, tryLevel, get levelId() { return levelId; }, validateLevel, LEVEL, get smash() { return smash; }, smashPop, get fx() { return arcadeFx; }, arcadeSound, tourists, debugWalls, arcadeCam, startArcade, arcadeHud, fullMap, touch, get phone() { return phone; }, get paused() { return paused; }, set paused(v) { paused = v; }, frameStats, frameCap, get bench() { return bench; }, diagUI, benchStations, benchApi, rotateGuard, photos, models, terrain, groundY, get tilt() { return tilt; }, setTilt, get tour() { return tour; }, startTour, setGameMode, tourists, minimap, marker, graph, tourSpec, hud, tourPanel, THREE, renderer, scene, camera, phys, world, city, cityStats, perf, input, resetToRoad, setCamMode, tuk, xrRig, xrIn, comfort, bars, gpu, VERSION, tiles, texMode, look: (y, p) => { lookYaw = y; lookPitch = p; }, freeCam: (x, y, z, tx, ty, tz) => { setCamMode('free'); camera.position.set(x, y, z); camera.lookAt(tx, ty, tz); }, get stress() { return stress; }, get steeringMode() { return steeringMode; } };
