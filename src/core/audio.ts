/** 모든 소리는 WebAudio로 합성한다. 음원 파일이 없다. */
import { load, save } from './storage';

export type Mood = 'bright' | 'calm' | 'tense' | 'bouncy' | 'none';
const N = (semi: number) => 261.63 * Math.pow(2, semi / 12);
const SONGS: Record<Exclude<Mood, 'none'>, { bpm: number; chords: number[][]; wave: OscillatorType }> = {
  bright: { bpm: 112, chords: [[0, 4, 7, 12], [-5, -1, 2, 7], [-3, 0, 4, 9], [-7, -3, 0, 5]], wave: 'triangle' },
  calm: { bpm: 76, chords: [[0, 4, 7, 11], [-3, 0, 4, 7], [-7, -3, 0, 4], [-5, -1, 2, 5]], wave: 'sine' },
  tense: { bpm: 126, chords: [[-3, 0, 4, 9], [-7, -3, 0, 5], [0, 4, 7, 12], [-5, -1, 2, 7]], wave: 'triangle' },
  bouncy: { bpm: 132, chords: [[0, 7, 4, 7], [-3, 4, 0, 4], [2, 9, 5, 9], [-5, 2, -1, 2]], wave: 'triangle' },
};

export class Sfx {
  ac: AudioContext | null = null;
  private out: GainNode | null = null;
  private bus: GainNode | null = null;
  private timer = 0;
  private step = 0;
  private nextAt = 0;
  private mood: Mood = 'none';
  on = load('sound', true);

  /** 브라우저 정책상 첫 입력 안에서 불러야 한다. */
  unlock() {
    if (!this.ac) {
      try {
        this.ac = new AudioContext();
        this.out = this.ac.createGain();
        this.out.gain.value = this.on ? 0.5 : 0;
        const lim = this.ac.createDynamicsCompressor();
        this.out.connect(lim).connect(this.ac.destination);
        this.bus = this.ac.createGain();
        this.bus.gain.value = 0.16;
        this.bus.connect(this.out);
      } catch { return; }
    }
    if (this.ac.state === 'suspended') void this.ac.resume();
  }
  toggle() {
    this.on = !this.on; save('sound', this.on);
    if (this.out && this.ac) this.out.gain.setTargetAtTime(this.on ? 0.5 : 0, this.ac.currentTime, 0.02);
    return this.on;
  }
  tone(freq: number, dur = 0.12, type: OscillatorType = 'sine', vol = 0.3, slide = 0, delay = 0, bus?: AudioNode | null) {
    const ac = this.ac, out = bus ?? this.out;
    if (!ac || !out || ac.state !== 'running') return;
    const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.03);
  }
  noise(dur = 0.15, freq = 1200, vol = 0.25, delay = 0) {
    const ac = this.ac;
    if (!ac || !this.out || ac.state !== 'running') return;
    const b = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8; g.gain.value = vol;
    s.connect(f).connect(g).connect(this.out); s.start(ac.currentTime + delay);
  }
  tap() { this.tone(520, 0.06, 'sine', 0.2, 120); }
  /** n이 커질수록 높아지는 음(연속 성공용) */
  pop(n = 0) { const s = [0, 2, 4, 7, 9][n % 5]! + 12 * Math.min(2, Math.floor(n / 5)); this.tone(N(s + 12), 0.14, 'triangle', 0.32, 60); }
  coin() { this.tone(988, 0.07, 'square', 0.09); this.tone(1319, 0.16, 'square', 0.09, 0, 0.07); }
  jump() { this.tone(320, 0.16, 'triangle', 0.28, 380); }
  hit() { this.noise(0.12, 700, 0.35); this.tone(150, 0.12, 'triangle', 0.3, -70); }
  shoot() { this.tone(760, 0.07, 'square', 0.05, -400); }
  whoosh() { this.noise(0.18, 2200, 0.16); }
  bad() { this.tone(220, 0.18, 'sawtooth', 0.13, -90); }
  boom() { this.noise(0.4, 260, 0.55); this.tone(90, 0.35, 'sine', 0.45, -45); }
  win() { [0, 4, 7, 12, 16].forEach((s, i) => this.tone(N(s + 12), 0.26, 'triangle', 0.26, 0, i * 0.08)); }
  lose() { [7, 4, 0, -5].forEach((s, i) => this.tone(N(s), 0.3, 'triangle', 0.26, 0, i * 0.13)); }

  music(mood: Mood) {
    this.stopMusic(); this.mood = mood;
    if (mood === 'none' || !this.ac) return;
    this.step = 0; this.nextAt = this.ac.currentTime + 0.1;
    this.timer = window.setInterval(() => this.schedule(), 120);
  }
  private eng: { o: OscillatorNode; g: GainNode; f: BiquadFilterNode } | null = null;
  /** 이어지는 엔진 소리. vol이 0이면 멈춘다. */
  engine(freq: number, vol = 0.05) {
    const ac = this.ac; if (!ac || !this.out || ac.state !== 'running') return;
    if (!vol) { if (this.eng) { this.eng.g.gain.setTargetAtTime(0, ac.currentTime, 0.05); this.eng.o.stop(ac.currentTime + 0.3); this.eng = null; } return; }
    if (!this.eng) { const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(); o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 700; g.gain.value = 0; o.connect(f).connect(g).connect(this.out); o.start(); this.eng = { o, g, f }; }
    this.eng.o.frequency.setTargetAtTime(freq, ac.currentTime, 0.06); this.eng.f.frequency.setTargetAtTime(freq * 6, ac.currentTime, 0.06); this.eng.g.gain.setTargetAtTime(vol, ac.currentTime, 0.06);
  }
  stopMusic() { this.engine(0, 0); clearInterval(this.timer); this.timer = 0; }
  resumeMusic() { if (this.mood !== 'none' && !this.timer && this.ac) { this.nextAt = this.ac.currentTime + 0.1; this.timer = window.setInterval(() => this.schedule(), 120); } }
  private schedule() {
    if (!this.ac || this.mood === 'none') return;
    const s = SONGS[this.mood], beat = 30 / s.bpm;
    if (this.nextAt < this.ac.currentTime) this.nextAt = this.ac.currentTime + 0.05;
    while (this.nextAt < this.ac.currentTime + 0.3) {
      const bar = Math.floor(this.step / 8), ch = s.chords[bar % 4]!, i = this.step % 8, d = this.nextAt - this.ac.currentTime;
      const arp = ch[(i + (bar % 2 ? 1 : 0)) % 4]!;
      if (i % 2 === 0 || (bar * 7 + i * 3) % 5 < 3) this.tone(N(arp + 12), beat * 1.7, s.wave, 0.42, 0, d, this.bus);
      if (i === 0 || i === 4) this.tone(N(ch[0]! - 12), beat * 3.4, 'sine', 0.85, 0, d, this.bus);
      this.nextAt += beat; this.step++;
    }
  }
}
