#!/bin/bash
# Run this from the root of your surrellbrew repo:
#   chmod +x add-grammar-fishing-to-catalog.sh
#   ./add-grammar-fishing-to-catalog.sh
#
# Inserts the grammar-fishing entry into both site/public/games-catalog.ts
# and site/public/app.js, right after the maze-chase entry in each. This is
# why the game wasn't showing up: the build succeeded (grammar-fishing.js
# exists in site/public/games/), but neither catalog file listed it, so the
# shelf never rendered a cartridge for it.
#
# Safe to re-run: checks for the id first and skips if already present.

set -e

CATALOG_TS="site/public/games-catalog.ts"
CATALOG_JS="site/public/app.js"

if grep -q "'grammar-fishing'" "$CATALOG_TS" 2>/dev/null; then
  echo "skip: $CATALOG_TS already has grammar-fishing"
else
  # Insert right after the maze-chase block closes, matching its indentation.
  perl -0pi -e "s/(\{\n    id: 'maze-chase',.*?\n  \},\n)/\$1  {\n    id: 'grammar-fishing',\n    title: 'Grammar Fishing',\n    subtitle: 'catch the right word',\n    accent: '#2dd4bf',\n    status: 'playable',\n    native: { w: 400, h: 460 },\n    stageMaxWidth: 560,\n  },\n/s" "$CATALOG_TS"
  echo "updated: $CATALOG_TS"
fi

if grep -q "'grammar-fishing'" "$CATALOG_JS" 2>/dev/null; then
  echo "skip: $CATALOG_JS already has grammar-fishing"
else
  perl -0pi -e "s/(\{\n    id: 'maze-chase',.*?\n  \},\n)/\$1  {\n    id: 'grammar-fishing',\n    title: 'Grammar Fishing',\n    subtitle: 'catch the right word',\n    accent: '#2dd4bf',\n    status: 'playable',\n    native: { w: 400, h: 460 },\n    stageMaxWidth: 560,\n  },\n/s" "$CATALOG_JS"
  echo "updated: $CATALOG_JS"
fi

echo ""
echo "Verifying both files now mention grammar-fishing:"
grep -n "grammar-fishing" "$CATALOG_TS" "$CATALOG_JS" || echo "WARNING: insertion may have failed — check the files manually."

echo ""
echo "Now rebuild and serve:"
echo "  node scripts/build-game.mjs grammar-fishing"
echo "  npx serve site/public"
echo ""
echo "Then open the arcade, go to the shelf, and Grammar Fishing should"
echo "appear as a playable cartridge alongside Memory Match / What's Missing."
