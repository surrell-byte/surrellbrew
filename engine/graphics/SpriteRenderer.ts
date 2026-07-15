import { Canvas } from './Canvas';
import { SpriteSheet } from './SpriteSheet';
import { Camera } from './Camera';

export interface DrawOptions {
  scale?: number;
  rotation?: number;
  alpha?: number;
  flipX?: boolean;
  flipY?: boolean;
}

/**
 * The most important class in the engine.
 * Instead of juggling <img> tags and pixel coordinates, games just do:
 *   renderer.draw("frog", x, y)
 * and the renderer looks the sprite up in whichever sheet(s) are registered.
 */
export class SpriteRenderer {
  private sheets: SpriteSheet[] = [];

  constructor(private canvas: Canvas, private camera: Camera) {}

  registerSheet(sheet: SpriteSheet) {
    this.sheets.push(sheet);
  }

  private findSheet(name: string): SpriteSheet {
    for (const sheet of this.sheets) {
      if (sheet.isLoaded() && this.hasSprite(sheet, name)) return sheet;
      if (this.hasSprite(sheet, name)) return sheet;
    }
    throw new Error(`No registered sprite sheet contains "${name}"`);
  }

  private hasSprite(sheet: SpriteSheet, name: string): boolean {
    try {
      sheet.getFrame(name);
      return true;
    } catch {
      return false;
    }
  }

  draw(name: string, worldX: number, worldY: number, opts: DrawOptions = {}) {
    const sheet = this.findSheet(name);
    const frame = sheet.getFrame(name);
    const { x, y } = this.camera.worldToScreen(worldX, worldY);
    const scale = (opts.scale ?? 1) * this.camera.zoom;
    const ctx = this.canvas.ctx;

    ctx.save();
    ctx.globalAlpha = opts.alpha ?? 1;
    ctx.translate(x, y);
    if (opts.rotation) ctx.rotate(opts.rotation);
    ctx.scale((opts.flipX ? -1 : 1) * scale, (opts.flipY ? -1 : 1) * scale);
    ctx.drawImage(
      sheet.image,
      frame.x, frame.y, frame.w, frame.h,
      -frame.w / 2, -frame.h / 2, frame.w, frame.h
    );
    ctx.restore();
  }

  /** Draw at an explicit screen position, ignoring the camera (useful for UI overlays). */
  drawScreen(name: string, screenX: number, screenY: number, opts: DrawOptions = {}) {
    const sheet = this.findSheet(name);
    const frame = sheet.getFrame(name);
    const scale = opts.scale ?? 1;
    const ctx = this.canvas.ctx;

    ctx.save();
    ctx.globalAlpha = opts.alpha ?? 1;
    ctx.translate(screenX, screenY);
    if (opts.rotation) ctx.rotate(opts.rotation);
    ctx.scale((opts.flipX ? -1 : 1) * scale, (opts.flipY ? -1 : 1) * scale);
    ctx.drawImage(
      sheet.image,
      frame.x, frame.y, frame.w, frame.h,
      -frame.w / 2, -frame.h / 2, frame.w, frame.h
    );
    ctx.restore();
  }
}
