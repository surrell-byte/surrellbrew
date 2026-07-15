import { SpriteSheet } from './SpriteSheet';

/**
 * Instead of manually cycling player.image = run1, run2, run3...
 * entities just call player.play("run") and this handles timing.
 */
export class AnimationPlayer {
  private currentAnim: string | null = null;
  private frames: string[] = [];
  private frameIndex = 0;
  private elapsed = 0;
  frameDuration = 0.1; // seconds per frame
  loop = true;
  finished = false;

  constructor(private sheet: SpriteSheet) {}

  play(name: string, opts: { loop?: boolean; frameDuration?: number } = {}) {
    if (this.currentAnim === name && !this.finished) return; // already playing
    this.currentAnim = name;
    this.frames = this.sheet.getAnimationFrames(name);
    this.frameIndex = 0;
    this.elapsed = 0;
    this.finished = false;
    this.loop = opts.loop ?? true;
    this.frameDuration = opts.frameDuration ?? this.frameDuration;
  }

  update(dt: number) {
    if (!this.currentAnim || this.finished || this.frames.length <= 1) return;
    this.elapsed += dt;
    while (this.elapsed >= this.frameDuration) {
      this.elapsed -= this.frameDuration;
      this.frameIndex++;
      if (this.frameIndex >= this.frames.length) {
        if (this.loop) {
          this.frameIndex = 0;
        } else {
          this.frameIndex = this.frames.length - 1;
          this.finished = true;
          break;
        }
      }
    }
  }

  get currentSprite(): string {
    return this.frames[this.frameIndex] ?? this.currentAnim ?? '';
  }
}
