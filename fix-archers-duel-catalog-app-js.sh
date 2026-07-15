#!/bin/bash
set -e

# Follow-up fix: games-catalog.ts is only used by the TS/build tooling.
# The live site actually loads its game list from site/public/app.js's
# own plain-object `catalog` array. This adds the archers-duel entry
# there too, so it actually shows up in the arcade.
#
# Run from the surrellbrew project root.

echo "Registering archers-duel in site/public/app.js..."
python3 << 'PYEOF'
path = "site/public/app.js"
with open(path) as f:
    content = f.read()

assert "id: 'archers-duel'" not in content, "archers-duel is already registered in app.js -- skipping to avoid a duplicate entry"
assert "id: 'volcano-racer'" in content, "expected to find the volcano-racer entry to insert before -- app.js may have changed shape"

entry = '''  {
    id: 'archers-duel',
    title: "Archer's Duel",
    subtitle: 'first to 200 wins the range',
    accent: '#c8a84b',
    status: 'playable',
    native: { w: 82, h: 62 },
    stageMaxWidth: 820,
  },
'''

marker = "  {\n    id: 'volcano-racer',"
assert marker in content, "could not find the exact volcano-racer block start to anchor the insert"

content = content.replace(marker, entry + marker, 1)

with open(path, "w") as f:
    f.write(content)

print("Inserted archers-duel entry into app.js")
PYEOF

echo ""
echo "Done. Refresh the site (hard-refresh / clear cache if it's still cached) and Archer's Duel should appear."
