# Finding class equipment

Choose **Boss Finder → Drops my signature weapon** and sort by **Level**. The finder checks your current job. Choose **Drops my class gear** to see the base and Gilded pieces, or turn on both filters to see either kind of reward. Search for a weapon name, region or country to narrow the results.

Use **Go** for a nearby lair or **Departures** to reach another country. From overseas, **Travel map** lets you return to Singapore before changing countries. Bosses on other maps have no live timer or walking distance until you arrive.

## How many places can I hunt?

Each of the 57 jobs has **17 distinct weapon bosses**. A job has five to eight different weapon designs. Several bosses can offer the same design. The weapon's name tells you which boss inspired it. The Item Encyclopedia lists its current sources.

| Map or hunt | Bosses for each class |
| --- | ---: |
| Singapore, below level 10,000 | 11–12 |
| Singapore, Summit ranks 1–42 | 3–4 |
| Malaysia | 1 |
| Indonesia | 1 |

There is at least one hunt in each Singapore boss level range from 1–207, 208–495, 496–1,130, 1,131–4,260 and 4,261–9,999. At the Summit, look for a source in ranks 1–12, 13–30 and 31–42. Boss levels are separate from the level needed to equip the reward.

Every listed signature weapon has its own **19%** base roll. Any class can receive the drop. Every class also has two Singapore bosses for its base class gear and two for its Gilded version. These pieces roll for the player's current class at **15.2%** on a regular clear. Some bosses can offer both a weapon and a piece of gear. These rolls are independent of the opening and breaking of weak spots.

For example, a Grab PHV Driver can look for the **Five-star driver pendant** at Nian or the Jungle Spider Queen, then the **Gilded five-star driver pendant** at the Coney Island Behemoth or the Tuas Crane Colossus.

## Existing characters

Owned items retain their stats, artwork and upgrades. Past finds and completed collection titles remain on your character. If a weapon moved to a different boss, your Trophy Exchange credits and partial clears stay with the original boss. Open that boss's Collection Log page to select another target. Any current boss offering the design can provide credits for an eligible signature upgrade.

Champions keep their name, heavy attacks and normal rewards. Only eligible bosses offer part targeting. A boss still has three choices and allows two breaks in one fight.

## Maintaining the drop tables

The original 90 bosses keep their signature distribution. The remaining 80 Singapore hunts and 24 overseas hunts use explicit design IDs in `src/data/signatureHunts.js`. The item's original definition determines its job. The boss's normal combat level gates each source before the game publishes it to the reward and guide systems.

Use `SIGNATURE_BOSS_IDS` for loot sources across maps and `ALL_BOSS_IDS` for Singapore placement. Retired field lairs, temporary summons and extra spawn copies do not count as separate hunts. The 194 bosses offer 969 weapon rolls across 368 designs and 228 class gear rolls across 114 pieces.
