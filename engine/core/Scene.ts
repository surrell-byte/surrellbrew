import { Engine } from './Engine';

/**
 * Every screen in the game (Character Select, Race, Victory, Leaderboard...)
 * is a Scene with only enter/update/draw/exit.
 */
export abstract class Scene {
  protected engine!: Engine;

  /** Called once by SceneManager right before this scene becomes active. */
  init(engine: Engine): void {
    this.engine = engine;
  }

  enter(): void {}
  update(_dt: number): void {}
  draw(): void {}
  exit(): void {}
}
