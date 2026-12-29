import { PScene, phaserGame, Phaser, ball, face } from '../../engine/phaser';
import { C, hex, lighten } from '../../core/palette';

type N = { t: number; l: number; o: Phaser.GameObjects.Image; gold: boolean; pitch: number };
const LX = (l: number) => 360 + (l - 1.5) * 160, LINE = 880, COL = [C.coral, C.gold, C.green, C.violet], KEYS = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'], CH = [[0, 4, 7, 12], [-5, -1, 2, 7], [-3, 0, 4, 9], [-7, -3, 0, 5]], hz = (s: number) => 261.63 * 2 ** (s / 12);
class Main extends PScene {
  ns: N[] = []; clock = 0; beat = 0; bpm = 96; stage = 1; at = 0; life = 100; combo = 0; pads: Phaser.GameObjects.Image[] = []; beams: Phaser.GameObjects.Image[] = []; bar!: Phaser.GameObjects.Graphics; judge!: Phaser.GameObjects.Text; cb!: Phaser.GameObjects.Text; hits = 0; total = 0; max = 0;
  build() {
    this.bg('#2a2340', '#7a3fd0'); COL.forEach((c, i) => { this.tex(`bean${i}`, 110, 110, g => { ball(g, 55, 55, 44, c); face(g, 55, 50, 50, 'open'); }); this.tex(`pad${i}`, 140, 60, g => { g.fillStyle = c; g.globalAlpha = 0.35; g.beginPath(); g.roundRect(4, 4, 132, 52, 26); g.fill(); g.globalAlpha = 1; g.lineWidth = 5; g.strokeStyle = lighten(c, 0.3); g.stroke(); }); this.tex(`beam${i}`, 150, 600, g => { const l = g.createLinearGradient(0, 0, 0, 600); l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(1, c); g.fillStyle = l; g.fillRect(0, 0, 150, 600); }); });
    this.tex('gold', 110, 110, g => { g.fillStyle = C.goldSoft; for (let i = 0; i < 8; i++) { g.save(); g.translate(55, 55); g.rotate((i * Math.PI) / 4); g.beginPath(); g.ellipse(0, -44, 7, 10, 0, 0, 7); g.fill(); g.restore(); } ball(g, 55, 55, 42, C.gold); face(g, 55, 50, 50); });
    for (let l = 0; l < 4; l++) { this.rect(LX(l), 480, 150, 1100, 20, '#ffffff', 0.05); this.beams.push(this.img(LX(l), LINE - 300, `beam${l}`).setAlpha(0)); this.pads.push(this.img(LX(l), LINE, `pad${l}`)); if (matchMedia('(pointer:fine)').matches) this.txt(LX(l), LINE + 70, 'DFJK'[l]!, 30, '#ffffff').setAlpha(0.7); }
    this.bar = this.add.graphics(); this.judge = this.txt(360, 560, '', 56, '#ffffff').setDepth(600); this.cb = this.txt(360, 630, '', 34, C.goldSoft).setDepth(600); if (this.ctx.demo) { this.stage = 5; this.bpm = 128; } this.gen(3); this.paint();
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => { if (!this.live) return; p.updateWorldPoint(this.cameras.main); this.hit(Phaser.Math.Clamp(Math.floor((p.worldX - 40) / 160), 0, 3)); });
    const h = (e: KeyboardEvent) => { const l = KEYS.indexOf(e.code); if (l >= 0 && this.live && !e.repeat && !this.scene.isPaused()) this.hit(l); }; addEventListener('keydown', h); this.offs.push(() => removeEventListener('keydown', h)); this.ctx.stat('st', '곡', 1);
  }
  gen(lead = 1) {
    const spb = 60 / this.bpm; const t = this.at + lead * spb; let last = -1; const eighth = Math.min(0.62, 0.08 + this.stage * 0.09), dbl = Math.min(0.3, (this.stage - 2) * 0.07);
    for (let b = 0; b < 32; b++) for (const half of [0, 0.5]) { const on = half ? Math.random() < eighth : b % 8 === 7 ? false : Math.random() < 0.72 + this.stage * 0.04; if (!on) continue; let l; do l = Phaser.Math.Between(0, 3); while (l === last && Math.random() < 0.7); last = l; const ch = CH[Math.floor(b / 4) % 4]!, add = (k: number) => { const gold = Math.random() < 0.05; this.ns.push({ t: t + (b + half) * spb, l: k, o: this.img(LX(k), -200, gold ? 'gold' : `bean${k}`), gold, pitch: ch[k]! + 12 }); this.total++; }; add(l); if (!half && Math.random() < dbl) add((l + 2) % 4); }
    this.at = t + 32 * spb;
  }
  paint() { const k = Math.max(0, this.life) / 100; this.bar.clear().fillStyle(0xffffff, 0.2).fillRoundedRect(60, 34, 600, 22, 11).fillStyle(hex(k > 0.35 ? C.mint : C.red)).fillRoundedRect(60, 34, Math.max(22, 600 * k), 22, 11); }
  say(s: string, c: string) { this.judge.setText(s).setColor(c).setAlpha(1); this.punch(this.judge, 1.25); this.tweens.add({ targets: this.judge, alpha: 0, delay: 260, duration: 200 }); this.cb.setText(this.combo > 2 ? `${this.combo} 연속` : ''); }
  hit(l: number) {
    this.tweens.killTweensOf(this.beams[l]!); this.beams[l]!.setAlpha(0.5); this.tweens.add({ targets: this.beams[l], alpha: 0, duration: 220 }); this.punch(this.pads[l]!, 1.14);
    const n = this.ns.find(k => k.l === l && Math.abs(k.t - this.clock) < 0.15); if (!n) { this.ctx.sfx.tone(140, 0.05, 'sine', 0.12); return; } const d = Math.abs(n.t - this.clock), p = d < 0.065; this.ns.splice(this.ns.indexOf(n), 1); this.combo++; this.hits++; this.max = Math.max(this.max, this.combo);
    this.ctx.addScore(Math.round((p ? 100 : 50) * (1 + Math.min(this.combo, 50) / 50) * (n.gold ? 3 : 1))); this.life = Math.min(100, this.life + (p ? 2 : 1)); this.paint(); this.say(p ? '딱 맞아요' : '좋아요', p ? C.goldSoft : '#ffffff'); this.ctx.sfx.tone(hz(n.pitch), 0.24, 'triangle', 0.34); if (n.gold) this.ctx.sfx.coin();
    this.burst(LX(l), LINE, COL[l]!, p ? 18 : 9, p ? 420 : 240); const o = n.o; this.tweens.add({ targets: o, y: LINE - 260, x: LX(l) + (l < 2 ? -40 : 40), angle: 200, scale: 0.15, alpha: 0, duration: 380, ease: 'Quad.easeOut', onComplete: () => o.destroy() });
  }
  override tick(dt: number) {
    this.clock += dt; const spb = 60 / this.bpm, b = Math.floor(this.clock / (spb / 2)), sf = this.ctx.sfx; if (b !== this.beat) { this.beat = b; if (b % 2 === 0) { sf.tone(110, 0.14, 'sine', 0.4, -65); this.pads.forEach(p => { p.y = LINE + 5; }); this.tweens.add({ targets: this.pads, y: LINE, duration: 120 }); } else sf.noise(0.04, 6500, 0.09); if (b % 4 === 2) sf.noise(0.11, 1800, 0.16); if (b % 2 === 0) sf.tone(hz(CH[Math.floor(b / 8) % 4]![0]! - 12), 0.22, 'triangle', 0.2); }
    const fall = Math.max(0.95, 1.75 - this.stage * 0.09);
    for (const n of this.ns) { const k = 1 - (n.t - this.clock) / fall; n.o.y = LINE * k; n.o.setVisible(k > -0.4).setAngle(Math.sin(this.clock * 6 + n.l) * 10); }
    for (const n of this.ns.filter(k => this.clock - k.t > 0.15)) { this.ns.splice(this.ns.indexOf(n), 1); this.combo = 0; this.life -= 9; this.paint(); this.say('놓쳤어요', C.redSoft); this.tweens.add({ targets: n.o, y: 1100, alpha: 0, duration: 250, onComplete: () => n.o.destroy() }); if (this.life <= 0) { this.end({ title: '박자를 놓쳤어요', desc: `최대 ${this.max} 연속으로 맞혔어요` }); return; } }
    if (this.clock > this.at - 0.2) { this.stage++; this.bpm = Math.min(168, this.bpm + 9); this.life = Math.min(100, this.life + 20); this.paint(); this.at = Math.ceil(this.clock / (60 / this.bpm)) * (60 / this.bpm); this.gen(4); this.ctx.stat('st', '곡', this.stage); this.ctx.toast(`${this.stage}번째 곡이에요. 조금 더 빨라져요`); }
  }
  override auto() { for (const n of this.ns) if (Math.abs(n.t - this.clock) < 0.012) { this.hit(n.l); break; } }
}
export default phaserGame(Main, 720, 1000);
