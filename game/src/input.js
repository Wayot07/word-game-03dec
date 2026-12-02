// Keyboard, mouse and the round clock: the only place that touches the page's
// buttons and keys, and hands every guess to the rules in state.js.
import { SCREEN_PLAY, createGame, endRound, startRound, submitGuess, tickClock } from './state.js';
import { render } from './render.js';
import { ROUNDS } from './rounds.js';

let timerId = null;

function stopClock() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
}

function startClock(game) {
  stopClock();
  timerId = setInterval(() => {
    if (tickClock(game)) {
      stopClock();
      if (game.totalScore > game.bestScore) game.bestScore = game.totalScore;
    }
    render(game);
  }, 1000);
}

// Wire every control on the page to the game it drives.
export function wireControls(game) {
  const input = document.getElementById('guess-input');

  document.getElementById('start-btn').addEventListener('click', () => {
    startRound(game, 0);
    render(game);
    startClock(game);
    input.value = '';
    input.focus();
  });

  document.getElementById('how-btn').addEventListener('click', () => {
    document.getElementById('how-panel').hidden = !document.getElementById('how-panel').hidden;
  });

  input.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    submitGuess(game, input.value);
    input.value = '';
    render(game);
    input.focus();
  });

  document.getElementById('submit-btn').addEventListener('click', () => {
    submitGuess(game, input.value);
    input.value = '';
    render(game);
    input.focus();
  });

  document.getElementById('end-round-btn').addEventListener('click', () => {
    stopClock();
    endRound(game);
    if (game.totalScore > game.bestScore) game.bestScore = game.totalScore;
    render(game);
  });

  document.getElementById('next-round-btn').addEventListener('click', () => {
    startRound(game, game.roundIndex + 1);
    render(game);
    startClock(game);
    input.value = '';
    input.focus();
  });

  document.getElementById('again-btn').addEventListener('click', () => {
    const fresh = createGame();
    fresh.bestScore = game.bestScore;
    Object.assign(game, fresh);
    render(game);
    input.value = '';
  });

  document.getElementById('title-btn').addEventListener('click', () => {
    stopClock();
    const fresh = createGame();
    fresh.bestScore = game.bestScore;
    Object.assign(game, fresh);
    render(game);
  });
}

// Keep the play screen's input focused whenever the game is being played,
// so typing always lands in the guess box.
export function keepFocus(game) {
  document.addEventListener('click', (event) => {
    if (game.screen === SCREEN_PLAY && event.target.id !== 'guess-input') {
      document.getElementById('guess-input').focus();
    }
  });
}

export { ROUNDS };
