export class Random {
  static float(min: number, max: number): number {
    return min + Math.random() * (max - min);
  }

  static int(min: number, max: number): number {
    return Math.floor(Random.float(min, max + 1));
  }

  static pick<T>(arr: T[]): T {
    return arr[Random.int(0, arr.length - 1)];
  }

  static shuffle<T>(arr: T[]): T[] {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  static chance(probability: number): boolean {
    return Math.random() < probability;
  }
}
