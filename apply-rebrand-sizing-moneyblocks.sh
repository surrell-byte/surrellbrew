#!/bin/bash
# Run this from the root of your surrellbrew repo:
#   chmod +x apply-rebrand-sizing-moneyblocks.sh
#   ./apply-rebrand-sizing-moneyblocks.sh
#
# Three independent changes, each backed up before editing:
#   1. Rename "Homebrew" -> "Surrellbrew" in the page title + header wordmark
#   2. Let every game's stage use more of the actual screen (bigger caps,
#      same aspect-ratio-safe logic you already have in styles.css)
#   3. Build a minimal, REAL Money Blocks game and flip it to playable —
#      previously the catalog listed it as playable-eligible but no
#      games/money-blocks folder existed at all, so clicking it would
#      have thrown "money-blocks.js does not export startGame()".
#
# Also fixes the FishingScene.ts SLOTS_Y overlap bug (3rd/4th answer
# boxes were stacking on top of each other — visible in your screenshot).

set -e

# --- 1. Rebrand -----------------------------------------------------------
cp site/public/index.html site/public/index.html.bak
sed -i.tmp 's/<title>Homebrew — an arcade built one cartridge at a time<\/title>/<title>Surrellbrew — an arcade built one cartridge at a time<\/title>/' site/public/index.html
sed -i.tmp 's/<span class="wordmark-dot"><\/span> HOMEBREW/<span class="wordmark-dot"><\/span> SURRELLBREW/' site/public/index.html
rm -f site/public/index.html.tmp
echo "updated: site/public/index.html (Homebrew -> Surrellbrew), backup at index.html.bak"

# --- 2. Bigger, still-safe stage sizing ------------------------------------
cp site/public/styles.css site/public/styles.css.bak

# Raise the viewport-fraction and default cap so games use more of a big
# screen. Still uses your existing aspect-ratio + height-fit math — this
# only changes the ceiling, not the logic.
perl -0pi -e 's/width: min\(\s*var\(--stage-max-w, 480px\),\s*92vw,\s*calc\(\(100dvh - var\(--console-chrome\)\) \* var\(--stage-w\) \/ var\(--stage-h\)\)\s*\);/width: min(\n    var(--stage-max-w, 720px),\n    96vw,\n    calc((100dvh - var(--console-chrome)) * var(--stage-w) \/ var(--stage-h))\n  );/s' site/public/styles.css

# Reclaim a bit more vertical room too (topbar/padding was budgeted at
# 260px; 200px is safer now that the console itself has less outer padding
# pressure at larger sizes).
sed -i.tmp 's/--console-chrome: 260px;/--console-chrome: 200px;/' site/public/styles.css
rm -f site/public/styles.css.tmp

echo "updated: site/public/styles.css (larger stage ceiling), backup at styles.css.bak"

# Bump the per-game stageMaxWidth caps in both catalog files so canvas
# games in particular aren't capped at 560px on a big monitor.
for f in site/public/games-catalog.ts site/public/app.js; do
  cp "$f" "$f.bak"
  sed -i.tmp \
    -e "s/stageMaxWidth: 560,/stageMaxWidth: 820,/g" \
    -e "s/stageMaxWidth: 640,/stageMaxWidth: 820,/g" \
    -e "s/stageMaxWidth: 1180,/stageMaxWidth: 1400,/g" \
    "$f"
  rm -f "$f.tmp"
  echo "updated: $f (larger stageMaxWidth caps), backup at $f.bak"
done

# --- 3. Fix the FishingScene.ts slot-overlap bug ---------------------------
FISHING=games/grammar-fishing/scenes/FishingScene.ts
if [ -f "$FISHING" ]; then
  sed -i.tmp "s/const SLOTS_Y = \[290, 345, 400, 455 - 40\];/const SLOTS_Y = [280, 330, 380, 430];/" "$FISHING"
  rm -f "$FISHING.tmp"
  echo "fixed: $FISHING (answer-slot overlap — was [290,345,400,415], now evenly spaced)"
else
  echo "warning: $FISHING not found, skipping the slot-overlap fix"
fi

# --- 4. Minimal real Money Blocks game --------------------------------------
mkdir -p games/money-blocks/scenes

if [ -f games/money-blocks/main.ts ]; then
  echo "skip: games/money-blocks already has a main.ts — not overwriting an existing game"
else

cat > games/money-blocks/config.ts << 'EOF'
export const CANVAS_W = 360;
export const CANVAS_H = 460;

export const BLOCK_W = 100;
export const BLOCK_H = 34;
export const BLOCK_GAP = 6;
export const COINS_PER_TAP = 5;
EOF
echo "created: games/money-blocks/config.ts"

cat > games/money-blocks/scenes/StackScene.ts << 'EOF'
import { Scene } from '../../../engine/core/Scene';
import { saveManager } from '../../../engine/framework/SaveManager';
import { CANVAS_W, CANVAS_H, BLOCK_W, BLOCK_H, BLOCK_GAP, COINS_PER_TAP } from '../config';

