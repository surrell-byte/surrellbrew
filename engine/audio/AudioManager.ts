/**
 * One audio manager for the whole game. No game-specific audio code -
 * everything goes through playMusic / playSFX / fadeMusic / stop.
 */
export class AudioManager {
  private music: HTMLAudioElement | null = null;
  private sfxCache = new Map<string, HTMLAudioElement>();
  musicVolume = 0.6;
  sfxVolume = 0.8;
  muted = false;

  playMusic(src: string, loop = true) {
    this.stopMusic();
    this.music = new Audio(src);
    this.music.loop = loop;
    this.music.volume = this.muted ? 0 : this.musicVolume;
    this.music.play().catch(() => { /* blocked until user gesture; ignore */ });
  }

  stopMusic() {
    if (this.music) {
      this.music.pause();
      this.music = null;
    }
  }

  fadeMusic(toVolume: number, durationMs = 1000) {
    if (!this.music) return;
    const start = this.music.volume;
    const startTime = performance.now();
    const step = () => {
      if (!this.music) return;
      const t = Math.min(1, (performance.now() - startTime) / durationMs);
      this.music.volume = this.muted ? 0 : start + (toVolume - start) * t;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  playSFX(src: string) {
    if (this.muted) return;
    let base = this.sfxCache.get(src);
    if (!base) {
      base = new Audio(src);
      this.sfxCache.set(src, base);
    }
    const instance = base.cloneNode(true) as HTMLAudioElement;
    instance.volume = this.sfxVolume;
    instance.play().catch(() => {});
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.music) this.music.volume = muted ? 0 : this.musicVolume;
  }

  stop() {
    this.stopMusic();
  }
}
