import { themes, Theme } from '../ThemeManager';

const spaceTheme: Theme = {
  id: 'space',
  name: 'Space',
  background: '#0a0a2a',
  accent: '#a78bfa',
  textColor: '#ffffff',
  objectNoun: 'ship',

  drawObject(ctx, x, y, w, h) {
    // Same gameplay, different silhouette — a simple UFO instead of a fish.
    const cx = x + w / 2;
    const cy = y + h / 2;
    const bodyW = w * 0.45;

    ctx.save();
    ctx.fillStyle = 'rgba(167,139,250,0.25)';
    ctx.strokeStyle = '#a78bfa';
    ctx.lineWidth = 2;

    // Saucer body
    ctx.beginPath();
    ctx.ellipse(cx, cy, bodyW / 2, bodyW / 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Dome
    ctx.beginPath();
    ctx.ellipse(cx, cy - bodyW / 6, bodyW / 4, bodyW / 6, 0, Math.PI, 0);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  },
};

themes.register(spaceTheme);
