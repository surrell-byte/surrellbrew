export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Circle {
  x: number;
  y: number;
  radius: number;
}

export const Collision = {
  boxOverlap(a: Box, b: Box): boolean {
    return (
      a.x - a.width / 2 < b.x + b.width / 2 &&
      a.x + a.width / 2 > b.x - b.width / 2 &&
      a.y - a.height / 2 < b.y + b.height / 2 &&
      a.y + a.height / 2 > b.y - b.height / 2
    );
  },

  circleOverlap(a: Circle, b: Circle): boolean {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const r = a.radius + b.radius;
    return dx * dx + dy * dy < r * r;
  },

  pointInBox(px: number, py: number, box: Box): boolean {
    return (
      px > box.x - box.width / 2 &&
      px < box.x + box.width / 2 &&
      py > box.y - box.height / 2 &&
      py < box.y + box.height / 2
    );
  },
};
