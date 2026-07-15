// Builds the DOM tree from the original HTML prototype 1:1 (same
// class names, minus the "wm-" scope prefix added in style.ts) and
// hands back typed refs so the controller never has to querySelector.

export interface WhatsMissingRefs {
  root: HTMLElement;
  cards: HTMLElement;
  answers: HTMLElement;
  message: HTMLElement;
  startButton: HTMLButtonElement;
  score: HTMLElement;
  round: HTMLElement;
  pauseButton: HTMLButtonElement;
  hintButton: HTMLButtonElement;
  replayButton: HTMLButtonElement;
  skipButton: HTMLButtonElement;
  homeButton: HTMLButtonElement;
  pauseOverlay: HTMLElement;
  answerTray: HTMLElement;
}

export function buildWhatsMissingDOM(parent: HTMLElement): WhatsMissingRefs {
  const root = document.createElement('main');
  root.className = 'wm-root';

  root.innerHTML = `
    <header class="wm-hud">
      <div class="wm-score-panel">
        <span class="wm-score-star">⭐</span>
        <div>
          <span class="wm-hud-label">SCORE</span>
          <strong id="wm-score">0</strong>
        </div>
      </div>

      <div class="wm-title-area">
        <h1>What's missing?</h1>
        <p id="wm-message" class="wm-message">
          Remember the fruits. Then find the one that's missing!
        </p>
      </div>

      <div class="wm-hud-right">
        <div class="wm-round-panel">
          <span class="wm-hud-label">ROUND</span>
          <strong><span id="wm-round">1 / 10</span></strong>
        </div>
        <button class="wm-pause-button" id="wm-pauseButton">Ⅱ</button>
      </div>
    </header>

    <section class="wm-board">
      <aside class="wm-side-controls">
        <button class="wm-side-button wm-hint-button" id="wm-hintButton">💡 HINT</button>
        <button class="wm-side-button wm-replay-button" id="wm-replayButton">↻ REPLAY</button>
      </aside>

      <div id="wm-cards" class="wm-cards"></div>

      <aside class="wm-side-controls">
        <button class="wm-side-button wm-skip-button" id="wm-skipButton">SKIP »</button>
        <button class="wm-side-button wm-home-button" id="wm-homeButton">🏠 HOME</button>
      </aside>
    </section>

    <section class="wm-answer-tray" id="wm-answerTray">
      <p>Tap the fruit that's missing!</p>
      <div id="wm-answers" class="wm-answers"></div>
    </section>

    <button id="wm-startButton" class="wm-start-button">START GAME</button>

    <div id="wm-pauseOverlay" class="wm-pause-overlay wm-hidden">
      <span>⏸ PAUSED</span>
    </div>
  `;

  parent.appendChild(root);

  const $ = <T extends HTMLElement>(id: string) =>
    root.querySelector(`#${id}`) as T;

  return {
    root,
    cards: $('wm-cards'),
    answers: $('wm-answers'),
    message: $('wm-message'),
    startButton: $<HTMLButtonElement>('wm-startButton'),
    score: $('wm-score'),
    round: $('wm-round'),
    pauseButton: $<HTMLButtonElement>('wm-pauseButton'),
    hintButton: $<HTMLButtonElement>('wm-hintButton'),
    replayButton: $<HTMLButtonElement>('wm-replayButton'),
    skipButton: $<HTMLButtonElement>('wm-skipButton'),
    homeButton: $<HTMLButtonElement>('wm-homeButton'),
    pauseOverlay: $('wm-pauseOverlay'),
    answerTray: $('wm-answerTray'),
  };
}
