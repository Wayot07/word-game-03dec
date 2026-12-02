// Drawing Echo Words into the page: one screen at a time, every word and
// number readable at a glance, so a screenshot carries the whole game.
import { SCREEN_FINAL, SCREEN_PLAY, SCREEN_ROUND_END, SCREEN_TITLE, currentRound } from './state.js';
import { ROUND_SECONDS, ROUNDS, gradeForTotal } from './rounds.js';

function show(id) {
  for (const section of document.querySelectorAll('.screen')) section.hidden = true;
  document.getElementById(id).hidden = false;
}

function echoChips(found) {
  if (found.length === 0) return '<p class="empty">No echoes yet — your first one goes here.</p>';
  return found
    .map((entry) => `<span class="chip${entry.bonus ? ' chip-bonus' : ''}">${entry.word.toUpperCase()} <b>+${entry.points}</b></span>`)
    .join('');
}

function renderTitle(game) {
  show('screen-title');
  document.getElementById('best-line').textContent =
    game.bestScore > 0 ? `Best total so far: ${game.bestScore} points` : 'Your first game — find your first echo.';
}

function renderPlay(game) {
  const round = currentRound(game);
  show('screen-play');
  document.getElementById('round-label').textContent = `ROUND ${round.number} OF ${ROUNDS.length}`;
  document.getElementById('prompt-word').innerHTML =
    `<span class="bookend">${round.first}</span>${round.prompt.slice(1, -1)}<span class="bookend">${round.last}</span>`;
  document.getElementById('prompt-blurb').textContent = round.blurb;
  document.getElementById('bonus-letter').textContent = round.bonus;
  document.getElementById('score-now').textContent = String(game.score);
  document.getElementById('score-target').textContent = String(round.target);
  document.getElementById('time-left').textContent = `${game.secondsLeft}s`;
  document.getElementById('time-fill').style.width = `${Math.max(0, (game.secondsLeft / ROUND_SECONDS) * 100)}%`;
  document.getElementById('found-count').textContent = String(game.found.length);
  document.getElementById('found-list').innerHTML = echoChips(game.found);
  const feedback = document.getElementById('feedback');
  if (game.feedback === null) {
    feedback.textContent = `Type a word that starts with ${round.first} and ends with ${round.last}, then press Enter.`;
    feedback.className = 'feedback feedback-info';
  } else {
    feedback.textContent = game.feedback.text;
    feedback.className = `feedback feedback-${game.feedback.kind}`;
  }
  const input = document.getElementById('guess-input');
  input.placeholder = `${round.first} … ${round.last}`;
  input.setAttribute('aria-label', `Type a word starting with ${round.first} and ending with ${round.last}`);
}

function renderRoundEnd(game) {
  const round = currentRound(game);
  show('screen-round-end');
  document.getElementById('round-result').textContent = game.roundWon ? 'ROUND WON!' : 'TIME UP — ROUND OVER';
  document.getElementById('round-result').className = game.roundWon ? 'result result-win' : 'result result-lose';
  document.getElementById('round-summary').textContent =
    `Round ${round.number}: ${game.score} points from ${game.found.length} echo${game.found.length === 1 ? '' : 'es'} — target was ${round.target}.`;
  document.getElementById('round-best').textContent =
    game.bestEcho === null
      ? 'No echo found this round.'
      : `Best echo: ${game.bestEcho.word.toUpperCase()} (+${game.bestEcho.points})`;
  document.getElementById('round-echoes').innerHTML = echoChips(game.found);
  document.getElementById('total-so-far').textContent = `Total so far: ${game.totalScore} points · ${game.roundsWon} of ${game.roundIndex + 1} rounds won`;
  document.getElementById('next-round-btn').textContent = `Next round: ${ROUNDS[game.roundIndex + 1].prompt}`;
}

function renderFinal(game) {
  show('screen-final');
  document.getElementById('final-grade').textContent = gradeForTotal(game.totalScore);
  document.getElementById('final-total').textContent = `${game.totalScore} points`;
  document.getElementById('final-rounds').textContent =
    `You won ${game.roundsWon} of ${ROUNDS.length} rounds and found ${game.found.length} echoes in the last round.`;
  document.getElementById('final-best').textContent =
    game.bestEcho === null
      ? 'No echo found — play again and find your first one.'
      : `Best echo of the game: ${game.bestEcho.word.toUpperCase()} (+${game.bestEcho.points})`;
  document.getElementById('final-echoes').innerHTML = echoChips(game.found);
}

// Redraw the screen the game is on, and keep the status line for screen
// readers in step.
export function render(game) {
  if (game.screen === SCREEN_TITLE) renderTitle(game);
  else if (game.screen === SCREEN_PLAY) renderPlay(game);
  else if (game.screen === SCREEN_ROUND_END) renderRoundEnd(game);
  else if (game.screen === SCREEN_FINAL) renderFinal(game);
  const status = document.getElementById('status');
  if (game.screen === SCREEN_PLAY) {
    status.textContent = `Round ${currentRound(game).number}, ${game.secondsLeft} seconds left, ${game.score} points.`;
  }
}
