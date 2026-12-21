// FSRS-6 geheugenmodel (Free Spaced Repetition Scheduler).
// Formules en standaardgewichten volgen de open-source implementatie ts-fsrs (MIT, open-spaced-repetition).
// Elke kaart heeft een stabiliteit S (dagen tot 90% kans op onthouden) en een moeilijkheid D (1-10).

export const W = [
  0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796,
  1.4835, 0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542,
];
export const Rating = { Again: 1, Hard: 2, Good: 3, Easy: 4 };
export const State = { New: 0, Learning: 1, Review: 2, Relearning: 3 };

const DAY = 86400000;
const MIN = 60000;
const S_MIN = 0.001;
const S_MAX = 36500;
const clamp = (x, a, b) => Math.min(Math.max(x, a), b);

const DECAY = -W[20];
const FACTOR = Math.exp(Math.log(0.9) / DECAY) - 1;

// Kans dat je het nog weet na t dagen met stabiliteit s.
export function retrievability(t, s) {
  if (!s) return 0;
  return Math.pow(1 + (FACTOR * Math.max(t, 0)) / s, DECAY);
}

// Interval in dagen voor een gewenste kans op onthouden.
export function intervalFor(s, retention = 0.9) {
  return (s / FACTOR) * (Math.pow(retention, 1 / DECAY) - 1);
}

const initS = (g) => Math.max(W[g - 1], 0.1);
const initD = (g) => W[4] - Math.exp((g - 1) * W[5]) + 1;
function nextD(d, g) {
  const delta = -W[6] * (g - 3);
  const nd = d + (delta * (10 - d)) / 9; // lineaire demping
  return clamp(W[7] * initD(4) + (1 - W[7]) * nd, 1, 10); // terug naar het gemiddelde
}
function recallS(d, s, r, g) {
  const hard = g === 2 ? W[15] : 1;
  const easy = g === 4 ? W[16] : 1;
  return clamp(s * (1 + Math.exp(W[8]) * (11 - d) * Math.pow(s, -W[9]) * (Math.exp((1 - r) * W[10]) - 1) * hard * easy), S_MIN, S_MAX);
}
function forgetS(d, s, r) {
  const sf = W[11] * Math.pow(d, -W[12]) * (Math.pow(s + 1, W[13]) - 1) * Math.exp((1 - r) * W[14]);
  return clamp(Math.min(sf, s / Math.exp(W[17] * W[18])), S_MIN, S_MAX);
}
function shortTermS(s, g) {
  let sinc = Math.pow(s, -W[19]) * Math.exp(W[17] * (g - 3 + W[18]));
  if (g >= 2) sinc = Math.max(sinc, 1);
  return clamp(s * sinc, S_MIN, S_MAX);
}

// Leerstappen (minuten) voor nieuwe en vergeten kaarten.
const LEARN_STEPS = [1, 10];
const RELEARN_STEPS = [10];

export function newCard() {
  return { st: State.New, s: 0, d: 0, due: 0, last: 0, reps: 0, lapses: 0, step: 0 };
}

// Verwerk een beoordeling. Geeft een nieuwe kaart terug (de oude blijft onveranderd voor 'ongedaan maken').
export function review(card, g, now = Date.now(), retention = 0.9, maxIvl = 365) {
  const c = { ...card };
  const elapsedDays = c.last ? (now - c.last) / DAY : 0;
  const r = c.st === State.New ? 1 : retrievability(elapsedDays, c.s);

  if (c.st === State.New) {
    c.s = initS(g);
    c.d = clamp(initD(g), 1, 10);
  } else if (elapsedDays < 1 && c.st !== State.Review) {
    c.s = shortTermS(c.s, g);
    c.d = nextD(c.d, g);
  } else if (g === Rating.Again) {
    c.s = forgetS(c.d, c.s, r);
    c.d = nextD(c.d, g);
  } else {
    c.s = elapsedDays < 1 ? shortTermS(c.s, g) : recallS(c.d, c.s, r, g);
    c.d = nextD(c.d, g);
  }

  c.reps += 1;
  c.last = now;

  const toReviewDays = () => {
    let ivl = Math.round(clamp(intervalFor(c.s, retention), 1, maxIvl));
    if (g === Rating.Hard) ivl = Math.max(1, Math.round(ivl * 0.85));
    if (ivl > 2) ivl = Math.round(ivl * (0.95 + Math.random() * 0.1)); // klein beetje spreiding
    return ivl;
  };

  if (c.st === State.New || c.st === State.Learning) {
    if (g === Rating.Again) { c.st = State.Learning; c.step = 0; c.due = now + LEARN_STEPS[0] * MIN; }
    else if (g === Rating.Hard) { c.st = State.Learning; c.due = now + (LEARN_STEPS[c.step] ?? 10) * MIN * 1.5; }
    else if (g === Rating.Good && c.step + 1 < LEARN_STEPS.length) { c.st = State.Learning; c.step += 1; c.due = now + LEARN_STEPS[c.step] * MIN; }
    else { c.st = State.Review; c.step = 0; c.due = now + toReviewDays() * DAY; }
  } else if (c.st === State.Review) {
    if (g === Rating.Again) { c.lapses += 1; c.st = State.Relearning; c.step = 0; c.due = now + RELEARN_STEPS[0] * MIN; }
    else c.due = now + toReviewDays() * DAY;
  } else { // Relearning
    if (g === Rating.Again) { c.step = 0; c.due = now + RELEARN_STEPS[0] * MIN; }
    else if (g === Rating.Hard) c.due = now + RELEARN_STEPS[0] * MIN * 1.5;
    else { c.st = State.Review; c.step = 0; c.due = now + toReviewDays() * DAY; }
  }
  return c;
}

// Zet een kaart als "al bekend" (na de plaatsingstoets). De eerste herhaling volgt snel, zodat we het controleren.
export function seedKnown(now, days) {
  return { st: State.Review, s: days, d: 4.5, due: now + Math.max(1, Math.round(days * (0.4 + Math.random() * 0.6))) * DAY, last: now, reps: 1, lapses: 0, step: 0, seeded: true };
}

export function currentR(card, now = Date.now()) {
  if (!card || card.st === State.New || !card.last) return 0;
  return retrievability((now - card.last) / DAY, card.s);
}

export const DAY_MS = DAY;
