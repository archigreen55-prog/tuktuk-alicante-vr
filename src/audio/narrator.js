// Reads a story aloud (0.60.0), sentence by sentence, with the sentence on the screen. The first voice that works is used: a ready recording (assets/stories),
// the voice of the page (only inside the Claude app, whose web view has no voice of its own), the voice of the phone or the computer. Without any of them the
// sentences are only shown, each as long as it takes to read it. The same order as in the audio guide of TukTuk OS (client/src/guide/speakers.ts).
const READ = (s) => 1300 + s.length * 58, PACE = 66;   // ms: to read a sentence, for a voice to say a letter

// It takes the whole story as one reading: a call for every sentence would stumble and use up the calls the platform allows. read() gives true: read to the end,
// 'end': the listener stopped it, 'mute': he has turned the voice of this page off, so no other voice is tried either, false: this voice does not work now.
// In the phone apps the platform may draw a sound button of its own and stay silent until he presses it. sound: null (there is no such button), false (not pressed
// yet), true; slot(el): the place kept for it, null when nothing is read. While the sound is on the button stays where it was pressed
const pageVoice = () => {
  if (typeof window === 'undefined' || !window.claude || !window.claude.use) return null; let tts = null, off = false, room = null;
  const me = { name: 'page', sound: null, onSound: () => {}, async read(lines, lang, onLine) {
    if (off) return 'mute'; if (!tts || me.sound === false) return false; const forget = tts.onLine((e) => onLine(e.line));
    try { await tts.speak(lines.map((text) => ({ text })), { language: lang }); return true; } catch (e) { const code = e && e.code; if (code === 'not_granted') { off = true; return 'mute'; } return code === 'stopped' ? 'end' : false; } finally { forget(); }
  }, slot(el) { if (!tts || me.sound === null || el === room) return; room = el; button(el).catch(() => {}); },
  stop() { try { if (tts && tts.active()) Promise.resolve(tts.stop()).catch(() => {}); } catch { /* it is gone from this view */ } } }, button = async (el) => tts.soundButton(el, { tone: 'dark' });
  const begin = async (v) => {
    tts = v; if (!v || !v.soundButton) return; if (v.onSound) v.onSound((e) => { if (!e.drawn && me.sound === null) return; const was = me.sound; me.sound = !!e.on; if (me.sound !== was) me.onSound(me.sound); });
    const el = typeof document === 'undefined' ? {} : document.body.appendChild(document.createElement('i')); if (el.style) el.style.cssText = 'position:fixed;left:50%;top:8px;width:40px;height:40px;visibility:hidden';   // only to ask whether it has a button
    try { if (await button(el)) { if (me.sound === null) me.sound = false; await button(null); } } finally { if (el.remove) el.remove(); }
  }; Promise.resolve(window.claude.use('tts')).then(begin).catch(() => {}); return me;
};
const phoneVoice = () => {
  const synth = typeof speechSynthesis === 'undefined' ? null : speechSynthesis; if (!synth) return null; const lang2 = (v) => v.lang.toLowerCase().replace('_', '-'); let live = null;
  const find = (lang) => { const all = synth.getVoices().filter((v) => lang2(v).startsWith(lang)); return all.find((v) => /natural|neural|premium|enhanced|google/i.test(v.name)) || all[0] || null; }; find('uk');   // the list is filled after the first question
  const wait = (lang) => new Promise((done) => { const v = find(lang); if (v || synth.getVoices().length) { done(v); return; } let over = false; const end = () => { if (!over) { over = true; done(find(lang)); } }; if (synth.addEventListener) synth.addEventListener('voiceschanged', end, { once: true }); setTimeout(end, 700); });
  return { name: 'phone', say: async (text, lang, began = () => {}) => { const v = await wait(lang); if (!v) return false; return new Promise((done) => { const u = live = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = 0.98; let begun = false; const t = setTimeout(() => { if (!begun) { synth.cancel(); done(false); } }, 4000); u.onstart = () => { begun = true; clearTimeout(t); began(); }; u.onend = () => { clearTimeout(t); done(true); }; u.onerror = (e) => { clearTimeout(t); done(begun || e.error === 'canceled' || e.error === 'interrupted'); }; synth.speak(u); }); }, stop() { live = null; synth.cancel(); }, get speaking() { return !!live; } };
};
const quiet = () => { let end = () => {}; return { name: 'text', say: (text) => new Promise((done) => { const t = setTimeout(() => done(true), READ(text)); end = () => { clearTimeout(t); done(true); }; }), stop: () => end() }; };

