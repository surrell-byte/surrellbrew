#!/usr/bin/env bash
set -euo pipefail

# apply-navbar-and-compound-word-quest.sh
#
# Run this from the repo root (same folder as package.json).
#
# What it does:
#  1. Wires up Compound Word Quest, which existed as a standalone
#     compound-word-quest.html at the repo root but was never added to the
#     catalog or copied into site/public/games/ — it wasn't reachable from
#     the shelf at all. Adds a catalog entry (games-catalog.ts + app.js)
#     and copies the html file into site/public/games/, mounted via an
#     <iframe> since it's a self-contained page rather than a
#     startGame()-exporting module.
#  2. Restructures the game screen's top navbar: back-to-shelf button and
#     game title move into the main SURRELLBREW topbar (replacing the
#     wordmark + "the shelf" link while a game is running), theme picker
#     stays. The decorative console card is dropped in favor of a
#     full-bleed game area under the topbar.
#
# Touches:
#   site/public/games-catalog.ts
#   site/public/app.js
#   site/public/index.html
#   site/public/styles.css
#   site/public/games/compound-word-quest.html   (new copy)
#
# Existing files are backed up first as <file>.bak.<timestamp>.

ts() { date +%Y%m%d%H%M%S; }

backup() {
  local f="$1"
  if [ -f "$f" ]; then
    cp "$f" "${f}.bak.$(ts)"
    echo "Backed up: $f -> ${f}.bak.$(ts)"
  fi
}

ROOT_DIR="$(pwd)"
SITE_DIR="$ROOT_DIR/site/public"

if [ ! -d "$SITE_DIR" ]; then
  echo "Error: $SITE_DIR not found. Run this from the surrellbrew repo root." >&2
  exit 1
fi

mkdir -p "$SITE_DIR/games"

# --- 0. Copy the standalone Compound Word Quest page into site/public/games/
if [ -f "$ROOT_DIR/compound-word-quest.html" ]; then
  cp "$ROOT_DIR/compound-word-quest.html" "$SITE_DIR/games/compound-word-quest.html"
  echo "Copied compound-word-quest.html -> site/public/games/compound-word-quest.html"
else
  echo "Warning: $ROOT_DIR/compound-word-quest.html not found — skipping copy. Make sure a copy ends up at site/public/games/compound-word-quest.html." >&2
fi

# --- 1. site/public/games-catalog.ts -----------------------------------
backup "$SITE_DIR/games-catalog.ts"
cat > "$SITE_DIR/games-catalog.ts" << 'CATALOG_TS_EOF'
// This is the entire "content" of the arcade menu.
// Add a game by adding an entry here — the shelf renders itself.
export interface CatalogEntry {
  id: string;
  title: string;
  subtitle: string;
  accent: string;      // cartridge plastic color
  status: 'playable' | 'coming-soon';
  // The game's native design resolution (canvas games) or the resolution
  // its DOM layout was authored against. Drives the console-screen's
  // locked aspect ratio in styles.css — see app.js#launchGame.
  native?: { w: number; h: number };
  // Max width (px) the stage is allowed to grow to on a large screen.
  stageMaxWidth?: number;
  mount?: (parent: HTMLElement) => Promise<{ stop: () => void }>;
  // Set for games that are a self-contained HTML page rather than a
  // startGame()-exporting JS module — mounted via <iframe src="games/<file>">
  // instead of a dynamic import. `file` is the html filename under
  // site/public/games/.
  embed?: 'iframe';
  file?: string;
  // If true, skip the aspect-ratio-locked stage sizing entirely and let
  // the game (already responsive on its own) fill 100% of the console
  // screen's width/height. Used by iframe-embedded games that manage
  // their own layout.
  fill?: boolean;
}

