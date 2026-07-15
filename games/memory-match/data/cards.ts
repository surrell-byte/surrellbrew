export interface CardFace {
  id: string;
  icon: string;
}

// The whole "content" of the game is just this list — add/remove
// entries here and the board size adapts automatically (cols/rows
// in config.ts should be kept in sync with faces.length * 2 cells).
export const cardFaces: CardFace[] = [
  { id: 'frog', icon: '🐸' },
  { id: 'fox', icon: '🦊' },
  { id: 'dragon', icon: '🐉' },
  { id: 'lion', icon: '🦁' },
  { id: 'penguin', icon: '🐧' },
  { id: 'monkey', icon: '🐵' },
];
