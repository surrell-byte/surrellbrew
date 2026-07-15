#!/bin/bash
# Run this from the root of your surrellbrew repo:
#   chmod +x setup-question-manager.sh
#   ./setup-question-manager.sh
#
# Creates engine/framework/QuestionManager.ts (async, lazy-loaded per subject)
# plus an example registered subject bank (grammar) and a loader map you
# extend as you add subjects. Won't overwrite existing files.

set -e

mkdir -p engine/framework/data

# --- QuestionManager.ts -----------------------------------------------------
if [ -f engine/framework/QuestionManager.ts ]; then
  echo "skip: engine/framework/QuestionManager.ts already exists"
else
cat > engine/framework/QuestionManager.ts << 'EOF'
export interface Question {
  id: number;
  topic: string;
  difficulty: number;       // 1 = beginner, 2 = intermediate, 3 = advanced
  language: string;
  question: string;
  correct: string;
  answers: string[];        // includes `correct`, shuffled by the caller if needed
}

export interface QuestionQuery {
  subject: string;          // 'grammar' | 'vocabulary' | 'phonics' | 'math' | ...
  topic?: string;           // e.g. 'Past Simple' — omit for any topic in the subject
  difficulty?: number;
  count: number;
  language?: string;        // defaults to 'en'
  excludeIds?: number[];    // avoid repeats across rounds
}

type QuestionBank = Question[];

/**
 * Maps subject -> a loader that dynamically imports that subject's data
 * file. Add one line here per new subject. The import itself does the
 * work of calling QuestionManager.register() (see data/grammar.ts).
 */
const loaders: Record<string, () => Promise<unknown>> = {
  grammar: () => import('./data/grammar'),
  // vocabulary: () => import('./data/vocabulary'),
  // phonics: () => import('./data/phonics'),
  // math: () => import('./data/math'),
};

/**
 * The single owner of question data. Games never import a data file
 * directly — they await this manager for questions and get back an
 * array, the same way a game awaits an asset load instead of reading
 * a file itself.
 */
export class QuestionManager {
  private static banks: Record<string, QuestionBank> = {};
  private static loading: Record<string, Promise<void>> = {};

  /** Called by a subject's data file once its questions are ready. */
  static register(subject: string, questions: QuestionBank) {
    this.banks[subject] = questions;
  }

  /** Ensures a subject's bank is loaded, loading it at most once. */
  private static async ensureLoaded(subject: string): Promise<void> {
    if (this.banks[subject]) return;

    if (!this.loading[subject]) {
      const loader = loaders[subject];
      if (!loader) throw new Error(`No loader registered for subject "${subject}"`);
      this.loading[subject] = loader().then(() => {
        if (!this.banks[subject]) {
          throw new Error(`data/${subject} did not call QuestionManager.register("${subject}", ...)`);
        }
      });
    }

    await this.loading[subject];
  }

  static async get(query: QuestionQuery): Promise<Question[]> {
    await this.ensureLoaded(query.subject);

    const pool = this.banks[query.subject] ?? [];
    const language = query.language ?? 'en';
    const exclude = new Set(query.excludeIds ?? []);

    const filtered = pool.filter((q) =>
      q.language === language &&
      (!query.topic || q.topic === query.topic) &&
      (query.difficulty === undefined || q.difficulty === query.difficulty) &&
      !exclude.has(q.id)
    );

    return this.shuffle(filtered).slice(0, query.count);
  }

  /** Optional: warm a subject's bank ahead of time (e.g. during a loading scene). */
  static preload(subject: string): Promise<void> {
    return this.ensureLoaded(subject);
  }

  private static shuffle<T>(arr: T[]): T[] {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
}
EOF
echo "created: engine/framework/QuestionManager.ts"
fi

# --- example data bank: grammar ---------------------------------------------
if [ -f engine/framework/data/grammar.ts ]; then
  echo "skip: engine/framework/data/grammar.ts already exists"
else
cat > engine/framework/data/grammar.ts << 'EOF'
import { QuestionManager, Question } from '../QuestionManager';

// Replace/extend with your real question set. This file's only job is to
// build the array and call register() — QuestionManager owns everything
// after that.
const grammarQuestions: Question[] = [
  {
    id: 104,
    topic: 'Past Simple',
    difficulty: 2,
    language: 'en',
    question: 'They ____ home yesterday.',
    correct: 'went',
    answers: ['go', 'goes', 'went', 'gone'],
  },
  {
    id: 105,
    topic: 'Past Simple',
    difficulty: 1,
    language: 'en',
    question: 'She ____ a letter this morning.',
    correct: 'wrote',
    answers: ['write', 'writes', 'wrote', 'writing'],
  },
];

QuestionManager.register('grammar', grammarQuestions);
EOF
echo "created: engine/framework/data/grammar.ts"
fi

echo ""
echo "Done. Usage from a scene:"
echo ""
echo "  import { QuestionManager } from '../../../engine/framework/QuestionManager';"
echo ""
echo "  async enter() {"
echo "    this.questions = await QuestionManager.get({"
echo "      subject: 'grammar', topic: 'Past Simple', difficulty: 2, count: 10,"
echo "    });"
echo "  }"
echo ""
echo "Next: add a loader line in QuestionManager.ts's 'loaders' map for each"
echo "new subject, and a matching engine/framework/data/<subject>.ts file."
