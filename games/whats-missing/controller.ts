import { Random } from '../../engine/utils/Random';
import { Fruit, fruits } from './data/fruits';
import { GAME_CONFIG } from './config';
import { WhatsMissingRefs } from './markup';

/**
 * 1:1 port of the game flow from the standalone HTML prototype:
 * startNewGame -> startRound -> renderCards -> hideCards ->
 * chooseMissingItem -> showAnswers -> checkAnswer -> revealMissingItem
 * -> next round or endGame. Side buttons (pause/hint/replay/skip/home)
 * behave the same as the original.
 */
export class WhatsMissingController {
  private score = 0;
  private round = 1;
  private acceptingAnswers = false;
  private isPaused = false;
  private gameActive = false;
  private hintUsedThisRound = false;

  private currentItems: Fruit[] = [];
  private missingItem: Fruit | null = null;

  private timers = new Set<ReturnType<typeof setTimeout>>();

  constructor(private refs: WhatsMissingRefs) {
    this.bindEvents();
    this.updateUI();
    refs.answerTray.style.visibility = 'visible';
    refs.startButton.style.display = 'block';
  }

  /** Clears all pending timers and listeners. Called from main.ts's stop(). */
  destroy() {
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
    const r = this.refs;
    r.startButton.addEventListener('click', () => {
      if (this.gameActive) return;
      this.startNewGame();
    });
    r.pauseButton.addEventListener('click', () => this.togglePause());
    r.hintButton.addEventListener('click', () => this.useHint());
    r.replayButton.addEventListener('click', () => this.replayRound());
    r.skipButton.addEventListener('click', () => this.skipRound());
    r.homeButton.addEventListener('click', () => this.goHome());
    r.pauseOverlay.addEventListener('click', () => {
      if (this.isPaused) this.togglePause();
    });
  }

  private updateUI() {
    this.refs.score.textContent = String(this.score);
    this.refs.round.textContent = `${this.round} / ${GAME_CONFIG.rounds}`;
  }

  // ---------- GAME FLOW ----------
  private startNewGame() {
    this.score = 0;
    this.round = 1;
    this.gameActive = true;
    this.isPaused = false;
    this.refs.pauseOverlay.classList.add('wm-hidden');
    this.updateUI();
    this.refs.message.textContent = "Remember the fruits. Then find the one that's missing!";
    this.refs.startButton.style.display = 'none';
    this.refs.answerTray.style.visibility = 'visible';
    this.startRound();
  }

  private startRound() {
    if (!this.gameActive) return;
    this.acceptingAnswers = false;
    this.hintUsedThisRound = false;
    this.refs.answers.innerHTML = '';
    this.currentItems = Random.shuffle(fruits).slice(0, GAME_CONFIG.cardsPerRound);
    this.renderCards();
    this.refs.message.textContent = 'Remember the pictures!';

    this.after(GAME_CONFIG.memorizeTime * 1000, () => {
      if (!this.gameActive || this.isPaused) return;
      this.hideCards();
    });
  }

