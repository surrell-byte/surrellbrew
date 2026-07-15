export class ScoreSystem {
  /** Applies a point delta, never letting a score drop below zero. */
  static apply(score: number, delta: number): number {
    return Math.max(0, score + delta);
  }
}
