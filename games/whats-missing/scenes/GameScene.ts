import { Scene } from '../../../engine/core/Scene';
import { Random } from '../../../engine/utils/Random';

import { fruits, Fruit } from '../data/fruits';
import { GAME_CONFIG } from '../config';

type Phase =
  | 'memorize'
  | 'guess'
  | 'reveal';

interface AnswerButton {
  x: number;
  y: number;
  width: number;
  height: number;
  item: Fruit;
}

export class GameScene extends Scene {
  private score = 0;
  private round = 1;

  private cards: Fruit[] = [];
  private missingIndex = 0;
  private missingItem!: Fruit;

  private answers: Fruit[] = [];
  private answerButtons: AnswerButton[] = [];

  private phase: Phase = 'memorize';
  private timer = 0;

  enter() {
    this.score = 0;
    this.round = 1;
    this.startRound();
  }

  private startRound() {
    this.cards = Random.shuffle(fruits)
      .slice(0, GAME_CONFIG.cardsPerRound);

    this.missingIndex =
      Random.int(0, this.cards.length - 1);

    this.missingItem =
      this.cards[this.missingIndex];

    const wrong =
      Random.shuffle(
        fruits.filter(
          f => f.name !== this.missingItem.name
        )
      ).slice(0, 3);

    this.answers =
      Random.shuffle([
        this.missingItem,
        ...wrong
      ]);

    this.buildAnswerButtons();

    this.phase = 'memorize';
    this.timer = GAME_CONFIG.memorizeTime;
  }

  private buildAnswerButtons() {
    this.answerButtons = [];

    const width = 120;
    const height = 120;
    const gap = 30;
    const startX = 200;
    const y = 580;

    this.answers.forEach((item, i) => {
      this.answerButtons.push({
        x: startX + i * (width + gap),
        y,
        width,
        height,
        item
      });
    });
  }

  update(dt: number) {
    if (this.phase === 'memorize') {
      this.timer -= dt;

      if (this.timer <= 0) {
        this.phase = 'guess';
      }
    }

    if (this.phase === 'guess') {
      this.handleInput();
    }

    if (this.phase === 'reveal') {
      this.timer -= dt;

      if (this.timer <= 0) {
        if (this.round >= GAME_CONFIG.rounds) {
          this.engine.scenes.goto('victory');
        } else {
          this.round++;
          this.startRound();
        }
      }
    }
  }

  private handleInput() {
    const p = this.engine.input.pointer;

    if (!p.justPressed) return;

    for (const b of this.answerButtons) {
      if (
        p.x > b.x &&
        p.x < b.x + b.width &&
        p.y > b.y &&
        p.y < b.y + b.height
      ) {
        this.chooseAnswer(b.item);
        break;
      }
    }
  }

  private chooseAnswer(item: Fruit) {
    if (item.name === this.missingItem.name) {
      this.score += 100;
    }

    this.phase = 'reveal';
    this.timer = 1.5;
  }

  draw() {
    this.drawHUD();
    this.drawCards();

    if (this.phase === 'guess') {
      this.drawAnswerButtons();
    }
  }

  private drawHUD() {
    const ctx = this.engine.renderer.ctx;

    ctx.fillStyle = '#ffffff';
    ctx.font = '32px sans-serif';
    ctx.fillText(
      `Score: ${this.score}`,
      40,
      50
    );

    ctx.fillText(
      `Round ${this.round}/${GAME_CONFIG.rounds}`,
      760,
      50
    );
  }

  private drawCards() {
    const ctx = this.engine.renderer.ctx;

    const width = 160;
    const height = 220;
    const gap = 40;

    const total =
      this.cards.length * width +
      (this.cards.length - 1) * gap;

    const startX =
      (GAME_CONFIG.width - total) / 2;

    const y = 220;

    for (let i = 0; i < this.cards.length; i++) {
      const x =
        startX +
        i * (width + gap);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(
        x,
        y,
        width,
        height
      );

      ctx.lineWidth = 8;
      ctx.strokeStyle = '#f6c22f';
      ctx.strokeRect(
        x,
        y,
        width,
        height
      );

      let emoji = this.cards[i].icon;

      if (
        this.phase === 'guess' &&
        i === this.missingIndex
      ) {
        emoji = '?';
      }

      ctx.font = '100px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.fillText(
        emoji,
        x + width / 2,
        y + height / 2
      );
    }
  }

  private drawAnswerButtons() {
    const ctx = this.engine.renderer.ctx;

    for (const b of this.answerButtons) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(
        b.x,
        b.y,
        b.width,
        b.height
      );

      ctx.lineWidth = 6;
      ctx.strokeStyle = '#f6c22f';
      ctx.strokeRect(
        b.x,
        b.y,
        b.width,
        b.height
      );

      ctx.font = '64px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.fillText(
        b.item.icon,
        b.x + b.width / 2,
        b.y + b.height / 2
      );
    }
  }
}
