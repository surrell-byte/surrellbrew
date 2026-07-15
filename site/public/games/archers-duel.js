// games/archers-duel/style.ts
var ARCHER_DUEL_CSS = `
.ad-root {
  --ad-gold: #c8a84b;
  --ad-gold-light: #f0d080;
  --ad-gold-dark: #7a5c18;
  --ad-parchment: #f5ead0;
  --ad-parchment-dark: #e0c98a;
  --ad-forest: #1a3020;
  --ad-forest-mid: #2c4a35;
  --ad-forest-light: #3d6644;
  --ad-red-player: #c0392b;
  --ad-red-light: #e74c3c;
  --ad-blue-player: #1a5276;
  --ad-blue-light: #2980b9;
  --ad-ink: #1a1208;
  --ad-shadow: rgba(0,0,0,0.45);

  position: relative;
  width: 100%;
  height: 100%;
  overflow: auto;
  background: var(--ad-forest);
  font-family: 'Crimson Pro', Georgia, serif;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 0 0 40px;
  background-image:
    radial-gradient(ellipse at 20% 0%, #2d5a3a 0%, transparent 55%),
    radial-gradient(ellipse at 80% 100%, #0e1f15 0%, transparent 50%);
}
.ad-root, .ad-root * { box-sizing: border-box; margin: 0; padding: 0; }

/* ---- HEADER ---- */
.ad-header {
  width: 100%;
  text-align: center;
  padding: 22px 20px 14px;
  border-bottom: 1px solid var(--ad-gold-dark);
  background: linear-gradient(180deg, #0e1e16 0%, transparent 100%);
  position: relative;
}
.ad-header::after {
  content: '';
  display: block;
  width: 180px;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--ad-gold), transparent);
  margin: 10px auto 0;
}

.ad-h1 {
  font-family: 'Cinzel', serif;
  font-size: 2.2rem;
  font-weight: 900;
  letter-spacing: 0.15em;
  color: var(--ad-gold-light);
  text-shadow: 0 2px 12px rgba(200,168,75,0.4);
}
.ad-h1 span { color: var(--ad-gold); font-size: 0.55em; display: block; letter-spacing: 0.4em; font-weight: 400; margin-top: 2px; }

/* ---- SETUP SCREEN ---- */
.ad-setup-screen {
  width: 100%;
  max-width: 700px;
  padding: 28px 20px;
}

.ad-setup-title {
  font-family: 'Cinzel', serif;
  font-size: 1.1rem;
  color: var(--ad-gold-light);
  text-align: center;
  letter-spacing: 0.12em;
  margin-bottom: 6px;
}
.ad-setup-sub {
  color: var(--ad-parchment-dark);
  font-size: 1rem;
  font-style: italic;
  text-align: center;
  margin-bottom: 20px;
}

.ad-sprite-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 22px;
}

.ad-sprite-card {
  background: linear-gradient(160deg, #2a4030, #1a2e22);
  border: 1px solid var(--ad-gold-dark);
  border-radius: 10px;
  padding: 14px 8px 10px;
  text-align: center;
  cursor: pointer;
  transition: border-color 0.2s, transform 0.15s, box-shadow 0.2s;
}
.ad-sprite-card:hover { border-color: var(--ad-gold); transform: translateY(-3px); box-shadow: 0 8px 24px rgba(0,0,0,0.4); }
.ad-sprite-card.ad-selected { border: 2px solid var(--ad-gold-light); box-shadow: 0 0 18px rgba(200,168,75,0.35); }
.ad-sprite-card.ad-taken { opacity: 0.35; pointer-events: none; }
.ad-sprite-card svg { display: block; margin: 0 auto 8px; }
.ad-sprite-card-label {
  font-family: 'Cinzel', serif;
  font-size: 0.75rem;
  letter-spacing: 0.1em;
  color: var(--ad-gold);
}

.ad-confirm-btn {
  display: block;
  width: 100%;
  background: linear-gradient(135deg, var(--ad-gold-dark), var(--ad-gold));
  border: none;
  border-radius: 8px;
  padding: 13px;
  font-family: 'Cinzel', serif;
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: var(--ad-ink);
  cursor: pointer;
  transition: opacity 0.2s, transform 0.15s;
}
.ad-confirm-btn:disabled { opacity: 0.35; cursor: not-allowed; }
.ad-confirm-btn:not(:disabled):hover { transform: translateY(-2px); }
.ad-confirm-btn:not(:disabled):active { transform: scale(0.98); }

/* ---- GAME SCREEN ---- */
.ad-game-screen { display: none; width: 100%; max-width: 820px; padding: 16px 14px; }

/* SCOREBOARD */
.ad-scoreboard {
  display: flex;
  align-items: stretch;
  gap: 0;
  margin-bottom: 16px;
  border: 1px solid var(--ad-gold-dark);
  border-radius: 10px;
  overflow: hidden;
}
.ad-score-panel {
  flex: 1;
  padding: 12px 16px;
  position: relative;
}
.ad-score-panel.ad-student { background: linear-gradient(135deg, #2a1515, #1a2a20); border-right: 1px solid var(--ad-gold-dark); }
.ad-score-panel.ad-teacher { background: linear-gradient(135deg, #15152a, #1a2030); }
.ad-score-panel .ad-role {
  font-family: 'Cinzel', serif;
  font-size: 0.65rem;
  letter-spacing: 0.25em;
  color: var(--ad-gold-dark);
  text-transform: uppercase;
}
.ad-score-panel .ad-player-name {
  font-family: 'Cinzel', serif;
  font-size: 1rem;
  color: var(--ad-gold-light);
  margin: 2px 0 6px;
}
.ad-score-panel .ad-pts-value {
  font-family: 'Cinzel', serif;
  font-size: 2rem;
  font-weight: 900;
  color: #fff;
  line-height: 1;
}
.ad-score-panel .ad-pts-label { font-size: 0.75rem; color: var(--ad-parchment-dark); font-style: italic; }
.ad-progress-track { height: 5px; background: rgba(255,255,255,0.08); border-radius: 3px; margin-top: 8px; overflow: hidden; }
.ad-progress-fill-s { height: 5px; border-radius: 3px; background: linear-gradient(90deg, #c0392b, #e74c3c); transition: width 0.5s ease; }
.ad-progress-fill-t { height: 5px; border-radius: 3px; background: linear-gradient(90deg, #1a5276, #2980b9); transition: width 0.5s ease; }
.ad-score-panel.ad-active-turn::after {
  content: '\u25B6 YOUR TURN';
  font-family: 'Cinzel', serif;
  font-size: 0.6rem;
  letter-spacing: 0.12em;
  color: var(--ad-gold);
  position: absolute;
  top: 10px; right: 12px;
}
.ad-score-divider {
  width: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(180deg, #1a2820, #1a2020);
  font-family: 'Cinzel', serif;
  font-size: 1.3rem;
  color: var(--ad-gold-dark);
  border-left: 1px solid var(--ad-gold-dark);
  border-right: 1px solid var(--ad-gold-dark);
}

/* ARENA */
.ad-arena-wrap {
  position: relative;
  width: 100%;
  height: 200px;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid var(--ad-gold-dark);
  margin-bottom: 14px;
  background: #d4e8c0;
}

#ad-arenaSvg {
  position: absolute;
  top: 0; left: 0;
  width: 100%;
  height: 100%;
}

/* ---- TURN BANNER ---- */
.ad-turn-banner {
  background: linear-gradient(135deg, rgba(26,48,32,0.95), rgba(26,48,32,0.8));
  border: 1px solid var(--ad-gold-dark);
  border-radius: 8px;
  padding: 9px 14px;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px;
}
.ad-turn-name {
  font-family: 'Cinzel', serif;
  font-size: 0.95rem;
  color: var(--ad-gold-light);
  letter-spacing: 0.08em;
}
.ad-turn-instruction {
  font-size: 0.9rem;
  color: var(--ad-parchment-dark);
  font-style: italic;
}

/* ---- TILES ---- */
.ad-tiles-section { margin-bottom: 14px; }
.ad-tiles-label {
  font-family: 'Cinzel', serif;
  font-size: 0.7rem;
  letter-spacing: 0.2em;
  color: var(--ad-gold-dark);
  margin-bottom: 8px;
  text-align: center;
}
.ad-tiles-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.ad-tile {
  position: relative;
  height: 90px;
  border-radius: 10px;
  cursor: pointer;
  overflow: hidden;
  border: 2px solid transparent;
  transition: transform 0.18s, box-shadow 0.18s;
}
.ad-tile:hover:not(.ad-disabled) { transform: translateY(-4px) scale(1.03); box-shadow: 0 12px 28px rgba(0,0,0,0.5); }
.ad-tile.ad-disabled { cursor: not-allowed; pointer-events: none; }

.ad-tile-face, .ad-tile-back {
  position: absolute;
  inset: 0;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  backface-visibility: hidden;
  transition: opacity 0.05s;
}

.ad-tile-1 .ad-tile-face { background: linear-gradient(145deg, #8b1a1a, #c0392b); border: 1px solid #e74c3c55; }
.ad-tile-2 .ad-tile-face { background: linear-gradient(145deg, #1a5276, #2471a3); border: 1px solid #2980b955; }
.ad-tile-3 .ad-tile-face { background: linear-gradient(145deg, #1a5c1a, #27ae60); border: 1px solid #2ecc7155; }

.ad-tile-num {
  font-family: 'Cinzel', serif;
  font-size: 2.4rem;
  font-weight: 900;
  color: rgba(255,255,255,0.25);
  line-height: 1;
}
.ad-tile-q {
  font-size: 0.7rem;
  letter-spacing: 0.2em;
  color: rgba(255,255,255,0.3);
  font-family: 'Cinzel', serif;
  margin-top: 2px;
}

.ad-tile-back {
  opacity: 0;
  pointer-events: none;
  background: linear-gradient(145deg, #2a3a20, #1e2c18);
  border: 1px solid var(--ad-gold-dark);
  padding: 8px;
}
.ad-tile-back .ad-rev-icon { font-size: 1.6rem; margin-bottom: 4px; }
.ad-tile-back .ad-rev-label { font-family: 'Cinzel', serif; font-size: 0.65rem; letter-spacing: 0.1em; color: var(--ad-gold); text-align: center; }
.ad-tile-back .ad-rev-pts {
  font-family: 'Cinzel', serif;
  font-size: 1.15rem;
  font-weight: 700;
  margin-top: 3px;
}
.ad-rev-pts.ad-pos { color: #6fcf6f; }
.ad-rev-pts.ad-neg { color: #e07070; }
.ad-rev-pts.ad-zero { color: #aaa; }

.ad-tile.ad-revealed .ad-tile-face { opacity: 0; }
.ad-tile.ad-revealed .ad-tile-back { opacity: 1; }
.ad-tile.ad-chosen { border-color: var(--ad-gold); box-shadow: 0 0 16px rgba(200,168,75,0.4); }

/* ---- RESULT BOX ---- */
#ad-resultBox {
  background: linear-gradient(135deg, rgba(20,34,24,0.97), rgba(15,24,20,0.9));
  border: 1px solid var(--ad-gold-dark);
  border-radius: 10px;
  padding: 14px 18px;
  min-height: 56px;
  font-size: 1rem;
  color: var(--ad-parchment);
  font-style: italic;
  text-align: center;
  line-height: 1.5;
  transition: border-color 0.3s;
}
#ad-resultBox.ad-hit { border-color: #6fcf6f; }
#ad-resultBox.ad-miss { border-color: #e07070; }

/* ---- WIN SCREEN ---- */
.ad-win-screen {
  display: none;
  width: 100%;
  max-width: 520px;
  padding: 40px 24px;
  text-align: center;
}
.ad-win-crown { font-size: 3rem; margin-bottom: 8px; }
.ad-win-title {
  font-family: 'Cinzel', serif;
  font-size: 2rem;
  font-weight: 900;
  color: var(--ad-gold-light);
  letter-spacing: 0.1em;
  margin-bottom: 4px;
}
.ad-win-sub { color: var(--ad-parchment-dark); font-size: 1.1rem; font-style: italic; margin-bottom: 28px; }
.ad-final-scores {
  display: flex;
  gap: 16px;
  justify-content: center;
  margin-bottom: 28px;
}
.ad-final-card {
  background: linear-gradient(160deg, #2a3a20, #1a2a18);
  border: 1px solid var(--ad-gold-dark);
  border-radius: 10px;
  padding: 18px 28px;
  min-width: 130px;
}
.ad-final-card .ad-fc-role { font-family: 'Cinzel', serif; font-size: 0.65rem; letter-spacing: 0.2em; color: var(--ad-gold-dark); }
.ad-final-card .ad-fc-name { font-family: 'Cinzel', serif; font-size: 0.95rem; color: var(--ad-gold); margin: 3px 0 8px; }
.ad-final-card .ad-fc-pts { font-family: 'Cinzel', serif; font-size: 2.2rem; font-weight: 900; color: #fff; }

.ad-play-again-btn {
  background: linear-gradient(135deg, var(--ad-gold-dark), var(--ad-gold));
  border: none; border-radius: 8px;
  padding: 13px 40px;
  font-family: 'Cinzel', serif;
  font-size: 1rem; font-weight: 700;
  letter-spacing: 0.12em; color: var(--ad-ink);
  cursor: pointer; transition: transform 0.15s;
}
.ad-play-again-btn:hover { transform: translateY(-2px); }

@keyframes ad-targetShake {
  0%,100% { transform: translateX(0); }
  20%  { transform: translateX(-5px) rotate(-2deg); }
  40%  { transform: translateX(5px) rotate(2deg); }
  60%  { transform: translateX(-3px); }
  80%  { transform: translateX(3px); }
}
`;

