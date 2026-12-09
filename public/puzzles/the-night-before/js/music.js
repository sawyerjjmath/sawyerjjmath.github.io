/* Background music: public-domain carols, synthesised in the browser as a soft music box.
   Nothing is recorded; every note below is written out here. Off until the visitor turns it on. */

const N = (() => {
  const names = { C: 0, "C#": 1, Db: 1, D: 2, "D#": 3, Eb: 3, E: 4, F: 5, "F#": 6, Gb: 6, G: 7, "G#": 8, Ab: 8, A: 9, "A#": 10, Bb: 10, B: 11 };
  return (s) => {
    if (s === "-") return null;
    const m = /^([A-G][#b]?)(\d)$/.exec(s);
    return 440 * Math.pow(2, (names[m[1]] + 12 * (Number(m[2]) + 1) - 69) / 12);
  };
})();

/* each tune: tempo (beats per minute) and a list of "note:beats" */
const TUNES = {
  // Jingle Bells (James Lord Pierpont, 1857)
  village: { bpm: 112, notes: "E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 E4:1 D4:1 D4:1 E4:1 D4:2 G4:2 E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 G4:1 G4:1 F4:1 D4:1 C4:4 -:2", bass: "C3 C3 F3 C3 C3 G3 C3 G3 C3 C3 F3 C3 G3 C3" },
  hangar: { bpm: 150, notes: "E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 G5:1 G5:1 F5:1 D5:1 C5:4 -:2", bass: "C3 C3 C3 C3 F3 C3 G3 C3" },
  // O Tannenbaum (traditional; Ernst Anschütz, 1824)
  tree: { bpm: 84, notes: "C4:1 F4:.75 F4:.25 F4:1.5 G4:.5 A4:.75 A4:.25 A4:1.5 A4:.5 G4:.5 A4:.5 Bb4:1 E4:1 G4:1 F4:2 -:1 C5:.5 C5:.5 A4:.5 D5:1.5 C5:.5 C5:.5 Bb4:.5 Bb4:1.5 Bb4:.5 Bb4:.5 G4:.5 C5:1.5 Bb4:.5 Bb4:.5 A4:.5 A4:2 -:1", bass: "F3 F3 C3 F3 F3 Bb2 C3 F3" },
  // We Wish You a Merry Christmas (traditional English)
  kitchen: { bpm: 120, notes: "D4:1 G4:1 G4:.5 A4:.5 G4:.5 F#4:.5 E4:1 E4:1 E4:1 A4:1 A4:.5 B4:.5 A4:.5 G4:.5 F#4:1 D4:1 D4:1 B4:1 B4:.5 C5:.5 B4:.5 A4:.5 G4:1 E4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:2 -:1", bass: "G3 C3 D3 G3 E3 C3 D3 G3" },
  // the bell figure of Shchedryk (Mykola Leontovych, 1914)
  belfry: { bpm: 132, notes: "Bb4:1 A4:.5 Bb4:.5 G4:1 Bb4:1 A4:.5 Bb4:.5 G4:1 Bb4:1 A4:.5 Bb4:.5 G4:1 Bb4:1 A4:.5 Bb4:.5 G4:1 D5:1 C5:.5 D5:.5 Bb4:1 D5:1 C5:.5 D5:.5 Bb4:1 D5:1 C5:.5 D5:.5 Bb4:1 D5:1 C5:.5 D5:.5 Bb4:1", bass: "G2 G2 G2 G2 G2 G2 G2 G2" },
  // Good King Wenceslas (tune Tempus adest floridum, 1582)
  pond: { bpm: 104, notes: "G4:1 G4:1 G4:1 A4:1 G4:1 G4:1 D4:2 E4:1 D4:1 E4:1 F#4:1 G4:2 G4:2 G4:1 G4:1 G4:1 A4:1 G4:1 G4:1 D4:2 E4:1 D4:1 E4:1 F#4:1 G4:2 G4:2 D5:1 C5:1 B4:1 A4:1 B4:1 A4:1 G4:2 E4:1 D4:1 E4:1 F#4:1 G4:2 G4:2 D4:1 D4:1 E4:1 F#4:1 G4:1 G4:1 A4:2 D5:1 C5:1 B4:1 A4:1 G4:2 C5:2 G4:4", bass: "G3 G3 C3 G3 G3 G3 C3 G3 G3 D3 C3 G3 G3 D3 G3 C3" },
  // Deck the Halls (Welsh traditional)
  rooftops: { bpm: 116, notes: "C5:1.5 Bb4:.5 A4:1 G4:1 F4:1 G4:1 A4:1 F4:1 G4:.5 A4:.5 Bb4:.5 G4:.5 A4:1.5 G4:.5 F4:1 E4:1 F4:2 -:2 C5:1.5 Bb4:.5 A4:1 G4:1 F4:1 G4:1 A4:1 F4:1 G4:.5 A4:.5 Bb4:.5 G4:.5 A4:1.5 G4:.5 F4:1 E4:1 F4:2 -:2", bass: "F3 F3 C3 F3 F3 F3 C3 F3" },
  // God Rest Ye Merry, Gentlemen (traditional English)
  field: { bpm: 112, notes: "E4:1 E4:1 B4:1 B4:1 A4:1 G4:1 F#4:1 E4:1 D4:1 E4:1 F#4:1 G4:1 A4:1 B4:3 -:1 E4:1 E4:1 B4:1 B4:1 A4:1 G4:1 F#4:1 E4:1 D4:1 E4:1 F#4:1 G4:1 A4:1 B4:3 -:1 B4:1 C5:1 A4:1 B4:1 C5:1 D5:1 E5:1 B4:1 A4:1 G4:1 E4:1 F#4:1 G4:1 A4:2 G4:1 A4:1 B4:2 C5:1 B4:1 A4:1 G4:1 F#4:1 E4:2 -:2", bass: "E3 E3 D3 E3 E3 E3 D3 E3 E3 A3 E3 B2 E3 A3 B2 E3" },
  // Silent Night (Franz Xaver Gruber, 1818)
  observatory: { bpm: 72, notes: "G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:3 C5:1 G4:1 E4:1 G4:1.5 F4:.5 D4:1 C4:6", bass: "C3 C3 C3 C3 G2 G2 C3 C3 F3 F3 C3 C3 F3 F3 C3 C3 G2 G2 C3 C3 C3 G2 C3 C3" }
};

/* In the Hall of the Mountain King (Edvard Grieg, 1875), a short sting for Krampus */
const STING = { bpm: 200, notes: "A3:1 B3:1 C4:1 D4:1 E4:1 C4:1 E4:2 D#4:1 B3:1 D#4:2 D4:1 Bb3:1 D4:2" };

function parse(t) {
  return t.notes.split(/\s+/).map((x) => { const [n, b] = x.split(":"); return { f: N(n), b: Number(b) }; });
}

export class Music {
  constructor() {
    this.ctx = null; this.on = false; this.tune = "village"; this.timer = null; this.bells = 0;
    try { this.on = localStorage.getItem("night-before:music") === "1"; } catch (e) {}
  }
  _ensure() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain(); this.master.gain.value = 0.16;
    // a little echo for warmth
    const delay = this.ctx.createDelay(); delay.delayTime.value = 0.23;
    const fb = this.ctx.createGain(); fb.gain.value = 0.22;
    const lp = this.ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2600;
    this.master.connect(lp); lp.connect(this.ctx.destination);
    lp.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(this.ctx.destination);
  }
  _note(f, t, dur, vol = 1, type = "triangle") {
    const c = this.ctx;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.9 * vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, t + Math.max(0.25, dur * 1.6));
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + Math.max(0.3, dur * 1.7));
    // bell-like overtone
    const o2 = c.createOscillator(), g2 = c.createGain();
    o2.type = "sine"; o2.frequency.value = f * 2.76;
    g2.gain.setValueAtTime(0.18 * vol, t); g2.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    o2.connect(g2); g2.connect(this.master); o2.start(t); o2.stop(t + 0.45);
  }
  _jingle(t, vol) {
    const c = this.ctx;
    const len = 0.08, buf = c.createBuffer(1, Math.floor(c.sampleRate * len), c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    const src = c.createBufferSource(); src.buffer = buf;
    const hp = c.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 6000;
    const g = c.createGain(); g.gain.value = vol;
    src.connect(hp); hp.connect(g); g.connect(this.master); src.start(t);
  }
  _play() {
    clearTimeout(this.timer);
    if (!this.on || !this.ctx) return;
    const tune = TUNES[this.tune] || TUNES.village;
    const notes = parse(tune);
    const spb = 60 / tune.bpm;
    let t = this.ctx.currentTime + 0.1;
    const start = t;
    let beat = 0;
    const bass = (tune.bass || "").split(/\s+/).filter(Boolean).map(N);
    for (const { f, b } of notes) {
      if (f) this._note(f, t, b * spb, 0.8);
      t += b * spb; beat += b;
    }
    // bass: one note every two beats
    const total = beat;
    for (let i = 0; i * 2 < total; i++) {
      const f = bass.length ? bass[i % bass.length] : null;
      if (f) this._note(f, start + i * 2 * spb, 2 * spb, 0.45, "sine");
    }
    // sleigh bells join as bells come home
    if (this.bells > 0) for (let i = 0; i < total; i += 0.5) this._jingle(start + i * spb, 0.05 + 0.035 * this.bells * (i % 1 === 0 ? 1 : 0.6));
    this.timer = setTimeout(() => this._play(), (t - this.ctx.currentTime) * 1000 + 600);
  }
  setTune(name) {
    if (this.tune === name) return;
    this.tune = name;
    if (this.on && this.ctx) { this._fade(() => this._play()); }
  }
  setBells(n) { this.bells = n; }
  _fade(then) {
    const g = this.master.gain, now = this.ctx.currentTime;
    g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(0.0001, now + 0.4);
    setTimeout(() => {
      // a fresh output stage cuts off any notes already scheduled
      try { this.master.disconnect(); } catch (e) {}
      const old = this.master;
      this.master = this.ctx.createGain(); this.master.gain.value = 0.16;
      const lp = this.ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2600;
      this.master.connect(lp); lp.connect(this.ctx.destination);
      then && then();
    }, 450);
  }
  toggle() {
    this.on = !this.on;
    try { localStorage.setItem("night-before:music", this.on ? "1" : "0"); } catch (e) {}
    if (this.on) { this._ensure(); if (this.ctx.state === "suspended") this.ctx.resume(); this._play(); }
    else if (this.ctx) { clearTimeout(this.timer); this._fade(); }
    return this.on;
  }
  /* a howling wind made from filtered noise */
  wind(on) {
    if (!on) {
      if (this.windNodes) { const { g, src, lfo } = this.windNodes; const t = this.ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 1.5); setTimeout(() => { try { src.stop(); lfo.stop(); } catch (e) {} }, 1700); this.windNodes = null; }
      return;
    }
    if (!this.on || !this.ctx || this.windNodes) return;
    const c = this.ctx, len = c.sampleRate * 2, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
    const bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 500; bp.Q.value = 1.6;
    const lfo = c.createOscillator(); lfo.frequency.value = 0.23; const lg = c.createGain(); lg.gain.value = 320; lfo.connect(lg); lg.connect(bp.frequency);
    const g = c.createGain(); g.gain.value = 0; g.gain.linearRampToValueAtTime(0.5, c.currentTime + 4);
    src.connect(bp); bp.connect(g); g.connect(c.destination);
    src.start(); lfo.start();
    this.windNodes = { g, src, lfo };
  }
  stomp() {
    if (!this.on || !this.ctx) return;
    const c = this.ctx, t = c.currentTime + 0.01, o = c.createOscillator(), g = c.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(32, t + 0.35);
    g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.55);
  }
  /* sound effects play only if music is on */
  chime() {
    if (!this.on || !this.ctx) return;
    const t = this.ctx.currentTime + 0.02;
    ["E5", "G5", "C6", "E6"].forEach((n, i) => this._note(N(n), t + i * 0.09, 0.6, 0.9, "sine"));
  }
  sting() {
    if (!this.on || !this.ctx) return;
    const spb = 60 / STING.bpm;
    let t = this.ctx.currentTime + 0.02;
    for (const { f, b } of parse(STING)) { if (f) this._note(f, t, b * spb, 0.6, "square"); t += b * spb; }
  }
}
