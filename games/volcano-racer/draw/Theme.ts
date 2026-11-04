export function drawVolcanoBackground(ctx: CanvasRenderingContext2D, height: number): void {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#35151b');
  sky.addColorStop(0.58, '#8e3928');
  sky.addColorStop(1, '#21100f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 400, height);

  ctx.fillStyle = '#f28b45';
  ctx.beginPath();
  ctx.arc(320, 82, 34, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#4b1f20';
  ctx.beginPath();
  ctx.moveTo(0, height * 0.48);
  ctx.lineTo(72, height * 0.22);
  ctx.lineTo(142, height * 0.49);
  ctx.lineTo(238, height * 0.18);
  ctx.lineTo(400, height * 0.5);
  ctx.lineTo(400, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 117, 48, 0.18)';
  ctx.fillRect(0, height * 0.52, 400, height * 0.48);
}

export function drawTitle(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  size: number
): void {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 ${size}px sans-serif`;
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(3, size / 7);
  ctx.strokeStyle = '#4a1b18';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = '#ffd25b';
  ctx.shadowColor = '#ff6b35';
  ctx.shadowBlur = 12;
  ctx.fillText(text, x, y);
  ctx.restore();
}