// games/archers-duel/markup.ts
function buildArcherDuelDOM(parent) {
  const root = document.createElement("main");
  root.className = "ad-root";
  root.innerHTML = `
    <header class="ad-header">
      <h1 class="ad-h1">Archer's Duel <span>A CLASSROOM CHALLENGE</span></h1>
    </header>

    <div id="ad-setupScreen" class="ad-setup-screen">
      <p class="ad-setup-title" id="ad-setupTitle">Student \u2014 Choose Your Archer</p>
      <p class="ad-setup-sub" id="ad-setupSub">Select your colour. First to 200 points wins the range!</p>
      <div class="ad-sprite-grid" id="ad-spriteGrid"></div>
      <button class="ad-confirm-btn" id="ad-confirmBtn" disabled>Confirm Selection \u203A</button>
    </div>

    <div id="ad-gameScreen" class="ad-game-screen">
      <div class="ad-scoreboard">
        <div class="ad-score-panel ad-student" id="ad-chipStudent">
          <div class="ad-role">Student</div>
          <div class="ad-player-name" id="ad-nameStudent">\u2014</div>
          <div class="ad-pts-value" id="ad-ptsStudent">0</div>
          <div class="ad-pts-label">points</div>
          <div class="ad-progress-track"><div class="ad-progress-fill-s" id="ad-progStudent" style="width:0%"></div></div>
        </div>
        <div class="ad-score-divider">\u2694</div>
        <div class="ad-score-panel ad-teacher" id="ad-chipTeacher">
          <div class="ad-role">Teacher</div>
          <div class="ad-player-name" id="ad-nameTeacher">\u2014</div>
          <div class="ad-pts-value" id="ad-ptsTeacher">0</div>
          <div class="ad-pts-label">points</div>
          <div class="ad-progress-track"><div class="ad-progress-fill-t" id="ad-progTeacher" style="width:0%"></div></div>
        </div>
      </div>

      <div class="ad-arena-wrap" id="ad-arenaWrap">
        <svg id="ad-arenaSvg" viewBox="0 0 820 200" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="ad-skyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#b8d4f0"/>
              <stop offset="100%" stop-color="#d8ead0"/>
            </linearGradient>
            <linearGradient id="ad-groundGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#7ab84a"/>
              <stop offset="100%" stop-color="#4a8020"/>
            </linearGradient>
          </defs>
          <rect width="820" height="200" fill="url(#ad-skyGrad)"/>
          <ellipse cx="180" cy="35" rx="55" ry="18" fill="white" opacity="0.8"/>
          <ellipse cx="215" cy="30" rx="38" ry="14" fill="white" opacity="0.8"/>
          <ellipse cx="580" cy="42" rx="44" ry="16" fill="white" opacity="0.75"/>
          <ellipse cx="620" cy="37" rx="30" ry="12" fill="white" opacity="0.75"/>
          <rect x="0" y="145" width="820" height="55" fill="url(#ad-groundGrad)"/>
          <rect x="0" y="145" width="820" height="4" fill="#5a9030"/>
          <line x1="0" y1="160" x2="820" y2="160" stroke="#5a8828" stroke-width="0.5" opacity="0.4"/>
          <line x1="0" y1="172" x2="820" y2="172" stroke="#4a7020" stroke-width="0.5" opacity="0.3"/>
          <rect x="340" y="80" width="10" height="65" fill="#4a7030"/>
          <polygon points="345,45 325,95 365,95" fill="#3a6025"/>
          <polygon points="345,30 320,80 370,80" fill="#3a6825"/>
          <rect x="390" y="90" width="8" height="55" fill="#4a7030"/>
          <polygon points="394,58 376,98 412,98" fill="#3a6025"/>
          <rect x="430" y="85" width="9" height="60" fill="#4a7030"/>
          <polygon points="434,52 415,92 453,92" fill="#3a6825"/>
          <rect x="740" y="120" width="5" height="28" fill="#8B6914"/>
          <rect x="730" y="120" width="25" height="14" rx="2" fill="#c8a84b"/>
          <text x="742" y="130" text-anchor="middle" font-size="8" font-family="serif" fill="#3a2a08" font-weight="bold">50m</text>
        </svg>

        <svg id="ad-targetSvg" width="90" height="130" viewBox="0 0 90 130"
             style="position:absolute; right:60px; bottom:14px;" xmlns="http://www.w3.org/2000/svg">
          <rect x="38" y="80" width="6" height="50" fill="#7a5c18" rx="2"/>
          <rect x="25" y="120" width="32" height="7" rx="3" fill="#5a3e10"/>
          <ellipse cx="44" cy="46" rx="38" ry="42" fill="#c8a030"/>
          <ellipse cx="44" cy="46" rx="34" ry="38" fill="#d4a820"/>
          <circle cx="44" cy="46" r="34" fill="white" stroke="#ccc" stroke-width="0.5"/>
          <circle cx="44" cy="46" r="28" fill="#111"/>
          <circle cx="44" cy="46" r="22" fill="#1a1aaa"/>
          <circle cx="44" cy="46" r="16" fill="#cc2222"/>
          <circle cx="44" cy="46" r="10" fill="#ffcc00"/>
          <circle cx="44" cy="46" r="5"  fill="#ffee88"/>
          <line x1="44" y1="14" x2="44" y2="78" stroke="rgba(0,0,0,0.07)" stroke-width="1"/>
          <line x1="12" y1="46" x2="76" y2="46" stroke="rgba(0,0,0,0.07)" stroke-width="1"/>
        </svg>

        <svg id="ad-archerStudentSvg" width="68" height="110" viewBox="0 0 72 110"
             style="position:absolute; left:18px; bottom:14px;" xmlns="http://www.w3.org/2000/svg">
        </svg>

        <svg id="ad-archerTeacherSvg" width="68" height="110" viewBox="0 0 72 110"
             style="position:absolute; right:160px; bottom:14px;" xmlns="http://www.w3.org/2000/svg">
        </svg>

        <canvas id="ad-arrowCanvas" style="position:absolute;top:0;left:0;pointer-events:none;" width="820" height="200"></canvas>
      </div>

      <div class="ad-turn-banner">
        <div class="ad-turn-name" id="ad-turnName">\u2014 's turn</div>
        <div class="ad-turn-instruction" id="ad-turnInstruction">Choose a tile to reveal your shot</div>
      </div>

      <div class="ad-tiles-section">
        <div class="ad-tiles-label">\u2014 SELECT A TILE \u2014</div>
        <div class="ad-tiles-row" id="ad-tilesRow"></div>
      </div>

      <div id="ad-resultBox">The range is ready. Make your selection above.</div>
    </div>

    <div id="ad-winScreen" class="ad-win-screen">
      <div class="ad-win-crown">\u{1F3C6}</div>
      <div class="ad-win-title" id="ad-winTitle">Victory!</div>
      <div class="ad-win-sub" id="ad-winSub">reaches 200 points first!</div>
      <div class="ad-final-scores" id="ad-finalScores"></div>
      <button class="ad-play-again-btn" id="ad-playAgainBtn">Play Again \u203A</button>
    </div>
  `;
  parent.appendChild(root);
  const $ = (id) => root.querySelector(`#${id}`);
  return {
    root,
    setupScreen: $("ad-setupScreen"),
    setupTitle: $("ad-setupTitle"),
    setupSub: $("ad-setupSub"),
    spriteGrid: $("ad-spriteGrid"),
    confirmBtn: $("ad-confirmBtn"),
    gameScreen: $("ad-gameScreen"),
    chipStudent: $("ad-chipStudent"),
    nameStudent: $("ad-nameStudent"),
    ptsStudent: $("ad-ptsStudent"),
    progStudent: $("ad-progStudent"),
    chipTeacher: $("ad-chipTeacher"),
    nameTeacher: $("ad-nameTeacher"),
    ptsTeacher: $("ad-ptsTeacher"),
    progTeacher: $("ad-progTeacher"),
    arenaWrap: $("ad-arenaWrap"),
    targetSvg: $("ad-targetSvg"),
    archerStudentSvg: $("ad-archerStudentSvg"),
    archerTeacherSvg: $("ad-archerTeacherSvg"),
    arrowCanvas: $("ad-arrowCanvas"),
    turnName: $("ad-turnName"),
    turnInstruction: $("ad-turnInstruction"),
    tilesRow: $("ad-tilesRow"),
    resultBox: $("ad-resultBox"),
    winScreen: $("ad-winScreen"),
    winTitle: $("ad-winTitle"),
    winSub: $("ad-winSub"),
    finalScores: $("ad-finalScores"),
    playAgainBtn: $("ad-playAgainBtn")
  };
}

