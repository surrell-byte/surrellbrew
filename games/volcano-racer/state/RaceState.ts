import { CARS, CarDef } from '../config';

export interface PlayerState {
  name: string;
  isCPU: boolean;
  tile: number;
  carId: string;
  carColor: string;
  boostUnlocked: boolean;
  skipNext: boolean;
  finished: boolean;
}

function createPlayer(name: string, isCPU = false): PlayerState {
  const car: CarDef = CARS[0];
  return {
    name,
    isCPU,
    tile: 0,
    carId: car.id,
    carColor: car.color,
    boostUnlocked: false,
    skipNext: false,
    finished: false,
  };
}

export class RaceGameState {
  twoPlayer = false;
  players: PlayerState[] = [createPlayer('Player 1'), createPlayer('CPU', true)];
  currentIndex = 0;
  winnerIndex: number | null = null;

  get current(): PlayerState {
    return this.players[this.currentIndex];
  }

  configurePlayers(playerOneName: string, playerTwoName: string, twoPlayer: boolean): void {
    this.twoPlayer = twoPlayer;
    const playerOne = createPlayer(playerOneName.trim() || 'Player 1');
    const playerTwo = createPlayer(twoPlayer ? playerTwoName.trim() || 'Player 2' : 'CPU', !twoPlayer);
    this.players = [playerOne, playerTwo];
    this.resetForRace();
  }

  resetForRace(): void {
    for (const player of this.players) {
      player.tile = 0;
      player.boostUnlocked = false;
      player.skipNext = false;
      player.finished = false;
    }
    this.currentIndex = 0;
    this.winnerIndex = null;
  }

  advanceTurn(): void {
    this.currentIndex = (this.currentIndex + 1) % this.players.length;
  }
}
