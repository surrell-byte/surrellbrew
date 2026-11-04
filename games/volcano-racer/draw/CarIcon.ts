export interface CarIconOptions {
  scale?: number;
  glow?: boolean;
}

export function drawCarIcon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  options: CarIconOptions = {}
): void {
  const scale = options.scale ?? 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (options.glow) {
    ctx.shadowColor = color;
    ctx.shadowBlur = 18;
  }

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-22, 3);
  ctx.lineTo(-16, -7);
  ctx.lineTo(-7, -13);
  ctx.lineTo(10, -13);
  ctx.lineTo(19, -5);
  ctx.lineTo(23, 1);
  ctx.lineTo(22, 9);
  ctx.lineTo(-22, 9);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#292126';
  ctx.beginPath();
  ctx.moveTo(-10, -10);
  ctx.lineTo(-5, -10);
  ctx.lineTo(-5, -3);
  ctx.lineTo(-16, -3);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-2, -10);
  ctx.lineTo(8, -10);
  ctx.lineTo(14, -3);
  ctx.lineTo(-2, -3);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#1b1719';
  ctx.beginPath();
  ctx.arc(-13, 9, 5, 0, Math.PI * 2);
  ctx.arc(13, 9, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ded6c9';
  ctx.beginPath();
  ctx.arc(-13, 9, 2, 0, Math.PI * 2);
  ctx.arc(13, 9, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