// games/archers-duel/config.ts
var GAME_CONFIG = {
  title: "Archer's Duel",
  // Win condition
  winTarget: 200,
  // Board shape
  tileCount: 3,
  // Arena sizing (canvas fallback width if the wrap hasn't laid out yet)
  arenaWidthFallback: 820,
  arenaHeight: 200,
  // Timing (ms) — mirrors the original prototype's setTimeout chain
  tileRevealPause: 400,
  // pause between tile reveal and result text/animation
  arrowFlightDuration: 480,
  arrowHitPause: 900,
  // pause after a scoring hit before resolving the round
  arrowMissPause: 400,
  // pause after a miss/zero before resolving the round
  nextTurnDelay: 1e3,
  // pause before the next round starts
  winDelay: 600
  // pause before the win screen appears
};

// games/archers-duel/data/colors.ts
var COLORS = {
  red: { body: "#c0392b", sleeve: "#922b21", hair: "#3d1108", skin: "#f5c6a0", bow: "#8B4513", name: "Red" },
  green: { body: "#27ae60", sleeve: "#1e8449", hair: "#3e2723", skin: "#f5c6a0", bow: "#6d4c41", name: "Green" },
  yellow: { body: "#f39c12", sleeve: "#d68910", hair: "#4e342e", skin: "#f5c6a0", bow: "#795548", name: "Yellow" },
  blue: { body: "#2471a3", sleeve: "#1a5276", hair: "#212121", skin: "#f5c6a0", bow: "#37474f", name: "Blue" }
};
var COLOR_KEYS = ["red", "green", "yellow", "blue"];

