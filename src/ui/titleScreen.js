// The loading screen and the title (0.89.0: a new beginning for the chosen logo, docs/title-screen.md). One layer (#overlay) in two states.
//   loading  the logo, whose A is a tuk-tuk, stands on the mosaic of the Explanada; the avenue behind it grows with the share that is done (src/ui/poster.js). The rules, the logo and
//            the first texts are in index.html: they stand before this file has come, and this module goes on from the share it has reached (window.__boot)
//   menu     (.open) the headlamp of the A flashes and in the place of the drawing is the live city: the player's own tuk-tuk stands where the A stood, main.js keeps the camera to
//            boot.stand(). The menu is the logo once more: the battlements are the button of the arcade ride, under them the wall with the other modes
// A press on a mode lets the light of the headlamp fill the screen, the ride begins behind it (light.over). Portrait: the scene above, the menu under it; the game itself needs
// landscape: phone.onStart asks for it.
// api: { play(mode, e), levels() -> [[id, name]], level(), setLevel(id), tours() -> [[id, name]], tour(), setTour(id), best() -> string,
//        settingsDefs -> [{ label (key), options|check, get, set }], credit (html, the full credits), version, vrButton?, hasTour() }
import { levelOptions, unfoldIfHardRow } from './levelList.js';
import { t, getLang, setLang, LANGS } from '../i18n.js';
import { fillSettingsPanel } from './settingsPanel.js';
import { fillHelpTables } from './help.js';
import { bookPill } from './bookButton.js';
import { poster } from './poster.js';
import { loadSetting, saveSetting } from '../settings.js';
import { cameFrom } from '../count.js';
import { sitePage } from '../config.js';

