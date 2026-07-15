import { Engine } from '../../engine/core/Engine';
import { StackScene } from './scenes/StackScene';
import { CANVAS_W, CANVAS_H } from './config';

export async function startGame(parent: HTMLElement) {
  const engine = new Engine({
    width: CANVAS_W,
    height: CANVAS_H,
    parent,
    backgroundColor: '#1a1408',
  });

  engine.scenes.register('stack', new StackScene());
  engine.scenes.goto('stack');

  engine.start();

  return engine;
}
