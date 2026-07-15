// games/whats-missing/style.ts
var WHATS_MISSING_CSS = `
.wm-root {
  --wm-yellow: #ffc400;
  --wm-yellow-dark: #ff9f00;
  --wm-orange: #ff9700;
  font-family: Arial, Helvetica, sans-serif;
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: linear-gradient(to bottom, #69d7f5 0%, #8be8fa 30%, #5fb04a 100%);
  background-size: cover;
  background-position: center;
  box-sizing: border-box;
}
.wm-root * { box-sizing: border-box; }

/* HUD */
.wm-hud {
  height: 22%;
  display: grid;
  grid-template-columns: 16.25cqw 1fr 20.6cqw;
  align-items: start;
  padding: 1.5cqw 2.2cqw;
  gap: 1.6cqw;
}

.wm-score-panel,
.wm-round-panel {
  background: #fffdf3;
  border: 7px solid #ffe39a;
  border-radius: 30px;
  box-shadow: 0 8px 0 rgba(168, 111, 0, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15px;
  padding: 14px 22px;
}

.wm-score-star { font-size: clamp(28px, 3.4cqw, 55px); }

.wm-hud-label {
  display: block;
  color: #64300d;
  font-size: clamp(11px, 1.1cqw, 18px);
  font-weight: 900;
  letter-spacing: 1px;
}

.wm-score-panel strong,
.wm-round-panel strong {
  display: block;
  color: #18731b;
  font-size: clamp(20px, 2.1cqw, 34px);
}

.wm-title-area { text-align: center; }

.wm-root h1 {
  margin: 0;
  background: linear-gradient(to bottom, #ffd32b, #ffa500);
  border: 6px solid var(--wm-yellow);
  border-radius: 35px;
  padding: 15px 40px;
  color: white;
  font-size: clamp(35px, 4cqw, 65px);
  text-shadow: 0 5px 0 #e66d00;
  box-shadow: 0 8px 0 #e88b00;
}

.wm-message {
  margin: 25px 0 0;
  color: #116d23;
  font-size: clamp(18px, 1.6cqw, 28px);
  font-weight: 900;
}

.wm-hud-right {
  display: flex;
  align-items: center;
  gap: 1.25cqw;
}

.wm-round-panel { flex: 1; }

.wm-pause-button {
  width: clamp(50px, 5.3cqw, 85px);
  height: clamp(50px, 5.3cqw, 85px);
  border: 6px solid #ffbd00;
  border-radius: 50%;
  background: linear-gradient(#ffe22f, #ffa600);
  color: white;
  font-size: clamp(24px, 2.6cqw, 42px);
  font-weight: 900;
  cursor: pointer;
  box-shadow: 0 7px 0 #d98300;
}

/* Main board */
.wm-board {
  height: 50%;
  display: grid;
  grid-template-columns: 11.9cqw minmax(37.5cqw, 68.75cqw) 11.9cqw;
  justify-content: center;
  align-items: center;
  gap: 1.6cqw;
  padding: 0 1.9cqw;
}

/* Cards */
.wm-cards {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: clamp(18px, 2cqw, 35px);
}

.wm-card {
  height: min(38cqh, 390px);
  background: #fff;
  border: 12px solid var(--wm-yellow);
  border-radius: 30px;
  box-shadow: inset 0 0 0 5px var(--wm-yellow-dark), 0 10px 0 rgba(124, 97, 0, 0.18);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: clamp(75px, 8cqw, 145px);
  transition: transform 0.35s ease, opacity 0.35s ease;
}

.wm-card.wm-hide-item { transform: scale(0.75); opacity: 0; }

.wm-card.wm-missing {
  background: linear-gradient(145deg, #fff237, #ffc900);
  border-color: white;
  color: #ff5a13;
  font-size: clamp(110px, 11cqw, 190px);
  text-shadow: 0 5px 0 white;
  box-shadow: inset 0 0 0 5px white, 0 10px 0 rgba(124, 97, 0, 0.18);
}

.wm-card.wm-hint-glow {
  box-shadow: 0 0 0 12px #fff, 0 0 30px 15px #ffea00;
  transition: box-shadow 0.3s;
}

/* Side buttons */
.wm-side-controls {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 1.6cqw;
  padding-bottom: 0.6cqw;
}

.wm-side-button {
  width: 100%;
  padding: 1.4cqw 0.6cqw;
  border: 5px solid rgba(255, 255, 255, 0.3);
  border-radius: 25px;
  color: white;
  font-size: clamp(13px, 1.4cqw, 22px);
  font-weight: 900;
  cursor: pointer;
  text-shadow: 0 3px 0 rgba(0, 0, 0, 0.2);
  transition: transform 0.15s ease;
}
.wm-side-button:hover { transform: scale(1.05); }

.wm-hint-button { background: #50cc26; box-shadow: 0 8px 0 #27950d; }
.wm-replay-button { background: #20aef3; box-shadow: 0 8px 0 #087fc2; }
.wm-skip-button { background: #a93ce5; box-shadow: 0 8px 0 #7620aa; }
.wm-home-button { background: #f05248; box-shadow: 0 8px 0 #bd2923; }

/* Answer tray */
.wm-answer-tray {
  position: absolute;
  left: 50%;
  bottom: 2.5cqh;
  transform: translateX(-50%);
  width: min(950px, 65cqw);
  min-height: clamp(120px, 13cqw, 210px);
  padding: 0.9cqw 2.2cqw 1.6cqw;
  background: linear-gradient(to bottom, rgba(210, 255, 113, 0.95), rgba(133, 218, 54, 0.95));
  border: 7px solid #5aaa18;
  border-radius: 40px;
  box-shadow: 0 12px 0 rgba(46, 122, 10, 0.25);
  text-align: center;
  z-index: 10;
}

.wm-answer-tray p {
  margin: 0 0 15px;
  color: #176e15;
  font-size: clamp(15px, 1.6cqw, 25px);
  font-weight: 900;
}

.wm-answers {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1.9cqw;
}

.wm-answer-button {
  width: clamp(70px, 9.4cqw, 150px);
  height: clamp(70px, 9.4cqw, 150px);
  border: 7px solid #ffe9ad;
  border-radius: 28px;
  background: #fffdf7;
  font-size: clamp(38px, 5cqw, 80px);
  cursor: pointer;
  box-shadow: 0 7px 0 rgba(126, 97, 24, 0.25);
  transition: transform 0.2s ease;
}
.wm-answer-button:hover { transform: translateY(-5px) scale(1.05); }

.wm-answer-button.wm-correct { background: #8eff68; animation: wm-correct-pop 0.45s ease; }
.wm-answer-button.wm-wrong { background: #ff7770; animation: wm-shake 0.3s; }

/* Start button */
.wm-start-button {
  position: absolute;
  left: 50%;
  bottom: 7cqh;
  transform: translateX(-50%);
  z-index: 20;
  padding: 1.6cqw 4.4cqw;
  border: 6px solid #ffe35a;
  border-radius: 30px;
  background: linear-gradient(#ffd72a, #ff9700);
  color: white;
  font-size: clamp(18px, 1.9cqw, 30px);
  font-weight: 900;
  cursor: pointer;
  box-shadow: 0 9px 0 #d97900;
}

/* Pause overlay */
.wm-pause-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 30;
}
.wm-pause-overlay span {
  font-size: clamp(30px, 3.8cqw, 60px);
  color: white;
  background: #ff9700;
  padding: 25px 55px;
  border-radius: 30px;
  box-shadow: 0 12px 0 #b35e00;
}

.wm-hidden { display: none; }

@keyframes wm-shake {
  25% { transform: translateX(-10px); }
  50% { transform: translateX(10px); }
  75% { transform: translateX(-10px); }
}

@keyframes wm-correct-pop {
  50% { transform: scale(1.18); }
}

@container (max-width: 700px) {
  .wm-hud { grid-template-columns: 19cqw 1fr 24cqw; }
  .wm-board { grid-template-columns: 9cqw 1fr 9cqw; }
}
`;

