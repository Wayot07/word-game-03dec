// The rules of Echo Words, kept apart from the screen: what a round is, what
// an echo is, and what every guess earns or is refused for.
import { isKnownWord } from './words.js';
import { MIN_WORD_LENGTH, ROUND_SECONDS, ROUNDS, pointsForEcho } from './rounds.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_ROUND_END = 'round-end';
export const SCREEN_FINAL = 'final';

// One fresh game: three rounds, no score yet, sitting on the title screen.
export function createGame() {
  return {
    screen: SCREEN_TITLE,
    roundIndex: 0,
    score: 0,
    totalScore: 0,
    found: [],
    foundSet: new Set(),
    feedback: null,
    secondsLeft: ROUND_SECONDS,
    roundWon: false,
    roundsWon: 0,
    bestEcho: null,
    bestScore: 0,
  };
}

// The round being played right now.
export function currentRound(game) {
  return ROUNDS[game.roundIndex];
}

// Start a round: empty the found list, reset the clock, open the play screen.
export function startRound(game, roundIndex) {
  game.roundIndex = roundIndex;
  game.score = 0;
  game.found = [];
  game.foundSet = new Set();
  game.feedback = null;
  game.secondsLeft = ROUND_SECONDS;
  game.roundWon = false;
  game.screen = SCREEN_PLAY;
  return game;
}

// A guess is an echo when it starts and ends with the prompt's bookends.
function echoProblem(round, word) {
  if (word.length < MIN_WORD_LENGTH) return `Too short — echoes need ${MIN_WORD_LENGTH} letters or more.`;
  if (word[0] !== round.first.toLowerCase()) return `Must start with ${round.first}.`;
  if (word[word.length - 1] !== round.last.toLowerCase()) return `Must end with ${round.last}.`;
  return null;
}

// Judge one typed guess: accept it and score it, or refuse it with the reason
// the player can see and fix. Returns the feedback to show.
export function submitGuess(game, rawGuess) {
  const round = currentRound(game);
  const word = rawGuess.trim().toLowerCase();
  if (word === '') {
    game.feedback = { kind: 'info', text: 'Type a word, then press Enter.' };
    return game.feedback;
  }
  const problem = echoProblem(round, word);
  if (problem !== null) {
    game.feedback = { kind: 'reject', text: `${word.toUpperCase()} — ${problem}` };
    return game.feedback;
  }
  if (game.foundSet.has(word)) {
    game.feedback = { kind: 'reject', text: `${word.toUpperCase()} — already found. Try another echo.` };
    return game.feedback;
  }
  if (!isKnownWord(word)) {
    game.feedback = { kind: 'reject', text: `${word.toUpperCase()} — not in our word list. Try another echo.` };
    return game.feedback;
  }
  const bonus = word.includes(round.bonus.toLowerCase());
  const points = pointsForEcho(word.length) * (bonus ? 2 : 1);
  game.found.push({ word, points, bonus });
  game.foundSet.add(word);
  game.score += points;
  if (points > (game.bestEcho?.points ?? 0)) game.bestEcho = { word, points };
  game.feedback = {
    kind: 'accept',
    text: bonus
      ? `${word.toUpperCase()} echoes ${round.prompt}! +${points} (bonus ×2 for ${round.bonus})`
      : `${word.toUpperCase()} echoes ${round.prompt}! +${points}`,
  };
  return game.feedback;
}

// One second of clock: when it runs out, the round ends and the win is judged
// against the round's target.
export function tickClock(game) {
  if (game.screen !== SCREEN_PLAY) return false;
  game.secondsLeft -= 1;
  if (game.secondsLeft > 0) return false;
  return endRound(game);
}

// Close the current round: bank its score, count the win, open the results.
export function endRound(game) {
  const round = currentRound(game);
  game.roundWon = game.score >= round.target;
  if (game.roundWon) game.roundsWon += 1;
  game.totalScore += game.score;
  game.screen = game.roundIndex + 1 >= ROUNDS.length ? SCREEN_FINAL : SCREEN_ROUND_END;
  return true;
}

// The best echo across the whole game so far, for the final screen.
export function bestEchoOverall(game) {
  return game.bestEcho;
}
