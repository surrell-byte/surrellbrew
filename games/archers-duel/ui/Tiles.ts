import { Shot } from '../data/shots';
import { ArcherDuelRefs } from '../markup';

export class Tiles {
  constructor(
    private refs: ArcherDuelRefs,
    private onChoose: (idx: number, tileEl: HTMLElement) => void
  ) {}

  build(shots: Shot[]) {
    const row = this.refs.tilesRow;
    row.innerHTML = '';

    shots.forEach((shot, i) => {
      const tile = document.createElement('div');
      tile.className = `ad-tile ad-tile-${i + 1}`;
      tile.dataset.idx = String(i);

      const face = document.createElement('div');
      face.className = 'ad-tile-face';
      face.innerHTML = `<div class="ad-tile-num">${i + 1}</div><div class="ad-tile-q">TAP TO REVEAL</div>`;

      const back = document.createElement('div');
      back.className = 'ad-tile-back';
      back.innerHTML = `
        <div class="ad-rev-icon">${shot.icon}</div>
        <div class="ad-rev-label">${shot.label}</div>
        <div class="ad-rev-pts ad-${shot.cls}">${shot.pts > 0 ? '+' : ''}${shot.pts} pts</div>
      `;

      tile.appendChild(face);
      tile.appendChild(back);
      tile.addEventListener('click', () => this.onChoose(i, tile));
      row.appendChild(tile);
    });
  }

  reveal(tileEl: HTMLElement) {
    tileEl.classList.add('ad-revealed', 'ad-chosen');
  }

  disableAll() {
    this.refs.tilesRow.querySelectorAll('.ad-tile').forEach((t) => t.classList.add('ad-disabled'));
  }
}
