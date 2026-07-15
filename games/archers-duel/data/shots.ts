export interface Shot {
  label: string;
  icon: string;
  pts: number;
  cls: 'pos' | 'neg' | 'zero';
  desc: string;
}

export const SHOT_POOLS: Shot[][] = [
  [
    { label: "Bull's-eye!", icon: '🎯', pts: +30, cls: 'pos', desc: 'Dead centre — perfect form' },
    { label: 'Inner ring', icon: '⭕', pts: +15, cls: 'pos', desc: 'Solid hit on the red' },
    { label: 'Wide miss', icon: '💨', pts: -10, cls: 'neg', desc: 'Arrow sails past the boss' },
  ],
  [
    { label: 'Gold!', icon: '✨', pts: +40, cls: 'pos', desc: 'Strikes the gold centre' },
    { label: 'Graze', icon: '〰', pts: +5, cls: 'pos', desc: 'Clips the outer white' },
    { label: 'Lost arrow', icon: '❌', pts: -15, cls: 'neg', desc: 'Completely off target' },
  ],
  [
    { label: 'Black ring', icon: '◉', pts: +20, cls: 'pos', desc: 'Solid black ring hit' },
    { label: 'Outer miss', icon: '🌀', pts: 0, cls: 'zero', desc: 'Arrow hits the backing — no score' },
    { label: 'Stumble', icon: '😬', pts: -10, cls: 'neg', desc: 'Slipped on release' },
  ],
  [
    { label: 'Double gold', icon: '🌟', pts: +50, cls: 'pos', desc: 'Back-to-back golds — legendary!' },
    { label: 'Blue ring', icon: '🔵', pts: +10, cls: 'pos', desc: 'Hits the blue zone' },
    { label: 'Foul shot', icon: '⚠', pts: -20, cls: 'neg', desc: 'Line fault — heavy penalty' },
  ],
  [
    { label: 'Steady hand', icon: '🤚', pts: +25, cls: 'pos', desc: 'Calm, controlled release' },
    { label: 'Wind deflect', icon: '🌬', pts: 0, cls: 'zero', desc: 'Gust pushes it wide — no score' },
    { label: 'Dropped nock', icon: '💢', pts: -5, cls: 'neg', desc: 'Arrow slips off the string' },
  ],
];
