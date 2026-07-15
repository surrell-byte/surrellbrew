/**
 * 1:1 port of the original prototype's triggerImpact(x, y, pts).
 * Draws the expanding ring burst on the shared arrow canvas (redrawing
 * the stuck arrow each frame, same as the original) and re-triggers the
 * target's CSS shake animation.
 */
export class ImpactAnimation {
  static trigger(
    canvas: HTMLCanvasElement,
    x: number,
    y: number,
    pts: number,
    targetSvg: SVGElement
  ) {
    const ctx = canvas.getContext('2d')!;
    const ringStart = performance.now();
    const ringDur = 700;
    const color = pts >= 40 ? '#f0d080' : pts >= 25 ? '#ffcc44' : '#ff8844';

    function ringFrame(now: number) {
      const t = Math.min((now - ringStart) / ringDur, 1);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // stuck arrow
      ctx.save();
      ctx.translate(x - 8, y);
      ctx.beginPath();
      ctx.moveTo(-22, 0);
      ctx.lineTo(10, 0);
      ctx.strokeStyle = '#8B6914';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.lineTo(18, -3);
      ctx.lineTo(22, 0);
      ctx.lineTo(18, 3);
      ctx.closePath();
      ctx.fillStyle = '#c0a030';
      ctx.fill();
      ctx.restore();

      // ring 1
      ctx.save();
      const r1 = t * 45;
      ctx.globalAlpha = (1 - t) * 0.8;
      ctx.beginPath();
      ctx.arc(x, y, r1, 0, Math.PI * 2);
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();

      // ring 2 (delayed)
      if (t > 0.2) {
        const t2 = (t - 0.2) / 0.8;
        const r2 = t2 * 30;
        ctx.save();
        ctx.globalAlpha = (1 - t2) * 0.6;
        ctx.beginPath();
        ctx.arc(x, y, r2, 0, Math.PI * 2);
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      if (t < 1) requestAnimationFrame(ringFrame);
    }
    requestAnimationFrame(ringFrame);

    // Shake the target SVG
    const el = targetSvg as unknown as HTMLElement;
    el.style.animation = 'none';
    void el.offsetWidth;
    el.style.animation = 'ad-targetShake 0.5s ease';
  }
}
