export class Canvas {
  el: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  private logicalWidth: number;
  private logicalHeight: number;

  constructor(width: number, height: number, parent: HTMLElement = document.body) {
    this.logicalWidth = width;
    this.logicalHeight = height;

    this.el = document.createElement('canvas');

    // The backing store is rendered at device-pixel resolution so the game
    // stays crisp when it's stretched up to fill a bigger box, but every
    // game keeps drawing in the original logical width/height coordinate
    // space (this.width / this.height below) — nothing else changes.
    const dpr = window.devicePixelRatio || 1;
    this.el.width = width * dpr;
    this.el.height = height * dpr;

    // CSS controls the *displayed* size. This is what lets the canvas fill
    // whatever box the arcade shell (#game-mount) gives it instead of being
    // stuck at its native pixel dimensions — see styles.css.
    this.el.style.width = '100%';
    this.el.style.height = '100%';
    this.el.style.display = 'block';

    const ctx = this.el.getContext('2d');
    if (!ctx) throw new Error('2D context not supported');
    ctx.scale(dpr, dpr);
    this.ctx = ctx;
    this.ctx.imageSmoothingEnabled = false;
    parent.appendChild(this.el);
  }

  get width() { return this.logicalWidth; }
  get height() { return this.logicalHeight; }

  clear(color = '#000000') {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(0, 0, this.width, this.height);
  }
}