const CSS = /* css */ `
#overlay.ts { --sun: #ffc229; --ink: #0b1f4b; --roof: #1b45f0; --tile: #1637cc; --pale: #ccd8ff; --side: max(16px, env(safe-area-inset-right)); --left: max(16px, env(safe-area-inset-left)); }
#overlay.ts button, #overlay.ts select { font-family: inherit; cursor: pointer; touch-action: manipulation; } #overlay.ts :focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
#overlay.ts.open { background: none; } #overlay.ts.open .ts-sign, #overlay.ts.open .ts-art, #overlay.ts.open .ts-load, #overlay.ts.open .ts-tag { display: none; }
#overlay.ts .ts-logo .a, #overlay.ts .ts-logo .w { transition: transform .6s cubic-bezier(.3, 0, .1, 1), opacity .3s .3s; } #overlay.ts:not(.open) .ts-logo .w { transition: none; }
/* over the live city: a little night behind the logo, the credits and the menu */
#overlay.ts .ts-shade { position: absolute; inset: 0; opacity: 0; transition: opacity .8s; background: linear-gradient(rgba(11, 31, 75, .62), transparent 27%), linear-gradient(0deg, rgba(11, 31, 75, .66), transparent 24%), linear-gradient(90deg, transparent 34%, rgba(11, 31, 75, .5) 62%); } #overlay.ts.open .ts-shade { opacity: 1; }
#overlay.ts .ts-glow { position: absolute; left: calc(var(--x) - 1.1 * var(--m)); top: calc(var(--y) - (1.1 + var(--up, 0)) * var(--m)); width: calc(2.2 * var(--m)); height: calc(2.2 * var(--m)); opacity: 0; background: radial-gradient(closest-side, rgba(255, 236, 190, .95), rgba(255, 205, 90, .38) 22%, rgba(255, 194, 41, 0) 68%); } #overlay.ts.open .ts-glow { opacity: .8; animation: ts-glow 3.4s ease-in-out infinite alternate; } @keyframes ts-glow { to { opacity: .55; } }
#overlay.ts .ts-top { position: absolute; left: var(--left); top: 56px; z-index: 3; display: none; } #overlay.ts.open .ts-top { display: block; }
#overlay.ts .ts-logo a { position: absolute; inset: -8px; display: none; } #overlay.ts.open .ts-logo a { display: block; }
#overlay.ts .ts-crowd { display: flex; flex-direction: column; align-items: flex-start; gap: 5px; margin-top: 8px; pointer-events: none; } #overlay.ts .ts-crowd span { display: inline-flex; align-items: center; gap: 7px; padding: 4px 11px; border-radius: 14px; background: rgba(11, 31, 75, .72); color: #fff; font-weight: 700; font-size: 13px; line-height: 18px; font-variant-numeric: tabular-nums; } #overlay.ts .ts-crowd .now::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: #3ddc6a; box-shadow: 0 0 7px #3ddc6a; }
#overlay.ts .ts-about { display: inline-flex; align-items: center; min-height: 40px; box-sizing: border-box; padding: 0 15px; border-radius: 8px; background: rgba(11, 31, 75, .72); color: #fff; font-weight: 700; font-size: 14px; text-decoration: none; }
/* the menu: battlements and a wall */
#overlay.ts .ts-menu { position: absolute; right: var(--side); bottom: 0; z-index: 4; width: min(53%, 620px); display: flex; flex-direction: column; gap: 7px; transform: translateY(105%); transition: transform .62s cubic-bezier(.2, .9, .3, 1.03); } #overlay.ts.open .ts-menu { transform: none; }
#overlay.ts .ts-crown { position: relative; } #overlay.ts .ts-crown i { display: flex; justify-content: space-between; height: 13px; } #overlay.ts .ts-crown i b { width: 15.5%; border-radius: 4px 4px 0 0; background: var(--sun); }
#overlay.ts .ts-band { display: flex; align-items: center; gap: 12px; min-height: 74px; box-sizing: border-box; padding: 5px 14px 7px 18px; border-radius: 0 0 8px 8px; background: var(--sun); }
#overlay.ts .ts-big { flex: 1 1 0; min-width: min-content; display: flex; align-items: center; gap: 14px; padding: 0; border: 0; background: none; color: var(--ink); text-align: left; } #overlay.ts .ts-big::after { content: ""; position: absolute; inset: 0; border-radius: 8px; } #overlay.ts .ts-big svg { flex: none; width: 34px; height: 34px; }
#overlay.ts .ts-big strong { display: block; font-weight: 800; font-size: 25px; line-height: 1.1; white-space: nowrap; } #overlay.ts .ts-big small { display: block; margin-top: 3px; font-weight: 600; font-size: 13px; line-height: 1.25; }
#overlay.ts .ts-big:focus-visible { outline: none; } #overlay.ts .ts-big:focus-visible::after { outline: 3px solid #fff; outline-offset: 2px; } #overlay.ts .ts-crown:has(.ts-big:active) { --sun: #ffb400; } #overlay.ts .ts-big:disabled { opacity: .5; }
#overlay.ts .ts-level { position: relative; z-index: 1; flex: 0 1 auto; min-width: 0; height: 44px; box-sizing: border-box; display: flex; align-items: center; gap: 8px; padding: 0 13px; border-radius: 8px; background: var(--ink); color: #fff; font-weight: 700; font-size: 14px; } #overlay.ts .ts-level span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
#overlay.ts .ts-level::after { content: ""; flex: none; width: 7px; height: 7px; margin-top: -4px; border: solid #ffc229; border-width: 0 2.5px 2.5px 0; transform: rotate(45deg); } #overlay.ts .ts-level select { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; font-size: 16px; } #overlay.ts .ts-level select option { color: #000; } #overlay.ts .ts-level:focus-within { outline: 3px solid #fff; outline-offset: 2px; }
#overlay.ts .ts-wall { display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: 1fr 1fr auto; gap: 7px; padding: 9px 9px 0; border-radius: 10px 10px 0 0; background: var(--roof); }
#overlay.ts .ts-tile { display: flex; align-items: center; gap: 9px; min-width: 0; min-height: 58px; padding: 5px 5px 5px 10px; border: 0; border-radius: 8px; background: var(--tile); color: #fff; text-align: left; font-weight: 700; font-size: 14px; line-height: 1.15; } #overlay.ts .ts-tile svg { flex: none; width: 27px; height: 27px; } #overlay.ts .ts-tile span { min-width: 0; overflow-wrap: break-word; }
#overlay.ts .ts-tile small { display: none; margin-top: 3px; font-weight: 500; font-size: 12.5px; line-height: 1.25; color: var(--pale); } #overlay.ts #garageBtn small { display: block; } #overlay.ts .ts-tile:active { background: #0f2a9c; } #overlay.ts .ts-tile:disabled { opacity: .45; }
#overlay.ts .ts-small { grid-column: 1 / -1; display: flex; align-items: center; gap: 4px; min-height: 40px; padding-bottom: max(2px, calc(env(safe-area-inset-bottom) - 6px)); } #overlay.ts .ts-small > button { padding: 0 9px; min-height: 40px; border: 0; background: none; color: #fff; font-weight: 600; font-size: 13.5px; white-space: nowrap; }
#overlay.ts .ts-lang { margin-left: auto; display: flex; } #overlay.ts .ts-lang button { min-width: 38px; min-height: 40px; padding: 0 4px; border: 0; background: none; color: var(--pale); font-weight: 700; font-size: 13.5px; } #overlay.ts .ts-lang button.on { color: var(--sun); text-decoration: underline; text-decoration-thickness: 2.5px; text-underline-offset: 6px; }
#overlay.ts #vrbutton { position: static !important; width: auto !important; margin: 0 !important; min-height: 34px; font: 700 13px Onest, system-ui, sans-serif !important; padding: 5px 12px !important; border-radius: 8px !important; border: 2px solid var(--sun) !important; color: var(--sun) !important; background: none !important; opacity: 1 !important; } html.ui-phone #overlay.ts #vrbutton { display: none !important; }
/* a ride to go on with, a race of a friend: beside the menu, over the scene */
#overlay.ts .ts-offer { position: absolute; right: calc(100% + 14px); bottom: 34px; width: min(300px, 40vw); display: flex; flex-direction: column; gap: 8px; } #overlay.ts .ts-more { display: flex; align-items: center; gap: 10px; min-height: 50px; padding: 8px 16px; border: 0; border-radius: 8px; background: #fff; color: var(--ink); font-weight: 750; font-size: 15px; line-height: 1.2; text-align: left; } #overlay.ts .ts-more svg { flex: none; width: 20px; height: 20px; color: var(--roof); }
#overlay.ts .ts-credits { position: absolute; left: var(--left); bottom: 9px; max-width: calc(100% - var(--left) - var(--side) - min(53%, 620px) - 14px); z-index: 5; font-weight: 500; font-size: 12px; line-height: 1.3; color: #fff; opacity: 0; transition: opacity .4s; } #overlay.ts.open .ts-credits { opacity: 1; } #overlay.ts .ts-credits button { padding: 0; border: 0; background: none; color: inherit; font: inherit; text-decoration: underline; }
/* the light of the headlamp: over everything, also over the first moment of the ride */
.ts-light { position: fixed; z-index: 98; width: 100px; height: 100px; margin: -50px 0 0 -50px; border-radius: 50%; pointer-events: none; opacity: 0; background: radial-gradient(closest-side, #fff4d6 62%, #ffe3a0 80%, rgba(255, 205, 90, 0)); }
/* drawers: settings, help, credits */
#overlay.ts .ts-drawer { position: absolute; inset: 0; z-index: 6; display: none; align-items: flex-start; justify-content: center; overflow-y: auto; overscroll-behavior: contain; padding: 0 env(safe-area-inset-right) 0 env(safe-area-inset-left); background: rgba(11, 31, 75, .82); touch-action: pan-y; }
#overlay.ts .ts-drawer.open { display: flex; }
#overlay.ts .ts-drawer .card { margin: 8px; width: min(96vw, 820px); box-sizing: border-box; padding: 10px 16px 14px; border-radius: 12px; background: #0f2558; }
#overlay.ts .ts-drawer h2 { margin: 0 0 8px; font-weight: 800; font-size: 19px; display: flex; justify-content: space-between; align-items: center; }
#overlay.ts .ts-drawer h2 button { min-width: 44px; min-height: 44px; border-radius: 8px; border: 0; background: var(--sun); color: var(--ink); font-weight: 800; font-size: 15px; }
#overlay.ts .ts-help { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 24px; } #overlay.ts .ts-help h3 { margin: 8px 0 2px; font-size: 15px; color: var(--pale); } #overlay.ts .ts-help table { border-collapse: collapse; font-weight: 500; font-size: 13px; width: 100%; }
#overlay.ts .ts-help td { padding: 2px 8px 2px 0; vertical-align: top; } #overlay.ts .ts-help td:first-child { width: 116px; color: #ffd97a; font-weight: 700; }
#overlay.ts .ts-creditsFull { font-weight: 500; font-size: 13px; line-height: 1.5; color: var(--pale); } #overlay.ts .ts-creditsFull a { color: #ffd97a; }
#overlay.ts.garage > :not(.ts-drawer) { display: none; }
@media (hover: hover) { #overlay.ts .ts-tile:hover { background: #1230b4; } #overlay.ts .ts-crown:has(.ts-big:hover) { --sun: #ffcd4d; } #overlay.ts .ts-small button:hover { color: var(--sun); } }
/* a phone on its side */
@media (orientation: landscape) and (max-height: 350px) { #overlay.ts .ts-band { min-height: 66px; } #overlay.ts .ts-tile { min-height: 54px; } }
@media (orientation: landscape) and (max-width: 780px) { #overlay.ts .ts-menu { width: 55%; } #overlay.ts .ts-credits { max-width: calc(45% - var(--left) - var(--side) - 14px); font-size: 11px; } #overlay.ts .ts-tile { gap: 7px; padding: 4px 6px 4px 8px; font-size: 13px; } #overlay.ts .ts-tile svg { width: 23px; height: 23px; } #overlay.ts .ts-band { gap: 10px; padding: 5px 12px 7px; } #overlay.ts .ts-big { gap: 8px; } #overlay.ts .ts-big svg { width: 28px; height: 28px; } #overlay.ts .ts-big strong { font-size: 21px; } #overlay.ts .ts-big small { font-size: 12px; } #overlay.ts .ts-small > button, #overlay.ts .ts-lang button { padding: 0 5px; min-width: 32px; font-size: 13px; } }
/* PC and tablets: everything a notch larger, with the words about each mode */
@media (min-height: 560px) { #overlay.ts .ts-tile small { display: block; } }
@media (min-width: 1000px) and (min-height: 560px) {
  #overlay.ts .ts-menu { right: max(40px, 4vw); gap: 9px; } #overlay.ts .ts-crown i { height: 20px; } #overlay.ts .ts-crown i b { border-radius: 6px 6px 0 0; } #overlay.ts .ts-band { min-height: 104px; padding: 8px 22px 12px 26px; } #overlay.ts .ts-big { gap: 20px; } #overlay.ts .ts-big svg { width: 48px; height: 48px; } #overlay.ts .ts-big strong { font-size: 34px; } #overlay.ts .ts-big small { font-size: 15px; } #overlay.ts .ts-level { height: 48px; font-size: 16px; }
  #overlay.ts .ts-wall { gap: 9px; padding: 14px 14px 4px; } #overlay.ts .ts-tile { min-height: 84px; padding: 10px 12px 10px 14px; gap: 13px; font-size: 17px; } #overlay.ts .ts-tile svg { width: 36px; height: 36px; } #overlay.ts .ts-tile small { font-size: 13.5px; } #overlay.ts .ts-small { min-height: 52px; } #overlay.ts .ts-small > button, #overlay.ts .ts-lang button { font-size: 15.5px; min-height: 44px; } #overlay.ts .ts-lang button { min-width: 44px; } #overlay.ts .ts-credits { left: 32px; bottom: 16px; font-size: 13.5px; } #overlay.ts .ts-top { left: 32px; top: 90px; }
}
/* upright. The heights are fixed: stand() in index.html leaves 356, 310 or 274 px for the menu, and the tuk-tuk stands right above it */
@media (orientation: portrait) {
  #overlay.ts .ts-shade { background: linear-gradient(rgba(11, 31, 75, .6), transparent 24%); }
  #overlay.ts .ts-top { left: 0; right: 0; top: calc(5% + min(14.1vw, 76px) + 6px); text-align: center; } #overlay.ts .ts-crowd { flex-direction: row; flex-wrap: wrap; justify-content: center; padding: 0 10px; }
  #overlay.ts .ts-menu { left: 14px; right: 14px; width: auto; max-width: 640px; margin: 0 auto; } #overlay.ts .ts-band { height: 70px; min-height: 0; padding: 4px 13px 6px 15px; } #overlay.ts .ts-big { gap: 12px; } #overlay.ts .ts-big small { display: none; } #overlay.ts .ts-big strong { font-size: min(6.2vw, 30px); }
  #overlay.ts .ts-wall { grid-template: none; grid-template-columns: 1fr 1fr; padding-bottom: calc(24px + env(safe-area-inset-bottom)); } #overlay.ts .ts-tile { height: 58px; min-height: 0; font-size: 14.5px; } #overlay.ts .ts-tile small { font-size: 12px; line-height: 1.2; margin-top: 2px; }
  #overlay.ts .ts-small { min-height: 36px; padding: 0; } #overlay.ts .ts-credits { left: 0; right: 0; bottom: calc(7px + env(safe-area-inset-bottom)); max-width: none; text-align: center; color: var(--pale); font-size: 11.5px; }
  #overlay.ts .ts-offer { position: static; width: auto; } #overlay.ts .ts-help { grid-template-columns: 1fr; }
}
/* the browsers of the phones leave little of a screen held upright: an iPhone 664 px, a small one 548 */
@media (orientation: portrait) and (max-height: 739px) { #overlay.ts .ts-band { height: 62px; } #overlay.ts .ts-tile { height: 46px; } #overlay.ts .ts-tile small { display: none !important; } }
@media (orientation: portrait) and (max-height: 599px) { #overlay.ts .ts-top { top: 60px; } #overlay.ts .ts-menu { gap: 6px; } #overlay.ts .ts-crown i { height: 11px; } #overlay.ts .ts-band { height: 54px; } #overlay.ts .ts-level { height: 42px; } #overlay.ts .ts-wall { gap: 5px; padding-top: 7px; padding-bottom: calc(21px + env(safe-area-inset-bottom)); } #overlay.ts .ts-tile { height: 40px; font-size: 13.5px; } #overlay.ts .ts-small, #overlay.ts .ts-small button { min-height: 34px !important; } #overlay.ts .ts-credits { bottom: calc(5px + env(safe-area-inset-bottom)); font-size: 11px; } }
@media (max-width: 400px) { #overlay.ts .ts-big { gap: 9px; } #overlay.ts .ts-big svg { width: 27px; height: 27px; } #overlay.ts .ts-band { gap: 9px; } #overlay.ts .ts-level { padding: 0 10px; gap: 6px; } #overlay.ts .ts-lang button { min-width: 35px; } }
@media (max-width: 380px) { #overlay.ts .ts-small > button { padding: 0 6px; font-size: 13px; } #overlay.ts .ts-lang button { min-width: 30px; padding: 0; } }
@media (max-width: 350px) { #overlay.ts .ts-big { gap: 7px; } #overlay.ts .ts-big svg { width: 24px; height: 24px; } #overlay.ts .ts-tile { gap: 7px; padding: 4px 4px 4px 8px; font-size: 12.5px; } #overlay.ts .ts-tile svg { width: 22px; height: 22px; } #overlay.ts .ts-small { gap: 1px; } #overlay.ts .ts-small > button { padding: 0 4px; font-size: 11.5px; } #overlay.ts .ts-lang button { min-width: 27px; font-size: 12.5px; } #overlay.ts .ts-credits { font-size: 10px; } }
@media (prefers-reduced-motion: reduce) { #overlay.ts *, #overlay.ts *::before { animation: none !important; transition-duration: .01s !important; } }
`;

