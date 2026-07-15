export const GAME_CONFIG = {
  title: "Archer's Duel",

  // Win condition
  winTarget: 200,

  // Board shape
  tileCount: 3,

  // Arena sizing (canvas fallback width if the wrap hasn't laid out yet)
  arenaWidthFallback: 820,
  arenaHeight: 200,

  // Timing (ms) — mirrors the original prototype's setTimeout chain
  tileRevealPause: 400, // pause between tile reveal and result text/animation
  arrowFlightDuration: 480,
  arrowHitPause: 900, // pause after a scoring hit before resolving the round
  arrowMissPause: 400, // pause after a miss/zero before resolving the round
  nextTurnDelay: 1000, // pause before the next round starts
  winDelay: 600, // pause before the win screen appears
};
