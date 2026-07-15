import { Entity } from './Entity';
import { Input } from '../input/Input';

/**
 * Base Player entity. Games extend this and override handleInput()
 * for their own controls (racer steering, platformer jump, etc).
 */
export class Player extends Entity {
  speed = 200;

  constructor(protected input: Input) {
    super();
  }

  handleInput(_dt: number): void {
    // Override in game-specific subclass.
  }

  update(dt: number): void {
    this.handleInput(dt);
    super.update(dt);
  }
}
