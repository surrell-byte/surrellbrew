#!/bin/bash
# Run this from the root of your surrellbrew repo:
#   chmod +x setup-grammar-fishing.sh
#   ./setup-grammar-fishing.sh
#
# Creates a minimal games/grammar-fishing — just enough to prove
# QuestionManager + RewardSystem + SaveManager work together end to end.
# No fish sprites, no theme, just a question, four answer buttons drawn
# as rectangles, and the reward/save wiring firing for real. Won't
# overwrite existing files.

set -e

mkdir -p games/grammar-fishing/scenes

# --- config.ts ---------------------------------------------------------------
if [ -f games/grammar-fishing/config.ts ]; then
  echo "skip: games/grammar-fishing/config.ts already exists"
else
cat > games/grammar-fishing/config.ts << 'EOF'
export const CANVAS_W = 400;
export const CANVAS_H = 460;

// How many questions make up one round.
export const QUESTIONS_PER_ROUND = 5;
EOF
echo "created: games/grammar-fishing/config.ts"
fi

# --- scenes/FishingScene.ts ---------------------------------------------------
if [ -f games/grammar-fishing/scenes/FishingScene.ts ]; then
  echo "skip: games/grammar-fishing/scenes/FishingScene.ts already exists"
else
cat > games/grammar-fishing/scenes/FishingScene.ts << 'EOF'
import { Scene } from '../../../engine/core/Scene';
import { QuestionManager, Question } from '../../../engine/framework/QuestionManager';
import { rewards } from '../../../engine/framework/RewardSystem';
import { saveManager } from '../../../engine/framework/SaveManager';
import { CANVAS_W, QUESTIONS_PER_ROUND } from '../config';

interface AnswerSlot {
  text: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

const SLOTS_Y = [300, 350, 400, 450];

/**
 * Deliberately bare: no fish sprites, no theme, no animation. This scene
 * exists to prove the three managers wire together correctly — once that's
 * confirmed, the theme/animation layer goes on top without touching this
 * logic (that's the whole point of Step 7's Theme System).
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

    // Hydrate RewardSystem from the last save before this round starts,
    // so XP/coins persist across sessions rather than resetting to zero.
    const save = saveManager.load();
    rewards.hydrate(save.player);

    // Not awaited — enter() stays sync per the Scene contract. update()/draw()
    // check `loading` until this resolves.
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

    // Answers array already includes `correct` — shuffle so it's not
    // always in the same position.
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

    if (text === q.correct) {
      const result = rewards.correctAnswer(context);
      this.setMessage(
        `Correct! +${result.xpGained} XP${result.leveledUp ? ` — Level ${result.newLevel}!` : ''}`,
        1.2
      );
    } else {
      rewards.wrongAnswer(context);
      this.setMessage(`Not quite — it was "${q.correct}"`, 1.2);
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
      // Message from the previous answer is still showing — wait it out,
      // then reveal the next question's answer slots.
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

    ctx.save();
    ctx.fillStyle = '#0d3b4f';
    ctx.fillRect(0, 0, CANVAS_W, 460);
    ctx.restore();

    if (this.loading) {
      this.drawCentered(ctx, 'Loading questions…', 200);
      return;
    }

    if (this.currentIndex >= this.questions.length) {
      this.drawCentered(ctx, this.message || 'Round complete!', 200);
      this.drawCentered(ctx, `XP: ${rewards.state.xp}  Coins: ${rewards.state.coins}`, 230);
      return;
    }

    const q = this.questions[this.currentIndex];
    this.drawCentered(ctx, q.question, 140);

    if (this.messageTimer > 0 && this.message) {
      ctx.save();
      ctx.fillStyle = '#ffd83c';
      ctx.textAlign = 'center';
      ctx.font = '14px sans-serif';
      ctx.fillText(this.message, CANVAS_W / 2, 250);
      ctx.restore();
      return;
    }

    for (const slot of this.slots) {
      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
      ctx.strokeStyle = '#2dd4bf';
      ctx.lineWidth = 2;
      ctx.strokeRect(slot.x, slot.y, slot.w, slot.h);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = '16px sans-serif';
      ctx.fillText(slot.text, slot.x + slot.w / 2, slot.y + slot.h / 2 + 5);
      ctx.restore();
    }
  }

  private drawCentered(ctx: CanvasRenderingContext2D, text: string, y: number) {
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '15px sans-serif';
    ctx.fillText(text, CANVAS_W / 2, y);
    ctx.restore();
  }

  exit() {}
}
EOF
echo "created: games/grammar-fishing/scenes/FishingScene.ts"
fi

# --- main.ts -------------------------------------------------------------
if [ -f games/grammar-fishing/main.ts ]; then
  echo "skip: games/grammar-fishing/main.ts already exists"
else
cat > games/grammar-fishing/main.ts << 'EOF'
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
EOF
echo "created: games/grammar-fishing/main.ts"
fi

echo ""
echo "Done. To try it standalone:"
echo "  npx esbuild games/grammar-fishing/main.ts --bundle --outfile=dist/grammar-fishing.js --format=esm --loader:.json=json"
echo ""
echo "To wire it into the arcade menu, add an entry to both"
echo "site/public/games-catalog.ts and site/public/app.js's catalog array:"
echo ""
echo "  { id: 'grammar-fishing', title: 'Grammar Fishing', subtitle: 'catch the right word',"
echo "    accent: '#2dd4bf', status: 'playable', native: { w: 400, h: 460 }, stageMaxWidth: 560 }"
echo ""
echo "Then build it the same way memory-match/volcano-racer are built:"
echo "  node scripts/build-game.mjs grammar-fishing"
