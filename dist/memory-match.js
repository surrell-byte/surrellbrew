// engine/core/GameLoop.ts
var GameLoop = class {
  // clamp huge frame gaps (tab switches, etc.)
  constructor(onTick) {
    this.onTick = onTick;
    this.running = false;
    this.lastTime = 0;
    this.rafHandle = 0;
    this.maxDt = 1 / 20;
  }
  start() {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    const frame = (time) => {
      if (!this.running) return;
      const dt = Math.min((time - this.lastTime) / 1e3, this.maxDt);
      this.lastTime = time;
      this.onTick(dt);
      this.rafHandle = requestAnimationFrame(frame);
    };
    this.rafHandle = requestAnimationFrame(frame);
  }
  stop() {
    this.running = false;
    cancelAnimationFrame(this.rafHandle);
  }
};

// engine/core/SceneManager.ts
var SceneManager = class {
  constructor(engine) {
    this.engine = engine;
    this.current = null;
    this.scenes = /* @__PURE__ */ new Map();
  }
  register(name, scene) {
    scene.init(this.engine);
    this.scenes.set(name, scene);
  }
  goto(name) {
    const next = this.scenes.get(name);
    if (!next) throw new Error(`Scene "${name}" not registered`);
    this.current?.exit();
    this.current = next;
    this.current.enter();
  }
  update(dt) {
    this.current?.update(dt);
  }
  draw() {
    this.current?.draw();
  }
};

// engine/graphics/Canvas.ts
var Canvas = class {
  constructor(width, height, parent = document.body) {
    this.el = document.createElement("canvas");
    this.el.width = width;
    this.el.height = height;
    const ctx = this.el.getContext("2d");
    if (!ctx) throw new Error("2D context not supported");
    this.ctx = ctx;
    this.ctx.imageSmoothingEnabled = false;
    parent.appendChild(this.el);
  }
  get width() {
    return this.el.width;
  }
  get height() {
    return this.el.height;
  }
  clear(color = "#000000") {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(0, 0, this.width, this.height);
  }
};

// engine/utils/Math.ts
function lerp(a, b, t) {
  return a + (b - a) * t;
}

// engine/graphics/Camera.ts
var Camera = class {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.zoom = 1;
    this.target = null;
    this.followSpeed = 0.1;
  }
  follow(target, speed = 0.1) {
    this.target = target;
    this.followSpeed = speed;
  }
  unfollow() {
    this.target = null;
  }
  update() {
    if (this.target) {
      this.x = lerp(this.x, this.target.x, this.followSpeed);
      this.y = lerp(this.y, this.target.y, this.followSpeed);
    }
  }
  worldToScreen(x, y) {
    return { x: (x - this.x) * this.zoom, y: (y - this.y) * this.zoom };
  }
};

// engine/graphics/SpriteRenderer.ts
var SpriteRenderer = class {
  constructor(canvas, camera) {
    this.canvas = canvas;
    this.camera = camera;
    this.sheets = [];
  }
  registerSheet(sheet) {
    this.sheets.push(sheet);
  }
  findSheet(name) {
    for (const sheet of this.sheets) {
      if (sheet.isLoaded() && this.hasSprite(sheet, name)) return sheet;
      if (this.hasSprite(sheet, name)) return sheet;
    }
    throw new Error(`No registered sprite sheet contains "${name}"`);
  }
  hasSprite(sheet, name) {
    try {
      sheet.getFrame(name);
      return true;
    } catch {
      return false;
    }
  }
  draw(name, worldX, worldY, opts = {}) {
    const sheet = this.findSheet(name);
    const frame = sheet.getFrame(name);
    const { x, y } = this.camera.worldToScreen(worldX, worldY);
    const scale = (opts.scale ?? 1) * this.camera.zoom;
    const ctx = this.canvas.ctx;
    ctx.save();
    ctx.globalAlpha = opts.alpha ?? 1;
    ctx.translate(x, y);
    if (opts.rotation) ctx.rotate(opts.rotation);
    ctx.scale((opts.flipX ? -1 : 1) * scale, (opts.flipY ? -1 : 1) * scale);
    ctx.drawImage(
      sheet.image,
      frame.x,
      frame.y,
      frame.w,
      frame.h,
      -frame.w / 2,
      -frame.h / 2,
      frame.w,
      frame.h
    );
    ctx.restore();
  }
  /** Draw at an explicit screen position, ignoring the camera (useful for UI overlays). */
  drawScreen(name, screenX, screenY, opts = {}) {
    const sheet = this.findSheet(name);
    const frame = sheet.getFrame(name);
    const scale = opts.scale ?? 1;
    const ctx = this.canvas.ctx;
    ctx.save();
    ctx.globalAlpha = opts.alpha ?? 1;
    ctx.translate(screenX, screenY);
    if (opts.rotation) ctx.rotate(opts.rotation);
    ctx.scale((opts.flipX ? -1 : 1) * scale, (opts.flipY ? -1 : 1) * scale);
    ctx.drawImage(
      sheet.image,
      frame.x,
      frame.y,
      frame.w,
      frame.h,
      -frame.w / 2,
      -frame.h / 2,
      frame.w,
      frame.h
    );
    ctx.restore();
  }
};

