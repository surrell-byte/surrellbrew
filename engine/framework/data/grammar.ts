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