export const catalog: CatalogEntry[] = [
  {
    id: 'memory-match',
    title: 'Memory Match',
    subtitle: 'flip. match. repeat.',
    accent: '#2dd4bf',
    status: 'playable',
    native: { w: 4, h: 5 },
    stageMaxWidth: 820,
  },
  {
    id: 'whats-missing',
    title: 'What\'s Missing?',
    subtitle: 'remember and guess',
    accent: '#fbbf24',
    status: 'playable',
    native: { w: 8, h: 5 },
    stageMaxWidth: 1400,
  },
  {
    id: 'archers-duel',
    title: "Archer's Duel",
    subtitle: 'first to 200 wins the range',
    accent: '#c8a84b',
    status: 'playable',
    native: { w: 82, h: 62 },
    stageMaxWidth: 820,
  },
  {
    id: 'volcano-racer',
    title: 'Volcano Racer',
    subtitle: 'kart racing, molten hazards',
    accent: '#ff7849',
    status: 'coming-soon',
    native: { w: 400, h: 460 },
    stageMaxWidth: 820,
  },
  {
    id: 'money-blocks',
    title: 'Money Blocks',
    subtitle: 'stack, save, spend',
    accent: '#f4a531',
    status: 'playable',
    native: { w: 360, h: 460 },
    stageMaxWidth: 500,
  },
  {
    id: 'maze-chase',
    title: 'Maze Chase',
    subtitle: 'a maze-chase homage',
    accent: '#a78bfa',
    status: 'coming-soon',
    native: { w: 4, h: 3 },
  },
  {
    id: 'grammar-fishing',
    title: 'Grammar Fishing',
    subtitle: 'catch the right word',
    accent: '#2dd4bf',
    status: 'playable',
    native: { w: 400, h: 460 },
    stageMaxWidth: 820,
  },
  {
    id: 'compound-word-quest',
    title: 'Compound Word Quest',
    subtitle: "master can, could, can't & couldn't",
    accent: '#d9a94e',
    status: 'playable',
    embed: 'iframe',
    file: 'compound-word-quest.html',
    fill: true,
  },
];
CATALOG_TS_EOF
echo "Wrote site/public/games-catalog.ts"

# --- 2. site/public/app.js ----------------------------------------------
backup "$SITE_DIR/app.js"
cat > "$SITE_DIR/app.js" << 'APP_JS_EOF'
// Mirrors games-catalog.ts (that file is the source of truth for the TS/build
// workflow; this plain object is what actually ships to the browser here).
//
// `native`: the game's own design resolution (canvas games) or the
// resolution its DOM layout was authored against (DOM games like
// What's Missing?). This is the aspect ratio the console-screen stage
// gets locked to — see launchGame() and the --stage-w/--stage-h/
// --stage-max-w custom properties in styles.css.
// `stageMaxWidth`: how large the stage is allowed to grow on a big
// screen. Small/square-ish games stay compact; wide DOM layouts get more
// room. Optional — falls back to the CSS default (480px) if omitted.
const catalog = [
  {
    id: 'memory-match',
    title: 'Memory Match',
    subtitle: 'flip. match. repeat.',
    accent: '#2dd4bf',
    status: 'playable',
    native: { w: 4, h: 5 },
    stageMaxWidth: 820,
  },
  {
    id: 'whats-missing',
    title: "What's Missing?",
    subtitle: 'remember and guess',
    accent: '#fbbf24',
    status: 'playable',
    native: { w: 8, h: 5 },
    stageMaxWidth: 1400,
  },
  {
    id: 'archers-duel',
    title: "Archer's Duel",
    subtitle: 'first to 200 wins the range',
    accent: '#c8a84b',
    status: 'playable',
    native: { w: 82, h: 62 },
    stageMaxWidth: 820,
  },
  {
    id: 'volcano-racer',
    title: 'Volcano Racer',
    subtitle: 'kart racing, molten hazards',
    accent: '#ff7849',
    status: 'playable',
    native: { w: 400, h: 460 },
    stageMaxWidth: 820,
  },
  {
    id: 'money-blocks',
    title: 'Money Blocks',
    subtitle: 'stack, save, spend',
    accent: '#f4a531',
    status: 'playable',
    native: { w: 360, h: 460 },
    stageMaxWidth: 500,
  },
  {
    id: 'maze-chase',
    title: 'Maze Chase',
    subtitle: 'a maze-chase homage',
    accent: '#a78bfa',
    status: 'playable',
    native: { w: 4, h: 3 },
    stageMaxWidth: 820,
  },
  {
    id: 'grammar-fishing',
    title: 'Grammar Fishing',
    subtitle: 'catch the right word',
    accent: '#2dd4bf',
    status: 'playable',
    native: { w: 400, h: 460 },
    stageMaxWidth: 820,
  },
  {
    id: 'compound-word-quest',
    title: 'Compound Word Quest',
    subtitle: "master can, could, can't & couldn't",
    accent: '#d9a94e',
    status: 'playable',
    // Self-contained HTML page (its own <html>/<head>/<body>, own fonts +
    // styles + script) rather than a startGame()-exporting module, so it's
    // mounted via an iframe instead of a dynamic import — see launchGame().
    embed: 'iframe',
    file: 'compound-word-quest.html',
    // It's already responsive on its own — skip the aspect-ratio-locked
    // stage sizing and just let it fill the console screen.
    fill: true,
  },
];

