export const QUIZ_WAIT_SECONDS = 40;
export const QUIZ_REVEAL_SECONDS = 10;
const QUIZ_DURATION_MS = (QUIZ_WAIT_SECONDS + QUIZ_REVEAL_SECONDS) * 1000;

export const COMPONENT_DURATIONS: Record<string, number> = {
  chess: 45 * 1000,
  minecraft: 15 * 1000,
  klausuren: 15 * 1000,
  coffee: 15 * 1000,
  mensa: 30 * 1000,
  bus: 30 * 1000,
  rot: 30 * 1000,
  lamp: 15 * 1000,
  modtierlist: 20 * 1000,
  questions: QUIZ_DURATION_MS,
  gremienquiz: QUIZ_DURATION_MS,
  helfen: 30 * 1000,
  wa: 20 * 1000,
  cec: 20  * 1000,
  event: 20 * 1000
};