// games/whats-missing/markup.ts
function buildWhatsMissingDOM(parent) {
  const root = document.createElement("main");
  root.className = "wm-root";
  root.innerHTML = `
    <header class="wm-hud">
      <div class="wm-score-panel">
        <span class="wm-score-star">\u2B50</span>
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
        <button class="wm-pause-button" id="wm-pauseButton">\u2161</button>
      </div>
    </header>

    <section class="wm-board">
      <aside class="wm-side-controls">
        <button class="wm-side-button wm-hint-button" id="wm-hintButton">\u{1F4A1} HINT</button>
        <button class="wm-side-button wm-replay-button" id="wm-replayButton">\u21BB REPLAY</button>
      </aside>

      <div id="wm-cards" class="wm-cards"></div>

      <aside class="wm-side-controls">
        <button class="wm-side-button wm-skip-button" id="wm-skipButton">SKIP \xBB</button>
        <button class="wm-side-button wm-home-button" id="wm-homeButton">\u{1F3E0} HOME</button>
      </aside>
    </section>

    <section class="wm-answer-tray" id="wm-answerTray">
      <p>Tap the fruit that's missing!</p>
      <div id="wm-answers" class="wm-answers"></div>
    </section>

    <button id="wm-startButton" class="wm-start-button">START GAME</button>

    <div id="wm-pauseOverlay" class="wm-pause-overlay wm-hidden">
      <span>\u23F8 PAUSED</span>
    </div>
  `;
  parent.appendChild(root);
  const $ = (id) => root.querySelector(`#${id}`);
  return {
    root,
    cards: $("wm-cards"),
    answers: $("wm-answers"),
    message: $("wm-message"),
    startButton: $("wm-startButton"),
    score: $("wm-score"),
    round: $("wm-round"),
    pauseButton: $("wm-pauseButton"),
    hintButton: $("wm-hintButton"),
    replayButton: $("wm-replayButton"),
    skipButton: $("wm-skipButton"),
    homeButton: $("wm-homeButton"),
    pauseOverlay: $("wm-pauseOverlay"),
    answerTray: $("wm-answerTray")
  };
}

