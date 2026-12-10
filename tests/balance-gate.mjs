// Balance checks (XP an hour between skills, class damage bands, gear-strength
// rules, economy rates) that the owner has chosen to leave out of their bands
// for now (December 2026). They no longer hold up a deploy: they are skipped in
// the usual run and checked with `npm run test:balance` (BALANCE=1), so the
// numbers can be tuned back in one go later.
export const BALANCE = { skip: process.env.BALANCE ? false : 'balance check: run with npm run test:balance' };