// what stands before each mode, 32 x 32: white with one yellow part, in the round shapes of the logo
const ICONS = {
  play: '<path fill="currentColor" d="M8 5.6v20.8a2 2 0 0 0 3.1 1.7l15.6-10.4a2 2 0 0 0 0-3.4L11.1 3.9A2 2 0 0 0 8 5.6z"/>',
  race: '<path fill="#ffc229" d="M4 3.8a1.8 1.8 0 0 1 3.6 0v24.6a1.8 1.8 0 0 1-3.6 0z"/><path fill="currentColor" d="M9 4h5v5H9zM19 4h5v5h-5zM14 9h5v5h-5zM24 9h5v5h-5zM9 14h5v5H9zM19 14h5v5h-5z"/><path fill="currentColor" fill-opacity=".34" d="M14 4h5v5h-5zM24 4h5v5h-5zM9 9h5v5H9zM19 9h5v5h-5zM14 14h5v5h-5zM24 14h5v5h-5z"/>',
  tour: '<path fill="#ffc229" d="M4 4.4c0-.7.5-1.2 1.2-1.2h3.4c.7 0 1.2.5 1.2 1.2v2.9h3.9V4.4c0-.7.5-1.2 1.2-1.2h2.2c.7 0 1.2.5 1.2 1.2v2.9h3.9V4.4c0-.7.5-1.2 1.2-1.2h3.4c.7 0 1.2.5 1.2 1.2v6.2c0 .7-.5 1.2-1.2 1.2H5.2c-.7 0-1.2-.5-1.2-1.2z"/><path fill="currentColor" d="M7 14h18v13.6c0 .7-.5 1.2-1.2 1.2h-3.6v-5.2a4.2 4.2 0 0 0-8.4 0v5.2H8.2c-.7 0-1.2-.5-1.2-1.2z"/>',
  free: '<circle cx="7.6" cy="7.4" r="4.2" fill="#ffc229"/><path fill="currentColor" d="M15.8 29c.2-6 .8-9.8 2.2-13.6l2.5.5C19.300 20 19 24.200 19.200 29zM18.800 14.900C16.600 9.700 11 8.300 6.200 12.900c4.600-1.500 8.200-.8 11 2.700zM18.800 14.900C14.200 13.300 9.400 15.800 7.600 21.600c3.300-3.900 6.700-5.400 10.700-5.100zM18.800 14.900C21 9.700 26.600 8.300 31 12.900c-4.400-1.500-8-.8-10.800 2.700zM18.800 14.900C23.400 13.300 28.200 15.800 30 21.600c-3.300-3.900-6.700-5.400-10.700-5.100zM18 15C16.300 10.300 17.800 5.600 22.400 3.200 20.900 7.200 21.200 11 20 15z"/>',
  town: '<path fill="currentColor" d="M2.500 16.700c0-.4.2-.8.5-1l4.600-3.700c.5-.4 1.100-.4 1.600 0l2.800 2.300V5.200c0-.7.5-1.200 1.200-1.200h7.200c.7 0 1.200.5 1.200 1.200v9.300h6.700c.7 0 1.200.5 1.200 1.200v11.900c0 .7-.5 1.200-1.200 1.200H3.700c-.7 0-1.200-.5-1.200-1.200z"/><path fill="#ffc229" d="M6.200 18h3v3h-3zM15.400 7.600h3v3h-3zM15.400 13.600h3v3h-3zM15.400 19.600h3v3h-3zM23.400 18.400h3v3h-3zM6.200 23h3v3h-3z"/>',
  friends: '<circle cx="22.400" cy="11.400" r="4.300" fill="#ffc229"/><path fill="#ffc229" d="M22.400 17.400c4.900 0 7.700 3.400 7.700 8.400 0 .6-.4 1-1 1h-5.300c.1-4-1.300-7.100-3.700-9.100.7-.2 1.500-.3 2.300-.3z"/><circle cx="11.700" cy="10" r="5.200" fill="currentColor"/><path fill="currentColor" d="M11.700 17c6 0 9.700 4.100 9.700 10.200 0 .9-.6 1.500-1.500 1.500H3.500c-.9 0-1.500-.6-1.500-1.500C2 21.100 5.700 17 11.700 17z"/>',
  garage: '<path fill="currentColor" d="M21.300 3a8 8 0 0 0-7.500 10.700L4 23.500a3.200 3.200 0 0 0 4.500 4.500l9.800-9.800A8 8 0 0 0 28.700 8.600c-.1-.6-.9-.8-1.300-.4l-3.700 3.700-3.100-.5-.5-3.100 3.700-3.700c.4-.4.2-1.200-.4-1.300-.7-.2-1.400-.3-2.100-.3z"/><circle cx="6.300" cy="25.700" r="1.700" fill="#ffc229"/>',
};
const icon = (name) => `<svg viewBox="0 0 32 32" aria-hidden="true">${ICONS[name]}</svg>`;

