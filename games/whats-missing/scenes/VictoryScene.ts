import { Scene } from '../../../engine/core/Scene';

export class VictoryScene extends Scene {
  enter() {
    this.engine.ui.clearButtons();

    this.engine.ui.addButton({
      id: 'again',
      x: 382,
      y: 520,
      width: 260,
      height: 70,
      label: 'PLAY AGAIN',
      onClick: () => {
        this.engine.scenes.goto('game');
      }
    });
  }

  draw() {
    this.engine.ui.text(
      360,
      300,
      'Great Memory!',
      '#ffffff',
      '52px sans-serif'
    );
  }

  exit() {
    this.engine.ui.clearButtons();
  }
}
