/** 화면 아무 곳이나 누르고 끌면 그 자리가 조이스틱이 된다. 값은 -1~1 */
export class Stick {
  x = 0; y = 0; on = false;
  private id = -1; private sx = 0; private sy = 0; private off: () => void;
  constructor(el: HTMLElement, touchOnly = true) {
    const base = document.createElement('i'); base.className = 'stick'; base.innerHTML = '<b></b>'; const nub = base.firstChild as HTMLElement;
    const down = (e: PointerEvent) => { if (this.id >= 0 || (touchOnly && e.pointerType === 'mouse')) return; const r = el.getBoundingClientRect(); this.id = e.pointerId; this.sx = e.clientX; this.sy = e.clientY; this.on = true; base.style.left = `${e.clientX - r.left}px`; base.style.top = `${e.clientY - r.top}px`; nub.style.transform = ''; el.append(base); };
    const move = (e: PointerEvent) => { if (e.pointerId !== this.id) return; const dx = e.clientX - this.sx, dy = e.clientY - this.sy, l = Math.hypot(dx, dy), k = l > 44 ? 44 / l : 1; this.x = l < 6 ? 0 : (dx * k) / 44; this.y = l < 6 ? 0 : (dy * k) / 44; nub.style.transform = `translate(${dx * k}px, ${dy * k}px)`; };
    const up = (e: PointerEvent) => { if (e.pointerId !== this.id) return; this.id = -1; this.on = false; this.x = this.y = 0; base.remove(); };
    el.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    this.off = () => { el.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); base.remove(); };
  }
  destroy() { this.off(); }
}
