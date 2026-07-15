import { Renderer } from '../graphics/Renderer';
import { Input } from '../input/Input';

export interface Button {
  id: string;
  x: number; y: number;
  width: number; height: number;
  label: string;
  onClick: () => void;
}

/**
 * UI stays separate from the sprite renderer. The renderer draws
 * sprites/map/players; UIManager draws score/timer/pause/buttons/cards
 * as a screen-space overlay on top.
 */
export class UIManager {
  private buttons: Button[] = [];
  private texts: { x: number; y: number; text: string; color: string; font: string }[] = [];

  addButton(button: Button) {
    this.buttons.push(button);
  }

  clearButtons() {
    this.buttons = [];
  }

  text(x: number, y: number, text: string, color = '#ffffff', font = '20px sans-serif') {
    this.texts.push({ x, y, text, color, font });
  }

  handleInput(input: Input) {
    if (!input.pointer.justPressed) return;
    for (const b of this.buttons) {
      const { x, y } = input.pointer;
      if (
        x > b.x && x < b.x + b.width &&
        y > b.y && y < b.y + b.height
      ) {
        b.onClick();
      }
    }
  }

  draw(renderer: Renderer) {
    const ctx = renderer.ctx;
    for (const b of this.buttons) {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(b.x, b.y, b.width, b.height);
      ctx.strokeStyle = '#ffffff';
      ctx.strokeRect(b.x, b.y, b.width, b.height);
      ctx.fillStyle = '#ffffff';
      ctx.font = '18px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.label, b.x + b.width / 2, b.y + b.height / 2);
      ctx.restore();
    }
    for (const t of this.texts) {
      ctx.save();
      ctx.fillStyle = t.color;
      ctx.font = t.font;
      ctx.fillText(t.text, t.x, t.y);
      ctx.restore();
    }
    this.texts = []; // texts are per-frame, like immediate-mode UI
  }
}
