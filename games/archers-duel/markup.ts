// Ported from the standalone "Archer's Duel" HTML prototype.
// Scoped under .ad-root (all classes/ids prefixed "ad-") so it can live
// inside the arcade shell without leaking into (or being clobbered by)
// the site's own styles.css or other games' cartridges.

export interface ArcherDuelRefs {
  root: HTMLElement;

  // Setup screen
  setupScreen: HTMLElement;
  setupTitle: HTMLElement;
  setupSub: HTMLElement;
  spriteGrid: HTMLElement;
  confirmBtn: HTMLButtonElement;

  // Game screen
  gameScreen: HTMLElement;
  chipStudent: HTMLElement;
  nameStudent: HTMLElement;
  ptsStudent: HTMLElement;
  progStudent: HTMLElement;
  chipTeacher: HTMLElement;
  nameTeacher: HTMLElement;
  ptsTeacher: HTMLElement;
  progTeacher: HTMLElement;

  arenaWrap: HTMLElement;
  targetSvg: SVGElement;
  archerStudentSvg: SVGElement;
  archerTeacherSvg: SVGElement;
  arrowCanvas: HTMLCanvasElement;

  turnName: HTMLElement;
  turnInstruction: HTMLElement;
  tilesRow: HTMLElement;
  resultBox: HTMLElement;

  // Win screen
  winScreen: HTMLElement;
  winTitle: HTMLElement;
  winSub: HTMLElement;
  finalScores: HTMLElement;
  playAgainBtn: HTMLButtonElement;
}

export function buildArcherDuelDOM(parent: HTMLElement): ArcherDuelRefs {
  const root = document.createElement('main');
  root.className = 'ad-root';

  root.innerHTML = `
    <header class="ad-header">
      <h1 class="ad-h1">Archer's Duel <span>A CLASSROOM CHALLENGE</span></h1>
    </header>

    <div id="ad-setupScreen" class="ad-setup-screen">
      <p class="ad-setup-title" id="ad-setupTitle">Student — Choose Your Archer</p>
      <p class="ad-setup-sub" id="ad-setupSub">Select your colour. First to 200 points wins the range!</p>
      <div class="ad-sprite-grid" id="ad-spriteGrid"></div>
      <button class="ad-confirm-btn" id="ad-confirmBtn" disabled>Confirm Selection ›</button>
    </div>

    <div id="ad-gameScreen" class="ad-game-screen">
      <div class="ad-scoreboard">
        <div class="ad-score-panel ad-student" id="ad-chipStudent">
          <div class="ad-role">Student</div>
          <div class="ad-player-name" id="ad-nameStudent">—</div>
          <div class="ad-pts-value" id="ad-ptsStudent">0</div>
          <div class="ad-pts-label">points</div>
          <div class="ad-progress-track"><div class="ad-progress-fill-s" id="ad-progStudent" style="width:0%"></div></div>
        </div>
        <div class="ad-score-divider">⚔</div>
        <div class="ad-score-panel ad-teacher" id="ad-chipTeacher">
          <div class="ad-role">Teacher</div>
          <div class="ad-player-name" id="ad-nameTeacher">—</div>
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
        <div class="ad-turn-name" id="ad-turnName">— 's turn</div>
        <div class="ad-turn-instruction" id="ad-turnInstruction">Choose a tile to reveal your shot</div>
      </div>

      <div class="ad-tiles-section">
        <div class="ad-tiles-label">— SELECT A TILE —</div>
        <div class="ad-tiles-row" id="ad-tilesRow"></div>
      </div>

      <div id="ad-resultBox">The range is ready. Make your selection above.</div>
    </div>

    <div id="ad-winScreen" class="ad-win-screen">
      <div class="ad-win-crown">🏆</div>
      <div class="ad-win-title" id="ad-winTitle">Victory!</div>
      <div class="ad-win-sub" id="ad-winSub">reaches 200 points first!</div>
      <div class="ad-final-scores" id="ad-finalScores"></div>
      <button class="ad-play-again-btn" id="ad-playAgainBtn">Play Again ›</button>
    </div>
  `;

  parent.appendChild(root);

  const $ = <T extends Element>(id: string) => root.querySelector(`#${id}`) as T;

  return {
    root,

    setupScreen: $('ad-setupScreen'),
    setupTitle: $('ad-setupTitle'),
    setupSub: $('ad-setupSub'),
    spriteGrid: $('ad-spriteGrid'),
    confirmBtn: $<HTMLButtonElement>('ad-confirmBtn'),

    gameScreen: $('ad-gameScreen'),
    chipStudent: $('ad-chipStudent'),
    nameStudent: $('ad-nameStudent'),
    ptsStudent: $('ad-ptsStudent'),
    progStudent: $('ad-progStudent'),
    chipTeacher: $('ad-chipTeacher'),
    nameTeacher: $('ad-nameTeacher'),
    ptsTeacher: $('ad-ptsTeacher'),
    progTeacher: $('ad-progTeacher'),

    arenaWrap: $('ad-arenaWrap'),
    targetSvg: $<SVGElement>('ad-targetSvg'),
    archerStudentSvg: $<SVGElement>('ad-archerStudentSvg'),
    archerTeacherSvg: $<SVGElement>('ad-archerTeacherSvg'),
    arrowCanvas: $<HTMLCanvasElement>('ad-arrowCanvas'),

    turnName: $('ad-turnName'),
    turnInstruction: $('ad-turnInstruction'),
    tilesRow: $('ad-tilesRow'),
    resultBox: $('ad-resultBox'),

    winScreen: $('ad-winScreen'),
    winTitle: $('ad-winTitle'),
    winSub: $('ad-winSub'),
    finalScores: $('ad-finalScores'),
    playAgainBtn: $<HTMLButtonElement>('ad-playAgainBtn'),
  };
}
