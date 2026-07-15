# Engine v2

A lightweight, reusable 2D game engine — matches the ~20-file architecture you sketched out.
Built in TypeScript, zero external runtime dependencies (Canvas 2D API only).

## Try it now

Open `dist/index.html` in a browser (or serve the `dist/` folder with any static
server) to play the included **Memory Match** demo, built entirely on top of the engine.

```
cd dist && python3 -m http.server 8000
# then open http://localhost:8000
```

## Structure

```
engine/
  core/        Engine.ts, GameLoop.ts, Scene.ts, SceneManager.ts
  rendering/   Canvas.ts, Renderer.ts, SpriteRenderer.ts, SpriteSheet.ts, Camera.ts, AnimationPlayer.ts
  entities/    Entity.ts, Player.ts, NPC.ts
  input/       Input.ts
  audio/       AudioManager.ts
  particles/   ParticleSystem.ts
  physics/     Collision.ts
  ui/          UIManager.ts
  utils/       Random.ts, Math.ts

games/
  memory-match/     the included example game
    Game.ts          entry point — creates the Engine, loads assets, starts the loop
    Card.ts          the one entity type this game needs
    scenes/          BoardScene.ts, VictoryScene.ts
    data/            cards.ts — the actual "content" of the game
    assets/          sheet.svg (art) + sheet.json (atlas)
```

## The pipeline

Every frame, `Engine.tick()` runs:

```
Input -> Scene.update() (your game logic + physics + anim triggers)
      -> Camera.update() + Canvas.clear()
      -> Scene.draw() (sprites)
      -> Particles.update() + draw()
      -> UI.draw()
      -> Input.endFrame()
```

## Building a new game

1. Make a `games/your-game/` folder with the same shape as `memory-match/`.
2. Draw or export a sprite sheet image + a matching JSON atlas (`{x,y,w,h}` per name).
3. In `Game.ts`, create an `Engine`, register the sheet, register your `Scene`s, `goto()` the first one, call `engine.start()`.
4. Everything else — rendering, animation, particles, audio, input, UI — is already there.
   Extend `Entity` for game objects, extend `Scene` for screens, and put your actual game
   *content* (levels, characters, cards, tracks) in a `data/` folder as plain arrays/objects,
   the same way `data/cards.ts` works here.

## Build tooling

`package.json` has a `build` script using esbuild:

```
npm install
npm run build
```

This bundles `games/<name>/Game.ts` into a single ESM file. Swap the entry point to
build a different game. No bundler config beyond esbuild is required — the engine
has no dependencies of its own.

## Notes on the demo

The Memory Match sprite sheet (`sheet.svg`) is a simple placeholder — geometric
shapes standing in for real art — so the engine and pipeline could be demonstrated
end-to-end without needing actual game assets. Swap in a real PNG sprite sheet
(same `{name: {x,y,w,h}}` JSON atlas shape) and everything else keeps working
unchanged, since `SpriteSheet` and `SpriteRenderer` don't care what the image is.
