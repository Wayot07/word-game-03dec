// Echo Words starts here: build a fresh game, wire its controls, draw the
// title screen — or stage one of the ?shot= scenes for a screenshot.
import { createGame } from './state.js';
import { keepFocus, wireControls } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const game = createGame();
wireControls(game);
keepFocus(game);

const shot = new URLSearchParams(window.location.search).get('shot');
if (shot !== null) {
  stageShot(shot, game);
  render(game);
  // The screenshot tool waits for this flag before it takes the frame.
  window.__shotReady = true;
} else {
  render(game);
}