export class Narrator {
  // onChange(state): { id, lines, line, paused, voice: 'clip' | 'page' | 'phone' | 'text' } or null; onEnd(id): it was heard to the end
  constructor({ onChange = () => {}, onEnd = () => {}, voices = null } = {}) { Object.assign(this, { onChange, onEnd, state: null, run: 0, audio: null, lang: 'uk', clip: null, pace: PACE, began: 0, stood: 0 }); this.voices = voices || [pageVoice(), phoneVoice(), quiet()].filter(Boolean); this.page = this.voices.find((v) => v.slot) || null;
    if (this.page) this.page.onSound = (on) => { if (on && this.state && !this.state.paused && this.state.voice === 'text') { this.hush(); this.speak(this.state.line); } else this.onChange(this.state); }; }   // the sound is on: the voice goes on from the sentence on the screen
  // the sound button of the Claude app: see pageVoice()
  get sound() { return this.page ? this.page.sound : null; } slot(el) { if (this.page) this.page.slot(el); }
  get on() { return !!this.state; } get id() { return this.state && this.state.id; }
  set(p) {
    const s = this.state; if (p && p.line != null && (!s || p.line !== s.line || (p.voice && p.voice !== s.voice))) { if (s && p.line === s.line + 1 && !s.paused && /page|phone/.test(s.voice)) { const ms = (performance.now() - this.began) / Math.max(12, this.word(s.line).length); if (ms > 30 && ms < 140) this.pace = (this.pace + ms) / 2; } this.begin(); }
    this.state = p && { ...s, ...p }; this.onChange(this.state);
  }
  word(i) { return (this.spoken && this.spoken[i]) || this.state.lines[i] || ''; }   // as it is pronounced
  begin() { this.began = performance.now(); }   // the voice begins the sentence
  // how far it is in the sentence, 0..1 (a long one is shown in parts): a recording knows it, for the others it is the time against the pace of the sentences before
  get told() {
    const s = this.state, c = this.clip, a = this.audio; if (!s || s.paused) return this.stood; let q; if (s.voice === 'clip' && c && a) { const from = c.starts[s.line] || 0; q = (a.currentTime - from) / Math.max(0.5, (c.starts[s.line + 1] ?? c.seconds ?? from + 5) - from); }
    else q = (performance.now() - this.began) / (s.voice === 'text' ? READ(s.lines[s.line]) : Math.max(1, this.word(s.line).length) * this.pace); return this.stood = Math.max(0, Math.min(1, q));
  }
  // clip: { url, starts: [s], seconds }: a recording of exactly these lines
  // spoken: the same lines as they are pronounced (numbers in words), when they differ from what is shown
  play({ id, lines, lang, clip = null, from = 0, spoken = null }) { this.hush(); this.lang = lang; this.clip = clip; this.spoken = spoken; this.state = null; this.stood = 0; this.set({ id, lines, line: from, paused: false, voice: clip ? 'clip' : '' }); if (clip) this.playClip(from); else this.speak(from); }
  playClip(from) {
    const a = this.audio || (this.audio = new Audio()), run = this.run, c = this.clip; a.preload = 'auto'; if (this.src !== c.url) { a.src = c.url; this.src = c.url; }
    a.ontimeupdate = () => { if (run !== this.run) return; let i = 0; while (i + 1 < c.starts.length && c.starts[i + 1] <= a.currentTime + 0.05) i++; if (this.state && i !== this.state.line) this.set({ line: i }); };
    a.onended = () => { if (run === this.run) this.finish(); };
    const other = () => { if (run === this.run && this.state) { this.clip = null; this.speak(this.state.line); } };   // the file does not open: the same words in another voice
    a.onerror = other; if (from) { try { a.currentTime = c.starts[from] || 0; } catch { /* not loaded yet: from the beginning */ } } else a.currentTime = 0; const p = a.play(); if (p && p.catch) p.catch(other);
  }
  async speak(from) {
    const run = this.run, { lines } = this.state, word = (i) => this.word(i), use = (v, line) => this.set({ line, voice: v.name }); let i = from, voices = this.voices.filter((v) => v.say);
    for (const v of this.voices) if (v.read) {
      use(v, i); const at = i, r = await v.read(lines.slice(at).map((_, k) => word(at + k)), this.lang, (k) => { if (run === this.run) { this.set({ line: at + k }); this.begin(); } }); if (run !== this.run) return;
      if (r === true) { this.finish(); return; } if (r === 'end') { this.stop(); return; } if (r === 'mute') voices = voices.filter((q) => q.name === 'text'); i = this.state.line;
    }
    for (; i < lines.length; i++) {
      let said = false; for (const v of voices) { use(v, i); said = await v.say(word(i), this.lang, () => { if (run === this.run) this.begin(); }); if (run !== this.run) return; if (said) { if (v !== voices[0]) voices = [v, ...voices.filter((q) => q !== v)]; break; } } if (!said) break;
    }
    this.finish();
  }
  finish() { const id = this.id; this.hush(); this.state = null; this.onChange(null); this.onEnd(id); }
  hush() { this.run++; if (this.audio) this.audio.pause(); for (const v of this.voices) v.stop(); }
  pause() { if (!this.state || this.state.paused) return; void this.told; this.hush(); this.set({ paused: true }); }
  resume() { if (!this.state || !this.state.paused) return; this.begin(); this.set({ paused: false }); if (this.clip) this.playClip(this.state.line); else this.speak(this.state.line); }
  stop() { if (!this.state) return; this.hush(); this.state = null; this.onChange(null); }
}
