import { WIN_TARGET } from '../data/constants';
import { GameState } from '../state/GameState';
import { ArcherDuelRefs } from '../markup';

export class Scoreboard {
  constructor(private refs: ArcherDuelRefs) {}

  setNames(studentName: string, teacherName: string) {
    this.refs.nameStudent.textContent = studentName;
    this.refs.nameTeacher.textContent = teacherName;
  }

  update(state: GameState) {
    const r = this.refs;
    r.ptsStudent.textContent = String(state.scores.student);
    r.ptsTeacher.textContent = String(state.scores.teacher);
    r.progStudent.style.width = Math.min(100, (state.scores.student / WIN_TARGET) * 100) + '%';
    r.progTeacher.style.width = Math.min(100, (state.scores.teacher / WIN_TARGET) * 100) + '%';
    r.chipStudent.classList.toggle('ad-active-turn', state.currentTurn === 'student');
    r.chipTeacher.classList.toggle('ad-active-turn', state.currentTurn === 'teacher');
  }
}
