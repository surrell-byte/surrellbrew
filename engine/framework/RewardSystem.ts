import { events } from '../events/EventBus';

export interface AnswerResult {
  correct: boolean;
  xpGained: number;
  coinsGained: number;
  combo: number;          // current streak length after this answer
  leveledUp: boolean;
  newLevel?: number;
}

export interface AnswerContext {
  subject: string;
  topic: string;
  difficulty: number;
  timeTakenSeconds?: number;
}

// Tunable — move to engine/config.ts if you want these adjustable per-game.
const XP_PER_CORRECT = 10;
const COINS_PER_CORRECT = 5;
const COMBO_BONUS_XP = 2;      // extra XP per combo step, capped below
const COMBO_BONUS_CAP = 5;
const XP_PER_LEVEL = 100;

/**
 * The single owner of XP/coins/combo/level math. Games never compute
 * their own scoring — they call correctAnswer()/wrongAnswer() and get
 * back what happened, the same way a scene calls QuestionManager.get()
 * instead of owning question data.
 *
 * This is per-player-session state, not saved state — SaveManager reads
 * from this (via the emitted events) to persist across sessions.
 */
export class RewardSystem {
  private xp = 0;
  private coins = 0;
  private combo = 0;
  private level = 1;

  get state() {
    return { xp: this.xp, coins: this.coins, combo: this.combo, level: this.level };
  }

  correctAnswer(context: AnswerContext): AnswerResult {
    this.combo += 1;

    const comboBonus = Math.min(this.combo - 1, COMBO_BONUS_CAP) * COMBO_BONUS_XP;
    const xpGained = XP_PER_CORRECT + comboBonus;
    const coinsGained = COINS_PER_CORRECT;

    this.xp += xpGained;
    this.coins += coinsGained;

    const { leveledUp, newLevel } = this.checkLevelUp();

    const result: AnswerResult = {
      correct: true,
      xpGained,
      coinsGained,
      combo: this.combo,
      leveledUp,
      newLevel,
    };

    events.emit('answer:correct', { ...context, ...result });
    if (leveledUp) events.emit('level:up', { level: newLevel });

    return result;
  }

  wrongAnswer(context: AnswerContext): AnswerResult {
    this.combo = 0;

    const result: AnswerResult = {
      correct: false,
      xpGained: 0,
      coinsGained: 0,
      combo: 0,
      leveledUp: false,
    };

    events.emit('answer:wrong', { ...context, ...result });

    return result;
  }

  /** Call at the start of a session once SaveManager exists, to resume state. */
  hydrate(saved: { xp: number; coins: number; level: number }) {
    this.xp = saved.xp;
    this.coins = saved.coins;
    this.level = saved.level;
  }

  private checkLevelUp(): { leveledUp: boolean; newLevel?: number } {
    const targetLevel = Math.floor(this.xp / XP_PER_LEVEL) + 1;
    if (targetLevel > this.level) {
      this.level = targetLevel;
      return { leveledUp: true, newLevel: this.level };
    }
    return { leveledUp: false };
  }
}

// One shared instance per game session, same pattern as `events`.
export const rewards = new RewardSystem();
