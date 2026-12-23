// Reads a story aloud (0.60.0), sentence by sentence, with the sentence on the screen. The first voice that works is used: a ready recording (assets/stories),
// the voice of the page (only inside the Claude app, whose web view has no voice of its own), the voice of the phone or the computer. Without any of them the
// sentences are only shown, each as long as it takes to read it. The same order as in the audio guide of TukTuk OS (client/src/guide/speakers.ts).
const READ = (s) => 1300 + s.length * 58;   // ms to read a sentence

const pageVoice = () => {
  if (typeof window === 'undefined' || !window.claude || !window.claude.use) return null; let tts = null; Promise.resolve(window.claude.use('tts')).then((v) => { tts = v; }).catch(() => {});
  return { name: 'page', get ready() { return !!tts; }, say: async (text, lang) => { if (!tts) return false; try { await tts.speak(text, { language: lang }); return true; } catch { return false; } }, stop() { try { if (tts) tts.stop(); } catch { /* nothing was said */ } } };
};
const phoneVoice = () => {
  const synth = typeof speechSynthesis === 'undefined' ? null : speechSynthesis; if (!synth) return null; const lang2 = (v) => v.lang.toLowerCase().replace('_', '-'); let live = null;
  const find = (lang) => { const all = synth.getVoices().filter((v) => lang2(v).startsWith(lang)); return all.find((v) => /natural|neural|premium|enhanced|google/i.test(v.name)) || all[0] || null; }; find('uk');   // the list is filled after the first question
  const wait = (lang) => new Promise((done) => { const v = find(lang); if (v || synth.getVoices().length) { done(v); return; } let over = false; const end = () => { if (!over) { over = true; done(find(lang)); } }; if (synth.addEventListener) synth.addEventListener('voiceschanged', end, { once: true }); setTimeout(end, 700); });
  return { name: 'phone', say: async (text, lang) => { const v = await wait(lang); if (!v) return false; return new Promise((done) => { const u = live = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = 0.98; let begun = false; const t = setTimeout(() => { if (!begun) { synth.cancel(); done(false); } }, 4000); u.onstart = () => { begun = true; clearTimeout(t); }; u.onend = () => { clearTimeout(t); done(true); }; u.onerror = (e) => { clearTimeout(t); done(begun || e.error === 'canceled' || e.error === 'interrupted'); }; synth.speak(u); }); }, stop() { live = null; synth.cancel(); }, get speaking() { return !!live; } };
};
const quiet = () => { let end = () => {}; return { name: 'text', say: (text) => new Promise((done) => { const t = setTimeout(() => done(true), READ(text)); end = () => { clearTimeout(t); done(true); }; }), stop: () => end() }; };

export class Narrator {
  // onChange(state): { id, lines, line, paused, voice: 'clip' | 'page' | 'phone' | 'text' } or null; onEnd(id): it was heard to the end
  constructor({ onChange = () => {}, onEnd = () => {}, voices = null } = {}) { Object.assign(this, { onChange, onEnd, state: null, run: 0, audio: null, lang: 'uk', clip: null }); this.voices = voices || [pageVoice(), phoneVoice(), quiet()].filter(Boolean); }
  get on() { return !!this.state; } get id() { return this.state && this.state.id; }
  set(p) { this.state = p && { ...this.state, ...p }; this.onChange(this.state); }
  // clip: { url, starts: [s], seconds }: a recording of exactly these lines
  // spoken: the same lines as they are pronounced (numbers in words), when they differ from what is shown
  play({ id, lines, lang, clip = null, from = 0, spoken = null }) { this.hush(); this.lang = lang; this.clip = clip; this.spoken = spoken; this.state = null; this.set({ id, lines, line: from, paused: false, voice: clip ? 'clip' : '' }); if (clip) this.playClip(from); else this.speak(from); }
  playClip(from) {
    const a = this.audio || (this.audio = new Audio()), run = this.run, c = this.clip; a.preload = 'auto'; if (this.src !== c.url) { a.src = c.url; this.src = c.url; }
    a.ontimeupdate = () => { if (run !== this.run) return; let i = 0; while (i + 1 < c.starts.length && c.starts[i + 1] <= a.currentTime + 0.05) i++; if (this.state && i !== this.state.line) this.set({ line: i }); };
    a.onended = () => { if (run === this.run) this.finish(); };
    const other = () => { if (run === this.run && this.state) { this.clip = null; this.speak(this.state.line); } };   // the file does not open: the same words in another voice
    a.onerror = other; if (from) { try { a.currentTime = c.starts[from] || 0; } catch { /* not loaded yet: from the beginning */ } } else a.currentTime = 0; const p = a.play(); if (p && p.catch) p.catch(other);
  }
  async speak(from) {
    const run = this.run, { lines } = this.state; for (let i = from; i < lines.length; i++) {
      this.set({ line: i }); let said = false; for (const v of this.voices) { if (this.state.voice !== v.name) { this.state.voice = v.name; } said = await v.say((this.spoken && this.spoken[i]) || lines[i], this.lang); if (run !== this.run) return; if (said) { if (v !== this.voices[0] && !this.worked) { this.voices = [v, ...this.voices.filter((q) => q !== v)]; } this.worked = true; break; } } if (!said) break;
    }
    this.finish();
  }
  finish() { const id = this.id; this.hush(); this.state = null; this.onChange(null); this.onEnd(id); }
  hush() { this.run++; if (this.audio) this.audio.pause(); for (const v of this.voices) v.stop(); }
  pause() { if (!this.state || this.state.paused) return; this.hush(); this.set({ paused: true }); }
  resume() { if (!this.state || !this.state.paused) return; this.set({ paused: false }); if (this.clip) this.playClip(this.state.line); else this.speak(this.state.line); }
  stop() { if (!this.state) return; this.hush(); this.state = null; this.onChange(null); }
}
