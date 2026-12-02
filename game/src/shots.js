// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh game with fixed words, so the frame is what a
// real game looks like and the same scene always gives the same frame.
import { SCREEN_TITLE, endRound, startRound, submitGuess } from './state.js';

// Echoes the play scene has already found, in the order a player typed them.
const PLAY_ECHOES = ['tower', 'tailor', 'tiger', 'tender', 'timber'];
// Echoes the end scene found before the clock ran out.
const END_ECHOES = ['tower', 'tailor', 'tiger'];

/**
 * Set `game` to the named scene (start, play or end; any other name is start)
 * and return the word left half-typed in the guess box for the play scene.
 */
export function stageShot(name, game) {
  if (name === 'play') {
    startRound(game, 0);
    for (const word of PLAY_ECHOES) submitGuess(game, word);
    game.secondsLeft = 32;
    const input = document.getElementById('guess-input');
    input.value = 'tamer';
    return game;
  }
  if (name === 'end') {
    startRound(game, 0);
    for (const word of END_ECHOES) submitGuess(game, word);
    game.secondsLeft = 0;
    endRound(game);
    return game;
  }
  game.screen = SCREEN_TITLE;
  return game;
}
