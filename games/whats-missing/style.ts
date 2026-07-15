// Ported from the standalone "What's Missing?" HTML prototype.
// Scoped under .wm-root so it can live inside the arcade shell without
// leaking into (or being clobbered by) the site's own styles.css.
//
// Sizing: the prototype used 100vw/100vh because it was a whole browser
// page. Here it fills whatever box main.ts mounts it in (#game-mount,
// see styles.css), and every size below is expressed in cqw/cqh
// (container query units) rather than vw/vh -- so the layout scales off
// its *own container's* size, not the page's. That container is given a
// locked 8:5 aspect ratio by the arcade shell (--stage-w / --stage-h),
// which is what keeps this layout's proportions intact -- no more
// stretching to whatever leftover shape the page happened to leave -- at
// any size from a phone to a desktop monitor.

export const WHATS_MISSING_CSS = `
.wm-root {
  --wm-yellow: #ffc400;
  --wm-yellow-dark: #ff9f00;
  --wm-orange: #ff9700;
  font-family: Arial, Helvetica, sans-serif;
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: linear-gradient(to bottom, #69d7f5 0%, #8be8fa 30%, #5fb04a 100%);
  background-size: cover;
  background-position: center;
  box-sizing: border-box;
}
.wm-root * { box-sizing: border-box; }

/* HUD */
.wm-hud {
  height: 22%;
  display: grid;
  grid-template-columns: 16.25cqw 1fr 20.6cqw;
  align-items: start;
  padding: 1.5cqw 2.2cqw;
  gap: 1.6cqw;
}

.wm-score-panel,
.wm-round-panel {
  background: #fffdf3;
  border: 7px solid #ffe39a;
  border-radius: 30px;
  box-shadow: 0 8px 0 rgba(168, 111, 0, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15px;
  padding: 14px 22px;
}

.wm-score-star { font-size: clamp(28px, 3.4cqw, 55px); }

.wm-hud-label {
  display: block;
  color: #64300d;
  font-size: clamp(11px, 1.1cqw, 18px);
  font-weight: 900;
  letter-spacing: 1px;
}

.wm-score-panel strong,
.wm-round-panel strong {
  display: block;
  color: #18731b;
  font-size: clamp(20px, 2.1cqw, 34px);
}

.wm-title-area { text-align: center; }

.wm-root h1 {
  margin: 0;
  background: linear-gradient(to bottom, #ffd32b, #ffa500);
  border: 6px solid var(--wm-yellow);
  border-radius: 35px;
  padding: 15px 40px;
  color: white;
  font-size: clamp(35px, 4cqw, 65px);
  text-shadow: 0 5px 0 #e66d00;
  box-shadow: 0 8px 0 #e88b00;
}

.wm-message {
  margin: 25px 0 0;
  color: #116d23;
  font-size: clamp(18px, 1.6cqw, 28px);
  font-weight: 900;
}

.wm-hud-right {
  display: flex;
  align-items: center;
  gap: 1.25cqw;
}

.wm-round-panel { flex: 1; }

.wm-pause-button {
  width: clamp(50px, 5.3cqw, 85px);
  height: clamp(50px, 5.3cqw, 85px);
  border: 6px solid #ffbd00;
  border-radius: 50%;
  background: linear-gradient(#ffe22f, #ffa600);
  color: white;
  font-size: clamp(24px, 2.6cqw, 42px);
  font-weight: 900;
  cursor: pointer;
  box-shadow: 0 7px 0 #d98300;
}

/* Main board */
.wm-board {
  height: 50%;
  display: grid;
  grid-template-columns: 11.9cqw minmax(37.5cqw, 68.75cqw) 11.9cqw;
  justify-content: center;
  align-items: center;
  gap: 1.6cqw;
  padding: 0 1.9cqw;
}

/* Cards */
.wm-cards {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: clamp(18px, 2cqw, 35px);
}

.wm-card {
  height: min(38cqh, 390px);
  background: #fff;
  border: 12px solid var(--wm-yellow);
  border-radius: 30px;
  box-shadow: inset 0 0 0 5px var(--wm-yellow-dark), 0 10px 0 rgba(124, 97, 0, 0.18);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: clamp(75px, 8cqw, 145px);
  transition: transform 0.35s ease, opacity 0.35s ease;
}

.wm-card.wm-hide-item { transform: scale(0.75); opacity: 0; }

.wm-card.wm-missing {
  background: linear-gradient(145deg, #fff237, #ffc900);
  border-color: white;
  color: #ff5a13;
  font-size: clamp(110px, 11cqw, 190px);
  text-shadow: 0 5px 0 white;
  box-shadow: inset 0 0 0 5px white, 0 10px 0 rgba(124, 97, 0, 0.18);
}

.wm-card.wm-hint-glow {
  box-shadow: 0 0 0 12px #fff, 0 0 30px 15px #ffea00;
  transition: box-shadow 0.3s;
}

/* Side buttons */
.wm-side-controls {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 1.6cqw;
  padding-bottom: 0.6cqw;
}

.wm-side-button {
  width: 100%;
  padding: 1.4cqw 0.6cqw;
  border: 5px solid rgba(255, 255, 255, 0.3);
  border-radius: 25px;
  color: white;
  font-size: clamp(13px, 1.4cqw, 22px);
  font-weight: 900;
  cursor: pointer;
  text-shadow: 0 3px 0 rgba(0, 0, 0, 0.2);
  transition: transform 0.15s ease;
}
.wm-side-button:hover { transform: scale(1.05); }

.wm-hint-button { background: #50cc26; box-shadow: 0 8px 0 #27950d; }
.wm-replay-button { background: #20aef3; box-shadow: 0 8px 0 #087fc2; }
.wm-skip-button { background: #a93ce5; box-shadow: 0 8px 0 #7620aa; }
.wm-home-button { background: #f05248; box-shadow: 0 8px 0 #bd2923; }

/* Answer tray */
.wm-answer-tray {
  position: absolute;
  left: 50%;
  bottom: 2.5cqh;
  transform: translateX(-50%);
  width: min(950px, 65cqw);
  min-height: clamp(120px, 13cqw, 210px);
  padding: 0.9cqw 2.2cqw 1.6cqw;
  background: linear-gradient(to bottom, rgba(210, 255, 113, 0.95), rgba(133, 218, 54, 0.95));
  border: 7px solid #5aaa18;
  border-radius: 40px;
  box-shadow: 0 12px 0 rgba(46, 122, 10, 0.25);
  text-align: center;
  z-index: 10;
}

.wm-answer-tray p {
  margin: 0 0 15px;
  color: #176e15;
  font-size: clamp(15px, 1.6cqw, 25px);
  font-weight: 900;
}

.wm-answers {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1.9cqw;
}

.wm-answer-button {
  width: clamp(70px, 9.4cqw, 150px);
  height: clamp(70px, 9.4cqw, 150px);
  border: 7px solid #ffe9ad;
  border-radius: 28px;
  background: #fffdf7;
  font-size: clamp(38px, 5cqw, 80px);
  cursor: pointer;
  box-shadow: 0 7px 0 rgba(126, 97, 24, 0.25);
  transition: transform 0.2s ease;
}
.wm-answer-button:hover { transform: translateY(-5px) scale(1.05); }

.wm-answer-button.wm-correct { background: #8eff68; animation: wm-correct-pop 0.45s ease; }
.wm-answer-button.wm-wrong { background: #ff7770; animation: wm-shake 0.3s; }

/* Start button */
.wm-start-button {
  position: absolute;
  left: 50%;
  bottom: 7cqh;
  transform: translateX(-50%);
  z-index: 20;
  padding: 1.6cqw 4.4cqw;
  border: 6px solid #ffe35a;
  border-radius: 30px;
  background: linear-gradient(#ffd72a, #ff9700);
  color: white;
  font-size: clamp(18px, 1.9cqw, 30px);
  font-weight: 900;
  cursor: pointer;
  box-shadow: 0 9px 0 #d97900;
}

/* Pause overlay */
.wm-pause-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 30;
}
.wm-pause-overlay span {
  font-size: clamp(30px, 3.8cqw, 60px);
  color: white;
  background: #ff9700;
  padding: 25px 55px;
  border-radius: 30px;
  box-shadow: 0 12px 0 #b35e00;
}

.wm-hidden { display: none; }

@keyframes wm-shake {
  25% { transform: translateX(-10px); }
  50% { transform: translateX(10px); }
  75% { transform: translateX(-10px); }
}

@keyframes wm-correct-pop {
  50% { transform: scale(1.18); }
}

@container (max-width: 700px) {
  .wm-hud { grid-template-columns: 19cqw 1fr 24cqw; }
  .wm-board { grid-template-columns: 9cqw 1fr 9cqw; }
}
`;
