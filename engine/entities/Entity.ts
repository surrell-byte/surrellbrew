import { AnimationPlayer } from '../graphics/AnimationPlayer';
import { Renderer } from '../graphics/Renderer';

/**
 * Every game object - Player, Enemy, Card, Coin, Obstacle, Fireball,
 * Explosion, Smoke, Finish Flag - is an Entity. No exceptions.
 */
export abstract class Entity {
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  sprite: string | null = null;
  anim: AnimationPlayer | null = null;
  alive = true;
  width = 0;
  height = 0;

  update(dt: number): void {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.anim?.update(dt);
  }

  draw(renderer: Renderer): void {
    const spriteName = this.anim ? this.anim.currentSprite : this.sprite;
    if (spriteName) {
      renderer.draw(spriteName, this.x, this.y);
    }
  }

  destroy(): void {
    this.alive = false;
  }
}
