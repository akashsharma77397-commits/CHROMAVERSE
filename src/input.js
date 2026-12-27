// One keyboard owner for gameplay and UI. Movement is cleared on focus loss
// and scene changes so keys held in a modal cannot move the player.
const bindings = {
  left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'],
  jump: ['KeyW', 'ArrowUp', 'Space']
};

export class InputRouter {
  constructor() {
    this.keys = new Set();
    this.jump = false;
  }
  down(action) { return bindings[action].some(key => this.keys.has(key)); }
  consumeJump() { const pressed = this.jump; this.jump = false; return pressed; }
  clear() { this.keys.clear(); this.jump = false; }
  install(target, getScreen, action) {
    target.addEventListener('blur', () => this.clear());
    target.addEventListener('keyup', e => this.keys.delete(e.code));
    target.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const screen = getScreen();
      if (screen === 'hud') {
        const movement = Object.values(bindings).some(keys => keys.includes(e.code));
        if (movement) {
          e.preventDefault();
          if (!e.repeat && bindings.jump.includes(e.code)) this.jump = true;
          if (!e.repeat) this.keys.add(e.code);
          return;
        }
      }
      if (!e.repeat && ['Escape', 'KeyF', 'KeyE', 'KeyR', 'Enter', 'KeyN',
        'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6'].includes(e.code)) {
        // Native buttons retain Enter activation outside gameplay.
        if (e.code === 'Enter' && e.target?.tagName === 'BUTTON') return;
        if (action(e.code, screen)) e.preventDefault();
      }
    });
  }
}
export const input = new InputRouter();
