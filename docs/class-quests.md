# Class jobs: writing guide

Every class gets **three repeatable jobs** about its own line of work: a
Delivery Rider runs food orders across the island, a Swordsman keeps an edge
and answers challenges, a Wizard minds wards and runes. In the game they are
called **Class jobs**: a "Class jobs" filter in the Journal's quest list, and an
"Any work for a <Class>?" line in the giver's conversation.

Pilots written so far: `delivery_rider`, `hawker` (street.js), `swordsman`
(fantasyMelee.js) and `wizard` (fantasyRanged.js). Copy their shape.

## Where things live

| Path | What |
|---|---|
| `src/data/classQuests/<group>.js` | The jobs, one file per group of classes (below) |
| `src/data/classQuests/index.js` | Merges the files, checks every id, and lists the classes still to write |
| `src/game/classquests.js` | The engine: offering, one-at-a-time, the wait, the pay, save data |
| `src/game/regionquests.js` | Runs the steps (the same engine as region quests and town errands) |
| `src/ui/classjobsui.js` | The Journal's Class jobs view |
| `tests/class-quests.test.mjs` | Checks the data and plays every pilot job through |
| `tools/classQuests/list-ids.mjs` | Prints every id you can use |

### Which file a class goes in

| File | Classes |
|---|---|
| `fantasyMelee.js` | rogue, swordsman, corsair, paladin, knight, berserker, juggernaut, gladiator, lancer, brawler, samurai, halberdier, monk |
| `fantasyRanged.js` | merchant, archer, ranger, pistoler, sniper, ninja, wizard, sorcerer, priest, zealot, dancer |
| `street.js` | hawker, fisher, tailor, delivery_rider, tuition_teacher, civil_servant, policeman, ns_regular |
| `service.js` | unemployed, firefighter, staff_nurse, estate_technician, bus_captain, barber, florist, wildlife_rescuer |
| `city.js` | social_influencer, financial_advisor, property_agent, middle_manager, startup_founder, personal_trainer, kopitiam_barista, mrt_controller |
| `neighbourhood.js` | queue_marshal, durian_seller, wedding_emcee, carpark_attendant, karung_guni, event_photographer, bubble_tea_barista, karaoke_host |

`node tools/classQuests/list-ids.mjs classes` prints the same table with each
class's fighting skill and how many jobs it has.

## The format

```js
export const CLASS_QUESTS = {
  delivery_rider: {
    life: 'agility',              // the related life skill the jobs pay
    quests: [
      {
        id: 'cq_delivery_rider_lunch_rush',   // saved in players' games: never rename
        name: 'Lunch Rush',
        giver: 'town_kampong_salma',          // a townsperson (list-ids people)
        desc: 'One line for the journal card.',
        offer: 'What the giver asks for, in their voice.',
        thanks: 'What the giver says about it while it waits to be done again.',
        effort: 1,      // optional, 0.5-2: how much work it is. Scales the pay
        level: 1,       // optional: the fight level needed to take it
        life: 'cooking',// optional: a different life skill for this one job
        steps: [ ... ],
      },
      // two more
    ],
  },
};
```

- **ids**: `cq_<class id>_<slug>`, lower case, digits and `_`. They are saved
  (the running job, each job's wait and times done), so never rename or reuse one.
- **giver** and every `to`: a townsperson who talks through the quest
  dialogue. `list-ids people` lists all 66, with where each stands. Prefer
  people in the job's own part of the island; no new people or art are needed.
- **Fighting skill** is not written: it comes from the class (melee pays Melee,
  which Strength follows; ranged pays Ranged; magic pays Magic; Dancers pay Agility).
- **life**: any skill outside the Combat group (`list-ids skills`), but not
  the class's fighting skill (so a Dancer can't take Agility).

### Steps

Two to six steps, done in order. End with a `talk` or a `give`, so the job
closes with someone. Every step has a `text` (the journal line, an
instruction: "Deliver two chicken rice to Uncle Hock").

