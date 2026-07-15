export const GAME_CONFIG = {
  rounds: 10,
  cardsPerRound: 4,
  answerChoices: 4,
  memorizeTime: 2.5,      // seconds cards are shown before hiding
  hideTransition: 0.5,    // seconds for the hide animation before reveal
  revealDelay: 1.8,       // seconds the "Correct!" state holds before advancing
  wrongShake: 0.6,        // seconds a wrong answer stays red
  skipDelay: 0.8,         // seconds between "Round skipped!" and the next round
  hintGlow: 1.0,           // seconds the hint glow stays on
  correctScore: 100,
  hintPenalty: 25,
};
