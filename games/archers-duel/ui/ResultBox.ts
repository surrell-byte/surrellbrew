import { ArcherDuelRefs } from '../markup';

export type ResultTone = '' | 'ad-hit' | 'ad-miss';

export class ResultBox {
  constructor(private refs: ArcherDuelRefs) {}

  set(text: string, tone: ResultTone = '') {
    this.refs.resultBox.textContent = text;
    this.refs.resultBox.className = tone;
  }
}
