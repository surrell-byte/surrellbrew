import { Scene } from '../../../engine/core/Scene';
import { saveManager } from '../../../engine/framework/SaveManager';
import { CANVAS_W, CANVAS_H, BLOCK_W, BLOCK_H, BLOCK_GAP, COINS_PER_TAP } from '../config';

/**
 * Deliberately minimal — this is a real, playable loop (tap to stack a
 * coin block, watch your total grow, persisted via SaveManager) rather
 * than a placeholder screen. Enough to make "playable" true; expand with
 * spend/goals mechanics once the concept is fleshed out further.
 */
export class StackScene extends Scene {
  private coins = 0;
  private stackHeight = 0; // number of blocks tapped into existence this session

  enter() {
    const save = saveManager.load();
    this.coins = save.player.coins;
  }

  update() {
    const { pointer } = this.engine.input;
    if (pointer.justPressed) {
      this.coins += COINS_PER_TAP;
      this.stackHeight += 1;

      const save = saveManager.load();
      save.player.coins = this.coins;
      saveManager.save();
    }
  }

  draw() {
    const ctx = this.engine.renderer.ctx;

    ctx.save();
    ctx.fillStyle = '#1a1408';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.restore();

    // Coin total
    ctx.save();
    ctx.fillStyle = '#f4a531';
    ctx.textAlign = 'center';
    ctx.font = '20px sans-serif';
    ctx.fillText(`${this.coins} coins`, CANVAS_W / 2, 50);
    ctx.font = '13px sans-serif';
    ctx.fillStyle = '#c9a876';
    ctx.fillText('tap anywhere to stack a block', CANVAS_W / 2, 76);
    ctx.restore();

    // The stack, growing upward from the floor
    const floorY = CANVAS_H - 40;
    const visible = Math.min(this.stackHeight, 10); // cap what's drawn so it can't run off-screen
    for (let i = 0; i < visible; i++) {
      const x = CANVAS_W / 2 - BLOCK_W / 2;
      const y = floorY - (i + 1) * (BLOCK_H + BLOCK_GAP);
      ctx.save();
      ctx.fillStyle = i % 2 === 0 ? '#f4a531' : '#d98f2b';
      ctx.fillRect(x, y, BLOCK_W, BLOCK_H);
      ctx.strokeStyle = '#7a5c26';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, BLOCK_W, BLOCK_H);
      ctx.restore();
    }

    if (this.stackHeight > 10) {
      ctx.save();
      ctx.fillStyle = '#c9a876';
      ctx.textAlign = 'center';
      ctx.font = '11px sans-serif';
      ctx.fillText(`+${this.stackHeight - 10} more below`, CANVAS_W / 2, floorY - 10 * (BLOCK_H + BLOCK_GAP) - 8);
      ctx.restore();
    }

    // Floor line
    ctx.save();
    ctx.strokeStyle = '#7a5c26';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, floorY);
    ctx.lineTo(CANVAS_W - 20, floorY);
    ctx.stroke();
    ctx.restore();
  }

  exit() {}
}
