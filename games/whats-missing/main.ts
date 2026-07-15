import { WHATS_MISSING_CSS } from './style';
import { buildWhatsMissingDOM } from './markup';
import { WhatsMissingController } from './controller';

/**
 * "What's Missing?" is a DOM/CSS cartridge rather than a canvas one —
 * the memory-card layout, HUD, and buttons are all real elements so the
 * original prototype's CSS could be ported over almost unchanged (see
 * style.ts). It still honors the same shell contract as the canvas
 * games: startGame(parent) resolves to something with a stop().
 */
export async function startGame(parent: HTMLElement) {
  const styleEl = document.createElement('style');
  styleEl.textContent = WHATS_MISSING_CSS;
  document.head.appendChild(styleEl);

  const refs = buildWhatsMissingDOM(parent);
  const controller = new WhatsMissingController(refs);

  return {
    stop() {
      controller.destroy();
      refs.root.remove();
      styleEl.remove();
    },
  };
}