const screens = {
  welcome: document.getElementById('screen-welcome'),
  menu: document.getElementById('screen-menu'),
  game: document.getElementById('screen-game'),
};

let runningEngine = null;

function goTo(name) {
  if (runningEngine && name !== 'game') {
    runningEngine.stop();
    runningEngine = null;
    document.getElementById('game-mount').innerHTML = '';
  }
  Object.values(screens).forEach((s) => s.classList.remove('active'));
  screens[name].classList.add('active');
  document.body.classList.toggle('in-game', name === 'game');
}

function renderShelf() {
  const shelf = document.getElementById('shelf');
  shelf.innerHTML = '';
  for (const entry of catalog) {
    const btn = document.createElement('button');
    btn.className = 'cartridge';
    btn.style.background = entry.accent;

    const notch = document.createElement('div');
    notch.className = 'cart-notch';

    const label = document.createElement('div');
    label.className = 'cart-label';
    label.innerHTML = `
      <p class="cart-title">${entry.title}</p>
      <p class="cart-sub">${entry.subtitle}</p>
    `;

    const badge = document.createElement('span');
    badge.className = 'cart-badge ' + (entry.status === 'playable' ? 'playable' : 'locked');
    badge.textContent = entry.status === 'playable' ? 'play' : 'locked';

    btn.appendChild(notch);
    btn.appendChild(label);
    btn.appendChild(badge);

    btn.addEventListener('click', () => {
      if (entry.status === 'playable') {
        launchGame(entry);
      } else {
        btn.classList.remove('shake');
        void btn.offsetWidth;
        btn.classList.add('shake');
      }
    });

    shelf.appendChild(btn);
  }
}

async function launchGame(entry) {
  document.getElementById('game-title').textContent = entry.title;

  goTo('game');

  // Lock the stage to this game's native aspect ratio (and let it grow up
  // to its own max width) rather than a hard-coded small/wide toggle —
  // see .console-screen in styles.css.
  const screenEl = document.querySelector('.console-screen');
  screenEl.classList.toggle('fill', !!entry.fill);
  if (!entry.fill) {
    const native = entry.native || { w: 4, h: 3 };
    screenEl.style.setProperty('--stage-w', native.w);
    screenEl.style.setProperty('--stage-h', native.h);
    screenEl.style.setProperty('--stage-max-w', (entry.stageMaxWidth || 480) + 'px');
  }

  const mount = document.getElementById('game-mount');
  mount.innerHTML = '';

  try {
    if (entry.embed === 'iframe') {
      // Self-contained HTML page — mount it in an iframe instead of
      // importing it as a module.
      const iframe = document.createElement('iframe');
      iframe.src = `games/${entry.file}`;
      iframe.title = entry.title;
      iframe.style.width = '100%';
      iframe.style.height = '100%';
      iframe.style.border = 'none';
      iframe.style.display = 'block';
      mount.appendChild(iframe);
      runningEngine = { stop: () => {} };
    } else {
      const gameModule = await import(`./games/${entry.id}.js`);

      if (gameModule.startGame) {
        runningEngine = await gameModule.startGame(mount);
      } else {
        throw new Error(
          `${entry.id}.js does not export startGame()`
        );
      }
    }

  } catch (error) {

    console.error(error);

    mount.innerHTML = `
      <div class="error-box">
        <h2>Game failed to load</h2>
        <p>${error.message}</p>
      </div>
    `;
  }
}

document.getElementById('enter-btn').addEventListener('click', () => goTo('menu'));
document.getElementById('logo-btn').addEventListener('click', () => goTo('welcome'));
document.getElementById('back-btn').addEventListener('click', () => goTo('menu'));
document.querySelectorAll('[data-nav="menu"]').forEach((el) =>
  el.addEventListener('click', () => goTo('menu'))
);

