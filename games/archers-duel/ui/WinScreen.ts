import { COLORS, ColorKey } from '../data/colors';
import { WIN_TARGET } from '../data/constants';
import { Role } from '../state/GameState';
import { ArcherDuelRefs } from '../markup';

export class WinScreen {
  constructor(private refs: ArcherDuelRefs) {}

  show(winner: Role, picks: Record<Role, ColorKey>, scores: Record<Role, number>) {
    this.refs.gameScreen.style.display = 'none';
    this.refs.winScreen.style.display = 'block';

    const winnerName =
      winner === 'student'
        ? COLORS[picks.student].name + ' Archer (Student)'
        : COLORS[picks.teacher].name + ' Archer (Teacher)';

    this.refs.winTitle.textContent = winnerName + ' Wins!';
    this.refs.winSub.textContent = `First to reach ${WIN_TARGET} points — magnificent!`;

    this.refs.finalScores.innerHTML = `
      <div class="ad-final-card">
        <div class="ad-fc-role">STUDENT</div>
        <div class="ad-fc-name">${COLORS[picks.student].name} Archer</div>
        <div class="ad-fc-pts">${scores.student}</div>
      </div>
      <div class="ad-final-card">
        <div class="ad-fc-role">TEACHER</div>
        <div class="ad-fc-name">${COLORS[picks.teacher].name} Archer</div>
        <div class="ad-fc-pts">${scores.teacher}</div>
      </div>`;
  }

  hide() {
    this.refs.winScreen.style.display = 'none';
  }
}
