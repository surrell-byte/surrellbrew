// Builds the DOM tree for the sidebar + stage layout (title/stats/actions
// in a left rail, board in the main stage), scoped under .mm-root, and
// hands back typed refs so the controller never has to querySelector.
// Element ids are unchanged from the previous header/board/footer layout
// so MemoryMatchController and its refs contract need no changes.

export interface MemoryMatchRefs {
  root: HTMLElement;
  board: HTMLElement;
  score: HTMLElement;
  progress: HTMLElement;
  timer: HTMLElement;
  restartButton: HTMLButtonElement;
  hintButton: HTMLButtonElement;
  victoryOverlay: HTMLElement;
  victoryPlayAgainButton: HTMLButtonElement;
}

export function buildMemoryMatchDOM(parent: HTMLElement): MemoryMatchRefs {
  const root = document.createElement('div');
  root.className = 'mm-root';

  root.innerHTML = `
    <div class="mm-layout">
      <aside class="mm-sidebar">
        <div class="mm-title-group">
          <h1>🧠 Memory Match</h1>
          <p>Find every matching pair.</p>
        </div>

        <div class="mm-stat mm-stat-score">
          <span class="mm-stat-label"><span class="mm-stat-icon">⭐</span> Score</span>
          <strong id="mm-score">0</strong>
        </div>
        <div class="mm-stat mm-stat-progress">
          <span class="mm-stat-label"><span class="mm-stat-icon">🎯</span> Matches</span>
          <strong id="mm-progress">0/6</strong>
        </div>
        <div class="mm-stat mm-stat-timer">
          <span class="mm-stat-label"><span class="mm-stat-icon">⏱</span> Time</span>
          <strong id="mm-timer">00:00</strong>
        </div>

        <div class="mm-sidebar-actions">
          <button class="mm-btn" id="mm-restartButton">🔄 Restart</button>
          <button class="mm-btn" id="mm-hintButton">💡 Hint</button>
        </div>
      </aside>

      <main class="mm-stage">
        <div id="mm-board" class="mm-board"></div>
      </main>
    </div>

    <div id="mm-victoryOverlay" class="mm-victory-overlay mm-hidden">
      <h2>🏆 You matched them all!</h2>
      <p id="mm-victoryStats"></p>
      <button class="mm-btn" id="mm-victoryPlayAgain">Play Again</button>
    </div>
  `;

  parent.appendChild(root);

  const $ = <T extends HTMLElement>(id: string) =>
    root.querySelector(`#${id}`) as T;

  return {
    root,
    board: $('mm-board'),
    score: $('mm-score'),
    progress: $('mm-progress'),
    timer: $('mm-timer'),
    restartButton: $<HTMLButtonElement>('mm-restartButton'),
    hintButton: $<HTMLButtonElement>('mm-hintButton'),
    victoryOverlay: $('mm-victoryOverlay'),
    victoryPlayAgainButton: $<HTMLButtonElement>('mm-victoryPlayAgain'),
  };
}
