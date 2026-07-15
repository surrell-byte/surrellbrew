#!/bin/bash
# Run this from the root of your surrellbrew repo:
#   chmod +x apply-cabinet-themes-and-memory-match-sidebar.sh
#   ./apply-cabinet-themes-and-memory-match-sidebar.sh
#
# This does two things, adapted from the redesign doc to fit how this repo
# actually works (rather than applied literally):
#
#  1. THEME SYSTEM — added at the SITE-CHROME level only (topbar, shelf,
#     console frame), via a new site/public/themes.css + a picker in the
#     topbar. Individual game cartridges (memory-match, etc.) already own
#     their own locked color palette in each game's style.ts, by design —
#     see engine-v2's cartridge contract — so themes intentionally do not
#     reach into game boards. The doc's four skins (Midnight/Vaporwave/
#     Forest/Ice) are remapped onto this repo's own --bg/--panel/--wood/
#     --marquee/--pink/--text variable names instead of inventing new ones.
#
#  2. MEMORY MATCH SIDEBAR LAYOUT — applied, but rebuilt in cqw/cqh
#     (container query units) instead of the doc's px/vh grid, because
#     memory-match's board is a DOM/CSS cartridge that scales off the
#     console-screen's own locked-aspect container, not the page viewport
#     (see the comment at the top of the existing style.ts). A px/vh
#     sidebar would stop scaling correctly inside the arcade cabinet.
#     Element ids are unchanged, so MemoryMatchController needs no edits.
#
# Existing files are backed up to *.bak before being modified.

set -e

# --- 1a. site/public/themes.css (new file) --------------------------------
if [ -f site/public/themes.css ]; then
  echo "skip: site/public/themes.css already exists"
else
cat > site/public/themes.css << 'THEMEEOF'
/* Arcade cabinet skins — swaps the site-chrome palette only (topbar,
   shelf, console frame). Individual game cartridges keep their own
   locked color scheme (see each game's style.ts) so gameplay never
   shifts when the cabinet skin changes.

   Applied as a class on <body>; :root above still holds the Midnight
   defaults so nothing here is required for the site to render. */

body.theme-midnight {
  --bg: #14181c;
  --panel: #1c2127;
  --wood: #3c2a21;
  --wood-light: #4f382b;
  --marquee: #f4a531;
  --marquee-dim: #7a5c26;
  --pink: #ff6b81;
  --text: #eef1f3;
  --text-dim: #9aa3ab;
  --text-faint: #5b636b;
}

body.theme-vapor {
  --bg: #1a0f2e;
  --panel: #241a3d;
  --wood: #4a2a6b;
  --wood-light: #603a86;
  --marquee: #ff6ec7;
  --marquee-dim: #a94f8c;
  --pink: #7df9ff;
  --text: #f3ecff;
  --text-dim: #b9a6d9;
  --text-faint: #6e5c8c;
}

body.theme-forest {
  --bg: #121c16;
  --panel: #1a271f;
  --wood: #2f4a37;
  --wood-light: #3f6249;
  --marquee: #88d66c;
  --marquee-dim: #4f7d43;
  --pink: #ffb238;
  --text: #eef6ef;
  --text-dim: #a3bcaa;
  --text-faint: #5c7364;
}

body.theme-ice {
  --bg: #dfeaf5;
  --panel: #ffffff;
  --wood: #b9cee4;
  --wood-light: #d3e3f2;
  --marquee: #2f8fd6;
  --marquee-dim: #7bb3e0;
  --pink: #ff6ec7;
  --text: #1c2733;
  --text-dim: #4a5b6e;
  --text-faint: #7f92a6;
}
THEMEEOF
  echo "created: site/public/themes.css"
fi

# --- 1b. site/public/index.html (link + picker) ----------------------------
if grep -q 'themePicker' site/public/index.html; then
  echo "skip: site/public/index.html already wired for themes"
else
  cp site/public/index.html site/public/index.html.bak

  # Load the theme stylesheet after the main one.
  perl -0pi -e 's{(<link rel="stylesheet" href="styles.css">\n)}{$1<link rel="stylesheet" href="themes.css">\n}' site/public/index.html

  # Add a picker into the topbar nav, next to "the shelf".
  perl -0pi -e 's{(<button class="navlink" data-nav="menu">the shelf</button>\n)(\s*)(</nav>)}{$1$2<select class="navlink" id="themePicker" aria-label="Cabinet skin">\n$2  <option value="theme-midnight">midnight</option>\n$2  <option value="theme-vapor">vaporwave</option>\n$2  <option value="theme-forest">forest</option>\n$2  <option value="theme-ice">ice</option>\n$2</select>\n$2$3}' site/public/index.html

  echo "updated: site/public/index.html (backup at index.html.bak)"
fi

# --- 1c. site/public/app.js (wire picker + persist choice) -----------------
if grep -q 'themePicker' site/public/app.js; then
  echo "skip: site/public/app.js already wired for themes"
else
  cp site/public/app.js site/public/app.js.bak

  cat >> site/public/app.js << 'THEMEJS'

// --- Cabinet skin picker -----------------------------------------------
// Site-chrome only (topbar/shelf/console frame) — see themes.css. Game
// cartridges keep their own palette and are unaffected by this.
(function initThemePicker() {
  const picker = document.getElementById('themePicker');
  if (!picker) return;

  const saved = localStorage.getItem('cabinet-theme') || 'theme-midnight';
  picker.value = saved;
  document.body.classList.add(saved);

  picker.addEventListener('change', () => {
    document.body.classList.remove(
      'theme-midnight', 'theme-vapor', 'theme-forest', 'theme-ice'
    );
    document.body.classList.add(picker.value);
    localStorage.setItem('cabinet-theme', picker.value);
  });
})();
THEMEJS

  echo "updated: site/public/app.js (backup at app.js.bak)"
fi

# --- 2a. games/memory-match/markup.ts (sidebar + stage layout) -------------
if grep -q 'mm-layout' games/memory-match/markup.ts 2>/dev/null; then
  echo "skip: games/memory-match/markup.ts already uses the sidebar layout"
else
  cp games/memory-match/markup.ts games/memory-match/markup.ts.bak
  cat > games/memory-match/markup.ts << 'MARKUPEOF'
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
MARKUPEOF
  echo "updated: games/memory-match/markup.ts (backup at markup.ts.bak)"
fi

# --- 2b. games/memory-match/style.ts (sidebar + stage layout) --------------
if grep -q 'mm-layout' games/memory-match/style.ts 2>/dev/null; then
  echo "skip: games/memory-match/style.ts already uses the sidebar layout"
else
  cp games/memory-match/style.ts games/memory-match/style.ts.bak
  cat > games/memory-match/style.ts << 'STYLEEOF'
// Sidebar + stage layout: a left rail (title, stats, actions) next to a
// dedicated board stage, replacing the old header/board/footer stack so
// the board gets the full height of the cartridge to work with.
//
// Sizing stays in cqw/cqh (container query units) throughout — the
// layout scales off the console-screen's own locked-aspect container
// (see games-catalog.ts's native w/h for memory-match), never the
// page's vw/vh, so the sidebar width and card size stay proportional
// no matter how big or small the stage renders.

export const MEMORY_MATCH_CSS = `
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
STYLEEOF
  echo "updated: games/memory-match/style.ts (backup at style.ts.bak)"
fi

echo "Done. Rebuild with your usual build script (e.g. node scripts/build-game.mjs memory-match) to see the changes."