| Kind | Fields | What the player does |
|---|---|---|
| `talk` | `to?`, `text`, `reply`, `say` | Talks to the giver (or `to`): picks `reply`, hears `say` |
| `give` | `item`, `qty` (1-50), `to?`, `via`, `zone?`, `text`, `label?`, `say` | Brings items to the giver (or `to`). `label` is the hand-in line, `say` the answer |
| `kill` | `family` or `npc`, `qty` (1-30), `text` | Defeats that many. "Go" starts auto battle on them |
| `foe` | `npc`, `name`, `where`, `text` | A named, tougher one of `npc` turns up beside its kind in `where`. One fight |

`via` says where a `give`'s items come from (the first one still needed is
where "Go" leads):

- `{ shop: 'hawker' }` buy them from that shopkeeper (`list-ids shops`: the
  shop must stock the item). Coins spent at a shop are paid back with the reward.
- `{ obj: 'tree' }` gather them at that object.
- `{ need: 'paper_reed', qty: 2, obj: 'mint_verge' }` fetch an ingredient
  first, then `{ obj: 'paper_press', make: true }` make the item there.
- `{ fish: 'raw_anchovy', obj: 'fishing_spot' }` fish for it.

`zone` (a place from `list-ids places`) keeps the shopping or gathering to one
district: a delivery's pick-up point ("collect at the Kampong Glam hawker,
deliver in Chinatown"). The test checks the place really has that shop or object.

**Kills: use `family`.** A family (`list-ids families`) is every size of a
kind of monster, and "Go" picks one that suits the player's level, so the job
works at level 5 and at level 2,000. Families such as `imp`, `wild_boar`,
`jungle_spider`, `reef_shark`, `wraith`, `stone_golem` and `forest_drake` run
from about level 7 to 4,000. Small families (`rat`, `goblin`, `mosquito`,
`stray_dog`, `will_o_wisp`) are fine for flavour: a strong player clears them
in seconds. Use `npc` only when the job is about one exact kind.

A `foe` needs `where`, a place where `npc` lives (check the region quests in
`src/data/regionQuests.js` for kinds and places they already use, such as a
`goblin` on Bukit Timah).

## The pay (and why it is not an exploit)

Pay is worked out when the job is handed in (`classJobPayout` in
`src/game/classquests.js`), from the player's levels at that moment:

- **Fighting skill**: 1.5 levels' worth of XP at the current level, times `effort`.
- **Life skill**: 0.5 of a level's worth at the current level, times `effort`.
- **Coins**: (150 + 3 × fight level) × `effort`, plus the shop price of
  anything the job had to buy.

A level costs more as you go up, so the jobs stay worth doing late, but they
can never beat plain training: a fighting level near 99 takes a minute or two
of auto battle (`node tools/balance/xp.mjs --geared`: about 160M XP an hour
against about 2M a level), and a job takes several minutes. The kills on the
way pay their own XP as usual. Golden hours and other XP bonuses apply on top,
as for every reward. Set `effort` honestly: 1 for three quick steps, up to 1.5
for a cross-island run or a named foe.

## Repeating

- One class job on the go at a time. A player can take one from its giver or
  with "Take job" in the Journal, and can "Give up" a job there (no pay, no wait).
- A finished job can be taken again after **10 minutes of play**
  (`CLASS_JOB_COOLDOWN_MS`); the three jobs rotate.
- Only the player's own class's jobs are offered. A job left over from another
  class is dropped quietly.
- Saved in `classJobs` in the save (optional: an older save starts with none).
  Class jobs are not in `game.quests`, so they never count as quests to finish.

## Checklist for a class

1. Pick the class's file from the table, and a `life` skill that fits the job.
2. Write three jobs that are clearly about this class's work. Use people and
   places that fit: a Firefighter at Changi or the Rift outpost, a Fisher with
   Old Fisherman Osman. Mix the step kinds: at least one fight and one
   errand or hand-in across the three.
3. British spelling, plain words, no ALL CAPS. Keep `desc` to one line.
4. `node tools/classQuests/list-ids.mjs people shops families places` for ids;
   `node tools/classQuests/list-ids.mjs items laksa` to search items.
5. `node --test tests/class-quests.test.mjs`: the data check lists every
   mistake with its file, class and step. A job with a problem is left out of
   the game until it is fixed, so check the test, not the game.
6. Optional: add your class to `PILOTS` in the test to play its jobs through
   headlessly.

When every class has its three jobs, set `REQUIRE_ALL_CLASSES = true` in
`tests/class-quests.test.mjs`.