// games/archers-duel/state/GameState.ts
var GameState = class {
  constructor() {
    this.picks = {};
    this.setupStep = 0;
    this.selectedColor = null;
    this.scores = { student: 0, teacher: 0 };
    this.currentTurn = "student";
    this.busy = false;
    this.currentShots = [];
  }
  reset() {
    this.picks = {};
    this.setupStep = 0;
    this.selectedColor = null;
    this.scores = { student: 0, teacher: 0 };
    this.currentTurn = "student";
    this.busy = false;
    this.currentShots = [];
  }
  startMatch() {
    this.scores = { student: 0, teacher: 0 };
    this.currentTurn = "student";
    this.busy = false;
  }
};

// games/archers-duel/animation/ArcherRenderer.ts
var ArcherRenderer = class {
  static draw(svgEl, colorKey, facing) {
    const c = COLORS[colorKey];
    const flip = facing === "left";
    const gx = flip ? "scale(-1,1) translate(-72,0)" : "";
    svgEl.innerHTML = `<g transform="${gx}">
      <!-- legs -->
      <rect x="24" y="74" width="10" height="28" rx="5" fill="#2c2c2c"/>
      <rect x="38" y="74" width="10" height="28" rx="5" fill="#2c2c2c"/>
      <rect x="21" y="95" width="14" height="8" rx="3" fill="#1a1a1a"/>
      <rect x="37" y="95" width="14" height="8" rx="3" fill="#1a1a1a"/>
      <!-- body -->
      <rect x="22" y="44" width="28" height="34" rx="7" fill="${c.body}"/>
      <!-- arms -->
      <rect x="8"  y="46" width="11" height="20" rx="5" fill="${c.sleeve}"/>
      <rect x="53" y="46" width="11" height="20" rx="5" fill="${c.sleeve}"/>
      <!-- hands -->
      <circle cx="13" cy="67" r="5" fill="${c.skin}"/>
      <circle cx="58" cy="67" r="5" fill="${c.skin}"/>
      <!-- head -->
      <ellipse cx="36" cy="30" rx="14" ry="15" fill="${c.skin}"/>
      <!-- hair -->
      <ellipse cx="36" cy="17" rx="14" ry="8" fill="${c.hair}"/>
      <rect x="22" y="17" width="28" height="8" fill="${c.hair}"/>
      <!-- eyes -->
      <circle cx="31" cy="30" r="2" fill="#2c1a0e"/>
      <circle cx="41" cy="30" r="2" fill="#2c1a0e"/>
      <!-- bow (left arm side) -->
      <path d="M8,38 Q0,60 8,82" fill="none" stroke="${c.bow}" stroke-width="3" stroke-linecap="round"/>
      <line x1="8" y1="38" x2="8" y2="82" stroke="${c.bow}" stroke-width="1.5" stroke-dasharray="3,2" opacity="0.5"/>
      <!-- arrow nocked -->
      <line x1="8" y1="60" x2="55" y2="60" stroke="#8B6914" stroke-width="2" stroke-linecap="round"/>
      <polygon points="55,57 62,60 55,63" fill="#8B6914"/>
    </g>`;
  }
};

