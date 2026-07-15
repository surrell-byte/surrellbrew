#!/bin/bash
# Run this from the root of your surrellbrew repo:
#   chmod +x setup-reward-system.sh
#   ./setup-reward-system.sh
#
# Fills in engine/events/EventBus.ts (currently empty) and adds
# engine/framework/RewardSystem.ts on top of it. Won't overwrite
# RewardSystem.ts or EventBus.ts if they already have content.

set -e

mkdir -p engine/framework

# --- EventBus.ts -------------------------------------------------------------
if [ -s engine/events/EventBus.ts ]; then
  echo "skip: engine/events/EventBus.ts already has content"
else
cat > engine/events/EventBus.ts << 'EOF'
type Listener<T> = (payload: T) => void;

/**
 * A minimal typed pub/sub bus. Any manager can emit an event; any number
 * of other managers/scenes can listen without knowing about each other.
 * RewardSystem emits 'answer:correct' / 'answer:wrong' — AnalyticsManager
 * and SaveManager will each subscribe independently once built.
 */
export class EventBus {
  private listeners = new Map<string, Set<Listener<any>>>();

  on<T = unknown>(event: string, listener: Listener<T>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(listener);

    // Returns an unsubscribe function so callers can clean up in exit().
    return () => this.off(event, listener);
  }

  off<T = unknown>(event: string, listener: Listener<T>): void {
    this.listeners.get(event)?.delete(listener);
  }

  emit<T = unknown>(event: string, payload: T): void {
    this.listeners.get(event)?.forEach((listener) => listener(payload));
  }

  clear(event?: string): void {
    if (event) {
      this.listeners.delete(event);
    } else {
      this.listeners.clear();
    }
  }
}

// One shared bus for the whole game session. Framework managers (Reward,
// Analytics, Save) all import this same instance rather than being wired
// together manually by each game.
export const events = new EventBus();
EOF
echo "created: engine/events/EventBus.ts"
fi

# --- RewardSystem.ts ---------------------------------------------------------
if [ -f engine/framework/RewardSystem.ts ]; then
  echo "skip: engine/framework/RewardSystem.ts already exists"
else
cat > engine/framework/RewardSystem.ts << 'EOF'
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
EOF
echo "created: engine/framework/RewardSystem.ts"
fi

echo ""
echo "Done. Usage from a scene, right where you'd currently mark an answer right/wrong:"
echo ""
echo "  import { rewards } from '../../../engine/framework/RewardSystem';"
echo ""
echo "  const result = rewards.correctAnswer({"
echo "    subject: 'grammar', topic: 'Past Simple', difficulty: 2,"
echo "  });"
echo "  // result.xpGained, result.combo, result.leveledUp -> drive your UI/particles"
echo ""
echo "AnalyticsManager and SaveManager (not built yet) will subscribe via:"
echo "  import { events } from '../../events/EventBus';"
echo "  events.on('answer:correct', (payload) => { ... });"