renderShelf();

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
APP_JS_EOF
echo "Wrote site/public/app.js"

# --- 3. site/public/index.html ------------------------------------------
backup "$SITE_DIR/index.html"
cat > "$SITE_DIR/index.html" << 'INDEX_HTML_EOF'
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Surrellbrew — an arcade built one cartridge at a time</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Space+Grotesk:wght@400;500;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="styles.css">
<link rel="stylesheet" href="themes.css">
</head>
<body>

<div class="scanlines" aria-hidden="true"></div>

<header class="topbar">
  <div class="topbar-left">
    <button class="wordmark" id="logo-btn" aria-label="Go home">
      <span class="wordmark-dot"></span> SURRELLBREW
    </button>
    <button class="btn-back" id="back-btn">← back to shelf</button>
  </div>
  <div class="topbar-center">
    <span class="game-title-bar" id="game-title">—</span>
  </div>
  <nav class="topnav">
    <button class="navlink" data-nav="menu" id="shelf-navlink">the shelf</button>
  <select class="navlink" id="themePicker" aria-label="Cabinet skin">
    <option value="theme-midnight">midnight</option>
    <option value="theme-vapor">vaporwave</option>
    <option value="theme-forest">forest</option>
    <option value="theme-ice">ice</option>
  </select>
  </nav>
</header>

<main>

  <!-- ============ WELCOME ============ -->
  <section id="screen-welcome" class="screen active">
    <div class="hero">
      <p class="eyebrow">an arcade built one cartridge at a time</p>
      <h1 class="hero-title">insert coin<span class="blink">_</span></h1>
      <p class="hero-sub">
        Every game on this shelf runs on the same little engine —
        one loop, one renderer, one particle system. The cartridge
        is just data. Pick one up.
      </p>
      <button class="btn-primary" id="enter-btn">
        Enter the shelf <span class="arrow">→</span>
      </button>
    </div>
    <div class="hero-marquee" aria-hidden="true">
      <div class="marquee-bulb"></div>
      <div class="marquee-bulb"></div>
      <div class="marquee-bulb"></div>
      <div class="marquee-bulb"></div>
      <div class="marquee-bulb"></div>
    </div>
  </section>

  <!-- ============ MENU / SHELF ============ -->
  <section id="screen-menu" class="screen">
    <div class="menu-head">
      <h2 class="menu-title">the shelf</h2>
      <p class="menu-sub">four cartridges. one console. tap one to play.</p>
    </div>
    <div class="shelf" id="shelf"></div>
  </section>

  <!-- ============ GAME SCREEN ============ -->
  <section id="screen-game" class="screen">
    <div class="console">
      <div class="console-screen">
        <div id="game-mount"></div>
      </div>
    </div>
  </section>

</main>

<script src="dist/game-embed.js"></script>
<script src="app.js"></script>
</body>
</html>
INDEX_HTML_EOF
echo "Wrote site/public/index.html"

# --- 4. site/public/styles.css -------------------------------------------
backup "$SITE_DIR/styles.css"
cat > "$SITE_DIR/styles.css" << 'STYLES_CSS_EOF'
:root {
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
  --display: 'Press Start 2P', monospace;
  --body: 'Space Grotesk', sans-serif;
  --mono: 'JetBrains Mono', monospace;
}

* { box-sizing: border-box; }

html, body {
  margin: 0;
  padding: 0;
  background: var(--bg);
  color: var(--text);
  font-family: var(--body);
  min-height: 100vh;
}

.scanlines {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 50;
  background: repeating-linear-gradient(
    to bottom,
    rgba(255,255,255,0.018) 0px,
    rgba(255,255,255,0.018) 1px,
    transparent 1px,
    transparent 3px
  );
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 32px;
  border-bottom: 1px solid #23282e;
}

.topbar-left {
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;
}

.topbar-center {
  flex: 1;
  display: flex;
  justify-content: center;
}

.wordmark {
  font-family: var(--display);
  font-size: 13px;
  color: var(--marquee);
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
  letter-spacing: 1px;
}

/* Game mode: the wordmark and "the shelf" link give way to a back button
   (left) and the running game's title (center). Theme picker stays put. */
.btn-back {
  display: none;
  font-family: var(--mono);
  font-size: 13px;
  color: var(--text-dim);
  background: none;
  border: none;
  cursor: pointer;
  align-items: center;
  padding: 0;
}
.btn-back:hover { color: var(--text); }