/**
 * Deliberately minimal — this is a real, playable loop (tap to stack a
 * coin block, watch your total grow, persisted via SaveManager) rather
 * than a placeholder screen. Enough to make "playable" true; expand with
 * spend/goals mechanics once the concept is fleshed out further.
 */
export class StackScene extends Scene {
  private coins = 0;
  private stackHeight = 0; // number of blocks tapped into existence this session

  enter() {
    const save = saveManager.load();
    this.coins = save.player.coins;
  }

  update() {
    const { pointer } = this.engine.input;
    if (pointer.justPressed) {
      this.coins += COINS_PER_TAP;
      this.stackHeight += 1;

      const save = saveManager.load();
      save.player.coins = this.coins;
      saveManager.save();
    }
  }

  draw() {
    const ctx = this.engine.renderer.ctx;

    ctx.save();
    ctx.fillStyle = '#1a1408';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.restore();

    // Coin total
    ctx.save();
    ctx.fillStyle = '#f4a531';
    ctx.textAlign = 'center';
    ctx.font = '20px sans-serif';
    ctx.fillText(`${this.coins} coins`, CANVAS_W / 2, 50);
    ctx.font = '13px sans-serif';
    ctx.fillStyle = '#c9a876';
    ctx.fillText('tap anywhere to stack a block', CANVAS_W / 2, 76);
    ctx.restore();

    // The stack, growing upward from the floor
    const floorY = CANVAS_H - 40;
    const visible = Math.min(this.stackHeight, 10); // cap what's drawn so it can't run off-screen
    for (let i = 0; i < visible; i++) {
      const x = CANVAS_W / 2 - BLOCK_W / 2;
      const y = floorY - (i + 1) * (BLOCK_H + BLOCK_GAP);
      ctx.save();
      ctx.fillStyle = i % 2 === 0 ? '#f4a531' : '#d98f2b';
      ctx.fillRect(x, y, BLOCK_W, BLOCK_H);
      ctx.strokeStyle = '#7a5c26';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, BLOCK_W, BLOCK_H);
      ctx.restore();
    }

    if (this.stackHeight > 10) {
      ctx.save();
      ctx.fillStyle = '#c9a876';
      ctx.textAlign = 'center';
      ctx.font = '11px sans-serif';
      ctx.fillText(`+${this.stackHeight - 10} more below`, CANVAS_W / 2, floorY - 10 * (BLOCK_H + BLOCK_GAP) - 8);
      ctx.restore();
    }

    // Floor line
    ctx.save();
    ctx.strokeStyle = '#7a5c26';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, floorY);
    ctx.lineTo(CANVAS_W - 20, floorY);
    ctx.stroke();
    ctx.restore();
  }

  exit() {}
}
EOF
echo "created: games/money-blocks/scenes/StackScene.ts"

cat > games/money-blocks/main.ts << 'EOF'
import { Engine } from '../../engine/core/Engine';
import { StackScene } from './scenes/StackScene';
import { CANVAS_W, CANVAS_H } from './config';

export async function startGame(parent: HTMLElement) {
  const engine = new Engine({
    width: CANVAS_W,
    height: CANVAS_H,
    parent,
    backgroundColor: '#1a1408',
  });

  engine.scenes.register('stack', new StackScene());
  engine.scenes.goto('stack');

  engine.start();

  return engine;
}
EOF
echo "created: games/money-blocks/main.ts"

fi

# Flip Money Blocks to playable + give it a native size in both catalog files.
# Matches the whole entry block and rewrites status/native/stageMaxWidth
# together, so we never end up with a status line missing its trailing
# comma (that line used to be the last property before the closing brace
# in app.js, so it originally had no comma at all).
for f in site/public/games-catalog.ts site/public/app.js; do
  perl -0pi -e "s/\{\n    id: 'money-blocks',\n    title: 'Money Blocks',\n    subtitle: 'stack, save, spend',\n    accent: '#f4a531',\n    status: '(?:coming-soon|playable)'.*?\n  \},/\{\n    id: 'money-blocks',\n    title: 'Money Blocks',\n    subtitle: 'stack, save, spend',\n    accent: '#f4a531',\n    status: 'playable',\n    native: { w: 360, h: 460 },\n    stageMaxWidth: 500,\n  },/s" "$f"
done
echo "updated: money-blocks flipped to status: 'playable' with a native size, in both catalog files"

echo ""
echo "Now rebuild and serve:"
echo "  node scripts/build-game.mjs money-blocks"
echo "  node scripts/build-game.mjs grammar-fishing   # picks up the slot-overlap fix"
echo "  npx serve site/public"
echo ""
echo "Hard-refresh the browser (Cmd+Shift+R) since app.js changed."