// engine/graphics/Renderer.ts
var Renderer = class {
  constructor(width, height, parent) {
    this.canvas = new Canvas(width, height, parent);
    this.camera = new Camera();
    this.sprites = new SpriteRenderer(this.canvas, this.camera);
    this.draw = this.sprites.draw.bind(this.sprites);
    this.drawScreen = this.sprites.drawScreen.bind(this.sprites);
  }
  registerSheet(sheet) {
    this.sprites.registerSheet(sheet);
  }
  beginFrame(backgroundColor = "#000000") {
    this.camera.update();
    this.canvas.clear(backgroundColor);
  }
  get ctx() {
    return this.canvas.ctx;
  }
};

// engine/input/Input.ts
var Input = class {
  constructor(canvas) {
    this.canvas = canvas;
    this.keysDown = /* @__PURE__ */ new Set();
    this.keysPressed = /* @__PURE__ */ new Set();
    this.keysReleased = /* @__PURE__ */ new Set();
    this.pointer = { x: 0, y: 0, down: false, justPressed: false, justReleased: false };
    window.addEventListener("keydown", (e) => {
      if (!this.keysDown.has(e.code)) this.keysPressed.add(e.code);
      this.keysDown.add(e.code);
    });
    window.addEventListener("keyup", (e) => {
      this.keysDown.delete(e.code);
      this.keysReleased.add(e.code);
    });
    canvas.addEventListener("mousedown", (e) => this.setPointerDown(e.offsetX, e.offsetY));
    canvas.addEventListener("mousemove", (e) => this.setPointerMove(e.offsetX, e.offsetY));
    window.addEventListener("mouseup", () => this.setPointerUp());
    canvas.addEventListener("touchstart", (e) => {
      const rect = canvas.getBoundingClientRect();
      const t = e.touches[0];
      this.setPointerDown(t.clientX - rect.left, t.clientY - rect.top);
    }, { passive: true });
    canvas.addEventListener("touchmove", (e) => {
      const rect = canvas.getBoundingClientRect();
      const t = e.touches[0];
      this.setPointerMove(t.clientX - rect.left, t.clientY - rect.top);
    }, { passive: true });
    canvas.addEventListener("touchend", () => this.setPointerUp());
  }
  setPointerDown(x, y) {
    this.pointer.x = x;
    this.pointer.y = y;
    if (!this.pointer.down) this.pointer.justPressed = true;
    this.pointer.down = true;
  }
  setPointerMove(x, y) {
    this.pointer.x = x;
    this.pointer.y = y;
  }
  setPointerUp() {
    if (this.pointer.down) this.pointer.justReleased = true;
    this.pointer.down = false;
  }
  isDown(code) {
    return this.keysDown.has(code);
  }
  isPressed(code) {
    return this.keysPressed.has(code);
  }
  isReleased(code) {
    return this.keysReleased.has(code);
  }
  /** Call once per frame, after all game update logic has read input. */
  endFrame() {
    this.keysPressed.clear();
    this.keysReleased.clear();
    this.pointer.justPressed = false;
    this.pointer.justReleased = false;
  }
};

