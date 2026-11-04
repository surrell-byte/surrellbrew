import {
  CANVAS_W,
  FINISH_TILE,
  TILES_PER_ROW,
  TRACK_BOTTOM,
  TRACK_MARGIN_X,
  TRACK_TILES,
  TRACK_TOP,
} from '../config';

export interface TrackPoint {
  x: number;
  y: number;
}

export function tileCenter(tile: number): TrackPoint {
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

export function fullPath(): TrackPoint[] {
  return Array.from({ length: TRACK_TILES + 2 }, (_, tile) => tileCenter(tile));
}