// games/archers-duel/ui/SetupScreen.ts
var SetupScreen = class {
  constructor(refs, onSelect) {
    this.refs = refs;
    this.onSelect = onSelect;
  }
  /** Rebuilds the 4-color grid. Colors already taken by the student are disabled during step 1. */
  build(setupStep, takenStudentColor) {
    const grid = this.refs.spriteGrid;
    grid.innerHTML = "";
    COLOR_KEYS.forEach((k) => {
      const card = document.createElement("div");
      card.className = "ad-sprite-card";
      card.dataset.color = k;
      const taken = setupStep === 1 && k === takenStudentColor;
      if (taken) card.classList.add("ad-taken");
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("width", "72");
      svg.setAttribute("height", "100");
      svg.setAttribute("viewBox", "0 0 72 110");
      card.appendChild(svg);
      ArcherRenderer.draw(svg, k, "right");
      const label = document.createElement("div");
      label.className = "ad-sprite-card-label";
      label.textContent = COLORS[k].name;
      card.appendChild(label);
      if (!taken) {
        card.addEventListener("click", () => this.onSelect(k));
      }
      grid.appendChild(card);
    });
  }
  markSelected(key) {
    this.refs.spriteGrid.querySelectorAll(".ad-sprite-card").forEach((c) => {
      c.classList.toggle("ad-selected", c.dataset.color === key);
    });
    this.refs.confirmBtn.disabled = false;
  }
  setStep(title, sub) {
    this.refs.setupTitle.textContent = title;
    this.refs.setupSub.textContent = sub;
    this.refs.confirmBtn.disabled = true;
  }
};

// games/archers-duel/data/constants.ts
var WIN_TARGET = GAME_CONFIG.winTarget;

// games/archers-duel/ui/Scoreboard.ts
var Scoreboard = class {
  constructor(refs) {
    this.refs = refs;
  }
  setNames(studentName, teacherName) {
    this.refs.nameStudent.textContent = studentName;
    this.refs.nameTeacher.textContent = teacherName;
  }
  update(state) {
    const r = this.refs;
    r.ptsStudent.textContent = String(state.scores.student);
    r.ptsTeacher.textContent = String(state.scores.teacher);
    r.progStudent.style.width = Math.min(100, state.scores.student / WIN_TARGET * 100) + "%";
    r.progTeacher.style.width = Math.min(100, state.scores.teacher / WIN_TARGET * 100) + "%";
    r.chipStudent.classList.toggle("ad-active-turn", state.currentTurn === "student");
    r.chipTeacher.classList.toggle("ad-active-turn", state.currentTurn === "teacher");
  }
};