// engine/audio/AudioManager.ts
var AudioManager = class {
  constructor() {
    this.music = null;
    this.sfxCache = /* @__PURE__ */ new Map();
    this.musicVolume = 0.6;
    this.sfxVolume = 0.8;
    this.muted = false;
  }
  playMusic(src, loop = true) {
    this.stopMusic();
    this.music = new Audio(src);
    this.music.loop = loop;
    this.music.volume = this.muted ? 0 : this.musicVolume;
    this.music.play().catch(() => {
    });
  }
  stopMusic() {
    if (this.music) {
      this.music.pause();
      this.music = null;
    }
  }
  fadeMusic(toVolume, durationMs = 1e3) {
    if (!this.music) return;
    const start = this.music.volume;
    const startTime = performance.now();
    const step = () => {
      if (!this.music) return;
      const t = Math.min(1, (performance.now() - startTime) / durationMs);
      this.music.volume = this.muted ? 0 : start + (toVolume - start) * t;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  playSFX(src) {
    if (this.muted) return;
    let base = this.sfxCache.get(src);
    if (!base) {
      base = new Audio(src);
      this.sfxCache.set(src, base);
    }
    const instance = base.cloneNode(true);
    instance.volume = this.sfxVolume;
    instance.play().catch(() => {
    });
  }
  setMuted(muted) {
    this.muted = muted;
    if (this.music) this.music.volume = muted ? 0 : this.musicVolume;
  }
  stop() {
    this.stopMusic();
  }
};

// engine/utils/Random.ts
var Random = class _Random {
  static float(min, max) {
    return min + Math.random() * (max - min);
  }
  static int(min, max) {
    return Math.floor(_Random.float(min, max + 1));
  }
  static pick(arr) {
    return arr[_Random.int(0, arr.length - 1)];
  }
  static shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  static chance(probability) {
    return Math.random() < probability;
  }
};

// engine/particles/ParticleSystem.ts
var ParticleSystem = class {
  constructor() {
    this.particles = [];
  }
  emit(x, y, sprite, opts = {}) {
    const count = opts.count ?? 10;
    const [minSpeed, maxSpeed] = opts.speed ?? [50, 150];
    const [minLife, maxLife] = opts.life ?? [0.5, 1];
    const [minScale, maxScale] = opts.scale ?? [0.5, 1];
    const spread = opts.spread ?? Math.PI * 2;
    const baseAngle = opts.angle ?? 0;
    for (let i = 0; i < count; i++) {
      const angle = baseAngle + Random.float(-spread / 2, spread / 2);
      const speed = Random.float(minSpeed, maxSpeed);
      const life = Random.float(minLife, maxLife);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life,
        maxLife: life,
        sprite,
        scale: Random.float(minScale, maxScale),
        alpha: 1
      });
    }
  }
  update(dt) {
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      p.alpha = Math.max(0, p.life / p.maxLife);
    }
    this.particles = this.particles.filter((p) => p.life > 0);
  }
  draw(renderer) {
    for (const p of this.particles) {
      renderer.draw(p.sprite, p.x, p.y, { scale: p.scale, alpha: p.alpha });
    }
  }
  clear() {
    this.particles = [];
  }
  get count() {
    return this.particles.length;
  }
};

// engine/ui/UIManager.ts
var UIManager = class {
  constructor() {
    this.buttons = [];
    this.texts = [];
  }
  addButton(button) {
    this.buttons.push(button);
  }
  clearButtons() {
    this.buttons = [];
  }
  text(x, y, text, color = "#ffffff", font = "20px sans-serif") {
    this.texts.push({ x, y, text, color, font });
  }
  handleInput(input) {
    if (!input.pointer.justPressed) return;
    for (const b of this.buttons) {
      const { x, y } = input.pointer;
      if (x > b.x && x < b.x + b.width && y > b.y && y < b.y + b.height) {
        b.onClick();
      }
    }
  }
  draw(renderer) {
    const ctx = renderer.ctx;
    for (const b of this.buttons) {
      ctx.save();
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(b.x, b.y, b.width, b.height);
      ctx.strokeStyle = "#ffffff";
      ctx.strokeRect(b.x, b.y, b.width, b.height);
      ctx.fillStyle = "#ffffff";
      ctx.font = "18px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(b.label, b.x + b.width / 2, b.y + b.height / 2);
      ctx.restore();
    }
    for (const t of this.texts) {
      ctx.save();
      ctx.fillStyle = t.color;
      ctx.font = t.font;
      ctx.fillText(t.text, t.x, t.y);
      ctx.restore();
    }
    this.texts = [];
  }
};

