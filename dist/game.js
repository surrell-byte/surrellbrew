// games/memory-match/style.ts
var MEMORY_MATCH_CSS = `
.mm-root {
  --bg: #0f172a;
  --surface: rgba(255,255,255,.08);
  --border: rgba(255,255,255,.15);

  --primary: #3b82f6;
  --success: #10b981;
  --warning: #f59e0b;

  --radius-lg: 30px;
  --radius-md: 20px;
  --radius-sm: 14px;

  --shadow-lg: 0 20px 60px rgba(0,0,0,.35);
  --transition: 250ms ease;

  position: relative;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  overflow: hidden;

  background: var(--bg);
  color: #fff;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}
.mm-root * { box-sizing: border-box; }

/* Sidebar + stage */
.mm-layout {
  display: grid;
  grid-template-columns: 30cqw 1fr;
  gap: 2.4cqw;
  width: 100%;
  height: 100%;
  padding: 2.6cqw 3cqw;
}

.mm-sidebar {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 2.4cqh 1.8cqw;
  display: flex;
  flex-direction: column;
  gap: 1.8cqh;
  min-width: 0;
}

.mm-title-group h1 {
  margin: 0;
  font-size: clamp(15px, 2.4cqw, 24px);
  font-weight: 700;
}

.mm-title-group p {
  margin: 0.4cqh 0 0;
  font-size: clamp(10px, 1.2cqw, 13px);
  color: rgba(255,255,255,.55);
}

.mm-stat {
  padding: 1.2cqh 1.2cqw;
  background: var(--card, rgba(0,0,0,.2));
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.6cqw;
}

.mm-stat-label {
  display: flex;
  align-items: center;
  gap: 0.5cqw;
  font-size: clamp(11px, 1.2cqw, 14px);
  color: rgba(255,255,255,.65);
  white-space: nowrap;
}

.mm-stat .mm-stat-icon { font-size: clamp(13px, 1.4cqw, 16px); }

.mm-stat strong {
  font-size: clamp(13px, 1.5cqw, 17px);
  font-weight: 700;
}

.mm-sidebar-actions {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 1cqh;
}

/* Stage */
.mm-stage {
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  min-width: 0;
}

.mm-board {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.8cqw;
  width: 100%;
  height: 100%;
  align-content: center;
}

/* Cards */
.mm-card {
  aspect-ratio: 1 / 1;
  perspective: 800px;
  cursor: pointer;
}

.mm-card.mm-matched { cursor: default; }

.mm-card-inner {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transition: transform var(--transition);
}

.mm-card.mm-flipped .mm-card-inner,
.mm-card.mm-matched .mm-card-inner {
  transform: rotateY(180deg);
}

.mm-card.mm-matched .mm-card-inner {
  transform: rotateY(180deg) scale(1.06);
  opacity: 0.65;
}

.mm-card-face {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  backface-visibility: hidden;
  transition: border-color var(--transition), box-shadow var(--transition), transform var(--transition);
}

.mm-card-front {
  background: var(--surface);
  font-size: clamp(16px, 2.6cqw, 30px);
  color: rgba(255,255,255,.35);
}

.mm-card-back {
  background: rgba(59,130,246,.12);
  transform: rotateY(180deg);
  font-size: clamp(28px, 5cqw, 52px);
}

.mm-card.mm-matched .mm-card-back {
  background: rgba(16,185,129,.16);
  border-color: var(--success);
}

.mm-card:not(.mm-flipped):not(.mm-matched):hover .mm-card-face.mm-card-front {
  border-color: var(--primary);
  transform: translateY(-3%);
}

/* Buttons */
.mm-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5cqw;
  height: 6cqh;
  min-height: 36px;
  padding: 0 1.2cqw;
  background: var(--primary);
  border: 1px solid var(--primary);
  border-radius: var(--radius-sm);
  color: #fff;
  font-size: clamp(12px, 1.3cqw, 15px);
  font-weight: 700;
  cursor: pointer;
  transition: transform var(--transition), opacity var(--transition);
}

.mm-btn:hover { transform: translateY(-2px); }
.mm-btn:active { transform: translateY(0); }
.mm-btn:disabled { opacity: 0.45; cursor: default; transform: none; }

#mm-hintButton {
  background: var(--surface);
  border-color: var(--border);
}

/* Victory overlay */
.mm-victory-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2cqh;
  background: rgba(15,23,42,.85);
  backdrop-filter: blur(4px);
  border-radius: var(--radius-lg);
  z-index: 10;
  text-align: center;
  padding: 4cqw;
}

.mm-victory-overlay h2 {
  margin: 0;
  font-size: clamp(20px, 3.2cqw, 32px);
  color: var(--warning);
}

.mm-victory-overlay p {
  margin: 0;
  font-size: clamp(13px, 1.6cqw, 17px);
  color: rgba(255,255,255,.7);
}

.mm-victory-overlay .mm-btn {
  background: var(--primary);
  border-color: var(--primary);
  padding: 1.2cqh 2.4cqw;
  height: auto;
  font-size: clamp(14px, 1.6cqw, 17px);
}

.mm-hidden { display: none; }

/* Below this container width the sidebar drops above the board instead
   of squeezing beside it. */
@container (max-width: 640px) {
  .mm-layout {
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr;
    gap: 1.6cqh;
    padding: 3.4cqw;
  }
  .mm-sidebar {
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    padding: 1.6cqh 3cqw;
  }
  .mm-title-group { flex: 1 1 100%; }
  .mm-stat { flex: 1; min-width: 0; }
  .mm-sidebar-actions { flex-direction: row; margin-top: 0; }
  .mm-board { gap: 2.6cqw; }
}
`;

