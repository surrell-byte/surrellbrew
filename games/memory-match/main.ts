import { MEMORY_MATCH_CSS } from './style';
import { buildMemoryMatchDOM } from './markup';
import { MemoryMatchController } from './controller';

/**
 * Memory Match is now a DOM/CSS cartridge rather than a canvas one —
 * ported from the original HTML mockup so the glassmorphic header/
 * stats/board/footer layout could come across almost unchanged (see
 * style.ts). It still honors the same shell contract as canvas games:
 * startGame(parent) resolves to something with a stop().
 */
export async function startGame(parent: HTMLElement) {
  const styleEl = document.createElement('style');
  styleEl.textContent = MEMORY_MATCH_CSS;
  document.head.appendChild(styleEl);

  const refs = buildMemoryMatchDOM(parent);
  const controller = new MemoryMatchController(refs);

  return {
    stop() {
      controller.destroy();
      refs.root.remove();
      styleEl.remove();
    },
  };
}
