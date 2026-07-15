import { GAME_CONFIG } from '../config';
import { ImpactAnimation } from './ImpactAnimation';

export interface ArrowAnimationOptions {
  canvas: HTMLCanvasElement;
  wrap: HTMLElement;
  targetSvg: SVGElement;
  archerLeft: boolean;
  pts: number;
  onComplete: () => void;
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}
function easeOut(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * 1:1 port of the original prototype's animateArrow(pts, cb). Draws the
 * arrow's flight on a canvas overlay, then hands off to ImpactAnimation
 * for the ring burst + target shake before resolving.
 */
export class ArrowAnimation {
  static play(opts: ArrowAnimationOptions) {
    const { canvas, wrap, targetSvg, archerLeft, pts, onComplete } = opts;
    const W = wrap.offsetWidth || GAME_CONFIG.arenaWidthFallback;
    const H = GAME_CONFIG.arenaHeight;
    canvas.width = W;
    canvas.height = H;

    const startX = archerLeft ? 60 : W - 230;
    const startY = 100;
    const targetX = W - 110;
    const targetY = 85;

    let endX: number, endY: number;
    if (pts > 0) {
      endX = targetX;
      endY = targetY + Math.floor(Math.random() * 20 - 10);
    } else if (pts === 0) {
      endX = targetX + 30;
      endY = targetY - 20;
    } else {
      endX = targetX + 60 + Math.random() * 40;
      endY = targetY - 30 - Math.random() * 20;
    }

    const duration = GAME_CONFIG.arrowFlightDuration;
    const start = performance.now();
    const ctx = canvas.getContext('2d')!;

    function drawArrowShape(x: number, y: number, angle: number) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      // shaft
      ctx.beginPath();
      ctx.moveTo(-22, 0);
      ctx.lineTo(10, 0);
      ctx.strokeStyle = '#8B6914';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.stroke();
      // tip
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.lineTo(18, -3);
      ctx.lineTo(22, 0);
      ctx.lineTo(18, 3);
      ctx.closePath();
      ctx.fillStyle = '#c0a030';
      ctx.fill();
      // fletching
      ctx.beginPath();
      ctx.moveTo(-22, 0);
      ctx.lineTo(-16, -5);
      ctx.lineTo(-14, 0);
      ctx.lineTo(-16, 5);
      ctx.closePath();
      ctx.fillStyle = pts >= 0 ? '#c0392b' : '#555';
      ctx.fill();
      ctx.restore();
    }

    function frame(now: number) {
      const elapsed = now - start;
      const raw = Math.min(elapsed / duration, 1);
      const t = easeOut(raw);

      ctx.clearRect(0, 0, W, H);

      if (raw < 1) {
        const x = lerp(startX, endX, t);
        const arcY = startY - Math.sin(raw * Math.PI) * 28;
        const y = lerp(startY, endY, t) + (arcY - startY) * (1 - t);

        const dx = endX - startX;
        const dy = endY - startY;
        const angle = Math.atan2(dy, dx);
        drawArrowShape(x, y, angle);
        requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, W, H);
        if (pts > 0) {
          drawArrowShape(endX - 8, endY, 0);
          ImpactAnimation.trigger(canvas, endX, endY, pts, targetSvg);
        }
        setTimeout(
          () => {
            ctx.clearRect(0, 0, W, H);
            onComplete();
          },
          pts > 0 ? GAME_CONFIG.arrowHitPause : GAME_CONFIG.arrowMissPause
        );
      }
    }
    requestAnimationFrame(frame);
  }
}