// games/memory-match/markup.ts
function buildMemoryMatchDOM(parent) {
  const root = document.createElement("div");
  root.className = "mm-root";
  root.innerHTML = `
    <div class="mm-layout">
      <aside class="mm-sidebar">
        <div class="mm-title-group">
          <h1>\u{1F9E0} Memory Match</h1>
          <p>Find every matching pair.</p>
        </div>

        <div class="mm-stat mm-stat-score">
          <span class="mm-stat-label"><span class="mm-stat-icon">\u2B50</span> Score</span>
          <strong id="mm-score">0</strong>
        </div>
        <div class="mm-stat mm-stat-progress">
          <span class="mm-stat-label"><span class="mm-stat-icon">\u{1F3AF}</span> Matches</span>
          <strong id="mm-progress">0/6</strong>
        </div>
        <div class="mm-stat mm-stat-timer">
          <span class="mm-stat-label"><span class="mm-stat-icon">\u23F1</span> Time</span>
          <strong id="mm-timer">00:00</strong>
        </div>

        <div class="mm-sidebar-actions">
          <button class="mm-btn" id="mm-restartButton">\u{1F504} Restart</button>
          <button class="mm-btn" id="mm-hintButton">\u{1F4A1} Hint</button>
        </div>
      </aside>

      <main class="mm-stage">
        <div id="mm-board" class="mm-board"></div>
      </main>
    </div>

    <div id="mm-victoryOverlay" class="mm-victory-overlay mm-hidden">
      <h2>\u{1F3C6} You matched them all!</h2>
      <p id="mm-victoryStats"></p>
      <button class="mm-btn" id="mm-victoryPlayAgain">Play Again</button>
    </div>
  `;
  parent.appendChild(root);
  const $ = (id) => root.querySelector(`#${id}`);
  return {
    root,
    board: $("mm-board"),
    score: $("mm-score"),
    progress: $("mm-progress"),
    timer: $("mm-timer"),
    restartButton: $("mm-restartButton"),
    hintButton: $("mm-hintButton"),
    victoryOverlay: $("mm-victoryOverlay"),
    victoryPlayAgainButton: $("mm-victoryPlayAgain")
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

// games/memory-match/config.ts
var GAME_CONFIG = {
  cols: 4,
  rows: 3,
  mismatchDelay: 700,
  // ms a non-matching pair stays face-up before hiding
  matchDelay: 300,
  // ms a matching pair stays "revealed" before locking in
  hintDuration: 1e3,
  // ms all unmatched cards are shown during a hint
  hintCooldown: 4e3,
  // ms before hint can be used again
  baseScore: 0,
  scorePerMatch: 20,
  scorePerMove: -2,
  // applied on every pair check (match or not)
  minScore: 0
};

// games/memory-match/data/cards.ts
var cardFaces = [
  { id: "frog", icon: "\u{1F438}" },
  { id: "fox", icon: "\u{1F98A}" },
  { id: "dragon", icon: "\u{1F409}" },
  { id: "lion", icon: "\u{1F981}" },
  { id: "penguin", icon: "\u{1F427}" },
  { id: "monkey", icon: "\u{1F435}" }
];

// games/memory-match/controller.ts
var MemoryMatchController = class {
  constructor(refs) {
    this.refs = refs;
    this.cards = [];
    this.flipped = [];
    this.lockInput = false;
    this.moves = 0;
    this.matches = 0;
    this.score = GAME_CONFIG.baseScore;
    this.seconds = 0;
    this.timerId = null;
    this.hintOnCooldown = false;
    this.timers = /* @__PURE__ */ new Set();
    this.bindEvents();
    this.startNewGame();
  }
  destroy() {
    this.stopTimer();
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
    this.refs.restartButton.addEventListener("click", () => this.startNewGame());
    this.refs.hintButton.addEventListener("click", () => this.useHint());
    this.refs.victoryPlayAgainButton.addEventListener("click", () => this.startNewGame());
  }
  // ---------- GAME FLOW ----------
  startNewGame() {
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
    this.refs.victoryOverlay.classList.add("mm-hidden");
    this.refs.hintButton.disabled = false;
    this.buildBoard();
    this.updateStats();
    this.startTimer();
  }
  buildBoard() {
    const deck = Random.shuffle([...cardFaces, ...cardFaces]);
    this.refs.board.innerHTML = "";
    this.cards = deck.map((face) => this.createCard(face));
  }
  createCard(face) {
    const el = document.createElement("div");
    el.className = "mm-card";
    el.innerHTML = `
      <div class="mm-card-inner">
        <div class="mm-card-face mm-card-front">?</div>
        <div class="mm-card-face mm-card-back">${face.icon}</div>
      </div>
    `;
    const state = { el, face, flipped: false, matched: false };
    el.addEventListener("click", () => this.handleCardClick(state));
    this.refs.board.appendChild(el);
    return state;
  }
  handleCardClick(card) {
    if (this.lockInput || card.flipped || card.matched) return;
    this.flipCard(card);
  }
  flipCard(card) {
    card.flipped = true;
    card.el.classList.add("mm-flipped");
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
          a.el.classList.add("mm-matched");
          b.el.classList.add("mm-matched");
          this.matches++;
        } else {
          a.flipped = false;
          b.flipped = false;
          a.el.classList.remove("mm-flipped");
          b.el.classList.remove("mm-flipped");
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
  useHint() {
    if (this.hintOnCooldown || this.lockInput) return;
    this.hintOnCooldown = true;
    this.refs.hintButton.disabled = true;
    const unmatched = this.cards.filter((c) => !c.matched && !c.flipped);
    unmatched.forEach((c) => c.el.classList.add("mm-flipped"));
    this.after(GAME_CONFIG.hintDuration, () => {
      unmatched.forEach((c) => {
        if (!c.matched) c.el.classList.remove("mm-flipped");
      });
    });
    this.after(GAME_CONFIG.hintCooldown, () => {
      this.hintOnCooldown = false;
      this.refs.hintButton.disabled = false;
    });
  }
  endGame() {
    this.stopTimer();
    this.refs.hintButton.disabled = true;
    const stats = document.getElementById("mm-victoryStats");
    const timeLabel = this.formatTime(this.seconds);
    const el = this.refs.victoryOverlay.querySelector("#mm-victoryStats");
    if (el) el.textContent = `${this.moves} moves \xB7 ${timeLabel} \xB7 score ${this.score}`;
    this.refs.victoryOverlay.classList.remove("mm-hidden");
  }
  // ---------- STATS / TIMER ----------
  startTimer() {
    this.timerId = setInterval(() => {
      this.seconds++;
      this.refs.timer.textContent = this.formatTime(this.seconds);
    }, 1e3);
  }
  stopTimer() {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }
  formatTime(totalSeconds) {
    const m = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
    const s = (totalSeconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  }
  updateStats() {
    this.refs.score.textContent = String(this.score);
    this.refs.progress.textContent = `${this.matches}/${cardFaces.length}`;
    this.refs.timer.textContent = this.formatTime(this.seconds);
  }
};

// games/memory-match/main.ts
async function startGame(parent) {
  const styleEl = document.createElement("style");
  styleEl.textContent = MEMORY_MATCH_CSS;
  document.head.appendChild(styleEl);
  const refs = buildMemoryMatchDOM(parent);
  const controller = new MemoryMatchController(refs);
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
