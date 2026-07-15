// Ported from the standalone "Archer's Duel" HTML prototype.
// Scoped under .ad-root (classes/ids prefixed "ad-") so it can live
// inside the arcade shell without leaking into (or being clobbered by)
// the site's own styles.css or other games' cartridges.
//
// A handful of selectors from the original prototype targeted elements
// that never actually appeared in its markup (#arrowFlight, .impact-ring,
// .ornament, and the arrowFly/impactRing/scorePopup/arrowStick keyframes)
// — the arrow/impact effects were fully canvas-drawn in JS instead. Those
// are dropped here as dead weight; only @keyframes ad-targetShake survives,
// since ImpactAnimation actually triggers it.

export const ARCHER_DUEL_CSS = `
.ad-root {
  --ad-gold: #c8a84b;
  --ad-gold-light: #f0d080;
  --ad-gold-dark: #7a5c18;
  --ad-parchment: #f5ead0;
  --ad-parchment-dark: #e0c98a;
  --ad-forest: #1a3020;
  --ad-forest-mid: #2c4a35;
  --ad-forest-light: #3d6644;
  --ad-red-player: #c0392b;
  --ad-red-light: #e74c3c;
  --ad-blue-player: #1a5276;
  --ad-blue-light: #2980b9;
  --ad-ink: #1a1208;
  --ad-shadow: rgba(0,0,0,0.45);

  position: relative;
  width: 100%;
  height: 100%;
  overflow: auto;
  background: var(--ad-forest);
  font-family: 'Crimson Pro', Georgia, serif;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 0 0 40px;
  background-image:
    radial-gradient(ellipse at 20% 0%, #2d5a3a 0%, transparent 55%),
    radial-gradient(ellipse at 80% 100%, #0e1f15 0%, transparent 50%);
}
.ad-root, .ad-root * { box-sizing: border-box; margin: 0; padding: 0; }

/* ---- HEADER ---- */
.ad-header {
  width: 100%;
  text-align: center;
  padding: 22px 20px 14px;
  border-bottom: 1px solid var(--ad-gold-dark);
  background: linear-gradient(180deg, #0e1e16 0%, transparent 100%);
  position: relative;
}
.ad-header::after {
  content: '';
  display: block;
  width: 180px;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--ad-gold), transparent);
  margin: 10px auto 0;
}

.ad-h1 {
  font-family: 'Cinzel', serif;
  font-size: 2.2rem;
  font-weight: 900;
  letter-spacing: 0.15em;
  color: var(--ad-gold-light);
  text-shadow: 0 2px 12px rgba(200,168,75,0.4);
}
.ad-h1 span { color: var(--ad-gold); font-size: 0.55em; display: block; letter-spacing: 0.4em; font-weight: 400; margin-top: 2px; }

/* ---- SETUP SCREEN ---- */
.ad-setup-screen {
  width: 100%;
  max-width: 700px;
  padding: 28px 20px;
}

.ad-setup-title {
  font-family: 'Cinzel', serif;
  font-size: 1.1rem;
  color: var(--ad-gold-light);
  text-align: center;
  letter-spacing: 0.12em;
  margin-bottom: 6px;
}
.ad-setup-sub {
  color: var(--ad-parchment-dark);
  font-size: 1rem;
  font-style: italic;
  text-align: center;
  margin-bottom: 20px;
}

.ad-sprite-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 22px;
}

.ad-sprite-card {
  background: linear-gradient(160deg, #2a4030, #1a2e22);
  border: 1px solid var(--ad-gold-dark);
  border-radius: 10px;
  padding: 14px 8px 10px;
  text-align: center;
  cursor: pointer;
  transition: border-color 0.2s, transform 0.15s, box-shadow 0.2s;
}
.ad-sprite-card:hover { border-color: var(--ad-gold); transform: translateY(-3px); box-shadow: 0 8px 24px rgba(0,0,0,0.4); }
.ad-sprite-card.ad-selected { border: 2px solid var(--ad-gold-light); box-shadow: 0 0 18px rgba(200,168,75,0.35); }
.ad-sprite-card.ad-taken { opacity: 0.35; pointer-events: none; }
.ad-sprite-card svg { display: block; margin: 0 auto 8px; }
.ad-sprite-card-label {
  font-family: 'Cinzel', serif;
  font-size: 0.75rem;
  letter-spacing: 0.1em;
  color: var(--ad-gold);
}

.ad-confirm-btn {
  display: block;
  width: 100%;
  background: linear-gradient(135deg, var(--ad-gold-dark), var(--ad-gold));
  border: none;
  border-radius: 8px;
  padding: 13px;
  font-family: 'Cinzel', serif;
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: var(--ad-ink);
  cursor: pointer;
  transition: opacity 0.2s, transform 0.15s;
}
.ad-confirm-btn:disabled { opacity: 0.35; cursor: not-allowed; }
.ad-confirm-btn:not(:disabled):hover { transform: translateY(-2px); }
.ad-confirm-btn:not(:disabled):active { transform: scale(0.98); }

/* ---- GAME SCREEN ---- */
.ad-game-screen { display: none; width: 100%; max-width: 820px; padding: 16px 14px; }

/* SCOREBOARD */
.ad-scoreboard {
  display: flex;
  align-items: stretch;
  gap: 0;
  margin-bottom: 16px;
  border: 1px solid var(--ad-gold-dark);
  border-radius: 10px;
  overflow: hidden;
}
.ad-score-panel {
  flex: 1;
  padding: 12px 16px;
  position: relative;
}
.ad-score-panel.ad-student { background: linear-gradient(135deg, #2a1515, #1a2a20); border-right: 1px solid var(--ad-gold-dark); }
.ad-score-panel.ad-teacher { background: linear-gradient(135deg, #15152a, #1a2030); }
.ad-score-panel .ad-role {
  font-family: 'Cinzel', serif;
  font-size: 0.65rem;
  letter-spacing: 0.25em;
  color: var(--ad-gold-dark);
  text-transform: uppercase;
}
.ad-score-panel .ad-player-name {
  font-family: 'Cinzel', serif;
  font-size: 1rem;
  color: var(--ad-gold-light);
  margin: 2px 0 6px;
}
.ad-score-panel .ad-pts-value {
  font-family: 'Cinzel', serif;
  font-size: 2rem;
  font-weight: 900;
  color: #fff;
  line-height: 1;
}
.ad-score-panel .ad-pts-label { font-size: 0.75rem; color: var(--ad-parchment-dark); font-style: italic; }
.ad-progress-track { height: 5px; background: rgba(255,255,255,0.08); border-radius: 3px; margin-top: 8px; overflow: hidden; }
.ad-progress-fill-s { height: 5px; border-radius: 3px; background: linear-gradient(90deg, #c0392b, #e74c3c); transition: width 0.5s ease; }
.ad-progress-fill-t { height: 5px; border-radius: 3px; background: linear-gradient(90deg, #1a5276, #2980b9); transition: width 0.5s ease; }
.ad-score-panel.ad-active-turn::after {
  content: '▶ YOUR TURN';
  font-family: 'Cinzel', serif;
  font-size: 0.6rem;
  letter-spacing: 0.12em;
  color: var(--ad-gold);
  position: absolute;
  top: 10px; right: 12px;
}
.ad-score-divider {
  width: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(180deg, #1a2820, #1a2020);
  font-family: 'Cinzel', serif;
  font-size: 1.3rem;
  color: var(--ad-gold-dark);
  border-left: 1px solid var(--ad-gold-dark);
  border-right: 1px solid var(--ad-gold-dark);
}

/* ARENA */
.ad-arena-wrap {
  position: relative;
  width: 100%;
  height: 200px;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid var(--ad-gold-dark);
  margin-bottom: 14px;
  background: #d4e8c0;
}

#ad-arenaSvg {
  position: absolute;
  top: 0; left: 0;
  width: 100%;
  height: 100%;
}

/* ---- TURN BANNER ---- */
.ad-turn-banner {
  background: linear-gradient(135deg, rgba(26,48,32,0.95), rgba(26,48,32,0.8));
  border: 1px solid var(--ad-gold-dark);
  border-radius: 8px;
  padding: 9px 14px;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px;
}
.ad-turn-name {
  font-family: 'Cinzel', serif;
  font-size: 0.95rem;
  color: var(--ad-gold-light);
  letter-spacing: 0.08em;
}
.ad-turn-instruction {
  font-size: 0.9rem;
  color: var(--ad-parchment-dark);
  font-style: italic;
}

/* ---- TILES ---- */
.ad-tiles-section { margin-bottom: 14px; }
.ad-tiles-label {
  font-family: 'Cinzel', serif;
  font-size: 0.7rem;
  letter-spacing: 0.2em;
  color: var(--ad-gold-dark);
  margin-bottom: 8px;
  text-align: center;
}
.ad-tiles-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.ad-tile {
  position: relative;
  height: 90px;
  border-radius: 10px;
  cursor: pointer;
  overflow: hidden;
  border: 2px solid transparent;
  transition: transform 0.18s, box-shadow 0.18s;
}
.ad-tile:hover:not(.ad-disabled) { transform: translateY(-4px) scale(1.03); box-shadow: 0 12px 28px rgba(0,0,0,0.5); }
.ad-tile.ad-disabled { cursor: not-allowed; pointer-events: none; }

.ad-tile-face, .ad-tile-back {
  position: absolute;
  inset: 0;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  backface-visibility: hidden;
  transition: opacity 0.05s;
}

.ad-tile-1 .ad-tile-face { background: linear-gradient(145deg, #8b1a1a, #c0392b); border: 1px solid #e74c3c55; }
.ad-tile-2 .ad-tile-face { background: linear-gradient(145deg, #1a5276, #2471a3); border: 1px solid #2980b955; }
.ad-tile-3 .ad-tile-face { background: linear-gradient(145deg, #1a5c1a, #27ae60); border: 1px solid #2ecc7155; }

.ad-tile-num {
  font-family: 'Cinzel', serif;
  font-size: 2.4rem;
  font-weight: 900;
  color: rgba(255,255,255,0.25);
  line-height: 1;
}
.ad-tile-q {
  font-size: 0.7rem;
  letter-spacing: 0.2em;
  color: rgba(255,255,255,0.3);
  font-family: 'Cinzel', serif;
  margin-top: 2px;
}

.ad-tile-back {
  opacity: 0;
  pointer-events: none;
  background: linear-gradient(145deg, #2a3a20, #1e2c18);
  border: 1px solid var(--ad-gold-dark);
  padding: 8px;
}
.ad-tile-back .ad-rev-icon { font-size: 1.6rem; margin-bottom: 4px; }
.ad-tile-back .ad-rev-label { font-family: 'Cinzel', serif; font-size: 0.65rem; letter-spacing: 0.1em; color: var(--ad-gold); text-align: center; }
.ad-tile-back .ad-rev-pts {
  font-family: 'Cinzel', serif;
  font-size: 1.15rem;
  font-weight: 700;
  margin-top: 3px;
}
.ad-rev-pts.ad-pos { color: #6fcf6f; }
.ad-rev-pts.ad-neg { color: #e07070; }
.ad-rev-pts.ad-zero { color: #aaa; }

.ad-tile.ad-revealed .ad-tile-face { opacity: 0; }
.ad-tile.ad-revealed .ad-tile-back { opacity: 1; }
.ad-tile.ad-chosen { border-color: var(--ad-gold); box-shadow: 0 0 16px rgba(200,168,75,0.4); }

/* ---- RESULT BOX ---- */
#ad-resultBox {
  background: linear-gradient(135deg, rgba(20,34,24,0.97), rgba(15,24,20,0.9));
  border: 1px solid var(--ad-gold-dark);
  border-radius: 10px;
  padding: 14px 18px;
  min-height: 56px;
  font-size: 1rem;
  color: var(--ad-parchment);
  font-style: italic;
  text-align: center;
  line-height: 1.5;
  transition: border-color 0.3s;
}
#ad-resultBox.ad-hit { border-color: #6fcf6f; }
#ad-resultBox.ad-miss { border-color: #e07070; }

/* ---- WIN SCREEN ---- */
.ad-win-screen {
  display: none;
  width: 100%;
  max-width: 520px;
  padding: 40px 24px;
  text-align: center;
}
.ad-win-crown { font-size: 3rem; margin-bottom: 8px; }
.ad-win-title {
  font-family: 'Cinzel', serif;
  font-size: 2rem;
  font-weight: 900;
  color: var(--ad-gold-light);
  letter-spacing: 0.1em;
  margin-bottom: 4px;
}
.ad-win-sub { color: var(--ad-parchment-dark); font-size: 1.1rem; font-style: italic; margin-bottom: 28px; }
.ad-final-scores {
  display: flex;
  gap: 16px;
  justify-content: center;
  margin-bottom: 28px;
}
.ad-final-card {
  background: linear-gradient(160deg, #2a3a20, #1a2a18);
  border: 1px solid var(--ad-gold-dark);
  border-radius: 10px;
  padding: 18px 28px;
  min-width: 130px;
}
.ad-final-card .ad-fc-role { font-family: 'Cinzel', serif; font-size: 0.65rem; letter-spacing: 0.2em; color: var(--ad-gold-dark); }
.ad-final-card .ad-fc-name { font-family: 'Cinzel', serif; font-size: 0.95rem; color: var(--ad-gold); margin: 3px 0 8px; }
.ad-final-card .ad-fc-pts { font-family: 'Cinzel', serif; font-size: 2.2rem; font-weight: 900; color: #fff; }

.ad-play-again-btn {
  background: linear-gradient(135deg, var(--ad-gold-dark), var(--ad-gold));
  border: none; border-radius: 8px;
  padding: 13px 40px;
  font-family: 'Cinzel', serif;
  font-size: 1rem; font-weight: 700;
  letter-spacing: 0.12em; color: var(--ad-ink);
  cursor: pointer; transition: transform 0.15s;
}
.ad-play-again-btn:hover { transform: translateY(-2px); }

@keyframes ad-targetShake {
  0%,100% { transform: translateX(0); }
  20%  { transform: translateX(-5px) rotate(-2deg); }
  40%  { transform: translateX(5px) rotate(2deg); }
  60%  { transform: translateX(-3px); }
  80%  { transform: translateX(3px); }
}
`;
