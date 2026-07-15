#!/bin/bash
# Run this from the root of your surrellbrew repo:
#   chmod +x setup-analytics-manager.sh
#   ./setup-analytics-manager.sh
#
# Adds engine/framework/AnalyticsManager.ts. Subscribes to the same
# 'answer:correct' / 'answer:wrong' events RewardSystem already emits —
# no changes needed to FishingScene or any other game. Won't overwrite
# if it exists.

set -e

mkdir -p engine/framework

if [ -f engine/framework/AnalyticsManager.ts ]; then
  echo "skip: engine/framework/AnalyticsManager.ts already exists"
else
cat > engine/framework/AnalyticsManager.ts << 'EOF'
import { events } from '../events/EventBus';

export interface AnswerLogEntry {
  subject: string;
  topic: string;
  difficulty: number;
  correct: boolean;
  timeTakenSeconds?: number;
  timestamp: number;
}

export interface TopicStats {
  subject: string;
  topic: string;
  attempts: number;
  correct: number;
  accuracy: number;       // 0..1
}

const STORAGE_KEY = 'surrellbrew:analytics';
const MAX_LOG_ENTRIES = 500; // cap so localStorage doesn't grow unbounded

/**
 * The single owner of "what happened with which question." Doesn't touch
 * scoring (RewardSystem) or persistence of player progress (SaveManager) —
 * just records every answer and can answer "how is this learner doing on
 * topic X", which is what adaptive difficulty will eventually read from.
 *
 * Listens to the event bus rather than being called directly by games —
 * RewardSystem already emits everything this needs.
 */
export class AnalyticsManager {
  private log: AnswerLogEntry[] = [];
  private loaded = false;

  private load(): void {
    if (this.loaded) return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      this.log = raw ? JSON.parse(raw) : [];
    } catch {
      this.log = [];
    }
    this.loaded = true;
  }

  private persist(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.log));
    } catch {
      // Storage full/disabled — analytics is non-critical, fail silently.
    }
  }

  record(entry: Omit<AnswerLogEntry, 'timestamp'>): void {
    this.load();
    this.log.push({ ...entry, timestamp: Date.now() });
    if (this.log.length > MAX_LOG_ENTRIES) {
      this.log = this.log.slice(this.log.length - MAX_LOG_ENTRIES);
    }
    this.persist();
  }

  /** Accuracy for one topic, e.g. accuracyFor('grammar', 'Present Perfect'). */
  accuracyFor(subject: string, topic: string): TopicStats {
    this.load();
    const relevant = this.log.filter((e) => e.subject === subject && e.topic === topic);
    const correct = relevant.filter((e) => e.correct).length;
    return {
      subject,
      topic,
      attempts: relevant.length,
      correct,
      accuracy: relevant.length > 0 ? correct / relevant.length : 0,
    };
  }

  /** Accuracy broken down by topic for a whole subject — the "98% / 53%" view. */
  accuracyBySubject(subject: string): TopicStats[] {
    this.load();
    const topics = new Set(this.log.filter((e) => e.subject === subject).map((e) => e.topic));
    return [...topics].map((topic) => this.accuracyFor(subject, topic));
  }

  /** Topics below a threshold — the seed of adaptive difficulty (Step 6's payoff). */
  weakestTopics(subject: string, threshold = 0.7, minAttempts = 3): TopicStats[] {
    return this.accuracyBySubject(subject)
      .filter((t) => t.attempts >= minAttempts && t.accuracy < threshold)
      .sort((a, b) => a.accuracy - b.accuracy);
  }

  /** Wipes the log — useful for testing, or a "reset my stats" setting. */
  reset(): void {
    this.log = [];
    this.persist();
  }
}

export const analytics = new AnalyticsManager();

// --- Auto-listen for every answer, from any game --------------------------
events.on<{ subject: string; topic: string; difficulty: number; correct: boolean; timeTakenSeconds?: number }>(
  'answer:correct',
  (payload) => analytics.record({ ...payload, correct: true })
);

events.on<{ subject: string; topic: string; difficulty: number; correct: boolean; timeTakenSeconds?: number }>(
  'answer:wrong',
  (payload) => analytics.record({ ...payload, correct: false })
);
EOF
echo "created: engine/framework/AnalyticsManager.ts"
fi

echo ""
echo "Done. Nothing to wire into FishingScene — it's already recording every"
echo "answer, since RewardSystem's correctAnswer()/wrongAnswer() calls emit"
echo "the events this listens to."
echo ""
echo "Usage anywhere you want to check progress:"
echo ""
echo "  import { analytics } from '../../../engine/framework/AnalyticsManager';"
echo ""
echo "  analytics.accuracyFor('grammar', 'Present Perfect');"
echo "  // -> { subject, topic, attempts, correct, accuracy: 0.53 }"
echo ""
echo "  analytics.weakestTopics('grammar');"
echo "  // -> topics under 70% accuracy (with at least 3 attempts), weakest first"
echo ""
echo "That weakestTopics() list is the hook point for adaptive difficulty:"
echo "a future 'give me a review round' button could call QuestionManager.get()"
echo "with the topic from weakestTopics()[0] instead of a hardcoded topic."
