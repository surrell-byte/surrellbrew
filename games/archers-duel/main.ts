import { ARCHER_DUEL_CSS } from './style';
import { buildArcherDuelDOM } from './markup';
import { ArcherController } from './controller';

const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700;900&family=Crimson+Pro:ital,wght@0,400;0,600;1,400&display=swap';

/**
 * Archer's Duel is a DOM/SVG/canvas cartridge — same pattern as
 * memory-match and whats-missing. The medieval look leans on Cinzel +
 * Crimson Pro, so we load those alongside the scoped stylesheet.
 */
export async function startGame(parent: HTMLElement) {
  let fontLink: HTMLLinkElement | null = document.head.querySelector(`link[href="${FONT_HREF}"]`);
  const ownsFontLink = !fontLink;
  if (!fontLink) {
    fontLink = document.createElement('link');
    fontLink.rel = 'stylesheet';
    fontLink.href = FONT_HREF;
    document.head.appendChild(fontLink);
  }

  const styleEl = document.createElement('style');
  styleEl.textContent = ARCHER_DUEL_CSS;
  document.head.appendChild(styleEl);

  const refs = buildArcherDuelDOM(parent);
  const controller = new ArcherController(refs);

  return {
    stop() {
      controller.destroy();
      refs.root.remove();
      styleEl.remove();
      if (ownsFontLink) fontLink!.remove();
    },
  };
}
