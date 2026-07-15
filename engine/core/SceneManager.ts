import { Scene } from './Scene';
import { Engine } from './Engine';

/**
 * Character Select -> Race -> Victory -> Leaderboard.
 * Only one scene is active at a time; switching calls exit() then enter().
 */
export class SceneManager {
  private current: Scene | null = null;
  private scenes = new Map<string, Scene>();

  constructor(private engine: Engine) {}

  register(name: string, scene: Scene) {
    scene.init(this.engine);
    this.scenes.set(name, scene);
  }

  goto(name: string) {
    const next = this.scenes.get(name);
    if (!next) throw new Error(`Scene "${name}" not registered`);
    this.current?.exit();
    this.current = next;
    this.current.enter();
  }

  update(dt: number) {
    this.current?.update(dt);
  }

  draw() {
    this.current?.draw();
  }
}
