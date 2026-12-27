import { OPENING, STORY } from './storyData.js';

// Story cards never pause physics or capture movement input.
export class StoryDirector {
  constructor() { this.seen = new Set(); this.timer = null; this.node = null; this.queue = []; }

  chapter(id) {
    if (!STORY[id] || this.seen.has(id)) return;
    this.seen.add(id);
    const opening = id === 'silent-village' && !this.seen.has('opening');
    if (opening) this.seen.add('opening');
    this.dismiss();
    this.queue = [...(opening ? OPENING : []), { title: STORY[id].title, text: STORY[id].intro }];
    this.next();
  }

  next() {
    this.removeCard();
    const card = this.queue.shift();
    if (!card) return;
    const node = document.createElement('aside');
    node.className = 'cv-story-card';
    if (OPENING.includes(card)) {
      node.classList.add('is-opening');
      node.dataset.stage = String(OPENING.indexOf(card));
    }
    const heading = document.createElement('strong');
    heading.textContent = card.title;
    const body = document.createElement('p');
    body.textContent = card.text;
    const skip = document.createElement('button');
    skip.type = 'button';
    skip.textContent = 'Skip story';
    skip.addEventListener('click', () => this.dismiss());
    node.append(heading, body, skip);
    document.body.append(node);
    this.node = node;
    this.keyHandler = event => {
      if (event.code === 'Tab' || event.code.startsWith('Shift')) return;
      this.dismiss();
      if (event.code === 'Escape') { event.preventDefault(); event.stopImmediatePropagation(); }
    };
    window.addEventListener('keydown', this.keyHandler, true);
    this.timer = window.setTimeout(() => this.next(), card === OPENING[0] || card === OPENING[1] || card === OPENING[2] ? 2400 : 4200);
  }

  removeCard() {
    if (this.timer !== null) window.clearTimeout(this.timer);
    this.timer = null;
    if (this.keyHandler) window.removeEventListener('keydown', this.keyHandler, true);
    this.keyHandler = null;
    this.node?.remove();
    this.node = null;
  }

  dismiss() { this.queue = []; this.removeCard(); }
}

export const story = new StoryDirector();
