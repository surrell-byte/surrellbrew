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
  {
    id: 'amys-grammar-game',
    title: "Amy's Grammar Game",
    subtitle: 'master grammar. beat the dragon.',
    accent: '#a24bd6',
    status: 'playable',
    embed: 'iframe',
    file: 'amys-grammar-game/index.html',
    fill: true,
  },
  {
    id: 'super-majzie-mo',
    title: 'Super Majzie Mo',
    subtitle: "the streets don't sleep",
    accent: '#e64b24',
    status: 'playable',
    embed: 'iframe',
    file: 'super-majzie-mo/index.html',
    fill: true,
  },
  {
    id: 'cannabis-man',
    title: 'Cannabis Man',
    subtitle: 'eat the nugs. avoid the buzzkills.',
    accent: '#39ff88',
    status: 'playable',
    embed: 'iframe',
    file: 'cannabis-man/index.html',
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