// games/archers-duel/ui/Arena.ts
var Arena = class {
  constructor(refs) {
    this.refs = refs;
  }
  setArchers(studentColor, teacherColor) {
    ArcherRenderer.draw(this.refs.archerStudentSvg, studentColor, "right");
    ArcherRenderer.draw(this.refs.archerTeacherSvg, teacherColor, "left");
  }
};

// games/archers-duel/ui/Tiles.ts
var Tiles = class {
  constructor(refs, onChoose) {
    this.refs = refs;
    this.onChoose = onChoose;
  }
  build(shots) {
    const row = this.refs.tilesRow;
    row.innerHTML = "";
    shots.forEach((shot, i) => {
      const tile = document.createElement("div");
      tile.className = `ad-tile ad-tile-${i + 1}`;
      tile.dataset.idx = String(i);
      const face = document.createElement("div");
      face.className = "ad-tile-face";
      face.innerHTML = `<div class="ad-tile-num">${i + 1}</div><div class="ad-tile-q">TAP TO REVEAL</div>`;
      const back = document.createElement("div");
      back.className = "ad-tile-back";
      back.innerHTML = `
        <div class="ad-rev-icon">${shot.icon}</div>
        <div class="ad-rev-label">${shot.label}</div>
        <div class="ad-rev-pts ad-${shot.cls}">${shot.pts > 0 ? "+" : ""}${shot.pts} pts</div>
      `;
      tile.appendChild(face);
      tile.appendChild(back);
      tile.addEventListener("click", () => this.onChoose(i, tile));
      row.appendChild(tile);
    });
  }
  reveal(tileEl) {
    tileEl.classList.add("ad-revealed", "ad-chosen");
  }
  disableAll() {
    this.refs.tilesRow.querySelectorAll(".ad-tile").forEach((t) => t.classList.add("ad-disabled"));
  }
};

// games/archers-duel/ui/ResultBox.ts
var ResultBox = class {
  constructor(refs) {
    this.refs = refs;
  }
  set(text, tone = "") {
    this.refs.resultBox.textContent = text;
    this.refs.resultBox.className = tone;
  }
};

// games/archers-duel/ui/WinScreen.ts
var WinScreen = class {
  constructor(refs) {
    this.refs = refs;
  }
  show(winner, picks, scores) {
    this.refs.gameScreen.style.display = "none";
    this.refs.winScreen.style.display = "block";
    const winnerName = winner === "student" ? COLORS[picks.student].name + " Archer (Student)" : COLORS[picks.teacher].name + " Archer (Teacher)";
    this.refs.winTitle.textContent = winnerName + " Wins!";
    this.refs.winSub.textContent = `First to reach ${WIN_TARGET} points \u2014 magnificent!`;
    this.refs.finalScores.innerHTML = `
      <div class="ad-final-card">
        <div class="ad-fc-role">STUDENT</div>
        <div class="ad-fc-name">${COLORS[picks.student].name} Archer</div>
        <div class="ad-fc-pts">${scores.student}</div>
      </div>
      <div class="ad-final-card">
        <div class="ad-fc-role">TEACHER</div>
        <div class="ad-fc-name">${COLORS[picks.teacher].name} Archer</div>
        <div class="ad-fc-pts">${scores.teacher}</div>
      </div>`;
  }
  hide() {
    this.refs.winScreen.style.display = "none";
  }
};

