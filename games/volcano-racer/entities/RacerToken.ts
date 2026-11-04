import { Renderer } from '../../../engine/graphics/Renderer';
import { drawCarIcon } from '../draw/CarIcon';
import { tileCenter } from '../track/TrackLayout';

export class RacerToken {
  x = 0;
  y = 0;
  private targetX = 0;
  private targetY = 0;

  constructor(
    readonly name: string,
    readonly color: string,
    private laneOffset: number
  ) {}

  get moving(): boolean {
    return Math.abs(this.targetX - this.x) > 0.5 || Math.abs(this.targetY - this.y) > 0.5;
  }

  snapToTile(tile: number): void {
    const point = tileCenter(tile);
    this.x = this.targetX = point.x;
    this.y = this.targetY = point.y + this.laneOffset;
  }

  goToTile(tile: number): void {
    const point = tileCenter(tile);
    this.targetX = point.x;
    this.targetY = point.y + this.laneOffset;
  }

  update(dt: number): void {
    const amount = Math.min(1, Math.max(0, dt) * 5);
    this.x += (this.targetX - this.x) * amount;
    this.y += (this.targetY - this.y) * amount;
    if (!this.moving) {
      this.x = this.targetX;
      this.y = this.targetY;
    }
  }

  draw(renderer: Renderer): void {
    drawCarIcon(renderer.ctx, this.x, this.y, this.color, { scale: 0.55 });
  }
}
