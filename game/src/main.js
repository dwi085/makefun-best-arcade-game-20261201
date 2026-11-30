// Emberfall — main.js
// Boot: create the game, start its frame loop, and expose a small handle
// (window.__emberfall) so a test driver can watch the game run and drive it.

import { Game } from './game.js';

const canvas = document.getElementById('game');
const game = new Game(canvas);
game.run();

window.__emberfall = {
  snapshot: () => game.snapshot(),
  start: () => game.start(),
  // The game object itself, for test drivers (e.g. forcing a game over to
  // photograph the end screen). Gameplay never reads this handle.
  game,
};