.game-title-bar {
  display: none;
  font-family: var(--display);
  font-size: 12px;
  color: var(--marquee);
  letter-spacing: 0.5px;
}

body.in-game .wordmark { display: none; }
body.in-game #shelf-navlink { display: none; }
body.in-game .btn-back { display: inline-flex; }
body.in-game .game-title-bar { display: inline-block; }

.wordmark-dot {
  width: 8px;
  height: 8px;
  background: var(--marquee);
  border-radius: 50%;
  box-shadow: 0 0 8px var(--marquee);
}

.navlink {
  font-family: var(--mono);
  font-size: 13px;
  color: var(--text-dim);
  background: none;
  border: 1px solid #2a3038;
  border-radius: 6px;
  padding: 8px 16px;
  cursor: pointer;
  transition: border-color 0.15s, color 0.15s;
}
.navlink:hover { border-color: var(--marquee-dim); color: var(--text); }

.screen {
  display: none;
  min-height: calc(100vh - 73px);
  padding: 0 32px;
}
.screen.active { display: block; }

#screen-welcome.active {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 48px;
}

.hero { max-width: 640px; animation: rise 0.6s ease both; }

@keyframes rise {
  from { opacity: 0; transform: translateY(14px); }
  to { opacity: 1; transform: translateY(0); }
}

.eyebrow {
  font-family: var(--mono);
  font-size: 13px;
  color: var(--text-faint);
  letter-spacing: 0.5px;
  margin: 0 0 20px;
}

.hero-title {
  font-family: var(--display);
  font-size: clamp(32px, 6vw, 56px);
  line-height: 1.3;
  color: var(--text);
  margin: 0 0 24px;
}

.blink {
  color: var(--marquee);
  animation: blink 1.1s step-end infinite;
}
@keyframes blink { 50% { opacity: 0; } }

.hero-sub {
  font-size: 17px;
  line-height: 1.7;
  color: var(--text-dim);
  margin: 0 0 36px;
}

.btn-primary {
  font-family: var(--body);
  font-weight: 500;
  font-size: 16px;
  color: #1a1206;
  background: var(--marquee);
  border: none;
  border-radius: 8px;
  padding: 14px 28px;
  cursor: pointer;
  transition: transform 0.15s, box-shadow 0.15s;
  box-shadow: 0 4px 0 var(--marquee-dim);
}
.btn-primary:hover { transform: translateY(-2px); }
.btn-primary:active { transform: translateY(2px); box-shadow: 0 2px 0 var(--marquee-dim); }
.arrow { display: inline-block; transition: transform 0.15s; }
.btn-primary:hover .arrow { transform: translateX(4px); }

.hero-marquee {
  display: flex;
  gap: 14px;
}
.marquee-bulb {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--marquee-dim);
  animation: bulb 2.4s ease-in-out infinite;
}
.marquee-bulb:nth-child(1) { animation-delay: 0s; }
.marquee-bulb:nth-child(2) { animation-delay: 0.3s; }
.marquee-bulb:nth-child(3) { animation-delay: 0.6s; }
.marquee-bulb:nth-child(4) { animation-delay: 0.9s; }
.marquee-bulb:nth-child(5) { animation-delay: 1.2s; }
@keyframes bulb {
  0%, 100% { background: var(--marquee-dim); }
  50% { background: var(--marquee); box-shadow: 0 0 10px var(--marquee); }
}

.menu-head {
  max-width: 900px;
  margin: 56px auto 0;
  text-align: center;
}
.menu-title {
  font-family: var(--display);
  font-size: 22px;
  color: var(--text);
  margin: 0 0 12px;
}
.menu-sub {
  font-family: var(--mono);
  font-size: 13px;
  color: var(--text-faint);
  margin: 0;
}

.shelf {
  max-width: 900px;
  margin: 48px auto 80px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 28px;
  padding: 32px 28px 20px;
  background: var(--wood);
  background-image: linear-gradient(180deg, var(--wood-light) 0%, var(--wood) 6%);
  border-radius: 14px;
  position: relative;
}
.shelf::after {
  content: '';
  position: absolute;
  left: 20px;
  right: 20px;
  bottom: 14px;
  height: 6px;
  background: rgba(0,0,0,0.25);
  border-radius: 3px;
}

