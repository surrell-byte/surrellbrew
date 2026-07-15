import { ColorKey } from '../data/colors';
import { Shot } from '../data/shots';

export type Role = 'student' | 'teacher';

export class GameState {
  picks: Partial<Record<Role, ColorKey>> = {};
  setupStep: 0 | 1 = 0;
  selectedColor: ColorKey | null = null;
  scores: Record<Role, number> = { student: 0, teacher: 0 };
  currentTurn: Role = 'student';
  busy = false;
  currentShots: Shot[] = [];

  reset() {
    this.picks = {};
    this.setupStep = 0;
    this.selectedColor = null;
    this.scores = { student: 0, teacher: 0 };
    this.currentTurn = 'student';
    this.busy = false;
    this.currentShots = [];
  }

  startMatch() {
    this.scores = { student: 0, teacher: 0 };
    this.currentTurn = 'student';
    this.busy = false;
  }
}
