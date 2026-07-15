import { COLORS, ColorKey } from '../data/colors';

export type Facing = 'left' | 'right';

/**
 * 1:1 port of the original prototype's drawArcher(svgEl, colorKey, facing).
 * Pure rendering — no state, no DOM lookups beyond the element it's given.
 */
export class ArcherRenderer {
  static draw(svgEl: SVGElement, colorKey: ColorKey, facing: Facing) {
    const c = COLORS[colorKey];
    const flip = facing === 'left';
    const gx = flip ? 'scale(-1,1) translate(-72,0)' : '';
    svgEl.innerHTML = `<g transform="${gx}">
      <!-- legs -->
      <rect x="24" y="74" width="10" height="28" rx="5" fill="#2c2c2c"/>
      <rect x="38" y="74" width="10" height="28" rx="5" fill="#2c2c2c"/>
      <rect x="21" y="95" width="14" height="8" rx="3" fill="#1a1a1a"/>
      <rect x="37" y="95" width="14" height="8" rx="3" fill="#1a1a1a"/>
      <!-- body -->
      <rect x="22" y="44" width="28" height="34" rx="7" fill="${c.body}"/>
      <!-- arms -->
      <rect x="8"  y="46" width="11" height="20" rx="5" fill="${c.sleeve}"/>
      <rect x="53" y="46" width="11" height="20" rx="5" fill="${c.sleeve}"/>
      <!-- hands -->
      <circle cx="13" cy="67" r="5" fill="${c.skin}"/>
      <circle cx="58" cy="67" r="5" fill="${c.skin}"/>
      <!-- head -->
      <ellipse cx="36" cy="30" rx="14" ry="15" fill="${c.skin}"/>
      <!-- hair -->
      <ellipse cx="36" cy="17" rx="14" ry="8" fill="${c.hair}"/>
      <rect x="22" y="17" width="28" height="8" fill="${c.hair}"/>
      <!-- eyes -->
      <circle cx="31" cy="30" r="2" fill="#2c1a0e"/>
      <circle cx="41" cy="30" r="2" fill="#2c1a0e"/>
      <!-- bow (left arm side) -->
      <path d="M8,38 Q0,60 8,82" fill="none" stroke="${c.bow}" stroke-width="3" stroke-linecap="round"/>
      <line x1="8" y1="38" x2="8" y2="82" stroke="${c.bow}" stroke-width="1.5" stroke-dasharray="3,2" opacity="0.5"/>
      <!-- arrow nocked -->
      <line x1="8" y1="60" x2="55" y2="60" stroke="#8B6914" stroke-width="2" stroke-linecap="round"/>
      <polygon points="55,57 62,60 55,63" fill="#8B6914"/>
    </g>`;
  }
}
