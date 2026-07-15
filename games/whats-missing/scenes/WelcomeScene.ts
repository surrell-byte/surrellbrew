import { Scene } from '../../../engine/core/Scene';

export class WelcomeScene extends Scene {
  enter() {
    this.engine.ui.clearButtons();

    this.engine.ui.addButton({
      id: 'start',
      x: 382,
      y: 560,
      width: 260,
      height: 70,
      label: 'START GAME',
      onClick: () => {
        this.engine.scenes.goto('game');
      }
    });
  }

  draw() {
    this.engine.ui.text(
      280,
      260,
      "What's Missing?",
      '#ffffff',
      '56px sans-serif'
    );

    this.engine.ui.text(
      260,
      340,
      'Remember the fruits and find the missing one!',
      '#ffffff',
      '28px sans-serif'
    );
  }

  exit() {
    this.engine.ui.clearButtons();
  }
}
