import { Random } from '../../engine/utils/Random';
import { GAME_CONFIG } from './config';
import { cardFaces, CardFace } from './data/cards';
import { MemoryMatchRefs } from './markup';

interface CardState {
  el: HTMLElement;
  face: CardFace;
  flipped: boolean;
  matched: boolean;
}

/**
 * DOM port of the old canvas BoardScene/VictoryScene: same shuffle,
 * flip, and match-checking logic, driving real elements instead of
 * sprites so the CSS in style.ts can own the look.
 */
export class MemoryMatchController {
  private cards: CardState[] = [];
  private flipped: CardState[] = [];
  private lockInput = false;

  private moves = 0;
  private matches = 0;
  private score = GAME_CONFIG.baseScore;

  private seconds = 0;
  private timerId: ReturnType<typeof setInterval> | null = null;
  private hintOnCooldown = false;

  private timers = new Set<ReturnType<typeof setTimeout>>();

  constructor(private refs: MemoryMatchRefs) {
    this.bindEvents();
    this.startNewGame();
  }

  destroy() {
    this.stopTimer();
    this.timers.forEach(clearTimeout);
    this.timers.clear();
  }

  private after(ms: number, fn: () => void) {
    const id = setTimeout(() => {
      this.timers.delete(id);
      fn();
    }, ms);
    this.timers.add(id);
    return id;
  }

  private bindEvents() {
    this.refs.restartButton.addEventListener('click', () => this.startNewGame());
    this.refs.hintButton.addEventListener('click', () => this.useHint());
    this.refs.victoryPlayAgainButton.addEventListener('click', () => this.startNewGame());
  }

  // ---------- GAME FLOW ----------
  private startNewGame() {
    this.timers.forEach(clearTimeout);
    this.timers.clear();
    this.stopTimer();

    this.moves = 0;
    this.matches = 0;
    this.score = GAME_CONFIG.baseScore;
    this.seconds = 0;
    this.flipped = [];
    this.lockInput = false;
    this.hintOnCooldown = false;

    this.refs.victoryOverlay.classList.add('mm-hidden');
    this.refs.hintButton.disabled = false;

    this.buildBoard();
    this.updateStats();
    this.startTimer();
  }

  private buildBoard() {
    const deck = Random.shuffle([...cardFaces, ...cardFaces]);
    this.refs.board.innerHTML = '';
    this.cards = deck.map((face) => this.createCard(face));
  }

  private createCard(face: CardFace): CardState {
    const el = document.createElement('div');
    el.className = 'mm-card';
    el.innerHTML = `
      <div class="mm-card-inner">
        <div class="mm-card-face mm-card-front">?</div>
        <div class="mm-card-face mm-card-back">${face.icon}</div>
      </div>
    `;

    const state: CardState = { el, face, flipped: false, matched: false };

    el.addEventListener('click', () => this.handleCardClick(state));
    this.refs.board.appendChild(el);

    return state;
  }

  private handleCardClick(card: CardState) {
    if (this.lockInput || card.flipped || card.matched) return;
    this.flipCard(card);
  }

  private flipCard(card: CardState) {
    card.flipped = true;
    card.el.classList.add('mm-flipped');
    this.flipped.push(card);

    if (this.flipped.length === 2) {
      this.moves++;
      this.lockInput = true;
      const [a, b] = this.flipped;
      const isMatch = a.face.id === b.face.id;

      this.score = Math.max(
        GAME_CONFIG.minScore,
        this.score + GAME_CONFIG.scorePerMove + (isMatch ? GAME_CONFIG.scorePerMatch : 0)
      );

      this.after(isMatch ? GAME_CONFIG.matchDelay : GAME_CONFIG.mismatchDelay, () => {
        if (isMatch) {
          a.matched = true;
          b.matched = true;
          a.el.classList.add('mm-matched');
          b.el.classList.add('mm-matched');
          this.matches++;
        } else {
          a.flipped = false;
          b.flipped = false;
          a.el.classList.remove('mm-flipped');
          b.el.classList.remove('mm-flipped');
        }

        this.flipped = [];
        this.lockInput = false;
        this.updateStats();

        if (this.matches === cardFaces.length) {
          this.endGame();
        }
      });
    }

    this.updateStats();
  }

  private useHint() {
    if (this.hintOnCooldown || this.lockInput) return;
    this.hintOnCooldown = true;
    this.refs.hintButton.disabled = true;

    const unmatched = this.cards.filter((c) => !c.matched && !c.flipped);
    unmatched.forEach((c) => c.el.classList.add('mm-flipped'));

    this.after(GAME_CONFIG.hintDuration, () => {
      unmatched.forEach((c) => {
        if (!c.matched) c.el.classList.remove('mm-flipped');
      });
    });

    this.after(GAME_CONFIG.hintCooldown, () => {
      this.hintOnCooldown = false;
      this.refs.hintButton.disabled = false;
    });
  }

  private endGame() {
    this.stopTimer();
    this.refs.hintButton.disabled = true;
    const stats = document.getElementById('mm-victoryStats');
    const timeLabel = this.formatTime(this.seconds);
    const el = this.refs.victoryOverlay.querySelector('#mm-victoryStats') as HTMLElement | null;
    if (el) el.textContent = `${this.moves} moves · ${timeLabel} · score ${this.score}`;
    this.refs.victoryOverlay.classList.remove('mm-hidden');
  }

  // ---------- STATS / TIMER ----------
  private startTimer() {
    this.timerId = setInterval(() => {
      this.seconds++;
      this.refs.timer.textContent = this.formatTime(this.seconds);
    }, 1000);
  }

  private stopTimer() {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private formatTime(totalSeconds: number): string {
    const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  private updateStats() {
    this.refs.score.textContent = String(this.score);
    this.refs.progress.textContent = `${this.matches}/${cardFaces.length}`;
    this.refs.timer.textContent = this.formatTime(this.seconds);
  }
}
