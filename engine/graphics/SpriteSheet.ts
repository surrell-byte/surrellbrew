export interface SpriteFrame {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SpriteSheetJSON {
  image: string;
  sprites: Record<string, SpriteFrame>;
  /** Optional named animation sequences, e.g. "run": ["run1","run2","run3"] */
  animations?: Record<string, string[]>;
}

/**
 * Wraps one sprite sheet image + its JSON atlas.
 * The renderer never needs to know raw pixel coordinates -
 * it just asks the sheet for a sprite by name.
 */
export class SpriteSheet {
  image: HTMLImageElement;
  private sprites: Record<string, SpriteFrame>;
  animations: Record<string, string[]>;
  private loaded = false;
  private loadPromise: Promise<void>;

  constructor(json: SpriteSheetJSON) {
    this.sprites = json.sprites;
    this.animations = json.animations ?? {};
    this.image = new Image();
    this.loadPromise = new Promise((resolve, reject) => {
      this.image.onload = () => { this.loaded = true; resolve(); };
      this.image.onerror = reject;
    });
    this.image.src = json.image;
  }

  async ready(): Promise<void> {
    return this.loadPromise;
  }

  isLoaded(): boolean {
    return this.loaded;
  }

  getFrame(name: string): SpriteFrame {
    const frame = this.sprites[name];
    if (!frame) throw new Error(`Sprite "${name}" not found in sprite sheet`);
    return frame;
  }

  getAnimationFrames(name: string): string[] {
    return this.animations[name] ?? [name];
  }
}
