import { GameLoop } from './GameLoop';
import { SceneManager } from './SceneManager';
import { Renderer } from '../graphics/Renderer';
import { Input } from '../input/Input';
import { AudioManager } from '../audio/AudioManager';
import { ParticleSystem } from '../particles/ParticleSystem';
import { UIManager } from '../ui/UIManager';

export interface EngineConfig {
  width: number;
  height: number;
  parent?: HTMLElement;
  backgroundColor?: string;
}

/**
 * The composition root. Every game creates one Engine and gets
 * a renderer, input, audio, particles, UI, and a scene manager for free.
 *
 * Pipeline each frame:
 *   Input -> Update (scene) -> Physics -> Animation -> Camera -> Renderer -> Particles -> UI
 */
export class Engine {
  renderer: Renderer;
  input: Input;
  audio: AudioManager;
  particles: ParticleSystem;
  ui: UIManager;
  scenes: SceneManager;

  private loop: GameLoop;
  private backgroundColor: string;

  constructor(config: EngineConfig) {
    this.renderer = new Renderer(config.width, config.height, config.parent);
    this.input = new Input(this.renderer.canvas.el);
    this.audio = new AudioManager();
    this.particles = new ParticleSystem();
    this.ui = new UIManager();
    this.scenes = new SceneManager(this);
    this.backgroundColor = config.backgroundColor ?? '#000000';

    this.loop = new GameLoop((dt) => this.tick(dt));
  }

  private tick(dt: number) {
    // Update (drives scene logic, which owns entity update + physics + anim triggers)
    this.scenes.update(dt);
    this.ui.handleInput(this.input);

    // Camera + render
    this.renderer.beginFrame(this.backgroundColor);
    this.scenes.draw();

    // Particles update + draw (after game draw, before UI overlay)
    this.particles.update(dt);
    this.particles.draw(this.renderer);

    // UI overlay drawn last, on top of everything
    this.ui.draw(this.renderer);

    // Input state (justPressed/justReleased) resets at the very end of the frame
    this.input.endFrame();
  }

  start() {
    this.loop.start();
  }

  stop() {
    this.loop.stop();
  }
}
