export interface ArcherColor {
  body: string;
  sleeve: string;
  hair: string;
  skin: string;
  bow: string;
  name: string;
}

export const COLORS: Record<string, ArcherColor> = {
  red: { body: '#c0392b', sleeve: '#922b21', hair: '#3d1108', skin: '#f5c6a0', bow: '#8B4513', name: 'Red' },
  green: { body: '#27ae60', sleeve: '#1e8449', hair: '#3e2723', skin: '#f5c6a0', bow: '#6d4c41', name: 'Green' },
  yellow: { body: '#f39c12', sleeve: '#d68910', hair: '#4e342e', skin: '#f5c6a0', bow: '#795548', name: 'Yellow' },
  blue: { body: '#2471a3', sleeve: '#1a5276', hair: '#212121', skin: '#f5c6a0', bow: '#37474f', name: 'Blue' },
};

export const COLOR_KEYS = ['red', 'green', 'yellow', 'blue'] as const;

export type ColorKey = (typeof COLOR_KEYS)[number];

// Backing colors for the three shot tiles (tile-1/2/3 in markup + CSS)
export const TILE_COLORS = ['#c0392b', '#1a5276', '#27ae60'];
