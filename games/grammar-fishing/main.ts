import { Engine } from '../../engine/core/Engine';
import { FishingScene } from './scenes/FishingScene';
import { CANVAS_W, CANVAS_H } from './config';

export async function startGame(parent: HTMLElement) {
  const engine = new Engine({
    width: CANVAS_W,
    height: CANVAS_H,
    parent,
    backgroundColor: '#0d3b4f',
  });

  engine.scenes.register('fishing', new FishingScene());
  engine.scenes.goto('fishing');

  engine.start();

  return engine;
}
