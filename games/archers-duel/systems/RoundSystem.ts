import { SHOT_POOLS, Shot } from '../data/shots';

export class RoundSystem {
  /** Picks a random shot pool and shuffles it, same as the original newRound(). */
  static nextShots(): Shot[] {
    const pool = SHOT_POOLS[Math.floor(Math.random() * SHOT_POOLS.length)];
    return [...pool].sort(() => Math.random() - 0.5);
  }
}
