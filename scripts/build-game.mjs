import { build } from "esbuild";

const game = process.argv[2];

if (!game) {
  console.error(
    "Usage: npm run build-game -- <game-name>"
  );
  process.exit(1);
}

const entry = `games/${game}/main.ts`;

const output = `site/public/games/${game}.js`;

console.log(`Building ${game}...`);

await build({
  entryPoints: [entry],
  bundle: true,
  outfile: output,
  format: "esm",
  loader: {
    ".json": "json"
  }
});

console.log(`Done: ${output}`);
