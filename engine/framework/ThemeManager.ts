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
