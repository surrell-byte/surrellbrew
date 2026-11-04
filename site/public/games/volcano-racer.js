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
    this.logicalWidth = width;
    this.logicalHeight = height;
    this.el = document.createElement("canvas");
    const dpr = window.devicePixelRatio || 1;
    this.el.width = width * dpr;
    this.el.height = height * dpr;
    this.el.style.width = "100%";
    this.el.style.height = "100%";
    this.el.style.display = "block";
    const ctx = this.el.getContext("2d");
    if (!ctx) throw new Error("2D context not supported");
    ctx.scale(dpr, dpr);
    this.ctx = ctx;
    this.ctx.imageSmoothingEnabled = false;
    parent.appendChild(this.el);
  }
  get width() {
    return this.logicalWidth;
  }
  get height() {
    return this.logicalHeight;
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
    canvas.addEventListener("mousedown", (e) => {
      const p = this.toLogical(e.clientX, e.clientY);
      this.setPointerDown(p.x, p.y);
    });
    canvas.addEventListener("mousemove", (e) => {
      const p = this.toLogical(e.clientX, e.clientY);
      this.setPointerMove(p.x, p.y);
    });
    window.addEventListener("mouseup", () => this.setPointerUp());
    canvas.addEventListener("touchstart", (e) => {
      const t = e.touches[0];
      const p = this.toLogical(t.clientX, t.clientY);
      this.setPointerDown(p.x, p.y);
    }, { passive: true });
    canvas.addEventListener("touchmove", (e) => {
      const t = e.touches[0];
      const p = this.toLogical(t.clientX, t.clientY);
      this.setPointerMove(p.x, p.y);
    }, { passive: true });
    canvas.addEventListener("touchend", () => this.setPointerUp());
  }
  /**
   * The canvas is displayed (via CSS) at whatever size the arcade shell
   * scales it to, and its backing store is device-pixel-ratio scaled on
   * top of that (see Canvas.ts) — so raw client coordinates need to be
   * remapped back into the game's original logical coordinate space.
   */
  toLogical(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const logicalWidth = this.canvas.width / dpr;
    const logicalHeight = this.canvas.height / dpr;
    return {
      x: (clientX - rect.left) / rect.width * logicalWidth,
      y: (clientY - rect.top) / rect.height * logicalHeight
    };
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

// games/volcano-racer/config.ts
var CANVAS_W = 400;
var CANVAS_H = 460;
var TRACK_TILES = 16;
var FINISH_TILE = TRACK_TILES + 1;
var CHECKPOINT_TILE = 9;
var TILES_PER_ROW = 4;
var TRACK_TOP = 60;
var TRACK_BOTTOM = 300;
var TRACK_MARGIN_X = 50;
var CARS = [
  { id: "red", name: "Red Racer", color: "#e54b3c" },
  { id: "blue", name: "Blue Bolt", color: "#2e86de" },
  { id: "green", name: "Green Growler", color: "#3fae52" },
  { id: "yellow", name: "Yellow Yeti", color: "#f0c419" }
];
var QUICK_DASH_RANGE = [2, 4];
var BURNOUT_RANGE = [1, 3];
var SUPER_BOOST_RANGE = [4, 6];
var CPU_THINK_DELAY_MS = 850;
var CPU_WEIGHTS = {
  quick_dash: 55,
  burnout: 15,
  ice_cold: 5,
  super_boost: 25
};

// games/volcano-racer/draw/Theme.ts
function drawVolcanoBackground(ctx, height) {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#35151b");
  sky.addColorStop(0.58, "#8e3928");
  sky.addColorStop(1, "#21100f");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 400, height);
  ctx.fillStyle = "#f28b45";
  ctx.beginPath();
  ctx.arc(320, 82, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#4b1f20";
  ctx.beginPath();
  ctx.moveTo(0, height * 0.48);
  ctx.lineTo(72, height * 0.22);
  ctx.lineTo(142, height * 0.49);
  ctx.lineTo(238, height * 0.18);
  ctx.lineTo(400, height * 0.5);
  ctx.lineTo(400, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255, 117, 48, 0.18)";
  ctx.fillRect(0, height * 0.52, 400, height * 0.48);
}
function drawTitle(ctx, text, x, y, size) {
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `900 ${size}px sans-serif`;
  ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(3, size / 7);
  ctx.strokeStyle = "#4a1b18";
  ctx.strokeText(text, x, y);
  ctx.fillStyle = "#ffd25b";
  ctx.shadowColor = "#ff6b35";
  ctx.shadowBlur = 12;
  ctx.fillText(text, x, y);
  ctx.restore();
}

// games/volcano-racer/scenes/WelcomeScene.ts
var WelcomeScene = class extends Scene {
  enter() {
    this.engine.ui.clearButtons();
    this.engine.ui.addButton({
      id: "start",
      x: CANVAS_W / 2 - 90,
      y: CANVAS_H - 100,
      width: 180,
      height: 52,
      label: "Start Engines",
      onClick: () => this.engine.scenes.goto("setup")
    });
  }
  draw() {
    const ctx = this.engine.renderer.ctx;
    drawVolcanoBackground(ctx, CANVAS_H);
    drawTitle(ctx, "VOLCANO", CANVAS_W / 2, CANVAS_H / 2 - 60, 40);
    drawTitle(ctx, "RACER", CANVAS_W / 2, CANVAS_H / 2 - 20, 40);
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffcf9e";
    ctx.font = "14px sans-serif";
    ctx.fillText("a card-powered dash to the finish line", CANVAS_W / 2, CANVAS_H / 2 + 14);
    ctx.restore();
  }
  exit() {
    this.engine.ui.clearButtons();
  }
};

// games/volcano-racer/scenes/SetupScene.ts
var MODE_BTN = { y: 150, w: 165, h: 46, gap: 10 };
var SOLO_X = CANVAS_W / 2 - MODE_BTN.w - MODE_BTN.gap / 2;
var TWO_X = CANVAS_W / 2 + MODE_BTN.gap / 2;
var SetupScene = class extends Scene {
  constructor(state) {
    super();
    this.state = state;
    this.twoPlayer = false;
    this.inputWrap = null;
    this.p1Input = null;
    this.p2Input = null;
  }
  enter() {
    this.twoPlayer = this.state.twoPlayer;
    this.buildDom();
    this.buildButtons();
  }
  buildDom() {
    const canvasEl = this.engine.renderer.canvas.el;
    const parent = canvasEl.parentElement;
    if (!parent) return;
    if (getComputedStyle(parent).position === "static") {
      parent.style.position = "relative";
    }
    const wrap = document.createElement("div");
    wrap.style.position = "absolute";
    wrap.style.left = "0";
    wrap.style.top = "0";
    wrap.style.width = `${CANVAS_W}px`;
    wrap.style.pointerEvents = "none";
    const inputStyle = (input, top) => {
      input.style.position = "absolute";
      input.style.left = `${CANVAS_W / 2 - 110}px`;
      input.style.top = `${top}px`;
      input.style.width = "220px";
      input.style.padding = "8px 10px";
      input.style.borderRadius = "8px";
      input.style.border = "1px solid #ff9a5c";
      input.style.background = "rgba(20,10,8,0.85)";
      input.style.color = "#ffe8b0";
      input.style.font = "14px sans-serif";
      input.style.pointerEvents = "auto";
      input.style.outline = "none";
      input.maxLength = 16;
    };
    this.p1Input = document.createElement("input");
    this.p1Input.placeholder = "Player 1 name";
    this.p1Input.value = this.state.players[0]?.name === "Player 1" ? "" : this.state.players[0]?.name ?? "";
    inputStyle(this.p1Input, 232);
    this.p2Input = document.createElement("input");
    this.p2Input.placeholder = "Player 2 name";
    this.p2Input.value = this.state.twoPlayer && this.state.players[1]?.name !== "Player 2" ? this.state.players[1]?.name ?? "" : "";
    inputStyle(this.p2Input, 282);
    this.p2Input.style.display = this.twoPlayer ? "block" : "none";
    wrap.appendChild(this.p1Input);
    wrap.appendChild(this.p2Input);
    parent.appendChild(wrap);
    this.inputWrap = wrap;
  }
  buildButtons() {
    this.engine.ui.clearButtons();
    this.engine.ui.addButton({
      id: "mode-solo",
      x: SOLO_X,
      y: MODE_BTN.y,
      width: MODE_BTN.w,
      height: MODE_BTN.h,
      label: "1 Player (vs CPU)",
      onClick: () => {
        this.twoPlayer = false;
        if (this.p2Input) this.p2Input.style.display = "none";
      }
    });
    this.engine.ui.addButton({
      id: "mode-two",
      x: TWO_X,
      y: MODE_BTN.y,
      width: MODE_BTN.w,
      height: MODE_BTN.h,
      label: "2 Players",
      onClick: () => {
        this.twoPlayer = true;
        if (this.p2Input) this.p2Input.style.display = "block";
      }
    });
    this.engine.ui.addButton({
      id: "continue",
      x: CANVAS_W / 2 - 90,
      y: CANVAS_H - 90,
      width: 180,
      height: 52,
      label: "Choose Your Car",
      onClick: () => {
        const p1 = this.p1Input?.value ?? "";
        const p2 = this.p2Input?.value ?? "";
        this.state.configurePlayers(p1, p2, this.twoPlayer);
        this.engine.scenes.goto("car-select");
      }
    });
  }
  draw() {
    const ctx = this.engine.renderer.ctx;
    drawVolcanoBackground(ctx, CANVAS_H);
    drawTitle(ctx, "GET READY", CANVAS_W / 2, 60, 26);
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffcf9e";
    ctx.font = "13px sans-serif";
    ctx.fillText("Racing solo against the CPU, or pass-and-play?", CANVAS_W / 2, 110);
    ctx.strokeStyle = "#ffd83c";
    ctx.lineWidth = 3;
    const hx = this.twoPlayer ? TWO_X : SOLO_X;
    ctx.strokeRect(hx - 2, MODE_BTN.y - 2, MODE_BTN.w + 4, MODE_BTN.h + 4);
    ctx.fillStyle = "#ffcf9e";
    ctx.font = "13px sans-serif";
    ctx.fillText("Enter your racer name(s):", CANVAS_W / 2, 218);
    ctx.restore();
  }
  exit() {
    this.engine.ui.clearButtons();
    this.inputWrap?.remove();
    this.inputWrap = null;
    this.p1Input = null;
    this.p2Input = null;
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

// games/volcano-racer/draw/CarIcon.ts
function drawCarIcon(ctx, x, y, color, options = {}) {
  const scale = options.scale ?? 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (options.glow) {
    ctx.shadowColor = color;
    ctx.shadowBlur = 18;
  }
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-22, 3);
  ctx.lineTo(-16, -7);
  ctx.lineTo(-7, -13);
  ctx.lineTo(10, -13);
  ctx.lineTo(19, -5);
  ctx.lineTo(23, 1);
  ctx.lineTo(22, 9);
  ctx.lineTo(-22, 9);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#292126";
  ctx.beginPath();
  ctx.moveTo(-10, -10);
  ctx.lineTo(-5, -10);
  ctx.lineTo(-5, -3);
  ctx.lineTo(-16, -3);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-2, -10);
  ctx.lineTo(8, -10);
  ctx.lineTo(14, -3);
  ctx.lineTo(-2, -3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#1b1719";
  ctx.beginPath();
  ctx.arc(-13, 9, 5, 0, Math.PI * 2);
  ctx.arc(13, 9, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ded6c9";
  ctx.beginPath();
  ctx.arc(-13, 9, 2, 0, Math.PI * 2);
  ctx.arc(13, 9, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// games/volcano-racer/scenes/CarSelectScene.ts
var SWATCH = { w: 140, h: 150, gap: 20, top: 150 };
var CarSelectScene = class extends Scene {
  constructor(state) {
    super();
    this.state = state;
    this.swatches = [];
    this.pickerIndex = 0;
    // which player (0 or 1) is currently choosing
    this.taken = /* @__PURE__ */ new Set();
  }
  enter() {
    this.pickerIndex = 0;
    this.taken = /* @__PURE__ */ new Set();
    this.layoutSwatches();
    this.engine.ui.clearButtons();
  }
  layoutSwatches() {
    const cols = 2;
    const totalW = cols * SWATCH.w + (cols - 1) * SWATCH.gap;
    const startX = CANVAS_W / 2 - totalW / 2 + SWATCH.w / 2;
    this.swatches = CARS.map((car, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      return {
        car,
        x: startX + col * (SWATCH.w + SWATCH.gap),
        y: SWATCH.top + row * (SWATCH.h + SWATCH.gap) + SWATCH.h / 2
      };
    });
  }
  get activePlayer() {
    return this.state.players[this.pickerIndex];
  }
  update() {
    const { pointer } = this.engine.input;
    if (!pointer.justPressed) return;
    for (const s of this.swatches) {
      if (this.taken.has(s.car.id)) continue;
      const hit = Collision.pointInBox(pointer.x, pointer.y, {
        x: s.x,
        y: s.y,
        width: SWATCH.w,
        height: SWATCH.h
      });
      if (!hit) continue;
      this.activePlayer.carId = s.car.id;
      this.activePlayer.carColor = s.car.color;
      this.taken.add(s.car.id);
      if (this.state.twoPlayer && this.pickerIndex === 0) {
        this.pickerIndex = 1;
      } else {
        this.engine.scenes.goto("race");
      }
      return;
    }
  }
  draw() {
    const ctx = this.engine.renderer.ctx;
    drawVolcanoBackground(ctx, CANVAS_H);
    drawTitle(ctx, "PICK YOUR RIDE", CANVAS_W / 2, 55, 24);
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffcf9e";
    ctx.font = "14px sans-serif";
    ctx.fillText(`${this.activePlayer.name}, choose a car`, CANVAS_W / 2, 95);
    ctx.restore();
    for (const s of this.swatches) {
      const isTaken = this.taken.has(s.car.id);
      ctx.save();
      ctx.globalAlpha = isTaken ? 0.3 : 1;
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      roundRect(ctx, s.x - SWATCH.w / 2, s.y - SWATCH.h / 2, SWATCH.w, SWATCH.h, 12);
      ctx.fill();
      ctx.strokeStyle = isTaken ? "#5c4b3f" : s.car.color;
      ctx.lineWidth = 2;
      ctx.stroke();
      drawCarIcon(ctx, s.x, s.y - 15, s.car.color, { scale: 1.4 });
      ctx.fillStyle = "#ffe8b0";
      ctx.textAlign = "center";
      ctx.font = "13px sans-serif";
      ctx.fillText(isTaken ? `${s.car.name} (taken)` : s.car.name, s.x, s.y + SWATCH.h / 2 - 14);
      ctx.restore();
    }
  }
  exit() {
    this.engine.ui.clearButtons();
  }
};
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// games/volcano-racer/track/TrackLayout.ts
function tileCenter(tile) {
  if (tile <= 0) return { x: TRACK_MARGIN_X - 26, y: TRACK_TOP };
  if (tile >= FINISH_TILE) return { x: TRACK_MARGIN_X - 26, y: TRACK_BOTTOM };
  const index = tile - 1;
  const row = Math.floor(index / TILES_PER_ROW);
  const positionInRow = index % TILES_PER_ROW;
  const y = TRACK_TOP + (TRACK_BOTTOM - TRACK_TOP) * (row / (TILES_PER_ROW - 1));
  const direction = row % 2 === 0 ? 1 : -1;
  const firstX = direction === 1 ? TRACK_MARGIN_X : CANVAS_W - TRACK_MARGIN_X;
  const x = firstX + direction * positionInRow * ((CANVAS_W - TRACK_MARGIN_X * 2) / (TILES_PER_ROW - 1));
  return { x, y };
}
function fullPath() {
  return Array.from({ length: TRACK_TILES + 2 }, (_, tile) => tileCenter(tile));
}

// games/volcano-racer/entities/RacerToken.ts
var RacerToken = class {
  constructor(name, color, laneOffset) {
    this.name = name;
    this.color = color;
    this.laneOffset = laneOffset;
    this.x = 0;
    this.y = 0;
    this.targetX = 0;
    this.targetY = 0;
  }
  get moving() {
    return Math.abs(this.targetX - this.x) > 0.5 || Math.abs(this.targetY - this.y) > 0.5;
  }
  snapToTile(tile) {
    const point = tileCenter(tile);
    this.x = this.targetX = point.x;
    this.y = this.targetY = point.y + this.laneOffset;
  }
  goToTile(tile) {
    const point = tileCenter(tile);
    this.targetX = point.x;
    this.targetY = point.y + this.laneOffset;
  }
  update(dt) {
    const amount = Math.min(1, Math.max(0, dt) * 5);
    this.x += (this.targetX - this.x) * amount;
    this.y += (this.targetY - this.y) * amount;
    if (!this.moving) {
      this.x = this.targetX;
      this.y = this.targetY;
    }
  }
  draw(renderer) {
    drawCarIcon(renderer.ctx, this.x, this.y, this.color, { scale: 0.55 });
  }
};

// games/volcano-racer/data/cards.ts
var CARD_DEFS = {
  quick_dash: {
    id: "quick_dash",
    label: "Quick Dash",
    description: "Sprint forward",
    color: "#ff8f3c"
  },
  burnout: {
    id: "burnout",
    label: "Burnout",
    description: "Spin out, lose ground",
    color: "#7a5c4f"
  },
  ice_cold: {
    id: "ice_cold",
    label: "Ice Cold",
    description: "Frozen \u2014 skipped a round",
    color: "#4fc3f7"
  },
  super_boost: {
    id: "super_boost",
    label: "Super Boost",
    description: "Checkpoint reward \u2014 rocket ahead!",
    color: "#ffd83c"
  }
};
var BASE_HAND = ["quick_dash", "burnout", "ice_cold"];
function getHand(boostUnlocked) {
  const ids = boostUnlocked ? [...BASE_HAND, "super_boost"] : BASE_HAND;
  return ids.map((id) => CARD_DEFS[id]);
}
function rollCardDelta(id) {
  switch (id) {
    case "quick_dash":
      return Random.int(QUICK_DASH_RANGE[0], QUICK_DASH_RANGE[1]);
    case "burnout":
      return -Random.int(BURNOUT_RANGE[0], BURNOUT_RANGE[1]);
    case "ice_cold":
      return 0;
    case "super_boost":
      return Random.int(SUPER_BOOST_RANGE[0], SUPER_BOOST_RANGE[1]);
  }
}

// games/volcano-racer/scenes/RaceScene.ts
var SLOTS = [
  { x: 15, y: 352, w: 180, h: 44 },
  { x: 205, y: 352, w: 180, h: 44 },
  { x: 15, y: 402, w: 180, h: 44 },
  { x: 205, y: 402, w: 180, h: 44 }
];
var RaceScene = class extends Scene {
  constructor(state) {
    super();
    this.state = state;
    this.tokens = [];
    this.cardSlots = [];
    this.phase = "choosing";
    this.message = "";
    this.messageTimer = 0;
    this.movingToken = null;
    this.movingPlayer = null;
    this.pendingFinish = false;
    this.pendingCheckpoint = false;
    this.cpuTimeoutId = null;
    this.iceTimeoutId = null;
  }
  enter() {
    this.state.resetForRace();
    this.tokens = [
      new RacerToken(this.state.players[0].name, this.state.players[0].carColor || "#e54b3c", -8),
      new RacerToken(this.state.players[1].name, this.state.players[1].carColor || "#2e86de", 8)
    ];
    this.tokens.forEach((t) => t.snapToTile(0));
    this.message = "";
    this.messageTimer = 0;
    this.beginTurn();
  }
  beginTurn() {
    let guard = 0;
    while (this.state.current.skipNext && guard < 4) {
      const skipped = this.state.current;
      skipped.skipNext = false;
      this.setMessage(`${skipped.name} is frozen \u2014 skipped this round!`, 1.5);
      this.state.advanceTurn();
      guard++;
    }
    this.phase = "choosing";
    this.pendingFinish = false;
    this.pendingCheckpoint = false;
    this.movingToken = null;
    this.movingPlayer = null;
    if (this.state.current.isCPU) {
      this.cardSlots = [];
      this.scheduleCpuTurn();
    } else {
      this.refreshHand();
    }
  }
  refreshHand() {
    const hand = getHand(this.state.current.boostUnlocked);
    this.cardSlots = hand.map((def, i) => ({ def, ...SLOTS[i] }));
  }
  scheduleCpuTurn() {
    this.phase = "cpu-wait";
    this.cpuTimeoutId = window.setTimeout(() => {
      if (this.phase !== "cpu-wait") return;
      const hand = getHand(this.state.current.boostUnlocked);
      const choice = this.pickCpuCard(hand);
      this.playCard(choice);
    }, CPU_THINK_DELAY_MS);
  }
  pickCpuCard(hand) {
    const weights = hand.map((c) => CPU_WEIGHTS[c.id] ?? 1);
    const total = weights.reduce((a, b) => a + b, 0);
    let roll = Random.float(0, total);
    for (let i = 0; i < hand.length; i++) {
      if (roll < weights[i]) return hand[i];
      roll -= weights[i];
    }
    return hand[hand.length - 1];
  }
  playCard(def) {
    if (this.phase !== "choosing" && this.phase !== "cpu-wait") return;
    const player = this.state.current;
    const token = this.tokens[this.state.currentIndex];
    this.cardSlots = [];
    this.phase = "animating";
    if (def.id === "ice_cold") {
      player.skipNext = true;
      this.setMessage(`${player.name} plays Ice Cold \u2014 frozen for next round!`, 1.3);
      this.iceTimeoutId = window.setTimeout(() => {
        this.state.advanceTurn();
        this.beginTurn();
      }, 700);
      return;
    }
    const delta = rollCardDelta(def.id);
    let newTile = Math.max(0, player.tile + delta);
    const crossedCheckpoint = !player.boostUnlocked && newTile >= CHECKPOINT_TILE;
    const reachedFinish = newTile >= FINISH_TILE;
    if (reachedFinish) newTile = FINISH_TILE;
    player.tile = newTile;
    if (crossedCheckpoint) player.boostUnlocked = true;
    const steps = Math.abs(delta);
    const tileWord = steps === 1 ? "tile" : "tiles";
    this.setMessage(
      delta >= 0 ? `${player.name} plays ${def.label} \u2014 forward ${steps} ${tileWord}!` : `${player.name} plays ${def.label} \u2014 back ${steps} ${tileWord}!`,
      1.3
    );
    this.pendingFinish = reachedFinish;
    this.pendingCheckpoint = crossedCheckpoint;
    this.movingToken = token;
    this.movingPlayer = player;
    token.goToTile(newTile);
  }
  resolveMove() {
    const player = this.movingPlayer;
    const wasFinish = this.pendingFinish;
    const wasCheckpoint = this.pendingCheckpoint;
    this.movingToken = null;
    this.movingPlayer = null;
    if (wasFinish && player) {
      player.finished = true;
      this.state.winnerIndex = this.state.currentIndex;
      this.engine.scenes.goto("victory");
      return;
    }
    if (wasCheckpoint && player) {
      this.setMessage(`${player.name} crossed the checkpoint \u2014 Super Boost unlocked!`, 1.6);
    }
    this.state.advanceTurn();
    this.beginTurn();
  }
  setMessage(text, seconds) {
    this.message = text;
    this.messageTimer = seconds;
  }
  update(dt) {
    for (const t of this.tokens) t.update(dt);
    if (this.messageTimer > 0) {
      this.messageTimer -= dt;
    }
    if (this.phase === "animating") {
      if (this.movingToken && !this.movingToken.moving) {
        this.resolveMove();
      }
      return;
    }
    if (this.phase === "choosing" && !this.state.current.isCPU) {
      const { pointer } = this.engine.input;
      if (pointer.justPressed) {
        for (const slot of this.cardSlots) {
          if (pointer.x >= slot.x && pointer.x <= slot.x + slot.w && pointer.y >= slot.y && pointer.y <= slot.y + slot.h) {
            this.playCard(slot.def);
            break;
          }
        }
      }
    }
  }
  draw() {
    const ctx = this.engine.renderer.ctx;
    drawVolcanoBackground(ctx, CANVAS_H);
    drawTitle(ctx, "VOLCANO RACER", CANVAS_W / 2, 26, 18);
    this.drawTrack(ctx);
    for (const t of this.tokens) t.draw(this.engine.renderer);
    this.drawStandings(ctx);
    this.drawTurnBanner(ctx);
    if (this.phase === "choosing" && !this.state.current.isCPU) {
      this.drawCards(ctx);
    } else if (this.phase === "cpu-wait") {
      ctx.save();
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffcf9e";
      ctx.font = "italic 13px sans-serif";
      ctx.fillText("CPU is choosing a card\u2026", CANVAS_W / 2, 380);
      ctx.restore();
    }
  }
  drawTrack(ctx) {
    const path = fullPath();
    ctx.save();
    ctx.strokeStyle = "rgba(90,60,50,0.9)";
    ctx.lineWidth = 16;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    path.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
    ctx.stroke();
    ctx.restore();
    for (let tile = 1; tile <= TRACK_TILES; tile++) {
      const p = tileCenter(tile);
      const isCheckpoint = tile === CHECKPOINT_TILE;
      ctx.save();
      ctx.beginPath();
      ctx.arc(p.x, p.y, 13, 0, Math.PI * 2);
      ctx.fillStyle = isCheckpoint ? "#4a2f14" : "#2c1c16";
      ctx.fill();
      ctx.strokeStyle = isCheckpoint ? "#ffd83c" : "#7a5142";
      ctx.lineWidth = isCheckpoint ? 2.5 : 1.5;
      ctx.stroke();
      ctx.fillStyle = "#ffe8b0";
      ctx.font = "11px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(tile), p.x, p.y + 1);
      ctx.restore();
    }
    const start = tileCenter(0);
    const finish = tileCenter(FINISH_TILE);
    ctx.save();
    ctx.fillStyle = "#ffe8b0";
    ctx.font = "bold 10px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("START", start.x, start.y + 26);
    ctx.fillText("FINISH", finish.x, finish.y - 22);
    ctx.restore();
  }
  drawStandings(ctx) {
    ctx.save();
    ctx.font = "11px sans-serif";
    ctx.textAlign = "left";
    this.state.players.forEach((p, i) => {
      ctx.fillStyle = p.carColor || "#ffe8b0";
      const tileLabel = p.tile >= FINISH_TILE ? "FINISH" : `${p.tile}/${TRACK_TILES}`;
      ctx.fillText(`${p.name}: ${tileLabel}`, 12, 44 + i * 14);
    });
    ctx.restore();
  }
  drawTurnBanner(ctx) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.font = "13px sans-serif";
    if (this.messageTimer > 0 && this.message) {
      ctx.fillStyle = "#ffd83c";
      ctx.fillText(this.message, CANVAS_W / 2, 320);
    } else {
      ctx.fillStyle = "#ffcf9e";
      const label = this.state.current.isCPU ? "CPU's turn" : `${this.state.current.name}'s turn`;
      ctx.fillText(label, CANVAS_W / 2, 320);
    }
    ctx.restore();
  }
  drawCards(ctx) {
    for (const slot of this.cardSlots) {
      ctx.save();
      ctx.fillStyle = "rgba(20,10,8,0.55)";
      roundRect2(ctx, slot.x, slot.y, slot.w, slot.h, 8);
      ctx.fill();
      ctx.strokeStyle = slot.def.color;
      ctx.lineWidth = 2;
      roundRect2(ctx, slot.x, slot.y, slot.w, slot.h, 8);
      ctx.stroke();
      ctx.textAlign = "left";
      ctx.fillStyle = slot.def.color;
      ctx.font = "bold 13px sans-serif";
      ctx.fillText(slot.def.label, slot.x + 12, slot.y + 17);
      ctx.fillStyle = "#ffe8b0";
      ctx.font = "10px sans-serif";
      ctx.fillText(slot.def.description, slot.x + 12, slot.y + 32);
      ctx.restore();
    }
  }
  exit() {
    this.engine.ui.clearButtons();
    if (this.cpuTimeoutId !== null) window.clearTimeout(this.cpuTimeoutId);
    if (this.iceTimeoutId !== null) window.clearTimeout(this.iceTimeoutId);
    this.cpuTimeoutId = null;
    this.iceTimeoutId = null;
  }
};
function roundRect2(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// games/volcano-racer/scenes/VictoryScene.ts
var VictoryScene = class extends Scene {
  constructor(state) {
    super();
    this.state = state;
  }
  enter() {
    this.engine.ui.clearButtons();
    this.engine.ui.addButton({
      id: "again",
      x: CANVAS_W / 2 - 90,
      y: CANVAS_H - 150,
      width: 180,
      height: 46,
      label: "Race Again",
      onClick: () => this.engine.scenes.goto("race")
    });
    this.engine.ui.addButton({
      id: "menu",
      x: CANVAS_W / 2 - 90,
      y: CANVAS_H - 90,
      width: 180,
      height: 46,
      label: "New Racers",
      onClick: () => this.engine.scenes.goto("welcome")
    });
  }
  get winner() {
    const idx = this.state.winnerIndex;
    return idx === null ? null : this.state.players[idx];
  }
  draw() {
    const ctx = this.engine.renderer.ctx;
    drawVolcanoBackground(ctx, CANVAS_H);
    const winner = this.winner;
    drawTitle(ctx, "FINISH LINE!", CANVAS_W / 2, 90, 26);
    if (winner) {
      drawCarIcon(ctx, CANVAS_W / 2, 170, winner.carColor || "#ffd83c", { scale: 1.8, glow: true });
      ctx.save();
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffe8b0";
      ctx.font = "bold 20px sans-serif";
      ctx.fillText(`${winner.name} wins!`, CANVAS_W / 2, 245);
      ctx.restore();
    }
  }
  exit() {
    this.engine.ui.clearButtons();
  }
};

// games/volcano-racer/state/RaceState.ts
function createPlayer(name, isCPU = false) {
  const car = CARS[0];
  return {
    name,
    isCPU,
    tile: 0,
    carId: car.id,
    carColor: car.color,
    boostUnlocked: false,
    skipNext: false,
    finished: false
  };
}
var RaceGameState = class {
  constructor() {
    this.twoPlayer = false;
    this.players = [createPlayer("Player 1"), createPlayer("CPU", true)];
    this.currentIndex = 0;
    this.winnerIndex = null;
  }
  get current() {
    return this.players[this.currentIndex];
  }
  configurePlayers(playerOneName, playerTwoName, twoPlayer) {
    this.twoPlayer = twoPlayer;
    const playerOne = createPlayer(playerOneName.trim() || "Player 1");
    const playerTwo = createPlayer(twoPlayer ? playerTwoName.trim() || "Player 2" : "CPU", !twoPlayer);
    this.players = [playerOne, playerTwo];
    this.resetForRace();
  }
  resetForRace() {
    for (const player of this.players) {
      player.tile = 0;
      player.boostUnlocked = false;
      player.skipNext = false;
      player.finished = false;
    }
    this.currentIndex = 0;
    this.winnerIndex = null;
  }
  advanceTurn() {
    this.currentIndex = (this.currentIndex + 1) % this.players.length;
  }
};

// games/volcano-racer/main.ts
async function startGame(parent) {
  const engine = new Engine({
    width: CANVAS_W,
    height: CANVAS_H,
    parent,
    backgroundColor: "#1a0d0a"
  });
  const state = new RaceGameState();
  engine.scenes.register("welcome", new WelcomeScene());
  engine.scenes.register("setup", new SetupScene(state));
  engine.scenes.register("car-select", new CarSelectScene(state));
  engine.scenes.register("race", new RaceScene(state));
  engine.scenes.register("victory", new VictoryScene(state));
  engine.scenes.goto("welcome");
  engine.start();
  return engine;
}
export {
  startGame
};
