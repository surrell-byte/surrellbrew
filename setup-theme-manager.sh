#!/bin/bash
# Run this from the root of your surrellbrew repo:
#   chmod +x setup-theme-manager.sh
#   ./setup-theme-manager.sh
#
# Adds engine/framework/ThemeManager.ts plus two example themes (fishing,
# space), and UPDATES games/grammar-fishing/scenes/FishingScene.ts to draw
# through the active theme instead of hardcoded rectangles/colors.
#
# Unlike previous scripts, this one DOES modify an existing gameplay file —
# that's the point of Step 7 (gameplay stops knowing its own skin). The
# original FishingScene.ts is backed up first, so you can diff or revert.

set -e

mkdir -p engine/framework/themes

# --- ThemeManager.ts ----------------------------------------------------------
if [ -f engine/framework/ThemeManager.ts ]; then
  echo "skip: engine/framework/ThemeManager.ts already exists"
else
cat > engine/framework/ThemeManager.ts << 'EOF'
export interface Theme {
  id: string;
  name: string;
  background: string;
  accent: string;        // slot border / highlight color
  textColor: string;
  objectNoun: string;    // what an "answer object" is called in this theme (fish, ship, ...)

  /**
   * Draws one answer-object at (x, y, w, h). Gameplay never draws its own
   * shape — it hands the theme a box and the theme decides what appears
   * inside it. Swap themes and the exact same question/answer logic
   * renders as something completely different.
   */
  drawObject(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void;
}

/**
 * Owns which Theme is active and lets any scene draw through it. Games
 * never hardcode colors/shapes — they call themes.current.drawObject(...)
 * the same way they call rewards.correctAnswer() instead of computing XP.
 */
export class ThemeManager {
  private themes = new Map<string, Theme>();
  private activeId: string | null = null;

  register(theme: Theme): void {
    this.themes.set(theme.id, theme);
    if (!this.activeId) this.activeId = theme.id; // first registered = default
  }

  setActive(id: string): void {
    if (!this.themes.has(id)) throw new Error(`No theme registered with id "${id}"`);
    this.activeId = id;
  }

  get current(): Theme {
    if (!this.activeId) throw new Error('No theme registered yet');
    return this.themes.get(this.activeId)!;
  }

  list(): Theme[] {
    return [...this.themes.values()];
  }
}

export const themes = new ThemeManager();
EOF
echo "created: engine/framework/ThemeManager.ts"
fi

# --- themes/fishing.ts ---------------------------------------------------------
if [ -f engine/framework/themes/fishing.ts ]; then
  echo "skip: engine/framework/themes/fishing.ts already exists"
else
cat > engine/framework/themes/fishing.ts << 'EOF'
import { themes, Theme } from '../ThemeManager';

const fishingTheme: Theme = {
  id: 'fishing',
  name: 'Fishing',
  background: '#0d3b4f',
  accent: '#2dd4bf',
  textColor: '#ffffff',
  objectNoun: 'fish',

  drawObject(ctx, x, y, w, h) {
    // A simple canvas-drawn fish silhouette — no image assets, matches
    // how volcano-racer draws cars/track with primitives only.
    const cx = x + w / 2;
    const cy = y + h / 2;
    const bodyW = w * 0.55;
    const bodyH = h * 0.6;

    ctx.save();
    ctx.fillStyle = 'rgba(45,212,191,0.25)';
    ctx.strokeStyle = '#2dd4bf';
    ctx.lineWidth = 2;

    // Body
    ctx.beginPath();
    ctx.ellipse(cx - w * 0.05, cy, bodyW / 2, bodyH / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tail
    const tailX = cx - w * 0.05 - bodyW / 2;
    ctx.beginPath();
    ctx.moveTo(tailX, cy);
    ctx.lineTo(tailX - 12, cy - 10);
    ctx.lineTo(tailX - 12, cy + 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  },
};

themes.register(fishingTheme);
EOF
echo "created: engine/framework/themes/fishing.ts"
fi

# --- themes/space.ts -----------------------------------------------------------
if [ -f engine/framework/themes/space.ts ]; then
  echo "skip: engine/framework/themes/space.ts already exists"
else
cat > engine/framework/themes/space.ts << 'EOF'
import { themes, Theme } from '../ThemeManager';

const spaceTheme: Theme = {
  id: 'space',
  name: 'Space',
  background: '#0a0a2a',
  accent: '#a78bfa',
  textColor: '#ffffff',
  objectNoun: 'ship',

  drawObject(ctx, x, y, w, h) {
    // Same gameplay, different silhouette — a simple UFO instead of a fish.
    const cx = x + w / 2;
    const cy = y + h / 2;
    const bodyW = w * 0.45;

    ctx.save();
    ctx.fillStyle = 'rgba(167,139,250,0.25)';
    ctx.strokeStyle = '#a78bfa';
    ctx.lineWidth = 2;

    // Saucer body
    ctx.beginPath();
    ctx.ellipse(cx, cy, bodyW / 2, bodyW / 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Dome
    ctx.beginPath();
    ctx.ellipse(cx, cy - bodyW / 6, bodyW / 4, bodyW / 6, 0, Math.PI, 0);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  },
};

themes.register(spaceTheme);
EOF
echo "created: engine/framework/themes/space.ts"
fi

# --- update FishingScene.ts to draw through the active theme -----------------
if [ ! -f games/grammar-fishing/scenes/FishingScene.ts ]; then
  echo "warning: games/grammar-fishing/scenes/FishingScene.ts not found — skipping the scene update."
  echo "         Run setup-grammar-fishing.sh first, then re-run this script."
else
  cp games/grammar-fishing/scenes/FishingScene.ts games/grammar-fishing/scenes/FishingScene.ts.bak
  echo "backed up: games/grammar-fishing/scenes/FishingScene.ts -> FishingScene.ts.bak"

cat > games/grammar-fishing/scenes/FishingScene.ts << 'EOF'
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

const SLOTS_Y = [290, 345, 400, 455 - 40];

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
EOF
echo "updated: games/grammar-fishing/scenes/FishingScene.ts (now theme-aware)"
fi

echo ""
echo "Done. To prove the theme swap works, try adding this line temporarily"
echo "in main.ts before engine.start(), or wire it to a real menu button later:"
echo ""
echo "  import { themes } from '../../engine/framework/ThemeManager';"
echo "  themes.setActive('space'); // same questions, ships instead of fish"
echo ""
echo "Diff against the pre-theme version if you want to see exactly what changed:"
echo "  diff games/grammar-fishing/scenes/FishingScene.ts.bak games/grammar-fishing/scenes/FishingScene.ts"
