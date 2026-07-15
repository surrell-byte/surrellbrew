var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};

// engine/framework/data/grammar.ts
var grammar_exports = {};
var grammarQuestions;
var init_grammar = __esm({
  "engine/framework/data/grammar.ts"() {
    "use strict";
    init_QuestionManager();
    grammarQuestions = [
      {
        id: 104,
        topic: "Past Simple",
        difficulty: 2,
        language: "en",
        question: "They ____ home yesterday.",
        correct: "went",
        answers: ["go", "goes", "went", "gone"]
      },
      {
        id: 105,
        topic: "Past Simple",
        difficulty: 1,
        language: "en",
        question: "She ____ a letter this morning.",
        correct: "wrote",
        answers: ["write", "writes", "wrote", "writing"]
      }
    ];
    QuestionManager.register("grammar", grammarQuestions);
  }
});

// engine/framework/QuestionManager.ts
var loaders, QuestionManager;
var init_QuestionManager = __esm({
  "engine/framework/QuestionManager.ts"() {
    "use strict";
    loaders = {
      grammar: () => Promise.resolve().then(() => (init_grammar(), grammar_exports))
      // vocabulary: () => import('./data/vocabulary'),
      // phonics: () => import('./data/phonics'),
      // math: () => import('./data/math'),
    };
    QuestionManager = class {
      static {
        this.banks = {};
      }
      static {
        this.loading = {};
      }
      /** Called by a subject's data file once its questions are ready. */
      static register(subject, questions) {
        this.banks[subject] = questions;
      }
      /** Ensures a subject's bank is loaded, loading it at most once. */
      static async ensureLoaded(subject) {
        if (this.banks[subject]) return;
        if (!this.loading[subject]) {
          const loader = loaders[subject];
          if (!loader) throw new Error(`No loader registered for subject "${subject}"`);
          this.loading[subject] = loader().then(() => {
            if (!this.banks[subject]) {
              throw new Error(`data/${subject} did not call QuestionManager.register("${subject}", ...)`);
            }
          });
        }
        await this.loading[subject];
      }
      static async get(query) {
        await this.ensureLoaded(query.subject);
        const pool = this.banks[query.subject] ?? [];
        const language = query.language ?? "en";
        const exclude = new Set(query.excludeIds ?? []);
        const filtered = pool.filter(
          (q) => q.language === language && (!query.topic || q.topic === query.topic) && (query.difficulty === void 0 || q.difficulty === query.difficulty) && !exclude.has(q.id)
        );
        return this.shuffle(filtered).slice(0, query.count);
      }
      /** Optional: warm a subject's bank ahead of time (e.g. during a loading scene). */
      static preload(subject) {
        return this.ensureLoaded(subject);
      }
      static shuffle(arr) {
        const copy = [...arr];
        for (let i = copy.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
      }
    };
  }
});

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

// games/grammar-fishing/scenes/FishingScene.ts
init_QuestionManager();

// engine/events/EventBus.ts
var EventBus = class {
  constructor() {
    this.listeners = /* @__PURE__ */ new Map();
  }
  on(event, listener) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, /* @__PURE__ */ new Set());
    }
    this.listeners.get(event).add(listener);
    return () => this.off(event, listener);
  }
  off(event, listener) {
    this.listeners.get(event)?.delete(listener);
  }
  emit(event, payload) {
    this.listeners.get(event)?.forEach((listener) => listener(payload));
  }
  clear(event) {
    if (event) {
      this.listeners.delete(event);
    } else {
      this.listeners.clear();
    }
  }
};
var events = new EventBus();

// engine/framework/RewardSystem.ts
var XP_PER_CORRECT = 10;
var COINS_PER_CORRECT = 5;
var COMBO_BONUS_XP = 2;
var COMBO_BONUS_CAP = 5;
var XP_PER_LEVEL = 100;
var RewardSystem = class {
  constructor() {
    this.xp = 0;
    this.coins = 0;
    this.combo = 0;
    this.level = 1;
  }
  get state() {
    return { xp: this.xp, coins: this.coins, combo: this.combo, level: this.level };
  }
  correctAnswer(context) {
    this.combo += 1;
    const comboBonus = Math.min(this.combo - 1, COMBO_BONUS_CAP) * COMBO_BONUS_XP;
    const xpGained = XP_PER_CORRECT + comboBonus;
    const coinsGained = COINS_PER_CORRECT;
    this.xp += xpGained;
    this.coins += coinsGained;
    const { leveledUp, newLevel } = this.checkLevelUp();
    const result = {
      correct: true,
      xpGained,
      coinsGained,
      combo: this.combo,
      leveledUp,
      newLevel
    };
    events.emit("answer:correct", { ...context, ...result });
    if (leveledUp) events.emit("level:up", { level: newLevel });
    return result;
  }
  wrongAnswer(context) {
    this.combo = 0;
    const result = {
      correct: false,
      xpGained: 0,
      coinsGained: 0,
      combo: 0,
      leveledUp: false
    };
    events.emit("answer:wrong", { ...context, ...result });
    return result;
  }
  /** Call at the start of a session once SaveManager exists, to resume state. */
  hydrate(saved) {
    this.xp = saved.xp;
    this.coins = saved.coins;
    this.level = saved.level;
  }
  checkLevelUp() {
    const targetLevel = Math.floor(this.xp / XP_PER_LEVEL) + 1;
    if (targetLevel > this.level) {
      this.level = targetLevel;
      return { leveledUp: true, newLevel: this.level };
    }
    return { leveledUp: false };
  }
};
var rewards = new RewardSystem();