// engine/core/Engine.ts
var Engine = class {
  constructor(config) {
    this.renderer = new Renderer(config.width, config.height, config.parent);
    this.input = new Input(this.renderer.canvas.el);
    this.audio = new AudioManager();
    this.particles = new ParticleSystem();
    this.ui = new UIManager();
    this.scenes = new SceneManager(this);
    this.backgroundColor = config.backgroundColor ?? "#000000";
    this.loop = new GameLoop((dt) => this.tick(dt));
  }
  tick(dt) {
    this.scenes.update(dt);
    this.ui.handleInput(this.input);
    this.renderer.beginFrame(this.backgroundColor);
    this.scenes.draw();
    this.particles.update(dt);
    this.particles.draw(this.renderer);
    this.ui.draw(this.renderer);
    this.input.endFrame();
  }
  start() {
    this.loop.start();
  }
  stop() {
    this.loop.stop();
  }
};

// engine/graphics/SpriteSheet.ts
var SpriteSheet = class {
  constructor(json) {
    this.loaded = false;
    this.sprites = json.sprites;
    this.animations = json.animations ?? {};
    this.image = new Image();
    this.loadPromise = new Promise((resolve, reject) => {
      this.image.onload = () => {
        this.loaded = true;
        resolve();
      };
      this.image.onerror = reject;
    });
    this.image.src = json.image;
  }
  async ready() {
    return this.loadPromise;
  }
  isLoaded() {
    return this.loaded;
  }
  getFrame(name) {
    const frame = this.sprites[name];
    if (!frame) throw new Error(`Sprite "${name}" not found in sprite sheet`);
    return frame;
  }
  getAnimationFrames(name) {
    return this.animations[name] ?? [name];
  }
};

// engine/core/Scene.ts
var Scene = class {
  /** Called once by SceneManager right before this scene becomes active. */
  init(engine) {
    this.engine = engine;
  }
  enter() {
  }
  update(_dt) {
  }
  draw() {
  }
  exit() {
  }
};

// engine/physics/Collision.ts
var Collision = {
  boxOverlap(a, b) {
    return a.x - a.width / 2 < b.x + b.width / 2 && a.x + a.width / 2 > b.x - b.width / 2 && a.y - a.height / 2 < b.y + b.height / 2 && a.y + a.height / 2 > b.y - b.height / 2;
  },
  circleOverlap(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const r = a.radius + b.radius;
    return dx * dx + dy * dy < r * r;
  },
  pointInBox(px, py, box) {
    return px > box.x - box.width / 2 && px < box.x + box.width / 2 && py > box.y - box.height / 2 && py < box.y + box.height / 2;
  }
};

// engine/entities/Entity.ts
var Entity = class {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.sprite = null;
    this.anim = null;
    this.alive = true;
    this.width = 0;
    this.height = 0;
  }
  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.anim?.update(dt);
  }
  draw(renderer) {
    const spriteName = this.anim ? this.anim.currentSprite : this.sprite;
    if (spriteName) {
      renderer.draw(spriteName, this.x, this.y);
    }
  }
  destroy() {
    this.alive = false;
  }
};

// games/memory-match/Card.ts
var Card = class extends Entity {
  constructor(face, x, y) {
    super();
    this.revealed = false;
    this.matched = false;
    this.flipT = 0;
    // 0 = face down, 1 = face up (drives a simple squash animation)
    this.flipTarget = 0;
    this.face = face;
    this.x = x;
    this.y = y;
    this.width = 64;
    this.height = 64;
  }
  reveal() {
    this.revealed = true;
    this.flipTarget = 1;
  }
  hide() {
    this.revealed = false;
    this.flipTarget = 0;
  }
  update(dt) {
    super.update(dt);
    const speed = 8;
    this.flipT += (this.flipTarget - this.flipT) * Math.min(1, speed * dt);
  }
  draw(renderer) {
    const scaleX = Math.abs(Math.cos(this.flipT * Math.PI));
    const showingFace = this.flipT > 0.5;
    const sprite = showingFace ? this.face : "card_back";
    renderer.draw(sprite, this.x, this.y, {
      scale: this.matched ? 1.15 : Math.max(0.05, scaleX),
      alpha: this.matched ? 0.6 : 1
    });
  }
};

// games/memory-match/data/cards.ts
var cardFaces = [
  "frog",
  "fox",
  "dragon",
  "lion",
  "penguin",
  "monkey"
];