const TIPS = 8;
const el = (tag, cls, text, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };
const wait = (ms) => new Promise((r) => { setTimeout(r, ms); }), calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// The light of the headlamp: it grows from a point over the whole screen, something happens behind it, and it fades. Only transform and opacity: it moves while the city is being drawn for the first time.
function createLight() {
  const e = el('div', 'ts-light', null, document.body); let run = 0;
  const go = (k, o, ms, ease) => { e.style.transition = ms ? `transform ${ms}ms ${ease}, opacity ${ms}ms ${ease}` : 'none'; e.style.transform = `scale(${k})`; e.style.opacity = o; };
  return {
    async over(x, y, then, { grow = 300, fade = 520, from = 0.3 } = {}) {
      const me = ++run; if (calm()) { then(); return; }
      e.style.left = `${x}px`; e.style.top = `${y}px`; go(from, 1, 0); e.getBoundingClientRect();
      go(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) / 30, 1, grow, 'cubic-bezier(.55, 0, .85, .4)'); await wait(grow + 30);
      try { then(); } finally { await new Promise((r) => { requestAnimationFrame(() => requestAnimationFrame(r)); setTimeout(r, 400); }); if (me === run) { e.style.transition = `opacity ${fade}ms ease-out`; e.style.opacity = 0; } }
    },
  };
}