// games/archers-duel/animation/ImpactAnimation.ts
var ImpactAnimation = class {
  static trigger(canvas, x, y, pts, targetSvg) {
    const ctx = canvas.getContext("2d");
    const ringStart = performance.now();
    const ringDur = 700;
    const color = pts >= 40 ? "#f0d080" : pts >= 25 ? "#ffcc44" : "#ff8844";
    function ringFrame(now) {
      const t = Math.min((now - ringStart) / ringDur, 1);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.translate(x - 8, y);
      ctx.beginPath();
      ctx.moveTo(-22, 0);
      ctx.lineTo(10, 0);
      ctx.strokeStyle = "#8B6914";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.lineTo(18, -3);
      ctx.lineTo(22, 0);
      ctx.lineTo(18, 3);
      ctx.closePath();
      ctx.fillStyle = "#c0a030";
      ctx.fill();
      ctx.restore();
      ctx.save();
      const r1 = t * 45;
      ctx.globalAlpha = (1 - t) * 0.8;
      ctx.beginPath();
      ctx.arc(x, y, r1, 0, Math.PI * 2);
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
      if (t > 0.2) {
        const t2 = (t - 0.2) / 0.8;
        const r2 = t2 * 30;
        ctx.save();
        ctx.globalAlpha = (1 - t2) * 0.6;
        ctx.beginPath();
        ctx.arc(x, y, r2, 0, Math.PI * 2);
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
      if (t < 1) requestAnimationFrame(ringFrame);
    }
    requestAnimationFrame(ringFrame);
    const el = targetSvg;
    el.style.animation = "none";
    void el.offsetWidth;
    el.style.animation = "ad-targetShake 0.5s ease";
  }
};

// games/archers-duel/animation/ArrowAnimation.ts
function lerp(a, b, t) {
  return a + (b - a) * t;
}
function easeOut(t) {
  return 1 - Math.pow(1 - t, 3);
}
var ArrowAnimation = class {
  static play(opts) {
    const { canvas, wrap, targetSvg, archerLeft, pts, onComplete } = opts;
    const W = wrap.offsetWidth || GAME_CONFIG.arenaWidthFallback;
    const H = GAME_CONFIG.arenaHeight;
    canvas.width = W;
    canvas.height = H;
    const startX = archerLeft ? 60 : W - 230;
    const startY = 100;
    const targetX = W - 110;
    const targetY = 85;
    let endX, endY;
    if (pts > 0) {
      endX = targetX;
      endY = targetY + Math.floor(Math.random() * 20 - 10);
    } else if (pts === 0) {
      endX = targetX + 30;
      endY = targetY - 20;
    } else {
      endX = targetX + 60 + Math.random() * 40;
      endY = targetY - 30 - Math.random() * 20;
    }
    const duration = GAME_CONFIG.arrowFlightDuration;
    const start = performance.now();
    const ctx = canvas.getContext("2d");
    function drawArrowShape(x, y, angle) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(-22, 0);
      ctx.lineTo(10, 0);
      ctx.strokeStyle = "#8B6914";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.lineTo(18, -3);
      ctx.lineTo(22, 0);
      ctx.lineTo(18, 3);
      ctx.closePath();
      ctx.fillStyle = "#c0a030";
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-22, 0);
      ctx.lineTo(-16, -5);
      ctx.lineTo(-14, 0);
      ctx.lineTo(-16, 5);
      ctx.closePath();
      ctx.fillStyle = pts >= 0 ? "#c0392b" : "#555";
      ctx.fill();
      ctx.restore();
    }
    function frame(now) {
      const elapsed = now - start;
      const raw = Math.min(elapsed / duration, 1);
      const t = easeOut(raw);
      ctx.clearRect(0, 0, W, H);
      if (raw < 1) {
        const x = lerp(startX, endX, t);
        const arcY = startY - Math.sin(raw * Math.PI) * 28;
        const y = lerp(startY, endY, t) + (arcY - startY) * (1 - t);
        const dx = endX - startX;
        const dy = endY - startY;
        const angle = Math.atan2(dy, dx);
        drawArrowShape(x, y, angle);
        requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, W, H);
        if (pts > 0) {
          drawArrowShape(endX - 8, endY, 0);
          ImpactAnimation.trigger(canvas, endX, endY, pts, targetSvg);
        }
        setTimeout(
          () => {
            ctx.clearRect(0, 0, W, H);
            onComplete();
          },
          pts > 0 ? GAME_CONFIG.arrowHitPause : GAME_CONFIG.arrowMissPause
        );
      }
    }
    requestAnimationFrame(frame);
  }
};

// games/archers-duel/data/shots.ts
var SHOT_POOLS = [
  [
    { label: "Bull's-eye!", icon: "\u{1F3AF}", pts: 30, cls: "pos", desc: "Dead centre \u2014 perfect form" },
    { label: "Inner ring", icon: "\u2B55", pts: 15, cls: "pos", desc: "Solid hit on the red" },
    { label: "Wide miss", icon: "\u{1F4A8}", pts: -10, cls: "neg", desc: "Arrow sails past the boss" }
  ],
  [
    { label: "Gold!", icon: "\u2728", pts: 40, cls: "pos", desc: "Strikes the gold centre" },
    { label: "Graze", icon: "\u3030", pts: 5, cls: "pos", desc: "Clips the outer white" },
    { label: "Lost arrow", icon: "\u274C", pts: -15, cls: "neg", desc: "Completely off target" }
  ],
  [
    { label: "Black ring", icon: "\u25C9", pts: 20, cls: "pos", desc: "Solid black ring hit" },
    { label: "Outer miss", icon: "\u{1F300}", pts: 0, cls: "zero", desc: "Arrow hits the backing \u2014 no score" },
    { label: "Stumble", icon: "\u{1F62C}", pts: -10, cls: "neg", desc: "Slipped on release" }
  ],
  [
    { label: "Double gold", icon: "\u{1F31F}", pts: 50, cls: "pos", desc: "Back-to-back golds \u2014 legendary!" },
    { label: "Blue ring", icon: "\u{1F535}", pts: 10, cls: "pos", desc: "Hits the blue zone" },
    { label: "Foul shot", icon: "\u26A0", pts: -20, cls: "neg", desc: "Line fault \u2014 heavy penalty" }
  ],
  [
    { label: "Steady hand", icon: "\u{1F91A}", pts: 25, cls: "pos", desc: "Calm, controlled release" },
    { label: "Wind deflect", icon: "\u{1F32C}", pts: 0, cls: "zero", desc: "Gust pushes it wide \u2014 no score" },
    { label: "Dropped nock", icon: "\u{1F4A2}", pts: -5, cls: "neg", desc: "Arrow slips off the string" }
  ]
];

// games/archers-duel/systems/RoundSystem.ts
var RoundSystem = class {
  /** Picks a random shot pool and shuffles it, same as the original newRound(). */
  static nextShots() {
    const pool = SHOT_POOLS[Math.floor(Math.random() * SHOT_POOLS.length)];
    return [...pool].sort(() => Math.random() - 0.5);
  }
};

// games/archers-duel/systems/TurnSystem.ts
var TurnSystem = class {
  static next(current) {
    return current === "student" ? "teacher" : "student";
  }
  static roleName(role) {
    return role === "student" ? "Student" : "Teacher";
  }
};

// games/archers-duel/systems/ScoreSystem.ts
var ScoreSystem = class {
  /** Applies a point delta, never letting a score drop below zero. */
  static apply(score, delta) {
    return Math.max(0, score + delta);
  }
};

// games/archers-duel/systems/WinSystem.ts
var WinSystem = class {
  static checkWinner(scores) {
    if (scores.student >= WIN_TARGET) return "student";
    if (scores.teacher >= WIN_TARGET) return "teacher";
    return null;
  }
};

