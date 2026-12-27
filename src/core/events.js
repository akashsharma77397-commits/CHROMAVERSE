/** Event names shared between scenes and systems. Emitted on `game.events`. */
export const EVENTS = Object.freeze({
  HARMONY_CHANGED: 'world:harmony-changed', // payload: { harmony, solved, total }
  FALLS_CHANGED: 'level:falls-changed', // payload: number of falls
  COLOURS_CHANGED: 'colour:changed', // payload: { unlocked: string[], selected: string|null }
  COLOUR_MESSAGE: 'colour:message' // payload: feedback text
});
