import { COLORS, COLOR_KEYS, ColorKey } from '../data/colors';
import { ArcherRenderer } from '../animation/ArcherRenderer';
import { ArcherDuelRefs } from '../markup';

export class SetupScreen {
  constructor(
    private refs: ArcherDuelRefs,
    private onSelect: (key: ColorKey) => void
  ) {}

  /** Rebuilds the 4-color grid. Colors already taken by the student are disabled during step 1. */
  build(setupStep: 0 | 1, takenStudentColor: ColorKey | null) {
    const grid = this.refs.spriteGrid;
    grid.innerHTML = '';

    COLOR_KEYS.forEach((k) => {
      const card = document.createElement('div');
      card.className = 'ad-sprite-card';
      card.dataset.color = k;

      const taken = setupStep === 1 && k === takenStudentColor;
      if (taken) card.classList.add('ad-taken');

      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('width', '72');
      svg.setAttribute('height', '100');
      svg.setAttribute('viewBox', '0 0 72 110');
      card.appendChild(svg);
      ArcherRenderer.draw(svg, k, 'right');

      const label = document.createElement('div');
      label.className = 'ad-sprite-card-label';
      label.textContent = COLORS[k].name;
      card.appendChild(label);

      if (!taken) {
        card.addEventListener('click', () => this.onSelect(k));
      }
      grid.appendChild(card);
    });
  }

  markSelected(key: ColorKey) {
    this.refs.spriteGrid.querySelectorAll('.ad-sprite-card').forEach((c) => {
      c.classList.toggle('ad-selected', (c as HTMLElement).dataset.color === key);
    });
    this.refs.confirmBtn.disabled = false;
  }

  setStep(title: string, sub: string) {
    this.refs.setupTitle.textContent = title;
    this.refs.setupSub.textContent = sub;
    this.refs.confirmBtn.disabled = true;
  }
}
