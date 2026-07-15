import { Vec2, lerp } from '../utils/Math';

/**
 * Everything the renderer draws goes World -> Camera -> Screen.
 * Games that don't scroll can just leave this at (0,0) and ignore it;
 * games that do scroll (platformers, Pac-Man mazes) just move it.
 */
export class Camera {
  x = 0;
  y = 0;
  zoom = 1;
  private target: Vec2 | null = null;
  private followSpeed = 0.1;

  follow(target: Vec2, speed = 0.1) {
    this.target = target;
    this.followSpeed = speed;
  }

  unfollow() {
    this.target = null;
  }

  update() {
    if (this.target) {
      this.x = lerp(this.x, this.target.x, this.followSpeed);
      this.y = lerp(this.y, this.target.y, this.followSpeed);
    }
  }

  worldToScreen(x: number, y: number): Vec2 {
    return { x: (x - this.x) * this.zoom, y: (y - this.y) * this.zoom };
  }
}
