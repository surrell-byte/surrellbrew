import { ArcherRenderer } from '../animation/ArcherRenderer';
import { ColorKey } from '../data/colors';
import { ArcherDuelRefs } from '../markup';

export class Arena {
  constructor(private refs: ArcherDuelRefs) {}

  setArchers(studentColor: ColorKey, teacherColor: ColorKey) {
    ArcherRenderer.draw(this.refs.archerStudentSvg, studentColor, 'right');
    ArcherRenderer.draw(this.refs.archerTeacherSvg, teacherColor, 'left');
  }
}
