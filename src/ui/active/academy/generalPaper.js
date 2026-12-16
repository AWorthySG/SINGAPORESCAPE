// Original, short Paper 2 practice extracts. Each paper opens with two
// questions on A, one on B, then comparison and application across texts.
import { sets as publicLife } from './gpPublic.js';
import { sets as digital } from './gpDigital.js';
import { sets as nature } from './gpNature.js';
import { sets as community } from './gpCommunity.js';

const sets = [...publicLife, ...digital, ...nature, ...community];
export const papers = sets.map(({ title, a, b, items }) => items.map((item, i) => () => ({
  ...item,
  wrong: [...item.wrong],
  title,
  passage: i === 2 ? 'B' : 'A',
  context: i === 2 ? b : a,
  ...(i >= 3 ? { comparison: b } : {}),
})));
export const questions = papers.flat();
