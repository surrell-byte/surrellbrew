import { Canvas } from './Canvas';
import { Camera } from './Camera';
import { SpriteRenderer } from './SpriteRenderer';
import { SpriteSheet } from './SpriteSheet';

/**
 * Top-level rendering facade. Owns the canvas, camera, and sprite renderer,
 * and is the object games/scenes actually hold a reference to.
 */
export class Renderer {
  canvas: Canvas;
  camera: Camera;
  sprites: SpriteRenderer;
  draw: SpriteRenderer['draw'];
  drawScreen: SpriteRenderer['drawScreen'];

  constructor(width: number, height: number, parent?: HTMLElement) {
    this.canvas = new Canvas(width, height, parent);
    this.camera = new Camera();
    this.sprites = new SpriteRenderer(this.canvas, this.camera);
    this.draw = this.sprites.draw.bind(this.sprites);
    this.drawScreen = this.sprites.drawScreen.bind(this.sprites);
  }

  registerSheet(sheet: SpriteSheet) {
    this.sprites.registerSheet(sheet);
  }

  beginFrame(backgroundColor = '#000000') {
    this.camera.update();
    this.canvas.clear(backgroundColor);
  }

  get ctx() {
    return this.canvas.ctx;
  }
}
