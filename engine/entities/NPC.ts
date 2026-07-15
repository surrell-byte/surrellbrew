import { Entity } from './Entity';

export type NPCBehavior = (npc: NPC, dt: number) => void;

/**
 * Generic non-player entity. Give it a behavior function instead of
 * subclassing for every enemy/obstacle type - most games only need
 * a handful of small variations.
 */
export class NPC extends Entity {
  behavior: NPCBehavior | null = null;

  update(dt: number): void {
    this.behavior?.(this, dt);
    super.update(dt);
  }
}
