import { Renderer } from '../graphics/Renderer';
import { Random } from '../utils/Random';

interface Particle {
  x: number; y: number;
  vx: number; vy: number;
  life: number; maxLife: number;
  sprite: string;
  scale: number;
  alpha: number;
}

export interface EmitOptions {
  count?: number;
  speed?: [number, number];
  life?: [number, number];
  scale?: [number, number];
  spread?: number; // radians, full circle = Math.PI*2
  angle?: number;  // base direction
}

/**
 * One reusable particle system used for fire, smoke, dust, coins,
 * stars, confetti, lava splash, snow, rain - every game shares this.
 */
export class ParticleSystem {
  private particles: Particle[] = [];

  emit(x: number, y: number, sprite: string, opts: EmitOptions = {}) {
    const count = opts.count ?? 10;
    const [minSpeed, maxSpeed] = opts.speed ?? [50, 150];
    const [minLife, maxLife] = opts.life ?? [0.5, 1];
    const [minScale, maxScale] = opts.scale ?? [0.5, 1];
    const spread = opts.spread ?? Math.PI * 2;
    const baseAngle = opts.angle ?? 0;

    for (let i = 0; i < count; i++) {
      const angle = baseAngle + Random.float(-spread / 2, spread / 2);
      const speed = Random.float(minSpeed, maxSpeed);
      const life = Random.float(minLife, maxLife);
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life, maxLife: life,
        sprite,
        scale: Random.float(minScale, maxScale),
        alpha: 1,
      });
    }
  }

  update(dt: number) {
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      p.alpha = Math.max(0, p.life / p.maxLife);
    }
    this.particles = this.particles.filter((p) => p.life > 0);
  }

  draw(renderer: Renderer) {
    for (const p of this.particles) {
      renderer.draw(p.sprite, p.x, p.y, { scale: p.scale, alpha: p.alpha });
    }
  }

  clear() {
    this.particles = [];
  }

  get count() {
    return this.particles.length;
  }
}
