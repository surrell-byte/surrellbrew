// Sidebar + stage layout: a left rail (title, stats, actions) next to a
// dedicated board stage, replacing the old header/board/footer stack so
// the board gets the full height of the cartridge to work with.
//
// Sizing stays in cqw/cqh (container query units) throughout — the
// layout scales off the console-screen's own locked-aspect container
// (see games-catalog.ts's native w/h for memory-match), never the
// page's vw/vh, so the sidebar width and card size stay proportional
// no matter how big or small the stage renders.

export const MEMORY_MATCH_CSS = `
.mm-root {
  --bg: #0f172a;
  --surface: rgba(255,255,255,.08);
  --border: rgba(255,255,255,.15);

  --primary: #3b82f6;
  --success: #10b981;
  --warning: #f59e0b;

  --radius-lg: 30px;
  --radius-md: 20px;
  --radius-sm: 14px;

  --shadow-lg: 0 20px 60px rgba(0,0,0,.35);
  --transition: 250ms ease;

  position: relative;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  overflow: hidden;

  background: var(--bg);
  color: #fff;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}
.mm-root * { box-sizing: border-box; }

/* Sidebar + stage */
.mm-layout {
  display: grid;
  grid-template-columns: 30cqw 1fr;
  gap: 2.4cqw;
  width: 100%;
  height: 100%;
  padding: 2.6cqw 3cqw;
}

.mm-sidebar {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 2.4cqh 1.8cqw;
  display: flex;
  flex-direction: column;
  gap: 1.8cqh;
  min-width: 0;
}

.mm-title-group h1 {
  margin: 0;
  font-size: clamp(15px, 2.4cqw, 24px);
  font-weight: 700;
}

.mm-title-group p {
  margin: 0.4cqh 0 0;
  font-size: clamp(10px, 1.2cqw, 13px);
  color: rgba(255,255,255,.55);
}

.mm-stat {
  padding: 1.2cqh 1.2cqw;
  background: var(--card, rgba(0,0,0,.2));
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.6cqw;
}

.mm-stat-label {
  display: flex;
  align-items: center;
  gap: 0.5cqw;
  font-size: clamp(11px, 1.2cqw, 14px);
  color: rgba(255,255,255,.65);
  white-space: nowrap;
}

.mm-stat .mm-stat-icon { font-size: clamp(13px, 1.4cqw, 16px); }

.mm-stat strong {
  font-size: clamp(13px, 1.5cqw, 17px);
  font-weight: 700;
}

.mm-sidebar-actions {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 1cqh;
}

/* Stage */
.mm-stage {
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  min-width: 0;
}

.mm-board {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.8cqw;
  width: 100%;
  height: 100%;
  align-content: center;
}

/* Cards */
.mm-card {
  aspect-ratio: 1 / 1;
  perspective: 800px;
  cursor: pointer;
}

.mm-card.mm-matched { cursor: default; }

.mm-card-inner {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transition: transform var(--transition);
}

.mm-card.mm-flipped .mm-card-inner,
.mm-card.mm-matched .mm-card-inner {
  transform: rotateY(180deg);
}

.mm-card.mm-matched .mm-card-inner {
  transform: rotateY(180deg) scale(1.06);
  opacity: 0.65;
}

.mm-card-face {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  backface-visibility: hidden;
  transition: border-color var(--transition), box-shadow var(--transition), transform var(--transition);
}

.mm-card-front {
  background: var(--surface);
  font-size: clamp(16px, 2.6cqw, 30px);
  color: rgba(255,255,255,.35);
}

.mm-card-back {
  background: rgba(59,130,246,.12);
  transform: rotateY(180deg);
  font-size: clamp(28px, 5cqw, 52px);
}

.mm-card.mm-matched .mm-card-back {
  background: rgba(16,185,129,.16);
  border-color: var(--success);
}

.mm-card:not(.mm-flipped):not(.mm-matched):hover .mm-card-face.mm-card-front {
  border-color: var(--primary);
  transform: translateY(-3%);
}

/* Buttons */
.mm-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5cqw;
  height: 6cqh;
  min-height: 36px;
  padding: 0 1.2cqw;
  background: var(--primary);
  border: 1px solid var(--primary);
  border-radius: var(--radius-sm);
  color: #fff;
  font-size: clamp(12px, 1.3cqw, 15px);
  font-weight: 700;
  cursor: pointer;
  transition: transform var(--transition), opacity var(--transition);
}

.mm-btn:hover { transform: translateY(-2px); }
.mm-btn:active { transform: translateY(0); }
.mm-btn:disabled { opacity: 0.45; cursor: default; transform: none; }

#mm-hintButton {
  background: var(--surface);
  border-color: var(--border);
}

/* Victory overlay */
.mm-victory-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2cqh;
  background: rgba(15,23,42,.85);
  backdrop-filter: blur(4px);
  border-radius: var(--radius-lg);
  z-index: 10;
  text-align: center;
  padding: 4cqw;
}

.mm-victory-overlay h2 {
  margin: 0;
  font-size: clamp(20px, 3.2cqw, 32px);
  color: var(--warning);
}

.mm-victory-overlay p {
  margin: 0;
  font-size: clamp(13px, 1.6cqw, 17px);
  color: rgba(255,255,255,.7);
}

.mm-victory-overlay .mm-btn {
  background: var(--primary);
  border-color: var(--primary);
  padding: 1.2cqh 2.4cqw;
  height: auto;
  font-size: clamp(14px, 1.6cqw, 17px);
}

.mm-hidden { display: none; }

/* Below this container width the sidebar drops above the board instead
   of squeezing beside it. */
@container (max-width: 640px) {
  .mm-layout {
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr;
    gap: 1.6cqh;
    padding: 3.4cqw;
  }
  .mm-sidebar {
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    padding: 1.6cqh 3cqw;
  }
  .mm-title-group { flex: 1 1 100%; }
  .mm-stat { flex: 1; min-width: 0; }
  .mm-sidebar-actions { flex-direction: row; margin-top: 0; }
  .mm-board { gap: 2.6cqw; }
}
`;