// engine/framework/SaveManager.ts
var STORAGE_KEY = "surrellbrew:save";
function defaultSave() {
  return {
    player: { coins: 0, xp: 0, level: 1 },
    unlockedWorlds: [],
    achievements: [],
    progress: {},
    settings: { sound: true, language: "en" }
  };
}
var SaveManager = class {
  constructor() {
    this.data = defaultSave();
    this.loaded = false;
  }
  load() {
    if (this.loaded) return this.data;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      this.data = raw ? { ...defaultSave(), ...JSON.parse(raw) } : defaultSave();
    } catch {
      this.data = defaultSave();
    }
    this.loaded = true;
    return this.data;
  }
  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
    }
  }
  get() {
    return this.load();
  }
  unlockWorld(worldId) {
    const data = this.load();
    if (!data.unlockedWorlds.includes(worldId)) {
      data.unlockedWorlds.push(worldId);
      this.save();
    }
  }
  unlockAchievement(id) {
    const data = this.load();
    if (!data.achievements.includes(id)) {
      data.achievements.push(id);
      this.save();
    }
  }
  setProgress(key, value) {
    const data = this.load();
    data.progress[key] = value;
    this.save();
  }
  updateSettings(patch) {
    const data = this.load();
    Object.assign(data.settings, patch);
    this.save();
  }
  /** Wipes persisted state — expose behind a confirm dialog, not a bare button. */
  reset() {
    this.data = defaultSave();
    this.save();
  }
};
var saveManager = new SaveManager();
events.on("answer:correct", ({ xpGained, coinsGained }) => {
  const data = saveManager.load();
  data.player.xp += xpGained;
  data.player.coins += coinsGained;
  saveManager.save();
});
events.on("level:up", ({ level }) => {
  const data = saveManager.load();
  data.player.level = level;
  saveManager.save();
});

// engine/framework/ThemeManager.ts
var ThemeManager = class {
  constructor() {
    this.themes = /* @__PURE__ */ new Map();
    this.activeId = null;
  }
  register(theme) {
    this.themes.set(theme.id, theme);
    if (!this.activeId) this.activeId = theme.id;
  }
  setActive(id) {
    if (!this.themes.has(id)) throw new Error(`No theme registered with id "${id}"`);
    this.activeId = id;
  }
  get current() {
    if (!this.activeId) throw new Error("No theme registered yet");
    return this.themes.get(this.activeId);
  }
  list() {
    return [...this.themes.values()];
  }
};
var themes = new ThemeManager();

