export interface PointerState {
  x: number;
  y: number;
  down: boolean;
  justPressed: boolean;
  justReleased: boolean;
}

/**
 * Single input manager for keyboard, mouse, and touch.
 * Every game reads from this instead of attaching its own listeners.
 */
export class Input {
  private keysDown = new Set<string>();
  private keysPressed = new Set<string>();
  private keysReleased = new Set<string>();

  pointer: PointerState = { x: 0, y: 0, down: false, justPressed: false, justReleased: false };

  constructor(private canvas: HTMLCanvasElement) {
    window.addEventListener('keydown', (e) => {
      if (!this.keysDown.has(e.code)) this.keysPressed.add(e.code);
      this.keysDown.add(e.code);
    });
    window.addEventListener('keyup', (e) => {
      this.keysDown.delete(e.code);
      this.keysReleased.add(e.code);
    });

    canvas.addEventListener('mousedown', (e) => {
      const p = this.toLogical(e.clientX, e.clientY);
      this.setPointerDown(p.x, p.y);
    });
    canvas.addEventListener('mousemove', (e) => {
      const p = this.toLogical(e.clientX, e.clientY);
      this.setPointerMove(p.x, p.y);
    });
    window.addEventListener('mouseup', () => this.setPointerUp());

    canvas.addEventListener('touchstart', (e) => {
      const t = e.touches[0];
      const p = this.toLogical(t.clientX, t.clientY);
      this.setPointerDown(p.x, p.y);
    }, { passive: true });
    canvas.addEventListener('touchmove', (e) => {
      const t = e.touches[0];
      const p = this.toLogical(t.clientX, t.clientY);
      this.setPointerMove(p.x, p.y);
    }, { passive: true });
    canvas.addEventListener('touchend', () => this.setPointerUp());
  }

  /**
   * The canvas is displayed (via CSS) at whatever size the arcade shell
   * scales it to, and its backing store is device-pixel-ratio scaled on
   * top of that (see Canvas.ts) — so raw client coordinates need to be
   * remapped back into the game's original logical coordinate space.
   */
  private toLogical(clientX: number, clientY: number) {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const logicalWidth = this.canvas.width / dpr;
    const logicalHeight = this.canvas.height / dpr;
    return {
      x: ((clientX - rect.left) / rect.width) * logicalWidth,
      y: ((clientY - rect.top) / rect.height) * logicalHeight,
    };
  }

  private setPointerDown(x: number, y: number) {
    this.pointer.x = x;
    this.pointer.y = y;
    if (!this.pointer.down) this.pointer.justPressed = true;
    this.pointer.down = true;
  }

  private setPointerMove(x: number, y: number) {
    this.pointer.x = x;
    this.pointer.y = y;
  }

  private setPointerUp() {
    if (this.pointer.down) this.pointer.justReleased = true;
    this.pointer.down = false;
  }

  isDown(code: string): boolean {
    return this.keysDown.has(code);
  }

  isPressed(code: string): boolean {
    return this.keysPressed.has(code);
  }

  isReleased(code: string): boolean {
    return this.keysReleased.has(code);
  }

  /** Call once per frame, after all game update logic has read input. */
  endFrame() {
    this.keysPressed.clear();
    this.keysReleased.clear();
    this.pointer.justPressed = false;
    this.pointer.justReleased = false;
  }
}