  private renderCards() {
    this.refs.cards.innerHTML = '';
    this.currentItems.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'wm-card';
      card.textContent = item.icon;
      this.refs.cards.appendChild(card);
    });
  }

  private hideCards() {
    const cards = this.refs.cards.querySelectorAll('.wm-card');
    cards.forEach((card) => card.classList.add('wm-hide-item'));

    this.after(GAME_CONFIG.hideTransition * 1000, () => {
      if (!this.gameActive || this.isPaused) return;
      this.chooseMissingItem();
    });
  }

  private chooseMissingItem() {
    const missingIndex = Random.int(0, this.currentItems.length - 1);
    this.missingItem = this.currentItems[missingIndex];

    this.refs.cards.innerHTML = '';
    this.currentItems.forEach((item, index) => {
      const card = document.createElement('div');
      card.className = 'wm-card';
      if (index === missingIndex) {
        card.classList.add('wm-missing');
        card.textContent = '?';
      } else {
        card.textContent = item.icon;
      }
      this.refs.cards.appendChild(card);
    });

    this.refs.message.textContent = "What's missing?";
    this.showAnswers();
  }

  private showAnswers() {
    if (!this.missingItem) return;
    this.refs.answers.innerHTML = '';

    const wrongAnswers = Random.shuffle(
      fruits.filter((item) => item.name !== this.missingItem!.name)
    ).slice(0, GAME_CONFIG.answerChoices - 1);

    const answerChoices = Random.shuffle([this.missingItem, ...wrongAnswers]);

    answerChoices.forEach((item) => {
      const button = document.createElement('button');
      button.className = 'wm-answer-button';
      button.textContent = item.icon;
      button.addEventListener('click', () => this.checkAnswer(item, button));
      this.refs.answers.appendChild(button);
    });

    this.acceptingAnswers = true;
  }

  private checkAnswer(item: Fruit, button: HTMLButtonElement) {
    if (!this.acceptingAnswers || !this.gameActive || this.isPaused || !this.missingItem) return;
    this.acceptingAnswers = false;

    if (item.name === this.missingItem.name) {
      button.classList.add('wm-correct');
      this.refs.message.textContent = `Correct! It was ${this.missingItem.name}! 🎉`;
      this.score += GAME_CONFIG.correctScore;
      this.updateUI();
      this.revealMissingItem();

      this.after(GAME_CONFIG.revealDelay * 1000, () => {
        if (!this.gameActive) return;
        if (this.round >= GAME_CONFIG.rounds) {
          this.endGame(true);
        } else {
          this.round++;
          this.updateUI();
          this.startRound();
        }
      });
    } else {
      button.classList.add('wm-wrong');
      this.refs.message.textContent = 'Try again!';
      this.after(GAME_CONFIG.wrongShake * 1000, () => {
        button.classList.remove('wm-wrong');
        this.acceptingAnswers = true;
      });
    }
  }

  private revealMissingItem() {
    const missingCard = this.refs.cards.querySelector('.wm-missing');
    if (!missingCard || !this.missingItem) return;
    missingCard.classList.remove('wm-missing');
    missingCard.textContent = this.missingItem.icon;
  }

  private endGame(won: boolean) {
    this.gameActive = false;
    this.acceptingAnswers = false;
    this.refs.answers.innerHTML = '';
    this.refs.message.textContent = won
      ? '🎉 You completed all rounds! Great memory!'
      : 'Game over. Press START to play again.';
    this.refs.startButton.style.display = 'block';
    this.refs.startButton.textContent = 'PLAY AGAIN';
    this.refs.answerTray.style.visibility = 'hidden';
  }

  // ---------- SIDE BUTTONS ----------
  private togglePause() {
    if (!this.gameActive) return;
    this.isPaused = !this.isPaused;
    this.refs.pauseOverlay.classList.toggle('wm-hidden', !this.isPaused);
  }

  private useHint() {
    if (!this.gameActive || this.isPaused || !this.acceptingAnswers || this.hintUsedThisRound) return;
    this.hintUsedThisRound = true;

    const missingCard = this.refs.cards.querySelector('.wm-missing');
    if (!missingCard) return;

    missingCard.classList.add('wm-hint-glow');
    this.after(GAME_CONFIG.hintGlow * 1000, () => {
      missingCard.classList.remove('wm-hint-glow');
    });

    this.score = Math.max(0, this.score - GAME_CONFIG.hintPenalty);
    this.updateUI();
    this.refs.message.textContent = `Hint used! (-${GAME_CONFIG.hintPenalty} points)`;
  }

  private replayRound() {
    if (!this.gameActive || this.isPaused) return;
    this.acceptingAnswers = false;
    this.refs.answers.innerHTML = '';
    this.hintUsedThisRound = false;
    this.startRound();
  }

  private skipRound() {
    if (!this.gameActive || this.isPaused || !this.acceptingAnswers) return;
    this.acceptingAnswers = false;
    this.refs.answers.innerHTML = '';
    this.refs.message.textContent = 'Round skipped!';

    if (this.round >= GAME_CONFIG.rounds) {
      this.endGame(true);
    } else {
      this.round++;
      this.updateUI();
      this.after(GAME_CONFIG.skipDelay * 1000, () => {
        if (this.gameActive) this.startRound();
      });
    }
  }

  private goHome() {
    this.gameActive = false;
    this.isPaused = false;
    this.refs.pauseOverlay.classList.add('wm-hidden');
    this.acceptingAnswers = false;
    this.refs.answers.innerHTML = '';
    this.refs.cards.innerHTML = '';
    this.score = 0;
    this.round = 1;
    this.updateUI();
    this.refs.message.textContent = "Remember the fruits. Then find the one that's missing!";
    this.refs.startButton.style.display = 'block';
    this.refs.startButton.textContent = 'START GAME';
    this.refs.answerTray.style.visibility = 'visible';
  }
}