// engine/framework/themes/fishing.ts
var fishingTheme = {
  id: "fishing",
  name: "Fishing",
  background: "#0d3b4f",
  accent: "#2dd4bf",
  textColor: "#ffffff",
  objectNoun: "fish",
  drawObject(ctx, x, y, w, h) {
    const cx = x + w / 2;
    const cy = y + h / 2;
    const bodyW = w * 0.55;
    const bodyH = h * 0.6;
    ctx.save();
    ctx.fillStyle = "rgba(45,212,191,0.25)";
    ctx.strokeStyle = "#2dd4bf";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx - w * 0.05, cy, bodyW / 2, bodyH / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    const tailX = cx - w * 0.05 - bodyW / 2;
    ctx.beginPath();
    ctx.moveTo(tailX, cy);
    ctx.lineTo(tailX - 12, cy - 10);
    ctx.lineTo(tailX - 12, cy + 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
};
themes.register(fishingTheme);

// engine/framework/themes/space.ts
var spaceTheme = {
  id: "space",
  name: "Space",
  background: "#0a0a2a",
  accent: "#a78bfa",
  textColor: "#ffffff",
  objectNoun: "ship",
  drawObject(ctx, x, y, w, h) {
    const cx = x + w / 2;
    const cy = y + h / 2;
    const bodyW = w * 0.45;
    ctx.save();
    ctx.fillStyle = "rgba(167,139,250,0.25)";
    ctx.strokeStyle = "#a78bfa";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, bodyW / 2, bodyW / 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, cy - bodyW / 6, bodyW / 4, bodyW / 6, 0, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
};
themes.register(spaceTheme);

// games/grammar-fishing/config.ts
var CANVAS_W = 400;
var CANVAS_H = 460;
var QUESTIONS_PER_ROUND = 5;

// games/grammar-fishing/scenes/FishingScene.ts
var SLOTS_Y = [280, 330, 380, 430];
var FishingScene = class extends Scene {
  constructor() {
    super(...arguments);
    this.questions = [];
    this.currentIndex = 0;
    this.slots = [];
    this.loading = true;
    this.message = "";
    this.messageTimer = 0;
  }
  enter() {
    this.loading = true;
    this.questions = [];
    this.currentIndex = 0;
    const save = saveManager.load();
    rewards.hydrate(save.player);
    QuestionManager.get({
      subject: "grammar",
      topic: "Past Simple",
      difficulty: 2,
      count: QUESTIONS_PER_ROUND
    }).then((questions) => {
      this.questions = questions;
      this.loading = false;
      this.showCurrentQuestion();
    });
  }
  showCurrentQuestion() {
    const q = this.questions[this.currentIndex];
    if (!q) return;
    const shuffled = [...q.answers].sort(() => Math.random() - 0.5);
    this.slots = shuffled.map((text, i) => ({
      text,
      x: 40,
      y: SLOTS_Y[i],
      w: CANVAS_W - 80,
      h: 40
    }));
  }
  submitAnswer(text) {
    const q = this.questions[this.currentIndex];
    if (!q) return;
    const context = { subject: "grammar", topic: q.topic, difficulty: q.difficulty };
    const noun = themes.current.objectNoun;
    if (text === q.correct) {
      const result = rewards.correctAnswer(context);
      this.setMessage(
        `Caught it! +${result.xpGained} XP${result.leveledUp ? ` \u2014 Level ${result.newLevel}!` : ""}`,
        1.2
      );
    } else {
      rewards.wrongAnswer(context);
      this.setMessage(`That ${noun} got away \u2014 it was "${q.correct}"`, 1.2);
    }
    this.currentIndex += 1;
    this.slots = [];
    if (this.currentIndex >= this.questions.length) {
      this.setMessage("Round complete!", 2);
    }
  }
  setMessage(text, seconds) {
    this.message = text;
    this.messageTimer = seconds;
  }
  update(dt) {
    if (this.messageTimer > 0) this.messageTimer -= dt;
    if (this.loading || this.currentIndex >= this.questions.length) return;
    if (this.slots.length === 0) {
      if (this.messageTimer <= 0) this.showCurrentQuestion();
      return;
    }
    const { pointer } = this.engine.input;
    if (pointer.justPressed) {
      for (const slot of this.slots) {
        if (pointer.x >= slot.x && pointer.x <= slot.x + slot.w && pointer.y >= slot.y && pointer.y <= slot.y + slot.h) {
          this.submitAnswer(slot.text);
          break;
        }
      }
    }
  }
  draw() {
    const ctx = this.engine.renderer.ctx;
    const theme = themes.current;
    ctx.save();
    ctx.fillStyle = theme.background;
    ctx.fillRect(0, 0, CANVAS_W, 460);
    ctx.restore();
    if (this.loading) {
      this.drawCentered(ctx, theme, "Loading questions\u2026", 200);
      return;
    }
    if (this.currentIndex >= this.questions.length) {
      this.drawCentered(ctx, theme, this.message || "Round complete!", 200);
      this.drawCentered(ctx, theme, `XP: ${rewards.state.xp}  Coins: ${rewards.state.coins}`, 230);
      return;
    }
    const q = this.questions[this.currentIndex];
    this.drawCentered(ctx, theme, q.question, 140);
    if (this.messageTimer > 0 && this.message) {
      ctx.save();
      ctx.fillStyle = theme.accent;
      ctx.textAlign = "center";
      ctx.font = "14px sans-serif";
      ctx.fillText(this.message, CANVAS_W / 2, 250);
      ctx.restore();
      return;
    }
    for (const slot of this.slots) {
      theme.drawObject(ctx, slot.x, slot.y, slot.w, slot.h);
      ctx.save();
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(slot.x, slot.y, slot.w, slot.h);
      ctx.fillStyle = theme.textColor;
      ctx.textAlign = "center";
      ctx.font = "16px sans-serif";
      ctx.fillText(slot.text, slot.x + slot.w / 2, slot.y + slot.h / 2 + 5);
      ctx.restore();
    }
  }
  drawCentered(ctx, theme, text, y) {
    ctx.save();
    ctx.fillStyle = theme.textColor;
    ctx.textAlign = "center";
    ctx.font = "15px sans-serif";
    ctx.fillText(text, CANVAS_W / 2, y);
    ctx.restore();
  }
  exit() {
  }
};

// games/grammar-fishing/main.ts
async function startGame(parent) {
  const engine = new Engine({
    width: CANVAS_W,
    height: CANVAS_H,
    parent,
    backgroundColor: "#0d3b4f"
  });
  engine.scenes.register("fishing", new FishingScene());
  engine.scenes.goto("fishing");
  engine.start();
  return engine;
}
export {
  startGame
};
