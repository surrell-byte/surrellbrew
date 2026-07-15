type Listener<T> = (payload: T) => void;

/**
 * A minimal typed pub/sub bus. Any manager can emit an event; any number
 * of other managers/scenes can listen without knowing about each other.
 * RewardSystem emits 'answer:correct' / 'answer:wrong' — AnalyticsManager
 * and SaveManager will each subscribe independently once built.
 */
export class EventBus {
  private listeners = new Map<string, Set<Listener<any>>>();

  on<T = unknown>(event: string, listener: Listener<T>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(listener);

    // Returns an unsubscribe function so callers can clean up in exit().
    return () => this.off(event, listener);
  }

  off<T = unknown>(event: string, listener: Listener<T>): void {
    this.listeners.get(event)?.delete(listener);
  }

  emit<T = unknown>(event: string, payload: T): void {
    this.listeners.get(event)?.forEach((listener) => listener(payload));
  }

  clear(event?: string): void {
    if (event) {
      this.listeners.delete(event);
    } else {
      this.listeners.clear();
    }
  }
}

// One shared bus for the whole game session. Framework managers (Reward,
// Analytics, Save) all import this same instance rather than being wired
// together manually by each game.
export const events = new EventBus();
