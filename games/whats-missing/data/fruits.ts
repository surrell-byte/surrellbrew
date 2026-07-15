export interface Fruit {
  name: string;
  icon: string;
}

// The full item pool the round draws from — matches the original
// standalone HTML prototype so the port doesn't lose any content.
export const fruits: Fruit[] = [
  { name: 'Mango', icon: '🥭' },
  { name: 'Lemon', icon: '🍋' },
  { name: 'Orange', icon: '🍊' },
  { name: 'Banana', icon: '🍌' },
  { name: 'Apple', icon: '🍎' },
  { name: 'Pear', icon: '🍐' },
  { name: 'Watermelon', icon: '🍉' },
  { name: 'Grapes', icon: '🍇' },
  { name: 'Strawberry', icon: '🍓' },
  { name: 'Pineapple', icon: '🍍' },
  { name: 'Peach', icon: '🍑' },
  { name: 'Cherry', icon: '🍒' },
  { name: 'Kiwi', icon: '🥝' },
  { name: 'Blueberry', icon: '🫐' },
  { name: 'Coconut', icon: '🥥' },
];
