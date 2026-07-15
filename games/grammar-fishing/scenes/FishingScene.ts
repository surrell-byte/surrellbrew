import { Scene } from '../../../engine/core/Scene';
import { QuestionManager, Question } from '../../../engine/framework/QuestionManager';
import { rewards } from '../../../engine/framework/RewardSystem';
import { saveManager } from '../../../engine/framework/SaveManager';
import { themes } from '../../../engine/framework/ThemeManager';
import '../../../engine/framework/themes/fishing';
import '../../../engine/framework/themes/space';
import { CANVAS_W, QUESTIONS_PER_ROUND } from '../config';

interface AnswerSlot {
  text: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

const SLOTS_Y = [280, 330, 380, 430];

/**
 * Same gameplay as before — this scene still just asks QuestionManager for
 * questions and RewardSystem for scoring. The only change from the earlier
 * version: it no longer decides what an "answer object" looks like. That's
 * themes.current's job now. Swap themes.setActive('space') anywhere and
 * every fish becomes a ship with zero changes below.
 */
export class FishingScene extends Scene {
  private questions: Question[] = [];
  private currentIndex = 0;
  private slots: AnswerSlot[] = [];
  private loading = true;
  private message = '';
  private messageTimer = 0;

  enter() {
    this.loading = true;
    this.questions = [];
    this.currentIndex = 0;

    const save = saveManager.load();
    rewards.hydrate(save.player);

    QuestionManager.get({
      subject: 'grammar',
      topic: 'Past Simple',
      difficulty: 2,
      count: QUESTIONS_PER_ROUND,
    }).then((questions) => {
      this.questions = questions;
      this.loading = false;
      this.showCurrentQuestion();
    });
  }

  private showCurrentQuestion() {
    const q = this.questions[this.currentIndex];
    if (!q) return;

    const shuffled = [...q.answers].sort(() => Math.random() - 0.5);
    this.slots = shuffled.map((text, i) => ({
      text,
      x: 40,
      y: SLOTS_Y[i],
      w: CANVAS_W - 80,
      h: 40,
    }));
  }

  private submitAnswer(text: string) {
    const q = this.questions[this.currentIndex];
    if (!q) return;

    const context = { subject: 'grammar', topic: q.topic, difficulty: q.difficulty };
    const noun = themes.current.objectNoun;

    if (text === q.correct) {
      const result = rewards.correctAnswer(context);
      this.setMessage(
        `Caught it! +${result.xpGained} XP${result.leveledUp ? ` — Level ${result.newLevel}!` : ''}`,
        1.2
      );
    } else {
      rewards.wrongAnswer(context);
      this.setMessage(`That ${noun} got away — it was "${q.correct}"`, 1.2);
    }

    this.currentIndex += 1;
    this.slots = [];

    if (this.currentIndex >= this.questions.length) {
      this.setMessage('Round complete!', 2);
    }
  }

  private setMessage(text: string, seconds: number) {
    this.message = text;
    this.messageTimer = seconds;
  }

  update(dt: number) {
    if (this.messageTimer > 0) this.messageTimer -= dt;

    if (this.loading || this.currentIndex >= this.questions.length) return;
    if (this.slots.length === 0) {
      if (this.messageTimer <= 0) this.showCurrentQuestion();
      return;
    }

    const { pointer } = this.engine.input;
    if (pointer.justPressed) {
      for (const slot of this.slots) {
        if (
          pointer.x >= slot.x &&
          pointer.x <= slot.x + slot.w &&
          pointer.y >= slot.y &&
          pointer.y <= slot.y + slot.h
        ) {
          this.submitAnswer(slot.text);
          break;
        }
      }
    }
  }

  draw() {
    const ctx = this.engine.renderer.ctx;
    const theme = themes.current;

    ctx.save();
    ctx.fillStyle = theme.background;
    ctx.fillRect(0, 0, CANVAS_W, 460);
    ctx.restore();

    if (this.loading) {
      this.drawCentered(ctx, theme, 'Loading questions…', 200);
      return;
    }

    if (this.currentIndex >= this.questions.length) {
      this.drawCentered(ctx, theme, this.message || 'Round complete!', 200);
      this.drawCentered(ctx, theme, `XP: ${rewards.state.xp}  Coins: ${rewards.state.coins}`, 230);
      return;
    }

    const q = this.questions[this.currentIndex];
    this.drawCentered(ctx, theme, q.question, 140);

    if (this.messageTimer > 0 && this.message) {
      ctx.save();
      ctx.fillStyle = theme.accent;
      ctx.textAlign = 'center';
      ctx.font = '14px sans-serif';
      ctx.fillText(this.message, CANVAS_W / 2, 250);
      ctx.restore();
      return;
    }

    for (const slot of this.slots) {
      // Theme draws the object (fish/ship/whatever) inside the slot bounds...
      theme.drawObject(ctx, slot.x, slot.y, slot.w, slot.h);

      // ...gameplay still owns the answer text and hit-box, same as before.
      ctx.save();
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(slot.x, slot.y, slot.w, slot.h);
      ctx.fillStyle = theme.textColor;
      ctx.textAlign = 'center';
      ctx.font = '16px sans-serif';
      ctx.fillText(slot.text, slot.x + slot.w / 2, slot.y + slot.h / 2 + 5);
      ctx.restore();
    }
  }

  private drawCentered(ctx: CanvasRenderingContext2D, theme: { textColor: string }, text: string, y: number) {
    ctx.save();
    ctx.fillStyle = theme.textColor;
    ctx.textAlign = 'center';
    ctx.font = '15px sans-serif';
    ctx.fillText(text, CANVAS_W / 2, y);
    ctx.restore();
  }

  exit() {}
}
