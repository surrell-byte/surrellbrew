export const GAME_CONFIG = {
  cols: 4,
  rows: 3,
  mismatchDelay: 700,   // ms a non-matching pair stays face-up before hiding
  matchDelay: 300,      // ms a matching pair stays "revealed" before locking in
  hintDuration: 1000,   // ms all unmatched cards are shown during a hint
  hintCooldown: 4000,   // ms before hint can be used again
  baseScore: 0,
  scorePerMatch: 20,
  scorePerMove: -2,     // applied on every pair check (match or not)
  minScore: 0,
};
