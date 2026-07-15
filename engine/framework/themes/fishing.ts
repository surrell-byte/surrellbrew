import { themes, Theme } from '../ThemeManager';

const fishingTheme: Theme = {
  id: 'fishing',
  name: 'Fishing',
  background: '#0d3b4f',
  accent: '#2dd4bf',
  textColor: '#ffffff',
  objectNoun: 'fish',

  drawObject(ctx, x, y, w, h) {
    // A simple canvas-drawn fish silhouette — no image assets, matches
    // how volcano-racer draws cars/track with primitives only.
    const cx = x + w / 2;
    const cy = y + h / 2;
    const bodyW = w * 0.55;
    const bodyH = h * 0.6;

    ctx.save();
    ctx.fillStyle = 'rgba(45,212,191,0.25)';
    ctx.strokeStyle = '#2dd4bf';
    ctx.lineWidth = 2;

    // Body
    ctx.beginPath();
    ctx.ellipse(cx - w * 0.05, cy, bodyW / 2, bodyH / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tail
    const tailX = cx - w * 0.05 - bodyW / 2;
    ctx.beginPath();
    ctx.moveTo(tailX, cy);
    ctx.lineTo(tailX - 12, cy - 10);
    ctx.lineTo(tailX - 12, cy + 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  },
};

themes.register(fishingTheme);
