// Distinct trajectories reinforce the colour symbols without relying on hue.
export function abilityOffset(colour, i, count) {
  const a = Math.PI * 2 * i / count;
  switch (colour) {
    case 'blue': return { x: (i % 2 ? 1 : -1) * (22 + i * 3), y: Math.sin(i * 1.7) * 9 };
    case 'green': return { x: Math.sin(a) * 23, y: -18 - (i % 3) * 12 };
    case 'purple': return { x: Math.cos(a + 0.7) * 32, y: Math.sin(a + 0.7) * 32 };
    case 'orange': return { x: Math.cos(a) * (22 + i * 3), y: Math.sin(a) * (22 + i * 3) - 8 };
    case 'yellow': return { x: Math.cos(a) * 44, y: Math.sin(a) * 44 };
    default: return { x: Math.cos(a) * 34, y: Math.sin(a) * 34 };
  }
}