// engine/utils/Random.ts
var Random = class _Random {
  static float(min, max) {
    return min + Math.random() * (max - min);
  }
  static int(min, max) {
    return Math.floor(_Random.float(min, max + 1));
  }
  static pick(arr) {
    return arr[_Random.int(0, arr.length - 1)];
  }
  static shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  static chance(probability) {
    return Math.random() < probability;
  }
};

// games/whats-missing/data/fruits.ts
var fruits = [
  { name: "Mango", icon: "\u{1F96D}" },
  { name: "Lemon", icon: "\u{1F34B}" },
  { name: "Orange", icon: "\u{1F34A}" },
  { name: "Banana", icon: "\u{1F34C}" },
  { name: "Apple", icon: "\u{1F34E}" },
  { name: "Pear", icon: "\u{1F350}" },
  { name: "Watermelon", icon: "\u{1F349}" },
  { name: "Grapes", icon: "\u{1F347}" },
  { name: "Strawberry", icon: "\u{1F353}" },
  { name: "Pineapple", icon: "\u{1F34D}" },
  { name: "Peach", icon: "\u{1F351}" },
  { name: "Cherry", icon: "\u{1F352}" },
  { name: "Kiwi", icon: "\u{1F95D}" },
  { name: "Blueberry", icon: "\u{1FAD0}" },
  { name: "Coconut", icon: "\u{1F965}" }
];

// games/whats-missing/config.ts
var GAME_CONFIG = {
  rounds: 10,
  cardsPerRound: 4,
  answerChoices: 4,
  memorizeTime: 2.5,
  // seconds cards are shown before hiding
  hideTransition: 0.5,
  // seconds for the hide animation before reveal
  revealDelay: 1.8,
  // seconds the "Correct!" state holds before advancing
  wrongShake: 0.6,
  // seconds a wrong answer stays red
  skipDelay: 0.8,
  // seconds between "Round skipped!" and the next round
  hintGlow: 1,
  // seconds the hint glow stays on
  correctScore: 100,
  hintPenalty: 25
};

