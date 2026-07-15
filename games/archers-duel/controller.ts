import { GAME_CONFIG } from './config';
import { COLORS, ColorKey } from './data/colors';
import { GameState, Role } from './state/GameState';
import { ArcherDuelRefs } from './markup';

import { SetupScreen } from './ui/SetupScreen';
import { Scoreboard } from './ui/Scoreboard';
import { Arena } from './ui/Arena';
import { Tiles } from './ui/Tiles';
import { ResultBox } from './ui/ResultBox';
import { WinScreen } from './ui/WinScreen';

import { ArrowAnimation } from './animation/ArrowAnimation';

import { RoundSystem } from './systems/RoundSystem';
import { TurnSystem } from './systems/TurnSystem';
import { ScoreSystem } from './systems/ScoreSystem';
import { WinSystem } from './systems/WinSystem';

/**
 * 1:1 port of the original prototype's flow:
 * buildSpriteGrid -> selectColor -> confirmPick (x2) -> startGame ->
 * newRound -> chooseTile -> animateArrow -> next round or showWin ->
 * restartGame. Each step now delegates to a UI/animation/system module
 * instead of touching the DOM or game rules directly.
 */
export class ArcherController {
  private state = new GameState();
  private destroyed = false;
  private timers = new Set<ReturnType<typeof setTimeout>>();

  private setup: SetupScreen;
  private scoreboard: Scoreboard;
  private arena: Arena;
  private tiles: Tiles;
  private result: ResultBox;
  private win: WinScreen;

  constructor(private refs: ArcherDuelRefs) {
    this.setup = new SetupScreen(refs, (k) => this.selectColor(k));
    this.scoreboard = new Scoreboard(refs);
    this.arena = new Arena(refs);
    this.tiles = new Tiles(refs, (idx, tileEl) => this.chooseTile(idx, tileEl));
    this.result = new ResultBox(refs);
    this.win = new WinScreen(refs);

    this.bindEvents();
    this.setup.build(0, null);
  }

  destroy() {
    this.destroyed = true;
    this.timers.forEach(clearTimeout);
    this.timers.clear();
  }

  private after(ms: number, fn: () => void) {
    const id = setTimeout(() => {
      this.timers.delete(id);
      if (!this.destroyed) fn();
    }, ms);
    this.timers.add(id);
    return id;
  }

  private bindEvents() {
    this.refs.confirmBtn.addEventListener('click', () => this.confirmPick());
    this.refs.playAgainBtn.addEventListener('click', () => this.restartGame());
  }

  // ===================== SETUP =====================
  private selectColor(k: ColorKey) {
    this.state.selectedColor = k;
    this.setup.markSelected(k);
  }

  private confirmPick() {
    const { state } = this;
    if (!state.selectedColor) return;

    if (state.setupStep === 0) {
      state.picks.student = state.selectedColor;
      state.setupStep = 1;
      state.selectedColor = null;
      this.setup.setStep('Teacher — Choose Your Archer', 'Student has chosen. Now pick your colour!');
      this.setup.build(1, state.picks.student ?? null);
    } else {
      state.picks.teacher = state.selectedColor;
      this.startGame();
    }
  }

  // ===================== GAME START =====================
  private startGame() {
    const { state } = this;
    state.startMatch();

    this.refs.setupScreen.style.display = 'none';
    this.refs.gameScreen.style.display = 'block';

    const studentColor = state.picks.student!;
    const teacherColor = state.picks.teacher!;

    this.scoreboard.setNames(COLORS[studentColor].name + ' Archer', COLORS[teacherColor].name + ' Archer');
    this.arena.setArchers(studentColor, teacherColor);
    this.scoreboard.update(state);
    this.newRound();
  }

  private newRound() {
    const { state } = this;
    state.currentShots = RoundSystem.nextShots();
    this.tiles.build(state.currentShots);

    const roleName = this.roleLabel(state.currentTurn);
    this.refs.turnName.textContent = roleName + "'s turn";
    this.refs.turnInstruction.textContent = "Pick a numbered tile — what's hidden inside?";
    this.result.set('The range is ready. Choose a tile to reveal your fate.');
    this.scoreboard.update(state);
  }

  private roleLabel(role: Role): string {
    const { state } = this;
    return role === 'student'
      ? COLORS[state.picks.student!].name + ' Archer (Student)'
      : COLORS[state.picks.teacher!].name + ' Archer (Teacher)';
  }

  // ===================== TILES =====================
  private chooseTile(idx: number, tileEl: HTMLElement) {
    const { state } = this;
    if (state.busy) return;
    state.busy = true;

    this.tiles.reveal(tileEl);
    this.tiles.disableAll();

    const shot = state.currentShots[idx];
    const roleName = TurnSystem.roleName(state.currentTurn);

    this.after(GAME_CONFIG.tileRevealPause, () => {
      const desc =
        shot.pts > 0
          ? `🏹 ${roleName} draws back... ${shot.label}! +${shot.pts} points! "${shot.desc}"`
          : shot.pts === 0
          ? `🏹 ${roleName} shoots... ${shot.label}. No score — "${shot.desc}"`
          : `🏹 ${roleName} fires... ${shot.label}! ${shot.pts} points. "${shot.desc}"`;
      this.result.set(desc, shot.pts > 0 ? 'ad-hit' : shot.pts < 0 ? 'ad-miss' : '');

      ArrowAnimation.play({
        canvas: this.refs.arrowCanvas,
        wrap: this.refs.arenaWrap,
        targetSvg: this.refs.targetSvg,
        archerLeft: state.currentTurn === 'student',
        pts: shot.pts,
        onComplete: () => {
          if (this.destroyed) return;

          state.scores[state.currentTurn] = ScoreSystem.apply(state.scores[state.currentTurn], shot.pts);
          this.scoreboard.update(state);

          const winner = WinSystem.checkWinner(state.scores);
          if (winner) {
            this.after(GAME_CONFIG.winDelay, () => this.showWin(winner));
            return;
          }

          state.currentTurn = TurnSystem.next(state.currentTurn);
          state.busy = false;
          this.after(GAME_CONFIG.nextTurnDelay, () => this.newRound());
        },
      });
    });
  }

  // ===================== WIN =====================
  private showWin(winner: Role) {
    const { state } = this;
    this.win.show(
      winner,
      { student: state.picks.student!, teacher: state.picks.teacher! },
      state.scores
    );
  }

  // ===================== RESTART =====================
  private restartGame() {
    this.state.reset();
    this.win.hide();
    this.refs.gameScreen.style.display = 'none';
    this.refs.setupScreen.style.display = 'block';
    this.setup.setStep('Student — Choose Your Archer', 'Select your colour. First to 200 points wins the range!');
    this.setup.build(0, null);
  }
}