.cartridge {
  aspect-ratio: 3 / 4;
  border-radius: 8px 8px 4px 4px;
  border: none;
  cursor: pointer;
  position: relative;
  padding: 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  overflow: hidden;
  transition: transform 0.18s ease;
  transform: perspective(400px) rotateX(0deg);
}
.cartridge:hover { transform: perspective(400px) rotateX(4deg) translateY(-6px); }
.cartridge:active { transform: perspective(400px) rotateX(4deg) translateY(-2px); }

.cartridge.shake { animation: shake 0.4s ease; }
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-6px); }
  40% { transform: translateX(6px); }
  60% { transform: translateX(-4px); }
  80% { transform: translateX(4px); }
}

.cart-notch {
  height: 22%;
  background: rgba(0,0,0,0.18);
  border-bottom: 2px solid rgba(0,0,0,0.25);
}

.cart-label {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  padding: 14px 14px 16px;
  background: rgba(20, 24, 28, 0.14);
}

.cart-title {
  font-family: var(--display);
  font-size: 11px;
  line-height: 1.5;
  color: #14181c;
  margin: 0 0 8px;
}

.cart-sub {
  font-family: var(--mono);
  font-size: 11px;
  color: rgba(20,24,28,0.72);
  margin: 0;
}

.cart-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  font-family: var(--mono);
  font-size: 10px;
  padding: 4px 8px;
  border-radius: 20px;
  letter-spacing: 0.5px;
}
.cart-badge.playable {
  background: rgba(20,24,28,0.85);
  color: #baf7ec;
}
.cart-badge.locked {
  background: rgba(20,24,28,0.6);
  color: var(--pink);
}

/* Game screen now runs full-bleed under the topbar (the "black line" is
   .topbar's border-bottom above) instead of a centered, padded console
   card — back button + title moved up into the topbar itself. */
#screen-game.active {
  display: flex;
  align-items: stretch;
  justify-content: stretch;
  padding: 0;
}

.console {
  background: #0c0e10;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.console-screen {
  /* Every game declares a native design resolution (--stage-w / --stage-h,
     set inline by app.js from the catalog's `native` field when a game is
     launched). This box is locked to that aspect ratio and sized to be as
     large as possible while fitting both the viewport's width AND height
     — so it's never stretched into the wrong shape (the bug that caused
     What's Missing?'s answer tray to overlap the board), and it always
     uses as much of the screen as it actually can, on any device.
     Because .console shares the same background color, a game that's
     narrower/shorter than its aspect ratio allows just letterboxes
     seamlessly rather than looking like it's floating in a smaller box. */
  --stage-w: 4;
  --stage-h: 3;

  background: #0c0e10;
  box-sizing: border-box;
  overflow: hidden;
  container-type: size;

  aspect-ratio: var(--stage-w) / var(--stage-h);
  width: min(
    var(--stage-max-w, 720px),
    100%,
    calc((100dvh - 73px) * var(--stage-w) / var(--stage-h))
  );
  height: min(
    calc(100dvh - 73px),
    calc(var(--stage-max-w, 720px) * var(--stage-h) / var(--stage-w))
  );
}

/* Games that are already responsive on their own (e.g. iframe-embedded
   standalone pages) skip the aspect-ratio lock entirely and fill the
   full screen area under the topbar. */
.console-screen.fill {
  aspect-ratio: auto;
  width: 100%;
  height: calc(100dvh - 73px);
}

#game-mount {
  width: 100%;
  height: 100%;
  position: relative;
}

/* Canvas-based cartridges: the canvas keeps drawing at its native logical
   resolution (see engine/graphics/Canvas.ts) but is displayed at whatever
   size #game-mount ends up being, so it fills the stage like every other
   game instead of sitting at a tiny fixed pixel size. */
#game-mount canvas {
  width: 100%;
  height: 100%;
  display: block;
}

@media (max-width: 640px) {
  .topbar { padding: 16px 18px; }
  .screen { padding: 0 18px; }
}
STYLES_CSS_EOF
echo "Wrote site/public/styles.css"

echo ""
echo "Done. Compound Word Quest is now on the shelf, and the game screen's"
echo "back button / title live in the top navbar with a full-bleed play area."
echo "Backups of any overwritten files are alongside the originals as"
echo "<file>.bak.<timestamp>."