// games/whats-missing/controller.ts
var WhatsMissingController = class {
  constructor(refs) {
    this.refs = refs;
    this.score = 0;
    this.round = 1;
    this.acceptingAnswers = false;
    this.isPaused = false;
    this.gameActive = false;
    this.hintUsedThisRound = false;
    this.currentItems = [];
    this.missingItem = null;
    this.timers = /* @__PURE__ */ new Set();
    this.bindEvents();
    this.updateUI();
    refs.answerTray.style.visibility = "visible";
    refs.startButton.style.display = "block";
  }
  /** Clears all pending timers and listeners. Called from main.ts's stop(). */
  destroy() {
    this.timers.forEach(clearTimeout);
    this.timers.clear();
  }
  after(ms, fn) {
    const id = setTimeout(() => {
      this.timers.delete(id);
      fn();
    }, ms);
    this.timers.add(id);
    return id;
  }
  bindEvents() {
    const r = this.refs;
    r.startButton.addEventListener("click", () => {
      if (this.gameActive) return;
      this.startNewGame();
    });
    r.pauseButton.addEventListener("click", () => this.togglePause());
    r.hintButton.addEventListener("click", () => this.useHint());
    r.replayButton.addEventListener("click", () => this.replayRound());
    r.skipButton.addEventListener("click", () => this.skipRound());
    r.homeButton.addEventListener("click", () => this.goHome());
    r.pauseOverlay.addEventListener("click", () => {
      if (this.isPaused) this.togglePause();
    });
  }
  updateUI() {
    this.refs.score.textContent = String(this.score);
    this.refs.round.textContent = `${this.round} / ${GAME_CONFIG.rounds}`;
  }
  // ---------- GAME FLOW ----------
  startNewGame() {
    this.score = 0;
    this.round = 1;
    this.gameActive = true;
    this.isPaused = false;
    this.refs.pauseOverlay.classList.add("wm-hidden");
    this.updateUI();
    this.refs.message.textContent = "Remember the fruits. Then find the one that's missing!";
    this.refs.startButton.style.display = "none";
    this.refs.answerTray.style.visibility = "visible";
    this.startRound();
  }
  startRound() {
    if (!this.gameActive) return;
    this.acceptingAnswers = false;
    this.hintUsedThisRound = false;
    this.refs.answers.innerHTML = "";
    this.currentItems = Random.shuffle(fruits).slice(0, GAME_CONFIG.cardsPerRound);
    this.renderCards();
    this.refs.message.textContent = "Remember the pictures!";
    this.after(GAME_CONFIG.memorizeTime * 1e3, () => {
      if (!this.gameActive || this.isPaused) return;
      this.hideCards();
    });
  }
  renderCards() {
    this.refs.cards.innerHTML = "";
    this.currentItems.forEach((item) => {
      const card = document.createElement("div");
      card.className = "wm-card";
      card.textContent = item.icon;
      this.refs.cards.appendChild(card);
    });
  }
  hideCards() {
    const cards = this.refs.cards.querySelectorAll(".wm-card");
    cards.forEach((card) => card.classList.add("wm-hide-item"));
    this.after(GAME_CONFIG.hideTransition * 1e3, () => {
      if (!this.gameActive || this.isPaused) return;
      this.chooseMissingItem();
    });
  }
  chooseMissingItem() {
    const missingIndex = Random.int(0, this.currentItems.length - 1);
    this.missingItem = this.currentItems[missingIndex];
    this.refs.cards.innerHTML = "";
    this.currentItems.forEach((item, index) => {
      const card = document.createElement("div");
      card.className = "wm-card";
      if (index === missingIndex) {
        card.classList.add("wm-missing");
        card.textContent = "?";
      } else {
        card.textContent = item.icon;
      }
      this.refs.cards.appendChild(card);
    });
    this.refs.message.textContent = "What's missing?";
    this.showAnswers();
  }
  showAnswers() {
    if (!this.missingItem) return;
    this.refs.answers.innerHTML = "";
    const wrongAnswers = Random.shuffle(
      fruits.filter((item) => item.name !== this.missingItem.name)
    ).slice(0, GAME_CONFIG.answerChoices - 1);
    const answerChoices = Random.shuffle([this.missingItem, ...wrongAnswers]);
    answerChoices.forEach((item) => {
      const button = document.createElement("button");
      button.className = "wm-answer-button";
      button.textContent = item.icon;
      button.addEventListener("click", () => this.checkAnswer(item, button));
      this.refs.answers.appendChild(button);
    });
    this.acceptingAnswers = true;
  }
  checkAnswer(item, button) {
    if (!this.acceptingAnswers || !this.gameActive || this.isPaused || !this.missingItem) return;
    this.acceptingAnswers = false;
    if (item.name === this.missingItem.name) {
      button.classList.add("wm-correct");
      this.refs.message.textContent = `Correct! It was ${this.missingItem.name}! \u{1F389}`;
      this.score += GAME_CONFIG.correctScore;
      this.updateUI();
      this.revealMissingItem();
      this.after(GAME_CONFIG.revealDelay * 1e3, () => {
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
      button.classList.add("wm-wrong");
      this.refs.message.textContent = "Try again!";
      this.after(GAME_CONFIG.wrongShake * 1e3, () => {
        button.classList.remove("wm-wrong");
        this.acceptingAnswers = true;
      });
    }
  }
  revealMissingItem() {
    const missingCard = this.refs.cards.querySelector(".wm-missing");
    if (!missingCard || !this.missingItem) return;
    missingCard.classList.remove("wm-missing");
    missingCard.textContent = this.missingItem.icon;
  }
  endGame(won) {
    this.gameActive = false;
    this.acceptingAnswers = false;
    this.refs.answers.innerHTML = "";
    this.refs.message.textContent = won ? "\u{1F389} You completed all rounds! Great memory!" : "Game over. Press START to play again.";
    this.refs.startButton.style.display = "block";
    this.refs.startButton.textContent = "PLAY AGAIN";
    this.refs.answerTray.style.visibility = "hidden";
  }
  // ---------- SIDE BUTTONS ----------
  togglePause() {
    if (!this.gameActive) return;
    this.isPaused = !this.isPaused;
    this.refs.pauseOverlay.classList.toggle("wm-hidden", !this.isPaused);
  }
  useHint() {
    if (!this.gameActive || this.isPaused || !this.acceptingAnswers || this.hintUsedThisRound) return;
    this.hintUsedThisRound = true;
    const missingCard = this.refs.cards.querySelector(".wm-missing");
    if (!missingCard) return;
    missingCard.classList.add("wm-hint-glow");
    this.after(GAME_CONFIG.hintGlow * 1e3, () => {
      missingCard.classList.remove("wm-hint-glow");
    });
    this.score = Math.max(0, this.score - GAME_CONFIG.hintPenalty);
    this.updateUI();
    this.refs.message.textContent = `Hint used! (-${GAME_CONFIG.hintPenalty} points)`;
  }
  replayRound() {
    if (!this.gameActive || this.isPaused) return;
    this.acceptingAnswers = false;
    this.refs.answers.innerHTML = "";
    this.hintUsedThisRound = false;
    this.startRound();
  }
  skipRound() {
    if (!this.gameActive || this.isPaused || !this.acceptingAnswers) return;
    this.acceptingAnswers = false;
    this.refs.answers.innerHTML = "";
    this.refs.message.textContent = "Round skipped!";
    if (this.round >= GAME_CONFIG.rounds) {
      this.endGame(true);
    } else {
      this.round++;
      this.updateUI();
      this.after(GAME_CONFIG.skipDelay * 1e3, () => {
        if (this.gameActive) this.startRound();
      });
    }
  }
  goHome() {
    this.gameActive = false;
    this.isPaused = false;
    this.refs.pauseOverlay.classList.add("wm-hidden");
    this.acceptingAnswers = false;
    this.refs.answers.innerHTML = "";
    this.refs.cards.innerHTML = "";
    this.score = 0;
    this.round = 1;
    this.updateUI();
    this.refs.message.textContent = "Remember the fruits. Then find the one that's missing!";
    this.refs.startButton.style.display = "block";
    this.refs.startButton.textContent = "START GAME";
    this.refs.answerTray.style.visibility = "visible";
  }
};

// games/whats-missing/main.ts
async function startGame(parent) {
  const styleEl = document.createElement("style");
  styleEl.textContent = WHATS_MISSING_CSS;
  document.head.appendChild(styleEl);
  const refs = buildWhatsMissingDOM(parent);
  const controller = new WhatsMissingController(refs);
  return {
    stop() {
      controller.destroy();
      refs.root.remove();
      styleEl.remove();
    }
  };
}
export {
  startGame
};