// games/memory-match/scenes/BoardScene.ts
var COLS = 4;
var CELL = 80;
var OFFSET_X = 60;
var OFFSET_Y = 60;
var BoardScene = class extends Scene {
  constructor() {
    super(...arguments);
    this.cards = [];
    this.flipped = [];
    this.lockInput = false;
    this.moves = 0;
    this.matches = 0;
  }
  enter() {
    this.moves = 0;
    this.matches = 0;
    this.flipped = [];
    this.lockInput = false;
    this.buildBoard();
  }
  buildBoard() {
    const deck = Random.shuffle([...cardFaces, ...cardFaces]);
    this.cards = deck.map((face, i) => {
      const col = i % COLS;
      const row = Math.floor(i / COLS);
      const x = OFFSET_X + col * CELL;
      const y = OFFSET_Y + row * CELL;
      return new Card(face, x, y);
    });
  }
  update(dt) {
    for (const c of this.cards) c.update(dt);
    const { pointer } = this.engine.input;
    if (pointer.justPressed && !this.lockInput) {
      for (const card of this.cards) {
        if (card.revealed || card.matched) continue;
        const hit = Collision.pointInBox(pointer.x, pointer.y, {
          x: card.x,
          y: card.y,
          width: card.width,
          height: card.height
        });
        if (hit) {
          this.flipCard(card);
          break;
        }
      }
    }
  }
  flipCard(card) {
    card.reveal();
    this.flipped.push(card);
    if (this.flipped.length === 2) {
      this.moves++;
      this.lockInput = true;
      const [a, b] = this.flipped;
      const isMatch = a.face === b.face;
      setTimeout(() => {
        if (isMatch) {
          a.matched = true;
          b.matched = true;
          this.matches++;
          this.engine.particles.emit(a.x, a.y, "star", { count: 8, life: [0.4, 0.7] });
          this.engine.particles.emit(b.x, b.y, "star", { count: 8, life: [0.4, 0.7] });
        } else {
          a.hide();
          b.hide();
        }
        this.flipped = [];
        this.lockInput = false;
        if (this.matches === cardFaces.length) {
          this.engine.scenes.goto("victory");
        }
      }, isMatch ? 300 : 700);
    }
  }
  draw() {
    for (const c of this.cards) c.draw(this.engine.renderer);
    this.engine.ui.text(20, 30, `Moves: ${this.moves}`, "#ffffff", "20px sans-serif");
    this.engine.ui.text(300, 30, `Matches: ${this.matches}/${cardFaces.length}`, "#ffffff", "20px sans-serif");
  }
};

// games/memory-match/scenes/VictoryScene.ts
var VictoryScene = class extends Scene {
  enter() {
    this.engine.ui.clearButtons();
    this.engine.ui.addButton({
      id: "again",
      x: 180,
      y: 200,
      width: 160,
      height: 48,
      label: "Play Again",
      onClick: () => this.engine.scenes.goto("board")
    });
  }
  draw() {
    this.engine.ui.text(150, 140, "You matched them all!", "#ffe082", "28px sans-serif");
  }
  exit() {
    this.engine.ui.clearButtons();
  }
};

// games/memory-match/assets/sheet.json
var sheet_default = {
  image: "assets/sheet.svg",
  sprites: {
    frog: { x: 0, y: 0, w: 64, h: 64 },
    fox: { x: 64, y: 0, w: 64, h: 64 },
    dragon: { x: 128, y: 0, w: 64, h: 64 },
    lion: { x: 192, y: 0, w: 64, h: 64 },
    penguin: { x: 256, y: 0, w: 64, h: 64 },
    monkey: { x: 320, y: 0, w: 64, h: 64 },
    card_back: { x: 384, y: 0, w: 64, h: 64 },
    star: { x: 448, y: 0, w: 64, h: 64 }
  }
};

// games/memory-match/main.ts
async function startGame(parent) {
  const engine = new Engine({
    width: 400,
    height: 320,
    parent,
    backgroundColor: "#263238"
  });
  const sheet = new SpriteSheet(sheet_default);
  engine.renderer.registerSheet(sheet);
  await sheet.ready();
  engine.scenes.register(
    "board",
    new BoardScene()
  );
  engine.scenes.register(
    "victory",
    new VictoryScene()
  );
  engine.scenes.goto("board");
  engine.start();
  return engine;
}
export {
  startGame
};
