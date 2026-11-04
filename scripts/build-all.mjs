import { execSync } from "node:child_process";

const games = [
  "archers-duel",
  "grammar-fishing",
  "maze-chase",
  "memory-match",
  "money-blocks",
  "volcano-racer",
  "whats-missing",
  "block-fight",
  "pac-man"
];

for (const game of games) {
  console.log(`Building ${game}...`);
  execSync(`node scripts/build-game.mjs ${game}`, {
    stdio: "inherit",
  });
}

console.log("✅ All games built.");