// games/archers-duel/controller.ts
var ArcherController = class {
  constructor(refs) {
    this.refs = refs;
    this.state = new GameState();
    this.destroyed = false;
    this.timers = /* @__PURE__ */ new Set();
    this.setup = new SetupScreen(refs, (k) => this.selectColor(k));
    this.scoreboard = new Scoreboard(refs);
    this.arena = new Arena(refs);
    this.tiles = new Tiles(refs, (idx, tileEl) => this.chooseTile(idx, tileEl));
    this.result = new ResultBox(refs);
    this.win = new WinScreen(refs);
    this.bindEvents();
    this.setup.build(0, null);
  }
  destroy() {
    this.destroyed = true;
    this.timers.forEach(clearTimeout);
    this.timers.clear();
  }
  after(ms, fn) {
    const id = setTimeout(() => {
      this.timers.delete(id);
      if (!this.destroyed) fn();
    }, ms);
    this.timers.add(id);
    return id;
  }
  bindEvents() {
    this.refs.confirmBtn.addEventListener("click", () => this.confirmPick());
    this.refs.playAgainBtn.addEventListener("click", () => this.restartGame());
  }
  // ===================== SETUP =====================
  selectColor(k) {
    this.state.selectedColor = k;
    this.setup.markSelected(k);
  }
  confirmPick() {
    const { state } = this;
    if (!state.selectedColor) return;
    if (state.setupStep === 0) {
      state.picks.student = state.selectedColor;
      state.setupStep = 1;
      state.selectedColor = null;
      this.setup.setStep("Teacher \u2014 Choose Your Archer", "Student has chosen. Now pick your colour!");
      this.setup.build(1, state.picks.student ?? null);
    } else {
      state.picks.teacher = state.selectedColor;
      this.startGame();
    }
  }
  // ===================== GAME START =====================
  startGame() {
    const { state } = this;
    state.startMatch();
    this.refs.setupScreen.style.display = "none";
    this.refs.gameScreen.style.display = "block";
    const studentColor = state.picks.student;
    const teacherColor = state.picks.teacher;
    this.scoreboard.setNames(COLORS[studentColor].name + " Archer", COLORS[teacherColor].name + " Archer");
    this.arena.setArchers(studentColor, teacherColor);
    this.scoreboard.update(state);
    this.newRound();
  }
  newRound() {
    const { state } = this;
    state.currentShots = RoundSystem.nextShots();
    this.tiles.build(state.currentShots);
    const roleName = this.roleLabel(state.currentTurn);
    this.refs.turnName.textContent = roleName + "'s turn";
    this.refs.turnInstruction.textContent = "Pick a numbered tile \u2014 what's hidden inside?";
    this.result.set("The range is ready. Choose a tile to reveal your fate.");
    this.scoreboard.update(state);
  }
  roleLabel(role) {
    const { state } = this;
    return role === "student" ? COLORS[state.picks.student].name + " Archer (Student)" : COLORS[state.picks.teacher].name + " Archer (Teacher)";
  }
  // ===================== TILES =====================
  chooseTile(idx, tileEl) {
    const { state } = this;
    if (state.busy) return;
    state.busy = true;
    this.tiles.reveal(tileEl);
    this.tiles.disableAll();
    const shot = state.currentShots[idx];
    const roleName = TurnSystem.roleName(state.currentTurn);
    this.after(GAME_CONFIG.tileRevealPause, () => {
      const desc = shot.pts > 0 ? `\u{1F3F9} ${roleName} draws back... ${shot.label}! +${shot.pts} points! "${shot.desc}"` : shot.pts === 0 ? `\u{1F3F9} ${roleName} shoots... ${shot.label}. No score \u2014 "${shot.desc}"` : `\u{1F3F9} ${roleName} fires... ${shot.label}! ${shot.pts} points. "${shot.desc}"`;
      this.result.set(desc, shot.pts > 0 ? "ad-hit" : shot.pts < 0 ? "ad-miss" : "");
      ArrowAnimation.play({
        canvas: this.refs.arrowCanvas,
        wrap: this.refs.arenaWrap,
        targetSvg: this.refs.targetSvg,
        archerLeft: state.currentTurn === "student",
        pts: shot.pts,
        onComplete: () => {
          if (this.destroyed) return;
          state.scores[state.currentTurn] = ScoreSystem.apply(state.scores[state.currentTurn], shot.pts);
          this.scoreboard.update(state);
          const winner = WinSystem.checkWinner(state.scores);
          if (winner) {
            this.after(GAME_CONFIG.winDelay, () => this.showWin(winner));
            return;
          }
          state.currentTurn = TurnSystem.next(state.currentTurn);
          state.busy = false;
          this.after(GAME_CONFIG.nextTurnDelay, () => this.newRound());
        }
      });
    });
  }
  // ===================== WIN =====================
  showWin(winner) {
    const { state } = this;
    this.win.show(
      winner,
      { student: state.picks.student, teacher: state.picks.teacher },
      state.scores
    );
  }
  // ===================== RESTART =====================
  restartGame() {
    this.state.reset();
    this.win.hide();
    this.refs.gameScreen.style.display = "none";
    this.refs.setupScreen.style.display = "block";
    this.setup.setStep("Student \u2014 Choose Your Archer", "Select your colour. First to 200 points wins the range!");
    this.setup.build(0, null);
  }
};

// games/archers-duel/main.ts
var FONT_HREF = "https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700;900&family=Crimson+Pro:ital,wght@0,400;0,600;1,400&display=swap";
async function startGame(parent) {
  let fontLink = document.head.querySelector(`link[href="${FONT_HREF}"]`);
  const ownsFontLink = !fontLink;
  if (!fontLink) {
    fontLink = document.createElement("link");
    fontLink.rel = "stylesheet";
    fontLink.href = FONT_HREF;
    document.head.appendChild(fontLink);
  }
  const styleEl = document.createElement("style");
  styleEl.textContent = ARCHER_DUEL_CSS;
  document.head.appendChild(styleEl);
  const refs = buildArcherDuelDOM(parent);
  const controller = new ArcherController(refs);
  return {
    stop() {
      controller.destroy();
      refs.root.remove();
      styleEl.remove();
      if (ownsFontLink) fontLink.remove();
    }
  };
}
export {
  startGame
};
