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
  // instead of a dynamic import. `file` is the path under site/public/games/.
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
