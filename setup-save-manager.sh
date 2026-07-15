#!/bin/bash
# Run this from the root of your surrellbrew repo:
#   chmod +x setup-save-manager.sh
#   ./setup-save-manager.sh
#
# Adds engine/framework/SaveManager.ts. Subscribes to RewardSystem's
# 'answer:correct' / 'level:up' events so XP/coins persist automatically —
# games never call localStorage directly. Won't overwrite if it exists.

set -e

mkdir -p engine/framework

if [ -f engine/framework/SaveManager.ts ]; then
  echo "skip: engine/framework/SaveManager.ts already exists"
else
cat > engine/framework/SaveManager.ts << 'EOF'
import { events } from '../events/EventBus';

export interface SaveData {
  player: {
    coins: number;
    xp: number;
    level: number;
  };
  unlockedWorlds: string[];
  achievements: string[];
  progress: Record<string, unknown>;  // per-subject/per-game progress, shape TBD as games are built
  settings: {
    sound: boolean;
    language: string;
  };
}

const STORAGE_KEY = 'surrellbrew:save';

function defaultSave(): SaveData {
  return {
    player: { coins: 0, xp: 0, level: 1 },
    unlockedWorlds: [],
    achievements: [],
    progress: {},
    settings: { sound: true, language: 'en' },
  };
}

/**
 * The single owner of persisted state. Games and other managers never
 * touch localStorage directly — they call SaveManager.save()/load(), the
 * same way they call QuestionManager.get() instead of owning data files.
 *
 * Auto-syncs with RewardSystem via the event bus: every 'answer:correct'
 * and 'level:up' updates the in-memory save and persists it. If you'd
 * rather batch writes (e.g. only save on scene exit), swap the immediate
 * `this.save()` calls below for a debounced version.
 */
export class SaveManager {
  private data: SaveData = defaultSave();
  private loaded = false;

  load(): SaveData {
    if (this.loaded) return this.data;

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      this.data = raw ? { ...defaultSave(), ...JSON.parse(raw) } : defaultSave();
    } catch {
      // Corrupt or inaccessible storage — fall back to defaults rather than crash.
      this.data = defaultSave();
    }

    this.loaded = true;
    return this.data;
  }

  save(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Storage full / disabled (private browsing, etc.) — fail silently.
      // Consider surfacing this to the player if it happens repeatedly.
    }
  }

  get(): SaveData {
    return this.load();
  }

  unlockWorld(worldId: string): void {
    const data = this.load();
    if (!data.unlockedWorlds.includes(worldId)) {
      data.unlockedWorlds.push(worldId);
      this.save();
    }
  }

  unlockAchievement(id: string): void {
    const data = this.load();
    if (!data.achievements.includes(id)) {
      data.achievements.push(id);
      this.save();
    }
  }

  setProgress(key: string, value: unknown): void {
    const data = this.load();
    data.progress[key] = value;
    this.save();
  }

  updateSettings(patch: Partial<SaveData['settings']>): void {
    const data = this.load();
    Object.assign(data.settings, patch);
    this.save();
  }

  /** Wipes persisted state — expose behind a confirm dialog, not a bare button. */
  reset(): void {
    this.data = defaultSave();
    this.save();
  }
}

export const saveManager = new SaveManager();

// --- Auto-sync with RewardSystem --------------------------------------------
// RewardSystem owns the in-session XP/coins math; SaveManager just mirrors
// the result into persisted storage whenever it changes.
events.on<{ xpGained: number; coinsGained: number }>('answer:correct', ({ xpGained, coinsGained }) => {
  const data = saveManager.load();
  data.player.xp += xpGained;
  data.player.coins += coinsGained;
  saveManager.save();
});

events.on<{ level: number }>('level:up', ({ level }) => {
  const data = saveManager.load();
  data.player.level = level;
  saveManager.save();
});
EOF
echo "created: engine/framework/SaveManager.ts"
fi

echo ""
echo "Done. Usage:"
echo ""
echo "  import { saveManager } from '../../../engine/framework/SaveManager';"
echo ""
echo "  // On game boot, before RewardSystem starts awarding XP:"
echo "  const save = saveManager.load();"
echo "  rewards.hydrate(save.player);"
echo ""
echo "  // Anywhere else:"
echo "  saveManager.unlockWorld('space-theme');"
echo "  saveManager.updateSettings({ sound: false });"
echo ""
echo "Note: XP/coins persist automatically via the event bus — you don't"
echo "need to call save() yourself for those. You only call it directly"
echo "for worlds/achievements/progress/settings."