export function createTitleScreen({ root, api, isPhone }) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const boot = window.__boot, find = (c) => root.querySelector(c), light = createLight();
  const ui = { state: 'loading', open: true, progress: boot.share, tip: Math.floor(Math.random() * TIPS), onOpen: null, onClose: null, onLang: null, onLit: null, frames: 0, last: 0, readyAt: 0, lit: false, leaving: false, long: null, longAt: 0 };
  boot.draw = () => setProgress(boot.share);   // files that are still on the way

  const tag = find('.ts-tag'), stage = find('.ts-stage'), tip = find('.ts-tip'), fill = find('.ts-fill');   // they stand already (index.html)
  const shade = el('div', 'ts-shade'); root.insertBefore(shade, find('.ts-sign')); const glow = el('div', 'ts-glow', null, root);
  // the way out to the landing page, where there is one beside the game: the name, and under it the button of the real tour or, while no tour can be booked, "About the game"
  const home = () => sitePage(getLang(), { from: cameFrom() }), word = home() && el('a', null, null, find('.ts-logo')); if (word) { word.tabIndex = -1; word.ariaHidden = 'true'; }
  const top = el('div', 'ts-top', null, root), about = !bookPill(top) && home() && el('a', 'ts-about', '', top);
  // who plays now and how many rides there have been (src/crowd.js): under it, once the server has said
  const crowd = el('div', 'ts-crowd', null, top), playing = el('span', 'now', '', crowd), rides = el('span', null, '', crowd); let numbers = { now: 0, played: 0 };
  function fillCrowd() { for (const [e, key, n] of [[playing, 'title.playing', numbers.now], [rides, 'title.rides', numbers.played]]) { e.style.display = n > 0 ? '' : 'none'; e.textContent = t(key, { n: String(n).replace(/\B(?=(\d{3})+$)/g, '\u202f') }); } }
  ui.setCrowd = (c) => { numbers = c; fillCrowd(); };
  // menu
  const menu = el('div', 'ts-menu', null, root); menu.style.display = 'none';
  const offer = el('div', 'ts-offer', null, menu);
  const goOn = el('button', 'ts-more', null, offer); goOn.id = 'resumeBtn'; goOn.style.display = 'none'; goOn.innerHTML = icon('play'); const goTxt = el('span', null, '', goOn);   // after a reload in the middle of a free ride
  const crown = el('div', 'ts-crown', null, menu); crown.innerHTML = '<i><b></b><b></b><b></b><b></b></i>'; const band = el('div', 'ts-band', null, crown), big = el('button', 'ts-big', null, band); big.id = 'start'; big.innerHTML = `${icon('play')}<span><strong></strong><small id="best"></small></span>`;
  const bigTxt = big.querySelector('strong'), best = big.querySelector('small');
  // the level of the arcade ride: the text shows it, an invisible select over it opens the list on a tap
  const level = el('label', 'ts-level', null, band), levelTxt = el('span', null, '', level), levelSel = el('select', null, null, level); levelSel.id = 'levelSel';
  levelSel.addEventListener('change', () => { if (unfoldIfHardRow(levelSel.value)) { fillPickers(); if (levelSel.showPicker) { try { levelSel.showPicker(); } catch (e) { /* no gesture */ } } return; } api.setLevel(levelSel.value); fillPickers(); refreshBest(); });
  const wall = el('div', 'ts-wall', null, menu);
  const tile = (id, pic, press) => { const b = el('button', 'ts-tile', null, wall); b.id = id; b.innerHTML = icon(pic) + '<span></span>'; const s = b.lastChild, name = document.createTextNode(''); s.append(name); const sub = el('small', null, '', s); b.addEventListener('click', press); return { b, name, sub }; };
  const race = tile('raceBtn', 'race', () => api.openRaces()), tour = tile('tourBtn', 'tour', (e) => leave((q) => api.play('tour', q), e)), free = tile('freeBtn', 'free', (e) => leave((q) => api.play('free', q), e));
  const town = tile('townBtn', 'town', () => api.openTown()), friends = tile('friendsBtn', 'friends', () => api.openFriends()), garage = tile('garageBtn', 'garage', (e) => leave(() => api.openGarage(), e));
  big.addEventListener('click', (e) => leave((q) => api.play('arcade', q), e)); goOn.addEventListener('click', (e) => leave((q) => api.resume(q), e));
  // the last row of the wall: Settings, Help, the VR button, the languages
  const small = el('div', 'ts-small', null, wall);
  const setBtn = el('button', null, '', small); setBtn.id = 'settingsBtn'; setBtn.addEventListener('click', () => openDrawer(settings));
  const helpBtn = el('button', null, '', small); helpBtn.id = 'helpBtn'; helpBtn.addEventListener('click', () => openDrawer(help));
  const langBox = el('div', 'ts-lang', null, small), langBtns = LANGS.map(([id, label]) => { const b = el('button', null, label, langBox); b.dataset.lang = id; b.addEventListener('click', () => { setLang(id); }); return b; });
  const credits = el('div', 'ts-credits', null, root);   // the short ones, the full list in a drawer
  // drawers
  const drawer = () => { const d = el('div', 'ts-drawer', null, root); const card = el('div', 'card', null, d); const h = el('h2', null, null, card); const title = el('span', null, '', h); const close = el('button', null, '✕', h); close.addEventListener('click', () => closeDrawers()); d.addEventListener('click', (e) => { if (e.target === d) closeDrawers(); }); return { d, card, title }; };
  const S = drawer(); const settings = S.d; const setTitle = S.title; const rows = el('div', null, null, S.card);
  const H = drawer(); const help = H.d; const helpTitle = H.title; const helpBody = el('div', 'ts-help', null, H.card);
  const C = drawer(); const creditsDrawer = C.d; const creditsTitle = C.title; const creditsFull = el('div', 'ts-creditsFull', null, C.card);
  function openDrawer(d) { closeDrawers(); d.classList.add('open'); if (d === settings) fillSettings(); if (d === creditsDrawer) creditsFull.innerHTML = api.credit || ''; }
  function closeDrawers() { for (const d of [settings, help, creditsDrawer]) d.classList.remove('open'); }
  const tourDef = { label: 'set.tour', group: 'game', options: () => (api.tours ? api.tours() : []), get: () => (api.tour ? api.tour() : ''), set: (v) => { api.setTour(v); refreshBest(); } };
  function fillSettings() { fillSettingsPanel(rows, [...(api.hasTour && api.hasTour() && api.tours && api.tours().length > 1 ? [tourDef] : []), ...(api.settingsDefs || [])]); }
  function fillHelp() { fillHelpTables(helpBody, isPhone); }
  function fillPickers() {
    if (api.vrButton && api.vrButton.parentNode !== small) small.insertBefore(api.vrButton, langBox);   // the three.js VR button (it exists after the renderer)
    const lv = api.levels(); levelSel.textContent = ''; for (const [id, nm, dis] of levelOptions(lv, api.level())) { const o = new Option(nm, id); o.disabled = !!dis; levelSel.add(o); } levelSel.value = api.level() || '';
    levelTxt.textContent = (lv.find(([id]) => id === levelSel.value) || [, ''])[1];
    const has = api.hasTour ? api.hasTour() : true; for (const b of [big, tour.b, race.b, town.b, friends.b]) b.disabled = !has; level.style.display = has ? '' : 'none';
  }
  const garageLine = () => { garage.sub.textContent = t('title.garageSub', { v: `${api.wallet ? api.wallet() : 0} €` }); };
  function refreshBest() { goOn.style.display = api.canResume && api.canResume() ? '' : 'none'; best.textContent = (api.best && api.best()) || t('title.crazySub'); garageLine(); }
  function relabel() {
    tag.textContent = t('title.tag'); bigTxt.textContent = t('title.crazy'); levelSel.setAttribute('aria-label', t('title.level'));
    for (const [q, name, sub] of [[tour, 'title.tour', 'title.tourSub'], [race, 'title.race', 'title.raceSub'], [free, 'title.free', 'title.freeSub'], [town, 'town.title', 'title.townSub'], [friends, 'title.friends', 'title.friendsSub'], [garage, 'title.garage']]) { q.name.nodeValue = t(name); if (sub) q.sub.textContent = t(sub); }
    if (word) word.href = home(); if (about) { about.href = home(); about.textContent = t('title.about'); }
    fillCrowd(); garageLine(); goTxt.textContent = api.resumeLabel ? api.resumeLabel() : t('title.resume');
    setBtn.textContent = setTitle.textContent = t('title.settings'); helpBtn.textContent = t('title.help'); helpTitle.textContent = t('ph.help'); creditsTitle.textContent = t('title.creditsTitle');
    credits.textContent = ''; credits.append(`v${api.version} · © OpenStreetMap contributors · © IGN · `);
    const link = el('button', null, t('title.creditsLink'), credits); link.id = 'creditsBtn'; link.addEventListener('click', () => openDrawer(creditsDrawer));
    for (const b of langBtns) b.classList.toggle('on', b.dataset.lang === getLang());
    fillPickers(); refreshBest(); fillHelp(); if (settings.classList.contains('open')) fillSettings();
    showTip();
  }
  function showTip() { tip.innerHTML = t(`tip.${(ui.tip % TIPS) + 1}`); }
  addEventListener('tuktuk-lang', () => { relabel(); if (ui.onLang) ui.onLang(); });
  relabel();

  // The progress of the loading: never backwards. Twice the page stands still, while the city is built and while it is made ready for the screen. For these two stretches the bar
  // and the drawing are sent on their way at once, for as long as the stretch took the last time: they move without the page
  const LONG = [[0.36, 0.84, 'title.buildMs', 6000], [0.86, 0.98, 'title.lightMs', 2500]];   // from, to, where the time is kept, ms the first time
  const go = (to, ms = 0) => { fill.style.transition = ms ? `transform ${ms}ms cubic-bezier(.3, .1, .6, 1)` : ''; fill.style.transform = `scaleX(${to})`; if (poster) poster.grow(to, ms); };
  function setProgress(frac, text) {
    if (ui.state !== 'loading') return; ui.progress = Math.max(ui.progress, boot.share, Math.min(1, frac || 0)); if (text != null) stage.textContent = text;
    const L = LONG.find((q) => ui.progress >= q[0] && ui.progress < q[1]), now = performance.now(); if (L && L === ui.long) return;
    if (ui.long) saveSetting(ui.long[2], Math.round(now - ui.longAt)); ui.long = L; ui.longAt = now;
    if (L) go(L[1], Math.max(800, Math.min(20000, loadSetting(L[2], L[3])))); else go(ui.progress);
  }
  const tipInterval = setInterval(() => { if (ui.state !== 'loading') return; ui.tip++; showTip(); }, 4500);
  function ready() {
    if (ui.state !== 'loading') return;
    setProgress(1, t('st.ready')); boot.draw = null; ui.state = 'ready'; ui.readyAt = performance.now();
    dispatchEvent(new Event('tuktuk-ready'));   // index.html: the service worker may keep the files now
    if (!ui.open) stand();   // a ride began before the menu was there (?autostart, ?bench)
  }
  // main.js, after every frame of the live title, which is still behind the drawing: once the pictures come smoothly the headlamp goes on, its light fills the screen, and the
  // drawn avenue is the real one
  function drawn(now = performance.now()) {
    if (ui.state !== 'ready' || now - ui.readyAt < 350) return;
    const gap = now - ui.last; ui.last = now; if (++ui.frames < 4 || (gap > 90 && ui.frames < 14 && now - ui.readyAt < 3000)) return;
    ui.state = 'menu'; if (calm()) { stand(); return; }
    const S = boot.stand(); root.classList.add('lit'); setTimeout(() => light.over(S.x, S.y, stand, { grow: 420, fade: 700, from: 0.42 * S.m / 100 }), 430);
  }
  function stand() {   // the menu stands
    if (ui.lit) return; ui.lit = true; ui.state = 'menu'; clearInterval(tipInterval); menu.style.display = ''; menu.getBoundingClientRect(); root.classList.add('lit', 'open'); boot.fit(); if (poster) poster.drop(); fillPickers(); refreshBest(); if (ui.onLit) ui.onLit();
  }
  // a mode is chosen: the ride begins behind the light. The tap still counts for the full screen and the sound: browsers let a tap work for seconds
  function leave(begin, e) {
    if (ui.leaving) return; if (!e || !e.isTrusted || calm()) { begin(e); return; }
    const S = boot.stand(); ui.leaving = true; light.over(S.x, S.y, () => { ui.leaving = false; begin(e); }, { from: 0.3 * S.m / 100 });
  }
  function show(open) {
    if (ui.open === open) return;
    ui.open = open; root.style.display = open ? '' : 'none'; closeDrawers();
    if (open) { boot.fit(); fillPickers(); refreshBest(); if (ui.onOpen) ui.onOpen(); } else { if (ui.state !== 'loading') stand(); if (ui.onClose) ui.onClose(); }
  }
  // Enter on the title: the arcade ride (PC); Esc closes a drawer
  addEventListener('keydown', (e) => {
    if (!ui.open || ui.state !== 'menu' || e.repeat || (e.target && /^(input|select|textarea|button)$/i.test(e.target.tagName) && e.code === 'Enter')) return;
    if (root.classList.contains('garage') || document.querySelector('.rs.on')) return;
    if (e.code === 'Enter' && !big.disabled) { e.preventDefault(); leave((q) => api.play('arcade', q), e); }
    else if (e.code === 'Escape') closeDrawers();
  });

  return {
    setProgress, ready, show, setCrowd: ui.setCrowd, refresh: () => { fillPickers(); refreshBest(); }, relabel,
    openHelp: () => { show(true); openDrawer(help); },
    menuEl: menu, offerEl: offer, setGarage: (on) => { root.classList.toggle('garage', !!on); garageLine(); },
    drawn, stand: () => boot.stand(), get lit() { return ui.lit; },
    set lamp(up) { if (up === ui.lamp) return; ui.lamp = up; glow.style.display = up == null ? 'none' : ''; glow.style.setProperty('--up', up || 0); },   // m above the headlamp of the A; null: this vehicle has none in the middle
    get isOpen() { return ui.open; }, get state() { return ui.state; },
    set onOpen(f) { ui.onOpen = f; }, set onClose(f) { ui.onClose = f; }, set onLang(f) { ui.onLang = f; }, set onLit(f) { ui.onLit = f; },
    levelSel,
  };
}
