// The three rounds of Echo Words: each round's prompt word sets the echo
// bookends (first and last letter), its bonus letter doubles any echo that
// contains it, and its target is the score that wins the round.
export const ROUND_SECONDS = 60;
export const MIN_WORD_LENGTH = 3;

export const ROUNDS = [
  {
    number: 1,
    prompt: 'TIGER',
    first: 'T',
    last: 'R',
    bonus: 'A',
    target: 120,
    blurb: 'Warm up: T … R echoes are everywhere.',
  },
  {
    number: 2,
    prompt: 'PLANET',
    first: 'P',
    last: 'T',
    bonus: 'E',
    target: 140,
    blurb: 'Faster now: P … T echoes, bonus on E.',
  },
  {
    number: 3,
    prompt: 'WIZARD',
    first: 'W',
    last: 'D',
    bonus: 'I',
    target: 120,
    blurb: 'The hard one: rare W … D echoes, bonus on I.',
  },
];

// Points for an echo of a given length: longer echoes are worth more, so
// reaching for a big word beats spamming short ones.
export function pointsForEcho(length) {
  if (length <= 3) return 10;
  if (length === 4) return 15;
  if (length === 5) return 25;
  if (length === 6) return 35;
  if (length === 7) return 50;
  return 50 + 10 * (length - 7);
}

// The grade the final screen awards for the whole game's total score.
export function gradeForTotal(total) {
  if (total >= 500) return 'ECHO MASTER';
  if (total >= 400) return 'WORD WEAVER';
  if (total >= 300) return 'ECHO HUNTER';
  if (total >= 200) return 'WORD FINDER';
  return 'ECHO ROOKIE';
}
