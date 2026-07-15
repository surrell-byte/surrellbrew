/**
 * The heart of the engine:
 * Input -> Update -> Physics -> Animation -> Camera -> Renderer -> Particles -> UI -> repeat, 60 FPS.
 * This class just drives the tick; the actual pipeline order lives in Engine.
 */
export class GameLoop {
  private running = false;
  private lastTime = 0;
  private rafHandle = 0;
  private readonly maxDt = 1 / 20; // clamp huge frame gaps (tab switches, etc.)

  constructor(private onTick: (dt: number) => void) {}

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    const frame = (time: number) => {
      if (!this.running) return;
      const dt = Math.min((time - this.lastTime) / 1000, this.maxDt);
      this.lastTime = time;
      this.onTick(dt);
      this.rafHandle = requestAnimationFrame(frame);
    };
    this.rafHandle = requestAnimationFrame(frame);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.rafHandle);
  }
}
