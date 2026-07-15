import { Role } from '../state/GameState';

export class TurnSystem {
  static next(current: Role): Role {
    return current === 'student' ? 'teacher' : 'student';
  }

  static roleName(role: Role): string {
    return role === 'student' ? 'Student' : 'Teacher';
  }
}
