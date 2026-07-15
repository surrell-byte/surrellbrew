import { Role } from '../state/GameState';
import { WIN_TARGET } from '../data/constants';

export class WinSystem {
  static checkWinner(scores: Record<Role, number>): Role | null {
    if (scores.student >= WIN_TARGET) return 'student';
    if (scores.teacher >= WIN_TARGET) return 'teacher';
    return null;
  }
}
