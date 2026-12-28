import { recordGroundHit } from './raidTreasury.js';
import { tickResidentGreetings } from './residentGreetings.js';
import { chooseAutoStrike } from './autoRotation.js';
import { RAID_PRIORITIES, focusBuilding, pillageTarget, refreshRuins, siegeAction } from './siege.js';
import { tickTownRaid, stopTownRaid, defeatRaidFoe, defeatRaidBuilding, goToRaidBuilding } from './townRaid.js';
import { classDamageFactor } from './classDamage.js';
import { awardFieldFind } from './fieldwork.js';
import { changeBlock, newGuide } from './newcomer.js';
import { abilityTiming, skillHaste, skillCost, MAX_SP, SP_REGEN } from './skillTiming.js';
import { steeringRam } from './vehicleRide.js';
import { stepBlocked } from './quickStep.js';
import { catchBlow, clearResponses, counterDamage, finishResponseTick } from './battleTiming.js';
import { advanceAwakening, resetAwakening, selectedPath } from './awakenings.js';
import { castMutation, mutatedAbility } from './skillMutations.js';
import { aimStillValid, aimTile, validAttackPick, withinReach, worldAim, worldAttackAim, worldFoe } from './worldAim.js';
import { reactToElement, clearElement } from './elementalReactions.js';
import * as BossParts from './bossParts.js';
import { noteWeaponKill } from './weaponGrowth.js';
import { autoComboPlan, nextClassStep, sustainedSetup } from './autoCombo.js';
import { advanceManualCombo, autoClassCombos, elapseManualCombo, manualComboPending, resetManualCombo } from './manualCombos.js';
import { autoSkillAllowed } from './autoSkillPrefs.js';
import { signatureDefence, signatureHit } from './awakeningSignatures.js';
import { installFoodCounters } from './foodCounters.js';
import { installAdditionalReclaimSites, installEstateReclaimSites, installReclaimSites } from './freeganism.js';
import { fieldGearId, FIELDWORK_COST } from '../data/fieldMaterials.js';
import { agilityMarkChance, specialtyRate, stallRestockTicks } from './lifespecialties.js';
import { bossPracticeTip, knownBossMove } from './bosspractice.js';
import { updateFirstJourney } from './firstjourney.js';
import { agilityClipId, OBJECTS } from '../data/objects.js';   // quest guides read node levels
import { resourceTier } from '../data/resourcelevels.js';
import { SMELT } from '../data/smithing.js';
import { gatheringSource } from '../data/gatheringLayout.js';
import { EventBus } from '../core/events.js';
import { gameNow } from '../core/loop-controller.js';
import { impactCue } from '../audio/impactProfile.js';
import { goldenMult, goldenSkills, GOLDEN_HOUR_XP } from '../data/skillhours.js';
import { buildWorld, TERRAIN } from '../data/world.js';
import { trainingBand } from '../data/trainingBands.js';
import { bestSpotsFor, installRegionalLevels } from './regionalLevels.js';
import { geographicWorld, geographicTile, legacyTile, PORT_SITES } from '../data/worldlayout.js';
import { buildRelief, setActiveRelief, tileLift } from './relief.js';
import { arrangeMining } from '../data/miningLayout.js';
import { placeEmpyreanArchive } from '../data/digsites.js';
import { placeHunterGrounds, placeSupplementalHunterSites, placeSupplementalLandSites } from './landResourceSites.js';
import { installIslandGathering } from './islandGatheringSites.js';
import { compactGatheringNodes, spaceGatheringNodes } from './resourceSpacing.js';
import { placeNewMinerals } from '../data/mineralSites.js';
import { assignFishingWaters, installAdditionalDiveSites, placeNewFishingSites, placeSupplementalWaterSites } from '../data/fishspots.js';
import { TACKLE, fishingPool, missingTackleReason, tackleForItem, tackleReason } from '../data/fishingWaters.js';
import { fishingPace } from './fishingConditions.js';
import { placeNewGroves } from '../data/woodcuttingGroves.js';
import { growWildTrees, restoreWoodland, woodlandAccess } from './wildtrees.js';
import { installStreetTrees } from './streetTrees.js';
import { installTownAnnexes, installTownDistricts, installTownMonuments } from './townDistricts.js';
import { installHeritageTowns } from './heritageTowns.js';
import { reduceMonsterDensity } from './monsterDensity.js';
import { finalWorksiteApproaches, installPotteryDigs, installTrainingSites } from './trainingSites.js';
import { protectWorksiteApproaches } from './worksiteApproaches.js';
import { installTownResidents, spaceTownResidents } from './townResidents.js';
import { installHomecoming } from './homecoming.js';
import { installRegionalHunts } from './regionalHunts.js';
import { installRailDistricts } from './railDistricts.js';
import { installFieldEncounters } from './fieldEncounters.js';
import { finishPlacements, recordPlacements, replayPlacements } from './bakedPlacements.js';
import { canInhabit, nearWater, waterRange } from './habitats.js';
import { compareGear, deltaText, effectiveRating, meetsReq, weaponStyle } from './gear.js';
import { planCarry, applyCarry, carryMessages, scoreAfterCarry } from './carry.js';
import { applyBestGear, wornSnapshot, wornChanges } from './bestpick.js';
import { baseGearGame } from './gearscore.js';
import { RARITY, dropRarity, lootDelay, rollQuality, QUALITY, NORMAL_GEAR_SKIP, qualityName } from './loot.js';
import { dayKey, prevDayKey, makeBounties, streakMult } from './bounty.js';
import { ATTRS, ATTR_NAMES, statPointsAt, nextStatPointLevel, attrForMode, DMG_PER_POINT, LIFE_PER_STR, CRIT_PER_INT, SPEED_PER_DEX, RESET_COST_PER_POINT } from './attributes.js';
import { MASTERY_RANKS, BANNER_RANK, BATTLE_CAP, TOP_XP, MAX_ENCHANTS, killMastery, isWorldBoss, masteryType, masteryTypeName, enchantCost, rollEnchantOffers, enchantLabel, STONE as UP_STONE, WARD as UP_WARD } from './mastery.js';
import { MAX_REFINE, SCROLL as REFINE_SCROLL, refineCost, rollRefine, refineTag, refineScrollDrop } from './refine.js';
import { autoUpgradesPaused, runAutoUpgrades } from './autoupgrade.js';
import { payTheft } from './thieving.js';
import { Economy } from './economy.js';
import { materialKind, materialPoints, feedKind, feedXp, FEED_CAP, FEED_CAP_RANK } from './materials.js';
import { Shrine, SHRINE_TRACKS, trackText, maxAffordable, nearbyMonument } from './shrine.js';
import { getItem, ITEMS, MELEE_REACH, accessoriesFor, gearSignature } from '../data/items.js';
import { burstSize, rangedKind } from '../data/rangedShots.js';
import { magicContact, magicShot } from '../data/magicShots.js';
import { chebyshev, randInt, weightedPick, capitalize, damageNumber, formatNumber, aOrAn, AOrAn } from '../core/utils.js';
import {
  TILE, TICK_MS, COMBAT_BEAT_MS, AGILITY_ATK_MAX, RESPAWN_TICKS, AUTOSAVE_TICKS, DAY_CYCLE_MS,
  XP_RATE, COMBAT_XP_RATE, LEARNING_ENABLED, AGGRO_FORGET_TILES, GATHER_RATE_MULT, GATHER_SPEED, MAKE_SPEED,
} from '../config.js';

import { World } from './world.js';
import { autoAttackPower, pacedAttackBeats, weaponMotionMs } from './attackPace.js';
import { Skills, xpText } from './skillset.js';
import { Inventory } from './inventory.js';
import { Equipment, canDualWield, canDualPair, takesMainHand, EQUIP_SLOTS, isTackleBox, isTwoHanded, offhandBlocked, takesQuiver, starterOffhand } from './equipment.js';
import { Bank } from './bank.js';
import { trainingTick, trainingYield } from './training.js';
import { Player, STICK_DEAD } from './player.js';
import { characterAtRest } from './character.js';
import { NPC, CHAMPION_XP_MULT, DISTANT_IDLE_TICKS, WANDER_VIEW, naturalSpawn, npcMovementCfg } from './npc.js';
import { NpcIndex } from './npcindex.js';
import { noteOverseasKill, noteOverseasGather, followOverseasGoal } from './overseasQuests.js';
import { Camera } from '../engine/camera.js';
import { Cinematics } from './cinematics.js';
import { leafArt } from '../render/fxart.js';
import { rowScaleRel } from '../render/projection.js';
import { creatureCastArt, worldArtBox, worldArtMax } from '../render/sprites.js';
import { worldCreatureScale, creatureRise } from '../render/creatureanim.js';
import { strikeLead } from '../render/motionkit.js';
import { footFx } from './footfx.js';
import { CombatFx, ImpactPool, MAX_EFFECTS, keepLive, hitImpact, hitsplatFx, abilityAccent, isMilestoneLevel, flightMs } from '../render/combatfx.js';
import { gatherText } from '../render/gatherNotices.js';
import { classSkillCue, landClassSkill, juiceHit, juiceKill, juiceLevel, noteAbility, shakeAllowed, spriteDt } from '../render/juice.js';
import { findPath, findTravelRoute } from '../engine/pathfinding.js';
import { prepareProbe, preparedProbe } from '../engine/navigation.js';
import { hasMrtFareAndClearance, legalMrtDeparture, MAP_ROUTE_SEARCH_LIMIT, planTravel, travelFare } from './travel.js';
import { updateTripArrival } from './tripplanner.js';
import { rememberDestination, routeLeg } from './destinations.js';
import { bossLairs, bossTrackTick } from './bossfinder.js';
import { agilityLapKey, recordAgilityLap, recordFishHaul } from './fieldrecords.js';
import { gatherRaincaps, installFieldSites, syncFieldSites } from './fieldweather.js';
import { syncWeatherChanges } from './weatherChanges.js';
import {
  playerAttackVsNpc, npcAttackVsPlayer, OFFHAND_SHARE, rollAttack, rollGuaranteed, rollHit, hitRollMin, skillDamageBoost, activeStrikeDamage, scaleSkillRoll, ultimateHitScale, combatXp, magicXp, killXp, DAMAGE_XP_SHARE, KILL_XP_SHARE,
  playerRangedVsNpc, arrowShot, combatXpRanged, playerMagicVsNpc, RANGED_STYLES,
  weaknessOf, WEAKNESS_BONUS, armourOf, armourMult, critChance, critMultiplier, expectedCritMultiplier, hitChance, CRIT_MULT, MEGA_CRIT_MULT, MEGA_CRIT_CHANCE,
  playerDanceVsNpc, combatXpDance, danceEvade, RHYTHM_MAX, RANGED_TYPE_DMG, combatLevelXpMult, foeLevelXpPercent, CLASS_POWER, OPEN_WOUNDS, openWoundStacks, shatterPierce, hexStacks,
  bossTypeOf, bossTypeDmgMult, bossGrazeMult, bossBreakMult, staggerFoe, expireDamageStacks } from './combat.js';
import { ABILITY_BY_ID, abilityForClass, abilitiesFor, vehiclePassive, AWORTHY_RESOLVE, CLASS_TECHNIQUES, CLASS_TECHNIQUE_SHORTCUT, ADREN_PER_HIT, ADREN_PER_HURT, CLASS_ADRENALINE, EXECUTE_BELOW, SUNDER_TICKS, LIFE_COST_FLOOR } from '../data/abilities.js';
import { classPassiveMods, CLASS_SKILL } from '../data/classPassives.js';
import { raceOf, matchup, RACE_BONUS, RACE_PENALTY } from '../data/races.js';
import { DOT_KINDS } from '../data/bossAbilities.js';
import { CLASS_BY_ID, WEAPON_TYPE_NAMES, starterWeapon, equivalentWeapon, CLEAVE_SHARE, ARMOUR_FAMILY, ARMOUR_FAMILIES, canWear, equivalentArmour, classGearFor, classGearOptions, canWield, classesForType, classWeaponNames, shieldBarred, noShieldMsg, weaponTypeOf, sigBarred, classGatheringRate, classProductionXpRate } from '../data/classes.js';
import { STYLE_TRACKS, sumPerks, perkAtLevel, rankName, PERK_SKILLS, PERK_CAPS, extraStrikeBonus, rollExtraStrikes } from '../data/perks.js';
import { ELEMENTS, AOE_RADIUS, elementMatchup, elementMult, spellsFor, classSpell } from '../data/magic.js';
import { skillXpForLevel, agilityAsCombatXp, agilityAsLifeXp, pastCapXpMult } from '../data/xp.js';
import { PRAYER_BY_ID, FAITH_BASE } from '../data/prayers.js';
import * as Bless from './blessings.js';
import { isBone, boneXp, BONE_IDS, countBones, championBoneQty, RARE_BOSS_BONES, RARE_BONE_CHANCE, RARE_BONE_QTY, ALTAR_XP_MULT, ALTAR_RANGE } from '../data/bones.js';
import {
  resolveWoodcut, resolveMine, resolveFish, resolveCook, COOKING,
  resolveSmelt, smeltBatch, resolveSmith, resolveFiremake, resolveCraft, resolveDish,
  resolveHunt, resolveRecipe,
} from './skilling.js';
import { resolveDive } from './diving.js';
import { resolveExcavate } from './archaeology.js';
import { Beekeeping } from './beekeeping.js';
import { KampongKeeping } from './kampongkeeping.js';
import { installSkillUnlocks, runSkillAction, actionSkill, extraCrop, growTicks } from './skillunlocks.js';
import { Home } from './home.js';
import { placeLumberYards } from './construction.js';
import { Tinkering } from './tinkering.js';
import * as Ench from './enchanting.js';
import { placeIslandSites } from './islandlife.js';
import { tickIslandAuto } from './islandAuto.js';
import { installMonsoonTrades, moveRiverClayToBank, placeHarvestExpansion, placeIslandTrades, placeSupplementalIslandTrades, resolveForage } from './islandTrades.js';
import { HawkerStall } from './hawkerstall.js';
import { OrchidHouse } from './orchids.js';
import { WauKites } from './wau.js';
import { Songbirds } from './songbirds.js';
import { Festivals } from './festivals.js';
import { CROP_BY_SEED, cropFor, farmProgress, POTIONS, greenFingersChance } from '../data/trades.js';
import { autosave, loadGame, hasSave } from './save.js';
import { finishResumeTask } from './resumetask.js';
import * as Play from './playbalance.js';
import { getShop } from '../data/shops.js';
import { gearRetention, minimumDropLevel } from '../data/dropEquipment.js';
import { RARE_DROP_TABLE, rollRankLoot, getNpc, ALL_BOSS_IDS, ALL_MONSTER_IDS, ENCOUNTER_HP_MULT } from '../data/npcs.js';
import { MORAL_EVENTS, MORAL_BY_ID, moralCoins, BLESS_MS, BLESS_XP } from '../data/moralEvents.js';
import { alignmentTier, alignmentStyle, greetingFor } from '../data/alignment.js';
import { tickBossMechanics, mechAbilityUsed, mechAutoFight, inHazard } from './bossmech.js';
import { bossPhase } from './bossPhases.js';
import { favourAttackersInReach, lineUpNext, finishFirst, mustAnswer, NEXT_STICK, deadlyAt, deadlyZone, leaveDeadly } from './autoflow.js';
import { encounterSignatureDrops, encounterClassEquipment } from '../data/fieldEncounters.js';
import { signaturePassiveBonus } from '../data/signaturePassives.js';
import { CHAMPION_GEAR_DROP_CHANCE, championGearFor } from '../data/championGear.js';
import { CLASS_EQUIPMENT_DROP_CHANCE, classEquipmentFromChampion } from '../data/classEquipment.js';
import { rollBossReward } from '../data/bossRewards.js';
import { recordTrophyClear, trophyClearValue } from './bossexchange.js';
import { BOSS_LOOT_ROLLS, CHAMPION_LOOT_KILLS, CHAMPION_ACCESSORY_DROP_CHANCE, CHAMPION_WARD_CHANCE, ENCOUNTER_REWARD_MULT,
  combatDropChance, combatDropQuantity, keepCombatDrop, lootTier, rewardLevel } from '../data/combatDrops.js';
import { nextJob, jobKey, makeBatch, batched } from './autoprocess.js';
import { ACHIEVEMENTS, rewardFor } from '../data/achievements.js';
import { eligibleTasks, SLAYER_REWARDS, SLAYER_TASKS, SLAYER_HELM_DMG, slayerBuffs, slayerBuffText } from '../data/slayer.js';
import { MRT_FARE } from '../data/transport.js';
import { SKILLS, SKILL_BY_ID } from '../data/skills.js';
import { Learning } from './learning.js';
import { Waves, addArena } from './waves.js';
import { Collection } from './collection.js';
import { Pets } from './pets.js';
import { Parenting } from './parenting.js';
import { LifePlay } from './lifePlay.js';
import { WorldEvents } from './worldevents.js';
import * as Mercs from './mercenary.js';
import * as Monk from './monk.js';
import { FISHER_BLEED } from '../data/professions.js';
import { beginProfessionStrike, clearProfession, professionBlock, professionHit, reelIn, tickProfession } from './professionCombat.js';
import { classPlaystyle, tacticalStep } from './classTactics.js';
import { delegatedQuip, professionKillQuip } from './professionQuips.js';
import * as Priest from './priest.js';   // the Priest's healing spells and smiting
import * as Zealot from './zealot.js';   // the Zealot's Fervour
import * as ClassEl from './classelements.js';   // the Priest's and the Zealot's own elements
import * as Culling from './culling.js';
import { classPerks } from './classperks.js';
import { LIFE_PERKS, LIFE_PERK_SKILLS, LIFE_PERK_TOP_LEVEL, lifePerkNoteAt, lifePerkTotals, lifePerkText } from './lifeperks.js';
import { TOPIC_BY_ID } from '../data/questions.js';
import { LIFE_STAGES, LIFE_GRAD, LIFE_STAGES_ADV, LIFE_GRAD_ADV, LIFE_STAGES_WILD, LIFE_GRAD_WILD } from '../data/lifeskills.js';
import { courseQuestPayout, QUEST_PAYOUTS } from '../data/questRewards.js';
import { awardQuestPayout } from './questRewards.js';
import { QUESTS, CHAMPION_QP, REDEMPTION_GOAL, CORRUPTION_GOAL } from '../data/quests.js';
import { CLUE_TIERS, CLUE_SPOTS, clueTierForLevel } from '../data/clues.js';
import * as RQ from './regionquests.js';   // region story quests
import { classJobLine, isClassJob } from './classquests.js';
import { AUTO_QUEST_ACTIONS, canQueueQuest, readQuestQueue, suggestedQuest } from './questOrder.js';
import { Story } from './story.js';   // the main story, lore pages, story events and scenes
import { payMoral, chooseQuest } from './questchoices.js';   // Good / Evil choices in the quest lines
import * as Life from './npclife.js';   // living NPCs, region reputation, consequences (npclife.js)
import { repPriceMult, repTitleText } from './reputation.js';
import { consequencePriceMult, followBukitTimahShortcut, PAGODA_SHORTCUT_ACTION } from './consequences.js';
import { Gathering, GATHER_SKILL, nodeLevel } from './gathering.js';   // gathering streaks, lucky finds, skilling contracts
import { FishSchools } from './fishschool.js';   // schools of fish visiting the spots
import { bossToolDrop } from './bosstools.js';   // world bosses drop gathering tools of their level
import { levelHaul } from './levelhaul.js';   // a bigger haul as your gathering level rises
import { recordHarvest } from './jackpot.js';   // now and then a record harvest
import { tickWarmth, warmthBonus } from './bonfire.js';   // bonfires and their warmth
import { bestGatherTrip, bestGatherPick, bestWorkable, fishUnlock, gatheringPickFor, gatheringTrip, gatheringTravel, topGatherSource, gatherValue, nextPickedGatherTrip, safeGatherReach, safeRouteCfg, specialNode } from './whatnext.js';
import { fishingBlocker, gatherAccess, gatherSourceSkill } from './gatheraccess.js';
import { DEFAULT_GATHER_RANGE, GATHER_RANGES, inGatherArea, validGatherArea } from './gatherarea.js';
import { Teleports } from './teleports.js';   // the Town and Grave teleports
import { Discovery } from './discovery.js';   // encyclopedia discoveries and their rewards
import * as Rounds from './rounds.js';   // gun rounds and the ammo slot
import { bestTool, toolSpeed } from './tools.js';   // tiered gathering tools
import { GameFields } from './gamefields.js';   // the fields a Game gains in play, declared up front
// Blows that reach past their target (volleys.js, shared with Equip best's estimate).
import { DANCE_RICOCHET, RICOCHET_SHARE, RICOCHET, SHORTBOW_ARROWS, SHORTBOW_ARROW_DMG, SHORTBOW_FAN_TILES, SHORTBOW_FAN_FOES,
  SHORTBOW_FAN_SHARE, FISHER_SPLASH_TILES, FISHER_SPLASH_FOES, FISHER_SPLASH_SHARE, LONGBOW_PIERCE_SHARE, LONGBOW_PIERCE_TILES,
  LONGBOW_PIERCE_WIDTH, LONGBOW_PIERCE_LEVELS, longbowPierceFoes, takesSecondaryHit } from './volleys.js';
export { DANCE_RICOCHET, RICOCHET_SHARE, RICOCHET, SHORTBOW_ARROWS, SHORTBOW_ARROW_DMG, SHORTBOW_FAN_TILES, SHORTBOW_FAN_FOES,
  SHORTBOW_FAN_SHARE, FISHER_SPLASH_FOES, FISHER_SPLASH_SHARE, LONGBOW_PIERCE_SHARE, LONGBOW_PIERCE_TILES,
  LONGBOW_PIERCE_WIDTH, LONGBOW_PIERCE_LEVELS, longbowPierceFoes };

const SAVE_SOON_GAP = 5;        // ticks (3s): the least time between two key-moment saves (see doTick)

// Quest dialogue can remind or refuse. Use the quest's progress to tell those
// apart from a start, hand-in or lesson that really went through.
const QUEST_FOR_DIALOGUE = new Map(Object.entries({
  ...AUTO_QUEST_ACTIONS,
  redemption: ['redemptionStart', 'redemptionTurnIn'],
  corruption: ['corruptionStart', 'corruptionTurnIn'],
}).flatMap(([id, actions]) => actions.filter((action) => action && !action.startsWith('rq:')).map((action) => [action, id])));
// Stations whose menu auto quest runs with "make everything" (autoprocess.js kinds).
const AUTO_QUEST_STATION = { furnace: 'smelt', range: 'cook', fire: 'cook', anvil: 'smith', craft: 'craft', fletch: 'fletching', herblore: 'herblore',
  saw: 'saw', kiln: 'kiln', build: 'build', homebench: 'homebench', papermaking: 'papermaking' };
const TOWN_ERRAND_WALK_LIMIT = 30;   // Try the local streets when there is no MRT route to compare.

// The hunting snare joined the kit late: traps did nothing without one, and new
// players took the trap for broken. (Anyone without one gets it from the Kampong Guide.)
const STARTER_TOOLS = ['bronze_axe', 'bronze_pickaxe', 'small_net', 'fishing_rod', 'tinderbox', 'hammer', 'chisel', 'hunting_snare', 'bronze_dagger'];
const COMBAT_SKILLS = new Set(['attack', 'strength', 'defence', 'hitpoints', 'ranged', 'magic']);

// Where the in-game day/night clock starts: the equivalent point in
// DAY_CYCLE_MS for the player's real local time of day, so a fresh session
// opens at a sensible hour (bright at your midday, dark at your midnight)
// instead of always at midnight.
// Every session starts on a bright morning (~7am), then runs the normal
// day/night cycle from there.
const MORNING_PHASE = 0.3;

// Combat XP: +50% per Wilderness level (1-10, deeper = higher), and a kill
// streak bonus of +10% per chained kill (up to +50%, kills within ~30s; it was
// up to +200%, which tripled the XP of any steady auto battle).
const WILD_EDGE_X = 95;
const WILD_XP_PER_LEVEL = 0.5;
const STREAK_XP_PER_KILL = 0.1;
export const STREAK_MAX_BONUS = 0.5;
const STREAK_WINDOW_TICKS = 50;
// Bonus XP per boss level on a boss kill.
// Bosses are 100x tankier (BOSS_TOUGHNESS), so their rewards scale with them:
// the kill bonus is 100x, stackable loot (coins, runes, arrows...) comes in 100x
// the amount, and the gear, rare-table and upgrade-material rolls are richer.
const BOSS_XP_PER_LEVEL = 4000 * ENCOUNTER_REWARD_MULT;
const ELITE_XP_PROGRESS = 0.30;

// The larger health pool already pays more damage XP. Budget the whole
// encounter at +10% instead of +20%, then settle the outstanding balance
// on death. Arena opponents have their own player-derived health.
const XP_LIFE_MULT = ENCOUNTER_REWARD_MULT / ENCOUNTER_HP_MULT;
const rewardLife = (npc, hp) => npc.arenaGhost ? hp : hp * XP_LIFE_MULT;

// Pay one hit at one rate even if its fighting skill levels up before the
// Defence and Hitpoints grants. Area attacks can reuse their common rate.
function grantDamageXp(game, npc, rewards, sharedRate) {
  const rate = game.combatXpMult(npc, sharedRate);
  for (const { skill, xp } of rewards) game.skills.addXp(skill, xp * rate);
}

const ABILITY_QUEUE_TICKS = 2;
export { COIN_LOOT_MULT } from '../data/combatDrops.js';
// Whip ricochet: bounces after each landed lash (one more at full Rhythm), and their share of the hit.
// World boss: every 2 minutes (if none is about) a random boss rises near you
// and hunts you down. It leaves after 5 minutes unfought.
const WORLD_BOSS_EVERY = 200;      // ticks (0.6s each): 2 minutes
const WORLD_BOSS_STAY = 500;       // ticks it lingers without a fight: 5 minutes
const WORLD_BOSS_MAX_RADIUS = 14;
const WORLD_BOSS_LAIR_GAP = 2 * WORLD_BOSS_MAX_RADIUS;
// New players are left alone: none rise until you've finished a couple of
// quests and reached this fight level, never in the first island's towns, and
// never within this many tiles of a bank (every town has one).
const WORLD_BOSS_MIN_QUESTS = 2, WORLD_BOSS_MIN_LEVEL = 40, WORLD_BOSS_TOWN_GAP = 20;
const WORLD_BOSS_SAFE_ZONES = ['Kampong Glam', 'Chinatown'];
// Alignment out in the world (see moralEvents.js and alignment.js).
// Killing aggressive monsters is only a little heroic now: +1 good karma for
// every HERO_KILLS_PER_GOOD of them. It used to be every kill, which made
// grinding the main way to turn good and drowned out the moral choices.
// Bosses stay +5 good each. Harmless creatures are neutral now (they were +1
// evil each, which turned every auto-battler Villain within minutes).
const HERO_KILLS_PER_GOOD = 10;
// Town guards challenge a Villain who walks into a town: one guard (two once
// you are a byword for evil, GUARD_PAIR_AT), with an ordinary monster's stats
// at your fight level but GUARD_HP_MULT of its life and GUARD_HIT_MULT of its
// hits, at most once every GUARD_COOLDOWN ticks. Never below GUARD_MIN_LEVEL,
// nor in Kampong Glam (the starter town) below GUARD_STARTER_LEVEL. Each guard
// slain pays coins and GUARD_EVIL more evil karma.
const GUARD_COOLDOWN = 300;   // ticks: 3 minutes
const GUARD_MIN_LEVEL = 20, GUARD_STARTER_LEVEL = 40;
const GUARD_PAIR_AT = -100;
const GUARD_HP_MULT = 0.8, GUARD_HIT_MULT = 0.8;
const GUARD_EVIL = 3;
const GUARD_STAY = 150;       // ticks a guard waits about without a fight before leaving
// Townsfolk call out as you pass (one within GREET_RANGE tiles every
// GREET_EVERY ticks), warmly or nervously by your alignment. A Paragon also
// gets one small gift a day from a grateful local.
const GREET_EVERY = 8, GREET_RANGE = 6;
// Both Agility bonuses reach half their cap at the corresponding _HALF level.
// Only the attack and casting speed cap scales with life skill combat bonuses.
export const AGILITY_MOVE_MAX = 50, AGILITY_MOVE_HALF = 300;
export { AGILITY_ATK_MAX };
export const AGILITY_ATK_HALF = 1000;
// Merchant: every coin throw costs 1 coin + 1 per 10 Ranged levels, and skills
// cost coins instead of adrenaline (the adrenaline cost x this, x2 per 100 Ranged).
const COIN_SKILL_MULT = 20;
const PLAYER_STEP_MUL = 0.7;   // the player's base step time (see player.js)
const ROAD_PACE = 0.75;        // step time on a road or bridge: a third quicker than open ground
const LONGBOW_DMG = RANGED_TYPE_DMG.longbow;
const ARROW_CONTACT_MS = 120;
const RANGED_TOOL_SHOTS = {
  rescue_hose: { tint: '#91ddff' },
  rescue_net: { tint: '#94d3b9' },
  selfie_stick: { tint: '#fff3b0' },
  laptop: { tint: '#9fd3ff' },
  flash_camera: { tint: '#a4c7ff', travel: { start: 70, speed: 3.4, max: 170 } },
  signal_paddle: { tint: '#75edb6', travel: { start: 90, speed: 1.8, max: 275 } },
  parking_coupon_book: { tint: '#ffc891', travel: { start: 120, speed: 0.9, max: 425 } },
};
// Sniper rifles fire only every 1.5s, but each round hits this many times as hard.
const RIFLE_DMG = RANGED_TYPE_DMG.rifle;
// A sniper round carries on in a straight line through every
// monster up to this many tiles past the target (each takes the full hit).
// Opted-in boss rematches can scale up by this factor.
const BOSS_SCALE_MAX = 100;
// Actions that are a life skill at work: being attacked doesn't pull you off them.
const LIFE_SKILL_ACTIONS = new Set(['woodcut', 'mine', 'fish', 'hunt', 'dive', 'excavate', 'forage', 'garden', 'reclaim', 'raincap', 'farm', 'hive', 'cook', 'cookdish', 'craft', 'smelt', 'smith', 'recipe', 'agility', 'thieve', 'stall', 'pen', 'hawk', 'orchid', 'wau', 'songbird', 'islandpractice']);
// Agility XP for slipping a monster's blow: this many times its max hit (about
// what landing an average hit of that size would give a fighting skill).
export const DODGE_AGILITY_XP = 2;
// Wounds from blades: daggers poison, claws open bleeding wounds, and a censer's
// spells set the foe they strike alight with holy fire. On a blow, `chance` to
// add a stack dealing `share` of that hit on later attacks for `secs` seconds, up to
// `stacks` at once. A skill's `holyfire` rider (abilities.js) sets a fiercer one.
// Holy fire is a spell's burn, so it pays Magic XP (`magic`). It is also kept
// exact (`exact`): every spell lights one, so rounding a weak spell's burn up to 1
// per hit made a new Zealot's fire worth most of its hit, not 15% of it.
export const WOUNDS = {
  poison: { chance: 0.35, share: 0.06, secs: 8, stacks: 5, color: '#6cc24a', label: 'Poisoned' },
  bleed: { chance: 0.4, share: 0.1, secs: 4, stacks: 3, color: '#d23a3a', label: 'Bleeding' },
  fisherBleed: { ...FISHER_BLEED, color: '#d23a3a', label: 'Bleeding', exact: true },
  holyfire: { chance: 1, ...Zealot.HOLY_FIRE, color: '#ffc93a', label: 'Holy fire', magic: true, exact: true },   // (zealot.js)
};
/** One stack's damage per attack: `share` of the hit. Exact wounds carry
 *  fractions across hits rather than rounding each stack up to 1. */
const woundDamage = (W, hit, share) => (W.exact ? hit * share : Math.max(1, Math.round(hit * share)));
const WOUND_KINDS = Object.keys(WOUNDS);
export const WOUND_BY_WEAPON = { dagger: 'poison', claws: 'bleed', censer: 'holyfire' };
// ...or this share of what killing the monster pays (3 XP per point of its
// life), whichever is more, so dodging keeps pace with kill XP as you climb.
export const DODGE_KILL_SHARE = 0.04;
// Bosses have huge life pools and long fights full of dodges, so each dodge is
// a much smaller share of the kill (a whole fight's dodges add up to about one kill).
export const DODGE_BOSS_SHARE = 0.001;
// Stepping out of a boss's red ground marker pays this many ordinary dodges.
export const HAZARD_DODGE_MULT = 3;
// Every area attack, splash, ricochet and target search looks only at the
// NPCs within this many tiles of the player (see nearbyNpcs): the world holds
// thousands, and scanning them all on every hit was the main cause of lag.
const NEAR_RADIUS = 60;
// NPCs further than this from the player are frozen (no animation, no AI), so
// a list of everyone within NEAR_RADIUS + NEAR_SLACK of where it was made, plus
// the allies, holds everyone the frame or the tick can touch until the player
// strays NEAR_SLACK / 2 tiles from there (see _npcsAround).
const UPDATE_RADIUS = 48;
const NPC_TICK_RADIUS = 46;
const FULL_NPC_TICK_RADIUS = WANDER_VIEW + 2;
const NPC_VIEW_MARGIN = 5;
const NEAR_SLACK = 8;
// ...and that list is made afresh at least this often (ticks), whatever happens.
const AROUND_REFRESH_TICKS = 10;
const AUTO_ROUTE_PROBES_PER_FRAME = 1;
const AUTO_TARGET_ROUTE_LIMIT = 4;
const SPLAT_MERGE_MS = 200;   // hits on one foe this close together share one damage number (crits merge with crits)
const SPLAT_MAX_PER = 3;      // damage numbers shown at once over one foe (more fold into the newest)
// Tiny hits (a sliver of the target's life, like poison and burn ticks or a
// flurry of chip damage) from the same source fold together over a longer
// window, so a stream of 1s and 2s reads as one growing number.
const SPLAT_TINY_MERGE_MS = 550;
const SPLAT_TINY_SHARE = 0.03;
// A struck foe's reaction (its flash, flinch, squash and knockback, and a big
// hit's hit-stop) plays for HURT_MS. Very fast attacks (a Pistoler lands about
// 30 blows a second) restarted it on every blow, so the foe sat white,
// shuddering, snapping back to its squash and stalling mid-stride: it looked as
// if it lagged. A blow now restarts it only once the last one has played for
// HURT_REPLAY_MS; the blows in between still pop its number. Slower attacks,
// whose blows land further apart than that, look just as they did.
export const HURT_MS = 200, HURT_REPLAY_MS = 150;
const RIFLE_PIERCE_TILES = 10;
// ...and the round's wake also catches anything within 1 tile to either side of
// its path (and beside the target), not just monsters squarely on the line.
const RIFLE_PIERCE_WIDTH = 1;
// Good and evil in combat (see karmaCombat). The bonus grows through the three
// alignment tiers (Kind-hearted / Virtuous / Paragon, Mischievous / Wicked / Villain).
const KARMA_TIERS = [8, 25, 60];
// Holy (good): more damage against the unholy, and each kill heals a share of your life.
const HOLY_DMG = [0.12, 0.22, 0.35], HOLY_HEAL = [0.03, 0.06, 0.1];
const UNHOLY_RACES = new Set(['undead', 'spirit', 'demon']);
// Dark (evil): extra crit damage and lifesteal against everything (in %).
const DARK_CRITDMG = [15, 30, 50], DARK_LIFESTEAL = [2, 4, 7];
// Auto battle: after a boss kills you, it is skipped until you are this many fight levels stronger.
const BOSS_RETRY_LEVELS = 10;
// Auto battle travels to bosses up to this far away (in tiles), using the MRT when it helps.
const BOSS_SEEK_TILES = 220;
// Auto battle only goes looking for a champion (30x life) it could kill in
// about this many seconds, and that couldn't kill you in under CHAMPION_SAFE_SECS.
// (The estimate is rough and hopeful: it counts any buff running, and a real
// fight took about twice as long.)
// Without this a fresh character walked straight to the nearest champion and
// spent minutes on it (a fresh Archer burned all 999 arrows on one, a fresh
// Wizard sat on an 80,000-life one for six minutes) while its pack mauled them.
const CHAMPION_HUNT_SECS = 15, CHAMPION_SAFE_SECS = 40;
// ...and only with this many times the estimated runes or arrows for it.
const CHAMPION_AMMO_SPARE = 3;
// "Far above you": more than this many levels (or a quarter of your fight level,
// whichever is more) over your fight level; below fight level 40, more than
// half your level over it (a fresh character, fight level 19 with 25 life, was
// being worn down by the heavy blows of level 33-40 packmates). Auto battle
// never picks such a monster unless it is fighting you, and area hits leave it alone.
const FAR_ABOVE_LEVELS = 20;
// Area hits stop waking idle monsters once this many (plus one per
// CROWD_PER_LIFE Hitpoints levels) are already fighting you, and wake none
// while you're below CROWD_HURT of your life. Scaled by Hitpoints, not fight
// level: a melee character's Attack runs well ahead of its life (a level 45
// Lancer had 37 life), and 3 + 1 per 5 fight levels buried it under a dozen
// monsters once the Dark path's lifesteal no longer came free with every kill.
const CROWD_BASE = 1, CROWD_PER_LIFE = 8, CROWD_HURT = 0.7;
// Auto battle eats early enough to outlast the crowd's blows together, but never
// above this share of your life (see _autoBattleTick).
const EAT_CROWD_CAP = 0.75;
// Auto battle runs from a monster far above you when its rough time to empty
// your life is under this many times yours to empty its (the estimate of your
// side is hopeful, see _autoFightTimes).
const FLEE_MARGIN = 2, FLEE_HURT = 0.5;
// Auto battle tops up to this share of your life between fights.
const REST_AT = 0.5;
// Auto gather can take turns between up to this many kinds of node.
// How each melee weapon's cleave moves (and looks): spears pierce in a line
// through the target, heavy blades sweep a wide arc, blunt weapons slam a
// shockwave, quick blades flurry, and swords slash a crescent.
export const CLEAVE_STYLE = {
  spear: 'pierce',
  battleaxe: 'sweep', '2h_sword': 'sweep', halberd: 'sweep', longsword: 'sweep',
  mace: 'slam', warhammer: 'slam', cane: 'slam',
  dagger: 'flurry', claws: 'flurry', scimitar: 'flurry', knuckles: 'flurry', monk_gloves: 'slam',
  sword: 'arc', katana: 'arc',
};
// Two-handed swords' great upward sweep reaches further than other cleaves:
// every foe within 3 tiles of the target or of you, with no limit on how many.
const CLEAVE_WIDE = { '2h_sword': { around: 3, max: Infinity } };   // (was 10; champions now roll a normal kill's loot many times instead)
export { CLASS_POWER, OPEN_WOUNDS, openWoundStacks };
export { RANK_LOOT_ROLLS, monsterRank, rankLootRolls, rollRankLoot } from '../data/npcs.js';
export { CHAMPION_WARD_CHANCE };

// Every arrow shot is used up, and this share of the arrows shot into a
// monster is picked back up when it dies (_recoverArrows). Arrows shot at one
// that gets away are lost.
export const ARROW_RECOVERY = 0.5;
const CLASS_LOOT_SHARE = 0.75;   // chance another class's weapon drop becomes your class's equivalent
const CLASS_FOR_TYPE = (t) => classesForType(t).map((c) => c.name).join(' or ') || 'different class';
// What a boss's ground attack says when it marks the ground.
const HAZARD_TEXT = {
  blast: (n) => `${n} targets the ground under you. Move out of the red!`,
  nova: (n) => `${n} gathers power around itself. Get away from it!`,
  quake: (n) => `${n} rears up for a huge quake. Get well clear!`,
  line: (n) => `${n} lines up a charge straight through you. Step aside!`,
  cross: (n) => `${n} marks a cross on you. Step diagonally out of it!`,
  ring: (n) => `${n} lashes out all around itself. Get in close to dodge!`,
  meteors: (n) => `${n} calls down meteors. Find a gap!`,
  rain: (n) => `${n} rains blows around you. Pick a safe tile!`,
  chase: (n) => `${n} hunts you with blast after blast. Keep moving!`,
  twin: (n) => `${n} strikes on both sides of you. Stand still!`,
};
export const BURY_BATCH = 100; // bones buried per click
export const BURY_RESTORE_CAP = 3; // at most this many bones per bury restore prayer
// Agility obstacles give AGILITY_XP_MULT x their listed XP, growing by 1/AGILITY_XP_DIV
// per Agility level up to 99 (11x the multiplier there). Past 99 the growth
// stops and the usual life-skill rate takes over (pastCapXpMult in xp.js), so
// each level past 99 takes about as long as 98->99 did: it used to keep
// growing, which put Agility 9999 about 15 hours away. Even then a course
// reached 99 in about 4 minutes (its obstacles sit close together), so all
// course XP is divided by AGILITY_SLOWDOWN: 99 in about an hour, and the levels
// past it at the same pace as the other life skills.
export const AGILITY_SLOWDOWN = 16;
export const AGILITY_XP_MULT = 5 / AGILITY_SLOWDOWN;
export const AGILITY_XP_DIV = 10;
export const AGILITY_XP_LEVEL_CAP = 99;
// A Mark of grace trades for this many zip-line crossings' worth of Agility XP,
// at the zip-line's listed XP: a fixed amount, not scaled to your level (it used
// to scale, which roughly doubled course XP).
export const MARK_XP_CROSSINGS = 10;
export const MARK_XP = MARK_XP_CROSSINGS * 60 / AGILITY_SLOWDOWN;
export const BONE_PRAYER_XP = getItem('bones').prayerXp;   // plain bones; every kind's XP is its item's prayerXp (bones.js)

// Alchemy: a utility spell cast on an inventory item.
const ALCHEMY = { level: 21, xp: 65, runes: { nature_rune: 1, fire_rune: 5 } };

// Actions that can fire the instant you press (no random roll to exploit by spamming).
const INSTANT_ACTIONS = new Set(['cookmenu', 'smeltmenu', 'smithmenu', 'craftmenu', 'fletchmenu', 'herbmenu', 'farm', 'pray', 'rest', 'transport', 'ferry', 'openbank', 'openshop', 'talk', 'homemenu', 'islandmenu', 'islandworkshop', 'resume-recipe']);
const CLASS_UTILITY_KEYS = ['C', CLASS_TECHNIQUE_SHORTCUT];
const AUTO_SKILL_KEYS = ['B', 'X', ...CLASS_UTILITY_KEYS, 'Z'];
const GATHER_VERBS = { woodcut: 'Chopping', mine: 'Mining', fish: 'Fishing at', stall: 'Stealing from', forage: 'Foraging at', garden: 'Harvesting', reclaim: 'Reclaiming from', hunt: 'Hunting at', dive: 'Diving at', excavate: 'Digging at' };
const GATHER_ACTIONS = new Set(Object.keys(GATHER_VERBS));
const GATHER_TURN_TICKS = 10; // productive ticks at an endless spot, except diving (one breath)
const LOCAL_GATHER_ACTIONS = new Set(['farm', 'hive', 'pen', 'thieve', 'hawk', 'orchid', 'wau', 'songbird', 'agility', 'islandpractice']);
const ACTIVITY_SKILLS = { woodcut: 'woodcutting', mine: 'mining', fish: 'fishing', stall: 'thieving',
  forage: 'foraging', garden: 'farming', reclaim: 'freeganism', hunt: 'hunter', dive: 'diving', excavate: 'archaeology', thieve: 'thieving',
  farm: 'farming', firemake: 'firemaking', cook: 'cooking', cookdish: 'cooking', smith: 'smithing',
  smelt: 'smithing', craft: 'crafting', agility: 'agility', hive: 'beekeeping', songbird: 'songbirds',
  pen: 'kampong_keeping', orchid: 'orchids', wau: 'wau', hawk: 'hawkering' };
// Tool gathering, picking by hand and production have independent base rates.
export { GATHER_SPEED };
const MAKE_FAST = new Set(['cook', 'cookdish', 'smith', 'craft', 'recipe']);
// One item of each instant make (makeBatch in autoprocess.js runs the batch).
const MAKE_RESOLVE = { cook: resolveCook, cookdish: resolveDish, smith: resolveSmith, craft: resolveCraft, recipe: resolveRecipe };
// Thieving's numbers (Game.pickpocket, Game.stealFromStall), shared with the
// skill guide's XP an hour (xprate.js) so the two can't drift apart.
/** A pocket's base XP follows the first 99 resource tiers. The general life-skill XP boost still uses player level. */
export const pickpocketXp = (lvl) => Math.round((8 + Math.min(resourceTier(lvl), 99)) * 1.25);
/** Stalls get easier as you pass their tier, up to a 95% chance. */
export const stallChance = (def, lvl) => Math.min(0.95, (def.sure || 0.5) + (resourceTier(lvl) - resourceTier(def.level || 1)) * 0.012);
export const STALL_STUN_TICKS = 3;   // caught at a stall: stunned this long
// Ticks you get to answer a Knowledge Strike before the boss's special lands (~7s).
const KS_TICKS = 12;

/** The seeded map's data as the World is built from it: the Endless Gate's
 *  arena and the surveyed groves, minerals and fishing sites added to it.
 *  tools/prepare-island.mjs publishes the Singapore island arranged already
 *  (`arranged`), with its placement steps' answers (bakedPlacements.js). */
export function arrangeWorldData(layout = 'legacy', island = null) {
  const isGeographic = layout === 'singapore';
  const data = isGeographic ? addArena(island || geographicWorld(buildWorld()), geographicTile) : addArena(buildWorld());
  if (!isGeographic) arrangeMining(data, { portSites: PORT_SITES });
  placeNewGroves(data);
  placeNewMinerals(data);
  placeNewFishingSites(data, TERRAIN.WATER);
  return data;
}

export class Game extends GameFields {
  constructor(options = {}) {
    super();   // declares the fields play adds later, so the Game keeps one shape (gamefields.js)
    this.bus = new EventBus();
    if (!options.deferWorld) this._createWorld(options);
  }

  /** A Game whose world is built a slice at a time, awaiting `pause()` between
   *  slices, so a phone's title screen keeps animating meanwhile (main.js).
   *  The same world as `new Game(options)`, which builds it in one go (tests,
   *  returnWorld.js). Nothing else may use the game until this resolves. */
  static async create(options, pause) {
    const game = new Game({ ...options, deferWorld: true });
    const slices = game._worldSlices(options);
    while (!slices.next().done) await pause();
    return game;
  }

  _createWorld(options) {
    const slices = this._worldSlices(options);
    while (!slices.next().done) { /* every slice at once */ }
  }

  // The world build. Each `yield` is a point between steps where Game.create
  // may let the browser draw a frame.
  *_worldSlices({ layout = 'legacy', wildTrees = true, island = null, recordPlacements: record = false } = {}) {
    const isGeographic = layout === 'singapore';
    const data = isGeographic && island?.arranged ? island : arrangeWorldData(layout, island);
    if (!island?.arranged) yield;   // (generating the map is a long slice of its own)
    this.world = new World(this.bus);
    this.weatherFront = null;
    this.weatherMarks = {};
    this.world.build(data, isGeographic ? { forward: geographicTile, reverse: legacyTile } : undefined);
    // The placement steps below replay the answers a prepared island carries
    // (bakedPlacements.js; tools/prepare-island.mjs records them).
    if (record) recordPlacements(this.world);
    else if (isGeographic) replayPlacements(this.world, island?.placements);
    // Ground height comes from explicitly configured regions in relief.js.
    // The live Singapore terrain and wetland deck share ground level.
    if (isGeographic) this.world.setRelief(buildRelief(this.world));
    setActiveRelief(this.world.relief);
    yield;

    this.skills = new Skills(this.bus, () => CLASS_BY_ID[this.jobClass]?.style === 'dance');
    this.skills.classProductionXpRate = id => classProductionXpRate(this.jobClass, id);
    Play.initPlay(this);   // Focus, Rested XP and the gravestone (playbalance.js)
    this.skills.timeMult = (id) => goldenMult(id, this.gameHour()) * Play.xpMult(this) * (this.gathering?.xpMult(id) ?? 1);   // golden hours (skillhours.js), rested and tired, gathering streaks
    this.inventory = new Inventory(this.bus);
    this.equipment = new Equipment(this.bus);
    this.shrine = new Shrine();   // the A-Worthy Monument's blessings (see shrine.js)
    this.equipment.extra = () => this.outsideBonuses();   // life skill perks and shrine blessings count with your gear
    // compareGear's verdict tries pieces on to weigh your damage (gearscore.js), which needs the game. Hidden from loops and copies.
    Object.defineProperty(this.equipment, 'game', { value: this, configurable: true });
    this.bank = new Bank(this.bus);

    this.player = new Player(data.spawnPoint.x, data.spawnPoint.y);
    // (No climbing a cliff: a step must be one the ground's height allows, from the tile underfoot.)
    this.player.walkable = (x, y, fromX = this.player.x, fromY = this.player.y) => this.world.inBounds(x, y) && !this.world.isBlocked(x, y)
      && (!this.world.relief || this.world.stepOk(fromX, fromY, x, y));
    this.player.hp = this.maxHp();

    this._npcIndex = new NpcIndex(data.npcSpawns.map((s) => new NPC(s.npcId, s.x, s.y, s.wander, s.opts, true)));
    Object.defineProperty(this, 'npcs', {
      enumerable: true, configurable: true,
      get: () => this._npcIndex.roster,
      set: (list) => this._npcIndex.setRoster(list),
    });
    yield;
    this._placeMoralNpcs();
    RQ.placeRegionGivers(this);   // one quest giver per region (regionquests.js)

    this.camera = new Camera();
    this.ui = null;     // set by main
    this.input = null;  // set by main
    // Set true by newGame() for a brand-new character; the UI prompts a
    // melee/ranged/magic choice (see chooseStartingStyle) before combat gear
    // is granted. Never set for a loaded save.
    this.pendingStyleChoice = false;
    this.jobClass = null;            // one free switch for a beginner, see newcomer.js
    this.companionCommand = Mercs.DEFAULT_COMPANION_COMMAND;
    this.awakening = null;
    this.mutations = null;
    this.awakeningChain = null;
    this.awakeningSignature = null;
    this.pendingClassChoice = false; // an older save that hasn't picked a class yet
    this.potions = {};               // active potion id -> ms left (see trades.js POTIONS)
    this.meal = null;                // an endgame dish's short boost: { id, ms, fx } (see eatItem)

    this.running = true;    // everyone always runs (the run toggle was removed)
    this.runEnergy = 100;
    this.effects = [];
    this.hazards = [];          // pending boss area attacks (red ground markers)
    this.hitStop = 0;           // ms of near-frozen animation after a big hit
    this.killStreak = 0;        // chained kills for the XP bonus
    this._lastKillTick = -1e9;
    // Auto battle settings: eat below this fraction of life (0 = never),
    // fight only one monster type (null = anything), use attack skills.
    // Bosses start off for new games (auto battle used to walk new players into
    // bosses far above them); saves keep whatever the player chose.
    this.autoCfg = { eatAt: 0.4, target: null, abilities: true, combos: true, bosses: false, champions: true, priority: true, dodge: true };
    this.particles = [];
    this._impacts = new ImpactPool();
    this.cine = new Cinematics();   // camera lead/push-in, boss entrances, region title cards
    this.minimalHud = false;        // Settings > Minimal HUD (saved with the settings)
    this.colourBlind = false; this.reduceMotion = false;   // Settings > Accessibility (saved too)
    this.depthView = true;   // Settings > Depth view: the tilted 2.5D camera (render/depthview.js; saved)
    this.cameraAngle = 'deep';   // Settings > Camera angle: gentle / deep / deeper (render/projection.js; saved)
    this.screenShake = true;   // ...and Screen shake (render/juice.js)
    this.worldLabels = 'smart';     // Settings > World labels: smart / all / off (render/worldlabels.js)
    this.tipsOn = true;             // Settings > Tips: On / Off
    this.tipsSeen = new Set();      // first-time tips this save has shown (ui/tips.js)
    this.vibration = true;          // Settings > Vibration (ui/haptics.js; saved)
    this.immersiveHud = true;       // Settings > Immersive HUD (ui/immersivehud.js; saved)
    this._footSt = {};              // footFx's memory of your last step and turn
    this.cfx = new CombatFx();      // pooled impact, crit, death and level-up effects (render/combatfx.js)
    // Screen-shake state (big hits, boss slams). Decays over shakeDur ms.
    this.shakeT = 0;
    this._shakeHeld = null;   // a jolt waiting for a foe's blow to land (addShake)
    this.shakeDur = 1;
    this.shakeMag = 0;
    // Day/night clock: accumulated play time, wrapped into a repeating cycle
    // (see update()). Seeded from the player's real local time of day so a
    // fresh session opens at a sensible hour instead of always at midnight.
    this.playMs = MORNING_PHASE * DAY_CYCLE_MS;
    this.hover = null;
    this.worldSelection = null;
    this.actionPulse = null;
    this.currentZoneName = null;
    this.overseasQuests = {};
    this.raidSupplies = undefined;
    this.townRaid = null;
    this.siegeRuins = {};
    this.settlementMemory = {};
    this.raidTreasury = undefined;
    this.overseasVisits = {};
    this.wildLevel = 0;
    this.playerStun = 0;
    this.hasTemps = false;
    this.prayerPoints = 0;          // Faith (blessings.js); the old field name, for saves
    this.activePrayers = new Set(); // the equipped Blessings
    this.burstWard = 0; this.burstZeal = 0;   // a Faith Burst's ward and zeal, in ticks
    this.quests = {
      bone_collector: { state: 'notStarted' },
      pest_control: { state: 'notStarted', kills: 0 },
      pillars: { state: 'notStarted', monument: false, obelisk: false },
      smith_apprentice: { state: 'notStarted' },
      island_defender: { state: 'notStarted', startBoss: 0 },
      big_game_hunter: { state: 'notStarted', startKills: 0 },
      mystic_trial: { state: 'notStarted' },
      island_provisions: { state: 'notStarted' },
      life_skills: { state: 'notStarted', stage: 0, base: 0 },
      life_skills_adv: { state: 'notStarted', stage: 0, base: 0 },
      life_skills_wild: { state: 'notStarted', stage: 0, base: 0 },
      champion: { state: 'notStarted', startBoss: 0 },
      redemption: { state: 'notStarted', baseGood: 0 },
      corruption: { state: 'notStarted', baseEvil: 0 },
      ...RQ.regionQuestState(),
    };

    // Achievement / collection-log progress.
    this.totalKills = 0;
    this.bossKills = 0;
    this.zonesVisited = new Set();
    this.stationsFound = new Set(['kampong_glam']);   // Visits are saved. All stations accept rides from the outset.
    this.learning = new Learning();   // Wisdom, topic mastery, Codex cards and titles
    this.waves = new Waves(this);     // the Endless Gate: a run of monster waves, and your best wave
    this.collection = new Collection(this);   // the Collection log: every source's unique drops (collection.js)
    this.pets = new Pets(this);       // rare boss and life-skill pets, and the one following you (pets.js)
    this.parenting = new Parenting(this);
    this.lifePlay = new LifePlay(this);
    this.skills.activityBonus = id => this.lifePlay.bonus(id);
    this.worldEvents = new WorldEvents(this);   // roaming world events and weekly region challenges (worldevents.js)
    this.story = new Story(this);     // the main story's chapters, lore pages, story events and scenes (story.js)
    installSkillUnlocks(this);        // life skill unlocks at 10/25/50/75/99 (skillunlocks.js)
    this.home = new Home(this);       // the kampong home plot in Kranji (home.js)
    this.lumberYards = placeLumberYards(this);   // Construction's sawmills, kilns and workbenches (construction.js)
    this.tinkering = new Tinkering(this);   // Tinkering's benches and gadget wear (tinkering.js)
    this.enchanting = new Ench.Enchanting(this);   // Enchanting's circles, bound glyphs and charms (enchanting.js)
    placeIslandSites(this.world);
    yield;
    this.hawker = new HawkerStall(this);   // your stall at the Marina Bay hawker centre: Hawkering (hawkerstall.js)
    this.orchids = new OrchidHouse(this);   // the orchid houses and their pots: Orchid Breeding (orchids.js)
    this.economy = new Economy(this);   // the coin purse: Pasar malam, landmarks, fortune teller (economy.js)
    this.bees = new Beekeeping(this);   // the apiaries' hives and the home's: Beekeeping (beekeeping.js)
    this.wau = new WauKites(this);   // the kite fields and their benches: Wau Kite-making (wau.js)
    this.festivals = new Festivals(this);   // Singapore's festivals on the real calendar: greetings and a treat (festivals.js)
    this.gathering = new Gathering(this);   // gathering streaks, lucky finds and daily skilling contracts (gathering.js)
    this.fishingTackle = 'grub';
    this.lureWear = {};
    this.fishSchools = new FishSchools(this);   // a school of fish now and then at a spot near you (fishschool.js)
    this.teleports = new Teleports(this);   // the Town (K) and Grave (R) teleports (teleports.js)
    this.discovery = new Discovery(this);   // what the encyclopedia shows as found (discovery.js)
    this.snareGiven = true;           // a new character has the starter snare; older saves get one on load (onboarding.js)
    // Knowledge Strikes: bosses' specials can be interrupted by answering a question.
    // On by default in the browser; headless runs (tests) leave bosses as they were.
    this.knowledgeStrikes = LEARNING_ENABLED && typeof document !== 'undefined';
    this._ks = null;
    this.achievements = new Set();
    this.kills = {}; // per-monster kill counts (bestiary)

    // Slayer task system.
    this.slayer = { task: null, points: 0, completed: 0 };
    this.bounties = { day: null, list: [], streak: 0, lastFull: null };   // daily bounty board
    this.culling = Culling.defaultCulling();   // codex mastery, Pest Control contracts, Stewardship (culling.js)

    // Agility course: distinct obstacles touched this lap.
    this._agilityLap = new Set();

    // Active treasure trail (clue scroll), or null.
    this.clue = null;

    // Good / evil alignment. Heroic deeds raise good; theft & cruelty raise evil.
    this.karma = { good: 0, evil: 0 };
    // Moral choice encounters you have answered (id -> 'good' | 'evil'), aggressive
    // kills towards the next good point, and the day a Paragon's gift was given.
    this.moral = { choices: {}, heroKills: 0, giftDay: null };
    this.blessedMs = 0;           // the Blessed buff from a good choice (not saved)
    this._guardReadyAt = 0;       // tick from which town guards may challenge a Villain again
    this.attrs = { str: 0, int: 0, dex: 0 };   // spent stat points (see attributes.js)

    // Special-attack energy (spec bar).
    this.specEnergy = 100;
    this.specArmed = false;
    this._armedSpec = null;
    this._preferredSpecId = null;
    this._lastAutoSpecId = null;
    this.bus.on('equipment', () => {
      if (this.awakening && selectedPath(this)?.style !== this.combatMode()) resetAwakening(this);
      if (CLASS_BY_ID[this.jobClass]?.style !== this.combatMode()) resetManualCombo(this);
      const resolve = this.stackBuffs?.[AWORTHY_RESOLVE.id];
      if (resolve && resolve.setId !== this.equipment.activeAWorthySet()?.id) {
        delete this.stackBuffs[AWORTHY_RESOLVE.id];
        this.bus.emit('ability');
      }
      const queued = this.queuedAbility || this._queuedAbilityArm;
      if (queued && queued.weapon !== this.equipment.get('weapon')) this.cancelQueuedAbility();
      if (!this._armedSpec && !this._preferredSpecId) return;
      const specials = this.weaponSpecials();
      if (!specials.some(({ weaponId }) => weaponId === this._preferredSpecId)) this._preferredSpecId = null;
      if (this._armedSpec && !this._armedWeaponSpecial(specials)) this._disarmSpec();
    });

    // Active-combat layer: skills run on cooldowns; brace mitigates heavy hits.
    // (Adrenaline was taken out in December 2026; it stays 0 for old readers.)
    this.adrenaline = 0;
    this.skillPoints = MAX_SP;
    this.casting = null;
    this.armedAbility = null;     // offensive skill waiting for a legal target
    this._manualArm = null;      // which readied attack was requested by the player
    this.manualCombo = null;     // transient choice of follow-ups, never saved
    this._instantSkill = false;    // scoped to synchronous skill resolution, never a timer
    this._extraStrike = false;     // class skills and deliberate specials use their own clock
    this._attackMotion = null;     // hand ownership through the end of the visible swing
    this._autoAfterBasic = false;
    this._basicNext = false;
    this.queuedAbility = null;    // one near-ready manual ability
    this._queuedAbilityArm = null; // queued attack waiting for its normal hit
    this.moveInput = { x: 0, y: 0 }; // joystick / WASD vector, -1..1 on each axis
    this._driving = false;
    this._stopOnAttackRelease = false;   // the stick was let go while Attack was held
    this.autoBattle = false;      // auto battle: hunt, fight, eat and use skills
    this.autoNextFoe = null;      // ...and the foe it will turn to next, lined up as the current one falls (autoflow.js)
    this._autoNextAt = 0; this._pickSkip = null;
    this.autoGather = false;      // auto gather: when a node runs dry, move on to the next one
    this.lastGatherObjId = null; // remember the last ordinary resource even with Auto Gather off
    this.autoGatherBest = null;   // ...or, from the Life skills shortcuts, always the best a skill offers you (not saved)
    this.autoUpgrade = { refine: false, enchant: false };
    this._autoUpgradeAt = 0;
    this.gatherPicks = new Set(); // ...or exactly the kinds you ticked in a skill guide (kept between sessions)
    this.gatherRanges = {};       // saved per skill, with a fresh centre for each round
    this.autoQuest = false;       // auto quest: work through quests by yourself (see _autoQuestTick)
    this.autoQuestId = null;      // an explicit Go overrides the main quest until completed
    this.autoQuestQueue = [];     // ordered one-time selections, saved separately from the main quest
    this.primaryQuestId = null;   // the saved main quest, also used by the Next quest shortcut
    this._autoQuestCurrent = null; // automatic selection, never promoted to an explicit choice
    this._questFoe = null;        // the individual spawned for a named quest battle
    this._autoSkip = new Map();   // npc entityId -> tick until which it is skipped (unreachable)
    this._autoFled = new Map();   // npc entityId -> tick until which it is only answered once it catches up (see _autoFlee)
    this._autoSkipSaid = new Set();   // bosses auto battle has said it is skipping as too strong
    // What auto battle has learned about each kind of boss: beaten (take it on
    // again any time) or lost to (at what fight level). Saved.
    this.bossRecord = { beat: {}, lost: {} };
    this._questBoss = false;      // a quest boss step (journal "Go") lets auto battle take on bosses for that trip
    this._autoLast = null;
    this.abilityCd = {};          // fractional ticks remaining, including boss penalties
    this.abilityDuration = {};    // milliseconds at activation, before gear or buffs can change
    this.stackBuffs = {};         // stacking class buffs (the Ranger's skills): ability id -> { ...buff, until }
    this.braceTicks = 0;          // ticks of halved incoming damage left
    this.danceRhythm = 0;         // Dancer Rhythm stacks (more whip damage per landed lash)
    this.chi = 0;                 // a Monk's Chi (monk.js): more damage per stack, a heal when it overflows
    this.playerDot = null;        // boss damage-over-time on the player: { kind, dmg, ticks, from }
    this.playerRoot = 0;          // ticks the player can't move (webs, roots, coils)
    this._buffedBosses = new Set(); // bosses with a reflect running
    this._danceHitTick = 0;

    // "The best you can" auto gather: a level that opens a better source moves you up
    // to it, once the tick's gathering is done (see _tickContinuous). The level it
    // came from is kept, as a big haul can bring several levels at once, and it
    // waits for the levels to settle (3s without one, 30s at most): a new
    // character's first minutes of levels brought a line of news, or a move, at
    // almost every one.
    this.bus.on('xp', ({ skill }) => { if (skill === 'woodcutting') updateFirstJourney(this); });
    this.bus.on('levelup', (p) => {
      if (!p?.skill || p.skill !== this.autoGatherBest) return;
      const due = this._gatherUpgradeDue?.skill === p.skill ? this._gatherUpgradeDue : null, since = due ? due.since : this.tickCount;
      this._gatherUpgradeDue = { skill: p.skill, from: due ? due.from : p.level - 1, since, at: Math.min(this.tickCount + 5, since + 50) };
    });
    // Celebratory sparkle on level up; new milestones may unlock on level/quest changes.
    this.bus.on('levelup', (p) => {
      // A single action can award several life skills or many levels. Record
      // the final level for each ribbon before deduplicating the fireworks.
      const skill = SKILL_BY_ID[p?.skill];
      const life = skill && skill.group !== 'combat' && p.level > 0;
      if (life) this.cfx.queueLifeLevel(this.player, skill.name, p.level);
      // A big hit can jump many levels at once: the celebration and the
      // achievement check run once a tick, however many levels came in it.
      if (this._lvlFxTick === this.tickCount) { this._lvlLevelUpLight(p); return; }
      this._lvlFxTick = this.tickCount;
      const c = this.player.renderCenter();
      this.spawnSparkle(this.player, '#ffe24a', 18);
      this.spawnPoof(c.x, c.y - 6, '#fff3a0');
      // Confetti and a burst ring; round-number levels get a bigger celebration.
      const big = isMilestoneLevel(p?.level);
      this.spawnConfetti(c.x, c.y - 18, big ? 46 : 22);
      if (big) this.cfx.levelBurst(c.x, c.y - 10);   // milestones: a ring of light and rays as well
      juiceLevel(this, p, big, !life);   // life skill ribbons play one at a time
      this.effects.push({ type: 'ring', x: c.x, y: c.y - 8, color: '#F5B82E', life: 520, maxLife: 520, r0: 6, r1: big ? 52 : 34 });
      if (big) this.addShake(2, 160);
      const perk = p?.skill && perkAtLevel(p.skill, p.level);
      if (perk) {
        this.msg(`New passive perk: ${perk.name}${perk.rank > 1 ? ` (Rank ${rankName(perk.rank)})` : ''}. ${perk.desc}.`, 'level');
        this.banner(`<span class="big">${perk.name}${perk.rank > 1 ? ' ' + rankName(perk.rank) : ''}</span>New passive perk: ${perk.desc}`);
      }
      this._lifePerkNote(p);
      this._slayerNote(p);
      // Advancing a combat skill invigorates you — restore some health.
      if (this.player.alive && COMBAT_SKILLS.has(p?.skill)) {
        this.player.hp = Math.min(this.maxHp(), this.player.hp + Math.ceil(this.maxHp() * 0.1));
        this.bus.emit('hp');
      }
      this.checkAchievements();
    });
    // The rest of a multi-level jump: just the perk news and the health top-up.
    this._lvlLevelUpLight = (p) => {
      const perk = p?.skill && perkAtLevel(p.skill, p.level);
      if (perk) this.msg(`New passive perk: ${perk.name}${perk.rank > 1 ? ` (Rank ${rankName(perk.rank)})` : ''}. ${perk.desc}.`, 'level');
      this._lifePerkNote(p);
      this._slayerNote(p);
      if (this.player.alive && COMBAT_SKILLS.has(p?.skill)) this.player.hp = Math.min(this.maxHp(), this.player.hp + Math.ceil(this.maxHp() * 0.1));
    };
    // Every 10 life skill levels, say what that skill now adds in a fight, so
    // players notice their gathering and making makes them stronger.
    this._lifePerkNote = (p) => {
      // (Past level 200, where it grows half as fast, every 50 levels to 1000,
      // then every 500 as it grows slowly on to 30,000: lifePerkNoteAt.)
      if (!LIFE_PERKS[p?.skill] || !lifePerkNoteAt(p.level)) return;
      const name = SKILL_BY_ID[p.skill]?.name || p.skill;
      const text = `Life skill perk: your ${name} now gives ${lifePerkText(p.skill, p.level)} in combat${p.level === LIFE_PERK_TOP_LEVEL ? ' (its full strength)' : ''}.`;
      if (this._batchNews) this._batchNews.notes.set(`lifeperk:${p.skill}`, [text, 'level']);   // a batch says only the last (autoprocess.js)
      else this.msg(text, 'level');
    };
    // Slayer level-ups: new task monsters when a tier opens, and the on-task
    // bonuses every 10 levels.
    this._slayerNote = (p) => {
      if (p?.skill !== 'slayer') return;
      const opened = SLAYER_TASKS.filter((t) => t.req === p.level).map((t) => t.name);
      if (opened.length) this.msg(`Slayer ${p.level}: the Slayer Master can now give you ${opened.slice(0, 4).join(', ')}${opened.length > 4 ? ` and ${opened.length - 4} more` : ''}.`, 'level');
      if (p.level % 10 === 0) this.msg(`Slayer bonus: ${slayerBuffText(p.level)}.`, 'level');
    };
    this.bus.on('quest', () => {
      if (this.primaryQuestId && this.quests[this.primaryQuestId]?.state !== 'active') this.primaryQuestId = null;
      if (this.autoQuestId && (this.quests[this.autoQuestId]?.state === 'done' ||
          (isClassJob(this.autoQuestId) && this.classJobs?.active?.id !== this.autoQuestId))) this.autoQuestId = null;
      this._advanceQuestQueue();
      this.checkAchievements();
      this.saveSoon = true;
    });

    this.tickAcc = 0;
    this.tickCount = 0;
    this.regenCounter = 0;
    this.autosaveCounter = 0;
    this.saveSoon = false;        // set by key moments: save on the next tick
    this._savedTick = -Infinity;  // the tick doTick last requested an autosave
    this.starterGiven = false;
    yield;
    installFieldSites(this);
    placeIslandTrades(this.world);
    // The town additions use free tiles after gathering and scenery generation.
    installTownDistricts(this);
    // The courts use space vacated when the original workshops move out.
    this.keeping = new KampongKeeping(this);
    this.songbirds = new Songbirds(this);
    installTownResidents(this);
    yield;
    installRegionalHunts(this);
    installTownAnnexes(this);
    installTownResidents(this, true);
    moveRiverClayToBank(this.world);
    placeSupplementalIslandTrades(this.world);
    yield;
    placeEmpyreanArchive(this.world);
    placeSupplementalLandSites(this.world, this.npcs);
    placeSupplementalWaterSites(this.world, TERRAIN.WATER);
    spaceGatheringNodes(this.world, this.npcs);
    yield;
    // The training sites search wide for their ground, so they come after the
    // authored sites and keep their spacing from every one of them.
    const approaches = installTrainingSites(this);
    yield;
    installFieldEncounters(this);
    yield;
    installTownMonuments(this);
    // Their tall sprites can reach the screen when their base tiles do not.
    this.townMonuments = this.world.objects.filter((o) => o.objId === 'shrine');
    spaceTownResidents(this);
    installHomecoming(this);
    placeSupplementalHunterSites(this.world, this.npcs);
    yield;
    // Keep the seeded placements and all historical work coordinates stable.
    // Only retire duplicate spots after scenery and encounters have settled.
    assignFishingWaters(this.world, TERRAIN.WATER, approaches);
    compactGatheringNodes(this.world, approaches);
    this.foodCounters = installFoodCounters(this.world, this.npcs);
    this.reclaimSites = installReclaimSites(this, approaches);
    // Saved work and fights refer to the original object and spawn tiles.
    // Append the new sites only once all earlier placements have settled.
    placeHarvestExpansion(this.world);
    installRegionalHunts(this, { expansion: true });
    installHeritageTowns(this);
    reduceMonsterDensity(this);
    installMonsoonTrades(this);
    installRegionalHunts(this, { parade: true });
    if (isGeographic) installRailDistricts(this);
    installRegionalLevels(this);
    const hunterGrounds = installIslandGathering(this);
    protectWorksiteApproaches(this);
    yield;
    // Natural trees fill the ground left by all the sites, including the
    // expanded towns, the MRT districts and their relocated neighbours and
    // patrols. Planted last, they move none of them (tests/wildtrees.test.mjs).
    if (isGeographic && wildTrees) growWildTrees(this);
    // Traps use the surveyed clearings. Plant the seeded forest first so
    // the new sites never change the stream of rolls used by older saves.
    placeHunterGrounds(this.world, hunterGrounds);
    if (wildTrees) {
      const canChop = woodlandAccess(this.world);
      installStreetTrees(this, canChop);
      restoreWoodland(this.world, canChop);
    }
    // These sites reuse open ground without disturbing earlier saved locations.
    const finalApproaches = finalWorksiteApproaches(this.world);
    installAdditionalReclaimSites(this, finalApproaches);
    installPotteryDigs(this, finalApproaches);
    installAdditionalDiveSites(this.world, TERRAIN.WATER, finalApproaches);
    installEstateReclaimSites(this, finalApproaches);
    installRegionalHunts(this, { summit: true });
    // A recording to publish, or what was replayed (null when every step searched).
    this.worldPlacements = finishPlacements(this.world);
  }

  // ---------------- Lifecycle ----------------
  start() {
    const loaded = hasSave() && loadGame(this);
    if (loaded) {
      this.starterGiven = true;
      // Saves from before two-handed weapons may hold a shield with one.
      if (this.equipment.get('shield') && offhandBlocked(this.equipment.get('weapon'), this.equipment.get('shield'))) this._stowShield();
      this._bankNinjaShield();   // Ninjas from before dual shurikens may still hold a shield
      this._giveBowQuiver();
      Rounds.grantStarterRounds(this);   // guns from before the ammo slot get some rounds
      this.msg(`Welcome back to ${this.world.townName}, ${this.player.name}!`, 'system');
      if (this.play.welcome) { this.msg(this.play.welcome, 'level'); this.play.welcome = null; }
      if (LEARNING_ENABLED && !this.learning.dailyDone(this.todayKey())) this.msg('Your daily revision is ready in the Knowledge Codex (Skills tab).', 'level');
    } else {
      this.newGame();
      if (this.saveBackedUp) this.msg('Your old save could not be read, so a new game has started. A copy of it was kept in this browser.', 'system');
      else if (this.saveBackedUp === false) this.msg('Your old save could not be read, and older unreadable saves already fill the backup space, so it could not be kept.', 'system');
    }
    this.bus.emit('inventory');
    this.bus.emit('equipment');
    this.bus.emit('skills');
    this.bus.emit('hp');
    this.bus.emit('run');
    this.prayerPoints = Math.min(this.prayerPoints, this.maxPrayer());   // Faith (a save's, or none for a new game)
    this.bus.emit('prayer');
    this.updateRegion();
    RQ.syncRegionQuests(this);
    this.story.sync();
    this.ensureBounties();
    this.checkAchievements(true);
    this.bus.emit('achievement');
  }

  newGame() {
    for (const id of STARTER_TOOLS) this.inventory.add(id, 1);
    this.inventory.add(TACKLE.grub.itemId, 1);
    this.inventory.add('coins', 150);
    this.inventory.add('kaya_toast', 5);
    this.inventory.add('chicken_rice', 3);
    this.player.hp = this.maxHp();
    this.starterGiven = true;
    // Combat gear is granted once the player picks a fighting style — see
    // chooseStartingStyle(). The UI prompts for this right after the splash.
    this.pendingStyleChoice = true;
    this.firstJourney = { phase: 'offer' };
    this.msg(`Welcome to ${this.world.townName}, an island of adventure!`, 'system');
  }

  /** Grant starting combat gear for a freshly-chosen fighting style. Only
   *  fires once, right after a brand-new game boots (never for a loaded save). */
  /** Older entry point: pick the default class of a fighting style. */
  chooseStartingStyle(style) {
    return this.chooseClass({ ranged: 'archer', magic: 'wizard', dance: 'dancer' }[style] || 'corsair');
  }

  /** Pick a job class. A brand-new character also gets its class's
   *  starting kit; an older save keeps its gear and is handed its class weapon. */
  chooseClass(classId) {
    const cls = CLASS_BY_ID[classId];
    if (!cls || this.jobClass) return;
    if (cls.style === 'dance') this.skills.xp.agility = agilityAsCombatXp(this.skills.xp.agility);
    this.jobClass = classId;
    this.player.vehicleRide = vehiclePassive(classId)?.ride ?? null;
    this.player.spell = classSpell(classId, this.player.spell).id;   // a Priest or a Zealot casts its own elements
    this.saveSoon = true;
    if (!this.pendingStyleChoice) {
      // An existing character: put away a weapon it can no longer use, and hand over its class weapon.
      this.pendingClassChoice = false;
      const w = this.equipment.get('weapon');
      if (w && getItem(w).equip?.weaponType && !canWield(classId, getItem(w).equip.weaponType) && this.inventory.freeSlots?.() !== 0) {
        const wq = this.equipment.qualityIn('weapon'); this.equipment.clearSlot('weapon'); this.inventory.add(w, 1, wq);
      }
      const starter = starterWeapon(classId);
      if (!this.equipment.get('weapon')) this.equipment.set('weapon', starter); else this.inventory.add(starter, 1);
      this._giveFisherTackle();
      if (this.equipment.get('shield') && offhandBlocked(this.equipment.get('weapon'), this.equipment.get('shield'))) this._stowShield();
      this._bankNinjaShield();
      this._giveBowQuiver();
      Rounds.grantStarterRounds(this);
      this.msg(`You are now ${aOrAn(cls.name)}. You can wield ${classWeaponNames(cls.id)}.`, 'level');
      this.msg(`${cls.name} perk: ${classPerks(classId)[0].text} (see Class passives in the Combat tab)`, 'system');
      this.bus.emit('inventory'); this.bus.emit('equipment');
      return;
    }
    this.pendingStyleChoice = false;
    const style = cls.style;
    const starter = starterWeapon(classId);
    if (style === 'ranged') {
      this.equipment.set('weapon', starter);
      if (canDualWield(starter)) this.equipment.set('shield', starter);   // Pistolers and Ninjas start with a pair
      else if (classId === 'fisher') this._giveFisherTackle();
      else if (takesQuiver(starter)) this.equipment.set('shield', 'bronze_quiver');   // Archers and Rangers start with a quiver
      if (ARMOUR_FAMILY[classId] === 'leather') {   // the Ninja wears scout leather, not hide
        this.equipment.set('head', 'bronze_scout_hood');
        this.equipment.set('body', 'bronze_scout_jerkin');
        this.equipment.set('legs', 'bronze_scout_breeches');
      } else {
        this.equipment.set('head', 'coif');
        // A new Fisher can put the hide vest back on after changing gear.
        this.equipment.set('body', classId === 'fisher' ? 'hide_vest' : 'studded_body');
        if (classId === 'fisher') this.inventory.add('studded_body', 1);
        this.equipment.set('legs', 'leather_chaps');
      }
      if (!getItem(starter).equip.noAmmo) this.equipment.setAmmo('bronze_arrow', 999);   // Archers and Rangers start with arrows loaded
      if (Rounds.isGunId(starter)) {
        this.equipment.setAmmo(Rounds.roundsForClass('bronze_rounds', classId), Rounds.STARTER_ROUNDS);
        this.gunRoundsGiven = true;
      }
    } else if (style === 'dance') {
      this.equipment.set('weapon', starter);
      this.equipment.set('head', 'silk_headdress');
      this.equipment.set('body', 'silk_dancer_top');
      this.equipment.set('legs', 'silk_dancer_skirt');
      this.equipment.set('feet', 'silk_slippers');
      // Dancers start at Agility 15, matching melee's starting Attack/Strength.
      this.skills.xp.agility = Math.max(this.skills.xp.agility, skillXpForLevel(this.skills, 'agility', 15));
    } else if (style === 'magic') {
      this.equipment.set('weapon', starter);
      this.equipment.set('head', 'wizard_hat');
      this.equipment.set('body', 'wizard_robe_top');
      this.equipment.set('legs', 'wizard_robe_bottom');
      this.inventory.add('air_rune', 999);
      this.inventory.add('mind_rune', 999);
      // Casters start at Magic 15, matching melee's starting Attack/Strength.
      this.skills.xp.magic = Math.max(this.skills.xp.magic, skillXpForLevel(this.skills, 'magic', 15));
    } else {
      this.equipment.set('weapon', starter);
      // Rogues and Corsairs start dual wielding (a Monk with monk gloves on the other hand);
      // one-handed melee classes get a shield. (Two-handed weapons leave no hand free for a shield,
      // and the free-hand classes, a Barber or a Hawker, never hold one: their weapon has a grip.)
      if (canDualWield(starter)) this.equipment.set('shield', starterOffhand(classId));
      else if (!isTwoHanded(starter) && !shieldBarred(classId, 'wooden_shield')) this.equipment.set('shield', 'wooden_shield');
      // Heavy melee starts in chainmail, agile melee in leather (each class has its own armour).
      this.equipment.set('body', ARMOUR_FAMILY[classId] === 'plate' ? 'bronze_chainbody' : 'leather_body');
    }
    this.player.hp = this.maxHp();
    this.newcomer = newGuide(this);
    this.msg(`You are ${aOrAn(cls.name)}: you fight with ${classWeaponNames(cls.id)}. Talk to the Kampong Guide for tips.`, 'system');
    this.msg(`${cls.name} perk: ${classPerks(classId)[0].text} (see Class passives in the Combat tab)`, 'system');
    this.bus.emit('inventory'); this.bus.emit('equipment'); this.bus.emit('hp');
  }

  /** A separate path from choosing a first class. Never replay the full
   *  starter grant or reset the character to make the switch. */
  changeBeginnerClass(id) {
    const reason = changeBlock(this, id);
    if (reason || !id) return false;
    const eq = this.equipment, cls = CLASS_BY_ID[id], weapon = starterWeapon(id);
    const outfit = {}, stow = [];
    for (const slot of EQUIP_SLOTS) {
      const old = eq.get(slot);
      if (!old) continue;
      const copy = { id: old, q: eq.qualityIn(slot) };
      if (slot === 'weapon' || slot === 'shield' || !canWear(id, old) || sigBarred(id, old)) stow.push(copy);
      else outfit[slot] = copy;
    }
    outfit.weapon = { id: weapon };
    if (canDualWield(weapon)) outfit.shield = { id: starterOffhand(id) };
    // Consume the one opportunity before emitting any equipment events.
    this.newcomer.used = true;
    this.saveSoon = true;
    this.releaseAttack();
    clearResponses(this);
    this.cancelQueuedAbility();
    this.specArmed = false;
    this._armedSpec = this._preferredSpecId = this._lastAutoSpecId = null;
    this.armedAbility = this._manualArm = this._queuedAbilityArm = this._strikeAb = null;
    this.classField = this._classStrike = this._classStepPath = null;
    this.chi = this.danceRhythm = this.adrenaline = this.braceCounter = this.braceTicks = 0;
    this.buff = this.awakening = this.mutations = null;
    this.stackBuffs = {};
    clearProfession(this);
    resetAwakening(this);
    resetManualCombo(this);
    classPlaystyle(this)?.reset?.(this);
    ClassEl.reset(this);
    if (this.jobClass === 'merchant') {
      for (const ally of [...Mercs.activeMercs(this), ...Mercs.activeFollowers(this)]) ally.alive = false;
    }
    const xp = this.skills.xp, before = this.skills.totalLevel();
    // Dance uses a different Agility curve. Keep level and progress in both directions.
    if (CLASS_BY_ID[this.jobClass].style === 'dance') xp.agility = agilityAsLifeXp(xp.agility);
    if (cls.style === 'dance') xp.agility = agilityAsCombatXp(xp.agility);
    this.jobClass = id;
    this.player.vehicleRide = vehiclePassive(id)?.ride ?? null;
    this.player.spell = classSpell(id, this.player.spell).id;
    const skill = cls.style === 'dance' ? 'agility' : cls.style === 'melee' ? 'attack' : cls.style;
    xp[skill] = Math.max(xp[skill], skillXpForLevel(this.skills, skill, 15));
    xp.strength = xp.attack;
    this.newcomer.base += this.skills.totalLevel() - before;
    this.attrs = { str: 0, dex: 0, int: 0 };
    const ammo = eq.ammo;
    eq.setAmmo(null, 0);
    eq.setOutfit(outfit);
    for (const old of stow) this.bank.deposit(old.id, 1, old.q);
    if (ammo) this.bank.deposit(ammo.id, ammo.qty);
    this._giveFisherTackle();
    this._giveBowQuiver();
    if (Rounds.ammoKind(weapon)) {
      const stack = Rounds.isGunId(weapon) ? Rounds.roundsForClass('bronze_rounds', id) : 'bronze_arrow';
      eq.setAmmo(stack, 100);
      if (Rounds.isGunId(weapon)) this.gunRoundsGiven = true;
    }
    if (cls.style === 'magic') {
      this.inventory.add('air_rune', 100);
      this.inventory.add('mind_rune', 100);
    }
    this.player.hp = Math.min(this.player.hp, this.maxHp());
    for (const event of ['bank', 'inventory', 'equipment', 'skills', 'ability', 'hp', 'stats', 'quest', 'newcomer']) this.bus.emit(event);
    this.msg(`You are now ${aOrAn(cls.name)}. Your old weapons and incompatible items are in the bank. Spend your refunded stat points in Stats.`, 'level');
    return true;
  }

  giveStarter() {
    let gave = false;
    for (const id of STARTER_TOOLS) {
      if (!this.inventory.has(id) && this.equipment.get('weapon') !== id) {
        this.inventory.add(id, 1); gave = true;
      }
    }
    if (gave) this.msg('The guide hands you some starter equipment.', 'system');
    else this.msg('You already have everything you need!', 'system');
  }

  // ---------------- Helpers ----------------
  pathCfg() {
    // Built once: every path search (hundreds a tick with many monsters) shares it.
    // Its grid is the world's walls, which findPath reads directly (pathfinding.js gridPath).
    const game = this;
    return this._pathCfg || (this._pathCfg = { width: this.world.width, height: this.world.height, isBlocked: (x, y) => this.world.isBlocked(x, y),
      get grid() { return game.world.wallGrid?.() || null; },
      get edges() { return game.world.cliffEdges || null; } });   // the cliffs' blocked steps (relief.js)
  }

  // There is no walking or run energy any more: everyone always moves at full
  // (running) speed. runEnergy stays at 100 for older saves and effects.
  canRun() { return true; }

  /** Max hitpoints = Hitpoints level + any bonus HP from equipment. */
  maxHp() {
    const base = this.skills.hitpoints + (this.equipment.bonuses().hp || 0);
    return base + Math.floor(base * ((this.perkMods('defence').maxhp || 0)   // Vitality / Second Skin perks
      + (this.attrs?.str || 0) * LIFE_PER_STR));                               // Strength
  }

  // ---- Attributes: Strength, Intelligence, Dexterity (see attributes.js) ----
  /** Stat points earned so far: from your best fighting skill. */
  statPoints() { return statPointsAt(this._statPointLevel()); }
  /** The fighting level that brings the next stat point (null once capped). */
  nextStatPointLevel() { return nextStatPointLevel(this._statPointLevel()); }
  _statPointLevel() {
    const sk = this.skills;
    return Math.max(sk.attack, sk.ranged, sk.magic, sk.agilityForCombatRating());
  }
  spentPoints() { return ATTRS.reduce((t, k) => t + (this.attrs[k] || 0), 0); }
  unspentPoints() { return Math.max(0, this.statPoints() - this.spentPoints()); }
  /** Put a point into an attribute. */
  addStat(k, n = 1) {
    if (!ATTRS.includes(k)) return false;
    const add = Math.min(Math.floor(n), this.unspentPoints());
    if (add <= 0) { this.msg('You have no stat points to spend. You earn more as your fighting skill grows.', 'system'); return false; }
    this.attrs[k] += add;
    this.bus.emit('hp'); this.bus.emit('stats');
    return true;
  }
  /** Put every free point into the stat your current fighting style uses. */
  spendAllStats() {
    return this.unspentPoints() > 0 && this.addStat(attrForMode(this.combatMode()), this.unspentPoints());
  }
  /** Refund every point, for coins. */
  resetStats() {
    const spent = this.spentPoints();
    if (!spent) return false;
    const cost = spent * RESET_COST_PER_POINT;
    if (this.inventory.count('coins') < cost) { this.msg(`Resetting your stats costs ${cost} coins.`, 'system'); return false; }
    this.inventory.remove('coins', cost);
    this.attrs = { str: 0, int: 0, dex: 0 };
    if (this.player.hp > this.maxHp()) this.player.hp = this.maxHp();
    this.msg(`Your stat points are refunded (${cost} coins).`, 'system');
    this.bus.emit('hp'); this.bus.emit('stats');
    return true;
  }

  /** Summed passive-perk modifiers for a fighting style (its tracks plus Defence),
   *  or for 'defence' alone. Cached until a relevant level changes. */
  perkMods(mode = this.combatMode()) {
    const sk = this.skills, cl = this.jobClass || '';
    // Asked several times a blow: while the levels behind this mode's last
    // answer haven't moved, that answer stands, with no key to build.
    const last = (this._perkLast ||= {})[mode];
    let m = last && last.cl === cl ? last.m : null;
    if (m) for (let i = 0; i < PERK_SKILLS.length; i++) if (sk.level(PERK_SKILLS[i]) !== last.lv[i]) { m = null; break; }
    if (!m) m = this._perkModsFor(mode, cl);
    // Potions and a meal's boost add on top of the perks (a fresh object, so the cache stays clean).
    let boosted = !!this.meal;
    for (const _ in this.potions) { boosted = true; break; }
    if (boosted) {
      const pm = this.potionMods(mode === 'defence' ? this.combatMode() : mode);
      const out = { ...m };
      for (const [k, v] of Object.entries(pm)) out[k] = (out[k] || 0) + v;
      return out;
    }
    return m;
  }

  /** The cached perk sums behind perkMods, by mode, class and the PERK_SKILLS levels. */
  _perkModsFor(mode, cl) {
    const sk = this.skills, lv = PERK_SKILLS.map((s) => sk.level(s));
    const key = mode + ':' + cl + ':' + lv.join(',');
    this._perkCache ||= new Map();
    let m = this._perkCache.get(key);
    if (!m) {
      const tracks = mode === 'defence' ? ['defence'] : [...(STYLE_TRACKS[mode] || STYLE_TRACKS.melee), 'defence'];
      m = sumPerks(tracks, (s) => sk.level(s));
      // Class passives: one every 100 levels of the class's own fighting skill.
      const cls = this.jobClass && CLASS_BY_ID[this.jobClass];
      if (cls) {
        const cm = classPassiveMods(cls.id, sk.level(CLASS_SKILL[cls.style] || 'attack'));
        for (const [k, v] of Object.entries(cm)) m[k] = (m[k] || 0) + v;
        for (const k of Object.keys(m)) if (PERK_CAPS[k] != null) m[k] = Math.min(PERK_CAPS[k], m[k]);
      }
      if (this._perkCache.size > 64) this._perkCache.clear();
      this._perkCache.set(key, m);
    }
    this._perkLast[mode] = { cl, lv, m };
    return m;
  }

  /** Life skill perks (see lifeperks.js), as gear-style bonuses. Asked for on
   *  every hit, so the totals are kept until a life skill's XP changes. */
  lifePerks() {
    const xp = this.skills.xp, c = this._lifePerkCache;
    if (c && LIFE_PERK_SKILLS.every((s, i) => c.xp[i] === xp[s])) return c.totals;
    const totals = lifePerkTotals((s) => this.skills.level(s));
    this._lifePerkCache = { xp: LIFE_PERK_SKILLS.map((s) => xp[s]), totals };
    return totals;
  }

  /** Every bonus from outside your gear, merged once for Equipment.extra:
   *  life skill perks plus the A-Worthy Monument's blessings. Kept until either changes. */
  outsideBonuses() {
    const lp = this.lifePerks(), rev = this.shrine.rev, c = this._outsideCache;
    const kc = this.karmaCombat(), kKey = `${kc.side}${kc.tier}`, rq = RQ.regionPerks(this), warm = this.warmth || 0;
    const trophy = this.home?.trophyBoss?.() || 0;   // the trophy hall's boss damage (home.js)
    if (c && c.lp === lp && c.rev === rev && c.kKey === kKey && c.rq === rq && c.warm === warm && c.trophy === trophy) return c.totals;
    const totals = { ...lp };
    if (trophy) totals.bossDmg = (totals.bossDmg || 0) + trophy;
    for (const [k, v] of Object.entries(warmthBonus(this) || {})) totals[k] = (totals[k] || 0) + v;   // a fire's warmth (bonfire.js)
    for (const [k, v] of Object.entries(this.shrine.bonuses())) totals[k] = (totals[k] || 0) + v;
    for (const [k, v] of Object.entries(rq)) totals[k] = (totals[k] || 0) + v;   // region quest perks
    // The Dark path's crit damage and lifesteal count like gear's.
    if (kc.side === 'dark') { totals.critDmg = (totals.critDmg || 0) + kc.critDmg; totals.lifesteal = (totals.lifesteal || 0) + kc.lifesteal; }
    this._outsideCache = { lp, rev, kKey, rq, warm, trophy, totals };
    return totals;
  }

  /** Damage taken after Defence perks (and Boss Ward against bosses). */
  _perkReduce(dmg, npc) {
    if (dmg <= 0) return dmg;
    const t = this.perkMods();
    const cut = (t.reduce || 0) + (npc?.def?.boss ? (t.bossReduce || 0) : 0);
    return cut > 0 ? Math.max(1, Math.round(dmg * (1 - Math.min(0.6, cut)))) : dmg;
  }

  /** Tile the player will next occupy (intent tile), used as a pathfinding start. */
  playerTile() {
    const p = this.player;
    return p.moving ? { x: p.tx, y: p.ty } : { x: p.x, y: p.y };
  }

  hasTool(tag) {
    // A tiered tool counts only once your level lets you use it (tools.js).
    return !!bestTool(this, tag);
  }

  npcAt(tx, ty) {
    return this.npcs.find((n) => n.alive && (
      (n.x === tx && n.y === ty) || (n.moving && n.tx === tx && n.ty === ty)
    )) || null;
  }

  msg(text, cls = 'game', activity) { this.bus.emit('chat', activity ? { text, cls, activity } : { text, cls }); }
  banner(html, tag) { this.ui?.showBanner(html, tag); this.saveSoon = true; }
  /** Whether a foe struck now is still reeling from a blow a moment ago (see HURT_REPLAY_MS). */
  _reeling(e) { return e !== this.player && e.hurt > HURT_MS - HURT_REPLAY_MS; }

  addHitsplat(entity, dmg, opts = {}) {
    if (entity === this.player && dmg === 0 && opts.text && !opts.below) {
      const type = this.player.action?.type;
      if ((GATHER_ACTIONS.has(type) || LOCAL_GATHER_ACTIONS.has(type)) && gatherText(this, opts.text)) return;
    }
    const instant = !!this._instantSkill;
    if (!instant && entity && dmg > 0 && !this._reeling(entity)) {
      entity.hurt = HURT_MS;
      // Only a fresh reaction follows the new pair. A hit during a flinch
      // lets it finish, even when the far hand leads the next animation.
      if (opts.strike) {
        // An earlier throw can still be in flight. Retain its contact.
        const hurt = entity._hurtStrike ||= {};
        hurt.serial = opts.strike.serial;
        hurt.pending = true;
      } else if (entity._hurtStrike) entity._hurtStrike = null;
    }
    if (dmg > 0 && opts.strike) opts.strike.landed = true;
    if (dmg > 0 && !opts.text && (entity === this.player || (entity?.attackable && !entity.ally))) {
      const taken = entity === this.player;
      this.battleRecord?.hit(entity, dmg, opts, taken);
      this.bus.emit('damage-log', { dmg, taken, name: taken ? '' : entity.name, hits: opts.hits || 1 });
    }
    // A hit on you, or a crit of yours: the phone's buzz and the immersive HUD listen, merged into a number or not (ui/haptics.js, ui/immersivehud.js).
    if (dmg > 0 && !opts.text && (entity === this.player || opts.critX)) {
      this.bus.emit('hit', { player: entity === this.player, dmg, maxHp: entity === this.player ? this.maxHp() : entity?.maxHp, critX: opts.critX || 0 });
    }
    // Log every hit, including during replay. Skip constructing, scanning and
    // merging floating numbers while there is no scene to display them in.
    if (this.skipPresentation) return;
    // A sweep across the crowd shares a single number beside the locked foe.
    // Ongoing damage has its own number, away from direct hits and incoming blows.
    const target = this.player.target;
    if (dmg > 0 && !opts.text && entity !== this.player && (opts.periodic || (opts.aoe && entity !== target))) {
      this._addSecondarySplat(target || entity, dmg, opts);
      juiceHit(this, entity, dmg, opts.aoe ? opts : { ...opts, aoe: true });
      return;
    }
    // Very fast attacks on the same foe share a number. Text, crits and
    // explicit volleys keep their own treatment.
    const last = entity._lastSplat;
    // Keep the full damage and count on the label. Only the displayed
    // portion waits for the individual hand's contact.
    const part = opts.strike && { strike: opts.strike, dmg, hits: opts.hits || 1 };
    // Same source = same tint and kind; crits never merge with plain hits, so
    // they keep their own look. Tiny hits get the longer window (see above).
    const tinyCap = Math.max(2, (entity.maxHp || (entity === this.player ? this.maxHp() : 0)) * SPLAT_TINY_SHARE);
    const tiny = !opts.crit && !opts.critX && dmg <= tinyCap && last && last.dmg <= tinyCap * 3;
    const mergeMs = tiny ? SPLAT_TINY_MERGE_MS : SPLAT_MERGE_MS;
    if (last && !!last.instant === instant && !!last._strikes === !!opts.strike && !opts.noMerge && !opts.text && !last.text && !!opts.aoe === !!last.aoe && dmg > 0 && last.dmg > 0 && !!opts.crit === last.crit && (opts.critX || 0) === last.critX && !!opts.weak === !!last.weak
      && opts.tint === last.tint && last.life > last.maxLife - mergeMs && this.effects.includes(last)) {
      last.dmg += dmg;
      last.bumps = (last.bumps || 0) + 1;   // the number pops again, so every blow shows landing (renderer.js)
      if (part) last._strikes.push(part);
      last.hits = (last.hits || 1) + (opts.hits || 1);   // ...and its "×N" badge counts the hits folded in
      return;
    }
    // At most SPLAT_MAX_PER numbers per foe. In a heavy fight a further plain
    // hit adds into the newest number of its kind (which pops again) rather
    // than stacking another over the foe's name and bar; anything else (a
    // word, a crit, a shortbow's own arrow) shows, and the oldest fades early.
    let count = 0, merge = null, oldest = null;
    for (let i = 0; i < this.effects.length; i++) {
      const e = this.effects[i];
      if (e.type !== 'hitsplat' || e.secondary || e.gatherNotice || e.entity !== entity || e.life <= 120) continue;
      count++;
      oldest ||= e;
      if (!!e.instant === instant && !!e._strikes === !!opts.strike && !e.text && !e.critX && e.dmg > 0 && e.aoe === !!opts.aoe && e.crit === !!opts.crit && e.tint === opts.tint) merge = e;
    }
    if (count >= SPLAT_MAX_PER && merge && !opts.noMerge && !opts.text && !opts.critX && dmg > 0) {
      merge.dmg += dmg;
      merge.bumps = (merge.bumps || 0) + 1;
      if (part) merge._strikes.push(part);
      merge.hits = (merge.hits || 1) + (opts.hits || 1);
      return;
    }
    // Five fan positions, so quick hits sit side by side instead of in a column.
    entity._splatN = ((entity._splatN || 0) + 1) % 5;
    // ...and each new number takes the other of two rows, so back-to-back
    // numbers never overlap even where the fan wraps round.
    entity._splatRow = entity._splatRow ? 0 : 1;
    if (count >= SPLAT_MAX_PER) oldest.life = 120;
    // A hit held until its animation lands can restore an older timer.
    if (count > SPLAT_MAX_PER) {
      for (const e of this.effects) {
        if (e.type !== 'hitsplat' || e.secondary || e.gatherNotice || e.entity !== entity || e.life <= 120) continue;
        e.life = 120;
        if (--count === SPLAT_MAX_PER) break;
      }
    }
    const fx = this._impacts.label(entity, dmg, opts, undefined, opts.critX ? 1000 : opts.below ? 1600 : 800, (entity._splatN - 2) * 0.8);
    if (part) fx._strikes = [part];
    // A previous ordinary swing may still be playing. Its contact timer
    // must not capture a new skill number or hide it in a deferred merge.
    if (instant) { fx.instant = true; fx._showAt = 0; }
    entity._lastSplat = fx;
    this.effects.push(fx);
    hitsplatFx(this, entity, dmg, opts);   // crit stars and the screen-edge pulse on big hits
    juiceHit(this, entity, dmg, opts);     // a shake scaled to the hit, the struck sprite's hit-stop and squash
  }

  _addSecondarySplat(entity, dmg, opts) {
    const periodic = opts.periodic;
    const slot = periodic ? '_periodicSplat' : '_splashSplat';
    const last = entity[slot];
    const mergeMs = periodic ? 520 : SPLAT_MERGE_MS;
    const hits = opts.hits || 1;
    const critX = opts.critX || 0;
    const part = opts.strike && { strike: opts.strike, dmg, hits };
    if (last && !!last.instant === !!this._instantSkill && last.life > last.maxLife - mergeMs && this.effects.includes(last)) {
      last.dmg += dmg;
      last.hits += hits;
      last.critX = Math.max(last.critX, critX);
      // A single splash total can contain both immediate damage and contacts
      // still to come. Only the latter wait for the passing shot.
      if (part || last._strikes) {
        if (!part || !last._strikes) last._showAt = 0;
        if (part) (last._strikes ||= []).push(part);
        last.bumps = (last.bumps || 0) + 1;
      }
      return;
    }
    const fx = this._impacts.label(entity, dmg, opts, periodic ? 'periodic' : 'splash', 700, periodic ? -1.6 : 1.6);
    if (part) fx._strikes = [part];
    if (this._instantSkill) { fx.instant = true; fx._showAt = 0; }
    entity[slot] = fx;
    this.effects.push(fx);
  }

  /** Kick off a decaying screen shake (kept subtle; the strongest is a boss kill). */
  addShake(mag = 3, ms = 220) {
    if (this._instantSkill) return;
    if (!shakeAllowed(this)) return;   // Settings: Screen shake off, or Reduce motion
    // A foe's blow on you still on its way: the jolt comes as it lands, with your flinch.
    if (this.player?.strikeWait > 0) { if (!(this._shakeHeld?.mag >= mag)) this._shakeHeld = { mag, ms }; return; }
    if (mag >= this.shakeMag * (this.shakeT / this.shakeDur)) {
      this.shakeMag = Math.min(6, mag);
      this.shakeDur = ms;
      this.shakeT = ms;
    }
  }

  /** A sweeping melee arc drawn over the target — gold for the player's fancy
   *  hits, red for a monster's telegraphed heavy blow. */
  _slash(target, color, strike = null) {
    if (this.skipPresentation || this._instantSkill) return;
    const c = target.renderCenter ? target.renderCenter() : target;
    const jobClass = target === this.player ? null : this.jobClass;
    // Thrusts leave a straight streak from the player through the target.
    const weapon = this.weaponType();
    if ((weapon === 'spear' || weapon === 'barber_shears') && target !== this.player) {
      const pc = this.player.renderCenter();
      this.effects.push({ type: 'slash', thrust: true, strike, x: c.x, y: c.y - 6, ang: Math.atan2(c.y - pc.y, c.x - pc.x), color, jobClass, life: 170, maxLife: 170 });
      return;
    }
    // Cut across the line of attack, with the other hand returning along
    // the opposite diagonal. Enemy warning arcs keep their existing motion.
    const p = this.player;
    const dir = strike?.hand === 'off' ? -1 : 1;
    this.effects.push({
      type: 'slash', x: c.x, y: c.y - 6, strike,
      ang: jobClass ? Math.atan2(p.lungeDY, p.lungeDX) + dir * .38 : Math.random() * Math.PI * 2,
      dir: jobClass ? dir : (Math.random() < 0.5 ? -1 : 1),
      color, jobClass, life: 190, maxLife: 190,
    });
  }

  /** Point the swing at the target's drawn centre, or the centre of an object tile. */
  _swingToward(attacker, target, ability = null, planted = false, skillContacts = 1) {
    const mirror = attacker === this.player && this.shadowCloneActive();
    const c = attacker.renderCenter();
    const to = target.renderCenter?.() ?? { x: target.x * TILE + TILE / 2, y: target.y * TILE + TILE / 2 };
    const dx = to.x - c.x, dy = to.y - c.y;
    const m = Math.hypot(dx, dy) || 1;
    attacker.lungeDX = dx / m; attacker.lungeDY = dy / m;
    // Your swing lasts about as long as the gap between your attacks (within
    // 120-300ms), so each one finishes as the next begins instead of being cut
    // off and restarted mid-lunge (fast attackers looked jittery).
    if (attacker === this.player) {
      // Instant damage still has a visible follow-through. The renderer
      // uses the skill's identity to select its stance and equipped rig.
      if (ability && this.supportPose?.id === ability) {
        // The attack itself now carries this skill. Keep any other buffs
        // that were cast alongside it in the same combat beat.
        const cue = this.supportPose;
        this.supportPose = cue.earlier?.length ? { at: cue.at, id: cue.earlier.pop(), earlier: cue.earlier } : null;
      }
      const minPoseMs = this._instantSkill ? 260 : 120;
      const intervalMs = this.attackInterval() * COMBAT_BEAT_MS;
      attacker.swingDur = Math.max(minPoseMs, Math.min(300, intervalMs * .9));
      const mode = this.combatMode?.();
      const ms = weaponMotionMs(attacker.swingDur, intervalMs, mode === 'ranged' || mode === 'magic', this.weaponType?.() === 'rifle');
      this._autoAfterBasic = false;
      this._basicNext = false;
      this._attackMotion = { ms, basic: !this._extraStrike };
      attacker.attackSerial++;
      // Equipment specials have a name and a cost but no hotbar skill ID.
      attacker.swingAbility = ability || (this._instantSkill ? 'weapon_special' : null);
      if (mirror && !this.skipPresentation && !this.backgroundProgress) {
        this.shadowThrow = { at: this.playMs, duration: attacker.swingDur, serial: attacker.attackSerial, skill: this._instantSkill };
      }
    }
    attacker.swing = attacker.swingDur || 240;
    // Turn to face the foe so the sprite isn't swinging backwards.
    if (Math.abs(dx) > 2) { attacker.facing = { dx: Math.sign(dx), dy: 0 }; attacker.noteFacing?.(); }
    if (attacker === this.player) {
      // A foe directly above or below gets the correct view even if we
      // walked in sideways. Leave the movement direction alone.
      const facing = Math.abs(dx) <= 2 && Math.abs(dy) > 2 ? { dx: 0, dy: Math.sign(dy) } : attacker.facing;
      attacker.swingAim = { target, facing, faceX: attacker.faceX, elevation: attacker.lungeDY, planted, skillContacts,
        durationMs: this._attackMotion.ms, basic: this._attackMotion.basic };
    }
  }

  // Between two gathering rolls, a settled NPC's update does nothing.
  // Exclude only those bodies for this synchronous stretch. Moving NPCs
  // still take every step, in roster order. Each tick sees the full list.
  _gatherReplayActors(batch, all, index, dt, retryAutoPick) {
    const p = this.player, untilTick = TICK_MS - this.tickAcc;
    if (dt >= untilTick || !p.alive || !GATHER_ACTIONS.has(p.action?.type) ||
      p.moving || p.stick || p.path.length || p.target || this.attackHeld || this.autoBattle ||
      this._autoRetarget || retryAutoPick || this.playerStun || this.cine.intro || this.cine.title ||
      this.cine.inFight || this.story.scene) {
      batch.list = null;
      return all;
    }
    if (batch.list === all && batch.tick === this.tickCount) return batch.actors;
    batch.list = null;
    if (batch.remaining < 2 * dt || 2 * dt >= untilTick || index.duplicates || index.foreign.length ||
      index.attackerCount(p) || (this.blessedMs > 0 && this.blessedMs <= untilTick) ||
      this.meal?.ms <= untilTick) return all;
    // Expiry callbacks, cutscenes and custom update hooks can wake a
    // previously resting body before the next world tick.
    for (const id in this.potions) if (this.potions[id] <= untilTick) return all;
    batch.actors.length = 0;
    for (const n of all) {
      if (n.update !== NPC.prototype.update) return all;
      if (n.deathT > 0 || n.spawnT > 0 || n.castT > 0 || !characterAtRest(n)) batch.actors.push(n);
    }
    batch.list = all;
    batch.tick = this.tickCount;
    return batch.actors;
  }

  // ---------------- Frame update (called from RAF) ----------------
  update(dt, replayBatch = null) {
    if (this.player.quickStep && stepBlocked(this)) this.player.quickStep = null;
    if (this.pvpScene) return;   // the world waits while a PvP match is on (pvpScene.js)
    // Ticks and on-kill retargeting share the same search budget for this frame.
    this._autoRouteBudget = AUTO_ROUTE_PROBES_PER_FRAME;
    const retryAutoPick = this._autoPickRetry;
    this._autoPickRetry = null;
    if (this.playerRoot > 0 && this.player.path?.length) this.player.path = [];   // rooted: no walking off
    this._driveMovement();
    // Hit-stop: on big hits and kills, animation all but freezes for a few
    // frames (game ticks carry on), which makes impacts feel weighty.
    let adt = dt;
    if (this.reduceMotion) this.hitStop = 0;
    if (this.hitStop > 0) { this.hitStop = Math.max(0, this.hitStop - dt); adt = dt * 0.12; }
    adt *= this.cine.timeScale();   // a boss's death plays out in slow motion
    const wdt = dt * this.cine.timeScale();   // monsters' own time: a hit-stop slows only the sprite struck (juice.js)
    // Your own walking never freezes, though: stalling mid-stride on every kill
    // made moving between fights (auto battle above all) stutter.
    const driver = this.player;
    const fromX = driver.x === driver._lx ? driver.fx : driver.x;
    const fromY = driver.y === driver._ly ? driver.fy : driver.y;
    driver.update(driver.moving || driver.stick ? dt : adt);
    // Only NPCs near the player animate and walk (the rest are frozen until you
    // come close, like their AI), so a fuller world costs no more per frame.
    // A monster's own hit-stop holds its reaction, not its walk: fast attackers
    // stopped it mid-stride again and again, and it walked in jerks (and slower).
    const index = this._npcIndex.sync(), ndt = this.hitStop > 0 ? adt : wdt;
    const nearby = index.frameNpcs(this.player.x, this.player.y, UPDATE_RADIUS, this._npcsAround(index));
    const active = replayBatch ? this._gatherReplayActors(replayBatch, nearby, index, dt, retryAutoPick) : nearby;
    // A monster at full speed is handed this frame's own `dt`, the very number
    // passed in, rather than a freshly worked-out equal one: V8 boxes a newly
    // computed number afresh for every call, and with hundreds of monsters in
    // reach that was 10-20KB of garbage a frame (more GC pauses on phones).
    const now = this.playMs;
    for (const n of active) {
      const sdt = spriteDt(n, ndt, now);
      if (sdt === dt && ndt === dt) n.update(dt, dt);
      else n.update(sdt, ndt);
    }
    this.playMs += dt;
    this._tickPotions(dt);

    if (this._lockSearch || driver.action?.combatLock) this._advanceCombatLock();
    this._keepChasing();
    this._advanceAttackCooldown(dt / COMBAT_BEAT_MS);
    this._advanceSkillClocks(dt);
    if (driver.vehicleRide?.ram && driver.stick) steeringRam(this, fromX, fromY);
    this.tickAcc += dt;
    let guard = 0;
    while (this.tickAcc >= TICK_MS && guard++ < 5) {
      this.tickAcc -= TICK_MS;
      this.doTick(true);
    }
    this._combatBeat(0);
    if (this._autoRetarget) { this._autoRetarget = false; if (this.autoBattle && this.player.alive) this._autoRun(() => this._autoBattleTick()); }
    else if (!guard && retryAutoPick) this._resumeAutoPick(retryAutoPick);
    this._autoRouteBudget = null;
    this._holdAttack();
    this.battleRecord?.sample();

    // The camera follows a little ahead of you (and toward a boss making its entrance).
    const c = this.story.camera(this.cine.update(this, dt), dt);   // a story scene leans toward its speaker
    this.camera.follow(c.x, c.y, 0.22, { width: this.world.width, height: this.world.height }, dt);

    // A landed shot adds a fresh impact here. Age only the original effects
    // so the mark gets the remainder of the frame after contact, once.
    for (let i = 0, count = this.effects.length; i < count; i++) {
      const e = this.effects[i];
      // A close shot can be shorter than a single slow frame. Let the
      // renderer schedule it before pruning. Without a renderer it still
      // expires on the next update, just like the other transient effects.
      if (e.life <= adt && e.life === e.maxLife && !e._launched &&
          (e.skillFlight || e.type === 'shadowVolley' || (e.kind === 'bullet' && (e.fromCaster || e.follows)))) e.life = 1;
      else e.life -= adt;
      if (e.life <= 0 && e.kind === 'bullet' && e.landed) {
        if (e.contactSound && e._launched && !this.skipPresentation && !this.backgroundProgress) {
          this.bus.emit('sfx', e.contactSound, e.target);
        }
        this._roundImpact(e.roundId, e.gun, e.ex, e.ey, e.targetOffsetY, -e.life, e.target);
      }
    }
    keepLive(this.effects, MAX_EFFECTS, this._impacts.release);   // in place, and capped
    if (this.shakeT > 0) this.shakeT = Math.max(0, this.shakeT - dt);
    if (this._shakeHeld && !(this.player.strikeWait > 0)) { const h = this._shakeHeld; this._shakeHeld = null; this.addShake(h.mag, h.ms); }
    // Harvest-judder timers on world objects (trees/rocks being worked).
    this.world.tickShakes(dt);

    for (const p of this.particles) {
      p.x += p.vx * adt; p.y += p.vy * adt; p.vy += p.g * adt; p.life -= adt;
      if (p.drag) { const d = Math.pow(p.drag, adt / 16); p.vx *= d; p.vy *= d; }
      if (p.spin) p.rot += p.spin * adt;
      if (p.sway !== undefined) { p.sway += adt * 0.004; p.vx = Math.sin(p.sway) * 0.025; }   // leaves rock side to side as they fall
    }
    if (this.particles.length) keepLive(this.particles, Infinity, this._impacts.release);
    if (!this.backgroundProgress) {
      footFx(this, this._footSt);   // dust at your feet, leaves from trees you pass
      this.updateHover(true);
    }
  }

  // ---------------- Particles ----------------
  _pushParticle(p) {
    if (this.backgroundProgress || (this.lowFx && Math.random() < 0.6)) {
      this._impacts.release(p);
      return;
    }
    this.particles.push(p);
    if (this.particles.length > (this.lowFx ? 80 : 300)) this._impacts.release(this.particles.shift());
  }

  spawnHitSparks(entity, color, jobClass = this.jobClass, strike = null) {
    // _pushParticle would discard every spark while replaying. Avoid
    // allocating them and queuing a delayed impact in the paused renderer.
    if (this.backgroundProgress || this._instantSkill) return;
    const outgoing = entity !== this.player;
    if (outgoing) hitImpact(this, entity, color, jobClass, strike);
    const c = entity.renderCenter();
    // A class impact already marks the outgoing hit. Keep incoming hit
    // warnings intact and avoid a second spray on every rapid attack.
    const count = outgoing ? (this.lowFx ? 0 : 2) : 7;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, s = 0.04 + Math.random() * 0.08;
      const spark = this._impacts.spark(c.x, c.y - 6, Math.cos(a) * s, Math.sin(a) * s - 0.03, 0.0004,
        outgoing ? 185 : 380, (outgoing ? 1 : 2) + Math.random() * (outgoing ? .65 : 1.5), color, true);
      spark.strike = strike;
      this._pushParticle(spark);
    }
  }

  spawnSparkle(entity, color, n = 8) {
    if (this.backgroundProgress || this._instantSkill) return;
    const c = entity.renderCenter ? entity.renderCenter() : entity;
    for (let i = 0; i < n; i++) {
      this._pushParticle(this._impacts.spark(c.x + (Math.random() - 0.5) * 18, c.y + (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 0.02, -0.03 - Math.random() * 0.03, 0, 700, 2 + Math.random() * 2, color, true));
    }
  }

  _deathBurst(npc) {
    this.spawnHitSparks(npc, '#ffd9b0', null);
    this.bus.emit('sfx', npc.def.boss ? 'bossdie' : 'die', npc);   // heard from where it fell
    if (npc.def.boss) { this.spawnSparkle(npc, '#ffd24a', 20); this.addShake(5, 340); }
  }

  /** A burst of tumbling paper confetti in the brand's marker colours. */
  spawnConfetti(wx, wy, n = 22) {
    if (this.backgroundProgress) return;
    const cols = ['#F5B82E', '#C0392B', '#1F6FA8', '#3DAA5C', '#9B52AD', '#FFFFFF'];
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, s = 0.08 + Math.random() * 0.1;
      // One particle record shape (render/particle.js); the rolls keep their order.
      const p = this._impacts.mote(wx, wy, Math.cos(a) * s, Math.sin(a) * s, 0.00025,
        1100 + Math.random() * 500, 2.2 + Math.random() * 1.6, cols[i % cols.length], false);
      p.maxLife = 1500; p.drag = 0.996; p.shape = 'confetti';
      p.rot = Math.random() * 6.28; p.spin = (Math.random() - 0.5) * 0.03;
      this._pushParticle(p);
    }
  }

  spawnPoof(wx, wy, color) {
    if (this.backgroundProgress) return;
    for (let i = 0; i < 5; i++) {
      const a = Math.random() * Math.PI * 2, s = 0.02 + Math.random() * 0.05;
      this._pushParticle(this._impacts.spark(wx, wy, Math.cos(a) * s, -0.02 - Math.random() * 0.03,
        0.0002, 450, 2 + Math.random() * 2, color, false));
    }
  }

  _spawnEmbers() {
    for (const o of this.world.emberSources()) {
      if (Math.random() < 0.45) {
        const wx = o.x * TILE + TILE / 2 + (Math.random() - 0.5) * 8;
        const wy = o.y * TILE + TILE / 2 - 6;
        this._pushParticle(this._impacts.spark(wx, wy, (Math.random() - 0.5) * 0.01, -0.03 - Math.random() * 0.02,
          -0.00002, 620, 1.4 + Math.random() * 1.4, '#ffae3a', true, 'ember'));
      }
    }
  }

  // Drifting ambient motes, tinted by region (fireflies after dark), to give
  // the world some life.
  _spawnAmbient() {
    if (this.lowFx || Math.random() < 0.5) return;
    const c = this.player.renderCenter();
    const x = c.x + (Math.random() - 0.5) * 360;
    const y = c.y + (Math.random() - 0.5) * 260;
    const zone = this.currentZoneName;
    const night = this.isNight();
    let color = night ? '#ffe37a' : '#fff0b0';
    if (zone === 'Pulau Hantu') color = '#b58aff';
    else if (zone === 'The Wilderness') color = '#ff8a5a';
    else if (zone === 'MacRitchie Reservoir' || zone === 'Sentosa Beach' || zone === 'Changi Coast' || zone === 'Marina Bay') color = '#bfe8ff';
    else if (zone === 'Sungei Buloh Wetlands' || zone === 'Jurong Forest') color = night ? '#d4ff5a' : '#dfff9a';
    else if (zone === 'Tekong Badlands') color = '#ff9a6a';
    else if (zone === 'Bukit Timah') color = night ? '#d4ff5a' : '#dfff9a'; // kunang-kunang after dark
    const mote = this._impacts.mote(x, y, (Math.random() - 0.5) * 0.006, -0.004 - Math.random() * 0.006, 0,
      4200 + Math.random() * 2600, 1 + Math.random() * 1.3, color, true);
    mote.maxLife = 7000;
    this._pushParticle(mote);
    if (zone === 'The Wilderness') {
      // Ash and grit gusting sideways across the Wilderness.
      for (let i = 0; i < 2; i++) this._pushParticle(this._impacts.mote(
        c.x - 200 + Math.random() * 60, c.y + (Math.random() - 0.5) * 260, 0.05 + Math.random() * 0.04, (Math.random() - 0.5) * 0.008, 0,
        5200, 0.8 + Math.random() * 1.2, Math.random() < 0.5 ? '#8a7a6a' : '#b5a48f', false, 'dust_l'));
    } else {
      // A leaf now and then, tumbling down from a nearby tree. (Only the objects
      // in a box around you, from the world's spatial index and in list order,
      // are tested: not the thousands in the whole world, every tick.)
      const box = this.world.objectsIn(Math.floor((c.x - 200) / TILE), Math.floor((c.y - 150) / TILE), Math.ceil((c.x + 200) / TILE), Math.ceil((c.y + 150) / TILE));
      const trees = box.filter((o) => o.def.type === 'tree' && Math.abs(o.x * TILE - c.x) < 200 && Math.abs(o.y * TILE - c.y) < 150);
      if (trees.length && Math.random() < 0.6) {
        const t = trees[Math.floor(Math.random() * trees.length)];
        const autumn = Math.random() < 0.3;
        const leaf = this._impacts.mote(
          t.x * TILE + TILE / 2 + (Math.random() - 0.5) * 18, t.y * TILE - 6, (Math.random() - 0.5) * 0.02, 0.012 + Math.random() * 0.01, 0,
          2600, 1.6 + Math.random() * 0.8, autumn ? '#e0a63a' : '#5fb05a', false, leafArt(t, autumn));
        leaf.shape = 'leaf'; leaf.rot = Math.random() * 6.28; leaf.spin = (Math.random() - 0.5) * 0.006; leaf.sway = Math.random() * 6.28;
        this._pushParticle(leaf);
      }
    }
  }

  // ---------------- Game tick (600ms) ----------------
  doTick(frameAdvanced = false) {
    if (!frameAdvanced) this._advanceSkillClocks(TICK_MS);
    this.tickCount++;
    if (this.world.country) refreshRuins(this);
    if (this.townRaid) tickTownRaid(this);
    else if (this.world.country) tickResidentGreetings(this);
    if (this.trainingPlan?.active || this.trainingRetreat || (this.trainingSafety && this.autoBattle)) {
      this._autoRun(() => trainingTick(this));
    }
    tickWarmth(this);   // standing near a fire warms you (bonfire.js)
    this._tickBossEffects();
    this._tickKnowledgeStrike();
    // Rhythm fades if the Dancer stops lashing for a few ticks.
    if (this.danceRhythm > 0 && this.tickCount - this._danceHitTick > 4) { this.danceRhythm = 0; this.bus.emit('rhythm'); }
    tickProfession(this);
    if (this.player.alive) classPlaystyle(this)?.tick?.(this);
    Monk.tickChi(this);   // ...and so does a Monk's Chi
    ClassEl.tick(this);   // ...and a Priest's Grace ward, untended
    if (!this.player.alive) {
      if (--this.player.respawnTimer <= 0) this.respawnPlayer();
    } else {
      if (this.playerStun > 0) this.playerStun--;
      else { this.resolvePlayerAction(); this._autoRun(() => { this._autoMrtUpgrade(); this._autoBattleTick(); this._autoLifeTick(); this._autoQuestTick(); }); }
    }
    this.collectLoot();
    this._resolveHazards();
    Play.tickPlay(this);
    tickBossMechanics(this);   // each boss's interactive mechanic (bossmech.js)
    this.player.stepMul = this.playerStepMul() * (this._onRoad() ? ROAD_PACE : 1);   // Agility quickens your steps, and so do roads
    if (!this.world.country) {
      this._tickWorldBoss();
      this.waves.tick();
      this.worldEvents.tick();
      this.festivals.tick();
      this._tickTownGuards();
      this._tickGreetings();
      Life.tickLife(this);   // routines, chats, remarks, reputation (npclife.js)
    }
    this.cine.tick(this);   // fight push-in, and a boss's entrance the first time it engages
    if (this.killStreak && this.tickCount - this._lastKillTick > STREAK_WINDOW_TICKS) {
      this.msg(`Your kill streak of ${this.killStreak} ends.`, 'system');
      this.killStreak = 0; this.bus.emit('xpbonus');
    }
    this._checkNightfall();
    this._checkGoldenHours();
    const timeNpcs = this.performanceStats?.monster && !this.backgroundProgress && !globalThis.document?.hidden;
    const npcStart = timeNpcs ? performance.now() : 0;
    this._tickWorldNpcs();
    if (timeNpcs) this.performanceStats.monster(performance.now() - npcStart);
    if (this._retreatingFromAutoBattle && !this._driving && !this.player.isMoving && !this._inCombat()) {
      this._retreatingFromAutoBattle = false;
    }
    Mercs.flushAllies(this);
    // Remove spent summons together after every NPC has had its turn.
    if (this.hasTemps) this._npcIndex.sync().removeDeadTemporaries();
    if (this._worldBoss && !this._worldBoss.alive) { this._npcIndex.sync().remove(new Set([this._worldBoss])); this._worldBoss = null; }
    if (this.player.alive) this.updateRegion();
    this.world.tick();
    this._tickFarms();
    this.parenting.tick();
    if (!this.backgroundProgress) {
      this._spawnEmbers();
      if (this.player.alive) this._spawnAmbient();
    }

    if (this.player.alive && ++this.regenCounter >= 100) {
      this.regenCounter = 0;
      if (this.player.hp < this.maxHp()) { this.player.hp++; this.bus.emit('hp'); }
    }
    this.updateRunEnergy();
    if (this.specEnergy < 100) { this.specEnergy = Math.min(100, this.specEnergy + 1); this.bus.emit('spec'); }
    this._tickCombatResources();
    // (Indexed, not for...of: doTick is often run unoptimised, and then each
    // step of an array iterator allocates.)
    const near = this.nearbyNpcs();
    for (let i = 0; i < near.length; i++) { const n = near[i]; if (n.alive && n.eliteLowestHp !== undefined) this._payEliteProgress(n); }
    Bless.tickBlessings(this);   // a Faith Burst's ward and zeal run down
    // A full bar of Faith fires the Faith Burst by itself in any fight, with or
    // without auto battle (blessings.js shouldAutoBurst). autoCfg.burst = false turns it off.
    if (!this.arenaDuel && this.autoCfg?.burst !== false && Bless.shouldAutoBurst(this)) this.prayerBurst();
    this._autoUpgradeTick();

    if (this.tickCount % 100 === 1) this.ensureBounties();   // roll over at local midnight
    // Temporary enemies can disappear before their skip window ends. Keep
    // only active windows, even if Auto Battle has since been switched off.
    if (this.tickCount % 100 === 25) {
      for (const timers of [this._autoSkip, this._autoFled]) {
        for (const [id, until] of timers) if (until <= this.tickCount) timers.delete(id);
      }
    }
    // Big moments (a class picked, a quest done, anything with a banner) save on
    // the next tick rather than waiting up to 30s for the autosave.
    if (!this.world.country) {
      syncFieldSites(this);
      syncWeatherChanges(this);
    }
    // Not before a brand-new player has picked a class: a classless save would
    // reload as an old character and skip the starting kit.
    // In a big fight the Collection log and loot banners ask nearly every tick,
    // and each save writes the whole character (tens of KB with a full bag), so
    // they come at most every SAVE_SOON_GAP ticks. (Leaving the page saves at once.)
    const soon = this.saveSoon && this.tickCount - this._savedTick >= SAVE_SOON_GAP;
    // Loose drops aren't saved. Let the short pickup animation finish so
    // the next autosave records the ruins and their loot together.
    if ((++this.autosaveCounter >= AUTOSAVE_TICKS || soon) && !this.pendingStyleChoice &&
        !(this.world.country && this.world.groundItems.some(item => item.pillageSource && item.lootAt > this.tickCount))) {
      const first = this._savedTick === -Infinity;
      this.autosaveCounter = 0; this.saveSoon = false; this._savedTick = this.tickCount;
      autosave(this, first);
    }
    // Catch wealth / collection milestones that don't fire a dedicated event.
    if (this.tickCount % 10 === 0) this.checkAchievements();
    if (!this.world.country) updateTripArrival(this);
    const bossTrackChange = !this.world.country && bossTrackTick(this);
    if (bossTrackChange) this.bus.emit('bosstrack', bossTrackChange);
    if (this.timedGuard || this.counterOffer || this.armedCounter || this.timedStep) finishResponseTick(this);
    this.bus.emit('tick', this.tickCount);
  }

  updateRunEnergy() { this.runEnergy = 100; }   // run energy was removed: always full

  toggleRun() {}   // kept so old key bindings and callers do nothing harmful

  // ---------------- Blessings and Faith (blessings.js) ----------------
  /** Faith's cap: FAITH_BASE + Prayer level. */
  maxPrayer() { return FAITH_BASE + this.skills.prayer; }
  blessingSlots() { return Bless.blessingSlots(this.skills.prayer); }
  toggleBlessing(id) { return Bless.toggleBlessing(this, id); }
  togglePrayer(id) { return this.toggleBlessing(id); }   // older callers
  gainFaith(frac) { Bless.gainFaith(this, frac); }
  prayerBurst() { return Bless.prayerBurst(this); }
  burstActive() { return this.burstWard > 0 || this.burstZeal > 0; }

  prayerMult() {
    // Blessings of the same type stack, the weaker ones at a share (Bless.blessingBonus).
    // A skill's `bless` buff makes every blessing's bonus count that much more.
    const b = Bless.blessingBonus(this.activePrayers), amp = 1 + this.buffMod('bless');
    const m = { att: 1 + b.att * amp, str: 1 + b.str * amp, def: 1 + b.def * amp, ranged: 1 + b.ranged * amp, magic: 1 + b.magic * amp };
    const zeal = Bless.burstZeal(this);   // a Faith Burst's extra damage, for every style
    if (zeal) { m.str += zeal; m.ranged += zeal; m.magic += zeal; }
    return m;
  }

  /** Extra crit chance (a fraction) from the Attack blessings, for every style. */
  prayerCrit() {
    return Bless.blessingBonus(this.activePrayers).crit * (1 + this.buffMod('bless'));
  }

  protectFactor() {
    if (this.burstWard > 0) return 1;   // a Faith Burst's ward stops every blow
    for (const id of this.activePrayers) { const p = PRAYER_BY_ID[id]; if (p.protect) return Math.min(0.9, p.protect * (1 + this.buffMod('bless'))); }
    return 0;
  }

  // ---------------- Achievements / collection log ----------------
  checkAchievements(silent = false) {
    let unlocked = false;
    for (const a of ACHIEVEMENTS) {
      if (this.achievements.has(a.id)) continue;
      let done = false;
      try { done = a.test(this); } catch { done = false; }
      if (!done) continue;
      this.achievements.add(a.id);
      unlocked = true;
      if (!silent) {
        const reward = rewardFor(a.id);
        if (reward > 0) this.inventory.add('coins', reward);
        this.msg(`Achievement unlocked: ${a.name} — ${a.desc} (+${reward} coins)`, 'level');
        this.banner(`<span class="big">Achievement unlocked!</span>${a.name} &middot; +${reward} coins`);
        this.spawnSparkle(this.player, '#ffd24a', 14);
      }
    }
    if (unlocked) this.bus.emit('achievement');
  }

  // ---------------- Slayer task system ----------------
  assignSlayerTask() {
    if (this.slayer.task) { this.msg(`Finish your current task first: ${this.slayer.task.remaining} ${this.slayer.task.name} left.`, 'system'); return; }
    const pool = eligibleTasks(this.skills.slayer);
    if (!pool.length) { this.msg('No suitable tasks right now.', 'system'); return; }
    const t = pool[randInt(0, pool.length - 1)];
    const amount = randInt(t.min, t.max);
    this.slayer.task = { family: t.family, name: t.name, amount, remaining: amount };
    this.msg(`New Slayer task: slay ${amount} ${t.name}.`, 'level');
    this.banner(`<span class="big">Slayer task</span>Slay ${amount} ${t.name}`);
    this.bus.emit('slayer');
  }

  cancelSlayerTask() {
    if (!this.slayer.task) return;
    this.msg(`You abandon your task to slay ${this.slayer.task.name}.`, 'system');
    this.slayer.task = null;
    this.bus.emit('slayer');
  }

  /** Is this monster one your current Slayer task counts? */
  onSlayerTask(npc) {
    const t = this.slayer?.task;
    return !!(t && npc?.def?.family && npc.def.family === t.family);
  }

  /** Your Slayer bonuses against task monsters right now: { dmg, loot, helm }
   *  in percent (dmg already includes the Slayer helmet's share, helm). */
  slayerBonus() {
    const b = slayerBuffs(this.skills.level('slayer'));
    const helm = this.equipment.get('head') === 'slayer_helmet' ? SLAYER_HELM_DMG : 0;
    return { dmg: b.dmg + helm, loot: b.loot, helm };
  }

  progressSlayer(npc) {
    const task = this.slayer.task;
    if (!task || !npc.def.family || npc.def.family !== task.family) return;
    task.remaining = Math.max(0, task.remaining - 1);
    this.skills.addXp('slayer', Math.max(5, npc.def.level));
    if (task.remaining <= 0) {
      this.slayer.completed++;
      const bonus = this.slayer.completed % 10 === 0 ? 50 : this.slayer.completed % 5 === 0 ? 25 : 10;
      this.slayer.points += bonus;
      this.slayer.task = null;
      this.msg(`Slayer task complete! +${bonus} Slayer points (${this.slayer.points} total).`, 'level');
      this.banner('<span class="big">Task complete!</span>Visit the Slayer Master for another.');
      this.spawnSparkle(this.player, '#d0d0d0', 14);
    }
    this.bus.emit('slayer');
  }

  buySlayerReward(id, bundles = 1) {
    const r = SLAYER_REWARDS.find((x) => x.id === id);
    if (!r || !Number.isSafeInteger(bundles) || bundles < 1) return false;
    const cost = r.cost * bundles, qty = r.qty * bundles;
    if (!Number.isSafeInteger(cost) || !Number.isSafeInteger(this.inventory.count(id) + qty)) return false;
    if (this.slayer.points < cost) { this.msg('Not enough Slayer points.', 'system'); return false; }
    if (this.inventory.canAdd(id, qty) < qty) { this.msg('You need more inventory space.', 'system'); return false; }
    this.slayer.points -= cost;
    this.inventory.add(id, qty);
    this.collection.record('slayer', id, qty);
    this.msg(`You redeem ${qty > 1 ? qty + ' x ' : ''}${getItem(id).name} for ${cost} Slayer points.`, 'system');
    this.bus.emit('sfx', 'interact:buy');
    this.bus.emit('slayer');
    return true;
  }

  // ---------------- Player action resolution ----------------
  resolvePlayerAction() {
    const p = this.player;
    const a = p.action;
    if (!a) return;
    const field = this._autoLife;
    if (field?.fieldFind && this._finishFieldGather()) return;
    if (field?.harvest && a.type === 'fish') {
      // A temporary school gives no finds. Wait without spending bait.
      if (this.fishSchools.at(a.obj)) return;
      if (!fishingPool(this, a.obj.def).some(c => c.id === field.harvest)) {
        this._finishFieldGather('Choose suitable tackle for ' + getItem(field.harvest).name + '.');
        return;
      }
    }
    if (LOCAL_GATHER_ACTIONS.has(a.type)) {
      if (!field?.fieldFind) this._rememberGather(null);
      if (this._autoLife?.kind !== a.type) this._autoLife = null;
      this.autoGatherBest = null;
    }

    switch (a.type) {
      case 'attack': return this._tickAttack(a);
      case 'siege': return siegeAction(this, a);
      case 'firemake': {
        if (!resolveFiremake(this, a)) p.clearAction();
        return;
      }
      // Continuous gathering / processing (need adjacency).
      case 'woodcut': return this._tickContinuous(a, a.obj, () => resolveWoodcut(this, a));
      case 'mine': return this._tickContinuous(a, a.obj, () => resolveMine(this, a));
      case 'raincap': return this._tickArrival(a, a.obj, true, () => gatherRaincaps(this), 'gather:forage');
      case 'fish': return this._tickContinuous(a, a.obj, () =>
        (a.planRemaining == null || a.planRemaining-- > 0) && resolveFish(this, a));
      case 'forage': case 'garden': case 'reclaim': return this._tickContinuous(a, a.obj, () => resolveForage(this, a));
      // Making is instant too, like smelting: the whole batch (and with "Do all"
      // every recipe after it) at once, each item still its own roll (autoprocess.js).
      case 'cook': case 'cookdish': case 'smith': case 'craft': case 'recipe':
        // A quick-roll perk can call the resolver twice. Training plans only
        // authorise the runs in the order, even when extra materials exist.
        return this._tickContinuous(a, a.obj, () => makeBatch(this, a, (x) => runSkillAction(this, x, () =>
          (x.planRemaining == null || x.planRemaining-- > 0) && MAKE_RESOLVE[x.type](this, x))));
      // Smelting is instant: the whole batch at once, and with "Smelt all" every
      // kind of bar your ores allow, one after another in the same moment.
      case 'smelt': return this._tickContinuous(a, a.obj, () => batched(this, () => {   // the bag and XP told once (autoprocess.js)
        let made = false;
        const smelt = () => {
          smeltBatch(this, a, false);
          made ||= a.tally?.made > 0;
        };
        smelt();
        while (a.all) {
          (a.done ||= new Set()).add(jobKey(a));
          const nxt = nextJob(this, a.all, a.done);
          if (!nxt || nxt.type !== 'smelt') break;
          Object.assign(a, { rawId: undefined, recipe: undefined, skill: undefined }, nxt);
          smelt();
        }
        if (made) this.bus.emit('sfx', 'make:smelting');
        return false;
      }));
      case 'hunt': return this._tickContinuous(a, a.obj, () =>
        (a.planRemaining == null || a.planRemaining-- > 0) && resolveHunt(this, a));
      case 'dive': return this._tickContinuous(a, a.obj, () => resolveDive(this, a));   // with a pause for air (diving.js)
      case 'excavate': return this._tickContinuous(a, a.obj, () => resolveExcavate(this, a));   // (archaeology.js)
      case 'restoremenu': return this._tickArrival(a, a.obj, true, () => this.ui?.openRecipeMenu('archaeology', a.obj), 'interact:workbench');
      case 'tinkermenu': return this._tickArrival(a, a.obj, true, () => this.ui?.openRecipeMenu('tinkering', a.obj), 'interact:workbench');
      case 'enchantmenu': return this._tickArrival(a, a.obj, true, () => this.ui?.openRecipeMenu('enchanting', a.obj), 'interact:workbench');
      case 'fletchmenu': return this._tickArrival(a, a.obj, true, () => this.ui?.openRecipeMenu('fletching', a.obj), 'interact:workbench');
      case 'herbmenu': return this._tickArrival(a, a.obj, true, () => this.ui?.openRecipeMenu('herblore', a.obj), 'interact:workbench');
      case 'conmenu': return this._tickArrival(a, a.obj, true, () => this.ui?.openRecipeMenu('construction', a.obj), 'interact:workbench');
      // Hawkering: walk up to your stall (open it, once rented), and run it while you stand there.
      case 'hawkmenu': return this._tickArrival(a, a.obj, true, () => { if (this.hawker.rented) this.hawker.open(); this.bus.emit('hawkeropen'); });
      case 'hawk':
        this.hawker.tickAction(a);
        if (a.autoLifeSkill === 'hawkering' && p.action === a && !this.hawker.menu().length) {
          p.stopNow(); p.clearAction();
          this.msg('Your stall has sold out. Cook more dishes to serve again.', 'system');
        }
        return;
      // Orchid Breeding: an orchid house's board opens its window; the work at a pot runs there (orchids.js).
      case 'orchidmenu': return this._tickArrival(a, a.obj, true, () => this.bus.emit('orchidopen', a.obj.house));
      case 'orchid': return this.orchids.tickAction(a);
      case 'hive': return this.bees.tickAction(a);   // a few ticks' work at a hive (beekeeping.js)
      // Wau Kite-making: a field's windsock opens its window and flies your best kite; the flight runs there (wau.js).
      case 'waumenu': return this._tickArrival(a, a.obj, true, () => { this.bus.emit('wauopen', a.obj); if (this.autoGather || !this.wau.whyNot(a.obj)) this.wau.fly(a.obj); });
      case 'wau': return this.wau.tickAction(a);
      case 'waumake': return this._tickArrival(a, a.obj, true, () => this.ui?.openRecipeMenu('wau', a.obj), 'interact:workbench');
      // Songbird Keeping: the bird corner's board opens its window; a session (or a contest round) runs there (songbirds.js).
      case 'birdmenu': return this._tickArrival(a, a.obj, true, () => this.bus.emit('songbirdopen'));
      case 'songbird': return this.songbirds.tickAction(a);
      case 'farm': return this._tickArrival(a, a.obj, true, () => { this.tendPatch(a.obj, a.seed); if (this.autoGather && !this.autoQuest && !this._autoLife?.fieldTend) this._autoLife = { kind: 'farm' }; });
      case 'pen': return this.keeping.tickAction(a);   // a few ticks' work at an animal pen (kampongkeeping.js)
      // One-shot arrival actions (open a UI / talk).
      case 'cookmenu': return this._tickArrival(a, a.obj, true, () => this.ui?.openCookMenu(a.obj), 'interact:workbench');
      case 'smeltmenu': return this._tickArrival(a, a.obj, true, () => this.ui?.openSmeltMenu(a.obj), 'interact:workbench');
      case 'smithmenu': return this._tickArrival(a, a.obj, true, () => this.ui?.openSmithMenu(a.obj), 'interact:workbench');
      case 'craftmenu': return this._tickArrival(a, a.obj, true, () => this.ui?.openCraftMenu(a.obj), 'interact:workbench');
      case 'resume-recipe': return this._tickArrival(a, a.target, true, a.resume, 'interact:workbench');
      case 'pray': return this._tickArrival(a, a.obj, true, () => {
        if (a.obj.def.homeAltar) this._prayAt(a.obj);
        else if (this.prayAtMonument()) this.ui?.openMonument?.();
      }, 'interact:altar');
      case 'rest': return this._tickArrival(a, a.obj, true, () => {
        this.player.hp = this.maxHp();
        this.runEnergy = 100;
        this.bus.emit('hp'); this.bus.emit('run');
        this.spawnSparkle(this.player, '#f5a623', 16);
        this.bus.emit('skillpose', { id: 'rest', target: a.obj });
        this.msg('You rest at the A-Worthy Mascot Statue. Health restored.', 'system');
        this.markPillar('obelisk');
      }, 'interact:rest');
      case 'thieve': return this._tickArrival(a, a.target, true, () => {
        if (this.pickpocket(a.npc) && this.autoGather) this._autoLife = { kind: 'thieve', npc: a.npc };
      });
      case 'agility': return this._tickContinuous(a, a.obj, () => this.resolveAgility(a.obj));
      case 'stall': return this._tickContinuous(a, a.obj, () => this.stealFromStall(a.obj, a));
      case 'transport': return this._tickArrival(a, a.target, true, () => this.ui?.openTransport(a.obj));
      case 'ferry': return this._tickArrival(a, a.target, true, () => {
        if (this.boardFerry(a.obj)) a.onLand?.();
      });
      case 'travelboard': return this._tickArrival(a, a.target, false, a.resume);
      // The Endless Gate asks first (its panel shows your best wave); its exit portal just takes you out.
      case 'gate': return this._tickArrival(a, a.target, true, () => {
        if (a.obj.objId === 'wave_exit') return this.waves.leave();
        if (!this.ui) return this.waves.enter();
        this.ui.openWaveGate?.(a.obj);
        this.bus.emit('sfx', 'interact:door');
      });
      case 'openbank': return this._tickArrival(a, a.target, true, () => this.ui?.openBank(), 'interact:bank');
      case 'islandmenu': return this._tickArrival(a, a.target, true, () => this.ui?.openSkillGuide?.(a.obj.def.skill));
      case 'islandpractice':
        if (!this._isReached(a.obj, true)) {
          if (!p.isMoving) p.clearAction();
          return;
        }
        p.stop();
        return tickIslandAuto(this, a);
      case 'islandworkshop': return this._tickArrival(a, a.obj, true, () => this.ui?.openRecipeMenu(a.obj.def.skill, a.obj), 'interact:workbench');
      case 'homemenu': return this._tickArrival(a, a.target, true, () => this.bus.emit('homeopen', a.obj.def.room ? `${a.obj.def.homeTab}:${a.obj.def.room}` : a.obj.def.homeTab), 'interact:home');   // homeui.js (a piece of furniture opens its room)
      case 'openshop': return this._tickArrival(a, a.target, true, () => this.ui?.openShop(a.shop, a.vendorId), 'interact:shop');
      case 'talk': return this._tickArrival(a, a.target, true, () => this.ui?.openDialogue(a.npc, null, a.questId), 'interact:talk');
      case 'storyobj': return this._tickArrival(a, a.target, true, () => this.story.useObject(a.obj));
      case 'questtalk': return this._tickArrival(a, a.target, true, () => {
        // A route can outlive a moving NPC, its objective or Auto Quest itself.
        if (this.autoQuest && a.quest === this.autoQuestPick() && a.npc.alive && this._isReached(a.npc, true))
          this._autoQuestTalk(a.quest, a.npc);
      });
      default: p.clearAction();
    }
  }

  _isReached(target, adjacent) {
    const p = this.player;
    if (p.isMoving) return false;
    return adjacent
      ? chebyshev(p.x, p.y, target.x, target.y) <= 1
      : p.x === target.x && p.y === target.y;
  }

  /** Continuous skill action against an object: approach, then run resolver each tick. */
  _tickContinuous(a, obj, resolver) {
    if (!this._isReached({ x: obj.x, y: obj.y }, true)) {
      if (!this.player.isMoving) this.player.clearAction(); // couldn't reach
      return;
    }
    this.player.stop();
    const gather = GATHER_ACTIONS.has(a.type) && !a.releaseCatch;
    // Fish only after a full cast at this bank. Waiting costs no bait and
    // runs no rewards, unlock rolls, contract hooks or inventory scans.
    // The school doubles the current tick's contribution, so a visit never
    // restarts a partly completed cast or leaks speed to a different bank.
    let casts = 1;
    if (a.type === 'fish' && this.hasTool(obj.def.tool || 'rod') && fishingPool(this, obj.def).length) {
      const { rate } = fishingPace(this, obj.def, this.fishingTackle, !!this.fishSchools.at(obj));
      const progress = (a.castProgress || 0) + rate;
      casts = Math.floor(progress + 1e-9);
      a.castProgress = Math.max(0, progress - casts);
      if (!casts) return;
    }
    // A single gathering tick can deliver several swings, a whole seam and
    // bonus finds. Let inventory listeners read the finished bag just once.
    // Every gain is still recorded immediately for unlocks, XP and the log.
    const held = gather && this.inventory.hold();
    // Each cast can have its own unlock rolls. Keep the enclosing tick's
    // original totals as well, but only for the items the casts touch.
    const before = gather ? this.inventory.trackCounts() : null;
    try {
      return this._workContinuous(a, obj, resolver, before, casts);
    } finally {
      if (before) this.inventory.endTracking();
      if (held) this.inventory.release();
    }
  }

  _workContinuous(a, obj, resolver, before, casts = 1) {
    const gather = !!before;
    const find = gather && this._autoLife?.fieldFind;
    if (find) {
      // One tick can include multiple swings, bonus casts or unlock rolls.
      // Stop between actual harvests, then finish the usual XP and log work.
      const harvest = resolver;
      resolver = () => !this.inventory.has(find, FIELDWORK_COST) && harvest();
    }
    const picking = a.type === 'forage' || a.type === 'garden' || a.type === 'reclaim';
    const making = MAKE_FAST.has(a.type);
    const skill = GATHER_SKILL[a.type];
    const canSpeedUp = making || (skill && a.type !== 'fish' && !a.releaseCatch && !obj.depleted && !(a.type === 'dive' && a.surface > 0));
    // With the skill's unlocks (skillunlocks.js); an instant make batch applies them per item itself.
    let going = making || a.releaseCatch ? resolver() : runSkillAction(this, a, resolver);
    // A Dexterity class with a top-tier rod can finish multiple casts on
    // one school tick. Each completed cast pays its own bait and XP.
    if (a.type === 'fish' && !a.releaseCatch) {
      for (let i = 1; going && i < casts; i++) going = runSkillAction(this, a, resolver);
    }
    // A bed can run out in eight picks, before a 10% bonus earns a full pick.
    // Carry fractions between nodes of the same skill. Whole rolls expire if
    // the node runs dry, so they can't be banked for a rarer resource.
    if (canSpeedUp && (going || obj.depleted)) {
      const classRate = classGatheringRate(this.jobClass, skill || actionSkill(a));
      const baseRate = making ? MAKE_SPEED : picking ? GATHER_RATE_MULT : GATHER_SPEED + toolSpeed(this, a, GATHER_SPEED);
      const credit = (making ? a._quick : this.gathering.rollCredit[skill]) || 0;
      const extra = credit + (baseRate * classRate - 1);
      let rolls = Math.floor(extra + 1e-9);
      const remainder = Math.max(0, extra - rolls);
      if (making) a._quick = remainder;
      else this.gathering.rollCredit[skill] = remainder;
      // Each resolver checks capacity, including room in existing stacks.
      while (going && rolls > 0 && !obj.depleted) {
        rolls--;
        going = runSkillAction(this, a, resolver);
      }
    }
    const productive = gather && this.gathering.onGather(a, obj, before);   // streaks, lucky finds, contracts (gathering.js)
    if (productive && this.world.country) noteOverseasGather(this, obj);
    if (gather) {
      // Each resolver logs its own haul. The level bonus comes afterwards.
      const extraItem = levelHaul(this, a, obj, before);
      if (extraItem) {
        const name = getItem(extraItem).name.replace(/^Raw /, '').toLowerCase();
        this.msg(`Level bonus · +1 ${name}`, 'game', { kind: 'gather', name, quantity: 1 });
      }
      const after = this.inventory.counts(before);
      if (this.trainingPlan?.active) trainingYield(this, a, before, after);
      if (a.type === 'fish') {
        for (const { id } of obj.def.catches || []) recordFishHaul(this, id, (after.get(id) || 0) - (before.get(id) || 0));
      }
      let gathered = false;
      for (const [id, n] of after) {
        const got = n - (before.get(id) || 0);
        if (got > 0) {
          gathered = true;
          this.collection.onGather(a.type, id, got);   // rare finds for the Collection log
        }
      }
      if (!this.world.country) this.worldEvents.onGather(obj, before, after);
      if (gathered && !going && obj.depleted && a.type !== 'fish') this.bus.emit('skillpose', { action: a, target: obj });
    }
    // Remember what we're gathering, so auto gather can pick it up again after
    // a fight, or once the mined-out rocks and felled trees grow back.
    if (find && this._finishFieldGather()) return;
    if (gather && obj?.objId && !find) {
      if (!specialNode(obj)) this._rememberGather(obj.objId);
    }
    if (gather && this.autoGather && !this.autoQuest && obj?.objId) {
      this._gatherStartPending = false;
      // A node you chose yourself (Interact, a Go), not one the Life skills
      // shortcut or auto gather took you to (a.best), ends "the best you can":
      // plain auto gather carries on from it. One of the kind the mode is on
      // (your tree again, after a fight) carries on in the mode.
      if (this.autoGatherBest && !a.best) {
        if (obj.objId === this._autoLife?.objId && !specialNode(obj)) a.best = true;
        else this.autoGatherBest = null;
      }
      if (obj.objId !== this._autoLife?.objId) this._gatherWaitSaid = null;
      if (!find) this._autoLife = { kind: 'gather', objId: obj.objId };
      if (a.gatherArea) this._autoLife.area = a.gatherArea;
      // A selected node starts or rejoins its skill's round, including a
      // manual Go or Interact. An unselected node remains a manual override.
      if (!find && !this.autoGatherBest && !this.autoQuest && skill && this.gatherPicks.has(obj.objId) && !specialNode(obj)) {
        this._autoLife.picks = skill;
        // The job is rebuilt every harvest. Automatic actions carry the
        // original centre, while a manual interaction starts a fresh area.
        a.gatherArea ??= this._newGatherArea(skill);
        if (a.gatherArea) this._autoLife.area = a.gatherArea;
        const endless = obj.def.endless || a.type === 'fish' || a.type === 'dive' || a.type === 'excavate'
          || ((a.type === 'hunt' || a.type === 'woodcut') && !obj.def.depleteChance);
        if (endless && productive && going && this.player.action === a && !this.autoBattle && !this.waves.active) {
          if (a.type === 'dive') {
            // A single breath can span many catches, including bonus rolls
            // on the last tick. Change reefs only as the diver comes up.
            if (a.breath === 0 && a.surface > 0) this._rotateGatherSpot(a, skill);
          } else {
            a.pickTicks = (a.pickTicks || 0) + 1;
            if (a.pickTicks >= GATHER_TURN_TICKS && !(a.type === 'fish' && this.fishSchools.at(obj))) {
              a.pickTicks = 0;
              this._rotateGatherSpot(a, skill);
            }
          }
        }
      }
    }
    // "Do all": when one recipe runs out, move straight on to the next one.
    if (!going && a.all) {
      a.done ||= new Set();
      a.done.add(jobKey(a));
      const nxt = nextJob(this, a.all, a.done);
      if (nxt) { Object.assign(a, { rawId: undefined, recipe: undefined, skill: undefined }, nxt); return; }
      this.msg('Done: nothing left you can make here.', 'system');
    }
    if (!going) {
      this.player.clearAction();
      if (gather && this.autoGather) this._autoGatherNext(a, obj);
    }
    const due = this._gatherUpgradeDue;
    if (due && this.tickCount >= due.at) { this._gatherUpgradeDue = null; if (this._autoGatherUpgrade(due) === 'wait') this._gatherUpgradeDue = due; }
  }

  _bagCounts() {
    return this.inventory.counts();
  }

  /** An endless spot needs an explicit turn boundary. Stay put if no other
   *  selected kind is ready. Moving between reefs must not refill breath. */
  _rotateGatherSpot(action, skill) {
    const kinds = this._gatherPicksFor(skill);
    if (kinds.length < 2) return;
    const next = nextPickedGatherTrip(this, kinds, action.obj.objId, { differentOnly: true, area: this._autoLife?.area });
    if (next) this._switchGatherSpot(action, next);
  }

  /** Selected rounds and newly unlocked reefs both owe the full pause for air. */
  _switchGatherSpot(action, trip) {
    const { breath, maxBreath, surface } = action;
    return this._gatherAt(trip.goal, trip, action.type === 'dive' ? { breath, maxBreath, surface } : null);
  }

  /** Move to another ready selection when this one runs dry or becomes
   *  unusable. A manual single-kind job keeps its original stopping rules. */
  _autoGatherNext(a, obj) {
    if (this.autoQuest) return false;   // follow the quest's next step, even when this node just ran dry
    const gone = obj.depleted || this.world.objectAt(obj.x, obj.y) !== obj;
    if (!gone && !this._autoLife?.picks) return false;
    if (this.inventory.freeSlots() <= 0) { this.msg('Your bag is full: auto gather stops.', 'system'); return false; }
    // The catch resolver already explained an exhausted bait stack. Leave
    // this job paused instead of changing tackle or travelling on empty.
    if (a.type === 'fish' && this._autoFishingBlocker()) return false;
    const best = this._nextGatherTrip(obj.objId, obj);
    if (!best) {
      // "The best you can" waits on its traps and trees again and again (a hunter
      // heard it 150 times in half an hour): once is enough, until it moves on.
      if (this._gatherWaitSaid !== obj.objId) this.msg(this._autoLife?.picks
        ? 'Auto Gather is waiting for a reachable, ready pick.' : `Auto Gather is waiting for a ready ${obj.def.name.toLowerCase()} nearby.`, 'system');
      this._gatherWaitSaid = obj.objId;
      return false;
    }
    return this._gatherAt(best.goal, best);
  }

  /** Follow the actual winning route. Re-plan the same node after boarding,
   *  a crossing, or regaining MRT clearance without restarting the round. */
  _gatherAt(node, trip = null, air = null, travellingToStart = false) {
    if (this.autoQuest || gatherAccess(this)(node)) return false;
    const job = this._autoLife, area = job?.area;
    if (job?.picks && !this.gatherPicks.has(node.objId)) return false;
    // The first trip can start outside the new work area. Keep the destination
    // fixed through MRT/ferry transfers. Later picks always use the boundary.
    const routeArea = travellingToStart ? null : area;
    trip ??= gatheringTrip(this, node, { area: routeArea, preferFastTravel: true });
    if (!trip) return false;
    const resume = () => this.autoGather && this._autoLife === job && job?.area === area
      && !this.autoBattle && !this.waves.active && this._gatherAt(node, null, air, travellingToStart);
    if (!this._autoRun(() => this._travelAction(trip, () => this.defaultObjectAction(node), resume))) return false;
    if (job) delete job.noRoute;
    const a = this.player.action;
    if (a && this.player.isMoving) a.avoidTile = safeRouteCfg(this, routeArea).isBlocked;
    if (a?.type === 'travelboard' || a?.type === 'ferry') {
      a.autoLifeSkill = job?.picks || this.autoGatherBest || node.def.skill;
      a.gatherDestination = node.objId;
      return true;
    }
    if (a?.obj !== node) return false;
    if (area) a.gatherArea = area;
    if (this.autoGatherBest) a.best = true;
    if (air && a.type === 'dive') Object.assign(a, air);
    return true;
  }

  /** Auto gather in "the best you can" mode (the Life skills shortcuts): a level
   *  that opens a better source moves you up to the best one close by (a fishing
   *  spot never runs out, so this is how fishing moves up), and tells you once of
   *  a better one still, newly open, that only a tap takes you to. Never off a
   *  node you chose yourself (that ends the mode: _tickContinuous) or a world
   *  event's, and not while a school of fish passes your spot ('wait': once it's gone). */
  _autoGatherUpgrade({ skill, from }) {
    const a = this.player.action, cur = a?.obj;
    if (skill !== this.autoGatherBest || !this.autoGather || this.autoBattle || !a?.best || !cur || specialNode(cur)) return;
    if (this.fishSchools.at(cur) || (a.type === 'dive' && a._underwater && a.breath > 0)) return 'wait';
    const fishing = skill === 'fishing';
    if (fishing) {
      if (!fishUnlock(this, from, this.skills.level(skill)) || this._autoFishingBlocker()) return;
    } else {
      const top = topGatherSource(this, skill);
      if (!top || top === topGatherSource(this, skill, from)) return;
    }
    const trip = bestGatherTrip(this, skill), next = trip?.goal, worth = (o) => gatherValue(this, skill, o);
    const up = next && worth(next) > worth(cur) && this._switchGatherSpot(a, trip)
      ? `Auto gather moves up to ${fishing ? next.def.name : 'the ' + next.def.name.toLowerCase()}` : '';
    const pick = bestGatherPick(this, skill), name = SKILL_BY_ID[skill]?.name || skill;
    const where = pick && this.world.zoneAt(pick.obj.x, pick.obj.y)?.name;
    const newlyOpen = pick && (fishing ? pick.src.pool.some((c) => c.level > from) : pick.src.level > from);
    let news = '';
    if (newlyOpen && (fishing ? pick.src.fishingValue : pick.src.level) > worth(up ? next : cur)) {
      const change = fishing ? `Better catches now at ${pick.src.name}` : `${pick.src.name} (${name} ${pick.src.level}) is open now`;
      news = `${change}${where && where !== pick.src.name ? `, in ${where}` : ''}: tap Life skills > ${name} to go.`;
    }
    if (up) this.msg(news ? `${up}. ${news}` : `${up}: the best you can gather now.`, 'system');
    else if (news) this.msg(news, 'system');
  }

  _rememberGather(objId) {
    if (this.lastGatherObjId === objId) return;
    this.lastGatherObjId = objId;
    this.saveSoon = true;
  }

  _gatherPicksFor(skill) {
    // Garden beds and planted plots share a level. Only beds can join a gathering round.
    return [...this.gatherPicks].filter(id => this.world.gatheringTypes.has(id) &&
      OBJECTS[id]?.type !== 'farm' && (!skill || OBJECTS[id]?.skill === skill));
  }

  gatherRange(skill) {
    return this.gatherRanges[skill] ?? DEFAULT_GATHER_RANGE;
  }

  _newGatherArea(skill) {
    const radius = this.gatherRange(skill);
    return radius ? { ...this.playerTile(), radius } : null;
  }

  setGatherRange(skill, radius) {
    if (!SKILL_BY_ID[skill] || (radius !== null && !GATHER_RANGES.includes(radius)) || radius === (this.gatherRanges[skill] ?? null)) return false;
    if (radius === null) delete this.gatherRanges[skill];
    else this.gatherRanges[skill] = radius;
    const job = this._autoLife, a = this.player.action;
    if (job?.picks === skill) {
      job.area = this._newGatherArea(skill);
      this._gatherWaitingNode = null;
      this._gatherWaitSaid = null;
      const selected = GATHER_SKILL[a?.type] === skill && !a.releaseCatch && this.gatherPicks.has(a.obj?.objId);
      const transfer = a?.autoLifeSkill === skill && (a.type === 'travelboard' || a.type === 'ferry');
      // Discard an old route even if its destination is inside the new
      // boundary. Its intermediate waypoints may be outside.
      if (transfer || (selected && this.player.isMoving)) this._cancelGatherApproach(a);
      else if (selected) a.gatherArea = job.area;
      this._autoLifeTick();
    }
    this.saveSoon = true;
    this.bus.emit('autogather');
    return true;
  }

  _cancelGatherApproach(action) {
    this.player.clearAction();
    this.player.stopNow();
    if (this.activeRoute?.action === action) {
      this.activeRoute = null;
      this.bus.emit('route');
    }
  }

  /** Tick or untick a kind of node (its object ids) for auto gather's round. */
  toggleGatherPick(objIds) {
    const on = !objIds.every((id) => this.gatherPicks.has(id));
    for (const id of objIds) { if (on) this.gatherPicks.add(id); else this.gatherPicks.delete(id); }
    if (!on) this._checkGatherPicks(objIds);
    // A new selection made while idle supersedes an older manual pick in
    // this skill. A later manual interaction can still override the round.
    const recent = this.lastGatherObjId;
    if (recent && !this._autoLife && !this.player.action && !this.gatherPicks.has(recent)
        && objIds.some((id) => OBJECTS[id]?.skill === OBJECTS[recent]?.skill)) this._rememberGather(null);
    this.saveSoon = true;
    this.bus.emit('autogather');
    return on;
  }

  /** Untick every kind at once (skill guides and the Auto menu). Returns how many were cleared. */
  clearGatherPicks() {
    const removed = [...this.gatherPicks], n = removed.length;
    this.gatherPicks.clear();
    this._checkGatherPicks(removed);
    this.saveSoon = true;
    this.bus.emit('autogather');
    this.msg('Cleared your auto gather picks: it goes back to whatever you gather.', 'system');
    return n;
  }

  _checkGatherPicks(removed) {
    const job = this._autoLife, scope = job?.picks;
    if (!scope) return;
    const kinds = this._gatherPicksFor(scope);
    const a = this.player.action;
    // A transfer holds a callback for the original destination. Cancel it
    // along with an ordinary approach so it can't restart an unticked job.
    const gathering = GATHER_SKILL[a?.type] === scope && !a.releaseCatch && removed.includes(a.obj?.objId);
    const transfer = a?.autoLifeSkill === scope && (a.type === 'travelboard' || a.type === 'ferry') && removed.includes(a.gatherDestination ?? job.objId);
    if (gathering || transfer) this._cancelGatherApproach(a);
    if (removed.includes(this._gatherWaitingNode?.node?.objId)) this._gatherWaitingNode = null;
    if (!kinds.length) this._autoLife = null;
    else if (removed.includes(job.objId)) {
      // Idle saves and later resumes must also refer to a remaining pick.
      job.objId = kinds.includes(this.player.action?.obj?.objId) ? this.player.action.obj.objId : kinds[0];
    }
    if (removed.includes(this.lastGatherObjId)) this._rememberGather(this._autoLife?.objId || null);
  }

  startGatheringFromGuide(skill, options) {
    return this._gatherPicksFor(skill).length ? this.startGatherPicks(skill, options) : this.startBestGathering(skill);
  }

  /** A deliberate gathering start takes priority over combat and quest automation. */
  _startGatheringJob(objId, options = {}) {
    this._gatherStartPending = false;
    this.ui?.releaseMovementKeys?.();
    const previous = this.player.action;
    const leaveFight = previous?.type === 'attack' && (this.autoBattle || this.autoQuest);
    if (this.autoBattle) this.toggleAutoBattle(false);
    if (this.autoQuest) this.toggleAutoQuest(false, options.best ? `you went to train ${SKILL_BY_ID[options.best]?.name || options.best}.` : 'you started gathering.');
    if (leaveFight && previous === this.player.action) {
      this.player.clearAction();
      this.player.stopNow();
    }
    if (!this.autoGather) this.toggleAutoGather(true);
    this.autoGatherBest = options.best || null;
    this._autoLife = { kind: 'gather', objId };
    if (options.fieldFind) {
      this._autoLife.fieldFind = options.fieldFind;
      if (options.harvest) this._autoLife.harvest = options.harvest;
      if (options.fieldTend) {
        this._autoLife.kind = options.fieldTend.kind;
        this._autoLife.fieldTend = options.fieldTend;
      }
    }
    this._gatherWaitingNode = options.waiting ? { job: this._autoLife, node: options.waiting } : null;
    if (validGatherArea(this.world, options.area)) this._autoLife.area = options.area;
    if (options.picks) {
      this._autoLife.picks = options.picks;
      const area = this._autoLife.area || this._newGatherArea(options.picks);
      if (area) this._autoLife.area = area;
    }
    if (!options.fieldFind) this._rememberGather(objId);
    this._gatherWaitSaid = null;
    this.bus.emit('autogather');
  }

  startBestGathering(skill) {
    if (!this.player.alive) return false;
    const pick = bestGatherPick(this, skill), name = SKILL_BY_ID[skill]?.name || skill;
    const top = bestWorkable(this, skill);
    if (!pick) {
      const reason = skill === 'fishing' && fishingBlocker(this);
      if (reason) { this.msg(reason.message, 'system'); return false; }
      const fare = this.inventory.count('coins') < MRT_FARE && !this.inWilderness() ? `, or carry ${MRT_FARE} coins for the MRT` : '';
      this.msg(top ? `There's no safe way from here to anywhere you can train ${name}: move away from the monsters about you${fare}.`
        : `There's nothing for ${name} I can take you to right now.`, 'system');
      return false;
    }
    if (!this._startGatherTrip(pick.trip, { best: skill })) return false;
    if (skill === 'fishing' && top?.fishingValue > pick.src.fishingValue) this.msg(`Fishing at ${pick.src.name}. No safe route to ${top.name} from here.`, 'system');
    else if (skill !== 'fishing' && top && top.level > pick.src.level) this.msg(`That's the best you can get to safely: ${top.name} (${name} ${top.level}) lies among or past monsters that would set on you.`, 'system');
    return true;
  }

  /** Capture the chosen mode and centre before a ride changes the player tile. */
  _startGatherTrip(trip, options) {
    const modal = this.ui?.modal;
    if (options.travellingToStart) {
      const { x, y } = trip.goal;
      options = { ...options, area: { x, y, radius: this.gatherRange(options.picks) } };
    }
    this._startGatheringJob(trip.goal.objId, options);
    if (!this._gatherAt(trip.goal, trip, null, options.travellingToStart)) return false;
    this.msg(`You head for the ${trip.goal.def.name.toLowerCase()}.`, 'system');
    if (!this._autoTrip && this.ui?.modal === modal) this.ui?.closeModal();
    return true;
  }

  /** Y and the skill guide follow the same rules as the rest of the round. */
  startGatherPicks(skill, { area, startAt, onBlocked } = {}) {
    const picks = new Set(this._gatherPicksFor(skill));
    const block = (message) => {
      this.msg(message, 'system');
      onBlocked?.(message);
      return false;
    };
    if (!this.player.alive) return block('Wait for respawn to start gathering.');
    if (!picks.size || (startAt && !picks.has(startAt))) return block('Select a resource to gather first.');
    if (!skill) {
      const skills = new Set([...picks].map((id) => OBJECTS[id]?.skill));
      if (skills.size !== 1) { this.msg('Choose a skill in Life skills to start its round.', 'system'); return false; }
      skill = [...skills][0];
    }
    // A saved round and a player-set radius are always local. On a fresh
    // default start, allow one trip to a distant grove if there is no local
    // work. "Start here" on a resource explicitly chooses a new centre.
    const allowTrip = !area && (startAt || this.gatherRanges[skill] == null);
    area ??= this._newGatherArea(skill);
    const kinds = startAt ? [startAt] : [...picks];
    if (skill === 'fishing') {
      const reason = fishingBlocker(this, kinds);
      if (reason) return block(reason.message);
    }
    if (area && !validGatherArea(this.world, area)) return false;
    let waiting;
    let trip = nextPickedGatherTrip(this, kinds, null, { area, onWait: (o) => { waiting = o; } });
    let travellingToStart = !!(startAt && area && trip);
    if (!trip && !waiting && area && allowTrip) {
      trip = gatheringPickFor(this, kinds, { checkAccess: true })?.trip;
      travellingToStart = !!trip;
    }
    if (!trip && !waiting) {
      const access = gatherAccess(this), blockers = kinds.map((id) => access(OBJECTS[id]));
      const reason = blockers.every(Boolean) && blockers[0];
      return block(reason?.message || (area && !allowTrip
        ? `No safe spot within ${area.radius} tiles. Use Start here on a selected resource to travel to it.`
        : 'No selected spot is ready and safe to reach. Wait for regrowth or try another location.'));
    }
    this._cancelGatherApproach(this.player.action);
    if (trip) return this._startGatherTrip(trip, { picks: skill, area, travellingToStart })
      || block('The route changed. Try starting Auto Gather again.');
    this._startGatheringJob(waiting.objId, { picks: skill, area, waiting });
    this.msg('Auto Gather is waiting for your picked nodes to restock.', 'system');
    return true;
  }

  /** Follow the manually chosen kind, or cycle the kinds started from a guide. */
  _nextGatherNode(objId, exclude = null) {
    return this._nextGatherTrip(objId, exclude)?.goal || null;
  }

  _nextGatherTrip(objId, exclude = null) {
    // The Life skills shortcuts: always the best the skill offers you close by,
    // waiting for its nodes to grow back rather than dropping to a lesser one.
    this._gatherWaitingNode = null;
    const onWait = (node) => { this._gatherWaitingNode = { job: this._autoLife, node }; };
    if (this.autoGatherBest) return bestGatherTrip(this, this.autoGatherBest, { exclude, onWait });
    if (this._autoLife?.fieldFind) return nextPickedGatherTrip(this, [objId], objId, { exclude, onWait });
    const scope = this._autoLife?.picks;
    if (scope) return nextPickedGatherTrip(this, this._gatherPicksFor(scope), objId, { exclude, onWait, area: this._autoLife.area });
    // A first-time nearby start works just that kind inside its original area.
    if (this._autoLife?.area) return nextPickedGatherTrip(this, [objId], objId, { exclude, onWait, area: this._autoLife.area });
    // A manual job stays with the exact kind the player chose.
    const here = this.playerTile();
    const zone = this.world.zoneAt(here.x, here.y);
    const access = gatherAccess(this), reachable = safeGatherReach(this);
    // Only look across the region if there are no nodes of this kind nearby.
    const near = [], far = [];
    // A spent local node grows back in seconds.
    let waiting = null, waitingDist = Infinity;
    for (const o of this.world.objects) {
      if (o.objId !== objId) continue;
      const d = chebyshev(here.x, here.y, o.x, o.y);
      if (d > 30 && (!zone || this.world.zoneAt(o.x, o.y) !== zone)) continue;
      if (access(o, { ignoreDepleted: true })) continue;
      if (d <= 30 && o.depleted && d < waitingDist && reachable(o)) { waiting = o; waitingDist = d; }
      if (o === exclude || o.depleted) continue;
      (d <= 30 ? near : far).push(o);
    }
    const opts = { preferFastTravel: true };
    const trip = gatheringTravel(this, near, opts);
    if (trip) return trip;
    if (waiting) { onWait(waiting); return null; }
    return gatheringTravel(this, far, opts);
  }

  /** Preserve the original scope while waiting for bait or a compatible lure. */
  _autoFishingBlocker() {
    const job = this._autoLife;
    if (job?.kind !== 'gather' || OBJECTS[job.objId]?.type !== 'fishing') return null;
    if (job.picks) return fishingBlocker(this, this._gatherPicksFor('fishing'));
    return fishingBlocker(this, this.autoGatherBest ? undefined : [job.objId]);
  }

  /** The farm, pen or hive is chosen by its own tending rules. Use a
   *  shortcut within this cluster without changing the plot or supplies. */
  _autoTend(obj, skill, start, area = { ...this.playerTile(), radius: 20 }) {
    const job = this._autoLife;
    if (this._isReached(obj, true)) return start();
    const trip = gatheringTrip(this, obj, { area, preferFastTravel: true });
    if (!trip) return start(); // retain the ordinary local approach
    const resume = () => this.autoGather && this._autoLife === job && !this.autoBattle && !this.autoQuest
      && !this.waves.active && this.world.objectAt(obj.x, obj.y) === obj && this._autoTend(obj, skill, start, area);
    if (!this._autoRun(() => this._travelAction(trip, start, resume))) return false;
    const a = this.player.action;
    if (a && this.player.isMoving) a.avoidTile = safeRouteCfg(this, area).isBlocked;
    if (a?.type === 'travelboard') a.autoLifeSkill = skill;
    return true;
  }

  _finishFieldGather(reason) {
    const find = this._autoLife?.fieldFind;
    if (!find) return false;
    const done = this.inventory.has(find, FIELDWORK_COST);
    if (!done && !reason) return false;
    this.toggleAutoGather(false);
    this.msg(done ? `Fieldwork ready · ${getItem(find).name}. Return to Gear to review the fitting.`
      : 'Fieldwork stopped · ' + reason, 'system');
    return true;
  }

  /** Auto gather for Farming and Thieving: once you're idle, carry on by
   *  yourself. Farming harvests ripe patches and replants empty ones with your
   *  best seed, patch after patch nearby; Thieving keeps picking the same
   *  pocket. It stops when there's nothing left to do or the bag is full. */
  _autoLifeTick() {
    const job = this._autoLife;
    const p = this.player;
    if (job?.fieldFind && this._finishFieldGather()) return;
    if (!job || !this.autoGather || this.autoQuest || p.action || p.isMoving || this.autoBattle || this.waves.active || this.ui?.modal?.kind === 'bank') return;
    if (job.fieldTend) {
      const issue = job.fieldTend.advance(this, job.fieldTend);
      if (issue) this._finishFieldGather(issue);
      return;
    }
    if (job.kind === 'gather') {
      // Resume a manual kind or advance to the next ready pick in this skill.
      if (this.inventory.freeSlots() <= 0 || this._autoFishingBlocker()) return;
      const trip = this._nextGatherTrip(job.objId);
      if (job.fieldFind && !trip && !this._gatherWaitingNode) {
        const blocked = gatherAccess(this)(OBJECTS[job.objId]);
        return this._finishFieldGather(blocked?.message || 'No safe route to this gathering spot.');
      }
      if (job.picks && !trip && !this._gatherWaitingNode) job.noRoute = true;
      else delete job.noRoute;
      if (trip) this._gatherAt(trip.goal, trip);
      return;
    }
    // Kampong Keeping: the nearest pen of the farm you're at that's ready, or hungry when you carry feed (kampongkeeping.js).
    if (job.kind === 'pen') {
      const o = this.keeping.nextPen(20, job.objId);
      if (o) this._autoTend(o, 'kampong_keeping', () => this.keeping.tend(o));
      return;   // nothing ready yet: wait here (the animals keep eating)
    }
    if (job.kind === 'thieve') {
      if (!job.npc?.alive || chebyshev(job.npc.x, job.npc.y, p.x, p.y) > 6 || !this.startPickpocket(job.npc)) this._autoLife = null;
      return;
    }
    // Beekeeping: the nearest hive that's full, or empty when you carry a frame (beekeeping.js).
    if (job.kind === 'hive') {
      const o = this.bees.nextHive(20, job.objId);
      if (o) this._autoTend(o, 'beekeeping', () => this.bees.tend(o));
      return;   // nothing ready yet: wait here (the bees keep filling)
    }
    if (job.kind !== 'farm') return;
    // Farming: the nearest patch that's ripe, or empty when you have a seed you can plant.
    const seed = this._bestPlantableSeed();
    const here = this.playerTile();
    let best = null, bd = Infinity;
    for (const o of this.world.objectsIn(here.x - 20, here.y - 20, here.x + 20, here.y + 20)) {
      if (o.def?.type !== 'farm') continue;
      const ripe = o.crop && !(o.growLeft > 0);
      if (!ripe && (o.crop || !seed)) continue;
      if (ripe && this.inventory.freeSlots() <= 0) continue;
      const d = chebyshev(here.x, here.y, o.x, o.y);
      if (d <= 20 && d < bd) { bd = d; best = o; }
    }
    if (!best) return;   // nothing ready yet: wait here (crops keep growing)
    const tgt = { x: best.x, y: best.y };
    this._autoTend(best, 'farming', () => this.beginAction({ type: 'farm', obj: best, target: tgt, seed: best.crop ? undefined : seed }, tgt, true));
  }

  // A gathering transfer has no usable destination while Battle or Quest
  // controls movement. Keep its job and radius for when gathering resumes.
  _pauseGatherApproach() {
    const a = this.player.action;
    if (!this.autoGather || !a || a.questTrip || a.obj?.worldEvent || a.releaseCatch || a.contest) return;
    if (a.autoLifeSkill || (this._autoLife && GATHER_ACTIONS.has(a.type))) this._cancelGatherApproach(a);
  }

  // Only an explicit, otherwise unconfigured start can choose work. Keep
  // it local, free and non-consumable. Never spend bait or pick a stall.
  _startNearbyGather() {
    const centre = this.playerTile(), radius = Math.min(...GATHER_RANGES.filter(r => r > 0));
    const area = { ...centre, radius }, access = gatherAccess(this);
    const nodes = this.world.objectsIn(centre.x - radius, centre.y - radius, centre.x + radius, centre.y + radius)
      .filter(o => ['tree', 'rock', 'forage', 'reclaim'].includes(o.def.type) && !specialNode(o) && !access(o));
    const trip = gatheringTravel(this, nodes, { area, fare: false });
    return !!trip && this._startGatherTrip(trip, { area });
  }

  resumeSavedGather() {
    if (this.autoGatherPause()?.code !== 'resume-gather') return;
    this._gatherStartPending = false;
    this.ui?.releaseMovementKeys?.();
    if (finishResumeTask(this, true)) this.ui?.lane?.dismissTag?.('resume-task');
    this.bus.emit('autogather');
  }

  toggleAutoGather(on) {
    const resume = on === undefined;
    const pending = resume && this.autoGather && this._gatherStartPending && !this._autoLife
      && !this.player.action && !this.player.isMoving && !this.autoQuest && !this.autoBattle;
    this._gatherStartPending = false;
    const starting = resume && (!this.autoGather || !!pending);
    if (starting) this.ui?.releaseMovementKeys?.();
    // A tap on a resource selects it, but doesn't start work. Honour that
    // selection before a remembered node, even in the middle of a hunt.
    if (starting && this.player.alive && !this.waves.active) {
      const selection = this.selectedWorldTarget();
      const node = selection?.kind === 'obj' && selection.ref;
      const skill = gatherSourceSkill(node);
      if (skill && !specialNode(node) && node !== this.player.action?.obj) {
        const reason = gatherAccess(this)(node);
        if (reason) { this.msg(reason.message, 'system'); return; }
        const picks = this.gatherPicks.has(node.objId) ? skill : null;
        const area = picks ? this._newGatherArea(skill) : null;
        const travellingToStart = !!area && this.gatherRanges[skill] == null && !inGatherArea(area, node.x, node.y);
        const trip = gatheringTrip(this, node, { area: travellingToStart ? null : area, preferFastTravel: true });
        if (!trip) {
          this.msg(area ? `No safe route to that spot within ${area.radius} tiles.` : 'No safe route to that gathering spot.', 'system');
          return;
        }
        if (this._startGatherTrip(trip, { picks, area, travellingToStart })) this.worldSelection = null;
        return;
      }
      if (pending && this.autoGatherPause()?.code === 'resume-gather') return this.resumeSavedGather();
    }
    this.autoGather = resume ? starting : !!on;
    // Cancelling practice or a trip must also cancel its pending arrival.
    const action = this.player.action;
    if (!this.autoGather && action?.gatherArea) delete action.gatherArea;
    const stopNode = resume && !this.autoQuest && !action?.questTrip && GATHER_ACTIONS.has(action?.type)
      && !action.releaseCatch && !action.obj?.worldEvent && !action.contest;
    if (!this.autoGather && (action?.type === 'islandpractice' || action?.autoLifeSkill || stopNode ||
        (this._autoLife?.fieldFind && (GATHER_ACTIONS.has(action?.type) || action?.type === this._autoLife.kind)))) {
      this.player.stopNow(); this.player.clearAction();
      this.activeRoute = null;
      this.bus.emit('route');
    }
    this.autoGatherBest = null;  // (a Life skills shortcut sets it again after switching it on)
    this._autoLife = null;
    if (this.autoGather && resume && this.player.alive) {
      const a = this.player.action, here = this.playerTile();
      const obj = GATHER_ACTIONS.has(a?.type) && !a.releaseCatch ? a.obj : null;
      const switching = this.autoBattle || this.autoQuest;
      const canResume = !this.waves.active && ((!a && !this.player.isMoving) ||
        (switching && !a?.obj?.worldEvent && !a?.manualTravel && !this.routeInfo()?.manualTravel &&
          (!a || a.type === 'attack' || a.questTrip || a.type === 'travelboard' || a.type === 'ferry')));
      const recent = canResume && this.lastGatherObjId
        && this.world.objectsIn(here.x - 30, here.y - 30, here.x + 30, here.y + 30)
          .some((o) => o.objId === this.lastGatherObjId && !specialNode(o));
      const changedWater = recent && OBJECTS[this.lastGatherObjId]?.water && gatherAccess(this)(OBJECTS[this.lastGatherObjId])
        && this._gatherPicksFor('fishing').length;
      const localPicks = this._gatherPicksFor();
      const skills = new Set(localPicks.map((id) => OBJECTS[id]?.skill).filter(Boolean));
      const chosen = changedWater ? 'fishing' : localPicks.includes(this.lastGatherObjId) ? OBJECTS[this.lastGatherObjId]?.skill
        : skills.size === 1 ? [...skills][0] : null;
      if (obj || (recent && !chosen && !skills.size)) {
        const id = obj?.objId || this.lastGatherObjId;
        const picks = this.gatherPicks.has(id) && (!obj || !specialNode(obj)) ? OBJECTS[id]?.skill : null;
        this._startGatheringJob(id, { picks });
        // Turning Auto Gather on mid-approach keeps the exact resource
        // selected. Use a ride if it shortens the remaining approach.
        if (obj && this.player.isMoving && !specialNode(obj)) this._gatherAt(obj);
        this._autoLifeTick();
      } else if (canResume && skills.size) {
        // A fresh character can tick several nodes and press Y without ever
        // having worked one. Only infer the skill when the choice is clear.
        if (chosen && !this.startGatherPicks(chosen)) {
          this.autoGather = false;
          this.saveSoon = true;
          this.bus.emit('autogather');
          return;
        }
        if (!chosen) this.msg('You have picks in several skills. Choose a skill in Life skills to start its round.', 'system');
      } else if (canResume && !switching && !this.lastGatherObjId && !this.resumeTask && this.ui?.modal?.kind !== 'bank') {
        this._startNearbyGather();
      }
      // Never displace a running hunt or quest with an empty gathering job.
      if (switching && canResume && !this._autoLife && !obj) {
        this.autoGather = false;
        this.msg('Choose a gathering spot or a skill to switch to Auto Gather.', 'system');
        this.ui?.openLifeSkills?.();
        this.bus.emit('autogather');
        return;
      }
    }
    this.msg(this.autoGather ? 'Auto Gather on. Pick a resource any time to switch.' : 'Auto Gather off.', 'system');
    this.saveSoon = true;
    this.bus.emit('autogather');
  }

  /** What's preventing Auto Gather from resuming its chosen node or round. */
  autoGatherPause() {
    if (!this.autoGather) return null;
    if (!this.player.alive) return { code: 'respawn', message: 'Waiting for respawn' };
    const job = this._autoLife, a = this.player.action;
    const held = GATHER_ACTIONS.has(a?.type) ? a.obj : null;
    if (!job && !a && !this.autoQuest && !this.autoBattle && !this.waves.active && !this.player.isMoving) {
      if (this.ui?.modal?.kind === 'bank') return { code: 'bank', message: 'Paused while banking' };
      if (this.inventory.freeSlots() <= 0) return { code: 'capacity', message: 'Pack full' };
      if (this.resumeTask?.kind === 'gather' || this.resumeTask?.kind === 'work') {
        return { code: 'resume-gather', message: 'Saved gathering task' };
      }
      return { code: 'choose-node', message: 'Choose a gathering spot' };
    }
    if (!held && job?.kind !== 'gather') return null;
    if (this.ui?.modal?.kind === 'bank') return { code: 'bank', message: 'Paused while banking' };
    if (this.autoBattle) return { code: 'battle', message: 'Paused for Auto Battle' };
    if (this.waves.active) return { code: 'waves', message: 'Paused in the Endless Gate' };
    if (this.autoQuest) return { code: 'quest', message: 'Paused for Auto Quest' };
    if (this.player.isMoving || (a && !held)) return null;
    if (!held && job?.area && !inGatherArea(job.area, this.player.x, this.player.y)) {
      return { code: 'area', message: 'Outside gathering area. Restart Auto Gather here.' };
    }
    const access = gatherAccess(this);
    const waiting = this._gatherWaitingNode?.job === job ? this._gatherWaitingNode?.node : null;
    if (!a && this.inventory.freeSlots() <= 0) return { code: 'capacity', message: 'Pack full' };
    if (!held && waiting?.depleted && !access(waiting, { ignoreDepleted: true })) {
      const reason = access(waiting);
      if (reason?.code === 'depleted') return reason;
    }
    if (!held && OBJECTS[job?.objId]?.water) {
      const reason = this._autoFishingBlocker();
      if (reason) return reason;
    }
    const kinds = job?.picks ? this._gatherPicksFor(job.picks) : [job?.objId];
    const blocked = held ? [access(held)] : kinds.map((id) => OBJECTS[id] && access(OBJECTS[id]));
    if (!blocked.length || blocked.some((reason) => !reason)) {
      if (!held && job?.noRoute) return { code: 'route', message: job.area
        ? 'No reachable picks in this area. Choose Start here in Skills.' : 'No safe route to your picks.' };
      return null;
    }
    const reason = blocked.find((r) => r.code === 'capacity') || blocked[0];
    if (reason.code === 'level') return { ...reason, message: `Need ${SKILL_BY_ID[reason.skill]?.name || reason.skill} ${reason.level}` };
    return reason.code === 'capacity' ? { ...reason, message: 'Pack full' } : reason;
  }

  /** One-line description of what auto gather is doing, for the HUD. */
  autoGatherStatus(pause = this.autoGatherPause()) {
    if (!this.autoGather) return 'Off';
    if (pause) return pause.message;
    const job = this._autoLife;
    if (job?.fieldFind) {
      const waiting = job.fieldTend?.waiting || (job.harvest && this.player.action?.type === 'fish' && this.fishSchools.at(this.player.action.obj));
      return `${waiting ? 'Waiting · ' : ''}${getItem(job.fieldFind).name} · ${this.inventory.count(job.fieldFind)}/${FIELDWORK_COST}`;
    }
    const a = this.player.action, held = a && GATHER_ACTIONS.has(a.type) && a.obj?.def;
    // (Only while it has a node in hand, or a kind to go back to: never a mode that has stopped.)
    if (this.autoGatherBest && held) return `Best ${SKILL_BY_ID[this.autoGatherBest]?.name || this.autoGatherBest}: ${held.name}`;
    if (held) return `${GATHER_VERBS[a.type]} ${held.name.toLowerCase()}`;
    if (a?.type === 'farm' || this._autoLife?.kind === 'farm') return 'Tending plots';
    if (a?.type === 'hive' || this._autoLife?.kind === 'hive') return 'Beekeeping';
    if (a?.type === 'pen' || this._autoLife?.kind === 'pen') return 'Kampong Keeping';
    if (a?.type === 'thieve' || this._autoLife?.kind === 'thieve') return 'Pickpocketing';
    if (a?.type === 'hawk') return 'Auto-serve';   // your hawker stall serves by itself (hawkerstall.js)
    if (a?.type === 'orchid') return a.job === 'wait' ? 'Orchids: waiting for blooms' : 'Orchid house';   // (orchids.js)
    if (a?.type === 'wau') return a.t > 0 ? 'Auto fly' : 'Kites: waiting for wind';   // (wau.js)
    if (a?.type === 'songbird') return 'Auto train';   // (songbirds.js)
    if (a?.type === 'agility') return 'Running an agility course';
    if (a?.type === 'islandpractice') return a.plan.hint;
    if (a?.autoLifeSkill) return `Heading to ${SKILL_BY_ID[a.autoLifeSkill]?.name || a.autoLifeSkill}`;
    if (this._autoLife?.area) return `Waiting within ${this._autoLife.area.radius} tiles`;
    if (this._autoLife?.kind === 'gather') return 'Waiting for a ready node';
    return 'Pick a gathering node';
  }

  lifeActivity() {
    const action = this.player.action;
    const skill = action ? ACTIVITY_SKILLS[action.type] || action.autoLifeSkill ||
      (['recipe', 'islandpractice'].includes(action.type) && action.skill) : this.autoGatherBest;
    const def = SKILL_BY_ID[skill];
    return def ? { skill: def.id, name: def.name, action: action?.type, target: action?.obj?.def?.name || action?.npc?.name } : null;
  }

  /** "Go" from a skill guide or the world map: walk to the nearest of these
   *  objects (anywhere on the island) and start on it (or `start(obj)`, the
   *  life skill shortcuts' "make everything you can here"). */
  goToNearest(objIds, start = null, { safe = false } = {}) {
    if (!this.player.alive) return false;
    const ids = new Set(objIds);
    const goals = this.world.objects.filter((o) => ids.has(o.objId) && !o.depleted);
    if (safe) {
      const trip = gatheringTravel(this, goals);
      if (!trip) { this.msg("I can't find a safe route to one of those.", 'system'); return false; }
      return this.goToObject(trip.goal, start && (() => start(trip.goal)), trip, { safe });
    }
    const local = this._kampongWorkshopTrip(goals);
    if (!local && this.world.layout === 'singapore' && objIds.some((id) => gatheringSource(OBJECTS[id]))) {
      const found = gatheringPickFor(this, objIds);
      if (!found) { this.msg("I can't find a safe route to one of those.", 'system'); return false; }
      return this.goToObject(found.obj, start && (() => start(found.obj)), found.trip);
    }
    const trip = local ?? planTravel(this, goals, { range: 1 });
    if (!trip) { this.msg("I can't find the way to one of those.", 'system'); return false; }
    return this.goToObject(trip.goal, start && (() => start(trip.goal)), trip);
  }

  /** Approach an object and start the chosen action when you arrive. */
  goToObject(obj, start = null, trip = null, { safe: safeRequested = false, fare = true } = {}) {
    if (!this.player.alive) return false;
    const safe = safeRequested || (this.world.layout === 'singapore' && gatheringSource(obj.def) && !specialNode(obj));
    trip ??= (safeRequested || !fare ? null : this._kampongWorkshopTrip([obj])) ?? (safe ? gatheringTrip(this, obj, { fare }) : planTravel(this, [obj], { range: 1, fare }));
    const modal = this.ui?.modal;
    const ok = this._travelAction(trip, start || (() => this.defaultObjectAction(obj)), () => this.goToObject(obj, start, null, { safe: safeRequested, fare }));
    const action = this.player.action;
    if (ok && safe && this.player.isMoving && action?.obj === obj && GATHER_SKILL[action.type]) {
      action.avoidTile = safeRouteCfg(this).isBlocked;
    }
    this.msg(ok ? `You head for the ${obj.def.name.toLowerCase()}.` : safe ? "I can't find a safe route to that spot." : "I can't find the way there.", 'system');
    if (ok && !this._autoTrip && this.ui?.modal === modal) this.ui?.closeModal();
    return ok;
  }

  /** Approach someone and talk to them or perform their default action. */
  goToNpc(npc, trip = null) {
    if (!this.player.alive || !npc?.alive) return false;
    const modal = this.ui?.modal, range = npc.attackable ? this.attackRange() : 1;
    const target = !npc.attackable && npc.isMoving ? { x: npc.tx, y: npc.ty } : npc;
    trip ??= planTravel(this, [target], { range });
    const ok = this._travelAction(trip, () => this.defaultNpcAction(npc), () => this.goToNpc(npc));
    this.msg(ok ? `You head for ${npc.name}.` : "I can't find the way there.", 'system');
    if (ok && !this._autoTrip && this.ui?.modal === modal) this.ui?.closeModal();
    return ok;
  }

  goToHunt({ npcId, family, zone }) {
    if (!this.player.alive) return false;
    const targets = this.npcs.filter((n) => n.attackable && !n.temporary && !n.ally
      && (!npcId || n.npcId === npcId) && (!family || n.def.family === family)
      && (!zone || (n._homeProfile?.zone ?? this.world.zoneAt(n.x, n.y)?.name) === zone));
    const trip = planTravel(this, targets, { range: this.attackRange() });
    if (trip) return this.goToNpc(trip.goal, trip);
    this.msg("I can't find a safe route to that hunt.", 'system');
    return false;
  }

  /** Run the auto battle / gather / quest step. Trips it starts itself (an
   *  MRT hop to a boss or a quest) leave an open window alone: it used to
   *  close Gear Mastery, a refine or a dismantle under the player's finger. */
  _autoRun(fn) {
    const wasAuto = !!this._autoTrip;
    this._autoTrip = true;
    try { return fn(); } finally { this._autoTrip = wasAuto; }
  }

  /** World map: ride the MRT to any station (every station is open from the start).
   *  Not mid-fight: the map is no escape hatch. A station's own gates (openTransport,
   *  then travelTo) still let you ride out while something attacks you, so arriving
   *  somewhere too dangerous is never a trap. */
  mrtFromMap(stationId) {
    if (this.hasNpcAttacker()) { this.msg("You can't ride from the map while something is attacking you: tap in at a station's gates instead.", 'system'); return false; }
    return this.travelTo(stationId);
  }

  /** Whether a trip may hop on the MRT now (the fare, and nothing after you). */
  _mrtCanHop() {
    const here = this.playerTile();
    return hasMrtFareAndClearance(this) && legalMrtDeparture(this.world, here.x, here.y);
  }

  /** Start the next leg only after the whole destination has a route. Once
   *  ashore, recalculate with the current map, fare and safety conditions. */
  _followTravel(trip, finish, resume, { label, boss = null, owner = null } = {}) {
    if (!trip || !this.player.alive) return false;
    const manualTravel = !this._autoTrip;
    const next = manualTravel ? resume : () => (!owner || this[owner]) && this._autoRun(resume);
    const previous = this.activeRoute;
    let started;
    if (trip.boarding) {
      const target = trip.boarding;
      const warmArrival = trip.st && this._nearestFree(trip.st.x, trip.st.y);
      started = this.beginAction({ type: 'travelboard', target, resume: next, manualTravel, warmArrival }, target, false, trip.path);
    } else {
      if (trip.st && (!this._mrtCanHop() || !this.travelTo(trip.st.id, true))) return false;
      const landing = trip.ferry;
      started = landing ? this.beginAction({ type: 'ferry', obj: landing, target: landing, onLand: next, manualTravel }, landing, true, trip.path)
        : finish(trip.path);
    }
    // An adjacent connection can start the next leg inside beginAction.
    if (started && previous === this.activeRoute) {
      const p = this.player, goal = trip.goal;
      const transit = p.action?.type === 'ferry' || p.action?.type === 'travelboard';
      this.activeRoute = {
        x: goal.x, y: goal.y,
        label: label || goal.npc?.name || goal.name || goal.def?.name || this.world.zoneAt(goal.x, goal.y)?.name || 'Map pin',
        leg: routeLeg(trip, this.world), path: p.path, action: p.action, transit, boss, manualTravel, owner,
        // An automated trip planned without the MRT (no fare, or something
        // attacking you) keeps its re-plan for when a ride becomes possible.
        resume: manualTravel ? null : next, mrtReady: manualTravel || !!trip.st || hasMrtFareAndClearance(this),
      };
      this.bus.emit('route');
    }
    return started;
  }

  // Cancel only this mode's current walk or transfer. A manual map route
  // or another mode's new action can already have taken its place.
  _cancelAutoWalk(owner) {
    const route = this.activeRoute;
    if (!route || route.manualTravel || route.owner !== owner) return;
    if (this.routeInfo() === route) {
      this.player.stopNow();
      this.player.clearAction();
    }
    this.activeRoute = null;
    this.bus.emit('route');
  }

  /** Reconsider any remaining automatic walk once a fare or clearance
   *  becomes available, including walks shorter than a district. */
  _autoMrtUpgrade() {
    const p = this.player, a = p.action;
    if (!p.path.length || this._driving || this._dodging || this.playerRoot > 0 || this.playerStun > 0) return;
    if (a?.mrtPending && this.autoBattle && a.npc?.alive && this._mrtCanHop()) {
      a.mrtPending = false;
      if (!this.autoQuest || this._questWants(a.npc)) {
        const trip = this._autoAttackRide(a.npc, p.path);
        if (trip) this._takeAttackRide(trip);
      }
      return;
    }
    const route = this.routeInfo();
    if (!route || route.mrtReady || !route.resume || !hasMrtFareAndClearance(this)) return;
    route.mrtReady = true;
    route.resume();
  }

  _travelAction(trip, start, resume) {
    return this._followTravel(trip, (path) => this._withApproach(trip.goal, path, start), resume);
  }

  _withApproach(goal, path, start) {
    const previous = this._travelApproach;
    this._travelApproach = { goal, path };
    try {
      const r = start();
      return r === true || (r !== false && (!!this.player.action || this.player.isMoving));
    } finally { this._travelApproach = previous; }
  }

  _plannedWalk(target, range) {
    const plan = this._travelApproach;
    if (!plan || plan.goal.x !== target.x || plan.goal.y !== target.y) return;
    const end = plan.path.at(-1) || this.playerTile();
    if (chebyshev(end.x, end.y, target.x, target.y) <= range) return plan.path;
  }

  // Prefer the local workshops and use their safe approach routes from town.
  _kampongWorkshopTrip(objects, preferFastTravel = !!this._autoTrip) {
    const local = objects.filter((o) => o.kampongWorkshop);
    if (!local.length) return null;
    const from = this.playerTile();
    if (this.world.zoneAt(from.x, from.y)?.name !== 'Kampong Glam') return null;
    const cfg = safeRouteCfg(this);
    return this._autoTrip || preferFastTravel ? planTravel(this, local, { range: 1, cfg, from })
      : findTravelRoute(cfg, from, local, { range: 1 });
  }

  _objectTravel(objects, { walkLimit = 0, preferFastTravel = !!this._autoTrip } = {}) {
    const local = this._kampongWorkshopTrip(objects, preferFastTravel);
    if (local) return local;
    if (this.world.layout === 'singapore' && objects.some((o) => gatheringSource(o.def) && !specialNode(o))) {
      return gatheringTravel(this, objects, { walkLimit, preferFastTravel });
    }
    return planTravel(this, objects, { range: 1, walkLimit, preferFastTravel });
  }

  travelToTile(tile, destination = null, confirmedFare) {
    return this.walkToFar(destination ? { ...tile, label: destination.label, boss: destination.boss } : tile,
      confirmedFare, confirmedFare !== undefined);
  }

  /** One-shot action: approach, then fire `onArrive` and clear. */
  _tickArrival(a, target, adjacent, onArrive, cue) {
    if (!this._isReached(target, adjacent)) {
      if (!this.player.isMoving) this.player.clearAction();
      return;
    }
    this.player.stop();
    this.player.clearAction();
    const result = onArrive();
    // Keep a multi-leg Auto trip cancellable across ferry and MRT transfers.
    const next = this.player.action;
    if (a.autoLifeSkill && (next?.type === 'ferry' || next?.type === 'travelboard')) next.autoLifeSkill = a.autoLifeSkill;
    if (cue && result !== false) this.bus.emit('sfx', cue);
  }

  _tickAttack(a, approach) {
    const p = this.player;
    const npc = a.npc;
    if (a.combatLock && a.inReach && !this.autoBattle && !this.attackHeld && !withinReach(p, npc, this.attackRange())) {
      this._loseCombatLock();
      return;
    }
    if (!npc || !npc.alive) { p.stop(); p.clearAction(); return; }
    const range = this.attackRange();
    // Steering or dodging: movement is yours; keep shooting whenever in reach.
    if (this._driving || this._dodging || this._classStepActive() || this.playerStun > 0 || this.playerRoot > 0) return;
    if (chebyshev(p.x, p.y, npc.x, npc.y) > range) {
      // Movement can start between world ticks. Give a ranged fighter the
      // chance to turn and fire before committing the first step of a chase.
      if (a.inReach) {
        a.inReach = false;
        if (this._tryStandingShot(a)) return;
      }
      const avoid = this.autoBattle && this.autoCfg.dodge !== false && this.hazards.length > 0;
      const from = this.playerTile(), end = p.path.at(-1) || from;
      const unsafe = ({ x, y }) => this.hazardAt(x, y);
      const pathUnsafe = avoid && (unsafe(from) || p.path.some(unsafe));
      const sameTile = a.lastNpcTile?.x === npc.x && a.lastNpcTile.y === npc.y;
      // A moving target may still be in reach from the existing destination.
      // Keep the route in that case so small movements don't reverse a step.
      const stillInReach = chebyshev(end.x, end.y, npc.x, npc.y) <= range;
      if (p.isMoving && a.lastNpcTile && !pathUnsafe && (sameTile || stillInReach)) return;
      const cfg = this.pathCfg(), opts = { range, maxNodes: 4000 };
      let path = this._plannedWalk(npc, range) ?? approach ?? findPath(cfg, from, npc, opts);
      a.waitingForHazard = false;
      if (avoid && (unsafe(from) || path.some(unsafe))) {
        // If the only way into reach crosses a pending strike, hold the safe
        // ground and keep the target until the marker clears.
        path = unsafe(from) ? [] : findPath({ ...cfg, grid: null,
          isBlocked: (x, y) => cfg.isBlocked(x, y) || this.hazardAt(x, y),
        }, from, npc, opts);
        a.waitingForHazard = !path.length;
      }
      if (path.length) p.setPath(path, this.canRun());
      else if (a.waitingForHazard || (p.isMoving && chebyshev(from.x, from.y, npc.x, npc.y) <= range)) p.stop();
      else if (!p.isMoving) { this.msg("I can't reach that!"); p.clearAction(); return; }
      a.lastNpcTile = { x: npc.x, y: npc.y };
      return;
    }
    a.inReach = true;
    a.waitingForHazard = false;
    p.stop();
  }

  /** Stop at weapon reach, even during recovery. If a foe stepped away from
   *  the end of the route, retry between ticks without pathfinding every frame. */
  _keepChasing() {
    const p = this.player, a = p.action;
    if (!p.alive || a?.type !== 'attack' || this._driving || this._dodging || this._classStepActive()) return;
    if (!a.npc?.alive || chebyshev(p.x, p.y, a.npc.x, a.npc.y) <= this.attackRange()) {
      a.inReach = true;
      if (p.path.length) p.stop();
      return;
    }
    if (p.moving || (a.waitingForHazard && this.hazards.length) || this.playerStun > 0 || this.playerRoot > 0) return;
    if (this.playMs < (this._chaseRetryAt || 0)) return;
    this._chaseRetryAt = this.playMs + 150;
    this._tickAttack(a);
  }

  // Cooldowns still use weapon-speed units (300ms). Expire them on the
  // current frame, before a world tick can choose a new target or retarget.
  _advanceAttackCooldown(elapsedBeats) {
    const p = this.player;
    if (!p.alive || !(p.attackCooldown > 0)) return;
    p.attackCooldown -= elapsedBeats;
    const a = p.action, npc = a?.npc;
    if (p.attackCooldown < 0 && (this.casting || (this._attackMotion && !this._attackMotion.basic)
      || !a?.opened || !npc?.alive || this.playerStun > 0
      || chebyshev(p.x, p.y, npc.x, npc.y) > this.attackRange())) p.attackCooldown = 0;
  }

  // Use simulation time, including for offscreen actors. The last hand of
  // a paired attack owns its entire clip even after player.swing hits zero.
  _elapseAttackMotion(ms) {
    const motion = this._attackMotion;
    if (!motion) return false;
    motion.ms -= ms;
    if (motion.ms > 1e-6) return false;
    this._attackMotion = null;
    this._autoAfterBasic = motion.basic && this.autoBattle;
    this._basicNext = !motion.basic && this.player.attackCooldown <= 1e-9;
    return true;
  }

  _waitForBasic() {
    if (this._attackMotion?.basic) return true;
    if (!this._basicNext && !(this._attackMotion && this.player.attackCooldown <= 1e-9)) return false;
    const p = this.player, npc = p.action?.npc;
    return p.action?.type === 'attack' && npc?.alive && npc.attackable && !npc.ally
      && chebyshev(p.x, p.y, npc.x, npc.y) <= this.attackRange();
  }

  // Retain a frame's overshoot during a fight so fractional intervals keep
  // their intended rate. Recovery is already included in each interval.
  _combatBeat(elapsedBeats = 1) {
    const p = this.player;
    if (!p.alive) return;
    if (elapsedBeats) {
      this._advanceAttackCooldown(elapsedBeats);
      if (this._elapseAttackMotion(elapsedBeats * COMBAT_BEAT_MS)) this._fireQueuedAbility();
    }
    if (p.action?.resumeLock) this._resumeCombatLock();
    // Finish any swing already in flight. Keep one basic due while the
    // player aims so neither a long hold nor cancellation banks extra hits.
    if (this.aim?.skill || this.casting || (this._attackMotion && !this._attackMotion.basic)) {
      p.attackCooldown = Math.max(0, p.attackCooldown);
      return;
    }
    // A skill readied out of reach fires after the previous swing finishes.
    if (this.armedAbility || this._strikeAb || this.specArmed) {
      if (this._attackMotion || this._fireReadyStrike()) return;
    }
    if (this._autoAfterBasic) {
      this._autoAfterBasic = false;
      const a = p.action, npc = a?.npc;
      if (this.autoBattle && !this._driving && a?.type === 'attack' && npc?.alive && npc.attackable
        && chebyshev(p.x, p.y, npc.x, npc.y) <= this.attackRange()) {
        this._autoSkills(npc);
        if (this.casting || this._attackMotion || p.action !== a || !p.alive || !npc.alive) return;
      }
    }
    if (p.attackCooldown > 1e-9) return;
    try {
      for (let swings = 0; swings < 24 && p.attackCooldown <= 1e-9; swings++) {
        const a = p.action, npc = a?.npc;
        if (this.playerStun > 0 || a?.type !== 'attack' || !npc?.alive || !npc.attackable
          || chebyshev(p.x, p.y, npc.x, npc.y) > this.attackRange()) break;
        const before = p.attackCooldown;
        this.doPlayerAttack(npc, true);
        if (p.action !== a || !npc.alive || p.attackCooldown <= before) break;
      }
    } finally {
      // Time spent away from a valid target never charges up extra swings.
      p.attackCooldown = Math.max(0, p.attackCooldown);
    }
  }

  // ---------------- Combat resolution ----------------
  combatMode() { return this.equipment.combatType(); }
  /** Tiles you can attack from: bows and guns have their own reach (shortbows 5-9, longbows 9-10), spells 8, melee 2-4. */
  attackRange() {
    const m = this.combatMode();
    if (m === 'ranged') { const w = this.equipment.get('weapon'); return ((w && getItem(w).equip?.range) || 12) + Math.floor(this.perkMods('ranged').range || 0); }
    if (m === 'dance') { const w = this.equipment.get('weapon'); return (w && getItem(w).equip?.range) || 3; }
    if (m === 'magic') return 8;
    // Melee: 2 tiles for most weapons, 3 for long ones (halberd, longsword, 2h), 4 for spears.
    const w = this.equipment.get('weapon');
    return (w && getItem(w).equip?.range) || MELEE_REACH;
  }

  doPlayerAttack(npc, basicOnly = false) {
    if (this.casting) return;
    const previous = this._instantSkill;
    const extra = this._extraStrike;
    const scheduled = this._scheduledBasic;
    this._scheduledBasic = basicOnly;
    try {
      return this._resolvePlayerAttack(npc);
    } finally {
      this._instantSkill = previous;
      this._extraStrike = extra;
      this._scheduledBasic = scheduled;
    }
  }

  /** One visual contact shared by the hand's slash or shot, number and
   *  sparks. The renderer resolves it when the actual clip is known. */
  _handStrike(target) {
    if (this.skipPresentation || this._instantSkill || this.backgroundProgress) return null;
    return { target, serial: this.player.attackSerial, hand: this._hand, shot: null };
  }

  _resolvePlayerAttack(npc) {
    const action = this.player.action;
    if (action?.type === 'attack' && action.npc === npc) action.opened = true;
    const mode = this.combatMode();
    if (mode === 'ranged') return this._rangedAttack(npc);
    if (mode === 'magic') return this._magicAttack(npc);
    if (mode === 'dance') return this._danceAttack(npc);
    // Dual wielding: each hand strikes with its own weapon's stats (see _offHandBlow).
    this._hand = 'main';
    const { max } = playerAttackVsNpc(this.skills, this.equipment, this.player.style, npc.def, 'main');
    const pm = this.prayerMult();
    const baseMax = Math.round(max * pm.str);
    // Fold together special attack + armed ability + style-weakness bonuses.
    const mods = this._offensiveMods(npc, 'melee');
    this._swingToward(this.player, npc, mods.ability?.id, false, mods.ability?.hits);
    const fancy = mods.spec || mods.ability;
    const strike = (mods.off || this.player.vehicleRide) && this._handStrike(npc);
    if (!this.player.vehicleRide) this._slash(npc, fancy ? '#ffd24a' : '#eef2f6', strike);
    this.bus.emit('sfx', `atk:${this.weaponType() || 'unarmed'}`);   // each weapon kind has its own swing sound
    const offMax = mods.ability && mods.off ? this._offHandMax(
      playerAttackVsNpc(this.skills, this.equipment, this.player.style, npc.def, 'off').max * pm.str, mods.off.dmgM) : 0;
    const effMax = Math.max(1, Math.round(baseMax * mods.dmgM));
    const boost = this._skillDamageBoost(mods, baseMax, effMax, { offGap: offMax ? offMax - hitRollMin(offMax) : 0 });
    let total = 0, raw = 0;   // raw: before crits, so each cleaved foe rolls its own
    for (let i = 0; i < mods.hits && npc.hp > 0; i++) {
      let dmg = activeStrikeDamage((mods.guaranteed ? rollGuaranteed(effMax) : rollHit(effMax)) + boost, mods);
      raw += dmg;
      const c = this._critHit(dmg, mods.critCh); dmg = c.dmg;
      this._applyPlayerHit(npc, dmg, { crit: dmg > 0 && (c.crit || fancy || dmg >= effMax), strike });
      if (dmg > 0) {
        this.spawnHitSparks(npc, (c.crit || fancy) ? '#ffd24a' : '#fff2b0', this.jobClass, strike);
        grantDamageXp(this, npc, combatXp(this.player.style, dmg));
      }
      total += dmg;
    }
    const primaryRaw = raw;
    // Dual wielding: the off-hand weapon follows up with its own strike.
    if (mods.off && npc.hp > 0) {
      const max = playerAttackVsNpc(this.skills, this.equipment, this.player.style, npc.def, 'off').max * pm.str;
      const r = this._offHandBlow(npc, max, mods, (_, off) => this._slash(npc, '#cfe8ff', off));
      total += r.dmg; raw += r.raw;
    }
    this._hand = null;
    // Cleave: every melee weapon but the quick ones (scimitars, claws) sweeps
    // through the foes crowding the target, heavy weapons hardest.
    if (total > 0) this._cleave(npc, raw);
    this._abilityAoe(npc, raw, 'melee', primaryRaw);
    if (mods.heal && total > 0) {
      this.player.hp = Math.min(this.maxHp(), this.player.hp + Math.round(total * mods.heal * (npc.def?.hpScale || 1)));
      this.bus.emit('hp');
    }
    // A sub-beat cooldown keeps what's left over (never banking more than one swing).
    this._resetCooldown(this.attackInterval());
    this._postAttack(npc);
  }

  _offHandMax(baseMax, dmgM) { return Math.max(1, Math.round(baseMax * OFFHAND_SHARE * dmgM)); }

  /** A dual wielder's off-hand blow, from the off-hand weapon's own max hit,
   *  with that weapon's crit chance (mods.off), its own crit roll, hitsplat, sparks and
   *  XP, and the on-hit effects every blow gets (wounds, lifesteal, perks).
   *  `fx` draws the swing or shot. Returns the damage and its pre-crit roll. */
  _offHandBlow(npc, max, mods, fx) {
    this._hand = 'off';
    const offMax = this._offHandMax(max, mods.off.dmgM);
    let dmg = scaleSkillRoll(rollHit(offMax), mods.ability);
    const raw = dmg;
    const c = this._critHit(dmg, mods.off.critCh); dmg = c.dmg;
    const strike = this._handStrike(npc);
    const skillShot = fx(c.crit, strike, dmg > 0);
    this._applyPlayerHit(npc, dmg, { crit: dmg > 0 && (c.crit || dmg >= offMax), strike, skillShot });
    const ranged = this.combatMode() === 'ranged';
    if (dmg > 0) {
      this.spawnHitSparks(npc, !ranged && c.crit ? '#ffd24a' : '#e6f2ff', this.jobClass, strike);
      grantDamageXp(this, npc, (ranged ? combatXpRanged : combatXp)(ranged ? this.player.rangedStyle : this.player.style, dmg));
    }
    // Area hits that follow (cleave, ricochet) stay with the main hand's crit chance.
    this._aoeCritCh = mods.critCh;
    this._hand = 'main';
    return { dmg, raw };
  }

  /** Compare base damage for a full attack on this target with the same gear.
   *  `offGap` covers an off-hand roll at either end of its range. */
  _skillDamageBoost(mods, baseMax, effMax, { hits = mods.hits, spread = 1, hitScale = 1, offGap = 0, chaos } = {}) {
    if (!mods.ability) return 0;
    const basicMax = Math.max(1, Math.round(baseMax * mods.basicDmgM * hitScale)) * spread + offGap;
    return skillDamageBoost(effMax, basicMax, hits, mods.guaranteed, chaos);
  }

  /** A dual wielder's max hit with each hand (prayers included; before crits,
   *  armour and per-hit boosts), for the Equipment panel; null when not dual wielding. */
  dualMaxHits() {
    if (!this.equipment.isDualWielding()) return null;
    const pm = this.prayerMult(), ranged = this.combatMode() === 'ranged';
    const one = (slot, hand) => {
      if (!ranged) return playerAttackVsNpc(this.skills, this.equipment, this.player.style, null, hand).max * pm.str;
      const w = getItem(this.equipment.get(slot)).equip;   // pistols: the gun's own power plus its rounds
      return playerRangedVsNpc(this.skills, this.equipment, this.player.rangedStyle, null, Rounds.gunShotStr(this.equipment, w), hand).max * pm.ranged;
    };
    const power = autoAttackPower(this.rawAttackInterval(), this.baseAttackInterval());
    return { main: Math.round(Math.round(one('weapon', 'main')) * power), off: Math.max(1, Math.round(one('shield', 'off') * OFFHAND_SHARE * power)) };
  }

  /** Specials available from the weapons actually held. Matching copies share a choice. */
  weaponSpecials() {
    const specials = [];
    const main = this.equipment.get('weapon');
    const off = this.equipment.isDualWielding() ? this.equipment.get('shield') : null;
    for (const [hand, weaponId] of [['main', main], ['off', off]]) {
      if (!weaponId || (hand === 'off' && weaponId === main)) continue;
      const item = ITEMS[weaponId];
      if (!item?.spec) continue;
      const signature = gearSignature(item);
      if (signature && signature.classId !== this.jobClass) continue;
      specials.push({ weaponId, hand, spec: item.spec });
    }
    return specials;
  }

  _armedWeaponSpecial(specials) {
    const armed = this._armedSpec;
    if (!this.specArmed || !armed || armed.main !== this.equipment.get('weapon') || armed.off !== this.equipment.get('shield')) return null;
    return (specials ?? this.weaponSpecials()).find(({ weaponId, hand }) => weaponId === armed.weaponId && hand === armed.hand) ?? null;
  }

  selectedWeaponSpecial() {
    const specials = this.weaponSpecials();
    return this._armedWeaponSpecial(specials) ?? specials.find(({ weaponId }) => weaponId === this._preferredSpecId) ?? specials[0] ?? null;
  }

  _disarmSpec() {
    this.specArmed = false;
    this._armedSpec = null;
    this.bus.emit('spec');
  }

  /** Choose a weapon Special for the attack Auto Battle is making. */
  _autoWeaponSpecial(npc) {
    const action = this.player.action;
    if (this.arenaDuel || !this.autoBattle || this._driving || this._dodging || !npc?.alive || action?.type !== 'attack' || action.npc !== npc) return null;
    const main = ITEMS[this.equipment.get('weapon')], off = ITEMS[this.equipment.get('shield')];
    if (!main?.spec && !off?.spec) return null;
    const specials = this.weaponSpecials();
    const last = specials.findIndex(({ weaponId }) => weaponId === this._lastAutoSpecId);
    const affordable = ({ spec }) => this.specEnergy >= spec.cost;
    // Give each hand a turn. A cheaper Special could otherwise spend all of
    // the shared energy before the more expensive one ever charges.
    if (specials.length > 1 && last !== -1) {
      const next = specials[(last + 1) % specials.length];
      return affordable(next) ? next : null;
    }
    return specials.find((entry) => entry.weaponId === this._preferredSpecId && affordable(entry))
      ?? specials.find(affordable) ?? null;
  }

  _readyManualSpecial() {
    if (!this.specArmed) return null;
    const weaponId = this.equipment.get('weapon'), main = ITEMS[weaponId];
    // Legacy callers can arm an ordinary main-hand special via the boolean.
    const choice = this._armedSpec ? this._armedWeaponSpecial()
      : !gearSignature(main) && main?.spec ? { weaponId, spec: main.spec } : null;
    return choice && this.specEnergy >= choice.spec.cost ? choice : null;
  }

  /** Commit a manually armed or automatic weapon Special to this attack. */
  _takeSpec(npc) {
    const armed = this.specArmed;
    const choice = this._readyManualSpecial() || this._autoWeaponSpecial(npc);
    if (!choice) {
      if (armed) this._disarmSpec();
      return null;
    }
    const { weaponId, spec } = choice;
    this.specEnergy -= spec.cost;
    if (this.autoBattle) this._lastAutoSpecId = weaponId;
    if (armed) this._disarmSpec(); else this.bus.emit('spec');
    mechAbilityUsed(this);   // a special interrupts a boss's cast
    return spec;
  }

  toggleSpec(weaponId) {
    const choice = weaponId == null ? this.selectedWeaponSpecial() : this.weaponSpecials().find((entry) => entry.weaponId === weaponId);
    if (!choice) { this.msg('This weapon has no special attack.'); return; }
    if (choice.weaponId === this._armedWeaponSpecial()?.weaponId) { this._disarmSpec(); return; }
    const { spec, hand } = choice;
    if (this.specEnergy < spec.cost) { this.msg(`You need ${spec.cost}% special energy for ${spec.name}.`); return; }
    this._armedSpec = { weaponId: choice.weaponId, hand, main: this.equipment.get('weapon'), off: this.equipment.get('shield') };
    this._preferredSpecId = choice.weaponId;
    this.specArmed = true;
    if (this._fireReadyStrike() && !this.specArmed) return;
    this.msg(`${spec.name} armed. Your next attack uses it.`, 'system');
    this.bus.emit('sfx', 'ability:ready');
    this.bus.emit('spec');
  }

  // ---------------- Active-combat resources & abilities ----------------
  /** NPCs within NEAR_RADIUS tiles of the player, reused until a tile boundary
   *  or roster change can affect who is in reach. */
  nearbyNpcs() {
    const index = this._npcIndex.sync();
    const p = this.player, px = Math.round(p.x), py = Math.round(p.y), c = this._near;
    if (c && !index.foreign.length && !index.duplicates && c.tick <= this.tickCount && this.tickCount - c.tick < AROUND_REFRESH_TICKS
      && c.rev === index.nearRevision && c.px === px && c.py === py) return c.list;
    const list = [];
    for (const n of this._npcsAround(index)) if (Math.abs(n.x - px) <= NEAR_RADIUS && Math.abs(n.y - py) <= NEAR_RADIUS) list.push(n);
    index.watchNearby(px, py, NEAR_RADIUS);
    this._near = { tick: this.tickCount, rev: index.nearRevision, px, py, list };
    return list;
  }

  /** Renderer-only candidates. Custom rosters without observable movement
   *  use the regular nearby query so their positions stay current. */
  viewportNpcs(left, top, right, bottom) {
    if (Object.hasOwn(this, 'nearbyNpcs')) return this.nearbyNpcs();
    const index = this._npcIndex.sync();
    if (index.foreign.length || index.duplicates) return this.nearbyNpcs();
    return index.viewport(left, top, right, bottom, Math.round(this.player.x), Math.round(this.player.y), NEAR_RADIUS);
  }

  /** A destination's NPCs without changing the player's nearby cache. */
  npcsNearTile(x, y, radius) {
    return this._npcIndex.sync().around(x, y, radius, false)
      .filter((n) => Math.abs(n.x - x) <= radius && Math.abs(n.y - y) <= radius);
  }

  /** Bucket candidates around the player, plus all allies. Read exact live
   *  positions from this set. A move within a bucket keeps the same candidates. */
  _npcsAround(index = this._npcIndex.sync()) {
    const p = this.player, px = Math.round(p.x), py = Math.round(p.y), c = this._around;
    const sameArea = c && !index.duplicates && c.tick <= this.tickCount && this.tickCount - c.tick < AROUND_REFRESH_TICKS
      && Math.abs(c.px - px) <= NEAR_SLACK / 2 && Math.abs(c.py - py) <= NEAR_SLACK / 2;
    if (sameArea && c.rev === index.revision) return c.list;
    const list = index.around(px, py, NEAR_RADIUS + NEAR_SLACK);
    if (sameArea && list.length === c.list.length && list.every((n, i) => n === c.list[i])) {
      // Crossing a bucket often leaves the same NPCs in the same order.
      c.rev = index.revision; c.px = px; c.py = py;
      return c.list;
    }
    this._around = { tick: this.tickCount, rev: index.revision, px, py, list };
    return list;
  }

  /** Travel clearance includes summons and attackers far from the player. */
  hasNpcAttacker() { return this._npcIndex.sync().attackerCount(this.player) > 0; }

  /** Active encounters can check a reference without finding it in the world. */
  hasNpc(npc) { return this._npcIndex.sync().records.has(npc); }

  alliedNpcs() { return this._npcIndex.sync().alliedNpcs(); }

  _inCombat() {
    if (this.player.action && this.player.action.type === 'attack') return true;
    return this.nearbyNpcs().some((n) => n.alive && n.target === this.player);
  }

  skillHaste() { return skillHaste(this); }

  abilityTiming(ab) { return abilityTiming(ab, this.skillHaste()); }

  _startSkillCooldown(ab) {
    const { cdMs } = this.abilityTiming(ab);
    this.abilityDuration[ab.id] = cdMs;
    this.abilityCd[ab.id] = cdMs / TICK_MS;
  }

  _advanceSkillClocks(ms) {
    const finished = this._elapseAttackMotion(ms);
    // If a long frame spans release, the new cooldown starts partway
    // through it. Charge the rest of that frame to the new timer too.
    const beforeRelease = this.casting ? Math.min(ms, this.casting.remaining) : ms;
    let ready = this._elapseSkillCooldowns(beforeRelease);
    if (this.casting) this._advanceCast(beforeRelease);
    if (ms > beforeRelease) ready = this._elapseSkillCooldowns(ms - beforeRelease) || ready;
    if (ready || finished) this._fireQueuedAbility();
    if (ready) this.bus.emit('ability');
  }

  _elapseSkillCooldowns(ms) {
    if (this.manualCombo && elapseManualCombo(this, ms)) this.bus.emit('ability');
    // Effects and profession bonuses still use world ticks. Cooldowns need
    // finer resolution so even a small Haste bonus changes the ready time.
    const ticks = ms / TICK_MS;
    let ready = false;
    for (const id in this.abilityCd) {
      const remaining = this.abilityCd[id] - ticks;
      if (remaining > 1e-9) this.abilityCd[id] = remaining;
      else {
        delete this.abilityCd[id];
        delete this.abilityDuration[id];
        ready = true;
      }
    }
    return ready;
  }

  _cancelCast() {
    if (!this.casting) return;
    this.casting = null;
    this._aimSpot = null;
    this.bus.emit('ability');
  }

  _advanceCast(ms) {
    const cast = this.casting, p = this.player, foe = cast.target;
    const ab = ABILITY_BY_ID[cast.id];
    if (!p.alive || this.playerStun > 0 || p.action?.type !== 'attack' || p.action.npc !== foe ||
        !foe.alive || foe.hp <= 0 || !foe.attackable || foe.ally || this._driving || p.isMoving ||
        cast.weapon !== this.equipment.get('weapon') || (ab.mode === 'magic' && p.spell !== cast.spell) ||
        chebyshev(p.x, p.y, foe.x, foe.y) > this.attackRange() || (cast.aim && !aimStillValid(this, cast.aim)) || !this._readyOffensiveAbility(ab)) {
      this._cancelCast();
      return;
    }
    cast.remaining -= ms;
    if (cast.remaining > 1e-6) return;
    // Use the normal strike path once, so ammunition, runes, SP, class
    // spending, special attacks and combos all resolve at release.
    this.casting = null;
    this.armedAbility = cast.id;
    this._manualArm = cast.manual ? cast.id : null;
    this.doPlayerAttack(foe);
    if (this.armedAbility === cast.id) this.armedAbility = this._manualArm = null;
    this.bus.emit('ability');
  }

  _tickCombatResources() {
    let changed = false;
    if (this.awakeningSignature && !(this.stackBuffs.awakening?.until > this.tickCount)) {
      resetAwakening(this);
      changed = true;
    }
    if (this.awakeningChain?.until <= this.tickCount) {
      this.awakeningChain = null;
      changed = true;
    }
    if (this.player.alive && this.skillPoints < MAX_SP) {
      this.skillPoints = Math.min(MAX_SP, Math.round((this.skillPoints + SP_REGEN * TICK_MS / 1000) * 100) / 100);
      changed = true;
    }
    if (Object.keys(this.abilityCd).length) changed = true;
    if (this.braceTicks > 0 && --this.braceTicks === 0) { this.braceAbility = null; changed = true; }
    // A ram can extend the guard, but only Brake Check reflects damage.
    if (this.braceAbility === 'brake_check' && this.tickCount >= this.brakeCheckUntil) {
      this.braceAbility = 'last_bus';
      this.braceCounter = 0;
      changed = true;
    }
    if (this.buff?.until === this.tickCount || Object.values(this.stackBuffs || {}).some((buff) => buff.until === this.tickCount)) changed = true;
    if (this.classField?.kind === 'smoke' && this.classField.until <= this.tickCount) this.classField = null;
    if (this._queuedAbilityArm && !this._canUseQueuedAbility(this._queuedAbilityArm, true)) this.cancelQueuedAbility();
    this._fireQueuedAbility();
    if (changed) { this.bus.emit('adrenaline'); this.bus.emit('ability'); }
  }

  /** How much extra adrenaline your class builds for an event (see CLASS_ADRENALINE). */
  _adrenTrait(k) { return CLASS_ADRENALINE[this.jobClass]?.[k] || 0; }
  /** Adrenaline for landing a hit: the base, plus your class's own way of building it. */
  _hitAdrenaline(crit) {
    let n = ADREN_PER_HIT + this._adrenTrait('hit');
    if (crit) n += this._adrenTrait('crit');
    if (this.player.hp < this.maxHp() * 0.5) n += this._adrenTrait('lowHp');
    this._gainAdrenaline(n);
    Bless.faithGain(this, 'hit');   // fighting fills Faith too
  }

  /** Adrenaline is retired. The hits, kills, dodges and boss mechanics that used to
   *  build it still call this, so it is kept as a no-op. */
  _gainAdrenaline() {}

  abilityUnlocked(ab) { return this.skills.combatLevel() >= (ab.unlock || 1); }

  /** The level you fight at, on the same scale as monster levels: your combat
   *  level, or the level of the skill you fight with (Melee, Ranged, Magic, or
   *  Agility) when that's higher. Combat level is compressed past
   *  100 (it tops out near 1,700) while monsters reach ~5,000 and bosses 9,999,
   *  so comparing monsters with combat level alone left late-game players unable
   *  to find, or be found by, anything their size. Auto battle's level band,
   *  monster aggression, bounties, world bosses and goal hunts all use this. */
  fightLevel() {
    const mode = this.combatMode();
    const lvl = mode === 'dance' ? this.skills.agility : this.skills.level(mode === 'ranged' || mode === 'magic' ? mode : 'attack');
    return Math.max(this.skills.combatLevel(), lvl);
  }

  classTechniqueAbility(mode = this.combatMode()) {
    const technique = CLASS_TECHNIQUES[this.jobClass];
    return technique?.mode === mode ? technique : null;
  }

  /** The action bar follows the weapon, class technique and full armour set. */
  currentAbilities() {
    const mode = this.combatMode(), set = abilitiesFor(mode, this.jobClass);
    const technique = this.classTechniqueAbility(mode);
    if (technique) set.push(technique);
    if (this.equipment.activeAWorthySet()) set.push(AWORTHY_RESOLVE);
    return set;
  }

  _canUseClassTechnique(ab, tell = false) {
    if (ab.kind === 'passive') return false;
    if (!ab.alternate) return true;
    if (this.classTechniqueAbility()?.id !== ab.id) {
      if (tell) this.msg(`${ab.name} requires its matching class and combat style.`, 'system');
      return false;
    }
    const unlocked = this.abilityUnlocked(ab);
    if (!unlocked && tell) this.msg(`${ab.name} unlocks at combat level ${ab.unlock}.`, 'system');
    return unlocked;
  }

  /** Resolve a skill shortcut against the current weapon's action bar. */
  activateAbilityKey(key) {
    const ab = this.currentAbilities().find((a) => a.key.toLowerCase() === String(key).toLowerCase());
    if (!ab || ab.kind === 'passive') return;
    // An aimed area skill lands on the tile under the mouse, when it's over the map.
    const inp = this.input;
    if (ab.groundAim && inp?.inside && this.camera?.screenToTile) {
      const t = this.camera.screenToTile(inp.mx, inp.my, this.world.relief);
      if (this.foeNearSpot(t, ab.aoe)) { this.aimSkillAt(ab.id, t); return; }
    }
    // Keep keyboard arming when no foe was picked. A deliberate selection
    // gets the same first strike as tapping the skill on the action bar.
    if (this.worldSelection?.kind === 'npc' && (ab.kind === 'attack' || (ab.strike && this._hasSelectedEnemy()))) return this.useSkillAt(ab.id);
    this._aimSpot = null;
    this.requestAbility(ab);
  }

  meleeArea(type) {
    if (!CLEAVE_SHARE[type]) return {};
    return CLEAVE_STYLE[type] === 'pierce' ? { pierce: true } : { cleave: CLEAVE_WIDE[type]?.around || 1 };
  }

  rifleArea() {
    return { start: -RIFLE_PIERCE_WIDTH, end: RIFLE_PIERCE_TILES, width: RIFLE_PIERCE_WIDTH + .5 };
  }

  previewSkill(id, dir = null, fraction = 0, pressedTarget = null) {
    const ab = ABILITY_BY_ID[id];
    if (!ab || ab.kind === 'passive' || !this.player.alive) return null;
    return worldAim(this, ab, dir, fraction, pressedTarget);
  }

  // Commit the shown target without another nearest-enemy search or
  // walking the character off in pursuit of a missed drag.
  releaseSkill(id, aim) {
    const p = this.player;
    if (!aim || aim.cancel || aim.id !== id || !p.alive || this.pvpScene || this.ui?.modal || this.backgroundProgress) return;
    const ab = this.currentAbilities().find(a => a.id === id);
    if (!ab || !this._canUseClassTechnique(ab, true)) return;
    if (!aim.manual && (this.queuedAbility?.id === id || this._queuedAbilityArm?.id === id)) {
      this.cancelQueuedAbility();
      return;
    }
    if (!aim.manual && this.casting?.id === id) { this._cancelCast(); return; }
    if (!aimStillValid(this, aim)) {
      this.msg('No target in reach. Move closer or aim at another enemy.', 'system');
      return;
    }
    // Leave a valid lock alone on an unavailable skill. The standard
    // activation path supplies the level, recovery and cost messages.
    if (this.playerStun > 0 || !this.abilityUnlocked(ab) || !this.canAffordAbility(ab)
        || (this.abilityCd[id] || 0) > ABILITY_QUEUE_TICKS) {
      this.activateAbility(id, true);
      return;
    }
    const { foe, ground, spot } = aim;
    const previous = p.target;
    const resume = p.action?.resumeLock || previous;
    if (foe && foe !== previous && !this.attackNpc(foe, { swingNow: false })) return;
    if (foe) {
      this._markCombatLock(foe);
      if (aim.manual && resume && resume !== foe && p.action?.combatLock) p.action.resumeLock = resume;
      this._pulseAction({ kind: 'npc', ref: foe });
    }
    if (aim.manual && (this.queuedAbility?.id === id || this._queuedAbilityArm?.id === id)) this.cancelQueuedAbility();
    this._aimSpot = ground ? { id, x: spot.x, y: spot.y, tick: this.tickCount } : null;
    this.requestAbility(ab);
    // Keep the released gesture through the swing and cast windows.
    if (foe) {
      if (this.queuedAbility?.id === id) this.queuedAbility.aim = aim;
      if (this.casting?.id === id) this.casting.aim = aim;
      if (this.armedAbility === id) this._queuedAbilityArm = {
        id, target: foe, targeted: true, weapon: aim.weapon, jobClass: aim.cls, aim,
      };
      if (previous !== foe) this._combatBeat(0);
    }
  }

  /** Where a skill dragged off its button lands: `frac` of the way (0 to 1) along
   *  `dir` to the edge of your reach, at least a tile out. */
  aimSpot(dir, frac) {
    return aimTile(this.player, this.attackRange(), dir, frac);
  }

  /** The foe nearest a spot, within `radius` tiles of it (chebyshev), or null. */
  foeNearSpot(spot, radius = 3) {
    const p = this.player;
    let best = null, bd = Infinity;
    for (const n of this.nearbyNpcs()) {
      if (!n.alive || !n.attackable || n.ally || n.temporaryAlly || n.hp <= 0) continue;
      if (n.def.fixed && n.target !== p && p.action?.npc !== n) continue;
      const d = chebyshev(n.x, n.y, spot.x, spot.y);
      if (d <= radius && d < bd) { bd = d; best = n; }
    }
    return best;
  }

  /** An aimed area skill (the Merchant's More Money More Money): it goes for
   *  the foe nearest the spot, and its area is centred on the spot itself. */
  aimSkillAt(id, spot) {
    const ab = ABILITY_BY_ID[id];
    if (!ab || !this.player.alive || !this._canUseClassTechnique(ab, true)) return;
    const building = this.townRaid?.pillage && this.world.inBounds(spot.x, spot.y)
      && this.world.objectAt(spot.x, spot.y)?.siege?.target;
    if (building?.alive) spot = building;
    const foe = this.foeNearSpot(spot, ab.aoe || 3);
    if (!foe) { this.msg('There is nothing there to hit.', 'system'); return; }
    this._aimSpot = { id, x: spot.x, y: spot.y, tick: this.tickCount };
    const a = this.player.action;
    const cur = a && a.type === 'attack' && a.npc && a.npc.alive ? a.npc : null;
    let switched = false;
    if (foe !== cur) {
      switched = this.attackNpc(foe, { swingNow: false, manualLock: true });
      if (!switched) { this._aimSpot = null; return; }
      this.cancelQueuedAbility();
    }
    this._pulseAction({ kind: 'npc', ref: foe });
    // Already waiting to fire: it now lands on the new spot (asking again would cancel it).
    if (this.queuedAbility?.id === id || this._queuedAbilityArm?.id === id) return;
    this.requestAbility(ab);
    if (switched) this._combatBeat(0);
  }

  requestAbility(ab) {
    if (ab.kind === 'passive') return;
    if (!this._autoTrip) this.ui?.onDirectInput?.();
    if (ab.setSkill) return this.activateAbility(ab.id);
    if (!this._canUseClassTechnique(ab, true)) return;
    if (this.queuedAbility?.id === ab.id || this._queuedAbilityArm?.id === ab.id) {
      this.cancelQueuedAbility();
      return;
    }
    const queued = this.abilityQueueCandidate(ab);
    if (queued) {
      this.cancelQueuedAbility();
      this.queuedAbility = queued;
      this.bus.emit('ability');
      return;
    }
    this.cancelQueuedAbility();
    this.activateAbility(ab.id, true);
  }

  // The hint and the button use the same queue window and eligibility checks.
  abilityQueueCandidate(ab) {
    const cd = this.abilityCd[ab.id] || 0;
    const targeted = ab.kind === 'attack' || !!ab.strike;
    const afterSwing = targeted && this._waitForBasic();
    if (this.casting || ab.kind === 'passive' || ab.setSkill || (!afterSwing && cd <= 0) || cd > ABILITY_QUEUE_TICKS) return null;
    const queued = {
      id: ab.id,
      weapon: this.equipment.get('weapon'),
      jobClass: this.jobClass,
      target: this.player.target || null,
      targeted,
      expires: this.tickCount + Math.ceil(cd) + (afterSwing ? 3 : 1),
    };
    return this._canUseQueuedAbility(queued) ? queued : null;
  }

  cancelQueuedAbility() {
    if (!this.queuedAbility && !this._queuedAbilityArm) return;
    if (this.queuedAbility?.aim?.ground || this._queuedAbilityArm?.aim?.ground) this._aimSpot = null;
    if (this._queuedAbilityArm?.id === this.armedAbility) this.armedAbility = this._manualArm = null;
    this.queuedAbility = this._queuedAbilityArm = null;
    this.bus.emit('ability');
  }

  _canUseQueuedAbility(queued, armed = false) {
    if (!this.player.alive || this.playerStun > 0 || queued.jobClass !== this.jobClass || queued.weapon !== this.equipment.get('weapon')) return false;
    if (queued.aim && !aimStillValid(this, queued.aim)) return false;
    const ab = this.currentAbilities().find((choice) => choice.id === queued.id);
    if (!ab || ab.kind === 'passive' || !this.abilityUnlocked(ab) || !this.canAffordAbility(ab)) return false;
    if (!queued.targeted) return true;
    const target = this.player.target || null;
    if (armed && !queued.target) return true; // a skill armed without a foe still waits for the next hit
    return queued.target === target && (!target || (target.alive && target.attackable && !target.ally));
  }

  _fireQueuedAbility() {
    const queued = this.queuedAbility;
    if (!queued) return;
    const cooling = this.abilityCd[queued.id] > 0;
    if (!this._canUseQueuedAbility(queued) || this.tickCount > queued.expires || (cooling && this.tickCount === queued.expires)) {
      this.cancelQueuedAbility();
      return;
    }
    if (cooling) return;
    if (queued.targeted && this._waitForBasic()) {
      queued.expires = Math.max(queued.expires, this.tickCount + 2);
      return;
    }
    this.queuedAbility = null;
    this.activateAbility(queued.id, queued.manual ?? true);
    if (queued.aim && this.casting?.id === queued.id) this.casting.aim = queued.aim;
    if (this.armedAbility === queued.id) this._queuedAbilityArm = queued;
    this.bus.emit('ability');
  }

  /** Use the same damage, resource and kill paths as a normal weapon hit.
   *  Only the weapon's recovery timer is bypassed. The ability's own
   *  cooldown and price are checked before activation and again on use. */
  _fireReadyStrike() {
    if (this.casting || this._waitForBasic()) return false;
    const p = this.player, a = p.action;
    const npc = a?.type === 'attack' ? a.npc : null;
    if (!p.alive || this.playerStun > 0 || !npc?.alive || npc.hp <= 0 || !npc.attackable || npc.ally ||
        chebyshev(p.x, p.y, npc.x, npc.y) > this.attackRange()) return false;
    // A stale selection or a change of gear must never give a free basic
    // attack during recovery. Recheck before touching ammo or runes.
    const queued = this._queuedAbilityArm;
    if (queued && (!this._canUseQueuedAbility(queued, true) || (queued.target && queued.target !== npc))) this.cancelQueuedAbility();
    if (this.armedAbility && !this._readyOffensiveAbility(ABILITY_BY_ID[this.armedAbility])) {
      this.armedAbility = this._manualArm = this._queuedAbilityArm = null;
      this.bus.emit('ability');
    }
    const rider = ABILITY_BY_ID[this._strikeAb?.id];
    if (rider && !this._canUseClassTechnique(rider)) this._strikeAb = null;
    if (this.specArmed && !this._readyManualSpecial()) this._disarmSpec();
    if (!this.armedAbility && !this._strikeAb && !this.specArmed) return false;
    if (!this._driving && !this._dodging && !this._classStepActive()) p.stop();
    if (!this._strikeAb && this.armedAbility) {
      const ab = ABILITY_BY_ID[this.armedAbility];
      const { castMs } = this.abilityTiming(ab);
      if (castMs) {
        // Stay armed on the move without withholding ordinary attacks.
        if (this._driving || this._dodging || p.isMoving) return false;
        this.casting = { id: ab.id, name: ab.name, manual: this._manualArm === ab.id, target: npc, weapon: this.equipment.get('weapon'), aim: queued?.aim,
          spell: p.spell, start: this.playMs, end: this.playMs + castMs, remaining: castMs };
        this.armedAbility = this._manualArm = this._queuedAbilityArm = null;
        this.bus.emit('ability');
        return true;
      }
    }
    // A separately armed skill stays ready until this strike completes.
    this.doPlayerAttack(npc);
    return true;
  }

  /** Activate (or arm) a combat ability from the action bar / hotkey. */
  activateAbility(id, manual = false) {
    const ab = abilityForClass(id, this.jobClass);
    if (!ab || !this._canUseClassTechnique(ab, true)) return;
    if (!this.player.alive || this.playerStun > 0) return;
    if (this.casting?.id === id) { this._cancelCast(); return; }
    const gearSet = ab.setSkill ? this.equipment.activeAWorthySet() : null;
    if (ab.setSkill) {
      if (!gearSet) { this.msg('Equip a matching A-Worthy head, body and leg set to use A-Worthy Resolve.', 'system'); return; }
      if (!this.player.alive || this.playerStun > 0) return;
    }
    if (!this.abilityUnlocked(ab)) { this.msg(`${ab.name} unlocks at combat level ${ab.unlock}.`, 'system'); return; }
    if ((this.abilityCd[id] || 0) > 0) { this.msg(`${ab.name} is on cooldown.`, 'system'); return; }
    if (!this.canAffordAbility(ab)) {
      this.msg(this.lifeCostBlocked(ab) ? `You are too hurt for ${ab.name}: it is paid in life, and needs more than ${Math.round(LIFE_COST_FLOOR * 100)}% of yours.`
        : `You need ${this.abilityCostText(ab)} for ${ab.name}.`, 'system');
      return;
    }
    if (ab.cls && ab.cls !== this.jobClass) { this.msg(`${ab.name} is ${aOrAn(CLASS_BY_ID[ab.cls]?.name || ab.cls)} ability.`, 'system'); return; }
    if (ab.mode && ab.mode !== this.combatMode()) {
      const own = ab.mode === 'magic' && CLASS_BY_ID[ab.cls] ? classWeaponNames(ab.cls) : '';
      const need = { melee: 'a melee weapon', ranged: 'a ranged weapon', magic: own || 'a magic weapon' }[ab.mode];
      this.msg(`${ab.name} needs ${need} equipped.`, 'system');
      return;
    }
    // Some controls activate directly. Defer the entire strike, including
    // any buff, movement, SP payment or combo attached to it.
    if ((ab.kind === 'attack' || ab.strike) && this._waitForBasic()) {
      const queued = this.abilityQueueCandidate(ab);
      if (queued && !this.queuedAbility) {
        this.queuedAbility = { ...queued, manual };
        this.bus.emit('ability');
      }
      return;
    }
    const waitingStrike = this._strikeAb;
    if (ab.strike && waitingStrike && (ab.alternate || ABILITY_BY_ID[waitingStrike.id]?.alternate)) {
      this.msg(`${waitingStrike.name} is ready for your next hit. Use it before ${ab.name}.`, 'system');
      return;
    }
    // An explicit replacement interrupts the preparation. Instant Second
    // Wind is safe during a cast because it has no offensive component.
    if (this.casting && ab.key !== 'V') this._cancelCast();
    const previous = this._instantSkill;
    if (ab.kind === 'attack' || ab.strike) this._instantSkill = true;
    try {
      this._useReadyAbility(ab, gearSet, manual);
    } finally {
      this._instantSkill = previous;
    }
  }

  _useReadyAbility(ab, gearSet, manual) {
    const id = ab.id;
    if (!ab.setSkill) classPlaystyle(this)?.activate?.(this, ab, this._classAbilityTarget());
    if (ab.kind === 'attack') {
      // Without a legal target the same button still readies or cancels.
      this.armedAbility = this.armedAbility === id ? null : id;
      this._manualArm = manual ? this.armedAbility : null;
      if (this.armedAbility && !this._fireReadyStrike()) {
        this.msg(`${ab.name} readied — your next hit unleashes it.`, 'system');
        this.bus.emit('sfx', 'ability:ready');
      }
      this.bus.emit('ability');
      return;
    }
    // Immediate abilities (guard / heal) resolve right away.
    this._commitSkill(ab, this._classAbilityTarget(), manual);
    classSkillCue(this, ab, 'support');
    if (!this.skipPresentation && !this.backgroundProgress) {
      const last = this.supportPose;
      const at = this.playMs + (this._attackMotion?.basic ? this._attackMotion.ms : 0);
      const earlier = last?.at === at ? [...(last.earlier || []), last.id] : null;
      this.supportPose = { at, id, earlier };
    }
    if (!ab.setSkill) mechAbilityUsed(this);
    this._abilityGains(ab);
    if (ab.kind === 'guard') {
      if (ab.id === 'brake_check') {
        this.brakeCheckUntil = this.tickCount + ab.guardTicks;
        this.braceTicks = Math.max(this.braceTicks, ab.guardTicks);
      } else this.braceTicks = ab.guardTicks;
      this.braceAbility = ab.id;
      this.braceCounter = ab.counter || 0;   // a guard that strikes back (see resolveNpcAttack)
      this.msg(`${ab.name} — incoming damage halved!`, 'system');
      this.spawnSparkle(this.player, '#7fd8ff', 12);
      abilityAccent(this);
      this.bus.emit('sfx', 'ability:guard');
    } else if (ab.kind === 'buff') {
      // Every skill's buff runs alongside the others, each on its own clock
      // (the owner's call, December 2026: before, a class buff replaced the
      // last, and only the Ranger's stacked). Using one again refreshes it.
      const b = { id: ab.id, name: ab.name, ...ab.buff, until: this.tickCount + (ab.ticks || 10) };
      if (gearSet) b.setId = gearSet.id;
      const fresh = !this.stackBuffUp(ab.id);   // topping up a running one is quiet
      this.stackBuffs[ab.id] = b;
      if (ab.strike?.smoke) {
        const { x, y } = this.player;
        this.classField = { kind: 'smoke', x, y, radius: ab.strike.aoe, until: b.until };
      }
      if (ab.rhythm) {
        this.danceRhythm = Math.min(RHYTHM_MAX, this.danceRhythm + ab.rhythm);
        this._danceHitTick = this.tickCount;
        this.bus.emit('rhythm');
      }
      if (ab.summon && this.jobClass === 'merchant') for (let k = 0; k < ab.summon; k++) Mercs.spawnFollower(this);
      if (fresh) {
        this.msg(`${ab.name}! ${ab.desc}`, 'system');
        this.addHitsplat(this.player, 0, { text: ab.overhead || ab.name });   // Sponsored Content shows its #ad
        this.spawnSparkle(this.player, '#ffd24a', 14);
        abilityAccent(this);
        this.bus.emit('sfx', 'ability:buff');
      }
    } else if (ab.kind === 'heal') {
      const heal = Math.max(1, Math.round(this.maxHp() * ab.healFrac));
      this.player.hp = Math.min(this.maxHp(), this.player.hp + heal);
      if (ab.key === 'V' && ab.buff) {
        // Like the instant heal this never consumes an armed attack or
        // interrupts a cast. A refresh replaces only the previous V.
        this.stackBuffs[id] = { id, name: ab.name, ...ab.buff, until: this.tickCount + ab.ticks };
        this.msg(ab.name + ' · ' + ab.desc, 'system');
      } else this.msg(`${ab.name} restores ${heal} life.`, 'system');
      this.spawnSparkle(this.player, '#7fff8f', 14);
      abilityAccent(this);
      this.bus.emit('hp');
      this.bus.emit('sfx', 'ability:heal');
    }
    // A guard or buff that also mends you (`healFrac`; a heal skill's own heal is just above).
    if (ab.healFrac && ab.kind !== 'heal') {
      const heal = Math.max(1, Math.round(this.maxHp() * ab.healFrac));
      this.player.hp = Math.min(this.maxHp(), this.player.hp + heal);
      this.spawnSparkle(this.player, '#7fff8f', 10);
      this.bus.emit('hp');
    }
    // Support casts can share the very same beat with a throw. Give the
    // double an independent, cosmetic hand seal even with no target selected.
    if (this.shadowCloneActive() && !this.skipPresentation && !this.backgroundProgress) {
      if (id === 'shadow_clone') this.shadowThrow = null;
      this.shadowCast = { at: this.playMs, id, kind: ab.kind };
    }
    // A guard, buff or heal can carry an offensive strike of its own.
    if (ab.strike) {
      this._strikeAb = { id: ab.id, name: ab.name, kind: 'attack', ...ab.strike };
      if (!this._fireReadyStrike() && ab.strike.smoke) {
        // A bomb detonates here, even with no selected foe. Never bank
        // the blast for a future target or wake a protected boss.
        const field = this.classField;
        const nearby = this._actionNpcs(field.x, field.y, field.radius);
        const foe = nearby.find(n => n.alive && n.hp > 0 && n.attackable && !n.ally && !n.temporaryAlly
          && this._inSmoke(n) && !this._aoeSpares(n));
        if (foe) this.doPlayerAttack(foe);
        if (this._strikeAb?.id === id) this._strikeAb = null;
      }
    }
    this.bus.emit('adrenaline');
    this.bus.emit('ability');
  }

  /** Agility's bonus to movement speed, in %: tapers towards AGILITY_MOVE_MAX. */
  agilitySpeed() { const a = this.skills.agility; return AGILITY_MOVE_MAX * a / (a + AGILITY_MOVE_HALF); }
  /** Agility's bonus to attack and casting speed, in %: tapers towards AGILITY_ATK_MAX. */
  agilityAttackSpeed() {
    const level = this.skills.agility;
    const speed = AGILITY_ATK_MAX * level / (level + AGILITY_ATK_HALF);
    // High-level Agility gains another 5% of the progress earned past halfway.
    return Math.min(AGILITY_ATK_MAX, speed + Math.max(0, speed - AGILITY_ATK_MAX / 2) * 0.05);
  }
  /** The player's step time multiplier: the base pace, quickened by Agility. */
  playerStepMul() { return PLAYER_STEP_MUL * 100 / (100 + this.agilitySpeed() + Ench.glyphMod(this, 'swiftfoot')); }   // and Swiftfoot glyphs (enchanting.js)
  /** Standing on a road or a bridge (walking there is quicker). */
  _onRoad() {
    const t = this.world.terrainAt(this.player.x, this.player.y);
    return t === TERRAIN.PATH || t === TERRAIN.WOOD;
  }

  shadowCloneActive() {
    return this.jobClass === 'ninja' && this.player.alive && this.stackBuffUp('shadow_clone');
  }

  _inSmoke(actor) {
    const field = this.classField;
    if (field?.kind !== 'smoke' || field.until <= this.tickCount) return false;
    const dx = actor.x - field.x, dy = actor.y - field.y;
    return dx * dx + dy * dy <= field.radius * field.radius;
  }

  ninjaConcealed() {
    return this.jobClass === 'ninja' && this.player.alive && this._inSmoke(this.player) && this.stackBuffUp('smoke_bomb');
  }

  /** The active buff's value for a key (dmg, haste, crit, critDmg, lifesteal, reduce, dodge), or 0. */
  buffMod(k) {
    const b = this.buff;
    let v = b && b.until > this.tickCount ? b[k] || 0 : 0;
    if (this.awakening) {
      const path = selectedPath(this);
      if (path?.passive[k] && this.combatMode() === path.style) v += path.passive[k];
    }
    for (const s of Object.values(this.stackBuffs || {})) {
      if (s.until <= this.tickCount || !s[k]) continue;
      if (s.id === 'smoke_bomb' && !this.ninjaConcealed()) continue;
      v += s[k];
    }
    return v;
  }
  /** Is this stacking buff (a Ranger skill) running? */
  stackBuffUp(id) { return (this.stackBuffs?.[id]?.until || 0) > this.tickCount; }

  abilityActive(id) {
    return (id != null && vehiclePassive(this.jobClass)?.id === id)
      || (this.buff?.id === id && this.buff.until > this.tickCount) || this.stackBuffUp(id)
      || (this.braceAbility === id && this.braceTicks > 0);
  }

  /** Merchant: coins per coin throw (1, +1 per 10 Ranged levels). */
  coinThrowCost() { return 1 + Math.floor(this.skills.ranged / 10); }
  /** Coins a skill costs a Merchant (every skill, instead of adrenaline); 0 for everyone else. */
  abilityCoinCost(ab) {
    return this.jobClass === 'merchant' ? Math.round(ab.cost * COIN_SKILL_MULT * (1 + Math.floor(this.skills.ranged / 100))) : 0;
  }
  canAffordAbility(ab) {
    if (this.lifeCostBlocked(ab) || this.skillPoints < skillCost(ab)) return false;
    const coins = this.abilityCoinCost(ab);
    return !coins || this.inventory.count('coins') >= coins;
  }
  /** A skill paid for in life (`lifeCost`) can't be used at or under LIFE_COST_FLOOR of your life. */
  lifeCostBlocked(ab) { return !!ab.lifeCost && this.player.hp <= this.maxHp() * LIFE_COST_FLOOR; }
  abilityCostText(ab) {
    const coins = this.abilityCoinCost(ab);
    const life = ab.lifeCost ? `${Math.round(ab.lifeCost * 100)}% of your current life` : '';
    const sp = skillCost(ab);
    return [sp && `${sp} SP`, coins && `${coins} coins`, life].filter(Boolean).join(' and ') || 'free';
  }
  // Immediate skills and released attacks share one payment and one combo
  // step, even when the player takes over a chain started by Auto Battle.
  _commitSkill(ab, target, manual) {
    this._payAbility(ab);
    this._startSkillCooldown(ab);
    const previous = this.manualCombo;
    if (manual || (autoClassCombos(this) && autoSkillAllowed(this, ab))) advanceManualCombo(this, ab, target);
    castMutation(this, ab, previous !== this.manualCombo ? this.manualCombo : null);
    if (this.awakening) advanceAwakening(this, ab, target);
  }
  _payAbility(ab) {
    this.skillPoints = Math.max(0, this.skillPoints - skillCost(ab));
    const coins = this.abilityCoinCost(ab);
    if (coins) this.inventory.remove('coins', coins);
    if (ab.lifeCost) this._payLife(ab.lifeCost);
    if (!this.skipPresentation && !this.backgroundProgress) this.bus.emit('skillcast', ab);
  }
  /** Pay `share` of your life as it is now for a skill (you always keep 1). */
  _payLife(share) {
    const p = this.player, cost = Math.min(p.hp - 1, Math.floor(p.hp * share));
    if (!(cost > 0)) return;
    p.hp -= cost;
    this.addHitsplat(p, cost, { tint: '#ff7a3a' });
    this.bus.emit('hp');
  }
  /** What using a skill gives besides its effect: adrenaline (`build`), a Monk's Chi (`chi`) and Faith (`faith`). */
  _abilityGains(ab) {
    if (ab.build) this._gainAdrenaline(ab.build);
    if (ab.chi) Monk.gainChi(this, ab.chi);
    if (ab.faith) Bless.gainFaith(this, ab.faith);   // a full bar fires the Faith Burst by itself
  }

  _readyOffensiveAbility(ab) {
    return ab?.kind === 'attack' && this.abilityUnlocked(ab) && this.canAffordAbility(ab)
      && !(this.abilityCd[ab.id] > 0) && (!ab.mode || ab.mode === this.combatMode())
      && (!ab.cls || ab.cls === this.jobClass) && this._canUseClassTechnique(ab);
  }

  /** Consume an armed offensive ability and pay its costs once on release. */
  _takeAbility(npc) {
    // A skill's strike (already paid for) goes first; an armed skill waits for the next hit.
    if (this._strikeAb) {
      const s = this._strikeAb, ab = ABILITY_BY_ID[s.id];
      this._strikeAb = null;
      if (!ab || this._canUseClassTechnique(ab)) return s;
    }
    if (!this.armedAbility) return null;
    const queued = this._queuedAbilityArm;
    if (queued?.id === this.armedAbility && (!this._canUseQueuedAbility(queued, true) || (queued.target && queued.target !== npc))) {
      this.cancelQueuedAbility();
      return null;
    }
    const ab = ABILITY_BY_ID[this.armedAbility];
    const manual = this._manualArm === this.armedAbility;
    this.armedAbility = this._manualArm = this._queuedAbilityArm = null;
    if (!this._readyOffensiveAbility(ab)) {
      this.bus.emit('ability');
      return null;
    }
    return this._commitAttackAbility(ab, npc, manual);
  }

  _commitAttackAbility(ab, npc, manual) {
    this._commitSkill(ab, npc, manual);
    mechAbilityUsed(this);   // any skill interrupts a boss's cast
    this._abilityGains(ab);   // a basic skill builds adrenaline
    this.bus.emit('adrenaline');
    this.bus.emit('ability');
    return ab;
  }

  /** The attack bonus from one signature, evaluated against this target. */
  signatureBonus(npc, hand = 'main', armour = null, weak = null) {
    if (!npc?.def || (hand === 'off' && !this.equipment.isDualWielding())) return null;
    const item = ITEMS[this.equipment.get(hand === 'off' ? 'shield' : 'weapon')];
    const signature = gearSignature(item);
    if (!signature?.passive || signature.classId !== this.jobClass) return null;
    const p = this.player, mode = this.combatMode();
    return signaturePassiveBonus(signature.passive, {
      foeHp: npc.hp / Math.max(1, npc.maxHp || 1), playerHp: p.hp / Math.max(1, this.maxHp()),
      distance: chebyshev(p.x, p.y, npc.x, npc.y),
      armour: armour ?? armourOf(npc.def, { champion: npc.champion, fightLevel: this.fightLevel() }),
      boss: !!npc.def.boss, champion: !!npc.champion,
      weakness: weak ?? (weaknessOf(npc.def) === (mode === 'dance' ? 'melee' : mode)),
      engaged: npc.target === p, sundered: npc.sunderUntil > this.tickCount || shatterPierce(npc, this.tickCount) > 0,
      race: raceOf(npc.def, npc.npcId),
    });
  }

  /** Combined offensive modifiers from an armed special + ability + weakness. */
  _offensiveMods(npc, mode, spell = null) {
    const manualSpec = this.specArmed;
    const spec = this._scheduledBasic && manualSpec ? null : this._takeSpec(npc);
    const signature = spec?.signature ? spec : null;
    const playstyle = classPlaystyle(this);
    const armed = this._scheduledBasic ? null : this._takeAbility(npc);
    // An automatic weapon special enhances a scheduled basic. A manually
    // triggered special or class skill never spends a basic attack.
    this._extraStrike = !!(armed || (manualSpec && spec));
    this._instantSkill = !!(armed || spec);
    const technique = playstyle?.prepare ? playstyle.prepare(this, npc, armed) : armed;
    const ab = mutatedAbility(this, beginProfessionStrike(this, npc, technique), npc);
    this._classStrike = playstyle?.land ? { npc, ab, land: playstyle.land } : null;
    const weak = weaknessOf(npc.def) === (mode === 'dance' ? 'melee' : mode);   // whips count as melee for weaknesses
    this._hitMode = mode === 'dance' ? 'melee' : mode;   // tags each blow that hits a weakness (_applyPlayerHit)
    // The special attack's and ability's own boosts belong to the main hand's
    // blow alone (abM); everything else below lands on a dual wielder's off-hand too.
    let abM = (spec ? spec.dmg || 1 : 1) * (ab ? ab.dmgMul || 1 : 1);
    let dmgM = weak ? WEAKNESS_BONUS.dmg : 1;
    // Finishers: more damage against a foe already under EXECUTE_BELOW life.
    if (!this._instantSkill && playstyle?.normalBonus) abM *= 1 + playstyle.normalBonus(this, npc);
    if (npc.hp < npc.maxHp * EXECUTE_BELOW) abM *= 1 + (ab?.execute || 0) + (signature?.execute || 0) + (this.player.vehicleRide?.execute || 0);
    // A rider's first strike on each foe lands unannounced (the Delivery Rider's
    // Scooter Duty). The mark clears when the foe respawns.
    const firstHit = this.player.vehicleRide?.firstHit;
    if (firstHit && !npc.riderOpened) { abM *= 1 + firstHit; npc.riderOpened = true; }
    // A skill that smites the unholy hits undead, spirits and demons harder.
    if (ab?.unholy && UNHOLY_RACES.has(raceOf(npc.def, npc.npcId))) abM *= 1 + ab.unholy;
    // Race: the weapon in hand bites harder into some races and is shrugged off by others.
    const race = this.raceMatchup(npc);
    const raceM = (r) => (r === 'strong' ? RACE_BONUS.dmg : r === 'weak' ? RACE_PENALTY.dmg : 1);
    if (this._castElement) dmgM *= elementMult(race) * ClassEl.castMult(this, npc, this._castElement);   // a spell's element: x1.5 strong, x0.7 resisted (and a Priest's or Zealot's own effects)
    else dmgM *= raceM(race);
    // The Holy path (good alignment) smites the unholy: undead, spirits and demons.
    { const kc = this.karmaCombat(); if (kc.side === 'holy' && UNHOLY_RACES.has(raceOf(npc.def, npc.npcId))) dmgM *= 1 + kc.holyDmg; }
    // Passive perks add damage, crits and extra strikes.
    const perk = this.perkMods(mode);
    this._perkCtx = perk;
    // Monster armour shrugs off a share of each hit (see armourOf); hitting its
    // weakness gets past half of it, and gear's Armour pierce cancels it first,
    // any pierce left over adding damage. Boss damage from gear stacks with the perk's.
    // A dual wielder's hands each use their own weapon's stats (this._hand, see
    // Equipment.bonuses), so the gear-driven part is worked out per hand.
    const armour = armourOf(npc.def, { champion: npc.champion, fightLevel: this.fightLevel() });
    const cracks = shatterPierce(npc, this.tickCount) * bossBreakMult(npc.def) + BossParts.brokenPierce(npc);
    const study = this.learning.perks();
    const gearM = (g, pierce = 0) => armourMult(armour, g.pierce + cracks + this.buffMod('pierce') + Ench.glyphMod(this, 'sunder') + pierce, weak)
      * (1 + (perk.dmg || 0) + study.dmg +   // English mastery: Eloquence
        ((npc.def.boss || npc.champion) ? (perk.boss || 0) + g.bossDmg / 100 : (g.mobDmg || 0) / 100))   // Cooking's perk: normal monsters
      // Physical damage bonus % (atkPct) boosts melee, ranged and whips; Magic bonus % boosts spells.
      * (1 + (mode === 'magic' ? g.magPct : g.atkPct) / 100);
    const gb = this.equipment.bonuses(this._hand);
    dmgM *= 1 + (this.attrs[attrForMode(mode)] || 0) * DMG_PER_POINT;   // Strength / Intelligence / Dexterity
    dmgM *= 1 + this.buffMod('dmg');   // a class buff
    if (perk.hurt) dmgM *= 1 + perk.hurt * (1 - this.player.hp / this.maxHp());   // the more hurt, the harder (No Pain, No Gain)
    if (this.onSlayerTask(npc)) dmgM *= 1 + this.slayerBonus().dmg / 100;   // Slayer: hit task monsters harder
    dmgM *= Culling.masteryDamage(this, npc).mult;   // codex mastery of its species and race
    dmgM *= Mercs.merchantPower(this);   // the strongest class (see mercenary.js)
    dmgM *= 1 + openWoundStacks(npc, this.tickCount) * OPEN_WOUNDS.per;   // a Brawler's Open Wounds on the foe
    dmgM *= Monk.chiPower(this);   // a Monk's Chi (both hands)
    dmgM *= Zealot.fervour(this) * Priest.smite(this, npc);   // a Zealot's Fervour, a Priest smiting the unholy
    dmgM *= 1 + hexStacks(npc, this.tickCount) * ELEMENTS.dark.hex.per / 100;   // Dark's Hex on the foe (every style)
    if (npc.sunderUntil > this.tickCount) dmgM *= 1 + (npc.sunder || 0) * bossBreakMult(npc.def);   // armour broken by a skill
    // A boss's armour type: blunt weapons crack plate, wards soak spells, light blows glance off a thick hide.
    const rawBeats = this.rawAttackInterval(spell, mode);
    const armourType = bossTypeOf(npc.def);
    if (armourType) dmgM *= bossTypeDmgMult(npc.def, { mode,
      weaponType: armourType.blunt && mode === 'melee' ? this.weaponType() : null,
      interval: armourType.glance ? rawBeats : 0,
    });
    dmgM *= CLASS_POWER;   // every class 20% stronger
    dmgM *= classDamageFactor(this, mode, npc.def);
    // Both hands share the recovery. A special replaces the normal swing.
    // Class abilities keep their own coefficients and use the stronger
    // basic attack as the reference for their existing damage floor.
    const sharedM = dmgM * autoAttackPower(rawBeats, this.baseAttackInterval(spell, mode));
    if (!ab) dmgM = sharedM;
    const mainPassive = this.signatureBonus(npc, 'main', armour, weak);
    const spellPierce = ELEMENTS[this._castElement]?.pierce || 0;
    const basicPierce = (mainPassive?.pierce || 0) + spellPierce;
    const mainGear = gearM(gb, basicPierce), mainPower = 1 + (mainPassive?.damage || 0);
    const basicDmgM = sharedM * (mainGear * mainPower);
    const activePierce = (ab?.pierce || 0) + (signature?.pierce || 0);
    dmgM *= abM * (activePierce ? gearM(gb, basicPierce + activePierce) : mainGear) * mainPower;
    // Roll once per attack. A spell pays for one cast and echoes its damage.
    const extra = rollExtraStrikes(extraStrikeBonus(perk.extra, gb.extra));
    dmgM *= ultimateHitScale(ab, extra);
    const echoes = mode === 'magic' ? extra : 0;
    const hits = mode === 'magic' ? 1 : Math.max(spec?.hits || 1, ab?.hits || 1) + extra;
    const guaranteed = !!(ab?.guaranteed || signature?.guaranteed);
    const heal = (spec ? spec.heal || 0 : 0) || (ab ? ab.lifesteal || 0 : 0);
    // Class ability extras: a wider cleave, a stun once the hit
    // lands, a brace afterwards, and (Merchant) A-Worthlings called up.
    this._abCleave = ab?.cleave || 1;
    this._abStun = ab?.stun && mode !== 'dance' ? ab.stun : 0;   // the Dancer's whip handles its own stun
    this._abRider = ab && (ab.bleed || ab.sunder || ab.holyfire) ? ab : null;   // a bleed, armour break or holy fire once the blow lands
    this._signatureHit = signature && (signature.bleed || signature.sunder || signature.holyfire || (mode !== 'dance' && signature.stun))
      ? { target: npc, rider: signature, stun: mode === 'dance' ? 0 : signature.stun || 0 } : null;
    if (ab?.guard) {
      if (!(this.braceTicks > 0)) this.braceCounter = 0;
      if (ab.guard >= this.braceTicks) { this.braceTicks = ab.guard; this.braceAbility = ab.id; }
    }
    if (ab?.summon && this.jobClass === 'merchant') for (let k = 0; k < ab.summon; k++) Mercs.spawnFollower(this);
    if (spec) {
      this.msg(`Special attack: ${spec.name}!`, 'combat');
      this.spawnSparkle(this.player, '#ffd24a', 12);
      if (!ab) this.bus.emit('sfx', 'ability:special');
    }
    if (ab) {
      this.msg(`Ability: ${ab.name}!`, 'combat');
      this.bus.emit('sfx', ab.tier === 'ultimate' ? 'ability:ultimate' : 'ability:attack');
    }
    if (weak) this.spawnSparkle(npc, '#9affd0', 6);
    if (race === 'strong') this.spawnSparkle(npc, '#ffd24a', 5);
    // Say it once per foe: an "Effective!" pop the first time your weapon bites, or "Resisted".
    if (race && npc._raceSaid !== race + (this._castElement || '')) {
      npc._raceSaid = race + (this._castElement || '');
      const el = this._castElement ? `${ELEMENTS[this._castElement].name}: ` : '';
      this.addHitsplat(npc, 0, { text: el + (race === 'strong' ? 'Effective!' : 'Resisted') });
    }
    const lvl = mode === 'ranged' ? this.skills.ranged : mode === 'magic' ? this.skills.magic : mode === 'dance' ? this.skills.agility : this.skills.attack;
    // A guaranteed crit raises the minimum to 100% and keeps earned overflow.
    const critRest = (perk.crit || 0) + study.crit + this.buffMod('crit') + this.prayerCrit() + Ench.glyphMod(this, 'precision')   // Precision glyphs
      + (mode === 'magic' ? (this.attrs.int || 0) * CRIT_PER_INT : 0)   // Intelligence
      + (this._castElement ? ELEMENTS[this._castElement].crit || 0 : 0);   // Wind's Gale
    const naturalCrit = critChance(lvl, gb.crit) + critRest + (mainPassive?.crit || 0);
    const critCh = ab?.crit || signature?.crit ? Math.max(1, naturalCrit) : naturalCrit;
    this._abAoe = ab?.aoe || 0;   // an ultimate's area: everything this close to the target is hit too
    // ...or this close to the spot an aimed one was aimed at (aimSkillAt), if it
    // was aimed lately; a spot is used once.
    const spot = ab?.groundAim && this._aimSpot?.id === ab.id && this.tickCount - this._aimSpot.tick <= 12 ? this._aimSpot : null;
    this._abAoeAt = ab?.smoke ? this.classField : spot;
    if (ab) this._aimSpot = null;
    this._sigAoe = signature?.aoe || 0;
    // Ordinary weapon Specials also replace the normal shot or swing effect.
    // Keep the visual identity out of damage, and let an ability sharing the
    // strike own the single cast and impact pair.
    noteAbility(this, ab || signature || (spec && {
      id: 'weapon_special', tier: 'special', name: spec.name, hits: spec.hits,
    }), npc, spot);
    // A dual wielder's off-hand blow: its own weapon's damage stats and crit
    // chance, everything shared, but none of the special attack's or ability's boosts.
    let off = null;
    if ((mode === 'melee' || mode === 'ranged') && this.equipment.isDualWielding()) {
      const go = this.equipment.bonuses('off');
      // ...and its own weapon's race match-up when it is another type (a Monk's gloves drive out spirits and demons).
      const offType = weaponTypeOf(this.equipment.get('shield'));
      const offRace = this._castElement || offType === this.weaponType() ? race : matchup(offType, raceOf(npc.def, npc.npcId));
      const offPassive = this.signatureBonus(npc, 'off', armour, weak);
      off = { dmgM: sharedM * (raceM(offRace) / raceM(race)) * gearM(go, offPassive?.pierce) * (1 + (offPassive?.damage || 0)),
        critCh: critChance(lvl, go.crit) + critRest + (offPassive?.crit || 0) };
    }
    return { dmgM, basicDmgM, hits, echoes, guaranteed, heal, spec, ability: ab, weak, race, critCh, off };
  }

  /** The type of the weapon in hand ('dagger', 'longbow', ...), or null bare-handed. */
  weaponType() {
    const w = this.equipment.get('weapon');
    return (w && getItem(w).equip?.weaponType) || null;
  }

  /** How the weapon in hand fares against this foe's race: 'strong', 'weak' or null. */
  raceMatchup(npc) {
    // Spells are judged by their element (fire, water...) rather than by the staff.
    if (this._castElement) return elementMatchup(this._castElement, raceOf(npc.def, npc.npcId));
    return matchup(this.weaponType(), raceOf(npc.def, npc.npcId));
  }

  /** Weapon and spell timing before haste or recovery. */
  baseAttackInterval(spell = null, mode = this.combatMode()) {
    const ws = this.equipment.weaponSpeed(false);
    if (mode !== 'magic') return ws;
    const sp = spell || classSpell(this.jobClass, this.player.spell);
    return ws * 0.5 * (ELEMENTS[sp.element]?.castSpeed || 1);
  }

  /** Weapon and spell timing after haste, for armour and boss matchups. */
  rawAttackInterval(spell = null, mode = this.combatMode(), base = this.baseAttackInterval(spell, mode)) {
    // A class buff's attack speed and Agility's speed bonus, on top of gear.
    const speed = (1 + this.buffMod('haste') / 100) * (1 + this.agilityAttackSpeed() / 100)
      * (1 + (this.attrs?.dex || 0) * SPEED_PER_DEX / 100)
      * (1 + (this.perkMods().haste || 0))
      * (1 + Ench.glyphMod(this, 'gale') / 100);
    return base * (this.equipment.hasteMult?.() ?? 1) / speed;
  }

  /** Actual player attack interval, in combat beats. */
  attackInterval(spell = null) {
    const mode = this.combatMode(), base = this.baseAttackInterval(spell, mode);
    return pacedAttackBeats(this.rawAttackInterval(spell, mode, base), base);
  }

  _resetCooldown(speed) {
    const p = this.player;
    // Leave even a due basic ready. Only a real weapon cycle spends it.
    if (this._extraStrike) return;
    p.attackCooldown = Math.max(-1, Math.min(0, p.attackCooldown || 0)) + speed;
  }

  _critHit(dmg, critCh) {
    // Keep the visual tier separate from the damage bonus. A large ordinary
    // crit still uses the ordinary hit effect.
    this._pendingCrit = 0;
    this._aoeCritCh = critCh;   // area hits that follow roll their own crits at this chance
    if (dmg > 0 && Math.random() < critCh) {
      const mult = Math.random() < MEGA_CRIT_CHANCE ? MEGA_CRIT_MULT : CRIT_MULT;
      this._pendingCrit = mult;
      const factor = critMultiplier(mult, critCh, this.equipment.bonuses(this._hand).critDmg + this.buffMod('critDmg'));
      return { dmg: Math.max(dmg + 1, Math.round(dmg * factor)), crit: true, mult };
    }
    return { dmg, crit: false, mult: 1 };
  }

  /** An area hit (cleave, splash, ricochet) rolls its own crit at the main
   *  attack's crit chance: returns the damage and the hitsplat's ×2 / ×4 tag. */
  _aoeCrit(dmg, area = true, chance = this._aoeCritCh || 0) {
    // Farming's perk: area hits land harder (not a damage-over-time tick).
    const aoe = area && dmg > 0 ? this.equipment.bonuses().aoe || 0 : 0;
    if (aoe) dmg = Math.max(1, Math.round(dmg * (1 + aoe / 100)));
    if (dmg > 0 && Math.random() < chance) {
      const mult = Math.random() < MEGA_CRIT_CHANCE ? MEGA_CRIT_MULT : CRIT_MULT;
      const factor = critMultiplier(mult, chance, this.equipment.bonuses().critDmg + this.buffMod('critDmg'));
      return { dmg: Math.max(dmg + 1, Math.round(dmg * factor)), critX: mult };
    }
    return { dmg, critX: 0 };
  }

  // Preview only. The real attack records each new aggressor in _aoeSpares.
  _autoSplashRoom() {
    if (this.player.hp < this.maxHp() * CROWD_HURT) return 0;
    let room = CROWD_BASE + Math.floor(this.skills.hitpoints / CROWD_PER_LIFE);
    for (const n of this.nearbyNpcs()) if (n.alive && n.target === this.player && --room <= 0) return 0;
    return room;
  }

  /** Area hits (cleave, splash, ricochet, sweeps, pierces) leave alone any boss
   *  that isn't already fighting you: a stray share of a hit on a monster beside
   *  it would wake a boss you never chose to fight (or that auto battle judged
   *  too strong), and it would then hunt you down. */
  _aoeSpares(o) {
    if (o.target === this.player || (o.townRaid && this.townRaid)) return false;
    // A champion, or a monster far above your level, isn't dragged in either:
    // a new character's cleave into a starter pack used to wake its level 59
    // Dire and level 111 Elder packmates, which then killed them.
    if (o.def.fixed || o.def.boss || o.champion || this._farAbove(o)) return true;
    // Nor does it wake more of the crowd once enough are on you already (see
    // CROWD_BASE), or while you're hurt (CROWD_HURT): in the first minute a
    // cleave into MacRitchie's packed camps used to pull in fifteen at once,
    // which killed a new character.
    const p = this.player;
    if (p.hp < this.maxHp() * CROWD_HURT) return true;
    // Counted once a tick, plus whatever this tick's area hits have woken since:
    // counting once a tick alone let one ultimate or cleave wake a whole camp.
    if (!this._crowd || this._crowd.tick !== this.tickCount) {
      let n = 0;
      for (const x of this.nearbyNpcs()) if (x.alive && x.target === p) n++;
      this._crowd = { tick: this.tickCount, n, woken: new Set() };
    }
    const c = this._crowd;
    let crowd = c.n;
    for (const x of c.woken) if (x.target === p) crowd++;   // let through earlier this tick, and hit since
    if (crowd >= CROWD_BASE + Math.floor(this.skills.hitpoints / CROWD_PER_LIFE)) return true;
    c.woken.add(o);
    return false;
  }

  /** Is this monster far above your fight level (see FAR_ABOVE_LEVELS)? */
  _farAbove(n, cl = this.fightLevel()) {
    return (n.def.level || 1) > cl + Math.max(Math.min(FAR_ABOVE_LEVELS, Math.round(cl / 2)), Math.round(cl / 4));
  }

  /** Would auto battle take on this champion that isn't fighting you yet? Only
   *  when a rough time-to-kill says it's a short fight you'd survive. */
  _autoChampionOk(n) {
    const t = this._autoFightTimes(n);
    if (!t || t.myTime > CHAMPION_HUNT_SECS) return false;
    // You'd survive it counting everything already hitting you too: a Lancer
    // with seven monsters on it used to turn to a 15,000-life champion and die.
    let dps = t.theirDps;
    for (const x of this.nearbyNpcs()) if (x !== n && x.alive && x.target === this.player) dps += this._autoFightTimes(x)?.theirDps || 0;
    if (this.maxHp() / Math.max(0.01, dps) < CHAMPION_SAFE_SECS) return false;
    // Casters and archers must also carry the runes or arrows for the whole
    // fight, with plenty to spare (the estimate is hopeful): running dry
    // halfway strands you beside a champion with auto battle switched off.
    const need = t.attacks * CHAMPION_AMMO_SPARE;
    if (t.spell) {
      const free = this.freeRune();
      return Object.entries(t.spell.runes).every(([id, q]) => id === free || this.inventory.count(id) >= need * q);
    }
    const wpn = getItem(this.equipment.get('weapon') || 'coins').equip;
    if (this.combatMode() === 'ranged' && !wpn?.noAmmo && !wpn?.coins) {
      // Every shot uses an arrow, and none come back until the champion falls.
      return this._arrowsLeft() >= need;
    }
    return true;
  }

  _applyPlayerHit(npc, dmg, opts = {}) {
    const counter = this.armedCounter;
    if (counter && dmg > 0 && !opts.aoe && this._hand !== 'off') dmg = counterDamage(this, npc, dmg);
    const eliteHit = dmg > 0 && !opts.aoe && (npc.def.boss || npc.champion);
    const aim = eliteHit && BossParts.aimedStrike(this, npc, counter && !this.armedCounter);
    const breach = eliteHit && BossParts.directBonus(npc);
    if (breach) dmg = Math.round(dmg * (100 + breach) / 100);
    if (dmg > 0 && npc.mechOpeningUntil > this.tickCount) dmg = Math.max(1, Math.round(dmg * npc.mechOpeningDamage));
    // An evasive boss slips your blows: slow swings do less to it than quick
    // attacks (combat.js bossGrazeMult). Every blow still lands in full view,
    // with no roll and no "Grazed" label: it used to roll a graze on 15-45% of
    // blows, which read as a miss (the owner's call: attacks never miss).
    const slip = dmg > 0 && !opts.aoe && bossTypeOf(npc.def)?.graze
      ? bossGrazeMult(npc.def, this.rawAttackInterval(this._castingSpell)) : 1;
    if (slip < 1) dmg = Math.max(1, Math.round(dmg * slip));
    if (this.awakeningSignature && dmg > 0 && !opts.aoe)
      dmg = signatureHit(this, npc, dmg, this._pendingCrit > 0);
    if (npc.arenaGhost && dmg > 0) dmg = npc.arenaGhost.direct(dmg);
    if (this._hand !== 'off' && !opts.aoe) landClassSkill(this, npc, dmg);
    // Brawler: each blow adds an Open Wound (more damage taken), up to 30 stacks.
    if (dmg > 0 && this.jobClass === 'brawler') {
      const now = this.playMs || 0, had = openWoundStacks(npc, this.tickCount);
      const n = now >= (npc._openWoundNext || 0) ? Math.min(OPEN_WOUNDS.max, had + 1) : had;
      if (n > had) npc._openWoundNext = now + OPEN_WOUNDS.everyMs;
      npc.openWounds = n; npc.openWoundsAt = this.tickCount;   // any blow keeps the wounds open
      if (n % 10 === 0 && npc._openWoundsSaid !== n) { npc._openWoundsSaid = n; this.addHitsplat(npc, 0, { text: `Open wounds ×${n}` }); }
    }
    if (dmg > 0 && !opts.aoe) Monk.onHit(this);   // a Monk's blows build Chi
    let rider = null;
    if (dmg > 0) {
      // A signature rider is earned once by a direct hit on the primary target.
      const signature = !opts.aoe && this._hand !== 'off' && this._signatureHit?.target === npc ? this._signatureHit : null;
      if (signature) this._signatureHit = null;
      const stun = Math.max(this._abStun || 0, signature?.stun || 0);
      if (stun) { this._abStun = 0; this._stunFoe(npc, stun * 2); }
      if (!opts.aoe && (this._abRider || signature)) {
        const ab = this._abRider, spec = signature?.rider;
        this._abRider = null;
        // A class ability and a signature can trigger together. A shared
        // condition takes the stronger rider, using one stack for the blow.
        rider = ab && spec ? {
          bleed: Math.max(ab.bleed || 0, spec.bleed || 0),
          holyfire: Math.max(ab.holyfire || 0, spec.holyfire || 0),
          sunder: Math.max(ab.sunder || 0, spec.sunder || 0),
        } : ab || spec;
      }
    }
    // A crit rolled just before this hit: show it as a big red ×2 / ×4 number.
    if (this._pendingCrit && dmg > 0) {
      opts = { ...opts, critX: this._pendingCrit };
      // Brawlers (claw fighters) rake the foe: three bloody swipe marks across it on every crit.
      if (!this._instantSkill && this.jobClass === 'brawler') this.effects.push({ type: 'swipe', jobClass: this.jobClass, entity: npc, mega: this._pendingCrit >= 4, ang: (Math.random() - 0.5) * 0.5, life: 520, maxLife: 520 });
    }
    const wasCrit = this._pendingCrit > 0 && dmg > 0;
    this._pendingCrit = 0;
    // At most a tenth of your life a tick in all, not a tenth a hit: an Archer's
    // volley (a dozen arrows a tick) was burnt back a dozen times and died from full life.
    if (npc.reflectTicks > 0 && this._reflectTick !== this.tickCount) { this._reflectTick = this.tickCount; this._reflectLeft = Math.ceil(this.maxHp() * 0.1); }
    if (npc.reflectTicks > 0 && dmg > 0 && this.player.alive && this._reflectLeft > 0) {
      const back = Math.min(this.player.hp, Math.max(1, Math.round(dmg * (npc.reflectFrac || 0.2))), this._reflectLeft);
      this._reflectLeft -= back;
      this.player.takeDamage(back);
      this.addHitsplat(this.player, back, { tint: '#f5b82e', attacker: npc, move: 'Reflection', cause: 'reflect' });
      this.bus.emit('hp');
      if (this.player.hp <= 0) this.playerDeath();
    }
    if (aim) BossParts.strikePart(this, npc, dmg, aim, opts.strike || opts.skillShot);
    dmg = this._damageFoeFromAttack(npc, dmg);
    // Resolve profession follow-ups against the life left after the main
    // hit. The normal attack cleanup still owns the kill and its rewards.
    const professionPull = dmg > 0 && !opts.aoe && this._hand !== 'off' && professionHit(this, npc, dmg);
    if (dmg > 0 && !opts.aoe && this._hand !== 'off' && this._classStrike?.npc === npc) {
      const { ab, land } = this._classStrike;
      this._classStrike = null;
      if (this.player.alive) land(this, npc, dmg, ab);
    }
    if (dmg > 0 && !opts.aoe && npc.hp > 0) {
      this._woundFoe(npc, dmg);
      if (rider) this._applyRider(npc, dmg, rider);
    }
    // Lifesteal from gear: heal a share of the damage dealt.
    // Lifesteal heals in your own life's units: a hit on a big monster counts at its real size.
    const realDmg = dmg * (npc.def?.hpScale || 1);
    const ls = dmg > 0 ? this.equipment.bonuses(this._hand).lifesteal + this.buffMod('lifesteal') * 100   // the striking hand's weapon's own
      + Priest.spellLifesteal(this) : 0;   // and a Priest's spells heal a little
    if (ls && this.player.alive && this.player.hp < this.maxHp()) {
      this.player.hp = Math.min(this.maxHp(), this.player.hp + Math.max(1, Math.round(realDmg * ls / 100)));
      this.bus.emit('hp');
    }
    if (dmg > 0 && !opts.aoe) Ench.onPlayerHit(this, npc, dmg);   // a glyph's burn, chill or spark (enchanting.js)
    const perk = this._perkCtx;
    if (perk && dmg > 0) {
      this._lastHitDmg = dmg;
      if (perk.lifesteal) { const p = this.player; const heal = Math.max(1, Math.round(realDmg * perk.lifesteal)); if (p.hp < this.maxHp()) { p.hp = Math.min(this.maxHp(), p.hp + heal); this.bus.emit('hp'); } }
      if (perk.stun && npc.hp > 0 && Math.random() < perk.stun) this._stunFoe(npc, 3);
    }
    if (dmg > 0) this._knock(npc, this.player, (opts.reel || professionPull) && reelIn(this, npc));
    // Effective blows land in gold, resisted ones in grey (unless something else tints them).
    const rm = dmg > 0 && !opts.tint ? this.raceMatchup(npc) : null;
    if (rm) opts = { ...opts, tint: rm === 'strong' ? '#f5b82e' : '#9aa3b2' };
    if (dmg > 0 && !opts.aoe && this._hitMode && weaknessOf(npc.def) === this._hitMode) opts = { ...opts, weak: true };   // a "weak!" tag on the number
    // A volley (_combatBeat) is several real hits in one: its number counts them all.
    this.addHitsplat(npc, dmg, opts);
    if (dmg > 0) {
      const sound = impactCue(npc.def, npc.npcId, wasCrit);
      const shot = opts.strike?.shot ?? opts.skillShot;
      if (shot?.kind === 'bullet') shot.contactSound = sound;
      else this.bus.emit('sfx', sound, npc);
      this._hitAdrenaline(wasCrit);
    }
  }
  _postAttack(npc, echoes = 0, strike = null) {
    const perk = this._perkCtx;
    if (perk && this._lastHitDmg > 0) {
      if (echoes && npc.hp > 0) {
        const d = this._lastHitDmg;
        for (let i = 0; i < echoes && npc.hp > 0; i++) {
          const landedDamage = this._damageFoeFromAttack(npc, d);
          this.addHitsplat(npc, landedDamage, { tint: '#9a52ad', strike });
        }
        this.spawnSparkle(npc, '#c890f0', 6);
        delegatedQuip(this, npc);
      }
      // Cleave / Multishot / Chain Spell / Spin: a share of the hit lands on another monster nearby.
      if (perk.splash && Math.random() < perk.splash) this._perkSplash(npc, Math.max(1, Math.round(this._lastHitDmg * 0.6)));
    }
    this._lastHitDmg = 0;
    this._perkCtx = null;
    this._signatureHit = null;
    this._classStrike = null;
    if (!npc.target) npc.target = this.player; // provoke retaliation
    if (npc.hp <= 0) {
      if (npc.alive) this.killNpc(npc);
      this.player.clearAction();
    }
  }

  /** A monster is winding up a heavy blow — flash a warning the player can react to. */
  npcTelegraph(npc) {
    this.spawnSparkle(npc, '#ff5a5a', 8);
    this.bus.emit('sfx', 'ability:windup');
    if (npc.champion || (npc.def.level || 0) >= 30) this.msg(`${npc.name} is winding up a heavy attack — Brace yourself!`, 'combat');
  }

  /** Every shot uses up a loaded arrow, counted on the monster it was shot
   *  at: some come back when it dies (_recoverArrows). An emptied ammo slot reloads from the pack's best arrows. */
  _spendArrow(npc = null) {
    const id = this._loadedArrow();
    if (!id) return;
    if (npc) { npc.arrowsIn ||= {}; npc.arrowsIn[id] = (npc.arrowsIn[id] || 0) + 1; }
    if (this.equipment.changeAmmo(-1) <= 0) Rounds.reloadAmmo(this, 'arrow');
  }

  /** The arrows loaded in the ammo slot (their id), or null. */
  _loadedArrow() {
    const a = this.equipment.ammo;
    return a?.qty > 0 && Rounds.isArrow(a.id) ? a.id : null;
  }
  /** The arrow a bow fires next: the loaded stack, else the best in the pack
   *  (it loads on the first shot); null with none at all. */
  _arrowInUse() { return this._loadedArrow() || this.inventory.slotAt(this._bestAmmoIdx())?.id || null; }
  /** Every arrow you carry, loaded and in the pack. */
  _arrowsLeft() {
    return (this._loadedArrow() ? this.equipment.ammo.qty : 0)
      + this.inventory.slots.reduce((n, slot) => n + (slot && Rounds.isArrow(slot.id) ? slot.qty : 0), 0);
  }

  /** Arrow recovery: ARROW_RECOVERY of the arrows shot into a monster (each
   *  kind rounded up or down at random, so exactly that share on average) join
   *  its drop pile when it dies, and fly in with the loot: into the ammo slot
   *  when it holds the same arrows, else into the pack. */
  _recoverArrows(npc) {
    const shot = npc.arrowsIn;
    if (!shot) return;
    npc.arrowsIn = undefined;
    const back = [];
    for (const [id, n] of Object.entries(shot)) {
      const q = Math.floor(n * ARROW_RECOVERY + Math.random());
      if (q > 0) back.push([id, q]);
    }
    if (back.length) this._autoLoot(back, npc.x, npc.y, true);
  }

  /** Out of arrows or runes: say so once in a while, not on every retaliation. */
  _outOfAmmo(text) {
    if (this.tickCount - (this._ammoSaidAt ?? -99) < 15) return;
    this._ammoSaidAt = this.tickCount;
    this.msg(text);
  }

  /** The Dancer's whip: a lash that reaches 3 tiles. Landed lashes build Rhythm
   *  (more damage per stack); a miss or a pause lets it fade. Sweeping abilities
   *  lash every monster within reach, and Crack stuns. */
  _danceAttack(npc) {
    const p = this.player, style = p.danceStyle;
    const pm = this.prayerMult();
    const mods = this._offensiveMods(npc, 'dance');
    const fancy = mods.spec || mods.ability;
    this._swingToward(p, npc, mods.ability?.id, false, mods.ability?.hits);
    this.bus.emit('sfx', `atk:${this.weaponType() || 'whip'}`);
    const range = this.attackRange();
    const targets = mods.ability?.sweep
      ? [npc, ...this._actionNpcs(p.x, p.y, range).filter((n) => n !== npc && n.alive && n.attackable && takesSecondaryHit(n) && n.hp > 0 && chebyshev(p.x, p.y, n.x, n.y) <= range && !this._aoeSpares(n))]
      : [npc];
    let total = 0, raw = 0;   // raw: the main target's damage before crits, for the ricochet
    for (const t of targets) {
      const { max } = playerDanceVsNpc(this.skills, this.equipment, style, t.def, this.danceRhythm);
      this._lash(t, fancy ? '#ffd24a' : '#ff8ac0');
      const baseMax = max * pm.str;
      const effMax = Math.max(1, Math.round(baseMax * mods.dmgM));
      const boost = this._skillDamageBoost(mods, baseMax, effMax);
      for (let i = 0; i < mods.hits && t.hp > 0; i++) {
        let dmg = activeStrikeDamage((mods.guaranteed ? rollGuaranteed(effMax) : rollHit(effMax)) + boost, mods);
        if (t === npc) raw += dmg;
        const c = this._critHit(dmg, mods.critCh); dmg = c.dmg;
        this._applyPlayerHit(t, dmg, { crit: dmg > 0 && (c.crit || fancy || dmg >= effMax) });
        if (dmg > 0) {
          this.spawnHitSparks(t, (c.crit || fancy) ? '#ffd24a' : '#ffb0d8');
          grantDamageXp(this, t, combatXpDance(style, dmg));
          this.danceRhythm = Math.min(RHYTHM_MAX, this.danceRhythm + 1);
        } else if (t === npc) this.danceRhythm = 0;
        total += dmg;
      }
      const signatureStun = t === npc && raw > 0 && mods.spec?.signature ? mods.spec.stun || 0 : 0;
      const stun = Math.max(mods.ability?.stun || 0, signatureStun);
      if (stun && t.hp > 0) this._stunFoe(t, stun * 2);
      if (!t.target) t.target = p;
      if (t !== npc && t.hp <= 0) this.killNpc(t);
    }
    // A whip that lands ricochets on from the target to the monsters near it
    // (a sweep already lashes everyone in reach, so it doesn't bounce).
    if (raw > 0 && !mods.ability?.sweep) this._whipRicochet(npc, raw, mods.ability?.chain, mods.ability?.stun);
    this._abilityAoe(npc, raw, 'dance', raw, mods.ability?.sweep ? targets : null);
    if (mods.ability?.rhythm) this.danceRhythm = Math.min(RHYTHM_MAX, this.danceRhythm + mods.ability.rhythm);
    this._danceHitTick = this.tickCount;
    if (this.danceRhythm >= RHYTHM_MAX && total > 0) this.spawnSparkle(p, '#ff8ac0', 4);
    if (mods.heal && total > 0) { p.hp = Math.min(this.maxHp(), p.hp + Math.round(total * mods.heal * (npc.def?.hpScale || 1))); this.bus.emit('hp'); }
    this._resetCooldown(this.attackInterval());
    this.bus.emit('rhythm');
    this._postAttack(npc);
  }

  /** A sniper round goes straight through: every monster on the line from you
   *  through the target, up to RIFLE_PIERCE_TILES tiles past it, takes the same
   *  hit (rolling its own crit), with Ranged XP. */
  _riflePierce(target, raw, style, shotDelay = 0, roundId = null, follows = null) {
    const p = this.player;
    const dx = target.x - p.x, dy = target.y - p.y, len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const m = this.combatXpMult();
    // One visible continuation serves every contact. Give it a place on
    // the release clock before any of its splash numbers are scheduled.
    let shot = null;
    if (!this._instantSkill || follows) {
      const from = target.renderCenter(), life = 160;
      shot = { type: 'projectile', kind: 'bullet', jobClass: this.jobClass, gun: 'rifle', x: from.x, y: from.y - 8,
        attackSerial: p.attackSerial, shotDelay, roundId, landed: false, follows,
        ex: from.x + ux * RIFLE_PIERCE_TILES * TILE, ey: from.y - 8 + uy * RIFLE_PIERCE_TILES * TILE, color: '#fff2b0', life, maxLife: life, arc: 0 };
      this.effects.push(shot);
    }
    const reach = len + RIFLE_PIERCE_TILES + RIFLE_PIERCE_WIDTH + 1;   // nothing further from you is on the line
    for (const o of this._actionNpcs(p.x, p.y, reach)) {
      if (Math.abs(o.x - p.x) > reach || Math.abs(o.y - p.y) > reach) continue;
      if (o === target || !o.alive || !o.attackable || o.ally || o.hp <= 0) continue;
      const ox = o.x - p.x, oy = o.y - p.y;
      const along = ox * ux + oy * uy;                // how far down the line
      const off = Math.abs(ox * uy - oy * ux);        // how far to the side of it
      if (along < len - RIFLE_PIERCE_WIDTH || along > len + RIFLE_PIERCE_TILES || off > RIFLE_PIERCE_WIDTH + 0.5) continue;
      if (this._aoeSpares(o)) continue;   // bosses aren't dragged in
      const c = this._aoeCrit(raw);
      const d = Math.min(o.hp, c.dmg);
      const landedDamage = this._damageFoeFromAttack(o, d);
      const strike = this._handStrike(o);
      if (strike) {
        strike.shot = shot;
        strike.contactMs = shot.maxLife * Math.max(0, along - len) / RIFLE_PIERCE_TILES;
      }
      this.addHitsplat(o, landedDamage, { aoe: true, tint: '#ffe28a', critX: c.critX, strike });
      this.spawnHitSparks(o, '#ffe28a', this.jobClass, strike);
      grantDamageXp(this, o, combatXpRanged(style, d), m);
      if (!o.target) o.target = p;
      if (o.hp <= 0) this.killNpc(o);
    }
  }

  /** A longbow arrow passes through its target into up to longbowPierceFoes()
   *  monsters lined up behind it (nearest first), each taking LONGBOW_PIERCE_SHARE
   *  of the shot (rolling its own crit, at least 1), with Ranged XP. */
  _longbowPierce(target, raw, style, ammo, shotDelay = 0, follows = null) {
    const p = this.player;
    const dx = target.x - p.x, dy = target.y - p.y, len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const hits = [];
    const reach = len + LONGBOW_PIERCE_TILES + LONGBOW_PIERCE_WIDTH + 1;   // nothing further from you is on the line
    for (const o of this._actionNpcs(p.x, p.y, reach)) {
      if (Math.abs(o.x - p.x) > reach || Math.abs(o.y - p.y) > reach) continue;
      if (o === target || !o.alive || !o.attackable || o.ally || !takesSecondaryHit(o) || o.hp <= 0) continue;
      const ox = o.x - p.x, oy = o.y - p.y;
      const along = ox * ux + oy * uy - len;          // how far past the target
      const off = Math.abs(ox * uy - oy * ux);        // how far to the side of the line
      if (along < 0.5 || along > LONGBOW_PIERCE_TILES + 0.5 || off > LONGBOW_PIERCE_WIDTH + 0.01) continue;
      if (this._aoeSpares(o)) continue;   // bosses aren't dragged in
      hits.push([along, o]);
    }
    if (!hits.length) return;
    hits.sort((a, b) => a[0] - b[0]);
    hits.length = Math.min(hits.length, longbowPierceFoes(this.skills.ranged));
    const m = this.combatXpMult();
    for (const [, o] of hits) {
      const c = this._aoeCrit(this._aoeShare(raw * LONGBOW_PIERCE_SHARE, target, o));
      const d = Math.min(o.hp, c.dmg);
      const landedDamage = this._damageFoeFromAttack(o, d);
      this.addHitsplat(o, landedDamage, { aoe: true, tint: '#d9c45a', critX: c.critX });
      grantDamageXp(this, o, combatXpRanged(style, d), m);
      if (!o.target) o.target = p;
      if (o.hp <= 0) this.killNpc(o);
    }
    // The arrow flies on from the target to the last foe it pierced.
    if (this._instantSkill && !follows) return;
    const from = target.renderCenter(), to = hits[hits.length - 1][1].renderCenter();
    const life = 120 + Math.hypot(to.x - from.x, to.y - from.y) / 0.8 + ARROW_CONTACT_MS;
    this.effects.push({ type: 'projectile', kind: 'arrow', jobClass: this.jobClass, x: from.x, y: from.y - 8, ex: to.x, ey: to.y - 8,
      attackSerial: p.attackSerial, shotDelay, follows,
      color: '#d9c45a', life, maxLife: life, contact: ARROW_CONTACT_MS, arc: 0, ammo, crit: false, gun: null });
  }

  /** The other foes a shortbow's spread fans into: up to `n` monsters within
   *  SHORTBOW_FAN_TILES of the target, nearest first, by the same rules as a
   *  longbow's pierce (bosses not already fighting you are left alone). */
  _shortbowFan(target, n) {
    const near = [];
    for (const o of this._actionNpcs(target.x, target.y, SHORTBOW_FAN_TILES)) {
      if (o === target || !o.alive || !o.attackable || o.ally || !takesSecondaryHit(o) || o.temporaryAlly || o.hp <= 0) continue;
      const d = chebyshev(o.x, o.y, target.x, target.y);
      if (d > SHORTBOW_FAN_TILES || this._aoeSpares(o)) continue;
      near.push([d, o]);
    }
    near.sort((a, b) => a[0] - b[0]);
    return near.slice(0, n).map((e) => e[1]);
  }

  // A shortbow skill can outlast its primary target. Choose a living
  // recipient for arrow recovery without retargeting the player's aim.
  _remainingVolleyTarget(target, fan) {
    const neighbour = fan.find(o => o.alive && o.hp > 0);
    if (neighbour) return neighbour;
    const radius = this._abAoe;
    if (!radius) return null;
    const at = this._abAoeAt || target;
    for (const o of this._actionNpcs(at.x, at.y, radius)) {
      if (o === target || !o.alive || !o.attackable || o.ally || o.temporaryAlly || o.hp <= 0) continue;
      if (chebyshev(at.x, at.y, o.x, o.y) <= radius && !this._aoeSpares(o)) return o;
    }
    return null;
  }

  /** A shortbow's fanned arrows: for each of the spreads, every foe in
   *  `fan` takes one extra arrow of SHORTBOW_FAN_SHARE of a full arrow (`fullMax`),
   *  rolling its own hit and crit, at least 1, with Ranged XP. */
  _fanArrows(target, fan, fanAmmo, fullMax, tint, shot, style, mods) {
    const p = this.player, m = this.combatXpMult();
    let first = true;
    for (const ammo of fanAmmo) {
      for (const o of fan) {
        if (!o.alive || o.hp <= 0) continue;
        const raw = Math.max(1, Math.round(rollHit(fullMax) * SHORTBOW_FAN_SHARE));
        const c = this._aoeCrit(this._aoeShare(activeStrikeDamage(raw, mods), target, o));
        const d = Math.min(o.hp, c.dmg);
        // One arrow per extra target for an instant volley, even when
        // the skill rolls several waves of damage against that target.
        const release = first && this._instantSkill && !this.skipPresentation && !this.backgroundProgress ? {} : null;
        this._projectile(o, tint, shot, 0, !!c.critX, { ammo, landed: first && d > 0, burst: 1 }, release);
        const landedDamage = this._damageFoeFromAttack(o, d);
        this.addHitsplat(o, landedDamage, { aoe: true, noMerge: true, tint: '#d9c45a', critX: c.critX });
        grantDamageXp(this, o, combatXpRanged(style, d), m);
        if (!o.target) o.target = p;
        if (o.hp <= 0) this.killNpc(o);
      }
      first = false;
    }
  }

  /** A casting rod's splash catches the closest foes around its hook. */
  _fisherSplash(target, at, raw, style) {
    const p = this.player, xp = this.combatXpMult(), splash = raw * FISHER_SPLASH_SHARE;
    const nearby = [];
    for (const o of this._actionNpcs(at.x, at.y, FISHER_SPLASH_TILES)) {
      if (o === target || !o.alive || !o.attackable || o.ally || !takesSecondaryHit(o) || o.hp <= 0) continue;
      const distance = chebyshev(o.x, o.y, at.x, at.y);
      if (distance <= FISHER_SPLASH_TILES) nearby.push({ o, distance });
    }
    nearby.sort((a, b) => a.distance - b.distance);
    let struck = 0;
    for (const { o } of nearby) {
      if (this._aoeSpares(o)) continue;
      const c = this._aoeCrit(this._aoeShare(splash, target, o));
      const d = Math.min(o.hp, c.dmg);
      const landedDamage = this._damageFoeFromAttack(o, d);
      if (reelIn(this, o)) this._knock(o, p, true);
      this.addHitsplat(o, landedDamage, { aoe: true, tint: '#7bd9e8', critX: c.critX });
      this.spawnHitSparks(o, '#b2e8ee');
      grantDamageXp(this, o, combatXpRanged(style, d), xp);
      if (!o.target) o.target = p;
      if (o.hp <= 0) this.killNpc(o);
      if (++struck === FISHER_SPLASH_FOES) break;
    }
  }

  /** Area abilities deal full damage. Signature areas spread 45% of the
   *  main hand's pre-crit damage wherever the class ability did not hit. */
  _abilityAoe(target, raw, mode, signatureRaw = raw, swept = null, quiz = null) {
    const ability = this._abAoe, signature = this._sigAoe;
    const at = this._abAoeAt || target;   // an aimed skill's spot, or the target
    this._abAoe = this._sigAoe = 0;
    this._abAoeAt = null;
    const radius = Math.max(ability || 0, signature || 0);
    if (!radius || raw <= 0) return;
    const p = this.player, m = this.combatXpMult();
    let papers = 0;
    // Smoke is centred on the caster. A simultaneous weapon Special
    // still splashes around the targeted enemy, even at long range.
    const smoke = at.kind === 'smoke';
    const search = smoke && signature ? Math.max(radius, chebyshev(at.x, at.y, target.x, target.y) + signature) : radius;
    for (const o of this._actionNpcs(at.x, at.y, search)) {
      if (o === target || !o.alive || !o.attackable || o.ally || o.hp <= 0) continue;
      const distance = chebyshev(o.x, o.y, at.x, at.y);
      const inArea = ability && (smoke ? this._inSmoke(o) : distance <= ability);
      const inSpecial = signature && (smoke ? chebyshev(o.x, o.y, target.x, target.y) : distance) <= signature;
      if ((!inArea && !inSpecial) || swept?.includes(o) || o.temporaryAlly) continue;
      if (this._aoeSpares(o)) continue;   // bosses aren't dragged in
      const damage = inArea ? raw : signatureRaw * 0.45;
      if (!(damage > 0)) continue;
      const c = this._aoeCrit(this._aoeShare(damage, target, o));
      const d = Math.min(o.hp, c.dmg);
      if (quiz && distance <= ability && d > 0 && papers < 3) {
        this._projectile(o, quiz.tint, 'quiz_paper', 0, false,
          { origin: quiz.origin, follows: quiz.shot, shotDelay: quiz.flight + papers++ * 35, landed: true }, {});
      }
      const landedDamage = this._damageFoeFromAttack(o, d);
      this.addHitsplat(o, landedDamage, { aoe: true, tint: '#ffb347', critX: c.critX });
      this.spawnHitSparks(o, '#ffd9a0');
      const xp = mode === 'ranged' ? combatXpRanged(p.style, d) : mode === 'magic'
        ? magicXp(d) : mode === 'dance' ? combatXpDance(p.danceStyle, d) : combatXp(p.style, d);
      grantDamageXp(this, o, xp, m);
      if (!o.target) o.target = p;
      if (o.hp <= 0) this.killNpc(o);
    }
    this.addShake(3, 200);
  }

  /** Whip ricochet: the lash snaps on from monster to monster (each within 3
   *  tiles of the last), 2 bounces normally and 3 at full Rhythm, each for 60%
   *  of the hit and rolling its own crit. Chain Crack bounces further and stuns. */
  _whipRicochet(from, raw, chain = 0, stun = 0) {
    const p = this.player;
    const bounces = chain || (DANCE_RICOCHET + (this.danceRhythm >= RHYTHM_MAX ? 1 : 0));
    const hit = new Set([from]);
    let prev = from;
    for (let k = 0; k < bounces; k++) {
      let next = null, bd = Infinity;
      for (const n of this._actionNpcs(prev.x, prev.y, 3)) {
        if (Math.abs(n.x - prev.x) > 3 || Math.abs(n.y - prev.y) > 3) continue;   // (out of reach: skip the rest)
        if (hit.has(n) || !n.alive || !n.attackable || n.ally || !takesSecondaryHit(n) || n.hp <= 0) continue;
        const d = chebyshev(n.x, n.y, prev.x, prev.y);
        if (d > 3 || d >= bd || this._aoeSpares(n)) continue;   // bosses aren't dragged in
        bd = d; next = n;
      }
      if (!next) break;
      hit.add(next);
      const c = this._aoeCrit(Math.max(1, Math.round(raw * RICOCHET_SHARE)));
      const d = Math.min(next.hp, c.dmg);
      this._lash(next, '#ff8ac0', prev);
      const landedDamage = this._damageFoeFromAttack(next, d);
      this.addHitsplat(next, landedDamage, { aoe: true, tint: '#ff8ac0', critX: c.critX });
      this.spawnHitSparks(next, '#ffb0d8');
      grantDamageXp(this, next, combatXpDance(p.danceStyle, d));
      if (stun && next.hp > 0) this._stunFoe(next, stun * 2);
      if (!next.target) next.target = p;
      if (next.hp <= 0) this.killNpc(next);
      prev = next;
    }
  }

  /** A share of a hit moved from one monster to another. Big monsters show
   *  their life (and the hits on them) in smaller numbers (hpScale), so the
   *  share is carried over at its real size, not in the first monster's numbers. */
  _aoeShare(dmg, from, to) {
    return Math.max(1, Math.round(dmg * (from?.def?.hpScale || 1) / (to?.def?.hpScale || 1)));
  }

  /** Melee cleave: the swing carries on into up to 3 other foes. It catches
   *  anything touching the target (the swing carries a tile past it) and
   *  anything crowding you (a sweep). Those already fighting you are hit first, then
   *  the closest to the target, so the share lands where the crowd actually is. */
  _cleave(target, dmg) {
    const type = this.weaponType();
    // A class ability can widen the sweep for this one hit.
    const share = Math.min(1, (CLEAVE_SHARE[type] || 0) * (this._abCleave || 1));
    this._abCleave = 1;
    if (!share) return;
    const p = this.player, reach = Math.max(1, this.attackRange());
    const style = CLEAVE_STYLE[type] || 'arc';
    // A spear's thrust runs in a line: from you through the target and up to
    // two tiles past it, a tile wide (the line's direction, in tiles).
    const vx = target.x - p.x, vy = target.y - p.y, vlen = Math.hypot(vx, vy) || 1;
    const caught = [];
    // Nothing further from you than the sweep can reach is ever caught (a
    // thrust's line, or reach and a tile past the target), so the hundreds of
    // monsters beyond it are passed over without the sums.
    const far = style === 'pierce' ? vlen + 4 : reach + (CLEAVE_WIDE[type]?.around || 1);
    for (const o of this._actionNpcs(p.x, p.y, far)) {
      if (Math.abs(o.x - p.x) > far || Math.abs(o.y - p.y) > far) continue;
      if (o === target || !o.alive || !o.attackable || o.ally || !takesSecondaryHit(o) || o.hp <= 0) continue;
      const dt = chebyshev(o.x, o.y, target.x, target.y), dp = chebyshev(o.x, o.y, p.x, p.y);
      if (style === 'pierce') {
        const ux = o.x - p.x, uy = o.y - p.y;
        const along = (ux * vx + uy * vy) / vlen, side = Math.abs(ux * vy - uy * vx) / vlen;
        if (along <= 0 || along > vlen + 2.5 || side > 0.75) continue;
        caught.push({ o, rank: along });   // nearest along the thrust first
        continue;
      }
      // Touching the target (the swing carries one tile past it), or crowding you.
      const wide = CLEAVE_WIDE[type]?.around || 1;
      if (!((dt <= wide && dp <= reach + wide) || dp <= wide)) continue;
      caught.push({ o, rank: (o.target === p ? 0 : 10) + dt });
    }
    caught.sort((a, b) => a.rank - b.rank);
    let n = 0;
    const hitFoes = [];
    for (const { o } of caught) {
      if (n >= (CLEAVE_WIDE[type]?.max || 3)) break;
      // Checked as each foe is hit, so the swing's own wakes count towards the crowd.
      if (this._aoeSpares(o)) continue;     // bosses aren't dragged in
      const c = this._aoeCrit(this._aoeShare(dmg * share, target, o));
      const d = Math.min(o.hp, c.dmg);
      const landedDamage = this._damageFoeFromAttack(o, d);
      // Cleave damage earns combat XP like any other hit.
      grantDamageXp(this, o, combatXp(this.player.style, d));
      this.addHitsplat(o, landedDamage, { aoe: true, tint: '#ffb347', critX: c.critX });
      this.spawnHitSparks(o, '#ffd9a0');
      hitFoes.push(o);
      if (!o.target) o.target = this.player;
      if (o.hp <= 0) this.killNpc(o);
      n++;
    }
    if (n) this._cleaveFx(style, target, hitFoes);
    return n;
  }

  /** The cleave's look for its weapon kind (see CLEAVE_STYLE): a thrust streak
   *  through the line, a wide arc swept around you, a shockwave slammed down on
   *  the target, a flurry of cuts on every foe caught, or a crescent slash. */
  _cleaveFx(style, target, foes) {
    if (this._instantSkill || this.player.vehicleRide) return;
    const pc = this.player.renderCenter(), tc = target.renderCenter();
    const pts = foes.map((o) => o.renderCenter());
    let ex = tc.x, ey = tc.y;
    if (style === 'pierce') {   // the streak runs on to the furthest foe it skewered
      for (const q of pts) if (Math.hypot(q.x - pc.x, q.y - pc.y) > Math.hypot(ex - pc.x, ey - pc.y)) { ex = q.x; ey = q.y; }
    }
    const reachPx = Math.max(TILE, ...[tc, ...pts].map((q) => Math.hypot(q.x - pc.x, q.y - pc.y)));
    this.effects.push({ type: 'cleave', style, jobClass: this.jobClass, x: pc.x, y: pc.y - 6, tx: tc.x, ty: tc.y - 6, ex, ey: ey - 6,
      r: reachPx, foes: pts.map((q) => ({ x: q.x, y: q.y - 6 })), color: '#ffb347',
      life: style === 'slam' ? 340 : 260, maxLife: style === 'slam' ? 340 : 260 });
    if (style === 'slam') this.addShake(2.5, 180);
  }

  _perkSplash(from, dmg, ricochet = null) {
    // The closest other foe within 3 tiles (one already fighting you wins a tie).
    let other = null, bd = Infinity;
    for (const n of this._actionNpcs(from.x, from.y, 4)) {
      if (Math.abs(n.x - from.x) > 4 || Math.abs(n.y - from.y) > 4) continue;   // (well out of it: skip the rest)
      if (n === from || !n.alive || !n.attackable || n.ally || !takesSecondaryHit(n) || n.hp <= 0) continue;
      const d = chebyshev(n.x, n.y, from.x, from.y) - (n.target === this.player ? 0.5 : 0);
      if (d > 3 || d >= bd || this._aoeSpares(n)) continue;
      bd = d; other = n;
    }
    if (!other) return;
    const c = this._aoeCrit(this._aoeShare(dmg, from, other)); dmg = Math.min(other.hp, c.dmg);
    if (ricochet && !this.skipPresentation && !this.backgroundProgress) {
      const { follows, roundId } = ricochet, end = other.renderCenter();
      this.effects.push({ type: 'projectile', kind: 'bullet', jobClass: this.jobClass, gun: 'pistol',
        attackSerial: this.player.attackSerial, shotDelay: follows.maxLife, follows, ricochet: true,
        x: follows.ex, y: follows.ey, ex: end.x, ey: end.y - 8, color: '#ffe28a', roundId,
        landed: true, crit: c.crit, life: 135, maxLife: 135, arc: 0 });
    }
    const landedDamage = this._damageFoeFromAttack(other, dmg);
    this.addHitsplat(other, landedDamage, { aoe: true, tint: '#f5b82e', critX: c.critX });
    this.spawnHitSparks(other, '#ffe89a');
    if (!other.target) other.target = this.player;
    if (other.hp <= 0) this.killNpc(other);
  }

  /** A whip crack: a wavy line from the hero's hand to the target. */
  _lash(npc, color, src = null) {
    if (this.skipPresentation || this._instantSkill) return;
    // From the hero's hand, or (a ricochet) from the last monster the whip hit.
    const from = (src || this.player).renderCenter(), to = npc.renderCenter();
    const off = src ? 0 : (to.x >= from.x ? 8 : -8);
    this.effects.push({ type: 'lash', jobClass: this.jobClass, x: from.x + off, y: from.y - (src ? 8 : 4), ex: to.x, ey: to.y - 8, color, life: 260, maxLife: 260 });
  }

  /** The backpack slot holding your strongest arrows (highest arrow strength),
   *  which load when the ammo slot runs dry; -1 when you have none. */
  _bestAmmoIdx() { return Rounds.bestAmmoIdx(this.inventory, 'arrow'); }   // rounds are for guns (rounds.js)

  _rangedAttack(npc) {
    // Guns, thrown weapons and profession tools do not use arrows.
    const wpn = getItem(this.equipment.get('weapon')).equip;
    const noAmmo = !!wpn.noAmmo;
    // A bow fires the arrows in the ammo slot; an empty slot (or one holding
    // rounds) loads the best arrows in the pack, as a gun reloads its rounds.
    if (!noAmmo) Rounds.reloadAmmo(this, 'arrow');
    const arrowId = noAmmo ? null : this._loadedArrow();
    if (!noAmmo && !arrowId) { this._outOfAmmo('You have no arrows left.'); this.player.clearAction(); return; }
    const gun = Rounds.GUN_TYPES.has(wpn.weaponType);
    if (gun) Rounds.reloadRounds(this);   // an empty ammo slot reloads from the pack
    // Guns add their loaded rounds to their own power (rounds.js); arrows
    // multiply a bow's hit instead (combat.js arrowShot).
    const [bowStr, arrowM] = noAmmo ? [0, 1] : arrowShot(getItem(arrowId));
    const arrowStr = noAmmo ? Rounds.gunShotStr(this.equipment, wpn) : bowStr;
    // A Merchant pays for each actual throw.
    if (wpn.coins) {
      const cost = Math.ceil(this.coinThrowCost());
      if (this.inventory.count('coins') < cost) { this._outOfAmmo(`You need ${cost} coins to throw.`); this.player.clearAction(); return; }
      this.inventory.remove('coins', cost);
    }
    // A Merchant's every throw may call up an A-Worthling (a mirror image).
    if (this.jobClass === 'merchant') Mercs.onMerchantAttack(this);
    const toolShot = RANGED_TOOL_SHOTS[wpn.weaponType];
    const shot = this._shotKind(wpn);
    // Guns play their report at the actual muzzle marker for each hand.
    const rifle = wpn.weaponType === 'rifle';
    const planted = wpn.weaponType === 'pistol' || rifle;
    if (!gun) this.bus.emit('sfx', `atk:${wpn.weaponType || 'shortbow'}`);
    const tint = toolShot?.tint || (wpn.coins ? '#f5b82e' : wpn.weaponType === 'pistol' ? '#ffe28a' : shot === 'shuriken' ? '#cfd8e6' : '#d9c45a');
    const style = this.player.rangedStyle;
    this._hand = 'main';   // dual pistols: each fires with its own stats (see _offHandBlow)
    const { max } = playerRangedVsNpc(this.skills, this.equipment, style, npc.def, arrowStr, 'main', arrowM);
    const pr = this.prayerMult().ranged;
    // Longbows fire half as often as shortbows but each arrow hits 60% harder.
    const baseMax = Math.round(max * pr * (wpn.weaponType === 'longbow' ? LONGBOW_DMG : wpn.weaponType === 'rifle' ? RIFLE_DMG : 1));
    const mods = this._offensiveMods(npc, 'ranged');
    const fancy = mods.spec || mods.ability;
    const fisherRod = this.jobClass === 'fisher' && wpn.weaponType === 'casting_rod';
    // Single-target skills keep the rod's splash. Area skills use their own.
    const splashAt = fisherRod && !mods.spec && !mods.ability?.aoe ? npc.tile() : null;
    const professionShot = fisherRod || !!toolShot;
    this._swingToward(this.player, npc, mods.ability?.id, planted);
    const showSkill = this._instantSkill && !this.skipPresentation && !this.backgroundProgress;
    const ninjaVolley = this.jobClass === 'ninja' && wpn.weaponType === 'shuriken';
    if (showSkill && ninjaVolley) {
      // One cosmetic fan per cast. Extra damage rolls never add more blades.
      const skill = mods.ability?.id ?? mods.spec?.id;
      const life = skill === 'thousand_blades' ? 340 : 300;
      const from = this.player.renderCenter(), to = npc.renderCenter();
      this.effects.push({ type: 'shadowVolley', anchor: npc, shadowClone: this.shadowCloneActive() ? this.stackBuffs.shadow_clone : null,
        x: from.x, y: from.y - 6, ex: to.x, ey: to.y - 8,
        skill, count: mods.ability?.hits ?? mods.spec?.hits ?? 1, attackSerial: this.player.attackSerial,
        life, maxLife: life });
    }
    let total = 0, raw = 0;   // raw: before crits, for the ricochet
    // A shortbow rolls each arrow separately and pays once per volley.
    const spread = wpn.weaponType === 'shortbow' ? SHORTBOW_ARROWS : 1;
    const arrowDmg = spread > 1 ? SHORTBOW_ARROW_DMG : 1;
    const shots = mods.hits * spread;
    // The spread also flings an extra arrow into each of the nearest other foes
    // around the target (see _shortbowFan); the target still takes all three.
    const fan = spread > 1 ? this._shortbowFan(npc, SHORTBOW_FAN_FOES) : [];
    const offWeapon = mods.off ? getItem(this.equipment.get('shield')).equip : null;
    const effMax = Math.max(1, Math.round(baseMax * mods.dmgM * arrowDmg));
    let boost = 0;
    if (mods.ability) {
      // Even the last arrow must deliver the promised boost.
      const guaranteedShots = !noAmmo && this.equipment.ammo.qty < mods.hits
        ? Math.min(mods.hits, this._arrowsLeft()) * spread
        : shots;
      let offGap = 0;
      if (offWeapon) {
        const offStr = offWeapon.noAmmo ? Rounds.gunShotStr(this.equipment, offWeapon) : arrowStr;
        const offMax = this._offHandMax(playerRangedVsNpc(this.skills, this.equipment, style, npc.def, offStr, 'off', offWeapon.noAmmo ? 1 : arrowM).max * pr, mods.off.dmgM);
        // A gun's off-hand may fire plain shot by the end of the skill.
        offGap = offMax - (gun ? 1 : hitRollMin(offMax));
      }
      boost = this._skillDamageBoost(mods, baseMax, effMax, { hits: guaranteedShots, spread, hitScale: arrowDmg, offGap });
    }
    const fanAmmo = fan.length ? [] : null;
    let firstFlight, firstHitRound, firstHitShot, firstArrow;
    const burst = mods.ability?.mutation;
    this._shotAmmo = arrowId;
    let secondary = null;
    for (let i = 0; i < shots; i++) {
      if (npc.hp <= 0 && !secondary) {
        if (spread === 1 || !mods.ability) break;
        secondary = this._remainingVolleyTarget(npc, fan);
        if (!secondary) break;
      }
      // A shortbow's spread of three costs one arrow, as a single shot did before
      // spreads: paying for all three ran a new Archer's 999 arrows dry within
      // a few minutes, and auto battle then stopped for good.
      if (!noAmmo && i % spread === 0) {
        const ammo = this._loadedArrow();
        if (!ammo) break;
        this._shotAmmo = ammo;
        fanAmmo?.push(ammo);
        this._spendArrow(secondary || npc);
      }
      // Fan damage is rolled separately below. Only area skills also
      // need the remaining main-arrow rolls for their shared damage.
      if (secondary && !this._abAoe) continue;
      const roundId = gun ? Rounds.spendRound(this, wpn.weaponType) : null;
      let dmg = activeStrikeDamage((mods.guaranteed ? rollGuaranteed(effMax) : rollHit(effMax)) + boost, mods);
      if (burst === 'execution') dmg = Math.round(dmg * (1 + .16 * Math.min(i, 5)));
      raw += dmg;
      // No further on-hit effects, XP or healing from the fallen foe.
      if (secondary) continue;
      const c = this._critHit(dmg, mods.critCh); dmg = c.dmg;
      const shotCrit = c.crit || (!fisherRod && !!fancy);
      const offset = shots > 1 ? i % (spread > 1 ? spread : shots) - ((spread > 1 ? spread : shots) - 1) / 2 : 0;
      const appearance = professionShot ? { ability: mods.ability?.id, landed: dmg > 0, target: npc, travel: toolShot?.travel }
        : gun ? { roundId, landed: dmg > 0 }
        : shot === 'arrow' && i === 0 ? { landed: dmg > 0 } : null;
      const strike = this._handStrike(npc);
      // One flight per visible release, including the shortbow's fan. A
      // skill can roll many hits in the same pose. Keep its visual separate
      // from the strike clock so the numbers and damage remain immediate.
      const skillRelease = showSkill && !ninjaVolley && i < spread ? {} : null;
      const flight = this._projectile(npc, tint, shot, skillRelease && spread === 1 ? 0 : offset,
        shotCrit, appearance, strike ?? skillRelease);
      if (skillRelease?.shot && spread > 1) skillRelease.shot.fanOffset = offset;
      firstFlight ??= flight;
      if (i === 0 && shot === 'arrow') firstArrow = strike?.shot ?? skillRelease?.shot;
      this._applyPlayerHit(npc, dmg, { crit: dmg > 0 && (c.crit || fancy || dmg >= effMax), noMerge: spread > 1, reel: fisherRod, strike, skillShot: skillRelease?.shot });   // each arrow of a spread shows its own number
      if (gun && dmg > 0) {
        if (firstHitRound === undefined) {
          firstHitRound = roundId; // null means plain shot
          firstHitShot = strike?.shot ?? skillRelease?.shot;
        }
        Rounds.roundEffect(this, npc, dmg, roundId);
      }
      if (dmg > 0) {
        // Arrows and profession shots paint their own impact on arrival.
        if (!professionShot && shot !== 'arrow') this.spawnHitSparks(npc, '#cfe0a0', this.jobClass, strike);
        grantDamageXp(this, npc, combatXpRanged(style, dmg));
      }
      total += dmg;
      // Gunslinger weaves two real pistol shots into the burst. The usual
      // off-hand follow-up below remains in place after the third shot.
      if (burst === 'crossfire' && gun && offWeapon && i < 2 && npc.hp > 0) {
        const str = Rounds.gunShotStr(this.equipment, offWeapon);
        const power = playerRangedVsNpc(this.skills, this.equipment, style, npc.def, str, 'off', 1).max * pr;
        const round = Rounds.spendRound(this, offWeapon.weaponType);
        const extra = this._offHandBlow(npc, power, mods, (crit, off, landed) => {
          const release = off ?? (showSkill ? {} : null);
          this._projectile(npc, tint, shot, .45, crit, { roundId: round, landed }, release);
          return release?.shot;
        });
        if (extra.dmg > 0) {
          if (firstHitRound === undefined) firstHitRound = round;
          Rounds.roundEffect(this, npc, extra.dmg, round);
        }
        total += extra.dmg;
      }
    }
    if (burst === 'ricochet' && raw > 0) this._perkSplash(npc, Math.max(1, Math.round(raw * .45)),
      firstHitShot && { follows: firstHitShot, roundId: firstHitRound });
    // After the target's arrows (so its own rolls are just as before), each
    // spread loosed flings its extra arrows into the foes around it.
    if (fanAmmo?.length) this._fanArrows(npc, fan, fanAmmo, Math.max(1, Math.round(baseMax * mods.dmgM)), tint, shot, style, mods);
    if (splashAt && raw > 0) this._fisherSplash(npc, splashAt, raw, style);
    // Dual pistols (and shurikens): the off-hand one fires its own shot, with its own power.
    let offRaw = 0;
    if (offWeapon && npc.hp > 0) {
      const oStr = offWeapon.noAmmo ? Rounds.gunShotStr(this.equipment, offWeapon) : arrowStr;
      const max = playerRangedVsNpc(this.skills, this.equipment, style, npc.def, oStr, 'off', offWeapon.noAmmo ? 1 : arrowM).max * pr;
      // Match the off-hand power above, including a reload between hands.
      const roundId = gun ? Rounds.loadedRound(this.equipment) : null;
      const r = this._offHandBlow(npc, max, mods, (crit, off, landed) => {
        const skillRelease = showSkill && !ninjaVolley ? {} : null;
        this._projectile(npc, '#fff2b0', shot, 0.6, crit, gun ? { roundId, landed } : null, off ?? skillRelease);
        return skillRelease?.shot;
      });
      if (gun && r.dmg > 0 && firstHitRound === undefined) firstHitRound = roundId;
      total += r.dmg; offRaw = r.raw || 0;
    } else if (offWeapon && !(showSkill && ninjaVolley)) {
      // A lethal opening shot leaves the other item in guard. There is
      // no second projectile to accompany a second release.
      this.player.swingAim.mainOnly = true;
    }
    this._hand = null;
    // Shurikens ricochet off the target into one more foe nearby (60% of the hit,
    // both hands' throws together).
    const rc = RICOCHET[wpn.weaponType];
    if (rc && total > 0) {
      const p = this.player;
      const hit = new Set([npc]);
      for (let k = 0; k < rc.hits; k++) {
        const o = this._actionNpcs(npc.x, npc.y, 3).find((n) => !hit.has(n) && n.alive && n.attackable && takesSecondaryHit(n) && n.hp > 0
          && chebyshev(n.x, n.y, npc.x, npc.y) <= 3 && chebyshev(n.x, n.y, p.x, p.y) <= this.attackRange() + 3
          && !this._aoeSpares(n));
        if (!o) break;
        hit.add(o);
        const c = this._aoeCrit(Math.max(1, Math.round((raw + offRaw) * rc.share)));
        const d = Math.min(o.hp, c.dmg);
        const landedDamage = this._damageFoeFromAttack(o, d);
        this.addHitsplat(o, landedDamage, { aoe: true, tint: '#cfd8e6', critX: c.critX });
        grantDamageXp(this, o, combatXpRanged(style, d));
        if (!o.target) o.target = p;
        if (o.hp <= 0) this.killNpc(o);
      }
    }
    if (mods.heal && total > 0) { this.player.hp = Math.min(this.maxHp(), this.player.hp + Math.round(total * mods.heal * (npc.def?.hpScale || 1))); this.bus.emit('hp'); }
    // A Merchant's thrown coins scatter into the foes beside the target, as its allies' do.
    if (wpn.coins && raw > 0) Mercs.allyCleave(this, npc, raw, true);
    this._abilityAoe(npc, raw, 'ranged');
    if (rifle && raw > 0) this._riflePierce(npc, raw, style, firstHitShot?.maxLife ?? firstFlight, firstHitRound, firstHitShot);
    if (wpn.weaponType === 'longbow' && raw > 0) this._longbowPierce(npc, raw, style, arrowId, firstFlight, firstArrow);
    if (gun && firstHitRound) reactToElement(this, npc, firstHitRound, total);
    this._resetCooldown(this.attackInterval());
    this._postAttack(npc);
  }

  /** The strongest spell you can cast right now (level and runes), or null. */
  bestSpell() {
    const spells = spellsFor(this.jobClass);   // a Priest's or Zealot's own, or the seven elements
    for (let i = spells.length - 1; i >= 0; i--) {
      const sp = spells[i];
      if (this.skills.magic >= sp.level && this._hasRunes(sp)) return sp;
    }
    return null;
  }

  /** Every spell is an area attack: each other monster within AOE_RADIUS tiles
   *  of the target takes the same damage (100%), and it all earns Magic XP. */
  _spellSplash(target, dmg, spell, triggerDots = true) {
    const p = this.player;
    const radius = ELEMENTS[spell.element]?.aoeRadius || AOE_RADIUS;   // Earth's Quake reaches further
    let xp = 0, real = 0;
    for (const o of this._actionNpcs(target.x, target.y, radius)) {
      if (o === target || !o.alive || !o.attackable || o.ally || o.hp <= 0) continue;
      if (chebyshev(o.x, o.y, target.x, target.y) > radius) continue;
      if (this._aoeSpares(o)) continue;   // bosses aren't dragged in
      const c = this._aoeCrit(dmg);
      let d = Math.min(o.hp, c.dmg);
      ClassEl.markFoe(this, o, spell);   // Dazzle, Ash's mark, Consecrate's count
      if (triggerDots) d = this._damageFoeFromAttack(o, d);
      else {
        o.takeDamage(d);
        if (o.raidResident && d > 0) d = o.lastHit;
      }
      this.addHitsplat(o, d, { aoe: true, tint: spell.tint, critX: c.critX });
      if (ELEMENTS[spell.element]?.slowTicks) this._slowFoe(o, ELEMENTS[spell.element].slowTicks);
      if (ELEMENTS[spell.element]?.ignite && d > 0) this._igniteFoe(o, dmg, ELEMENTS[spell.element].ignite);   // from the hit before its crit (see _magicAttack)
      if (ELEMENTS[spell.element]?.shatter && d > 0) this._shatterFoe(o, ELEMENTS[spell.element].shatter);
      if (ELEMENTS[spell.element]?.hex && d > 0) this._hexFoe(o, ELEMENTS[spell.element].hex);   // Dark's Hex
      this.spawnHitSparks(o, spell.tint);
      // Only weight XP. Blood's healing still uses the damage dealt.
      xp += d * this.foeLevelXpMult(o);
      real += d * (o.def?.hpScale || 1);
      if (!o.target) o.target = p;
      if (o.hp <= 0) this.killNpc(o);
    }
    // Splash damage earns XP like any other hit, XP bonuses included.
    const m = this.combatXpMult();
    if (xp) for (const x of magicXp(xp)) this.skills.addXp(x.skill, x.xp * m);
    return real;   // in your own life's units (a big monster's hits count at their real size), for Blood's Siphon
  }

  _magicAttack(npc) {
    let spell = classSpell(this.jobClass, this.player.spell);
    // Can't cast the chosen spell (level or runes)? Fall back to the best one you can.
    if (this.skills.magic < spell.level || !this._hasRunes(spell)) {
      const alt = this.bestSpell();
      if (!alt) { this._outOfAmmo(`You don't have the runes to cast ${spell.name}.`); this.player.clearAction(); return; }
      spell = alt;
    }
    this._consumeRunes(spell, npc);
    const { max } = playerMagicVsNpc(this.skills, this.equipment, spell, npc.def);
    this._castingSpell = spell;   // a rune fallback also changes the timing for boss grazes
    this._castElement = spell.element;   // the element decides what this spell is strong or weak against
    const mods = this._offensiveMods(npc, 'magic', spell);
    this._castElement = null;
    const fancy = mods.spec || mods.ability;
    // The Mystic blessings (and a Faith Burst's zeal) boost spells as the Strength
    // and Ranged ones boost blows and arrows (they used to be left out of spells).
    const baseMax = max * this.prayerMult().magic;
    const effMax = Math.max(1, Math.round(baseMax * mods.dmgM));
    const el = ELEMENTS[spell.element] || {};
    let dmg = mods.guaranteed ? rollGuaranteed(effMax) : rollHit(effMax);
    // Chaos's Wild Surge: anywhere from half to double the roll (splash and burns too).
    if (el.chaos) dmg = Math.max(1, Math.round(dmg * (el.chaos.min + Math.random() * (el.chaos.max - el.chaos.min))));
    dmg = activeStrikeDamage(dmg + this._skillDamageBoost(mods, baseMax, effMax, { chaos: el.chaos }), mods);
    const raw = dmg;   // the splash rolls its own crits
    const c = this._critHit(dmg, mods.critCh); dmg = c.dmg;
    const weapon = this.weaponType();
    const ability = mods.ability?.id;
    const visualAbility = ability || (weapon === 'workbook' && mods.spec?.name === 'Pop Quiz' ? 'pop_quiz'
      : mods.spec ? this._abHit?.skill?.id || 'weapon_special' : null);
    this._swingToward(this.player, npc, visualAbility);
    const { kind, color, crit, ...look } = magicShot(weapon, spell, visualAbility, c.crit);
    // The hand releases a visible spell even on an instant strike. Only a
    // normal cast passes its flight clock to damage numbers and hit reactions.
    const strike = this._handStrike(npc);
    const release = strike ?? (this._instantSkill && !this.skipPresentation && !this.backgroundProgress ? {} : null);
    const flight = this._projectile(npc, color, kind, 0, crit,
      { ...look, power: el.retribution ? ClassEl.wrathBonus(this) : 0, landed: dmg > 0 }, release);
    this.bus.emit('sfx', `atk:${this.weaponType() || 'staff'}:${spell.element}`);
    // The number shows the element: gold where it bites, grey where it's resisted, else its own colour.
    const tint = mods.race === 'strong' ? '#f5b82e' : mods.race === 'weak' ? '#9aa3b2' : ELEMENTS[spell.element]?.splat;
    ClassEl.markFoe(this, npc, spell, true);
    this._applyPlayerHit(npc, dmg, { crit: dmg > 0 && (c.crit || fancy || dmg >= effMax), tint, strike });
    // Casting has its own XP. Only the damage gets the level-gap bonus.
    const castRate = this.combatXpMult();
    const damageRate = this.combatXpMult(npc, castRate);
    this.skills.addXp('magic', spell.xp * castRate);
    if (dmg > 0) {
      this.spawnHitSparks(npc, spell.tint, this.jobClass, strike);
      for (const x of magicXp(dmg)) this.skills.addXp(x.skill, x.xp * damageRate);
    }
    // A skill's lifesteal (Soul Siphon, Dark Pact's bolt) heals a share of the
    // spell's hit, as it does for blows and arrows (spells used to skip this).
    if (mods.heal && dmg > 0 && this.player.alive) {
      this.player.hp = Math.min(this.maxHp(), this.player.hp + Math.round(dmg * mods.heal * (npc.def?.hpScale || 1)));
      this.bus.emit('hp');
    }
    const splashed = dmg > 0 ? this._spellSplash(npc, raw, spell) : 0;
    const quiz = release?.shot && kind === 'quiz_paper' && ability === 'pop_quiz' && mods.ability.aoe
      ? { origin: npc.renderCenter(), flight, tint: color, shot: release.shot } : null;
    this._abilityAoe(npc, raw, 'magic', raw, null, quiz);
    if (dmg > 0 && el.slowTicks) this._slowFoe(npc, el.slowTicks);   // Water's Tide
    // Fire's Ignite: the burn is a share of the hit before its crit, since every
    // burn tick rolls its own crit (a crit's burn critting again made Fire twice
    // as strong as any other element once crits came easily).
    if (dmg > 0 && el.ignite) this._igniteFoe(npc, raw, el.ignite);
    if (dmg > 0 && el.shatter) this._shatterFoe(npc, el.shatter);   // Earth's Shatter
    if (dmg > 0 && el.hex) this._hexFoe(npc, el.hex);               // Dark's Hex
    if (dmg > 0 && el.chaos && Math.random() < el.chaos.surge) this._chaosSurge(npc, raw);
    // Blood's Siphon: a share of everything the cast dealt comes back to you as life.
    if (dmg > 0 && el.siphon && this.player.alive && this.player.hp < this.maxHp()) {
      const heal = Math.max(1, Math.round((dmg * (npc.def?.hpScale || 1) + splashed) * el.siphon));
      this.player.hp = Math.min(this.maxHp(), this.player.hp + heal);
      this.spawnSparkle(this.player, '#ff5a72', 3);
      this.bus.emit('hp');
    }
    // A Priest's or Zealot's own element: Ward, Consecrate, Brand, Wrath spent, Sacrifice paid.
    ClassEl.afterCast(this, npc, spell, { dmg, raw, dealt: dmg > 0 ? dmg * (npc.def?.hpScale || 1) + splashed : 0 });
    reactToElement(this, npc, spell.element, dmg);
    // Match the recovery to the spell actually cast, including a rune fallback.
    this._resetCooldown(this.attackInterval(spell));
    this._castingSpell = null;
    this._postAttack(npc, mods.echoes, strike);
  }

  /** Ignite adds a burn on impact. Each later player hit triggers the active burns. */
  _igniteFoe(npc, hit, { share, secs = 5, max = Infinity }) {
    if (!npc.alive || npc.hp <= 0) return;
    const ig = npc.ignite || (npc.ignite = { burns: [], critCh: 0 });
    ig.burns.push({ dmg: Math.max(1, Math.round(hit * share)), until: this.playMs + secs * 1000 });
    if (ig.burns.length > max) ig.burns.shift();
    ig.critCh = this._aoeCritCh || 0;
  }

  _expireAttackDots(npc) {
    const now = this.playMs;
    if (npc.ignite && !expireDamageStacks(npc.ignite.burns, now)) npc.ignite = null;
    const w = npc.wounds;
    if (!w) return;
    let active = false;
    for (const kind of WOUND_KINDS) {
      if (!w[kind]) continue;
      if (expireDamageStacks(w[kind], now)) active = true;
      else { delete w[kind]; delete w[kind + 'Rest']; }
    }
    if (!active) npc.wounds = null;
  }

  /** Resolve the hit and then trigger effects already on this foe. The caller
   *  handles the kill after the attack, including when an effect finishes it. */
  _damageFoeFromAttack(npc, dmg) {
    if (npc.ignite || npc.wounds) this._expireAttackDots(npc);
    npc.takeDamage(dmg);
    // Record the primary hit after guard protection, before wounds or
    // echoes overwrite lastHit. Only the life actually lost can heal us.
    if (npc.raidResident && dmg > 0) dmg = npc.lastHit;
    if (dmg <= 0 || npc.hp <= 0) return dmg;

    // A larger hit already feeds stronger stacks. Trigger each only once.
    let magic = 0, style = 0;
    const ig = npc.ignite;
    if (ig) {
      const saved = this._aoeCritCh;
      this._aoeCritCh = ig.critCh;
      const base = ig.burns.reduce((sum, burn) => sum + burn.dmg, 0);
      const c = this._aoeCrit(Math.round(base), false);
      this._aoeCritCh = saved;
      magic += this._applyAttackDot(npc, c.dmg, '#ff8a3d', c.critX);
    }
    const w = npc.wounds;
    if (w) {
      for (const kind of WOUND_KINDS) {
        const list = w[kind];
        if (!list?.length || npc.hp <= 0) continue;
        const W = WOUNDS[kind];
        let damage = list.reduce((sum, stack) => sum + stack.damage, 0);
        if (W.exact) {
          const rest = kind + 'Rest';
          damage += w[rest] || 0;
          w[rest] = damage - Math.floor(damage);
          damage = Math.floor(damage);
        } else damage = Math.round(damage);
        const dealt = this._applyAttackDot(npc, damage, W.color);
        if (W.magic) magic += dealt; else style += dealt;
      }
    }
    if (npc.hp > 0) style += this.enchanting.triggerBurns(npc, 1);
    // Repeat the final hit on each actual recipient, including secondary
    // targets. Never re-enter attack resolution, spend resources, spread
    // the duplicate again or retrigger wounds. The caller owns the kill.
    if (npc.hp > 0 && this.shadowCloneActive()) {
      const copied = Math.min(npc.hp, Math.round(dmg * this.stackBuffs.shadow_clone.mirror));
      npc.takeDamage(copied);
      this.addHitsplat(npc, npc.raidResident ? npc.lastHit : copied, { tint: '#9262cf', aoe: true });
      grantDamageXp(this, npc, combatXpRanged(this.player.rangedStyle, copied));
    }
    if (magic || style) {
      const mult = this.combatXpMult(npc);
      if (magic) for (const x of magicXp(magic)) this.skills.addXp(x.skill, x.xp * mult);
      if (style) for (const x of this._styleXp(style)) this.skills.addXp(x.skill, x.xp * mult);
    }
    return dmg;
  }

  _applyAttackDot(npc, damage, tint, critX = 0) {
    let dealt = Math.min(npc.hp, damage);
    if (!(dealt > 0)) return 0;
    npc.takeDamage(dealt);
    if (npc.raidResident) dealt = npc.lastHit;
    this.addHitsplat(npc, dealt, { tint, critX, aoe: true, periodic: true });
    this.spawnSparkle(npc, tint, 2);
    return dealt;
  }

  _stunFoe(npc, ticks) {
    npc.windup = 0;
    staggerFoe(npc, ticks);
    this.addHitsplat(npc, 0, { text: 'Stunned!' });
  }

  /** A skill's rider on the first blow that lands: a sure bleeding wound
   *  (`bleed` of the blow on a later hit, like a claw's), a holy fire (`holyfire` of
   *  it on a later hit, WOUNDS.holyfire) and/or broken armour (the foe takes `sunder`
   *  more damage from you for SUNDER_TICKS ticks). */
  _applyRider(npc, hit, ab) {
    if (!npc.alive) return;
    if (ab.bleed) {
      const w = npc.wounds || (npc.wounds = {}), list = w.bleed || (w.bleed = []);
      list.push({ damage: Math.max(1, Math.round(hit * ab.bleed)), until: this.playMs + WOUNDS.bleed.secs * 1000 });
      if (list.length > WOUNDS.bleed.stacks) list.sort((a, b) => b.damage - a.damage).length = WOUNDS.bleed.stacks;
      this.spawnSparkle(npc, WOUNDS.bleed.color, 5);
    }
    if (ab.holyfire) {
      const W = WOUNDS.holyfire, w = npc.wounds || (npc.wounds = {}), list = w.holyfire || (w.holyfire = []);
      list.push({ damage: woundDamage(W, hit, ab.holyfire), until: this.playMs + W.secs * 1000 });
      if (list.length > W.stacks) list.sort((a, b) => b.damage - a.damage).length = W.stacks;
      this.spawnSparkle(npc, W.color, 5);
    }
    if (ab.sunder) {
      npc.sunder = Math.max(npc.sunderUntil > this.tickCount ? npc.sunder || 0 : 0, ab.sunder);
      npc.sunderUntil = this.tickCount + SUNDER_TICKS;
      this.addHitsplat(npc, 0, { text: 'Armour broken!' });
    }
  }

  /** Daggers poison and claws open bleeding wounds: a chance on each blow
   *  (WOUNDS) to add a stack that deals a share of that hit on each later hit for a
   *  while. Poison is slow and stacks deep; bleeding is shorter and sharper.
   *  Both get past armour (the damage is already inside). */
  _woundFoe(npc, hit) {
    if (!npc.alive || npc.hp <= 0) return;
    if (this.jobClass === 'fisher') {
      const W = WOUNDS.fisherBleed;
      const w = npc.wounds || (npc.wounds = {}), list = w.fisherBleed || (w.fisherBleed = []);
      if (!list.length) {
        w.fisherBleedRest = 0;
        this.spawnSparkle(npc, W.color, 5);
      }
      if (list.length >= W.stacks) list.shift();
      const until = this.playMs + W.secs * 1000;
      list.push({ damage: woundDamage(W, hit, W.share), until });
      for (const stack of list) stack.until = until;
      return;
    }
    const kind = WOUND_BY_WEAPON[this.weaponType()];
    if (!kind) return;
    const W = WOUNDS[kind];
    if (Math.random() >= W.chance) return;
    const w = npc.wounds || (npc.wounds = {});
    const list = w[kind] || (w[kind] = []);
    list.push({ damage: woundDamage(W, hit, W.share), until: this.playMs + W.secs * 1000 });
    if (list.length > W.stacks) list.sort((a, b) => b.damage - a.damage).length = W.stacks;   // keep the strongest
    if (list.length === 1) this.spawnSparkle(npc, W.color, 5);
  }

  /** Combat XP for `d` damage in the style you fight with now (a wound's
   *  ticks, which have no blow of their own to go by). */
  _styleXp(d) {
    const mode = this.combatMode(), p = this.player;
    return mode === 'ranged' ? combatXpRanged(p.style, d) : mode === 'magic' ? magicXp(d)
      : mode === 'dance' ? combatXpDance(p.danceStyle, d) : combatXp(p.style, d);
  }

  /** Water's Chill: the foe moves and attacks slower for a few ticks (see
   *  NPC.slowTicks), and its blows land softer meanwhile (resolveNpcAttack). */
  _slowFoe(npc, ticks) {
    if (!npc.alive || npc.hp <= 0) return;
    if (!npc.slowTicks) {
      npc._baseStepMul = npc.stepMul; npc.stepMul = npc.stepMul * 1.6; this.spawnSparkle(npc, '#9fe6ff', 4);
      if (npc._chillSaid !== this.tickCount) { npc._chillSaid = this.tickCount; this.addHitsplat(npc, 0, { text: 'Chilled!' }); }
    }
    npc.slowTicks = Math.max(npc.slowTicks || 0, ticks);
  }

  /** Earth's Shatter: each hit adds a crack to the foe's armour, up to `max`;
   *  every crack is `per`% armour pierce for any hit landed on it (see
   *  shatterPierce in combat.js), until `ticks` ticks after the last Earth hit. */
  _shatterFoe(npc, { max, ticks }) {
    if (!npc.alive || npc.hp <= 0) return;
    const had = shatterPierce(npc, this.tickCount) ? npc.shatter.n : 0;
    npc.shatter = { n: Math.min(max, had + 1), until: this.tickCount + ticks };
    if (npc.shatter.n > had) this.spawnSparkle(npc, '#b08850', 3);
    if (npc.shatter.n === max && had < max) this.addHitsplat(npc, 0, { text: 'Shattered!' });
  }

  /** Dark's Hex: each hit curses the foe a little more (up to `max` hexes, each
   *  ELEMENTS.dark.hex.per % more damage from you, every style), fading `ticks`
   *  after the last one (like Earth's cracks). */
  _hexFoe(npc, { max, ticks }) {
    if (!npc.alive || npc.hp <= 0) return;
    const had = hexStacks(npc, this.tickCount);
    npc.hex = { n: Math.min(max, had + 1), until: this.tickCount + ticks };
    if (npc.hex.n > had) this.spawnSparkle(npc, '#9a6cd6', 3);
    if (npc.hex.n === max && had < max) this.addHitsplat(npc, 0, { text: 'Hexed!' });
  }

  /** Chaos's Wild Surge: one of the other elements' effects, at random: a burn
   *  (Fire), a chill (Water) or a crack in its armour (Earth). */
  _chaosSurge(npc, raw) {
    const pick = ['fire', 'water', 'earth'][Math.floor(Math.random() * 3)], E = ELEMENTS[pick];
    if (pick === 'fire') this._igniteFoe(npc, raw, E.ignite);
    else if (pick === 'water') this._slowFoe(npc, E.slowTicks);
    else this._shatterFoe(npc, E.shatter);
    this.spawnSparkle(npc, '#e0a0ff', 3);
    return pick;
  }

  /** The rune an equipped elemental staff supplies without limit (or null). */
  freeRune() {
    const w = this.equipment.get('weapon');
    return (w && getItem(w).equip?.runes) || null;
  }
  _hasRunes(spell) { const free = this.freeRune(); return Object.entries(spell.runes).every(([id, q]) => id === free || this.inventory.count(id) >= q); }
  _consumeRunes(spell, npc = null) {
    const free = this.freeRune();
    for (const [id, q] of Object.entries(spell.runes)) {
      if (id === free) continue;
      this.inventory.remove(id, q);
      // Remember what each monster cost you, for the rune refund when it falls.
      if (npc) { npc._runesSpent = npc._runesSpent || {}; npc._runesSpent[id] = (npc._runesSpent[id] || 0) + q; }
    }
  }

  /** Rune refund: a monster you kill with spells gives back every rune you spent
   *  on it, so casting pays for itself (rune drops come on top). Runes go into
   *  the pack, or onto the ground if there's no room. */
  _refundRunes(npc) {
    const spent = npc._runesSpent;
    if (!spent) return;
    npc._runesSpent = null;
    let total = 0;
    for (const [id, q] of Object.entries(spent)) {
      if (q <= 0) continue;
      total += q;
      if (!this.inventory.add(id, q)) this.world.addGroundItem(id, q, npc.x, npc.y);
    }
    if (total) this.msg(`Rune refund: ${total} rune${total > 1 ? 's' : ''} back from the ${npc.name}.`, 'system');
  }

  /** Alchemy (Magic 21): 1 nature + 5 fire runes turn an item into 60% of its value in coins. */
  alchemyValue(id) { return Math.max(1, Math.floor((getItem(id).value || 0) * 0.6)); }
  alchemise(index) {
    const s = this.inventory.slotAt(index);
    if (!s || s.id === 'coins') return false;
    const item = getItem(s.id);
    if (!item.value || item.tags?.includes('rune')) { this.msg("That can't be turned into coins."); return false; }
    if (this.skills.magic < ALCHEMY.level) { this.msg(`You need Magic level ${ALCHEMY.level} to cast Alchemy.`); return false; }
    if (!this._hasRunes(ALCHEMY)) { this.msg('Alchemy needs 1 nature rune and 5 fire runes.'); return false; }
    this._consumeRunes(ALCHEMY);
    const coins = this.alchemyValue(s.id);
    this.inventory.removeAt(index, 1);
    this.inventory.add('coins', coins);
    this.skills.addXp('magic', ALCHEMY.xp);
    this.spawnSparkle(this.player, '#F5B82E', 12);
    this.bus.emit('sfx', 'interact:alchemy');
    this.msg(`Alchemy turns your ${item.name.toLowerCase()} into ${coins} coins.`, 'system');
    return true;
  }

  /** Knock a struck entity briefly away from whoever hit it. */
  /** Auto retaliate answers a blow, except while you're working a life skill:
   *  chopping, mining, fishing and the rest carry on when something attacks you
   *  (the owner asked for it). Click the monster, or stop, to fight back. */
  _shouldRetaliate() {
    const p = this.player;
    if (!p.autoRetaliate || this._lockSearch) return false;
    if (this._fleeing || this._retreatingFromAutoBattle) return false;
    const t = p.action?.type;
    return !t || (t !== 'attack' && t !== 'siege' && !LIFE_SKILL_ACTIONS.has(t));
  }

  _knock(victim, from, inward = false) {
    if (this._instantSkill) return;
    // Still reeling from a blow a moment ago: that knockback eases home first.
    if (!inward && this._reeling(victim)) return;
    const a = victim.renderCenter(), b = from.renderCenter();
    const dx = a.x - b.x, dy = a.y - b.y, m = (Math.hypot(dx, dy) || 1) * (inward ? -1 : 1);
    victim.knockDX = dx / m; victim.knockDY = dy / m; victim.knock = 160;
  }

  /** Ranged projectiles follow the equipped weapon. Only quiver weapons get arrow art. */
  _shotKind(wpn) {
    return rangedKind(wpn?.weaponType) ?? (wpn?.coins ? 'coin' : 'bolt');
  }

  _roundImpact(roundId, gun, x, y, targetOffsetY = 0, elapsed = 0, anchor = null) {
    const maxLife = 240;
    if (this.skipPresentation || this.backgroundProgress || elapsed >= maxLife) return;
    this.effects.push({ type: 'roundImpact', roundId, gun, x, y, targetOffsetY, anchor,
      life: maxLife - elapsed, maxLife, instant: this._instantSkill, _showAt: 0 });
  }

  _projectile(npc, color, kind = 'bolt', spread = 0, crit = false, extra = null, release = null) {
    if (this._instantSkill && !release) return 0;
    const gun = kind === 'bullet' ? this.weaponType() : null;
    const { origin, travel, ...appearance } = extra || {};
    const from = origin ?? this.player.renderCenter();
    const to = npc.renderCenter();
    // `spread` fans a volley (Snapshot, Arrow Storm) so each arrow is visible.
    const off = spread * 5;
    // Arrows leave from the bow hand and fly at a steady speed, so long shots
    // take visibly longer; bolts stay quick.
    const fx = kind === 'arrow' ? from.x + (to.x >= from.x ? 9 : -9) : from.x;
    const dist = Math.hypot(to.x - fx, to.y - from.y);
    const thrown = kind === 'shuriken' ? this.equipment.get(this._hand === 'off' ? 'shield' : 'weapon') : null;
    // Bullets are the quickest of all; shurikens spin across a little slower than arrows.
    const skill = this._abHit;
    const burst = this._instantSkill ? burstSize(this.weaponType(), skill?.skill, this.equipment.isDualWielding(), this._hand === 'off') : 1;
    const life = travel ? Math.min(travel.max, travel.start + dist / travel.speed) + Math.abs(spread) * 16
      : kind === 'arrow' ? Math.min(650, 140 + dist / 0.55) + Math.abs(spread) * 40
      : kind === 'bullet' ? Math.max(this._instantSkill ? 105 : 0, flightMs(kind, dist, gun)) + Math.abs(spread) * 12 + (burst - 1) * 32
        : kind === 'shuriken' || kind === 'coin' ? Math.min(560, 120 + dist / 0.6) + Math.abs(spread) * 40
          : kind === 'rod_hook' ? Math.min(500, 155 + dist * 1.4)
            : kind === 'marking_pen' ? Math.min(435, 315 + dist * 0.4)
              : kind === 'water_jet' ? Math.min(320, 125 + dist / 1.55)
                : kind === 'rescue_mesh' ? Math.min(490, 165 + dist * 0.88)
                  : kind === 'ring_flash' ? Math.min(260, 110 + dist / 2)
                    : kind === 'laser_dot' ? Math.min(240, 100 + dist / 2)
                      : kind === 'pitch_deck' ? Math.min(330, 140 + dist / 1.7) : 240 + Math.abs(spread) * 40;
    const hasContact = !!travel || kind === 'rod_hook' || kind === 'water_jet'
      || kind === 'rescue_mesh' || kind === 'ring_flash' || kind === 'pitch_deck';
    const contact = !appearance.landed ? 0 : kind === 'arrow' ? ARROW_CONTACT_MS
      : hasContact ? 135 : magicContact(kind);
    const shot = { type: 'projectile', kind, jobClass: this.jobClass, anchor: npc, x: fx, y: from.y - 6 + off, ex: to.x, ey: to.y - 8 + off * 0.6,
      ...(this._instantSkill && { skillFlight: true, ability: skill?.skill?.id, burst }),
      color, life: life + contact, maxLife: life + contact, contact, fromCaster: !origin,
      attackSerial: this.player.attackSerial, shotHand: this._hand === 'off' ? 'off' : 'main',
      arc: kind === 'arrow' || kind === 'rod_hook' ? Math.min(22, dist * 0.09) : 0,
      // Which arrows were loosed (bronze ... eternal): the renderer draws each kind its own way.
      ammo: kind === 'arrow' ? this._shotAmmo || null : null, crit,
      thrown,
      ...(!origin && (kind === 'bullet' || kind === 'shuriken' || kind === 'arrow' || kind === 'coin')
        ? { target: npc, targetOffsetY: off * 0.6 } : {}),
      // The Teacher's pen follows its foe and marks the cross where it now stands
      // (professionShots.js); its spell call passes no target of its own.
      ...(kind === 'marking_pen' ? { target: npc } : {}),
      // Which gun fired a bullet: the Pistoler's rounds are tiny, the Sniper's a long tracer (renderer.js).
      gun, ...appearance };
    if (kind === 'shuriken' && !origin && this.shadowCloneActive()) shot.shadowClone = this.stackBuffs.shadow_clone;
    if (release) release.shot = shot;
    this.effects.push(shot);
    if (!origin && this._hand !== 'off' && skill?.skill && !skill.used && skill.target === npc) {
      skill.flight = life;
      skill.shot = shot;
    }
    return life;
  }

  /** Dodging a monster's attack trains Agility, more for tougher foes: a share
   *  of what killing it pays (DODGE_KILL_SHARE of its kill XP), and never less
   *  than DODGE_AGILITY_XP x its max hit. Stepping out of a boss's ground
   *  marker is the skilful kind of dodge and pays HAZARD_DODGE_MULT times that.
   *  In the Endless Gate it grows with the wave (waves.dodgeXpMult). A gain of
   *  a point or more floats up beside "Dodged!" as "+N Agility". */
  _dodgeXp(npc, mult = 1) {
    if (this.awakeningSignature) this.awakeningSignature.dodged = true;
    if (!npc?.def || npc.townRaid) return;
    const base = (o) => {
      const { max } = npcAttackVsPlayer(o.def, this.skills, this.equipment, this.player.style);
      const life = rewardLife(o, o.maxHp || o.def.hp || 1);
      return Math.max(Math.max(1, max) * DODGE_AGILITY_XP, life * 3 * (o.def.boss ? DODGE_BOSS_SHARE : DODGE_KILL_SHARE));
    };
    // Deep in the Endless Gate, no more than the same monster at wave 20 (waves.dodgeRef).
    const ref = this.waves.dodgeRef(npc);
    // (Not rounded: at the combat XP rate one small dodge is a fraction of a point.)
    const xp0 = this.skills.xp.agility;
    this.skills.addXp('agility', (ref ? Math.min(base(npc), base(ref)) : base(npc)) * mult * this.combatXpMult() * this.waves.dodgeXpMult(npc), 'combat');
    const got = this.skills.xp.agility - xp0;   // after the XP rate and boosts addXp applies
    if (got >= 1) this.addHitsplat(this.player, 0, { text: `+${damageNumber(got)} Agility`, noMerge: true });
  }

  resolveNpcAttack(npc, opts = {}) {
    const p = this.player;
    if (!p.alive) return;
    this._swingToward(npc, p);
    if (npc.def.boss || npc.champion) BossParts.recordRecovery(this, npc);
    if (this.timedGuard && catchBlow(this, npc)) return;
    // Dealt now, but shown as the blow lands: your flinch, number and sparks
    // wait for the foe's swing to reach you (visual only; motionkit.js).
    p.strikeWait = strikeLead(npc.swingDur); p.strikeFresh = true;
    const heavy = !!opts.heavy;
    // Dancers slip blows entirely now and then.
    if (this.combatMode() === 'dance' && Math.random() < danceEvade(this.skills.agility, p.danceStyle) * (heavy ? 0.5 : 1)) {
      this.addHitsplat(p, 0, { text: 'Dodged!' });
      this.spawnSparkle(p, '#ff8ac0', 5);
      this.bus.emit('sfx', 'ability:dodge');
      this._dodgeXp(npc);
      if (this._shouldRetaliate()) this.attackNpc(npc);
      return;
    }
    const perk = this.perkMods();
    const dodge = (perk.dodge || 0) + this.buffMod('dodge') + Monk.dodge(this);   // perks, a dodging class buff and a Monk's light feet
    if (dodge && Math.random() < dodge * (heavy ? 0.5 : 1)) {   // Evasion / Graceful perks
      this.addHitsplat(p, 0, { text: 'Dodged!' });
      this.bus.emit('sfx', 'ability:dodge');
      this._dodgeXp(npc);
      if (this._shouldRetaliate()) this.attackNpc(npc);
      return;
    }
    // Radiance's Dazzle: a dazzled foe's blows miss more often.
    if (ClassEl.dazzleMiss(this, npc, heavy)) {
      this.addHitsplat(p, 0, { text: 'Dazzled!' });
      this.bus.emit('sfx', 'ability:dodge');
      if (this._shouldRetaliate()) this.attackNpc(npc);
      return;
    }
    const { atkRoll, defRoll, max } = npcAttackVsPlayer(npc.def, this.skills, this.equipment, p.style);
    let dmg = rollAttack(atkRoll, defRoll * this.prayerMult().def, heavy ? Math.round(max * 2) : max);
    if (heavy && dmg === 0) dmg = Math.max(1, Math.round(max * 1.2)); // a telegraphed blow always stings
    if (heavy) { this._slash(p, '#ff6a5a'); this.addShake(4, 260); }
    if (npc.slowTicks > 0) dmg = Math.floor(dmg * (1 - ELEMENTS.water.chill));   // Water's Chill: a chilled foe hits softer
    dmg = BossParts.softenBlow(npc, dmg, heavy);
    const incoming = dmg;
    const prot = this.protectFactor();
    if (prot) dmg = Math.floor(dmg * (1 - prot));
    // A skill's thorns or counter strikes back a share of the blow as it came, before the guard.
    const blow = dmg, skillThorns = this.buffMod('thorns') + (this.braceTicks > 0 ? this.braceCounter || 0 : 0);
    if (this.braceTicks > 0) {
      dmg = Math.floor(dmg * 0.5); // the Brace ability soaks the blow
      if (blow > 0) {
        professionBlock(this, heavy);
        classPlaystyle(this)?.guard?.(this, npc, this.braceAbility, heavy);
      }
    }
    if (this.buffMod('reduce')) dmg = Math.floor(dmg * (1 - Math.min(0.9, this.buffMod('reduce'))));   // a defensive class buff
    dmg = this._perkReduce(dmg, npc);
    dmg = Ench.onPlayerHurt(this, npc, dmg, blow);   // Ward and Thorns glyphs (enchanting.js)
    if ((dmg > 0 && perk.thorns || blow > 0 && skillThorns) && npc.alive) {           // Spiked Armour perk, thorny skills
      const back = Math.max(1, Math.round((dmg * (perk.thorns || 0) + blow * skillThorns) / (npc.def?.hpScale || 1)));
      const previous = this._instantSkill;
      if (blow > 0 && skillThorns) this._instantSkill = true;
      try {
        npc.takeDamage(back); this.addHitsplat(npc, back, { tint: '#9aa6b2' });
        if (npc.hp <= 0) this.killNpc(npc);
      } finally {
        this._instantSkill = previous;
      }
    }
    dmg = p.soakWard(dmg);   // a Priest's Grace ward takes it first (so the number shows what got through)
    if (this.awakeningSignature) dmg = signatureDefence(this, dmg);
    p.takeDamage(dmg);
    if (dmg > 0) this._knock(p, npc);
    this.addHitsplat(p, dmg, { crit: heavy && dmg > 0, attacker: npc, move: heavy ? 'Heavy blow' : 'Attack', cause: heavy ? 'heavy' : 'attack' });
    if (dmg > 0) {
      this.spawnHitSparks(p, heavy ? '#ff5a5a' : '#ff8a8a');
      this.bus.emit('sfx', heavy ? 'hurt:heavy' : 'hurt:melee', npc);   // leans toward the attacker
      this._gainAdrenaline((heavy ? 2 : 1) * ADREN_PER_HURT + this._adrenTrait('hurt'));
      Bless.faithGain(this, 'hurt');
    } else if (incoming > 0) {
      this.bus.emit('sfx', 'ability:block');
    }
    if (heavy) this.msg(`${npc.name} unleashes a heavy blow${this.braceTicks > 0 ? ' — you brace and soften it!' : '!'}`, 'combat');
    this.bus.emit('hp');
    if (this._shouldRetaliate()) this.attackNpc(npc);
    if (p.hp <= 0) this.playerDeath();
  }

  // ---------------- Good / evil alignment ----------------
  addGood(n) { if (n > 0) { this.karma.good += n; this.bus.emit('karma'); } }
  addEvil(n) { if (n > 0) { this.karma.evil += n; this.bus.emit('karma'); } }
  alignment() { const k = this.karma; return k ? k.good - k.evil : 0; }   // (gear bonuses can be asked for before karma exists)

  /** What your alignment does in a fight: the Holy path (good) or the Dark
   *  path (evil), stronger at each alignment tier; Neutral gives nothing. */
  karmaCombat() {
    const a = this.alignment();
    let tier = 0;   // (how many tiers you've reached: asked whenever your gear's totals are)
    for (const t of KARMA_TIERS) if (Math.abs(a) >= t) tier++;
    if (!tier) return { side: 'neutral', tier: 0 };
    if (a > 0) return { side: 'holy', tier, holyDmg: HOLY_DMG[tier - 1], killHeal: HOLY_HEAL[tier - 1] };
    return { side: 'dark', tier, critDmg: DARK_CRITDMG[tier - 1], lifesteal: DARK_LIFESTEAL[tier - 1] };
  }

  /** Title + css class for the current alignment. */
  alignmentTitle() {
    const t = alignmentTier(this.alignment());   // the tiers live in alignment.js
    return { title: t.title, cls: t.cls };
  }
  /** Overhead title, colour and aura for the current alignment (alignment.js). */
  alignmentStyle() {
    const a = this.alignment(), t = Culling.titleText(this) || repTitleText(this);   // asked every frame by the renderer: kept until either changes
    // A Neutral hero has no alignment title, so a codex title they wear shows instead.
    if (this._alStyle?.a !== a || this._alStyle.t !== t) { const st = alignmentStyle(a); this._alStyle = { a, t, ...st, label: st.label || t }; }
    return this._alStyle;
  }

  /** Shop price modifiers: the virtuous are trusted (cheaper), the wicked gouged. */
  karmaFactor() {
    const a = this.alignment();
    if (a >= 60) return { buy: 0.85, sell: 1.12 };
    if (a >= 25) return { buy: 0.92, sell: 1.06 };
    if (a <= -60) return { buy: 1.20, sell: 0.85 };
    if (a <= -25) return { buy: 1.10, sell: 0.94 };
    return { buy: 1, sell: 1 };
  }

  /** Shop prices: karma, then the Economics Trader perk from mastered topics,
   *  then (buying at `shopId`) your standing in the region and your choices. */
  priceFactor(shopId = null) {
    const k = this.karmaFactor(), t = this.learning.perks().shop;
    const local = shopId ? repPriceMult(this, this.currentZoneName) * consequencePriceMult(this, shopId) : 1;
    const e = this.economy;   // Silver tongue and the restored landmarks (economy.js)
    return { buy: k.buy * (1 - t) * local * (e ? e.buyMult() : 1), sell: k.sell * (1 + t) * (e ? e.sellMult() : 1) };
  }

  // ---------------- Moral choice encounters (moralEvents.js) ----------------
  /** Put each encounter's person on their spot (the nearest free walkable
   *  tile). They wear an existing NPC's art (artId) but have their own npcId,
   *  so nothing that looks NPCs up by id (quest givers, shops, bounties) can
   *  mistake them for the real hawker or a huntable dog. */
  _placeMoralNpcs() {
    const taken = new Set(this.npcs.map((n) => n.x * 4096 + n.y));
    for (const ev of MORAL_EVENTS) {
      const at = this.world.authoredTile(ev);
      let spot = null;
      for (let r = 0; r <= 6 && !spot; r++) {
        for (let dy = -r; dy <= r && !spot; dy++) for (let dx = -r; dx <= r && !spot; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
          const x = at.x + dx, y = at.y + dy;
          if (this.world.inBounds(x, y) && !this.world.isBlocked(x, y) && !taken.has(x * 4096 + y)) spot = { x, y };
        }
      }
      if (!spot) continue;
      taken.add(spot.x * 4096 + spot.y);
      // Spawn options keep a monster's art (the stray dog) from rolling champion.
      const n = new NPC(ev.art, spot.x, spot.y, 0, { aggressive: false });
      n.npcId = `moral_${ev.id}`;
      n.artId = ev.art;
      n.wander = 0;
      n.def = { ...n.def, name: ev.name, attackable: false, aggressive: false, aggroRange: 0, role: 'dialogue', dialogue: null, shop: null,
        moral: ev.id, examine: 'Someone who could use a hand... or be taken advantage of.' };
      this.npcs.push(n);
    }
  }

  /** Answer a moral encounter with 'good' or 'evil'. Only the dialogue box
   *  calls this: auto quest and auto battle never choose for you. Each
   *  encounter can be answered once. Returns true if the choice was made. */
  moralChoose(id, side) {
    const ev = MORAL_BY_ID[id];
    if (!ev || (side !== 'good' && side !== 'evil') || this.moral.choices[id]) return false;
    const c = ev[side], fl = this.fightLevel();
    if (c.cost) {
      const cost = moralCoins(c.cost, fl);
      if (this.inventory.count('coins') < cost) { this.msg(`You need ${cost} coins for that.`, 'system'); return false; }
      this.inventory.remove('coins', cost);
    }
    this.moral.choices[id] = side;
    const gains = payMoral(this, c, side);   // karma, then XP / shrine / Blessed or coins / loot (questchoices.js)
    this.msg(`${ev.name}: ${side === 'good' ? 'a good deed' : 'an evil deed'}. +${gains.join(', +')}.`, 'level');
    this.spawnSparkle(this.player, side === 'good' ? '#ffd24a' : '#9a5ad8', 14);
    this.bus.emit('sfx', side === 'good' ? 'level' : 'hurt');
    // They thank or curse you out loud.
    const n = this.npcs.find((x) => x.def.moral === id);
    if (n) { n.chatText = side === 'good' ? 'Thank you!' : 'How could you?!'; n.chatTimer = 4; }
    return true;
  }

  /** True while an encounter's person is still waiting for your choice. */
  moralPending(npc) { return !!(npc?.def.moral && !this.moral.choices[npc.def.moral]); }

  // ---------------- Alignment in town: greetings and guards ----------------
  /** Townsfolk near you call out now and then: warmly if you are good,
   *  nervously if you are wicked. A Paragon also gets one gift a day. */
  _tickGreetings() {
    const p = this.player;
    if (this.tickCount % GREET_EVERY !== 0 || !p.alive) return;
    let best = null, bd = Infinity;
    for (const n of this.nearbyNpcs()) {
      if (!n.alive || n.attackable || n.ally || !n.def.role || n.def.moral || n.chatTimer > 0) continue;
      if (n._greetedAt && this.tickCount - n._greetedAt < GREET_EVERY * 8) continue;   // not the same face every time
      const d = chebyshev(p.x, p.y, n.x, n.y);
      if (d <= GREET_RANGE && d < bd) { bd = d; best = n; }
    }
    if (!best) return;
    const a = this.alignment();
    best._greetedAt = this.tickCount;
    best.chatText = greetingFor(a, ((this.tickCount / GREET_EVERY) * 0.618) % 1);   // varied, without using up random rolls
    best.chatTimer = 4;
    if (alignmentTier(a).id === 'paragon' && this.moral.giftDay !== dayKey()) {
      this.moral.giftDay = dayKey();
      const coins = moralCoins(40, this.fightLevel());
      this.inventory.add('coins', coins);
      this.inventory.add('chicken_rice', 2);
      best.chatText = 'For you, hero! Terima kasih!';
      this.msg(`${best.name} presses a thank-you gift into your hands: ${coins} coins and 2 chicken rice.`, 'level');
    }
  }

  /** Would the town watch challenge you here? Only a Villain, only inside a
   *  town, never a low-level player, and in the starter area (within 30 tiles
   *  of the respawn point, the starter ring) only from GUARD_STARTER_LEVEL. */
  guardsWouldChallenge(x = this.player.x, y = this.player.y) {
    if (alignmentTier(this.alignment()).id !== 'villain') return false;
    const fl = this.fightLevel();
    if (fl < GUARD_MIN_LEVEL || !this._worldBossInTown(x, y)) return false;
    const rp = this.world.respawnPoint;
    if (rp && chebyshev(x, y, rp.x, rp.y) <= 30 && fl < GUARD_STARTER_LEVEL) return false;
    return true;
  }

  _tickTownGuards() {
    const p = this.player;
    // Guards that lost you (you fled or fell) or found nobody to fight go back on patrol.
    if (this._guards?.length) {
      this._guards = this._guards.filter((g) => {
        if (!g.alive) return false;
        if (p.alive && g.target === p) { g.guardUntil = this.tickCount + GUARD_STAY; return true; }
        if (p.alive && this.tickCount < g.guardUntil && chebyshev(p.x, p.y, g.x, g.y) <= 20) return true;
        this._npcIndex.sync().remove(new Set([g]));
        if (p.target === g) p.target = null;
        return false;
      });
    }
    if (!p.alive || this.tickCount < this._guardReadyAt || this._guards?.length) return;
    if (this.guardsWouldChallenge()) this.spawnTownGuards();
  }

  /** The town watch comes for a Villain: one or two guards with an ordinary
   *  monster's stats at your fight level (a humanoid if one is near it), a
   *  little softer, who go straight for you. */
  spawnTownGuards() {
    const p = this.player, fl = this.fightLevel();
    let base = null, bd = Infinity;
    for (const id of ALL_MONSTER_IDS) {
      const d = getNpc(id);
      if (!d.attackable || d.boss) continue;
      const score = Math.abs((d.level || 1) - fl) * (d.sprite === 'humanoid' ? 0.5 : 1);
      if (score < bd) { bd = score; base = d; }
    }
    if (!base) return [];
    const out = [];
    for (let i = 0, n = this.alignment() <= GUARD_PAIR_AT ? 2 : 1; i < n; i++) {
      let spot = null;
      for (let tries = 0; tries < 40 && !spot; tries++) {
        const ang = Math.random() * Math.PI * 2, r = 4 + Math.random() * 3;
        const x = Math.round(p.x + Math.cos(ang) * r), y = Math.round(p.y + Math.sin(ang) * r);
        if (this.world.inBounds(x, y) && !this.world.isBlocked(x, y)) spot = { x, y };
      }
      if (!spot) continue;
      const g = new NPC('mercenary_spear_guard', spot.x, spot.y, 0);
      g.npcId = 'town_guard';
      g.artId = 'mercenary_spear_guard';   // the spear guard's painted art
      g.def = { name: 'Town Guard', examine: 'The town watch. They know your face.', attackable: true, aggressive: true, aggroRange: 16,
        ignoreLevelGate: true, family: 'town_guard', level: base.level, tierLevel: base.tierLevel, hpScale: base.hpScale,
        attack: base.attack, strength: base.strength, defence: base.defence, attackSpeed: base.attackSpeed || 4,
        maxHp: Math.max(2, Math.round(base.maxHp * GUARD_HP_MULT)), maxHit: Math.max(1, Math.round(base.maxHit * GUARD_HIT_MULT)),
        alwaysDrop: [], dropTable: [] };
      g.maxHp = g.hp = g.def.maxHp;
      g.temporary = true;
      g.townGuard = true;
      g.stepMul = 1.8;   // a monster's pace
      g.target = p;
      g.guardUntil = this.tickCount + GUARD_STAY;
      this.npcs.push(g);
      out.push(g);
    }
    if (!out.length) return out;
    this.hasTemps = true;
    this._guards = out;
    this._guardReadyAt = this.tickCount + GUARD_COOLDOWN;
    out[0].chatText = 'Halt, villain!'; out[0].chatTimer = 4;
    this.msg(`The town watch knows your face: ${out.length > 1 ? 'two guards close' : 'a guard closes'} in!`, 'combat');
    this.bus.emit('sfx', 'ability:windup');
    return out;
  }

  /** A town guard cut down: their purse is yours, and your name grows darker. */
  _guardSlain(npc) {
    const coins = moralCoins(30, this.fightLevel());
    this.inventory.add('coins', coins);
    this.addEvil(GUARD_EVIL);
    this.msg(`You cut down the ${npc.name} and take ${coins} coins from their purse. (+${GUARD_EVIL} evil karma)`, 'combat');
  }

  /** A study question answered (from the Codex or a study session). Grants Wisdom
   *  XP, and on mastering a topic, its Codex card and title. */
  studyAnswer(question, correct) {
    const r = this.learning.answer(question, correct);
    if (r.levelUp) {
      const coins = 25 * r.levelUp;
      this.inventory.add('coins', coins);
      this.msg(`Your Wisdom is now level ${r.levelUp}! (+${coins} coins)`, 'level');
      this.bus.emit('sfx', 'level');
    }
    if (r.bounty) {
      this.inventory.add('coins', 40);
      this.msg('Mistake bounty cleared: you got it right this time! (double Wisdom XP, +40 coins)', 'level');
    }
    if (r.mastered) {
      const t = TOPIC_BY_ID[question.topic];
      this.msg(`Topic mastered: ${t.name}! New Codex card and title: "${t.title}".`, 'level');
      this.banner(`<span class="big">${t.icon} ${t.name} mastered!</span>Codex card unlocked · title "${t.title}"`);
      this.spawnSparkle(this.player, '#ffd24a', 18);
      if (!this.learning.title) this.learning.title = t.id;   // wear your first title straight away
    }
    this.bus.emit('learning');
    return r;
  }

  _payEliteProgress(npc) {
    if (npc.townRaid) return;
    const lost = Math.min(npc.maxHp, npc.maxHp - npc.eliteLowestHp);
    const total = rewardLife(npc, lost) * (npc.def.hpScale || 1) * ELITE_XP_PROGRESS * (npc.champion ? CHAMPION_XP_MULT : 1);
    const delta = total - (npc.eliteXpPaid || 0);
    if (!(delta > 0)) return;
    // Track unboosted progress so changing level or healing can't pay it twice.
    npc.eliteXpPaid = total;
    const skill = CLASS_SKILL[this.combatMode()] || 'attack', mult = this.combatXpMult(npc);
    // Divide the XP from one unit of life so a small hit can pay a fractional share.
    for (const x of killXp(skill, 1)) this.skills.addXp(x.skill, x.xp * (delta / KILL_XP_SHARE) * mult);
  }

  killNpc(npc, { byAlly = false } = {}) {
    if (npc.siegeBuilding) return defeatRaidBuilding(this, npc);
    if (npc.townRaid) return defeatRaidFoe(this, npc);
    clearElement(npc);
    if (!byAlly && this.player.alive) classPlaystyle(this)?.kill?.(this, npc);
    // Alignment: heroism vs cruelty. Bosses are heroic to slay (+5 good) and
    // aggressive foes a little (+1 good per HERO_KILLS_PER_GOOD, so the moral
    // choice encounters, not grinding, decide your path). Cutting down harmless
    // creatures is neutral (the owner's call: it made grinding a road to Villainy);
    // cutting down the town watch is still evil.
    if (npc.townGuard) this._guardSlain(npc);
    else if (npc.def.boss) this.addGood(5);
    // A spawn tamed for new players (see world.js) is judged by its species'
    // nature: otherwise every kill around the starter town was a harmless one,
    // and a new character on auto battle turned Villain within minutes (and the
    // town watch then set on them each time they woke at the respawn point).
    else if (npc.def.aggressive || npc._spawnOpts?.tamed) {
      if (++this.moral.heroKills >= HERO_KILLS_PER_GOOD) { this.moral.heroKills = 0; this.addGood(1); }
    }
    juiceKill(this, npc);   // it alone freezes for a beat before it falls
    this.bus.emit('kill', { npcId: npc.npcId, boss: !!npc.def.boss, champion: !!npc.champion });   // (ui/haptics.js)
    ClassEl.onKill(this, npc);   // Ash's Cinders
    // Use the same gap for the log and both parts of the kill reward,
    // even if the first payout raises a fighting skill.
    const levelBonus = foeLevelXpPercent(this.fightLevel(), npc.def);
    const gap = levelBonus ? ` Level gap +${levelBonus}% XP included.` : '';
    if (npc.def.boss) {
      this.msg(`You have slain ${npc.name}!`, 'combat');
      if (!this.bossRecord.beat[npc.npcId] && !this.kills[npc.npcId]) {
        this.bus.emit('celebration', { title: 'First victory', name: `${npc.name} defeated`, boss: npc });
        this.saveSoon = true;
      } else this.banner(`<span class="big">${npc.name} defeated!</span>The spoils are yours.`);
      this.cine.bossDown(this);   // slow motion and a flash as it falls
    } else if (npc.champion) {
      this.msg(`You have defeated the ${npc.name}! Champions drop extra loot.${gap}`, 'level');
      this.addShake(3.5, 260);
    } else {
      this.msg(`You have defeated the ${npc.name}.${gap}`, 'combat');
    }
    this.totalKills++;
    professionKillQuip(this, npc);   // follower counts and portfolio notes
    this._gainMastery(npc);
    if (!byAlly) noteWeaponKill(this, npc);
    // Kill streak: chain kills (no more than ~30s apart) for a growing XP bonus.
    this.killStreak = (this.tickCount - this._lastKillTick <= STREAK_WINDOW_TICKS) ? this.killStreak + 1 : 1;
    this._lastKillTick = this.tickCount;
    if (this.killStreak > 1 && this.killStreak % 5 === 0) this.msg(`Kill streak ${this.killStreak}! Combat XP +${Math.round(Math.min(STREAK_MAX_BONUS, this.killStreak * STREAK_XP_PER_KILL) * 100)}%.`, 'level');
    this.bus.emit('xpbonus');
    this.kills[npc.npcId] = (this.kills[npc.npcId] || 0) + 1;
    if (this.world.country) noteOverseasKill(this, npc);
    if (npc.def.boss) recordTrophyClear(this, npc);
    if (npc.npcId === 'rat') updateFirstJourney(this);
    if (!byAlly) { this._gainAdrenaline(this._adrenTrait('kill')); Bless.faithGain(this, 'kill'); }   // kill adrenaline (Gladiators, Berserkers, Sorcerers), and Faith
    // The Holy path: each of your kills heals you a little.
    if (!byAlly && this.player.alive) {
      const kc = this.karmaCombat();
      if (kc.side === 'holy') {
        const heal = Math.min(this.maxHp() - this.player.hp, Math.ceil(this.maxHp() * kc.killHeal));
        if (heal > 0) { this.player.hp += heal; this.bus.emit('hp'); }
      }
    }
    // Award the rest of the fight's XP in the style used for the kill.
    const killRate = this.combatXpMult() * (1 + levelBonus / 100);
    { const mode = this.combatMode();
      const skill = CLASS_SKILL[mode] || 'attack';
      // Restore compressed life for the total. Hits still pay on displayed
      // damage and elite progress was already credited at the reward rate.
      const real = rewardLife(npc, npc.maxHp) * (npc.def.hpScale || 1);
      const xpMultiplier = npc.champion ? CHAMPION_XP_MULT : 1;
      const owed = (real * xpMultiplier - npc.maxHp * DAMAGE_XP_SHARE - (npc.eliteXpPaid || 0)) / KILL_XP_SHARE;
      if (owed > 0) for (const x of killXp(skill, owed)) this.skills.addXp(x.skill, x.xp * killRate); }
    if (npc.def.boss) {
      this.bossKills++;
      this.bossRecord.beat[npc.npcId] = true;   // auto battle will take it on again
      delete this.bossRecord.lost[npc.npcId];
      // A boss kill is a big payday: bonus XP in your combat style and Hitpoints.
      // A late boss's siege (npcs.js bossSiegeScale) lasts longer, so its bonus grows to match.
      const xp = Math.round((npc.def.level || 1) * BOSS_XP_PER_LEVEL * (npc.def.siege || 1) * killRate);
      const skill = CLASS_SKILL[this.combatMode()] || 'attack';
      // The line names what each skill really gained (rested XP, golden hours and all).
      const gain = (s, n) => `+${xpText(this.skills.addXp(s, n))} ${SKILL_BY_ID[s].name}`;
      const a = gain(skill, xp), h = gain('hitpoints', Math.round(xp / 3));
      this.msg(`Boss slain! ${a} and ${h} XP.${gap}`, 'level');
    }
    if ((npc.def.boss && this.quests.island_defender.state === 'active') ||
        this.quests.big_game_hunter.state === 'active') this.bus.emit('quest');
    const onTask = this.onSlayerTask(npc);   // (the last kill ends the task, so ask first)
    this.progressSlayer(npc);
    this.progressBounties(npc);
    this.checkAchievements();
    this._deathBurst(npc);
    let highlight = this.rollDrops(npc, true);
    this.pets.onKill(npc);   // a boss's very rare pet (pets.js)
    Life.lifeOnKill(this, npc, onTask);   // region reputation and the deeds townsfolk talk about
    // Slayer: a task monster sometimes drops a second helping of loot.
    if (onTask && Math.random() < this.slayerBonus().loot / 100) {
      const extra = this.rollDrops(npc, true, { bonusLoot: true });
      if (extra && (!highlight || extra.score > highlight.score)) highlight = extra;
      this.msg('Slayer bonus: extra loot!', 'system');
    }
    if (highlight) this._showDropHighlight(highlight);
    Culling.onKill(this, npc);   // codex mastery, Pest Control contracts, Stewardship, Hunter
    if (!this.world.country) this.worldEvents.onKill(npc, byAlly);
    this._refundRunes(npc);
    this._recoverArrows(npc);
    npc.die();
    if (this.player.target === npc) {
      if (this.player.action?.combatLock && !this.autoBattle) this._loseCombatLock();
      this.player.target = null;
    }
    // Auto battle moves straight on to the next fight (right after this attack
    // resolves) instead of idling until the next world tick.
    if (this.autoBattle) { this._autoLast = null; this._autoRetarget = true; }
    if (!this.world.country) RQ.onRegionKill(this, npc);
    if (this._questFoe === npc) this._questFoe = this._questTarget = null;
    if (!this.world.country) this.story.onKill(npc);   // lore page drops, lore guardians (story.js)
    const pc = this.quests.pest_control;
    if (pc.state === 'active' && npc.npcId === 'rat') {
      pc.kills++;
      if (pc.kills >= 8) {
        pc.state = 'done';
        if (this._questTarget === 'rat') this._questTarget = null;
        const reward = awardQuestPayout(this, QUEST_PAYOUTS.pest_control);
        this.msg(`Quest complete — Pest Control! ${reward}.`, 'level');
        this.banner('<span class="big">Quest complete!</span>Pest Control');
      } else this.msg(`Pest Control: ${pc.kills}/8 giant rats slain.`, 'system');
      this.bus.emit('quest');
    }
  }

  // ---------------- Daily bounties ----------------
  /** Make sure today's board exists (new day = three fresh bounties). */
  ensureBounties(today = dayKey()) {
    const b = this.bounties;
    if (b.day === today && b.list.length) return false;
    const seen = new Map(), fight = this.fightLevel();
    // A species may live at several levels. Offer its closest suitable
    // population, even when the first one placed was much stronger.
    for (const [zone, monsters] of this.regionalMonsters) {
      for (const [id, d] of monsters) {
        const old = seen.get(id);
        if (!old || Math.abs(d.level - fight) < Math.abs(old.level - fight)) {
          seen.set(id, { id, name: d.name, level: d.level, zone });
        }
      }
    }
    b.day = today;
    b.list = makeBounties(today, fight, [...seen.values()]);
    if (b.lastFull && b.lastFull !== prevDayKey(today) && b.lastFull !== today) b.streak = 0;   // missed a day
    this.bus.emit('bounties');
    return true;
  }

  progressBounties(npc) {
    const b = this.bounties;
    let changed = false;
    for (const t of b.list) {
      if (t.done || t.id !== npc.npcId) continue;
      // A cheaper population of the same species cannot pay the higher
      // bounty. Keep old boards usable if their former habitat is gone.
      if (this.regionalMonsters.get(t.zone)?.has(t.id) && npc._homeProfile?.zone !== t.zone) continue;
      t.have++;
      changed = true;
      if (t.have >= t.need) {
        t.done = true;
        const pay = Math.round(t.reward * streakMult(b.streak));
        this.inventory.add('coins', pay);
        this.bus.emit('sfx', 'achievement');
        this.msg(`Bounty complete: ${t.need} ${t.name}! +${pay} coins.`, 'level');
        this.banner(`<span class="big">Bounty complete!</span>+${pay} coins`);
        if (b.list.every((x) => x.done)) {
          b.streak = b.lastFull === prevDayKey(b.day) ? b.streak + 1 : 1;
          b.lastFull = b.day;
          const bonus = Math.round(b.list.reduce((a, x) => a + x.reward, 0) * 0.5 * streakMult(b.streak));
          this.inventory.add('coins', bonus);
          this.msg(`All of today's bounties done! Bonus +${bonus} coins. Streak: ${b.streak} day${b.streak === 1 ? '' : 's'}.`, 'level');
        }
      } else if (t.have % 5 === 0) this.msg(`Bounty: ${t.have}/${t.need} ${t.name}.`, 'system');
    }
    if (changed) this.bus.emit('bounties');
  }

  // ---------------- Day / night cycle ----------------
  // A full day/night cycle takes DAY_CYCLE_MS of real play time (pausing when
  // the tab is hidden, since it rides the same accumulated dt as everything
  // else). After dark, combat XP is boosted and ghostly champions roam more (see combatXpMult, NPC.maybeChampion).
  /** Phase in [0,1): 0 = midnight, 0.5 = high noon. */
  dayPhase() { return (this.playMs % DAY_CYCLE_MS) / DAY_CYCLE_MS; }
  /** Smooth brightness curve: 0 at midnight, 1 at noon. */
  daylightFactor() { return (Math.cos((this.dayPhase() - 0.5) * Math.PI * 2) + 1) / 2; }
  /** true from dusk through dawn (used to gate lamp glow / firefly ambience). */
  isNight() { return this.daylightFactor() < 0.4; }

  /** The level gap belongs to the foe that took the hit, even in an area attack. */
  foeLevelXpMult(npc) {
    if (npc.townRaid) return 0; // Temporary, scaled enemies pay out at the end of the raid.
    return 1 + foeLevelXpPercent(this.fightLevel(), npc.def) / 100;
  }
  // Area attacks can share the ordinary rate (night, Wilderness, streak,
  // fighting level and gate). Apply the level-gap bonus separately per foe.
  combatXpMult(npc = null, sharedRate = null) {
    const rate = sharedRate ?? (this.xpBreakdown().total * COMBAT_XP_RATE * combatLevelXpMult(this.fightingLevel()) * this.waves.xpMult());
    return npc ? rate * this.foeLevelXpMult(npc) : rate;
  }
  get killStreakTicksLeft() {
    return this.killStreak ? Math.max(0, this._lastKillTick + STREAK_WINDOW_TICKS + 1 - this.tickCount) : 0;
  }
  /** The level of the fighting skill your weapon trains (Melee, Ranged, Magic or the Dancer's pooled level). */
  fightingLevel() {
    const m = this.combatMode();
    return m === 'ranged' ? this.skills.ranged : m === 'magic' ? this.skills.magic : m === 'dance' ? this.skills.agility : this.skills.attack;
  }
  xpBreakdown() {
    const night = this.isNight() ? 1.5 : 1;
    const wl = this.wildernessLevel();
    const wild = wl ? 1 + WILD_XP_PER_LEVEL * wl : 1;
    const streak = 1 + Math.min(STREAK_MAX_BONUS, this.killStreak * STREAK_XP_PER_KILL);
    const blessed = this.blessedMs > 0 ? BLESS_XP : 1;   // a good deed's blessing (moralEvents.js)
    return { night, wild, wildLevel: wl, streak, streakKills: this.killStreak, blessed, total: night * wild * streak * blessed };
  }
  inWilderness() { return this.wildernessLevel() > 0; }
  /** 0 outside the Wilderness; 1 at its western edge rising to 10 deep in the east (Pulau Hantu). */
  wildernessLevel() {
    const p = this.player;
    if (!this.world.zoneAt(p.x, p.y)?.wilderness) return 0;
    const authored = this.world.legacyTile({ x: p.x, y: p.y });
    return Math.max(1, Math.min(10, 1 + Math.floor((authored.x - WILD_EDGE_X) / 5)));
  }

  /** Announce dusk and dawn, since night changes what's out there. */
  _checkNightfall() {
    const night = this.isNight();
    if (this._wasNight === undefined) { this._wasNight = night; return; }
    if (night === this._wasNight) return;
    this._wasNight = night;
    if (night) {
      this.msg('Night falls. Ghosts and bats stir, and champions roam more often. Combat XP +50% until dawn.', 'level');
      this.banner('<span class="big">Night hunt</span>+50% combat XP until dawn');
    } else this.msg('Dawn breaks. The night hunt bonus fades.', 'system');
    this.bus.emit('night', night);
  }
  /** The in-game hour, 0-24 (fractional). */
  gameHour() { return this.dayPhase() * 24; }
  /** Life skills whose golden hours are on now (skillhours.js): +50% XP. */
  goldenSkills() { return goldenSkills(this.gameHour()); }
  /** Announce new golden hours, sharing one banner for skills that start together. */
  _checkGoldenHours() {
    const now = goldenSkills(this.gameHour());
    const was = this._goldenWas;
    this._goldenWas = now;
    if (!was) return;   // the first tick only notes what's on
    const opened = now.filter((s) => !was.includes(s));
    // The Skills tab badges follow the clock, but only when the set of skills
    // changes: this used to fire every tick while any golden hour was on,
    // redrawing the Skills and Combat panels so often phone taps landed on
    // buttons that had just been replaced.
    if (!opened.length && was.length === now.length) return;
    if (opened.length) {
      const names = opened.map((s) => SKILL_BY_ID[s]?.name || s).join(' and ');
      const pct = Math.round((GOLDEN_HOUR_XP - 1) * 100);
      this.banner(`<span class="big">Golden hours</span>${names} +${pct}% XP`);
    }
    this.bus.emit('skills');
  }
  /** Flavour clock text, e.g. "11:42 PM" — purely cosmetic. */
  clockLabel() {
    const totalMin = Math.floor(this.dayPhase() * 24 * 60);
    let h = Math.floor(totalMin / 60), m = totalMin % 60;
    const suffix = h >= 12 ? 'PM' : 'AM';
    h = h % 12; if (h === 0) h = 12;
    return `${h}:${String(m).padStart(2, '0')} ${suffix}`;
  }

  // ---------------- Region / Wilderness ----------------
  updateRegion(arrivalStationId) {
    const z = this.world.zoneAt(this.player.x, this.player.y);
    const name = z ? z.name : this.world.country || 'Singapore';
    const wild = !!(z && z.wilderness);
    const lvl = this.wildernessLevel();   // same level the XP bonus uses
    // A crowded entrance can land the passenger beside the platform.
    const stationId = arrivalStationId || z?.stationId || this.world.objectAt(this.player.x, this.player.y)?.stationId;
    const firstStop = stationId && !this.stationsFound.has(stationId);
    if (firstStop) {
      this.stationsFound.add(stationId);
      this.saveSoon = true;
    }
    if (z && !z.instance && !this.zonesVisited.has(name)) {
      this.zonesVisited.add(name);
      this.checkAchievements();
    } else if (firstStop) this.checkAchievements();
    if (name !== this.currentZoneName) {
      // Back over a border you crossed a moment ago isn't news: auto gather's
      // traps either side of one told you the two regions' names 260 times in
      // half an hour. A region left under a minute ago isn't announced again,
      // unless you step back into it out of the Wilderness (wildLevel is still
      // the last tick's here): that line is all that tells you you're out.
      const back = !this.wildLevel && this._zoneLeft?.name === name && this.tickCount - this._zoneLeft.tick < 100;
      this._zoneLeft = { name: this.currentZoneName, tick: this.tickCount };
      this.currentZoneName = name;
      if (wild) {
        this.banner('<span class="big">&#9888; The Wilderness</span>Lawless and deadly &mdash; no safe healing. Beware bosses!');
        this.msg('You enter the Wilderness: combat XP rises the deeper you go (up to x6), but fight or flee!', 'combat');
      } else if (!back) {
        // Regions with a level band say so, on the scale their monsters show.
        const band = trainingBand(z);
        const levels = band ? 'Monsters level ' + band.label : '';
        this.msg(band ? `You enter ${name} (monsters level ${band.label}).` : `You enter ${name}.`, 'system');
        this.cine.enterRegion(name, { sub: levels, levels });
      }
    }
    if (lvl !== this.wildLevel) this.bus.emit('xpbonus');
    this.wildLevel = lvl;
    updateFirstJourney(this);
    this.ui?.setRegion?.(name, lvl);
  }

  rollDrops(npc, deferHighlight = false, { bonusLoot = false } = {}) {
    const def = npc.def;
    // All routes, including the extra Slayer roll and fitted copies, use
    // the encounter's own level. A player's rematch scaling grants no tiers.
    const equipmentLevel = rewardLevel(def);
    const tier = lootTier(equipmentLevel, def.boss);
    const eligible = id => minimumDropLevel(id, def.boss) <= equipmentLevel;
    const keepTableItem = (id) => eligible(id)
      && keepCombatDrop(id, Math.random, gearRetention(id, def.boss));
    const keepBonusGear = (id) => {
      const chance = gearRetention(id, def.boss);
      return eligible(id) && (chance === 1 || Math.random() < chance);
    };
    const loot = [];
    let highlight = null;
    const consider = (drop, title, score, detail = '') => {
      if (!highlight || score > highlight.score) highlight = { drop, title, score, detail };
    };
    for (const d of def.alwaysDrop || []) {
      if (!eligible(d.id)) continue;
      const q = d.min ? randInt(d.min, d.max) : 1;
      loot.push([d.id, q, 'common']);
    }
    // Champions add Champion bones (more from stronger bands); a few bosses add a named rare kind.
    if (npc.champion) loot.push(['champion_bones', championBoneQty(def.tierLevel || def.level || 1), 'rare']);
    const rareBone = def.boss && RARE_BOSS_BONES[npc.npcId];
    if (rareBone && Math.random() < RARE_BONE_CHANCE) {
      const [a, b] = RARE_BONE_QTY[rareBone], q = randInt(a, b);
      const drop = [rareBone, q, 'epic'];
      loot.push(drop);
      consider(drop, 'Rare drop', 40);
      this.msg(`A rare drop! ${q > 1 ? q + ' x ' : ''}${getItem(rareBone).name}.`, 'level');
    }
    // A champion's loot is CHAMPION_LOOT_KILLS normal kills' worth of its monster.
    // A ranked monster (Wild up to Divine) rolls more times too (rollRankLoot).
    const kills = npc.champion && !def.boss ? CHAMPION_LOOT_KILLS : def.boss ? 1 : rollRankLoot(def);
    if (def.dropTable && def.dropTable.length) {
      // Bosses roll their table ten times with retries for empty table entries;
      // champions roll it once per normal kill they're worth.
      const rolls = def.boss ? BOSS_LOOT_ROLLS : kills;
      const normal = !def.boss;
      for (let r = 0; r < rolls; r++) {
        let pick = weightedPick(def.dropTable);
        if (def.boss) for (let k = 0; pick.nothing && k < 5; k++) pick = weightedPick(def.dropTable);
        // Normal monsters drop gear much less often: most gear rolls become something else.
        // Accessories skip this reroll but still follow their power band.
        if (normal && !pick.nothing && getItem(pick.id).equip && !getItem(pick.id).equip.style && Math.random() < NORMAL_GEAR_SKIP) {
          for (let k = 0; !pick.nothing && getItem(pick.id).equip && k < 6; k++) pick = weightedPick(def.dropTable);
          if (!pick.nothing && getItem(pick.id).equip) continue;
        }
        if (pick.nothing || !keepTableItem(pick.id)) continue;
        const q = pick.min ? randInt(pick.min, pick.max) : 1;
        let rar = dropRarity(pick.id, 'table', { boss: !!def.boss });
        if (npc.champion && rar === 'common') rar = 'rare';
        loot.push([pick.id, q, rar]);
      }
    }
    // Rare drop table — small base chance, much higher for bosses, champions & high levels.
    const rareChance = def.boss ? 1 : Math.min(0.5, (def.tierLevel || def.level || 1) / 1200 + 0.01);
    // Bosses always roll the rare table five times; champions get a normal
    // kill's chance per kill they're worth.
    for (let rr = 0; rr < (def.boss ? 5 : kills); rr++) if (Math.random() < rareChance) {
      const pick = weightedPick(RARE_DROP_TABLE);
      // Ineligible rolls stay empty, preserving every other rare drop's odds.
      if (!keepTableItem(pick.id)) continue;
      const q = pick.min ? randInt(pick.min, pick.max) : 1;
      const drop = [pick.id, q, dropRarity(pick.id, 'rare')];
      loot.push(drop);
      const item = getItem(pick.id);
      const quantity = combatDropQuantity(def, pick.id, q, item.stackable);
      this.msg(`A rare drop! ${quantity > 1 ? quantity + ' x ' : ''}${item.name}.`, 'level');
      if (item.value >= 5000) consider(drop, 'Rare drop', pick.weight <= 2 ? 30 : 1);
    }
    // Bonus accessories and class picks use the same tier odds as the main table.
    if (def.boss || (npc.champion && Math.random() < CHAMPION_ACCESSORY_DROP_CHANCE)) {
      const mode = this.combatMode() === 'dance' ? 'melee' : this.combatMode();
      const acc = accessoriesFor(tier, mode);
      const id = acc.length && acc[Math.floor(Math.random() * acc.length)];
      if (id && keepBonusGear(id)) loot.push([id, 1, 'epic']);
    }
    // Fill the class-gear payout with different pieces when the tier has room.
    if (def.boss && this.jobClass) {
      const awarded = new Set();
      for (let k = 0; k < 3; k++) {
        let gear = classGearFor(this.jobClass, tier);
        if (!gear || awarded.has(gear)) {
          const alternatives = classGearOptions(this.jobClass, tier).filter((id) => !awarded.has(id));
          if (alternatives.length) gear = alternatives[Math.floor(Math.random() * alternatives.length)];
        }
        if (!gear) continue;
        awarded.add(gear);
        const piece = def.fieldParent ? fieldGearId(gear) : gear;
        if (!keepBonusGear(piece)) continue;
        loot.push([piece, 1, 'epic', 'boss']);
      }
    }
    if (def.boss) {
      const signatures = encounterSignatureDrops(npc.npcId, def.fieldParent);
      const fieldKit = def.fieldParent ? rollBossReward(signatures) : null;
      for (const { id: sid, classId, chance } of signatures) {
        if (!eligible(sid)) continue;
        if (def.fieldParent ? sid !== fieldKit : Math.random() >= chance) continue;
        const nm = getItem(sid).name, who = CLASS_BY_ID[classId]?.name;
        const drop = [sid, 1, 'legendary', 'sig'];
        loot.push(drop);
        this.msg(`Signature drop! ${nm}${who ? ` (for ${who})` : ''}`, 'level');
        consider(drop, 'Signature drop', 60, who ? `For ${who}` : '');
      }
    }
    // A world boss now and then leaves an upgraded gathering tool of its level (bosstools.js).
    const tool = bossToolDrop(npc);
    if (tool && eligible(tool[0])) {
      loot.push(tool);
      this.msg(`Tool drop! ${getItem(tool[0]).name}.`, 'level');
      consider(tool, 'World boss tool', 45);
    }
    // Upgrade materials: stones from anything (bosses and champions most), wards from bosses.
    // A late boss's longer siege (npcs.js bossSiegeScale) leaves a bigger pile of
    // stones, wards and scrolls, and a bigger hoard below, so they come as fast per
    // minute; an early boss's shorter fight (siege under 1) a smaller one, but
    // always at least one ward and scroll.
    const siege = def.boss ? def.siege || 1 : 1;
    if (def.boss) loot.push([UP_STONE, Math.round(randInt(20, 50) * siege), 'rare']);
    else {
      const stoneChance = combatDropChance(Math.min(0.12, 0.03 + (def.tierLevel || def.level || 1) / 2500));
      let stones = 0;
      for (let k = 0; k < kills; k++) if (Math.random() < stoneChance) stones++;
      if (npc.champion) stones = Math.max(2, stones);   // a champion always leaves a couple
      if (stones) loot.push([UP_STONE, stones, npc.champion ? 'rare' : 'common']);
    }
    if (def.boss) loot.push([UP_WARD, Math.max(1, Math.round(randInt(1, 3) * siege)), 'epic']);
    else if (Math.random() < (npc.champion ? CHAMPION_WARD_CHANCE : 0)) loot.push([UP_WARD, 1, 'epic']);
    // Refine scrolls: rare from monsters, likelier from champions, a few from every boss (see refine.js).
    const scrolls = refineScrollDrop(def.tierLevel || def.level || 1, def.boss ? 'boss' : npc.champion ? 'champion' : 'normal');
    if (scrolls) loot.push([REFINE_SCROLL, Math.max(1, Math.round(scrolls * siege)), def.boss ? 'epic' : 'rare']);
    loot.push(...Ench.shardLoot(this, def, npc, siege));   // arcane shards for Enchanting (enchanting.js)
    // Treasure trails: a rare clue scroll, if you aren't already carrying one.
    if (!this.clue && !this._holdsClue()) {
      const clueChance = combatDropChance(Math.min(0.05, (def.tierLevel || def.level || 1) / 3000 + (def.boss ? 0.04 : 0.006)));
      if (Math.random() < clueChance) {
        const tier = clueTierForLevel(def.tierLevel || def.level || 1);
        loot.push([CLUE_TIERS[tier].item, 1, 'epic']);
        this.msg('You find a clue scroll!', 'level');
      }
    }
    // Weapons mostly drop as your own class's equivalent, so loot stays useful.
    const myType = this.jobClass && CLASS_BY_ID[this.jobClass]?.weapon;
    if (myType) {
      for (const l of loot) {
        if (l[3] === 'sig') continue;   // a signature weapon stays itself, whoever it's for
        const original = l[0];
        const t = getItem(l[0]).equip?.weaponType;
        if (t && !canWield(this.jobClass, t) && Math.random() < CLASS_LOOT_SHARE) l[0] = equivalentWeapon(l[0], myType);
        // Armour of another class's kind mostly turns into your own kind.
        const fam = getItem(l[0]).equip?.family, mine = ARMOUR_FAMILY[this.jobClass];
        if (fam && mine && fam !== mine && Math.random() < CLASS_LOOT_SHARE) l[0] = equivalentArmour(l[0], mine);
        if (l[0] !== original && !eligible(l[0])) l[0] = original;
        // Arrows drop as rounds of the same metal for a gun user.
        if (Rounds.classUsesGuns(this.jobClass)) {
          const rounds = Rounds.roundsForArrow(l[0], tier, this.jobClass);
          if (rounds) l[0] = rounds;
        }
      }
    }
    for (const l of loot) {
      if (def.boss || l[0] === 'coins') l[1] = combatDropQuantity(def, l[0], l[1], def.boss && getItem(l[0]).stackable);
    }
    // A champion's many rolls: stack repeats of the same stackable into one pile.
    if (kills > 1) {
      const piles = new Map();
      for (let i = loot.length - 1; i >= 0; i--) {
        const l = loot[i];
        if (!getItem(l[0]).stackable) continue;
        const first = piles.get(l[0]);
        if (first) { first[1] += l[1]; loot.splice(i, 1); } else piles.set(l[0], l);
      }
    }
    // Trophies enter after class substitutions so they always keep their identity.
    const trophy = def.boss && rollBossReward(def.trophyDrops);
    if (trophy && eligible(trophy)) {
      const drop = [trophy, 1, 'legendary'];
      loot.push(drop);
      consider(drop, 'Boss trophy', 50);
      this.msg(`Boss trophy! ${getItem(trophy).name}.`, 'level');
    }
    let classDrop = null;
    if (!bonusLoot && def.boss && !npc.wave && !npc.temporary) {
      for (const { id, qty } of def.victoryDrops || []) {
        if (!eligible(id)) continue;
        const drop = [id, qty, 'legendary'];
        loot.push(drop);
        consider(drop, 'Victory reward', 53);
      }
      if (this.jobClass) {
        const [gear] = encounterClassEquipment(npc.npcId, def.fieldParent, this.jobClass);
        if (gear && eligible(gear.id) && Math.random() < CLASS_EQUIPMENT_DROP_CHANCE) {
          classDrop = [gear.id, 1, 'epic'];
          loot.push(classDrop);
          consider(classDrop, 'Class equipment', 54);
        }
      }
    }
    // World champions roll their own equipment once per defeat, after class
    // substitutions. The ordinary loot repeats and Slayer bonuses are separate.
    let championDrop = null;
    if (!bonusLoot && npc.champion && !def.boss && !npc.wave && !npc.temporary && naturalSpawn(npc)) {
      if (Math.random() < CHAMPION_GEAR_DROP_CHANCE) {
        const [id] = championGearFor(equipmentLevel, this.combatMode());
        if (id && eligible(id)) {
          championDrop = [id, 1, 'epic'];
          loot.push(championDrop);
          consider(championDrop, 'Champion equipment', 55);
          this.msg(`Champion equipment! ${getItem(id).name}.`, 'level');
        }
      }
      const [gear] = this.jobClass ? classEquipmentFromChampion(equipmentLevel, this.jobClass) : [];
      if (gear && eligible(gear.id) && Math.random() < CHAMPION_GEAR_DROP_CHANCE) {
        classDrop = [gear.id, 1, 'epic'];
        loot.push(classDrop);
        consider(classDrop, 'Class equipment', 54);
      }
    }
    // Gear quality: the copy that drops keeps it (loot.js), and it multiplies that copy's stats.
    for (const l of loot) {
      if (!getItem(l[0]).equip) continue;
      const q = rollQuality(l[3] === 'boss' || def.boss ? 'boss' : npc.champion ? 'champion' : 'normal', Math.random, tier);
      const namedDrop = l[3] === 'sig' || l[0] === trophy;
      l.length = 3;
      if (!q) continue;
      const rarity = QUALITY[q].rarity;
      if (namedDrop) l[2] = 'legendary';
      else if ((l !== championDrop && l !== classDrop) || RARITY[rarity].rank > RARITY.epic.rank) l[2] = rarity;
      l[3] = q;
      this._announceQuality(l[0], q);
      if (q === 'mythic') consider(l, 'Mythic drop', def.boss ? 3 : 35);
      else if (q === 'legendary') consider(l, 'Legendary drop', 2);
    }
    if (!bonusLoot) BossParts.finishParts(this, npc, loot);
    Play.trimLoot(this, loot);   // automatic play with no Focus left: a lighter haul
    this.collection.onDrops(npc, loot);   // tick off the Collection log
    this._autoLoot(loot, npc.x, npc.y);
    if (highlight && !deferHighlight) this._showDropHighlight(highlight);
    return highlight;
  }

  _showDropHighlight({ drop, title, score, detail }) {
    const id = drop[0], name = getItem(id).name;
    if (score >= 30) {
      this.bus.emit('celebration', { title, name, itemId: id, detail });
      this.saveSoon = true;
    } else this.banner(`<span class="big">${title}!</span>${name}`);
  }

  /** Each quality roll still gets its own line in the log. */
  _announceQuality(id, q) {
    const Q = QUALITY[q];
    this.msg(`${qualityName(id, q)}! ${AOrAn(Q.label)} copy: +${Math.round(Q.gain * 100)}% to its stats.`, `qual-${q}`);
  }

  /** Every kill trains the gear you are wearing: each gear type worn gains
   *  mastery XP (by the monster's level; more for a champion or boss, see
   *  killMastery), and may rank up. Past Ascended only world bosses count.
   *  (Two pieces of one type, such as a pair of daggers, train it once.) */
  _gainMastery(npc) {
    const pts = killMastery(npc), cap = isWorldBoss(npc) ? TOP_XP : BATTLE_CAP;
    const types = new Map();
    for (const s of EQUIP_SLOTS) { const id = this.equipment.get(s); if (id && getItem(id).equip?.bonuses && !types.has(masteryType(id))) types.set(masteryType(id), id); }
    if (!types.size) return;
    for (const id of types.values()) this._addMastery(id, pts, cap);
    this.equipment._changed();
  }

  /** Add mastery XP to `id`'s gear type, but not past `cap` (XP already past
   *  it stays), announcing a new rank (with a banner from Master up). Kills,
   *  sacrifices and fed materials all come through here. */
  _addMastery(id, pts, cap = TOP_XP) {
    const before = this.equipment.masteryRank(id), have = this.equipment.masteryXp(id);
    if (have >= cap) return;
    this.equipment.setMastery(id, Math.min(cap, have + pts));
    const after = this.equipment.masteryRank(id);
    if (after > before) {
      const R = MASTERY_RANKS[after], type = masteryTypeName(id);
      this.msg(`${type} mastery reached ${R.name}!`, 'level');
      if (after >= BANNER_RANK) this.banner(`<span class="big">${R.name} mastery!</span>${type}`);
    }
  }

  /** Fan out the drops briefly before automatic collection shows them flying to the pack. */
  _autoLoot(loot, x, y, recovered = false, pillageSource = null) {
    // Keep each pillage target's bundles together through the bonus beam so the
    // pickup log can show a single receipt with the source and actual roll.
    const pillageDelay = pillageSource && Math.max(...loot.map(([, , rarity]) => lootDelay(rarity)));
    let best = 'common';
    loot.forEach(([id, qty, rarity = 'common', q], i) => {
      const gi = this.world.addGroundItem(id, qty, x, y);
      if (q) gi.q = q;   // a quality copy keeps its quality all the way into the pack
      if (recovered) gi.recovered = true;   // your own arrows, picked back up (_recoverArrows)
      const a = (i / Math.max(1, loot.length)) * Math.PI * 2 + Math.random();
      gi.ox = Math.cos(a) * 9; gi.oy = Math.sin(a) * 5;     // pixel scatter
      gi.born = gameNow();
      gi.fromKill = true;
      gi.rarity = rarity;
      if (pillageSource) gi.pillageSource = pillageSource;
      gi.lootAt = this.tickCount + (pillageDelay || lootDelay(rarity));       // rare drops linger so you see the beam
      if (RARITY[rarity].rank > RARITY[best].rank) best = rarity;
    });
    if (best !== 'common') {
      this.bus.emit('sfx', best === 'rare' ? 'droprare' : 'dropepic', { x, y });
      if (best === 'legendary') this.addShake(3, 240);
    }
  }

  /** Collect loose rewards from anywhere without touching the player's action or route. */
  collectLoot(force = false) {
    if (!this.world.groundItems.length) return;
    const p = this.player;
    const got = [], back = [];   // back: your own arrows, picked back up from a kill
    let quantity = 0, backQty = 0;
    let special = false, pillageReceipts;
    // The bag is told once, after the sweep: a busy fight's dozens of drops a
    // tick each had every bag listener rescan the whole (late-game, huge) pack.
    const held = this.inventory.hold();
    try {
      for (const gi of [...this.world.groundItems]) {
        if (!force && gi.fromKill && this.tickCount < gi.lootAt) continue;   // let the rarity effect finish
        // Your own arrows go back into the ammo slot when it holds the same kind.
        const toSlot = gi.recovered && this.equipment.ammo?.id === gi.id;
        const added = toSlot ? (this.equipment.changeAmmo(gi.qty), gi.qty) : this.inventory.add(gi.id, gi.qty, gi.q);
        if (added <= 0) continue;
        const rar = RARITY[gi.rarity];
        if (gi.recovered) { backQty += added; back.push(`${added} ${Rounds.ammoName(gi.id, added)}`); }
        else if (gi.pillageSource) {
          pillageReceipts ??= new Map();
          if (!pillageReceipts.has(gi.pillageSource)) pillageReceipts.set(gi.pillageSource, []);
          const bonus = gi.rarity === 'rare' ? ' (bonus)' : '';
          pillageReceipts.get(gi.pillageSource).push(`${added} × ${getItem(gi.id).name}${bonus}`);
        } else {
          quantity += added;
          if (rar && rar.rank > 0) special = true;
          got.push(`${added > 1 ? added + ' x ' : ''}${qualityName(gi.id, gi.q)}${rar && rar.rank > 0 && !gi.q ? ` (${rar.label})` : ''}`);
        }
        if (!this.skipPresentation) {
          const c = p.renderCenter();
          this.effects.push({ type: 'lootfly', id: gi.id, rarity: gi.rarity, x: gi.x * TILE + TILE / 2 + (gi.ox || 0), y: gi.y * TILE + TILE * 0.62 + (gi.oy || 0), ex: c.x, ey: c.y - 10, life: 420, maxLife: 420 });
        }
        if (added === gi.qty) this.world.removeGroundItem(gi);
        else gi.qty -= added;
      }
    } finally { if (held) this.inventory.release(); }
    if (pillageReceipts) {
      for (const [name, items] of pillageReceipts) this.msg(`${name} · Looted ${items.join(', ')}.`, 'level');
      this.saveSoon = true;
    }
    if (got.length) {
      this.msg(`You loot: ${got.join(', ')}.`, special ? 'level' : 'game', special ? undefined : { kind: 'loot', quantity });
    }
    if (got.length || pillageReceipts) this.bus.emit('sfx', 'pickup');
    // Folded into the loot row with the drops, so auto battle's kills stay quiet.
    if (back.length) this.msg(`You pick up ${back.join(', ')}.`, 'game', { kind: 'loot', quantity: backQty });
  }

  _holdsClue() { return this.inventory.slots.some((s) => s && s.id.startsWith('clue_scroll_')); }

  // ---------------- New skills: Prayer, Thieving, Agility ----------------
  /** Bury bones from a stack (any kind): 100 at a time by default, or `count` (Infinity = the whole stack).
   *  Offering at an A-Worthy Monument (`altar`) pays ALTAR_XP_MULT x. Each bone also restores a little Faith. */
  buryBones(index, count = BURY_BATCH, altar = false, quiet = false) {
    const s = this.inventory.slotAt(index);
    if (!s || !isBone(s.id)) { this.msg('You can only bury bones.'); return 0; }
    if (altar && !this.nearShrine()) { this.msg('You need to be at an A-Worthy Monument to offer bones.'); return 0; }
    const it = getItem(s.id), n = Math.min(s.qty, count);
    this.inventory.removeAt(index, n);
    this.skills.addXp('prayer', boneXp(s.id) * n * (altar ? this.altarMult() : 1));
    // Only the first few bones of a click restore Faith, so a big stack can't stand in for a monument mid-fight.
    this.prayerPoints = Math.min(this.maxPrayer(), this.prayerPoints + (it.prayerRestore || 1) * Math.min(n, BURY_RESTORE_CAP));
    this.bus.emit('prayer');
    this.addGood(Math.min(n, 10)); // honouring the dead is a small good
    this.spawnSparkle(this.player, altar ? '#9adcff' : '#ffe89a', Math.min(24, 6 + n));
    const what = n > 1 ? `${n} ${it.name.toLowerCase()}` : `the ${it.name.toLowerCase()}`;
    this.msg(altar ? `You offer ${what} at the monument.` : `You bury ${what}.`, 'system');
    if (n > 0) {
      if (!quiet) this.bus.emit('sfx', altar ? 'interact:offer' : 'interact:bury');
      const p = this.player;
      const target = altar && this.world.objects.find((o) => o.def.type === 'shrine' && chebyshev(p.x, p.y, o.x, o.y) <= ALTAR_RANGE);
      this.bus.emit('skillpose', { id: altar ? 'offer' : 'bury', prop: it.id, target });
    }
    return n;
  }
  /** Bury (or offer) every kind of bone in the pack. Walks backwards: removeAt only nulls a slot
   *  and _pad only trims trailing nulls, so lower indices stay valid. */
  buryAllBones(altar = false) {
    if (altar && !this.nearShrine()) { this.msg('You need to be at an A-Worthy Monument to offer bones.'); return 0; }
    let total = 0;
    for (let i = this.inventory.size - 1; i >= 0; i--) { const s = this.inventory.slotAt(i); if (s && isBone(s.id)) total += this.buryBones(i, Infinity, altar, true); }
    if (total) this.bus.emit('sfx', altar ? 'interact:offer' : 'interact:bury');
    else this.msg('You have no bones.');
    return total;
  }
  /** Prayer never spends a bone or other item. Bag shortcuts to the
   *  offerings window also allow a deliberate prayer while still in reach. */
  prayAtMonument() {
    const obj = nearbyMonument(this);
    if (!obj || !this.player.alive) {
      this.msg('Stand beside an A-Worthy Monument to pray.');
      return false;
    }
    this._prayAt(obj);
    return true;
  }

  _prayAt(obj) {
    const home = obj.def.homeAltar;
    this.player.hp = this.maxHp();
    this.prayerPoints = this.maxPrayer();
    this.bus.emit('hp'); this.bus.emit('prayer');
    this.spawnSparkle(this.player, '#9adcff', 16);
    this.bus.emit('skillpose', { id: 'pray', target: obj });
    this.msg(home ? 'You kneel at your home altar. Your health and Faith are restored.' : 'You kneel at the A-Worthy Monument. Your health and Faith are restored.', 'system');
    if (home && this.inventory.slots.some((x) => x && isBone(x.id))) this.msg(`You could offer your bones here for ${this.home.altarMult()}x Prayer XP (right-click them).`, 'system');
    this.addGood(1);
    if (!home) this.markPillar('monument');
  }

  /** The bag asks about bone offerings often. Limit the search to nearby cells. */
  _nearbyAltars() {
    const { x, y } = this.player, r = ALTAR_RANGE;
    return this.world.objectsIn(x - r, y - r, x + r, y + r).filter((o) => o.def.type === 'shrine');
  }
  nearShrine() { return this._nearbyAltars().length > 0; }
  /** What offering bones pays here: ALTAR_XP_MULT at a monument, less at a home altar (home.js) until its top tier. */
  altarMult() {
    const near = this._nearbyAltars();
    return near.some((o) => !o.def.homeAltar) || !near.length ? ALTAR_XP_MULT : this.home.altarMult();
  }

  startPickpocket(npc) {
    if (!npc?.alive || !npc.def.role || npc.def.moral) { this.msg("You can't pickpocket that."); return false; }
    const needed = npc.def.thieving?.level || 1;
    if (this.skills.level('thieving') < needed) { this.msg(`You need Thieving level ${needed} to pick the ${npc.name}'s pocket.`, 'system'); return false; }
    const target = Life.holdNpc(this, npc);
    return this.beginAction({ type: 'thieve', npc, target }, target, true);
  }

  pickpocket(npc) {
    if (!npc?.alive || !npc.def.role) return false;
    const lvl = this.skills.level('thieving');
    // A mark (the endgame marks: def.thieving) has a level and a loot table of
    // its own, rolled once a pick like a stall's; its XP is fixed, not by level.
    const t = npc.def.thieving;
    if (t) {
      if (lvl < t.level) { this.msg(`You need Thieving level ${t.level} to pick the ${npc.name}'s pocket.`, 'system'); return false; }
      const pick = weightedPick(t.loot);
      const qty = pick.min ? randInt(pick.min, pick.max) : 1;
      this.inventory.add(pick.id, qty);
      this.collection.onGather('thieve', pick.id, qty);
      const purse = payTheft(this, t.xp, lvl, specialtyRate(this, 'pickpocket'));   // XP and Light fingers' coins (thieving.js)
      this.addEvil(1); // theft tips you toward evil
      this.bus.emit('skillpose', { id: 'pickpocket', target: npc });
      this.msg(`You pick the ${npc.name}'s pocket and steal ${qty > 1 ? qty + ' x ' : ''}${getItem(pick.id).name}${purse ? ` (and ${purse.toLocaleString('en-GB')} coins)` : ''}.`, 'system');
      this.bus.emit('sfx', 'interact:thieve');
      return true;
    }
    // Pickpocketing never fails any more (life skills never fail).
    {
      let coins = randInt(3, 12) + Math.floor(resourceTier(lvl) * 1.5);
      this.inventory.add('coins', coins);
      // Thieving's own multiple and Light fingers' coins: thieving.js.
      coins += payTheft(this, pickpocketXp(lvl), lvl, specialtyRate(this, 'pickpocket'));
      this.addEvil(1); // theft tips you toward evil
      this.bus.emit('skillpose', { id: 'pickpocket', target: npc });
      this.msg(`You pick the ${npc.name}'s pocket and steal ${coins} coins.`, 'system');
      this.bus.emit('sfx', 'interact:thieve');
    }
    return true;
  }

  resolveAgility(obj) {
    const d = obj.def;
    if (d.level && this.skills.level('agility') < d.level) {
      this.msg(`You need Agility level ${d.level} for the ${d.name}.`, 'system');
      return false;
    }
    // A course obstacle can't be crossed again until the rest of the lap is
    // done (standing on one used to repeat it every tick).
    const course = d.markChance !== undefined ? this._agilityCourse(obj) : null;
    if (course && this._agilityLap.has(obj.uid)) {
      this.msg(`You've done the ${d.name.toLowerCase()} this lap. Run the rest of the course first.`, 'system');
      return false;
    }
    const lvl = this.skills.level('agility');
    const xpScale = this.agilityXpScale(lvl);
    this.skills.addXp('agility', (d.xp || 18) * xpScale, 'course');
    this.bus.emit('sfx', 'interact:agility');
    this.runEnergy = Math.min(100, this.runEnergy + 8);
    this.bus.emit('run');
    this.spawnPoof(obj.x * TILE + TILE / 2, obj.y * TILE + TILE / 2 - 6, '#8fd6ff');
    this.bus.emit('skillpose', { id: agilityClipId(obj), target: obj, agility: true });
    if (!course?.length) return true;   // a lone obstacle is a lap of its own: keep training

    // Course lap tracking: a lap is every obstacle of the course you have the
    // level for, once each, in any order.
    const lap = agilityLapKey(course);
    if (!course.some((o) => this._agilityLap.has(o.uid))) this._fieldLap = { lap, began: this.tickCount };
    this._agilityLap.add(obj.uid);
    let mark = Math.random() < agilityMarkChance(this, d.markChance);
    const usable = course.filter((o) => !o.def.level || lvl >= o.def.level);
    const left = usable.filter((o) => !this._agilityLap.has(o.uid));
    if (!left.length) {
      this._agilityLap.clear();
      if (usable.length === course.length) {
        // A full lap: a bonus worth 60% of the last obstacle, and a guaranteed
        // mark. (Below the level for every obstacle you just go round again.)
        this.skills.addXp('agility', Math.round((d.xp || 30) * 0.6 * xpScale) * specialtyRate(this, 'finish-lap'), 'course');
        mark = true;
        this.msg('You complete a lap of the course!', 'system');
        if (this._fieldLap?.lap === lap) recordAgilityLap(this, lap, this._fieldLap.began, obj);
      }
    }
    if (mark) {
      this.inventory.add('mark_of_grace', 1);
      this.spawnSparkle(this.player, '#5fd0a0', 8);
      this.msg('You find a Mark of grace.', 'system');
    }
    // Head on to the nearest obstacle still to do (with auto gather on, start
    // the next lap too); otherwise stop here.
    const next = left.length ? left : (this.autoGather ? usable : []);
    const p = this.player;
    const to = next.reduce((a, o) => (!a || chebyshev(p.x, p.y, o.x, o.y) < chebyshev(p.x, p.y, a.x, a.y) ? o : a), null);
    if (to === obj) return true;   // a new lap starts right here
    return to ? this.beginAction({ type: 'agility', obj: to }, { x: to.x, y: to.y }, true) : false;
  }

  /** The XP multiplier on an obstacle's listed XP at an Agility level: grows
   *  with level up to 99, then follows the life-skill rate past 99. */
  agilityXpScale(lvl) {
    return AGILITY_XP_MULT * (1 + Math.min(lvl, AGILITY_XP_LEVEL_CAP) / AGILITY_XP_DIV) * pastCapXpMult(lvl);
  }

  /** The obstacles of the course `obj` belongs to: every Mark-of-grace obstacle
   *  near it (worked out once per obstacle; the world's objects never move). */
  _agilityCourse(obj) {
    const m = (this._courses ||= new Map());
    if (!m.has(obj.uid)) m.set(obj.uid, this.world.objects.filter((o) => o.def.type === 'agility' &&
      o.def.markChance !== undefined && chebyshev(o.x, o.y, obj.x, obj.y) <= 12));
    return m.get(obj.uid);
  }

  /** Trade Marks of grace for Agility XP: each is worth MARK_XP_CROSSINGS zip-line
   *  crossings' listed XP (a fixed amount). Trades the whole stack by default. */
  useMarkOfGrace(index, count = Infinity) {
    const s = this.inventory.slotAt(index);
    if (!s || s.id !== 'mark_of_grace') return;
    const n = Math.min(s.qty, count);
    if (n <= 0) return;
    this.inventory.removeAt(index, n);
    const each = this.markOfGraceXp();
    this.skills.addXp('agility', each * n, 'course');
    this.spawnSparkle(this.player, '#5fd0a0', Math.min(24, 8 + n));
    this.msg(n > 1 ? `You trade ${n} Marks of grace for Agility experience.` : 'You trade a Mark of grace for Agility experience.', 'system');
  }

  /** Agility XP (before the global XP rate) one Mark of grace is worth right now. */
  markOfGraceXp() {
    return MARK_XP;
  }

  // ---------------- Thieving: market stalls ----------------
  _canStealFromStall(def, level = this.skills.level('thieving')) {
    if (!def.level || level >= def.level) return true;
    this.msg(`You need Thieving level ${def.level} to steal from the ${def.name}.`, 'system');
    return false;
  }

  /** One attempt at a stall. Given the stall action `a`, a success keeps you
   *  at the stall, waiting quietly for it to restock and stealing again, until
   *  you're caught or move off. */
  stealFromStall(obj, a = null) {
    const d = obj.def;
    if (obj.depleted) {
      if (a?.stealing) return true;   // wait for the restock
      this.msg('The stall has nothing left — wait for it to restock.', 'system'); return false;
    }
    const lvl = this.skills.level('thieving');
    if (!this._canStealFromStall(d, lvl)) return false;
    // Success scales with level over the stall's requirement, from a half at
    // that level (or the stall's own `sure`: the endgame chests are surer, so
    // a new tier doesn't start far behind the one before it).
    const chance = stallChance(d, lvl);
    if (Math.random() < chance) {
      const pick = weightedPick(d.loot);
      const qty = pick.min ? randInt(pick.min, pick.max) : 1;
      this.inventory.add(pick.id, qty);
      const purse = payTheft(this, d.xp || 16, lvl);   // XP and Light fingers' coins (thieving.js)
      if (a) a.purse = purse;   // (an unlock's double copies the loot, not these)
      this.addEvil(1); // stealing from stalls is an evil deed
      const name = getItem(pick.id).name;
      this.msg(`You steal ${qty > 1 ? qty + ' x ' : ''}${name} from the ${d.name}${purse ? ` (and ${purse.toLocaleString('en-GB')} coins)` : ''}.`, 'system');
      obj.depleted = true;
      // Carry the fractional tick across thefts so even short restocks gain speed.
      const restock = Math.round((stallRestockTicks(this, d) + (obj._restockCarry || 0)) * 1000) / 1000;
      obj.respawnTimer = Math.floor(restock);
      obj._restockCarry = restock - obj.respawnTimer;
      this.bus.emit('sfx', 'interact:stall');
      this.bus.emit('skillpose', { id: 'stall', target: obj });
      if (a) { a.stealing = true; return true; }
    } else {
      // A clip round the ear, never a knock-out: a new thief at the food stall
      // used to be caught to death over and over (it stays at 1 HP at worst).
      const dmg = Math.min(randInt(1, 3), Math.max(0, this.player.hp - 1));
      if (dmg > 0) { this.player.takeDamage(dmg); this.addHitsplat(this.player, dmg); this.bus.emit('hp'); }
      this.playerStun = STALL_STUN_TICKS;
      this.msg(`You're caught stealing from the ${d.name} and are stunned!`, 'combat');
    }
    return false; // caught (or a one-off attempt): stop
  }

  // ---------------- Treasure trails (clue scrolls) ----------------
  /** Read a clue scroll: start its trail, re-show the riddle, or dig if on the spot. */
  readClue(index) {
    if (this.world.country) return this.msg('Return to Singapore to follow this treasure trail.', 'system');
    const s = this.inventory.slotAt(index);
    if (!s || !s.id.startsWith('clue_scroll_')) return;
    const tierKey = s.id.replace('clue_scroll_', '');
    if (this.clue && this.clue.item === s.id) {
      const spot = this.clue.spots[this.clue.step];
      if (chebyshev(this.player.x, this.player.y, spot.x, spot.y) <= 1) this.digClue();
      else this.msg(`Clue: ${spot.hint}`, 'system');
      return;
    }
    if (this.clue) { this.msg('Finish your current treasure trail first.', 'system'); return; }
    const tier = CLUE_TIERS[tierKey];
    if (!tier) return;
    // Build a fresh trail of distinct dig spots.
    const pool = [...CLUE_SPOTS];
    const spots = [];
    for (let i = 0; i < tier.steps && pool.length; i++) spots.push(this.world.authoredTile(pool.splice(randInt(0, pool.length - 1), 1)[0]));
    this.clue = { tier: tierKey, item: tier.item, casket: tier.casket, step: 0, spots };
    this.msg(`You read the ${getItem(s.id).name}. ${spots.length} dig spots to find.`, 'level');
    this.msg(`Clue: ${spots[0].hint}`, 'system');
    this.bus.emit('clue');
  }

  digClue() {
    if (this.world.country) return this.msg('This treasure is in Singapore.', 'system');
    if (!this.clue) return;
    this.spawnPoof(this.player.x * TILE + TILE / 2, this.player.y * TILE + TILE / 2 + 4, '#caa15a');
    this.bus.emit('sfx', 'pickup');
    this.clue.step++;
    if (this.clue.step >= this.clue.spots.length) {
      const casket = this.clue.casket;
      const itemId = this.clue.item;
      this.clue = null;
      const idx = this.inventory.slots.findIndex((s) => s && s.id === itemId);
      if (idx >= 0) this.inventory.removeAt(idx, 1);
      this.inventory.add(casket, 1);
      this.msg('You dig up a reward casket! Open it to claim your loot.', 'level');
      this.banner('<span class="big">Treasure found!</span>A reward casket is yours.');
      this.spawnSparkle(this.player, '#ffd24a', 16);
    } else {
      this.msg(`You dig... and uncover the next clue! Clue: ${this.clue.spots[this.clue.step].hint}`, 'system');
    }
    this.bus.emit('clue');
  }

  /** Open a reward casket: roll its tier's loot table a few times. */
  openCasket(index) {
    const s = this.inventory.slotAt(index);
    if (!s || !s.id.startsWith('reward_casket_')) return;
    const casket = s.id;
    const tier = CLUE_TIERS[casket.replace('reward_casket_', '')];
    if (!tier) return;
    this.inventory.removeAt(index, 1);
    const won = [], prizes = [];
    for (let i = 0; i < (tier.rolls || 2); i++) {
      const pick = weightedPick(tier.reward);
      const q = pick.min ? randInt(pick.min, pick.max) : 1;
      const id = Rounds.roundsForClass(pick.id, this.jobClass);
      this.inventory.add(id, q);
      this.collection.record(`clue:${casket.replace('reward_casket_', '')}`, pick.id, q);
      prizes.push(id);
      won.push(`${q > 1 ? q + ' x ' : ''}${getItem(id).name}`);
    }
    this.spawnSparkle(this.player, '#ffd24a', 16);
    this.msg(`The casket contained: ${won.join(', ')}.`, 'level');
    this.banner(`<span class="big">Casket loot!</span>${won.join(', ')}`);
    this.bus.emit('casketOpened', { casket, prizes });
    this.bus.emit('clue');
  }

  /** Open a bird's nest (from woodcutting) for coins or a gem. */
  openNest(index) {
    const s = this.inventory.slotAt(index);
    if (!s || s.id !== 'birds_nest') return;
    this.inventory.removeAt(index, 1);
    const table = [
      { id: 'coins', min: 60, max: 450, weight: 50 },
      { id: 'sapphire', weight: 18 }, { id: 'emerald', weight: 12 },
      { id: 'ruby', weight: 7 }, { id: 'diamond', weight: 3 },
    ];
    const pick = weightedPick(table);
    const q = pick.min ? randInt(pick.min, pick.max) : 1;
    this.inventory.add(pick.id, q);
    this.spawnSparkle(this.player, '#caa15a', 8);
    this.msg(`The bird's nest held ${q > 1 ? q + ' x ' : ''}${getItem(pick.id).name}.`, 'level');
  }

  // ---------------- Boss mechanics ----------------
  spawnNpc(npcId, x, y, { temporary = false, wander = 3, statMul, overworld = false } = {}) {
    const n = new NPC(npcId, x, y, wander, statMul ? { statMul } : null, overworld && !temporary);
    n.wander = wander;          // an explicit 0 means "stay put" (the constructor would fall back to the default)
    n.temporary = temporary;
    if (temporary) this.hasTemps = true;
    this.npcs.push(n);
    return n;
  }

  /** World boss: every WORLD_BOSS_EVERY ticks, if none is about, a random boss
   *  (one of the few nearest your fight level) rises 8-14 tiles away and hunts
   *  you using its usual combat stats. It leaves after WORLD_BOSS_STAY ticks
   *  unless you're fighting it. */
  _tickWorldBoss() {
    const wb = this._worldBoss;
    if (wb && wb.alive && this.tickCount > wb.worldBossUntil && wb.target !== this.player) {
      this.msg(`${wb.name} fades back into the wilds.`, 'system');
      this._npcIndex.sync().remove(new Set([wb])); this._worldBoss = null;
    } else if (wb && wb.alive && this._worldBossInTown(this.player.x, this.player.y)) {
      // Retreating into town is safe: it won't follow you in and fight there.
      this.msg(`${wb.name} loses your trail and fades back into the wilds.`, 'system');
      if (this.player.target === wb) this.player.target = null;
      this._npcIndex.sync().remove(new Set([wb])); this._worldBoss = null;
    }
    if (this.tickCount % WORLD_BOSS_EVERY !== 0 || this._worldBoss || !this.player.alive || this.waves.active) return;
    // Not for players who couldn't beat even an ordinary boss yet: it would only
    // hunt them down again and again (the same check auto battle uses).
    if (!this._worldBossFair()) return;
    // Nor for new players (a couple of quests and some levels first), nor in town.
    const done = QUESTS.filter((def) => !def.townErrand && this.quests[def.id]?.state === 'done').length;
    if (done < WORLD_BOSS_MIN_QUESTS || this.fightLevel() < WORLD_BOSS_MIN_LEVEL) return;
    if (this._worldBossTooNearTown(this.player.x, this.player.y)) return;
    return this.spawnWorldBoss();
  }

  /** True for tiles in or within WORLD_BOSS_TOWN_GAP of a town (the starting
   *  towns and every outer town) or a bank: a World Boss never rises there (or
   *  near you while you stand there). Measured from each town's edges, since
   *  the bigger towns reach well past 20 tiles from their bank. */
  _worldBossTooNearTown(x, y) {
    const g = WORLD_BOSS_TOWN_GAP;
    if (this._worldBossTowns().some(([a, b, c, d]) => x >= a - g && x <= c + g && y >= b - g && y <= d + g)) return true;
    this._bankSpots ??= this.world.objects.filter((o) => o.objId === 'bank_booth');
    return this._bankSpots.some((b) => Math.abs(b.x - x) <= g && Math.abs(b.y - y) <= g && Math.hypot(b.x - x, b.y - y) <= g);
  }

  /** True when standing in a town itself (no margin): a World Boss gives up there. */
  _worldBossInTown(x, y) {
    return this._worldBossTowns().some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d);
  }

  /** Town rectangles [x0, y0, x1, y1]: the starting towns' zones plus the outer towns (worked out once). */
  _worldBossTowns() {
    return this._wbTowns ??= [
      ...this.world.zones.filter((z) => WORLD_BOSS_SAFE_ZONES.includes(z.name)).map((z) => [z.x0, z.y0, z.x1, z.y1]),
      ...(this.world.towns || []),
    ];
  }

  /** True when you could beat at least one ordinary (non-story) boss. */
  _worldBossFair() {
    return ALL_BOSS_IDS.some((id) => {
      let d; try { d = getNpc(id); } catch { return false; }
      return d.boss && !d.fixed && d.attackable && this._autoCanBeat({ def: d, hp: d.maxHp || 1 });
    });
  }

  _tickWorldNpcs() {
    const { player, camera } = this;
    const px = player.x, py = player.y;
    const index = this._npcIndex.sync();
    // Attackers outside the update radius still count against global aggro.
    this._aggroAttackers = index.attackerCount(player, true);
    const npcs = this.npcs, len0 = npcs.length;
    const ticking = index.frameNpcs(px, py, NPC_TICK_RADIUS, this._npcsAround(index), 'tickBox');
    const projected = camera.proj?.();
    const left = (camera.originX + (projected?.fx0 ?? 0)) / TILE;
    const top = (camera.originY + (projected?.fy0 ?? 0)) / TILE;
    const right = left + (projected?.fw ?? camera.viewW) / TILE;
    const bottom = top + (projected?.fh ?? camera.viewH) / TILE;
    const phase = this.tickCount % DISTANT_IDLE_TICKS;
    for (let i = 0; i < ticking.length; i++) {   // (indexed: see doTick's nearby loop)
      const n = ticking[i];
      // Visible terrain, the approach to a fight and anyone still carrying
      // combat state get every tick. Distant idle decisions never catch up.
      if (n instanceof NPC && n._idleTickPhase !== phase && n !== player.action?.npc
        && chebyshev(px, py, n.x, n.y) > Math.max(FULL_NPC_TICK_RADIUS, n.def.aggroRange || 0)
        && (n.x < left - NPC_VIEW_MARGIN || n.x > right + NPC_VIEW_MARGIN
          || n.y < top - NPC_VIEW_MARGIN || n.y > bottom + NPC_VIEW_MARGIN)
        && n.canStaggerIdleTick(this)) continue;
      if (n.ignite || n.wounds) this._expireAttackDots(n);
      this._tickWorldNpc(n);
    }
    // Adds summoned during these ticks act straight away, in roster order.
    for (let i = len0; i < npcs.length; i++) {
      const n = npcs[i];
      if (n.ally || chebyshev(px, py, n.x, n.y) <= NPC_TICK_RADIUS) this._tickWorldNpc(n);
    }
  }

  _tickWorldNpc(n) {
    const waitingForRematch = !n.alive && n._bossRematchLevel > 0;
    n.tick(this);
    if (waitingForRematch && n.alive) this._scaleBoss(n, n._bossRematchLevel);
  }

  bossRematchState(n) {
    if (!n?.def?.boss || !n.def.attackable || n.def.fixed || n.worldBoss || n.wave || n.temporary || !this.kills[n.npcId]) return null;
    const level = n._bossRematchLevel || this.skills.squashedCombatLevel();
    const armed = !!n._bossRematchLevel;
    const inFight = n.alive && (n.target || n.mech || n.hp < n.maxHp || this.player.action?.npc === n);
    const reason = !this.player.alive ? 'Available after you respawn.'
      : inFight ? 'Available between fights.'
        : !n.alive && !(n.respawnTimer > 0) ? 'This boss cannot respawn.'
          : !armed && level <= n.def.level ? `Available above combat level ${formatNumber(n.def.level)}.` : '';
    return { level, armed, reason, trophyClears: trophyClearValue(n.def.level, level) };
  }

  setBossRematch(n, enabled) {
    const state = this.bossRematchState(n);
    if (!state || state.reason || state.armed === enabled || !this.hasNpc(n)) return false;
    n._bossRematchLevel = enabled ? state.level : 0;
    if (n.alive) this._scaleBoss(n, n._bossRematchLevel);
    return true;
  }

  /** Scale an untouched boss from its own definition. The authored level and
   *  drop tier stay in place. A rematch calls this once at selection or respawn. */
  _scaleBoss(n, cl) {
    if (!n.alive || n.hp < n.maxHp) return;
    const base = n._bossBase ??= n.def;
    const lvl = Math.max(1, base.level || 1);
    const f = Math.min(BOSS_SCALE_MAX, Math.max(1, cl / lvl));
    if (n._bossScaledDef && n._bossScale === f) return;
    const r = (v, m) => Math.max(1, Math.round((v || 1) * m));
    n.def = f === 1 ? base : { ...base, maxHp: r(base.maxHp, f * f), attack: r(base.attack, f), strength: r(base.strength, f),
      defence: r(base.defence, f), maxHit: r(base.maxHit, f), scaledTo: cl };
    n._bossScaledDef = n.def; n._bossScale = f;
    n.maxHp = n.def.maxHp || 1; n.hp = n.maxHp;
  }

  spawnWorldBoss() {
    if (this._worldBoss) return null;
    const p = this.player, cl = this.fightLevel();
    const ids = ALL_BOSS_IDS.filter((id) => { const d = getNpc(id); return d.boss && !d.fixed && d.attackable; });
    // Leave room for regular bosses and their field-lair variants to respawn.
    const nearPlayer = (x, y) => chebyshev(x, y, p.x, p.y) <= WORLD_BOSS_LAIR_GAP;
    const localBosses = new Set(bossLairs(this)
      .filter((n) => nearPlayer(n.spawnX, n.spawnY) || (n.alive && nearPlayer(n.x, n.y)))
      .map((n) => n.def.fieldParent || n.npcId));
    // One of the three bosses nearest your level: picking from everything at or
    // above it sent bosses thousands of levels too strong. Bosses you could beat
    // in their normal form come first (the auto battle check); the rest only if none.
    const lvl = (id) => getNpc(id).level || 1;
    const beatable = ids.filter((id) => { const d = getNpc(id); return this._autoCanBeat({ def: d, hp: d.maxHp || 1 }); });
    const nearest = (beatable.length ? beatable : ids).filter((id) => !localBosses.has(id))
      .sort((a, b) => Math.abs(lvl(a) - cl) - Math.abs(lvl(b) - cl)).slice(0, 3);
    const available = nearest.filter((id) => {
      // A shoreline hunter can only engage a player within one step of its bank.
      const range = waterRange(id);
      return !range || nearWater(this.world, p.x, p.y, range + 1);
    });
    if (!available.length) return null;
    const pool = available.length > 1 ? available.filter((id) => id !== this._lastWorldBossId) : available;
    const first = Math.floor(Math.random() * pool.length);
    const order = [...pool.slice(first), ...pool.slice(0, first)];
    // Try the same shortlist on reachable ground 8-14 tiles away. A land boss
    // can roam beyond its home district, but sea creatures need a real shore.
    const island = this.world._walkComponent(p), wander = 6;
    let id, spot, fallback;
    for (let tries = 0; tries < 60 && !spot; tries++) {
      const ang = Math.random() * Math.PI * 2, r = 8 + Math.random() * (WORLD_BOSS_MAX_RADIUS - 8);
      const x = Math.round(p.x + Math.cos(ang) * r), y = Math.round(p.y + Math.sin(ang) * r);
      const ground = this.world.terrainAt(x, y);
      if (ground === TERRAIN.WATER || ground === TERRAIN.WOOD || ground === TERRAIN.PATH
        || this.world.isBlocked(x, y) || this._worldBossTooNearTown(x, y)
        || this.world.zoneAt(x, y)?.instance || this.world._walkComponent({ x, y }) !== island) continue;
      id = order.find((kind) => {
        if (!canInhabit(this.world, kind, x, y)) return false;
        const shore = waterRange(kind);
        if (!shore) return true;
        // One walk component can include banks divided by a cliff or a dry stretch.
        const cfg = npcMovementCfg(this, x, y, shore, wander + AGGRO_FORGET_TILES);
        return findPath(cfg, { x, y }, p, { reachAdjacent: true, maxNodes: 2000 }).length > 0;
      });
      if (id) spot = { x, y };
      else fallback ??= { x, y };
    }
    if (!spot) {
      id = order.find((kind) => !waterRange(kind));
      if (!id || !fallback) return null;
      spot = fallback;
    }
    const n = this.spawnNpc(id, spot.x, spot.y, { wander });
    const d = n.def;
    n.def = { ...d, name: `World Boss ${d.name}`,
      aggressive: true, aggroRange: 16, ignoreLevelGate: true, scale: (d.scale || 1) * 1.3, worldBoss: true };
    n.worldBoss = true;
    n.worldBossUntil = this.tickCount + WORLD_BOSS_STAY;
    this._worldBoss = n;
    this._lastWorldBossId = id;
    this.msg(`A World Boss has appeared: ${n.name}! It's coming for you.`, 'level');
    this.banner(`<span class="big">World Boss!</span>${n.name} rises nearby`);
    this.addShake(5, 400);
    this.bus.emit('sfx', 'roar');
    return n;
  }

  /** Merchant: hire a mercenary for coins (see mercenary.js). */
  hireMercenary() { return Mercs.hire(this); }
  setCompanionCommand(id) { return Mercs.setCompanionCommand(this, id); }
  cycleCompanionCommand(direction) { return Mercs.cycleCompanionCommand(this, direction); }
  /** Auto battle's hiring: only to keep the contracts filled up to the cap, and
   *  only while a reserve of three hires' worth of coins is left. */
  _autoHire() {
    if (this.companionCommand === 'hold') return null;
    if (Mercs.activeMercs(this).length >= Mercs.MAX_MERCS || this.inventory.count('coins') < Mercs.hireCost(this) * 3) return null;
    return this.hireMercenary();
  }

  /** A boss winds up its special. With Knowledge Strikes on, a study question
   *  pops up first: answer it right in time to interrupt the move. */
  bossSpecial(npc) {
    if (!this.player.alive) return;
    if (this.knowledgeStrikes && !this._ks && npc.target === this.player) {
      const q = this.learning.pick();
      if (q) {
        this._ks = { npc, q, until: this.tickCount + KS_TICKS };
        this.msg(`${npc.name} gathers its power: answer the Knowledge Strike to interrupt it!`, 'combat');
        this.ui?.showKnowledgeStrike?.(q, KS_TICKS * TICK_MS, npc);
        return;
      }
    }
    this._fireBossSpecial(npc);
  }

  /** Local calendar day as YYYY-MM-DD (offset days back for "yesterday"). */
  todayKey(back = 0) {
    const d = new Date(Date.now() - back * 86400000);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  /** The daily revision was finished: coins, a streak, and a banner. */
  finishDaily() {
    const r = this.learning.finishDaily(this.todayKey(), this.todayKey(1));
    if (!r) return null;
    this.inventory.add('coins', r.coins);
    this.msg(`Daily revision done! ${r.streak}-day streak · +${r.coins} coins.`, 'level');
    this.banner(`<span class="big">Daily revision done!</span>🔥 ${r.streak}-day streak · +${r.coins} coins`);
    this.spawnSparkle(this.player, '#ffd24a', 14);
    this.bus.emit('learning');
    return r;
  }

  /** A five-day hawker stall run finished. Wisdom XP for how close you came to
   *  the best possible profit; coins from your profit on the first run each day. */
  finishHawker(sum) {
    const L = this.learning, H = L.hawker, today = this.todayKey();
    const xp = 40 + Math.round(160 * sum.score);
    const before = L.level;
    L.xp += xp;
    const coins = H.date === today ? 0 : Math.max(0, Math.round(sum.profit * 2));
    if (coins) this.inventory.add('coins', coins);
    H.date = today; H.runs++;
    const record = sum.profit > H.best;
    if (record) H.best = sum.profit;
    if (L.level > before) this.msg(`Your Wisdom is now level ${L.level}!`, 'level');
    this.msg(`Hawker stall closed: $${sum.profit.toFixed(2)} profit (${Math.round(sum.score * 100)}% of the best possible). +${xp} Wisdom xp${coins ? `, +${coins} coins` : ''}.`, 'level');
    this.bus.emit('learning');
    return { xp, coins, record };
  }

  /** The Knowledge Strike was answered (or ran out of time: correct = false). */
  answerKnowledgeStrike(correct) {
    const ks = this._ks;
    if (!ks) return null;
    this._ks = null;
    const r = this.studyAnswer(ks.q, correct);
    const npc = ks.npc;
    if (correct && npc.alive) {
      // Interrupted: the boss staggers, takes a knowledge-shaped wound, and its special resets.
      staggerFoe(npc, 4);
      npc.specialCooldown = npc.def.specialEvery || 9;
      const dmg = Math.min(npc.hp - 1, Math.max(1, Math.round(npc.maxHp * 0.06)));
      if (dmg > 0) { npc.hp -= dmg; this.addHitsplat(npc, dmg, { crit: true }); }
      this.addHitsplat(npc, 0, { text: 'Interrupted!' });
      this.spawnSparkle(npc, '#7fd8ff', 16);
      this.msg(`Knowledge Strike! You interrupt ${npc.name}.`, 'combat');
      this.bus.emit('sfx', 'ability:interrupt');
    } else if (npc.alive && this.player.alive) {
      this._fireBossSpecial(npc);
    }
    this.ui?.hideKnowledgeStrike?.(correct, ks.q);
    return r;
  }

  _tickKnowledgeStrike() {
    const ks = this._ks;
    if (!ks) return;
    if (!ks.npc.alive || !this.player.alive) { this._ks = null; this.ui?.hideKnowledgeStrike?.(null, ks.q); return; }
    if (this.tickCount >= ks.until) this.answerKnowledgeStrike(false);
  }

  _fireBossSpecial(npc) {
    const p = this.player;
    if (!p.alive) return;
    if (BossParts.blockSignature(this, npc)) return;
    this.addShake(3.5, 280);
    const ability = bossPhase(npc)?.ability || npc.def.ability;
    if (ability) { this._runBossAbility(npc, ability); return; }
    switch (npc.def.mechanic) {
      case 'slam': {
        const { atkRoll, defRoll, max } = npcAttackVsPlayer(npc.def, this.skills, this.equipment, p.style);
        const dmg = Math.min(p.hp, Math.round(rollAttack(atkRoll, defRoll, max) * 1.6) + 2);
        p.takeDamage(dmg); this.addHitsplat(p, dmg, { attacker: npc, move: 'Slam' }); this.spawnHitSparks(p, '#ff5a3a'); this.bus.emit('hp');
        if (dmg > 0) this.bus.emit('sfx', 'hurt:heavy');
        this.msg(`${npc.name} unleashes a crushing slam!`, 'combat');
        if (p.hp <= 0) this.playerDeath();
        break;
      }
      case 'heal': {
        npc.healCapped(npc.maxHp * 0.1); npc.combatLatch = 12;   // capped by recent damage (see NPC.healCapped)
        this.spawnSparkle(npc, '#5fe08a', 12);
        this.msg(`${npc.name} channels power and heals!`, 'combat');
        break;
      }
      case 'summon': {
        const adds = this._npcIndex.sync().liveAddCount();
        if (adds < 4) {
          for (let i = 0; i < 2; i++) {
            const ox = npc.x + (i ? 1 : -1), oy = npc.y + 1;
            if (this.world.isBlocked(ox, oy)) continue;
            // Summoned minions always join the fight, whatever their species' temperament.
            const add = this.spawnNpc('imp', ox, oy, { temporary: true });
            add.def = { ...add.def, aggressive: true, aggroRange: 8, ignoreLevelGate: true };
            add.target = this.player;
          }
          this.msg(`${npc.name} summons minions!`, 'combat');
        }
        break;
      }
      case 'enrage': {
        if (!npc.enraged && npc.hp < npc.maxHp * 0.4) {
          npc.enraged = true;
          npc.def = { ...npc.def, attackSpeed: Math.max(2, (npc.def.attackSpeed || 5) - 1) };
          this.spawnSparkle(npc, '#ff5a3a', 14);
          this.msg(`${npc.name} flies into a rage!`, 'combat');
        }
        break;
      }
      case 'frenzy':
        this.resolveNpcAttack(npc);
        this.msg(`${npc.name} strikes in a frenzy!`, 'combat');
        break;
      default: break;
    }
  }

  /** Boss area attack: mark the ground now, strike in 3 ticks (~1.8s). Alternates
   *  between a 3x3 blast on the player and a 5x5 nova around the boss. */
  bossHazard(npc, pattern = null) {
    const p = this.player;
    if (!p.alive) return;
    // Each boss cycles through its own ground patterns (the default is blast / nova).
    if (!pattern) {
      const list = (bossPhase(npc)?.ability || npc.def.ability)?.hazards || ['blast', 'nova'];
      npc._hzi = ((npc._hzi ?? -1) + 1) % list.length;
      pattern = list[npc._hzi];
    }
    const squares = this._hazardSquares(pattern, npc, this.playerTile());
    // Multiple marked tiles form one attack. Resolve its whole footprint
    // once, including overlapping meteors. Chase has three separate beats.
    const wave = (npc.def.summit || npc.townRaid) && squares.length > 1 && pattern !== 'chase' ? { squares, resolved: false } : null;
    const now = gameNow();
    squares.forEach((sq, i) => {
      const delay = sq.delay ?? (pattern === 'quake' ? 4 : 3);
      this.hazards.push({ ...sq, npc, wave, kind: pattern, sign: i === 0 || sq.r > 0, fireTick: this.tickCount + delay, start: now, dur: delay * TICK_MS });
    });
    this.spawnSparkle(npc, '#ff5a5a', 10);
    this.bus.emit('sfx', 'ability:windup');
    this.msg(HAZARD_TEXT[pattern]?.(npc.name) || `${npc.name} marks the ground. Move out of the red!`, 'combat');
  }

  monsterHazard(npc) {
    const move = npc.def.groundMove, at = this.playerTile();
    const nova = move.pattern === 'nova';
    const { x, y } = nova ? npc : at;
    this.hazards.push({ cx: x, cy: y, r: move.pattern === 'single' ? 0 : 1, npc, kind: nova ? 'nova' : 'blast',
      monsterMove: move, follow: move.pattern === 'tracking', fireTick: this.tickCount + move.delay,
      start: gameNow(), dur: move.delay * TICK_MS });
    npc.castT = 650;
    npc.castCol = npc.def.color;
    this.bus.emit('sfx', 'ability:windup');
    this.msg(`${npc.name} prepares ${move.name}. ${move.pattern === 'tracking' ? 'Dodge after it re-aims!' : 'Move out of the red!'}`, 'combat');
  }

  /** Squares ({cx, cy, r}) covered by a ground-attack pattern. */
  _hazardSquares(pattern, npc, at, random = Math.random) {
    const out = [];
    const near = (k) => ({ cx: at.x + Math.round((random() - 0.5) * 2 * k), cy: at.y + Math.round((random() - 0.5) * 2 * k) });
    switch (pattern) {
      case 'nova': out.push({ cx: npc.x, cy: npc.y, r: 2 }); break;
      case 'quake': out.push({ cx: npc.x, cy: npc.y, r: 3 }); break;
      case 'line': {   // a lane from the boss, through you and beyond
        const dx = Math.sign(at.x - npc.x), dy = Math.sign(at.y - npc.y);
        const sx = dx || (dy ? 0 : 1), sy = dy;
        for (let i = 1; i <= 9; i++) out.push({ cx: npc.x + sx * i, cy: npc.y + sy * i, r: 0 });
        break;
      }
      case 'cross':
        out.push({ cx: at.x, cy: at.y, r: 0 });
        for (let i = 1; i <= 3; i++) out.push({ cx: at.x + i, cy: at.y, r: 0 }, { cx: at.x - i, cy: at.y, r: 0 }, { cx: at.x, cy: at.y + i, r: 0 }, { cx: at.x, cy: at.y - i, r: 0 });
        break;
      case 'ring':     // everything 3 tiles out from the boss: step in close to dodge
        for (const [ox, oy] of [[-3, -3], [0, -3], [3, -3], [-3, 0], [3, 0], [-3, 3], [0, 3], [3, 3]]) out.push({ cx: npc.x + ox, cy: npc.y + oy, r: 1 });
        break;
      case 'meteors': out.push({ cx: at.x, cy: at.y, r: 1 }); for (let i = 0; i < 3; i++) out.push({ ...near(4), r: 1 }); break;
      case 'rain': for (let i = 0; i < 8; i++) out.push({ ...(i ? near(3) : { cx: at.x, cy: at.y }), r: 0 }); break;
      case 'chase': for (let i = 0; i < 3; i++) out.push({ cx: at.x, cy: at.y, r: 1, delay: 3 + i * 2, follow: i > 0 }); break;
      case 'twin': out.push({ cx: at.x - 2, cy: at.y, r: 1 }, { cx: at.x + 2, cy: at.y, r: 1 }); break;
      default: out.push({ cx: at.x, cy: at.y, r: 1 });   // blast
    }
    return out;
  }

  /** A boss's signature move: a named mix of effects (see bossAbilities.js). */
  _runBossAbility(npc, ab) {
    npc.castT = 700; npc.castCol = ab.color;   // the renderer plays the boss's cast flourish
    const p = this.player;
    this.msg(`${npc.name} uses ${ab.name}! ${ab.desc}`, 'combat');
    this.addHitsplat(npc, 0, { text: ab.name });
    this.spawnSparkle(npc, ab.color || '#ffd24a', 14);
    this.bus.emit('sfx', 'ability:boss');
    const def = npc.def;
    for (const fx of ab.fx) {
      if (!p.alive) break;
      switch (fx.t) {
        case 'strike': {
          const { atkRoll, defRoll, max } = npcAttackVsPlayer(def, this.skills, this.equipment, p.style);
          for (let i = 0; i < (fx.hits || 1) && p.alive; i++) {
            const base = fx.sure ? rollGuaranteed(max) : rollAttack(atkRoll, defRoll, max);
            let dmg = Math.round(base * (fx.mul || 1)) + (base > 0 ? 1 : 0);
            dmg = Math.min(dmg, Math.ceil(this.maxHp() * 0.4));     // signature moves hurt, but never one-shot
            const prot = this.protectFactor();
            if (prot) dmg = Math.floor(dmg * (1 - prot));
            if (this.braceTicks > 0) dmg = Math.floor(dmg * 0.5);
            dmg = Math.min(p.hp, this._perkReduce(dmg, npc));
            p.takeDamage(dmg); this.addHitsplat(p, dmg, { crit: dmg > 0, attacker: npc, move: ab.name, cause: 'signature' });
            if (dmg > 0) {
              this.spawnHitSparks(p, ab.color || '#ff5a3a');
              this.bus.emit('sfx', 'hurt:heavy');
            }
            if (fx.steal && dmg > 0 && npc.healCapped(dmg * fx.steal) > 0) this.spawnSparkle(npc, '#5fe08a', 6);
          }
          this.bus.emit('hp');
          if (p.hp <= 0) { this.playerDeath({ boss: npc.npcId, move: ab.name }); return; }
          break;
        }
        case 'dot': {
          const per = Math.max(1, Math.round((def.maxHit || 1) * fx.per));
          this.playerDot = { kind: fx.kind, dmg: per, ticks: fx.ticks, from: npc.name, boss: npc.npcId, move: ab.name };
          this.msg(`You are ${DOT_KINDS[fx.kind]?.name || 'hurt'}!`, 'combat');
          break;
        }
        case 'stun': break;   // bosses never stun you (the owner asked for it gone), even from an old move list
        case 'root': this.playerRoot = Math.max(this.playerRoot, fx.ticks); p.path = []; this.msg('You are held in place!', 'combat'); break;
        case 'pull': this._movePlayerNear(npc.x, npc.y, 1); break;
        case 'knock': break;   // bosses no longer throw you back (the owner asked for it gone); the rest of the move still lands
        case 'blink': {
          const t = this._nearestFree(p.x + (Math.sign(npc.x - p.x) || 1), p.y);
          if (t) { npc.x = npc.tx = t.x; npc.y = npc.ty = t.y; npc.path = []; this.spawnPoof(t.x * TILE + TILE / 2, t.y * TILE + TILE / 2, ab.color || '#ffffff'); }
          break;
        }
        case 'heal': if (npc.healCapped(npc.maxHp * fx.frac) > 0) this.spawnSparkle(npc, '#5fe08a', 10); break;   // capped by recent damage (see NPC.healCapped)
        case 'shield': break;   // bosses no longer shield themselves (the owner asked for it gone)
        case 'reflect': npc.reflectTicks = Math.max(npc.reflectTicks || 0, fx.ticks); npc.reflectFrac = fx.frac; this._buffedBosses.add(npc); break;
        case 'summon': {
          const adds = this._npcIndex.sync().liveAddCount();
          for (let i = 0; i < fx.n && adds + i < 6; i++) {
            const t = this._nearestFree(npc.x + (i % 2 ? 1 : -1), npc.y + 1);
            if (!t) continue;
            const add = this.spawnNpc(fx.id, t.x, t.y, { temporary: true });
            if (!add) continue;
            add.def = { ...add.def, aggressive: true, aggroRange: 8, ignoreLevelGate: true };
            add.target = p;
          }
          break;
        }
        case 'enrage':
          if (!npc.enraged) {
            npc.enraged = true;
            npc.def = { ...npc.def, attackSpeed: Math.max(2, (npc.def.attackSpeed || 5) - 1) };
            this.spawnSparkle(npc, '#ff5a3a', 14);
            this.msg(`${npc.name} flies into a rage!`, 'combat');
          }
          break;
        case 'drain':
          // (Once it drained adrenaline: now it sets your skills back, a tick per 10.)
          if (fx.adrenaline) {
            const back = Math.round(fx.adrenaline / 10);
            for (const ab of this.currentAbilities()) {
              if (ab.kind === 'passive') continue;
              this.abilityCd[ab.id] = (this.abilityCd[ab.id] || 0) + back;
              this.abilityDuration[ab.id] = (this.abilityDuration[ab.id] || 0) + back * TICK_MS;
            }
            this.msg(`${npc.name} sets your skills back ${(back * TICK_MS / 1000).toFixed(1)}s!`, 'combat');
            this.bus.emit('ability');
          }
          if (fx.run) { this.runEnergy = Math.max(0, this.runEnergy - fx.run); this.bus.emit('run'); }
          break;
        default: break;
      }
    }
  }

  /** Move the player to the free tile nearest (x, y) within `r` of it. */
  _movePlayerNear(x, y, r = 1) {
    for (let d = 1; d <= r + 2; d++) {
      for (let dy = -d; dy <= d; dy++) for (let dx = -d; dx <= d; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== d) continue;
        if (this.world.inBounds(x + dx, y + dy) && !this.world.isBlocked(x + dx, y + dy)) { this._placePlayer(x + dx, y + dy); return; }
      }
    }
  }

  _placePlayer(x, y) {
    const p = this.player;
    p.stopNow?.(); p.path = [];
    p.x = p.tx = x; p.y = p.ty = y; p.progress = 0; p.moving = false;
  }

  /** Each world tick: damage over time on the player, root countdown, boss reflect timers. */
  _tickBossEffects() {
    const p = this.player;
    if (this.playerRoot > 0) this.playerRoot--;
    // Regeneration / Fortitude perks.
    const regen = this.perkMods('defence').regen || 0;
    if (regen && p.alive && p.hp < this.maxHp()) {
      this._regenAcc = (this._regenAcc || 0) + regen;
      if (this._regenAcc >= 1) { const h = Math.floor(this._regenAcc); this._regenAcc -= h; p.hp = Math.min(this.maxHp(), p.hp + h); this.bus.emit('hp'); }
    }
    const d = this.playerDot;
    if (d && p.alive) {
      const dmg = Math.min(p.hp, Math.max(1, Math.round(d.dmg * (1 - (this.perkMods('defence').dotReduce || 0)))));
      const hp = p.hp;
      p.takeDamage(dmg);
      this.addHitsplat(p, dmg, { tint: DOT_KINDS[d.kind]?.color, move: DOT_KINDS[d.kind]?.name || d.move, from: d.from, bossId: d.boss, cause: 'dot' });
      if (p.hp < hp) this.bus.emit('sfx', d.kind === 'burn' || d.kind === 'chill' ? 'hurt:magic' : 'hurt:hazard');
      this.bus.emit('hp');
      if (--d.ticks <= 0) this.playerDot = null;
      if (p.hp <= 0) { this.playerDot = null; this.playerDeath(d.boss ? d : null); }
    } else if (d) this.playerDot = null;
    for (const n of this._buffedBosses) {
      if (n.reflectTicks > 0) n.reflectTicks--;
      if (!n.alive || !(n.reflectTicks > 0)) this._buffedBosses.delete(n);
    }
  }

  /** Is this tile inside any pending boss attack? */
  hazardAt(x, y) {
    return this.hazards.some((h) => inHazard(h, x, y));
  }

  _resolveHazards() {
    if (!this.hazards.length) return;
    const p = this.player;
    const keep = [];
    for (const h of this.hazards) {
      if (!h.npc.alive || !p.alive) continue;               // the boss fell: its attack fizzles
      // Player attacks resolve before the mechanic tick. A hit across
      // a threshold can retire a warning on the very tick it would land.
      if (h.npc.def.summit && bossPhase(h.npc)?.number > h.npc.phaseNumber) continue;
      if (h.monsterMove && h.npc.target !== p) continue;
      if (chebyshev(p.x, p.y, h.cx, h.cy) > 15) continue;   // you've left (teleported away)
      // Follow-up blasts (the "chase" pattern) re-aim at you just before they land.
      if (h.follow && !h.aimed && this.tickCount >= h.fireTick - 2) {
        const t0 = this.playerTile(); h.cx = t0.x; h.cy = t0.y; h.aimed = true; h.start = gameNow(); h.dur = 2 * TICK_MS;
      }
      if (this.tickCount < h.fireTick) { keep.push(h); continue; }
      this.effects.push({ type: 'blast', x: h.cx * TILE + TILE / 2, y: h.cy * TILE + TILE / 2, r: (h.r + 0.5) * TILE,
        color: h.monsterMove ? h.npc.def.color : h.npc.def.ability?.color, primary: h.sign !== false || !!h.safe, safe: h.safe, life: 380, maxLife: 380 });
      if (h.wave?.resolved) continue;
      if (h.wave) h.wave.resolved = true;
      this.addShake(h.monsterMove ? 1.6 : 3.5, 260);
      const t = this.playerTile();
      const struck = h.wave ? h.wave.squares.some(sq => inHazard(sq, t.x, t.y)) : inHazard(h, t.x, t.y);
      if (struck) {   // (a safe circle's green hole is safe)
        const { max } = npcAttackVsPlayer(h.npc.def, this.skills, this.equipment, p.style);
        let dmg = Math.min(Math.round(max * (h.monsterMove ? 1.35 : 1.8)) + 2, Math.ceil(this.maxHp() * (h.monsterMove ? 0.24 : 0.45)));
        const prot = this.protectFactor();
        if (prot) dmg = Math.floor(dmg * (1 - prot));
        if (this.braceTicks > 0) dmg = Math.floor(dmg * 0.5);
        dmg = Math.min(p.hp, this._perkReduce(dmg, h.npc));
        if (this.townRaid) recordGroundHit(this, h.npc, dmg);
        p.takeDamage(dmg); this.addHitsplat(p, dmg, { crit: true, attacker: h.npc, move: h.kind + ' ground attack', cause: 'ground', pattern: h.kind }); this.spawnHitSparks(p, '#ff5a3a');
        this.bus.emit('sfx', 'hurt:hazard'); this.bus.emit('hp');
        this.msg(`${h.npc.name}'s attack hits you for ${dmg}!`, 'combat');
        if (p.hp <= 0) { this.playerDeath(h.monsterMove ? null : { boss: h.npc.npcId, pattern: h.kind }); break; }
      } else {
        this.addHitsplat(p, 0, { text: 'Dodged!' });
        BossParts.recordRecovery(this, h.npc, true);
        this._gainAdrenaline(h.monsterMove ? 4 : 8);           // a clean dodge pays out
        this._dodgeXp(h.npc, h.monsterMove ? 1 : HAZARD_DODGE_MULT);
        this.msg(`You dodge ${h.npc.name}'s attack!`, 'combat');
      }
    }
    this.hazards = p.alive ? keep : [];
  }

  playerDeath(cause = null) {
    // In an Arena duel (arena.js) you are healed instead: the duel is lost, nothing else.
    if (this.arenaDuel?.onPlayerDown?.()) { resetAwakening(this); return; }
    // A brew that saves you from death (the phoenix elixir), while it runs:
    // back on your feet with part of your life, and the brew is used up.
    const saver = Object.keys(this.potions).find((id) => POTIONS[id].revive);
    if (saver && this.player.alive) {
      delete this.potions[saver];
      this.player.hp = Math.max(1, Math.round(this.maxHp() * POTIONS[saver].revive));
      this.msg(`Your ${POTIONS[saver].name.toLowerCase()} flares up and you rise from the ashes!`, 'level');
      this.spawnSparkle(this.player, POTIONS[saver].color, 18);
      this.bus.emit('sfx', 'interact:revive');
      this.bus.emit('hp'); this.bus.emit('potions');
      return;
    }
    if (this.townRaid) stopTownRaid(this, 'Raid ended when you fell in battle.');
    this._cancelCast();
    this._attackMotion = null;
    this._autoAfterBasic = false;
    this._basicNext = false;
    this.cancelQueuedAbility();
    this.battleRecord?.finish(cause);
    clearResponses(this);
    this.msg('Oh dear, you are dead!', 'combat');
    this.bus.emit('sfx', 'interact:defeat');
    clearProfession(this);
    this.classField = null;
    delete this.stackBuffs.shadow_clone;
    resetAwakening(this);
    resetManualCombo(this);
    delete this.stackBuffs.smoke_bomb;
    this._classStrike = null;
    this._classStepPath = null;
    classPlaystyle(this)?.reset?.(this);
    ClassEl.reset(this);   // no ward or stored Wrath carried into the next life
    // Killed by a boss you hadn't beaten yet: auto battle steers clear of it for a while.
    {
      const p0 = this.player, a = p0.action;
      const boss = (a?.type === 'attack' && a.npc?.def.boss && a.npc) || this.nearbyNpcs().find((n) => n.alive && n.def.boss && n.target === p0);
      if (cause || boss) {
        const id = cause?.boss || boss.npcId, move = knownBossMove(id);
        const lesson = {
          id, name: cause?.move || (cause?.pattern ? `${cause.pattern} ground attack` : 'Boss attack'),
          tip: bossPracticeTip(cause?.pattern, cause?.move ? move : null),
        };
        this.msg(`After the fight · ${lesson.name}: ${lesson.tip}`, 'system');
        this.bus.emit('bosslesson', lesson);
      }
      if (boss && !boss.wave && !this.bossRecord.beat[boss.npcId]) {   // (an Endless Gate boss is the wave's, not the boss's record)
        this.bossRecord.lost[boss.npcId] = this.fightLevel();
        this.msg(`Auto battle will leave ${boss.name} alone until you are ${BOSS_RETRY_LEVELS} fight levels stronger.`, 'system');
      }
    }
    this._dodging = false;
    this.killStreak = 0; this.bus.emit('xpbonus');
    const gate = this.waves.active;   // in the Endless Gate you rise by its shrine, and auto battle fights on
    if (this.autoBattle && !gate) this.toggleAutoBattle(false);
    this._autoBossTrip = null;
    if (this.autoQuest) this.toggleAutoQuest(false, 'you died.');
    // "The best you can" ends: it sent you straight back (by MRT) to the node
    // where you fell, over and over. Plain auto gather carries on near where you
    // wake (never further than a region or 30 tiles), as it always has.
    this.autoGatherBest = null;
    // A multi-pick route can span regions. Never walk back from a respawn.
    if (this._autoLife?.fieldFind) this.toggleAutoGather(false);
    if (this._autoLife?.picks) this._autoLife = null;
    this.banner(`<span class="big">Oh dear, you are dead!</span>${gate ? 'Rising at the Monument...' : 'Respawning in town...'}`);
    const p = this.player;
    p.alive = false;
    p.respawnTimer = RESPAWN_TICKS;
    p.stopNow();
    p.clearAction();
    for (const n of this.npcs) if (n.target === p) { n.target = null; }
    // A World Boss that beat you leaves rather than waiting by the respawn point.
    const wb = this._worldBoss;
    if (wb) {
      if (wb.alive) this.msg(`${wb.name} fades back into the wilds.`, 'system');
      this.npcs = this.npcs.filter((n) => n !== wb); this._worldBoss = null;
    }
    Play.onDeath(this);   // a gravestone holds part of your pack until you walk back for it
    // Falling in the Endless Gate: you rise by its shrine a little later, and the run goes on (waves.js).
    this._respawnAt = this.waves.onDeath();
    if (!this.world.country) this.worldEvents.onDeath();
    if (!this.world.country) this.story.onDeath();   // ...and so is a story event or scene
    this.ui?.closeModal();
  }

  respawnPlayer() {
    const p = this.player;
    const back = this._respawnAt && this._nearestFree(this._respawnAt.x, this._respawnAt.y);
    this._respawnAt = null;
    const rp = back || this.world.respawnPoint;
    p.alive = true;
    p.hp = this.maxHp();
    p.x = p.tx = rp.x;
    p.y = p.ty = rp.y;
    p.progress = 0;
    p.moving = false;
    p.path = [];
    this.regenCounter = 0;
    this.msg(back ? (this.waves.active ? 'You rise again beside the A-Worthy Monument.' : 'You wake up outside the Endless Gate.') : `You wake up back in ${this.world.townName}.`, 'system');
    this.bus.emit('hp');
    this.updateRegion();
    this._travelArrived();
  }

  // ---------------- Begin actions (from input / UI) ----------------
  beginAction(action, target, adjacent, walk) {
    // A manual change of resource must not inherit a Fieldwork stop target.
    if (!this._autoTrip && this._autoLife?.fieldFind &&
        (GATHER_ACTIONS.has(action.type) || LOCAL_GATHER_ACTIONS.has(action.type))) this.toggleAutoGather(false);
    const start = this.playerTile();
    const reached = adjacent
      ? chebyshev(start.x, start.y, target.x, target.y) <= 1
      : start.x === target.x && start.y === target.y;
    if (!reached) {
      const path = walk ?? this._plannedWalk(target, adjacent ? 1 : 0)
        ?? findPath(this.pathCfg(), start, target, { reachAdjacent: adjacent, maxNodes: 6000 });
      if (!path.length) { this.msg("I can't reach that."); return false; }
      this.player.setPath(path, this.canRun());
    } else {
      this.player.setPath([], false); // stop after current step
    }
    this.player.setAction(action);
    // A tool can come out as soon as an action starts. The actual harvest
    // still belongs to resolvePlayerAction on its usual tick.
    if (GATHER_SKILL[action.type] && !this._autoTrip) this.ui?.onDirectInput?.();
    // Instant interactions respond without waiting up to one full game tick.
    if (reached && !this.player.isMoving && INSTANT_ACTIONS.has(action.type)) this.resolvePlayerAction();
    return true;
  }

  // ---------------- Auto battle ----------------
  /** One-line description of what auto battle is doing, for the HUD. */
  autoStatus() {
    if (!this.autoBattle) return 'Off';
    const p = this.player;
    const at = this.playerTile();
    if (this.hazards.some((h) => Math.abs(at.x - h.cx) <= h.r + 1 && Math.abs(at.y - h.cy) <= h.r + 1)) return 'Dodging!';
    const a = p.action;
    if (a && a.type === 'attack' && a.npc && a.npc.alive) {
      const inRange = chebyshev(p.x, p.y, a.npc.x, a.npc.y) <= this.attackRange();
      return `${inRange ? 'Fighting' : 'Heading to'} ${a.npc.name}`;
    }
    return 'Looking for a fight…';
  }

  toggleAutoBattle(on) {
    const manual = on === undefined;
    if (manual) on = !this.autoBattle;
    if (on && this.arenaDuel) { this.msg('Auto Battle is off for Arena duels.', 'system'); return; }
    // An explicit stop must also interrupt the chase. Otherwise the same
    // attack keeps running and a quest hunt can switch it straight back on.
    if (manual && !on) {
      this._stopAutoBattleForMove();
      if (this.autoQuest && this._autoQuestFight) {
        this._clearQuestTrip();
        this.bus.emit('autoquest');
      }
      return;
    }
    if (manual && on) {
      if (this._autoLife?.fieldFind) this.toggleAutoGather(false);
      this.ui?.releaseMovementKeys?.();
      if (this.autoQuest && !this._autoQuestFight) {
        const id = this.autoQuestPick();
        if (!id || !['hunt', 'boss'].includes(this.questGuide(id).kind)) this.toggleAutoQuest(false, 'you chose Auto Battle.');
      }
      this._pauseGatherApproach();
    }
    this.autoBattle = !!on;
    this._lockSearch = null;
    if (this.player.action?.combatLock) this.player.action.combatLock = false;
    this._autoSkip.clear();
    this._autoPickRetry = null;
    this._autoRoutes = null;
    this._autoLast = null;
    this._classStepPath = null;
    this.autoNextFoe = null;
    if (this.autoBattle) {
      this._autoBattleStoppedByMove = false;
      this._retreatingFromAutoBattle = false;
      this._autoHeadNext = this._autoBossNext = 0;
      this._autoIdleSaid = false;
      this._autoRetarget = true;
    } else {
      this._cancelAutoWalk('autoBattle');
      this._autoTravel = this._autoBossTrip = this._autoFight = this._autoResume = null;
      this.autoNextFoe = null;
      if (!this.autoQuest) {
        this._questFoe = this._questTarget = this._questFamily = null;
        this._questBoss = false;
      }
      this._autoRetarget = false;
      this._dodging = false;
      this._lastAutoSpecId = null;
    }
    this.msg(this.autoBattle
      ? this.townRaid
        ? 'Auto Battle · ' + RAID_PRIORITIES[this.townRaid.priority] + '. Pick a target to override.'
        : 'Auto Battle is on. Move manually to turn it off.'
      : 'Auto battle off.', 'system');
    this.bus.emit('autobattle');
    if (this.townRaid) this.bus.emit('quest');
  }

  // Runs each world tick while auto battle is on: keep yourself fed, counter a
  // telegraphed blow, use your skills, and pick the next fight.
  _autoBattleTick() {
    this._autoPickRetry = null;
    const p = this.player;
    if (this.arenaDuel || !this.autoBattle || !p.alive || this._driving) return;
    const bossTrip = this._followingBossTrip();
    // 0. Out of ammunition: stop rather than walking at targets it can't hit.
    const mode = this.combatMode();
    const wpnNoAmmo = !!getItem(this.equipment.get('weapon') || 'coins').equip?.noAmmo;   // pistols and shurikens
    const noAmmo = mode === 'ranged' ? !wpnNoAmmo && !this._arrowInUse()
      : mode === 'magic' ? !this.bestSpell() : false;
    if (noAmmo) {
      this.msg(mode === 'ranged' ? 'Auto battle stopped: you have no arrows left.' : 'Auto battle stopped: you are out of runes for your spell.', 'system');
      this.toggleAutoBattle(false);
      return;
    }
    // 0a. A Merchant in a fight keeps their mercenaries topped up (see _autoHire).
    if (this.jobClass === 'merchant' && p.action?.type === 'attack' && p.action.npc?.alive) this._autoHire();
    if (this._autoResume) {
      const n = this._autoResume;
      this._autoResume = null;
      if (!bossTrip && n.alive && (!this.autoQuest || n.target === p || this._questWants(n))) { this.attackNpc(n); return; }
    }
    // 1. Stay alive: eat below the chosen life level, or Second Wind when out of food.
    //    With a crowd on you, eat sooner: once their blows together could take
    //    what you have left (up to EAT_CROWD_CAP of your life). A fresh Rogue on
    //    30 life with four level 35-40 monsters on it went from 13 to dead in one
    //    tick, its food untouched.
    if (this.autoCfg.eatAt > 0 && p.hp <= Math.max(this.maxHp() * this.autoCfg.eatAt,
      Math.min(this.maxHp() * EAT_CROWD_CAP, this._autoCrowdBlow()))) {
      // The biggest dish that the missing life can take whole (else the smallest):
      // eating the first slot meant a kaya toast (3 life) mid-crowd with chicken
      // rice (9) still in the bag.
      const miss = this.maxHp() - p.hp;
      let idx = -1, best = 0;
      this.inventory.slots.forEach((sl, i) => {
        const h = sl && getItem(sl.id).heal;
        if (!h) return;
        const score = h <= miss ? h : -h;   // fits: bigger is better; overheals: smaller is better
        if (idx === -1 || score > best) { idx = i; best = score; }
      });
      if (idx !== -1) this.eatItem(idx);
      else this._autoAbility((ab) => ab.kind === 'heal');
    }
    // 1a. Head out of dangerous regions while hunting. Go lets you choose your own route.
    if (!bossTrip && leaveDeadly(this)) return;
    // 1b. Run from a monster far above you that you'd lose to (see _autoFlee).
    if (this._autoFlee()) {
      if (bossTrip) this.bossTrack.auto = false;
      return;
    }
    // 1c. Step out of a boss's ground marker, still fighting (see _autoDodge).
    const dodging = this._autoDodge();
    const a = p.action;
    if (a?.type === 'travelboard' || (a?.type === 'ferry' && a.onLand)) {
      const att = this.nearbyNpcs().find((n) => n.alive && n.attackable && !n.ally && n.target === p
        && chebyshev(p.x, p.y, n.x, n.y) <= this.attackRange());
      if (att) { this._autoLast = att; this.attackNpc(att); }
      return;
    }
    const fighting = a && a.type === 'attack' && a.npc && a.npc.alive;
    if (dodging && !fighting) return;   // a new hunt or trip can wait until the dodge lands
    if (bossTrip && !fighting) return;   // keep walking, or wait for the trip to resume after a fight
    if (a?.obj?.worldEvent) return;   // finish the chosen event before looking for another fight
    if (!fighting && this.routeInfo()?.manualTravel) return;
    // A target we just sent you at that cleared itself without dying was
    // unreachable: skip it for a while instead of retrying every tick.
    if (!fighting && this._autoLast && this._autoLast.alive) {
      this._autoSkip.set(this._autoLast.entityId, this.tickCount + 40);
    }
    this._autoLast = fighting ? a.npc : null;
    if (fighting) {
      // Give up after ~6s without getting closer or ~12s in range without landing a hit.
      const tgt = a.npc;
      const dist = chebyshev(p.x, p.y, tgt.x, tgt.y);
      const inRange = dist <= this.attackRange();
      if (this._autoFight?.npc !== tgt) this._autoFight = { npc: tgt, hp: tgt.hp, since: this.tickCount, chase: this.tickCount, best: dist };
      const f = this._autoFight;
      if (!inRange) f.since = this.tickCount;              // the stall clock only runs in range
      // The chase clock only runs while you aren't getting any closer, so a long
      // walk to a far target (or a walk without run energy) never gives up early.
      if (inRange || a.waitingForHazard || dist < f.best) { f.chase = this.tickCount; f.best = Math.min(f.best, dist); }
      if (tgt.hp < f.hp) { f.hp = tgt.hp; f.since = this.tickCount; }
      // Auto quest leads: on its hunt, drop a monster it doesn't want (unless
      // it is attacking you); on any other step, only fight back.
      if (!bossTrip && this.autoQuest && tgt.target !== p && !this._questWants(tgt)) {
        this._autoLast = null; this._autoFight = null; p.stop(); p.clearAction(); return;
      }
      if (this.tickCount - f.since > 20 || this.tickCount - f.chase > 10) {
        this._autoSkip.set(tgt.entityId, this.tickCount + 60);
        this._autoLast = null; this._autoFight = null;
        p.stop();
        p.clearAction();
        this._autoRetarget = !bossTrip;
        return;
      }
      // Changing target or spell can interrupt a cast or erase the
      // player's aimed skill, even when the new target is a boss healer.
      if (this._autoTargetBusy()) return;
      // A boss mechanic: interrupt its cast, turn on its healers (bossmech.js).
      const heal = mechAutoFight(this, tgt, f);
      if (heal) { this._autoFight = null; this._autoLast = heal; this.attackNpc(heal); return; }
      if (this.casting) return;
      if (!bossTrip && this._autoSwitchFight(tgt)) return;
      // Casters always throw the strongest spell they can afford.
      // Casters on 'Auto' get the element that suits the target; a chosen element is kept.
      if (this.combatMode() === 'magic' && p.spellAuto) { const best = this._autoSpellFor(tgt); if (best && best.id !== p.spell) { p.spell = best.id; this.bus.emit('spell'); } }
      // 2-3. Use defensive and offensive skills (see _autoSkills).
      this._autoSkills(tgt, { reposition: !dodging, reserveBasic: p.attackCooldown <= 1e-9 });
      if (!this.casting && !bossTrip && !this._autoPickRetry) this._autoLineUp(tgt);
      return;
    }
    // 4. Find the next fight. A monster well below your level is only fought
    //    when nothing in your level band can be reached: otherwise auto battle
    //    walks you to the nearest monsters of your level, fighting anything
    //    that attacks you on the way.
    // Auto quest leads. On a step that isn't a fight (talking, gathering,
    // crafting, walking somewhere) auto battle only answers monsters attacking
    // you, and never wanders off to "monsters of your level" or to bosses.
    // In the Endless Gate: fight the wave, and nothing else. There is no way out
    // on foot, so no trips to quests, bosses or monsters of your level elsewhere.
    if (this.waves.active || this.townRaid) return this._engageAutoPick();
    if (this.autoQuest && !this._autoQuestFight) {
      const att = this.nearbyNpcs().find((n) => n.alive && n.attackable && !n.ally && n.target === p
        && chebyshev(p.x, p.y, n.x, n.y) <= Math.max(2, this.attackRange() + 1));
      if (att) { this._autoLast = att; this.attackNpc(att); }
      return;
    }
    // Between fights, hurt and with nothing on you: patch up before the next one
    // (food, else a healing skill as it comes off cooldown) instead of starting
    // it hurt. Without this a level 40 Archer took on lizard after lizard, each
    // costing it more life than it had won back, until one killed it.
    if (this.autoCfg.eatAt > 0 && p.hp < this.maxHp() * REST_AT
      && !this.nearbyNpcs().some((n) => n.alive && n.target === p && !(this._autoRanFrom(n) && chebyshev(p.x, p.y, n.x, n.y) > 2))) {
      const miss = this.maxHp() - p.hp;
      const idx = this.inventory.slots.findIndex((sl) => sl && getItem(sl.id).heal && getItem(sl.id).heal <= miss);
      if (idx !== -1) { this.eatItem(idx); return; }
      if (this._autoAbility((ab) => ab.kind === 'heal')) return;
      if (this.currentAbilities().some((ab) => ab.kind === 'heal' && this.abilityUnlocked(ab) && autoSkillAllowed(this, ab))) return;   // wait for it
    }
    this._engageAutoPick();
  }

  _autoTargetBusy() {
    return this.casting || this.aim?.skill || this.queuedAbility?.targeted || this._queuedAbilityArm?.targeted;
  }

  // Only consider targets we can hit without plotting a route. The chase
  // and world tick can both ask on the same frame, so scan at most once.
  _tryStandingShot(a) {
    if (this.townRaid || !this.autoBattle || !a?.npc || a.shotTick === this.tickCount || !this._holdsGround()
      || this.waves.active || this._questBoss || this._followingBossTrip() || this._dodging
      || this._classStepActive() || a.npc.mech || a.npc.mechHealer || this._autoTargetBusy()
      || (this.autoQuest && !this._autoQuestFight)
      || (this.worldSelection?.locked && this.selectedWorldTarget()?.ref === a.npc)) return false;
    a.shotTick = this.tickCount;
    const shot = this._autoPickTarget({ inReachOnly: true });
    if (!shot || shot === a.npc) return false;
    this._autoFight = null;
    this._autoLast = shot;
    // The frame's combat beat will apply the elapsed recovery and fire.
    return this.attackNpc(shot, { swingNow: false });
  }

  _autoSwitchFight(tgt) {
    if (this.townRaid && tgt.townRaid) return false;
    // Hold the chosen boss through ordinary retargets. Emergency retreats
    // and healer mechanics run before this point and keep their priority.
    if (this.worldSelection?.locked && this.selectedWorldTarget()?.ref === tgt) return false;
    const p = this.player;
    const range = this.attackRange();
    const distance = (n) => chebyshev(p.x, p.y, n.x, n.y);
    const inRange = distance(tgt) <= range;
    // A deliberate drag wins over an ordinary Auto Battle preference.
    // The emergency retreat and boss mechanic checks still run first.
    if (inRange && p.action?.pickedAttack) return false;
    const hold = this._holdsGround() && !this.waves.active && !this._questBoss;
    if (!inRange && hold && this._tryStandingShot(p.action)) return true;
    const normalFirst = this.autoCfg.priority === 'normal' && !this._questBoss;
    const elite = (n) => n.def.boss || n.champion;
    const eliteReach = hold && inRange ? range : Math.max(12, range + 2);
    const eliteFirst = !normalFirst && this.autoCfg.priority !== false;
    const switchTo = (n, picked = true) => {
      this._autoFight = null;
      this._autoLast = n;
      if (picked) this._attackAutoPick(n);
      else this.attackNpc(n);
      return true;
    };
    // An active siege draws you to the shrine unless you are already fighting
    // one of its attackers or interrupting a boss mechanic.
    if (this.waves.active && this.tickCount % 3 === 0 && !this.waves.besieging(tgt) && !tgt.mech
      && (tgt.target !== p || this.waves.shrineDist(p) > Math.max(4, range)) && this.nearbyNpcs().some((n) => this.waves.besieging(n))) {
      const up = this._autoPickTarget();
      if (this._autoPickPending) { this._deferAutoPick(tgt); return false; }
      if (up && up !== tgt && this.waves.besieging(up)) return switchTo(up);
    }
    // Bosses and champions can interrupt a normal fight, unless the current
    // foe is already in reach and half beaten.
    if (eliteFirst && !elite(tgt) && !tgt.mechHealer && this.tickCount % 3 === 0 && !finishFirst(tgt, inRange)
      && this.nearbyNpcs().some((n) => n !== tgt && n.alive && n.attackable && elite(n) && distance(n) <= eliteReach)) {
      const up = this._autoPickTarget();
      if (this._autoPickPending) { this._deferAutoPick(tgt); return false; }
      if (up && up !== tgt && elite(up) && distance(up) <= eliteReach) return switchTo(up);
    }
    // Answer an attacker that's already hitting you before chasing another.
    if (!inRange && tgt.target !== p) {
      const chosen = eliteFirst && elite(tgt);
      const att = this.nearbyNpcs().find((n) => n !== tgt && n.alive && n.attackable && !n.ally && n.target === p
        && distance(n) <= Math.max(1, range) && (!chosen || mustAnswer(this, n)));
      if (att) return switchTo(att, false);
    }
    if (!inRange && !hold && !elite(tgt) && !this.waves.active && this.tickCount % 2 === 0) {
      const up = this._autoPickTarget();
      if (this._autoPickPending) { this._deferAutoPick(tgt); return false; }
      if (up && up !== tgt && distance(up) <= range) return switchTo(up);
    }
    return false;
  }

  _engageAutoPick() {
    const p = this.player;
    if (this.townRaid) {
      const target = this._autoPickTarget();
      if (target) {
        this._autoLast = target;
        this.attackNpc(target);
      }
      return;
    }
    const waves = this.waves.active;
    let target = this._autoPickTarget();
    if (this._autoPickPending) { this._deferAutoPick(); return; }
    if (waves) {
      if (target) { this._autoLast = target; this._autoIdleSaid = false; this._attackAutoPick(target); }
      return;
    }
    const normalFirst = this.autoCfg.priority === 'normal' && !this._questBoss;
    this.autoNextFoe = null;   // (the pick has had it: see NEXT_STICK)
    // An automatic map search must not override the local pick. Keep
    // explicit trips and the level-band rule for passive low-level foes.
    const from = this.playerTile();
    if (target && !this._questBoss && this._holdsGround()
      && chebyshev(from.x, from.y, target.x, target.y) <= this.attackRange()
      && (normalFirst || this.autoCfg.priority === false || !this._autoIsWeak(target))) {
      this._autoTravel = this._autoBossTrip = null;
      this._autoLast = target;
      this._autoIdleSaid = false;
      this._attackAutoPick(target);
      return;
    }
    // On a trip to a boss: only stop for the boss, a champion or something
    // attacking you, not every monster along the way.
    const trip = this._autoBossTrip;
    if (trip && (normalFirst || !trip.npc.alive || this.tickCount > trip.until)) this._autoBossTrip = null;
    if (this._autoBossTrip && target && !target.def.boss && !target.champion && target.target !== p) {
      if (p.isMoving) return;
      target = null;
    }
    // "Bosses & champions first", and none in reach: go and find a boss on the map.
    if (!normalFirst && !(target && (target.def.boss || target.champion || (this._questBoss && target.target === p))) && this._autoSeekBoss()) return;
    const weakPick = !normalFirst && target && this._autoIsWeak(target);
    if ((!target || weakPick) && this._autoTravel && p.isMoving) return;   // still on the way
    this._autoTravel = null;
    if ((!target || weakPick) && this.tickCount >= (this._autoHeadNext || 0)) {
      // A quest or Slayer hunt goes after its own monsters, wherever they are;
      // "monsters of your level" would be ones the hunt won't let you fight.
      // (On auto quest's other fight steps, the nearest monster of any kind;
      // its boss trips find their own way.)
      if (this._questFamily || this._questTarget || (this.autoQuest && !this._questBoss) ? this._autoHeadToQuestHunt()
        : !this.autoQuest && (this.autoCfg.target || this.autoCfg.priority !== 'only') && this._autoHeadToLevel(!target)) return;
      this._autoHeadNext = this.tickCount + 10;   // no route found: look again in a few seconds, not every tick
    }
    if (target) { this._autoLast = target; this._autoIdleSaid = false; this._attackAutoPick(target); }
    else if (!this._autoIdleSaid) {
      this._autoIdleSaid = true;
      this.msg(`Auto Battle · ${this.autoBattleWaitReason()}. Searching again automatically.`, 'system');
    }
  }

  autoBattleWaitReason() {
    if (this._questHuntActive()) return 'Waiting for the quest target';
    if (this.autoCfg.target) return `No reachable ${getNpc(this.autoCfg.target).name}`;
    return this.autoCfg.priority === 'only' ? 'No suitable boss or champion' : 'No safe target in reach';
  }

  refreshAutoTargets() {
    this.autoNextFoe = null;
    this.saveSoon = true;
    if (!this.autoBattle || this._questHuntActive()) return;
    this._autoHeadNext = this._autoBossNext = 0;
    this._autoIdleSaid = false;
    this._autoRetarget = true;
    this.bus.emit('autobattle');
  }

  _autoLineUp(target) {
    const next = this.autoNextFoe;
    this._autoPickPending = false;
    lineUpNext(this, target);
    if (this._autoPickPending) {
      this.autoNextFoe = next?.alive && next !== target ? next : null;
      this._autoNextAt = this.tickCount;
      this._deferAutoPick(target, true);
    }
  }

  _deferAutoPick(target = null, lineUp = false) {
    const p = this.player;
    this._autoPickRetry = { action: p.action, path: p.path, selection: this.worldSelection,
      zone: this.currentZoneName, waves: this.waves.active, weapon: this.equipment.get('weapon'), target, lineUp };
  }

  _resumeAutoPick(retry) {
    const p = this.player;
    if (!this.autoBattle || !p.alive || this._driving || this._dodging || this.playerStun > 0 || this.playerRoot > 0
      || p.action !== retry.action || p.path !== retry.path || this.worldSelection !== retry.selection
      || this.currentZoneName !== retry.zone || this.waves.active !== retry.waves
      || this.equipment.get('weapon') !== retry.weapon || this._followingBossTrip()) return;
    const { target, lineUp } = retry;
    if (target) {
      if (target.alive && (!this.autoQuest || target.target === p || this._questWants(target))) {
        this._autoRun(() => {
          if (lineUp) this._autoLineUp(target);
          else if (!this._autoSwitchFight(target) && !this._autoPickRetry) this._autoLineUp(target);
        });
      }
    } else if (!this.routeInfo()?.manualTravel && (retry.waves || !this.autoQuest || this._autoQuestFight)) {
      this._autoRun(() => this._engageAutoPick());
    }
  }

  /** Auto battle runs from a fight it would lose: the monsters on you would
   *  empty your life (food included) well before you could kill them all. A
   *  champion or a monster far above you (see _farAbove) is run from whenever
   *  that is so; ordinary ones only once you're below FLEE_HURT of your life.
   *  You run out past their leash, where they give up and go home. Fighting on
   *  got a level 51 Archer killed by a level 111 tarantula that came for it
   *  unprovoked, and a level 40 one by a level 40 lizard it couldn't outlast.
   *  True while running. */
  _autoFlee() {
    const p = this.player, f = this._fleeing;
    if (f && this.tickCount < f.until && p.isMoving && f.foes.some((n) => n.alive && n.target === p)) return true;
    this._fleeing = null;
    const foes = this.nearbyNpcs().filter((n) => n.alive && n.target === p && !n.def.boss && !n.wave && !n.temporary
      && chebyshev(p.x, p.y, n.x, n.y) <= 8);
    if (!foes.length) return false;
    // A champion only counts when it is the danger itself: not one you could
    // take on (see _autoChampionOk), not one you chose to fight, and not a weak
    // one in a crowd. Running at full life from a level 9 champion with a few
    // ordinary monsters about, again and again, was most of auto battle's walking.
    const chosen = p.action?.type === 'attack' ? p.action.npc : null;
    const strong = foes.some((n) => this._farAbove(n) || (n.champion && n !== chosen && this._autoChampionDanger(n)));
    if (!strong && p.hp >= this.maxHp() * FLEE_HURT) return false;
    let dps = 0, kill = 0;
    for (const n of foes) {
      const t = this._autoFightTimes(n);
      if (!t) return false;
      dps += t.theirDps; kill += t.myTime;
    }
    let food = 0;
    for (const sl of this.inventory.slots) if (sl && getItem(sl.id).heal) food += getItem(sl.id).heal * (sl.qty || 1);
    if ((p.hp + food) / Math.max(0.01, dps) >= kill * FLEE_MARGIN) return false;
    // Away from their homes, to just past where the last stops chasing: straight
    // away if it can, else bending off to the side (backed against the sea at
    // the map's edge, running straight on found nowhere to go, and a Berserker
    // stood and died to a level 101 jellyfish).
    let sx = 0, sy = 0, far = 0;
    for (const n of foes) { sx += n.spawnX / foes.length; sy += n.spawnY / foes.length; far = Math.max(far, (n.wander || 0) + AGGRO_FORGET_TILES + 3); }
    const away = Math.atan2(p.y - sy, p.x - sx);
    // Foes drawn from distant homes can still cover the first ring between
    // them. Look a little further out before giving up on a retreat.
    const spread = Math.ceil(Math.max(...foes.map((n) => Math.hypot(n.spawnX - sx, n.spawnY - sy))));
    let path = null;
    retreat: for (const distance of spread ? [far, far + spread] : [far]) {
      for (const turn of [0, 1, -1, 2, -2, 3, -3]) {
        const a = away + turn * Math.PI / 4;
        const tx = Math.max(0, Math.min(this.world.width - 1, Math.round(sx + Math.cos(a) * distance)));
        const ty = Math.max(0, Math.min(this.world.height - 1, Math.round(sy + Math.sin(a) * distance)));
        const to = this._nearestFree(tx, ty);
        // Clamped to the map, it may no longer be past their leash.
        if (!to || foes.some((n) => chebyshev(to.x, to.y, n.spawnX, n.spawnY) <= (n.wander || 0) + AGGRO_FORGET_TILES)) continue;
        if (deadlyAt(this, to.x, to.y) && !deadlyAt(this, p.x, p.y)) continue;   // not out of one fight into a region far above you
        path = findPath(this.pathCfg(), this.playerTile(), to, { maxNodes: 20000 });
        if (path?.length) break retreat;
      }
    }
    if (!path?.length) return false;
    p.setPath(path, this.canRun()); p.clearAction();
    for (const n of foes) { this._autoSkip.set(n.entityId, this.tickCount + 200); this._autoFled.set(n.entityId, this.tickCount + 200); }
    // Keep away from what it ran from for a while (see _autoNearDanger): going
    // back for the monsters beside it woke it again, and round it went.
    const danger = foes.filter((n) => this._farAbove(n) || n.champion);
    this._autoDanger = (danger.length ? danger : foes).map((n) => ({ n, until: this.tickCount + 200 }));
    this._fleeing = { foes, until: this.tickCount + 60 };
    this.msg(`Auto battle: ${foes.length > 1 ? 'that fight is' : `${foes[0].name} is`} too much for you, so you run for it.`, 'system');
    return true;
  }

  /** A champion worth running from: one you couldn't take on whose own blows
   *  would empty your life in under CHAMPION_SAFE_SECS. */
  _autoChampionDanger(n) {
    if (this._autoChampionOk(n)) return false;
    const t = this._autoFightTimes(n);
    return !t || t.theirTime < CHAMPION_SAFE_SECS;
  }

  /** Is this spot within reach of a monster auto battle ran from lately (its
   *  aggro range and a few tiles more)? Picks there are passed over. */
  _autoNearDanger(x, y) {
    const list = this._autoDanger;
    if (!list?.length) return false;
    for (const { n, until } of list) {
      if (until > this.tickCount && n.alive && chebyshev(x, y, n.x, n.y) <= (n.def.aggroRange || 4) + 3) return true;
    }
    return false;
  }

  /** Has auto battle run from this monster lately (see _autoFlee)? */
  _autoRanFrom(n) { return (this._autoFled.get(n.entityId) || 0) > this.tickCount; }

  /** The biggest blows the monsters on you could land together (their max
   *  hits), counting those close enough to strike. */
  _autoCrowdBlow() {
    const p = this.player;
    let sum = 0;
    for (const n of this.nearbyNpcs()) {
      if (n.alive && n.target === p && chebyshev(p.x, p.y, n.x, n.y) <= 2) sum += n.def.maxHit || 0;
    }
    return sum;
  }

  /** The lowest monster level auto battle counts as "your level": three
   *  quarters of your combat level, but never above 85% of the strongest
   *  ordinary monster you could go to (so the very top players still have
   *  something in their band). */
  _autoBandLo(inWild) {
    const cl = this.fightLevel();
    if (this._autoTopFor !== inWild || this._autoTop == null) {
      let top = 1;
      for (const n of this.npcs) {
        if (!n.def.attackable || n.def.boss || n.temporary || n.ally) continue;
        if (!inWild && this.world.zoneAt(n.x, n.y)?.wilderness) continue;
        top = Math.max(top, n.def.level || 1);
      }
      this._autoTop = top; this._autoTopFor = inWild;
    }
    return Math.min(Math.floor(cl * 0.75), Math.floor(this._autoTop * 0.85));
  }

  /** Does auto battle fight from where you stand (bows, guns, thrown coins and
   *  shurikens, spells) rather than walk up to each foe? */
  _holdsGround() {
    const m = this.combatMode();
    return m === 'ranged' || m === 'magic';
  }

  /** A pick auto battle would rather walk past: an ordinary monster well below
   *  your level that isn't fighting you (bosses, champions, attackers, a chosen
   *  monster type or a quest hunt always count). */
  _autoIsWeak(n) {
    if (n.wave || n.def.boss || n.champion || n.target === this.player || this.autoCfg.target || this._questHuntActive()) return false;
    const inWild = !!this.world.zoneAt(this.player.x, this.player.y)?.wilderness;
    return (n.def.level || 1) < this._autoBandLo(inWild);
  }

  /** Could you beat this boss, so auto battle (or a quest's boss step) may pick
   *  the fight? First the quick check: no more than about a quarter above your
   *  fight level. Then a rough time-to-kill from both sides: your average hits
   *  must empty its life within about 36 minutes before siege scaling, and its
   *  average hits must take at least 20 seconds to empty yours, which healing,
   *  lifesteal and food then hold off. Both sides are rough (specials and heals
   *  are left out) and lean towards leaving a boss alone. */
  _autoCanBeat(n) {
    const cl = this.fightLevel(), def = n.def;
    // Learn from results: the quick guess below can't see a boss's signature
    // moves, which do most of the killing. A boss you've beaten is fair game
    // from then on; one that killed you waits until you're BOSS_RETRY_LEVELS stronger.
    if (this.bossRecord.beat[n.npcId]) return true;
    const lost = this.bossRecord.lost[n.npcId];
    if (lost && cl < lost + BOSS_RETRY_LEVELS) return false;
    if ((def.level || 1) > Math.max(cl + 5, Math.round(cl * 1.25))) return false;
    const t = this._autoFightTimes(n);
    // Deliberately longer boss fights get the same increase in allowed time.
    return !!t && t.myTime <= 1800 * ENCOUNTER_HP_MULT * (def.siege || 1) * (def.summitLife || 1) && t.theirTime >= 20;
  }

  /** Rough seconds for you to empty this monster's life, and for its average
   *  hits to empty yours (see _autoCanBeat), plus about how many attacks that
   *  takes; or null when you can't attack it at all (a caster out of runes). */
  _autoFightTimes(n) {
    const memo = this._ftMemo;   // (set only during a pick, see _autoPickTarget)
    if (!memo) return this._fightTimesNow(n);
    if (!memo.has(n)) memo.set(n, this._fightTimesNow(n));
    return memo.get(n);
  }

  _fightTimesNow(n) {
    const cl = this.fightLevel(), def = n.def;
    const mode = this.combatMode(), pm = this.prayerMult();
    let max, sp = null;
    if (mode === 'magic') {
      const chosen = classSpell(this.jobClass, this.player.spell);
      sp = this.skills.magic >= chosen.level && this._hasRunes(chosen) ? chosen : this.bestSpell();
      if (!sp) return null;
      max = playerMagicVsNpc(this.skills, this.equipment, sp, def).max * pm.magic;
    } else if (mode === 'ranged') {
      const wpn = getItem(this.equipment.get('weapon'))?.equip || {};
      const arrow = wpn.noAmmo ? null : this._arrowInUse();
      const [bowStr, arrowM] = arrowShot(arrow && getItem(arrow));
      const arrowStr = wpn.noAmmo ? Rounds.gunShotStr(this.equipment, wpn) : bowStr;
      max = playerRangedVsNpc(this.skills, this.equipment, this.player.rangedStyle, def, arrowStr, null, arrowM).max * pm.ranged;
    } else if (mode === 'dance') {
      max = playerDanceVsNpc(this.skills, this.equipment, this.player.danceStyle, def, 0).max * pm.str;
    } else max = playerAttackVsNpc(this.skills, this.equipment, this.player.style, def).max * pm.str;
    // Your blows always land, for a quarter to all of the max hit (5/8 on average);
    // crits, abilities and perks roughly treble that in a real fight.
    // Your attack interval is in 0.3s beats; its attack speed is in 0.6s ticks.
    const weak = weaknessOf(def) === (mode === 'dance' ? 'melee' : mode);
    // (Your gear's totals and attack interval, looked up once for the whole estimate:
    // auto battle asks this of every champion and attacker near you, after every kill.)
    const gb = this.equipment.bonuses(), iv = this.rawAttackInterval(sp);
    const spellPierce = ELEMENTS[sp?.element]?.pierce || 0;
    max *= armourMult(armourOf(def, { champion: n.champion, fightLevel: cl }), gb.pierce + spellPierce, weak);   // its armour
    // ...and every lasting damage bonus a real hit gets (see _offensiveMods): its
    // weakness and your weapon's race match-up, stats, passive perks and boss
    // damage, Physical / Magic damage bonus %, and any class buff running. Leaving
    // these out made auto battle think it couldn't beat bosses it easily could.
    const perk = this.perkMods(mode);
    if (weak) max *= WEAKNESS_BONUS.dmg;
    // A boss's armour type (its armour is already in armourOf): blunt, spells, glancing and grazing blows.
    max *= bossTypeDmgMult(def, { mode, weaponType: this.weaponType(), interval: iv }) * bossGrazeMult(def, iv);
    // (A spell is judged by its element, not by the staff: see raceMatchup.)
    const race = sp ? elementMatchup(sp.element, raceOf(def, n.npcId)) : this.raceMatchup(n);
    if (sp) max *= elementMult(race) * (1 + (def.boss || n.champion ? ELEMENTS[sp.element]?.bossStudy || 0 : 0));
    else if (race === 'strong') max *= RACE_BONUS.dmg; else if (race === 'weak') max *= RACE_PENALTY.dmg;
    max *= 1 + (this.attrs[attrForMode(mode)] || 0) * DMG_PER_POINT;
    max *= 1 + (perk.dmg || 0) + this.learning.perks().dmg + (perk.boss || 0) + gb.bossDmg / 100;
    max *= 1 + (mode === 'magic' ? gb.magPct : gb.atkPct) / 100;
    max *= 1 + this.buffMod('dmg');
    max *= Mercs.merchantPower(this);   // 1 for every class but the Merchant
    max *= classDamageFactor(this, mode, def);
    const baseBeats = this.baseAttackInterval(sp);
    max *= autoAttackPower(iv, baseBeats);
    const swingSecs = pacedAttackBeats(iv, baseBeats) * COMBAT_BEAT_MS / 1000;
    const myDps = 3 * max * 0.625 / swingSecs;
    const { atkRoll, defRoll, max: theirMax } = npcAttackVsPlayer(def, this.skills, this.equipment, this.player.style);
    const theirDps = hitChance(atkRoll, defRoll * pm.def) * theirMax * 0.625 * (1 - this.protectFactor())
      / (Math.max(2, (def.attackSpeed || 4) - 2) * TICK_MS / 1000);
    const myTime = (n.hp || n.maxHp || 1) / Math.max(0.01, myDps);
    const theirTime = this.maxHp() / Math.max(0.01, theirDps);
    return { myTime, theirTime, theirDps, attacks: myTime / swingSecs, spell: sp };
  }

  /** Auto battle with Bosses on and "Bosses & champions first": head for the
   *  nearest boss on the map it would take on (a story boss, one in the
   *  Wilderness when you aren't, or one that beat you recently is left
   *  alone), riding the MRT on long trips. True while a trip is under way. */
  _autoSeekBoss() {
    const p = this.player;
    const only = !this._questBoss && this.autoCfg.priority === 'only';   // "Champions & bosses only" also seeks out champions
    // A quest requiring multiple bosses must find another after the first,
    // even if the player's normal settings avoid bosses or target a species.
    if (!this._questBoss && (this._questHuntActive() || (!this.autoCfg.bosses && !only) || this.autoCfg.priority === false || this.autoCfg.target)) return false;
    if (this._autoBossTrip) {
      if (p.isMoving) return true;
      // Arrived (or stopped short): within reach, the normal pick takes over.
      const n = this._autoBossTrip.npc;
      if (chebyshev(p.x, p.y, n.x, n.y) <= 20) { this._autoBossTrip = null; return false; }
    }
    if (this.tickCount < (this._autoBossNext || 0)) return false;
    this._autoBossNext = this.tickCount + 15;   // a map-wide look, so not every tick
    const inWild = !!this.world.zoneAt(p.x, p.y)?.wilderness;
    const best = this._npcIndex.sync().nearest(p.x, p.y, (n) => {
      const champ = only && n.champion && !n.def.boss && !this.autoQuest;
      if (!n.alive || !(n.def.boss || champ) || !n.attackable || n.def.fixed || n.temporary) return false;
      if (n.def.boss && !this.autoCfg.bosses && !only && !this._questBoss) return false;
      if (!inWild && this.world.zoneAt(n.x, n.y)?.wilderness) return false;
      if ((this._autoSkip.get(n.entityId) || 0) > this.tickCount) return false;
      return champ ? this._autoChampionOk(n) : this._autoCanBeat(n);
    }, this._questBoss ? null : BOSS_SEEK_TILES);
    if (!best || chebyshev(p.x, p.y, best.x, best.y) <= 20) return false;   // none, or already close: the normal pick handles it
    if (!this.travelToTile(best)) { this._autoSkip.set(best.entityId, this.tickCount + 200); return false; }
    if (this._autoBossTrip?.npc !== best) this.msg(`Auto battle: heading for ${best.name} (level ${best.def.level}).`, 'system');
    this._autoBossTrip = { npc: best, until: this._autoBossTrip?.npc === best ? this._autoBossTrip.until : this.tickCount + 1500 };
    return true;
  }

  /** Auto battle says once per boss when it walks past one it can't beat. */
  _autoSaySkip(n) {
    if (this._autoSkipSaid.has(n.entityId)) return;
    this._autoSkipSaid.add(n.entityId);
    this.msg(`Skipping ${n.name}: too strong for now.`, 'system');
  }

  /** Journal Go, Slayer and contracts can direct Auto Battle even when
   *  Auto Quest itself is off. Leave the player's usual settings intact. */
  _questHuntActive() {
    return !!(this._autoQuestFight || this._questFoe || this._questTarget || this._questFamily || this._questBoss);
  }

  /** Is this monster one auto quest's current fight step wants? */
  _questWants(n) {
    // Named quest foes share their species with ordinary monsters. Only
    // the instance spawned for this step advances the line.
    if (this._questFoe) return n === this._questFoe;
    if (this._questTarget) return n.npcId === this._questTarget;
    if (this._questFamily) return !n.def.boss && n.def.family === this._questFamily;
    if (this._questBoss) return !!n.def.boss;
    return !!this._autoQuestFight && !n.def.boss;   // ordinary creatures, as in questTravel
  }

  /** On a quest or Slayer hunt with none of its monsters within reach: go to
   *  the nearest one anywhere on the map (by MRT when that's quicker). */
  _autoHeadToQuestHunt() {
    const here = this.playerTile(), cl = this.fightLevel();
    const inWild = !!this.world.zoneAt(here.x, here.y)?.wilderness;
    const best = this._npcIndex.sync().nearest(here.x, here.y, (n) => {
      if (!n.alive || !n.attackable || n.def.boss || n.temporary || n.ally || n.def.fixed || this._farAbove(n, cl)) return false;
      if (!this._questWants(n) || (this.autoQuest && n.champion)) return false;
      if ((this._autoSkip.get(n.entityId) || 0) > this.tickCount) return false;
      return inWild || !this.world.zoneAt(n.x, n.y)?.wilderness;
    });
    if (!best) return false;
    const t = this._nearestFree(best.x, best.y);
    if (!t || !this.travelToTile(t)) { this._autoSkip.set(best.entityId, this.tickCount + 100); return false; }
    this._autoTravel = { x: t.x, y: t.y };
    this.msg(`Auto battle: heading to ${best.name} for your ${this._questFamily ? 'Slayer task' : 'quest'}.`, 'system');
    return true;
  }

  _autoHeadToLevel(allowLower = false) {
    const p = this.player, cl = this.fightLevel();
    const inWild = !!this.world.zoneAt(p.x, p.y)?.wilderness;
    // A selected species remains eligible outside the local search radius
    // even when the player has outlevelled its whole population.
    const lo = this.autoCfg.target ? 1 : Math.max(1, this._autoBandLo(inWild));
    // Keep training in the recommended district while it still has a viable
    // pack. Explicit hunts and Wilderness trips keep their own destination.
    const preferred = !this.autoCfg.target && !inWild && bestSpotsFor(this, cl, 1)[0];
    const index = this._npcIndex.sync();
    const find = (region, minimum = lo) => index.nearest(p.x, p.y, (n) => {
      if (region && n.def.zone !== region) return false;
      if (!n.alive || !n.attackable || n.def.boss || n.champion || n.temporary || n.ally || n.def.fixed || n.rqFoe || n.loreGuard || n.wave) return false;
      if (this.autoCfg.target && n.npcId !== this.autoCfg.target) return false;
      const lvl = n.def.level || 1;
      if (lvl < minimum || lvl > cl + 20 || this._farAbove(n, cl)) return false;
      if ((this._autoSkip.get(n.entityId) || 0) > this.tickCount) return false;
      const zone = this.world.zoneAt(n.x, n.y);
      if ((!inWild && zone?.wilderness) || deadlyZone(this, zone)) return false;
      return !this._autoNearDanger(n.x, n.y);
    });
    // If every eligible pack in the band is down, use a weaker one.
    // Keep all the same level ceilings, danger and Wilderness checks.
    const best = (preferred && find(preferred.region)) || find() || (allowLower && lo > 1 && find(null, 1));
    if (!best) return false;
    const t = this._nearestFree(best.x, best.y);
    if (!t || !this.travelToTile(t)) { this._autoSkip.set(best.entityId, this.tickCount + 100); return false; }
    this._autoTravel = { x: t.x, y: t.y };
    this.msg(`Auto Battle · Heading to ${best.name} (level ${best.def.level}).`, 'system');
    return true;
  }

  /** Auto battle's spell for a target: the element that hits it hardest (its
   *  damage x the race matchup), or Earth when a crowd stands within its reach.
   *  A Priest or a Zealot weighs only its own four (spellsFor). */
  _autoSpellFor(tgt) {
    const ok = spellsFor(this.jobClass).filter((sp) => this.skills.magic >= sp.level && this._hasRunes(sp));
    if (!ok.length) return null;
    const race = raceOf(tgt.def, tgt.npcId);
    const foes = this.nearbyNpcs().filter((n) => n !== tgt && n.alive && n.attackable && !n.ally && !n.def.fixed);
    const crowd = (r) => foes.filter((n) => chebyshev(n.x, n.y, tgt.x, tgt.y) <= r).length;
    const hurt = 1 - this.player.hp / Math.max(1, this.maxHp());
    // Compare Gale with the same loadout without its bonus, including any
    // chance that converts to damage. Shatter favours heavy armour.
    const gb = this.equipment.bonuses();
    const critNow = critChance(this.skills.magic, gb.crit) + (this.perkMods('magic').crit || 0) + this.prayerCrit()
      + this.learning.perks().crit + this.buffMod('crit') + Ench.glyphMod(this, 'precision') + (this.attrs.int || 0) * CRIT_PER_INT;
    const critDamage = gb.critDmg + this.buffMod('critDmg');
    const baseline = expectedCritMultiplier(critNow, critDamage);
    const armour = armourOf(tgt.def, { champion: tgt.champion, fightLevel: this.fightLevel() }), weak = weaknessOf(tgt.def) === 'magic';
    const value = (sp) => {
      const el = ELEMENTS[sp.element] || {};
      const m = elementMatchup(sp.element, race);
      // Damage per second from the casts alone (an average hit, the race matchup, the cast speed).
      const rawBeats = this.rawAttackInterval(sp), baseBeats = this.baseAttackInterval(sp);
      const hit = playerMagicVsNpc(this.skills, this.equipment, sp, tgt.def).max * .625 * autoAttackPower(rawBeats, baseBeats);
      const casts = 1000 / (pacedAttackBeats(rawBeats, baseBeats) * COMBAT_BEAT_MS);
      const d = Math.max(1, hit * elementMult(m) * casts);
      // Ignite builds one stack per cast and pays out the active stacks on
      // each later cast. Short fights end before it can build many stacks.
      let v = d;
      if (el.ignite) {
        const { share, secs = 5, max = Infinity } = el.ignite;
        const T = Math.max(1, tgt.hp) / d;
        const buildSecs = Math.max(0, Math.min(secs, max / casts));
        const ramp = Math.min(buildSecs, T);
        const stacks = Math.max(0, casts * ramp * (1 - ramp / (2 * T)) - 0.5);
        v = d * (1 + share * stacks);
      }
      if (el.crit) v *= expectedCritMultiplier(critNow + el.crit, critDamage) / baseline;
      // Chaos rolls half to double (1.25x on average), and a cast in four adds another element's effect.
      if (el.chaos) v *= ((el.chaos.min + el.chaos.max) / 2) * (1 + el.chaos.surge * 0.3);
      // Dark's hexes build over the first casts, like Earth's cracks: count most of the full effect.
      if (el.hex) v *= 1 + 0.8 * el.hex.per * el.hex.max / 100;
      // Blood heals: worth more the more hurt you are.
      if (el.siphon) v *= 1 + el.siphon * hurt;
      // The Light and Flame paths (classelements.js): their power, and each effect's worth.
      if (el.power) v *= el.power;
      if (el.bossStudy && (tgt.def.boss || tgt.champion)) v *= 1 + el.bossStudy;
      if (el.pierce) v *= armourMult(armour, gb.pierce + el.pierce, weak) / armourMult(armour, gb.pierce, weak);
      // Verdict: the foe's missing life from now to its death, about halfway on average.
      if (el.verdict) v *= 1 + el.verdict * (1 + Math.max(0, 1 - tgt.hp / Math.max(1, tgt.maxHp))) / 2;
      // Dazzle and Ward guard you, Consecrate heals: worth a little, more the more hurt you are.
      if (el.dazzle) v *= 1 + 0.1 * (tgt.def.maxHit > 0 ? 1 : 0) + 0.2 * hurt;
      // The Middle Manager's follow-up lands a share of the hit again; a foe in a meeting (offline) holds its blows.
      if (el.circleBack) v *= 1 + el.circleBack.share;
      if (el.offline) v *= 1 + 0.1 * (tgt.def.maxHit > 0 ? 1 : 0) + 0.2 * hurt;
      if (el.ward) v *= 1 + el.ward.share * (0.5 + hurt);
      if (el.consecrate) v *= 1 + el.consecrate.per * 5 * hurt;
      // Brand: every fifth hit lands again on the foe (its area too, counted below).
      if (el.brand) v *= 1 + el.brand.burst / el.brand.max;
      // Wrath: as strong as what you have stored. Blood hits harder but is paid
      // in life: the more hurt you already are, the less auto battle spends
      // (and at the life-cost floor it costs nothing and hits as any other).
      if (el.retribution) v *= 1 + ClassEl.wrathBonus(this);
      if (el.sacrifice && ClassEl.lifeCost(this, el.sacrifice.life) > 0) v *= (1 + el.sacrifice.dmg) * (1 - 0.5 * hurt);
      // Cinders: kills among a crowd spread to the rest.
      if (el.cinders) v *= 1 + el.cinders.share * Math.min(1, crowd(AOE_RADIUS) / 2);
      // Shatter's cracks build over the first few casts: count most of the full effect.
      if (el.shatter) v *= 1 + 0.8 * (armourMult(armour, gb.pierce + el.shatter.per * el.shatter.max, weak) / armourMult(armour, gb.pierce, weak) - 1);
      // Area damage: Earth reaches everyone within 5 tiles, Sanctuary 4, the rest only within 2.
      return v * (1 + crowd(el.aoeRadius || AOE_RADIUS));
    };
    return ok.reduce((a, b) => (value(b) > value(a) ? b : a));
  }

  /** Nearest walkable tile (within 4) that no boss attack is about to hit. */
  /** The nearest tile outside every boss ground marker. With a `target`, one
   *  still within `range` of it is preferred (up to 5 tiles away), so a dodge
   *  never takes you out of reach when it doesn't have to. */
  _safeTileNear(at, target = null, range = 0) {
    let best = null, bd = Infinity, inReach = false;
    for (let r = 1; r <= 5; r++) {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const x = at.x + dx, y = at.y + dy;
        if (!this.world.inBounds(x, y) || this.world.isBlocked(x, y) || this.hazardAt(x, y)) continue;
        const reach = !!target && chebyshev(x, y, target.x, target.y) <= range && (x !== target.x || y !== target.y);
        const d = dx * dx + dy * dy;
        // A tile in reach always beats one out of reach; otherwise the nearest.
        if ((reach && !inReach) || (reach === inReach && d < bd)) { bd = d; best = { x, y }; inReach = reach; }
      }
      if (best && (inReach || !target)) return best;   // found one that keeps you fighting
    }
    return best;
  }

  /** Auto battle steps out of a boss's red ground marker before it lands. The
   *  fight carries on: the attack is kept (every style, melee included), so
   *  you swing or shoot on the move whenever the target is in reach, and the
   *  dodge heads for a safe tile still within your weapon's reach if there is
   *  one. True while a dodge is under way. */
  _autoDodge() {
    const p = this.player;
    // "Dodge boss attacks: Off" in the auto battle settings leaves the red markers to you.
    if (!this.hazards.length || this.autoCfg.dodge === false || this.playerRoot > 0 || this.playerStun > 0) {
      if (this._dodging && !p.isMoving) this._dodging = false;
      return false;
    }
    const at = this.playerTile();
    if (!this.hazardAt(at.x, at.y)) {
      if (this._dodging && !p.isMoving) this._dodging = false;
      return this._dodging;
    }
    if (this._dodging && p.isMoving && this._dodgeTo && !this.hazardAt(this._dodgeTo.x, this._dodgeTo.y)) return true;   // already on the way out
    const a = p.action;
    const tgt = a?.type === 'attack' && a.npc?.alive ? a.npc : null;
    const safe = this._safeTileNear(at, tgt, this.attackRange());
    if (!safe) return false;
    const path = findPath(this.pathCfg(), at, safe, { maxNodes: 2000 });
    if (!path.length) return false;
    p.setPath(path, this.canRun());   // the attack action stays: no clearAction
    this._dodging = true; this._dodgeTo = safe;
    return true;
  }

  _classAbilityTarget() {
    const a = this.player.action;
    if (a?.type === 'attack' && a.npc?.alive) return a.npc;
    const selected = this.worldSelection;
    return selected?.kind === 'npc' && selected.ref.alive && selected.ref.attackable ? selected.ref : null;
  }

  classPlaystyleStatus(target = this._classAbilityTarget()) {
    return this.player.alive ? classPlaystyle(this)?.status?.(this, target) ?? null : null;
  }

  classTacticalStep(target, score) { return tacticalStep(this, target, score); }

  _classStepActive() {
    if (this.player.quickStep || this.player.action?.stepHoldUntil > this.playMs) return true;
    return this.autoBattle && this.player.isMoving && this._classStepPath === this.player.path;
  }

  /** One strike between motions. Support moves can share this decision,
   * but cannot spend the resources reserved for the next combo or burst. */
  _autoSkills(tgt, { reposition = false, reserveBasic = false } = {}) {
    const chains = autoClassCombos(this);
    if (this.aim?.skill || this.casting || this.arenaDuel || (!chains && manualComboPending(this)) || !this.autoCfg.abilities
      || !tgt?.alive || !this.player.alive || this.playerStun > 0 || this.queuedAbility || this._queuedAbilityArm) return;
    const p = this.player, playstyle = classPlaystyle(this);
    const abilities = this.currentAbilities();
    const enabled = ab => ab.kind !== 'passive' && !ab.setSkill && this.abilityUnlocked(ab) && autoSkillAllowed(this, ab);
    const available = key => abilities.find(ab => ab.key === key && !(this.abilityCd[ab.id] > 0)
      && enabled(ab) && this.canAffordAbility(ab));
    const ready = key => {
      const ab = available(key);
      return ab && playstyle?.autoAllow?.(this, tgt, ab) !== false ? ab : null;
    };
    const inRange = chebyshev(p.x, p.y, tgt.x, tgt.y) <= this.attackRange();
    const canStrike = inRange && !this._driving && !this._dodging && !this._classStepActive();
    const usesStrike = ab => ab.kind === 'attack' || !!ab.strike;
    const dangerGuard = ab => ab.alternate && ab.kind === 'guard' && ab.strike;
    let strikeUsed = !!(reserveBasic || this._attackMotion || this._waitForBasic()
      || this.armedAbility || this._strikeAb || this.specArmed);
    const stopped = () => this.casting || !tgt.alive || !p.alive;
    let plan = autoComboPlan(this, available);
    const use = (ab, emergency = false, combo = false) => {
      if (stopped() || (ab.kind === 'guard' && this.braceTicks > 0 && !combo)) return false;
      if (usesStrike(ab) && (strikeUsed || (!canStrike && !emergency))) return false;
      this.activateAbility(ab.id);
      if (usesStrike(ab)) strikeUsed = true;
      if (this.awakening && !stopped()) plan = autoComboPlan(this, available);
      return true;
    };
    const maxHp = this.maxHp();
    if (p.hp < maxHp * .35) {
      const heal = ready('V');
      if (heal) use(heal, true);
    }

    // For ordinary attacks, save enough SP to release a nearly ready
    // ultimate. A disabled, unusable or passive B never claims a reserve.
    const burst = abilities.find(ab => ab.key === 'B' && enabled(ab));
    const sustain = chains && sustainedSetup(abilities);
    const burstReserve = ab => {
      if (!burst || burst === ab || this.lifeCostBlocked(burst) || this.abilityActive(burst.id)) return 0;
      const wait = this.abilityCd[burst.id] || 0;
      if (wait > 3 || playstyle?.autoAllow?.(this, tgt, burst) === false) return 0;
      if (this.jobClass === 'merchant' && this.inventory.count('coins') < this.abilityCoinCost(burst)) return 0;
      const regen = Math.floor(wait) * SP_REGEN * TICK_MS / 1000;
      return Math.max(0, skillCost(burst) - regen);
    };
    const spare = (ab, routine = false) => {
      if (plan) return plan.press !== ab && plan.spare(ab);
      if (!skillCost(ab)) return true;
      let reserve = burstReserve(ab);
      // Keep X running during longer chains. Count only SP which won't
      // regenerate before it can be used again. Emergency moves bypass this.
      if (sustain && ab !== sustain && ab !== burst && enabled(sustain) && !this.lifeCostBlocked(sustain)
        && playstyle?.autoAllow?.(this, tgt, sustain) !== false
        && (this.jobClass !== 'merchant' || this.inventory.count('coins') >= this.abilityCoinCost(sustain))) {
        const wait = Math.max(this.abilityCd[sustain.id] || 0, (this.stackBuffs[sustain.id]?.until || 0) - this.tickCount);
        reserve += Math.max(0, skillCost(sustain) - Math.floor(wait) * SP_REGEN * TICK_MS / 1000);
      } else if (routine && ab.key !== 'X' && ab !== burst) {
        const setup = ready('X');
        if (setup && !this.abilityActive(setup.id)) reserve += skillCost(setup);
      }
      return this.skillPoints - skillCost(ab) + 1e-9 >= reserve;
    };

    // An actual wind-up or low life outranks DPS. Merely being targeted
    // must not drain SP on every available guard before a finisher.
    let threats;
    for (const key of CLASS_UTILITY_KEYS) {
      const ab = ready(key);
      if (!ab || (ab.kind === 'buff' && this.abilityActive(ab.id))) continue;
      const hurt = p.hp < maxHp * .5;
      if (hurt && (ab.healFrac || ab.buff?.lifesteal || ab.buff?.reduce || ab.buff?.dodge)) {
        use(ab, true);
      } else if (ab.kind === 'guard' && (!ab.strike || dangerGuard(ab))) {
        threats ??= this.nearbyNpcs().filter(n => n.alive && !n.ally && n.target === p);
        if (hurt || threats.some(n => n.windup > 0)) use(ab, true);
        else if ((!chains || !manualComboPending(this)) && spare(ab, true)
          && (threats.some(n => n.def.maxHit > 0) || playstyle?.autoUseGuard?.(this, tgt, ab))) use(ab);
      }
      if (stopped()) return;
    }
    if (!canStrike) return;

    // Work off the same live chain the player sees. A survival reaction or
    // an awakening step can itself have opened a route. Re-evaluate after
    // each instant support move, without borrowing the basic attack's slot.
    if (chains && !plan?.press && !(playstyle?.normalBonus?.(this, tgt) > 0)) {
      for (let i = 0; i < 3; i++) {
        const step = nextClassStep(this, tgt, { ready, enabled, spare, burst, plan });
        if (!step) break;
        if (!step.press || !use(step.press) || stopped() || strikeUsed || plan?.press) return;
        if (this.manualCombo?.stage === 'finish') return;
      }
    }

    // Buffs with no hit do not need the strike slot. Apply them before
    // damage so the first blow benefits too. Buffs with a hit compete for
    // that slot below, with the value of their follow-up included.
    const support = () => {
      for (const key of AUTO_SKILL_KEYS) {
        const ab = ready(key);
        if (!ab || usesStrike(ab) || !spare(ab, true) || this.abilityActive(ab.id)) continue;
        if (ab.kind === 'buff' || ab.summon || ab.chi || ab.faith || ab.rhythm) use(ab);
        if (stopped()) return;
      }
    };
    support();
    // Only the planner can authorise a reserved step. A HUD cue alone
    // says nothing about the remaining cooldown or the cost of the pair.
    for (let i = 0; i < 3 && plan?.press && !stopped(); i++) {
      const step = plan.press;
      if (!use(step, false, true) || plan?.press === step) break;
    }
    if (stopped() || strikeUsed || playstyle?.normalBonus?.(this, tgt) > 0) return;
    if (reposition && !p.isMoving && this.playerRoot <= 0 && !this.hazardAt(p.x, p.y)) {
      const step = playstyle?.autoMove?.(this, tgt, available);
      if (step) {
        p.setPath([step], this.canRun());
        this._classStepPath = p.path;
        return;
      }
    }

    const choices = [];
    for (const key of AUTO_SKILL_KEYS) {
      const ab = ready(key);
      if (!ab || !usesStrike(ab) || dangerGuard(ab) || !spare(ab)) continue;
      if (ab.kind === 'guard' && this.braceTicks > 0) continue;
      choices.push(ab);
    }
    const priority = playstyle?.autoPriority?.(this, tgt, true);
    const next = chooseAutoStrike(this, tgt, choices, priority);
    if (next) use(next);
  }

  _autoAbility(filter, biggestFirst = false) {
    if (this.aim?.skill || this.casting || this.arenaDuel || (!autoClassCombos(this) && manualComboPending(this))) return false;
    const queued = this.queuedAbility || this._queuedAbilityArm;
    if (queued && !ABILITY_BY_ID[queued.id]?.alternate) return false;
    // A queued alternate can be waiting for a foe while Auto Battle rests.
    // Healing without a strike leaves the player's queued attack intact.
    const ready = this.currentAbilities().filter((ab) => ab.kind !== 'passive' && !ab.setSkill && filter(ab) && autoSkillAllowed(this, ab) && (!queued || (ab.kind === 'heal' && !ab.strike))
      && (!(ab.kind === 'attack' || ab.strike) || (!this._attackMotion && !this._waitForBasic()))
      && (ab.kind !== 'guard' || this.braceTicks <= 0)
      && (!ab.strike || (!this._strikeAb && !this.armedAbility)) && this.abilityUnlocked(ab)
      && (this.abilityCd[ab.id] || 0) <= 0 && this.canAffordAbility(ab));
    if (!ready.length) return false;
    if (biggestFirst) ready.sort((x, y) => y.cost - x.cost);
    this.activateAbility(ready[0].id);
    return true;
  }

  // Nearby first (anything already on you wins); with nothing close, hunt out to
  // 40 tiles for a monster near your level, never straying into the Wilderness
  // from safe ground.
  _autoPickTarget({ inReachOnly = false } = {}) {
    this._autoPickPending = false;
    this._autoPickedRoute = null;
    if (this.townRaid) {
      return pillageTarget(this, this.townRaid, this.selectedWorldTarget()?.ref, inReachOnly);
    }
    // Nothing a fight-time estimate reads changes while a pick weighs its
    // candidates, so each monster's is worked out once per pick (see
    // _autoFightTimes): weighing a dozen champions asked for every attacker's
    // again for each one, 200 estimates where 60 would do.
    this._ftMemo = new Map();
    try { return this._pickTargetNow(inReachOnly); } finally { this._ftMemo = null; }
  }

  _pickTargetNow(inReachOnly = false) {
    // Archers and casters clear everything already in reach before moving:
    // in-range targets outrank everything out of range (bosses included).
    const range = this.attackRange();
    const shootable = (n, d) => range > 1 && d <= range;
    // Bows, guns and spells hold their ground: a champion out of reach waits
    // until nothing is left in reach (walking off to one, through every pack on
    // the way, was most of a ranged fighter's walking). Melee is unchanged.
    const holds = this._holdsGround();
    const p = this.player;
    // Judge reach and route length from the same tile. A target already
    // in reach needs no path and should never enter the unreachable list.
    const origin = this.playerTile();
    const reach = Math.max(1, range);
    const inReach = n => chebyshev(origin.x, origin.y, n.x, n.y) <= reach;
    const cl = this.fightLevel();
    const inWild = !!this.world.zoneAt(p.x, p.y)?.wilderness;
    const dangerous = new Map();
    const normalFirst = this.autoCfg.priority === 'normal' && !this._questBoss;
    const cands = [];
    const eliteCands = normalFirst ? [] : cands;
    // Only monsters near you matter here, and pack counts only look at those (see nearbyNpcs).
    const near = this.nearbyNpcs();
    let packAt = null, bandLo;
    // "Targets": Bosses & champions first (the default), or Nearest, which is
    // simply the closest monster by the walk there (ties go to one already
    // fighting you). Either way a monster well below your level waits until
    // nothing in your level band is around.
    const first = this.autoCfg.priority !== false;
    // "Champions & bosses only": ordinary monsters are left alone unless they
    // attack you (or a quest or Slayer hunt, or a chosen monster type, asks for them).
    const questHunt = this._questHuntActive();
    const only = this.autoCfg.priority === 'only' && !this.autoCfg.target && !questHunt;
    // Champions are fair game at any level now (they used to be skipped when
    // well above you, which made auto battle look like it ignored them).
    // Bosses must pass _autoCanBeat.
    for (const n of near) {
      if (!n.alive || !n.attackable || n.ally || n === this._pickSkip) continue;   // (lining up the next foe: not the current one)
      const d = chebyshev(origin.x, origin.y, n.x, n.y);
      if (inReachOnly && d > reach) continue;
      if (d > Math.max(25, range + 2)) continue;   // a Sniper picks off monsters from further still
      if ((this._autoSkip.get(n.entityId) || 0) > this.tickCount && (n.target !== p || d > range)) continue;
      const hunting = n.target === p || !!n.wave || (!questHunt && !!n.worldEvent);
      // One auto battle has just run from is left alone until it catches up:
      // a pack that stayed by its home, still set on you, drew a Rogue back
      // into the fight it had fled, again and again until it died.
      if (hunting && d > 2 && this._autoRanFrom(n)) continue;
      // Anything already fighting you (a boss, its summoned adds, a champion)
      // is always answered, whatever its level or where it stands.
      if (hunting) {
        // In the Endless Gate a champion or boss leads every wave: its escort
        // goes first (each hits nearly as hard for a sixth of the life), then
        // the leader, unless it is in the middle of a mechanic (see bossmech.js).
        const escortFirst = n.wave && (n.def.boss || n.champion) && !n.mech;
        // ...but whatever is striking the A-Worthy Shrine comes first (a boss or
        // champion before its escort), then those nearest the shrine (waves.js).
        const siege = this.waves.besieging(n) && !n.mech;
        const tier = !first ? -0.5 : siege ? -2500 - (n.def.boss || n.champion ? 400 : 0) : escortFirst ? -150 : n.def.boss ? -3000 : n.champion ? -2000 : -200 - (shootable(n, d) ? 1000 : 0);
        cands.push({ n, score: d + tier + (n.wave ? this.waves.shrineDist(n) * 0.5 : 0), tier });
        continue;
      }
      if (n.temporary) continue;
      if (this._autoNearDanger(n.x, n.y)) continue;   // beside something it ran from
      const zone = this.world.zoneAt(n.x, n.y);
      let unsafe = dangerous.get(zone);
      if (unsafe === undefined) {
        unsafe = deadlyZone(this, zone);
        dangerous.set(zone, unsafe);
      }
      if (unsafe) continue;                          // in a region far above you (autoflow.js)
      if (n.def.boss && !this.autoCfg.bosses && !this._questBoss && !only && !normalFirst) continue;
      // Defend against an attacker above, but choose every voluntary fight
      // from the quest's targets instead of intersecting two unrelated filters.
      if (questHunt ? !this._questWants(n) : this.autoCfg.target && n.npcId !== this.autoCfg.target) continue;
      // Bosses within reach that you could beat are taken on ahead of everything else.
      // Story bosses (fixed spawns like the Lion of Light) and bosses too strong
      // for you are left for you to take on yourself.
      if (n.def.boss) {
        if (n.def.fixed) continue;   // story bosses are yours to start
        if (!inWild && zone?.wilderness) continue;
        if (!this._autoCanBeat(n)) { this._autoSaySkip(n); continue; }
        // "Bosses & champions first": a boss outranks everything, even monsters already in reach.
        { const tier = first ? -3000 : 0; eliteCands.push({ n, score: d + tier, tier }); }
        continue;
      }
      // Then mini-bosses: gold-ringed champions within reach that you can take on.
      if (n.champion) {
        if (this.autoCfg.champions === false && !only && !normalFirst) continue;   // "Champions: Skip"
        // Auto quest leads: a champion fight would stall the quest, so one
        // that isn't attacking you is left alone while a quest is being followed.
        if (this.autoQuest) continue;
        if (!inWild && zone?.wilderness) continue;
        if (!this._autoChampionOk(n)) continue;   // a slog you'd likely lose: leave it until you're stronger
        { const tier = !first ? 0 : holds && !shootable(n, d) ? -500 : -2000; eliteCands.push({ n, score: d + tier, tier }); }
        continue;
      }
      if (only) continue;   // "Champions & bosses only"
      const lvl = n.def.level || 1;
      // Only monsters up to a little above your level, near or far. (Close by
      // it used to fight anything, so a new character beside a pack's level 59
      // Dire or level 111 Elder picked that and died.)
      if (this._farAbove(n, cl)) continue;
      // Monsters well below your level rank behind any in your level band
      // (the band worked out once per pick, not once per monster).
      const weak = !this.autoCfg.target && !questHunt && lvl < (bandLo ??= this._autoBandLo(inWild));
      if (!inWild && zone?.wilderness) continue;
      // "Nearest" really is the nearest: no ranking by level band, pack or wounds.
      if (!first) { cands.push({ n, score: d, tier: 0 }); continue; }
      // Anything within 8 tiles first, then the rest. Among those, a monster in
      // a pack (every hit cleaves or splashes into its neighbours) and one
      // already hurt (a quick kill) are worth a few tiles' extra walk.
      // Pack size from a per-tile count of nearby monsters (25 lookups, not a scan of every monster).
      if (!packAt) {
        packAt = new Map();
        // Only tiles within 2 of a candidate (itself within reach above) are
        // looked up, so monsters further off can't change a count: leaving
        // them out spares most of the map entries (a hitch on each pick).
        const span = Math.max(25, range + 2) + 2;
        for (const o of near) if (o.alive && o.attackable && !o.ally && !o.temporary && Math.abs(o.x - p.x) <= span && Math.abs(o.y - p.y) <= span) { const k = o.x * 4096 + o.y; packAt.set(k, (packAt.get(k) || 0) + 1); }
      }
      let pack = -1;   // not counting itself
      neighbours: for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        pack += packAt.get((n.x + dx) * 4096 + n.y + dy) || 0;
        if (pack >= 3) break neighbours;   // any more neighbours have no effect on the score
      }
      const hurt = n.maxHp ? 1 - n.hp / n.maxHp : 0;
      const tier = (d > 8 ? 50 : 0) - (shootable(n, d) ? 1000 : d <= range ? 6 : 0) - Math.min(3, pack) * 1.5 - hurt * 3 + (weak ? 2000 : 0);
      cands.push({ n, score: d + tier, tier, weak });
    }
    // Something hitting you within reach before anything far that isn't (autoflow.js).
    favourAttackersInReach(this, cands, range);
    // With normal monsters first, try idle elites only after ordinary monsters
    // and incoming attackers. A shorter walk to an elite can't beat that order.
    const tried = [];
    const finished = (target, path, ride) => {
      for (const n of tried) this._autoSkip.set(n.entityId, this.tickCount + 40);
      if (path || ride) this._autoPickedRoute = { target, path, ride, origin, range, x: target.x, y: target.y };
      return target;
    };
    for (const candidates of normalFirst ? [cands, eliteCands] : [cands]) {
      let best = null, bestPath = null, bestScore = Infinity, bestOrder = Infinity;
      for (const c of candidates) if (c.n === this.autoNextFoe) c.score -= NEXT_STICK;
      candidates.sort((a, b) => a.score - b.score);
      // Route scores count only steps to firing range. Comparing them to
      // shot distances made a one-tile walk beat a clear shot four tiles away.
      // Look across the full group before limiting expensive route probes.
      if (holds && !this.waves.active && !this._questBoss) {
        const shot = candidates.find(c => (normalFirst || !c.weak) && inReach(c.n));
        if (shot) return shot.n;
      }
      if (inReachOnly) continue;
      const limit = Math.min(AUTO_TARGET_ROUTE_LIMIT, candidates.length);
      const wins = (score, order) => score < bestScore || (score === bestScore && order < bestOrder);
      // In-range candidates need no route. Use them to rule out walks that
      // cannot win, even if every step of the walk went toward the target.
      for (let i = 0; i < limit; i++) {
        const { n, score } = candidates[i];
        if (inReach(n)) {
          best = n; bestScore = score; bestOrder = i;
          break;
        }
      }
      let pendingScore = Infinity, pendingOrder = Infinity;
      for (let i = 0; i < limit; i++) {
        const { n, tier } = candidates[i];
        if (inReach(n)) continue;
        const rank = tier - (n === this.autoNextFoe ? NEXT_STICK : 0);
        const lower = Math.max(0, chebyshev(origin.x, origin.y, n.x, n.y) - reach) + rank;
        if (!wins(lower, i)) continue;
        const path = this._probeAutoRoute(origin, n, reach);
        if (!path) {
          if (lower < pendingScore) { pendingScore = lower; pendingOrder = i; }
          continue;
        }
        if (!path.length) { tried.push(n); continue; }
        const real = path.length + rank;
        if (wins(real, i)) { best = n; bestPath = path; bestScore = real; bestOrder = i; }
      }
      if (pendingOrder !== Infinity && wins(pendingScore, pendingOrder)) {
        this._autoPickPending = true;
        return null;
      }
      // A nearby monster on the opposite bank may be unreachable on foot.
      // Check one rail fallback per pick, never one per route probe.
      if (!best && tried.length && !this._pickSkip && this.autoBattle && this._autoTrip && this._mrtCanHop()) {
        const ride = this._autoAttackRide(tried[0]);
        if (ride) return finished(tried.shift(), null, ride);
      }
      // If a group has untested foes, check them on the next pick before falling back.
      if (best || candidates.length > limit) return finished(best, bestPath);
    }
    return finished(null);
  }

  _probeAutoRoute(origin, npc, range) {
    const cfg = this.pathCfg();
    const opts = { range, maxNodes: 8000 };
    if (this._autoRouteBudget == null) return findPath(cfg, origin, npc, opts);
    const world = this.world;
    const grid = cfg.grid, edges = cfg.edges, tide = world.tidalRoute?.open;
    const p = this.player;
    // A later frame may finish the comparison using the probes already run
    // from this tile, as long as neither the player action nor the walls changed.
    let cache = this._autoRoutes;
    if (!cache || cache.x !== origin.x || cache.y !== origin.y || cache.range !== range
      || cache.cfg !== cfg || cache.world !== world || cache.grid !== grid || cache.edges !== edges
      || cache.walls !== world._objRev || cache.tide !== tide || cache.blocker !== world.isBlocked
      || cache.action !== p.action || cache.walk !== p.path || cache.zone !== this.currentZoneName) {
      cache = this._autoRoutes = { ...origin, range, cfg, world, grid, edges, tide, walls: world._objRev,
        blocker: world.isBlocked, action: p.action, walk: p.path, zone: this.currentZoneName, routes: new Map() };
    }
    const known = cache.routes.get(npc);
    if (known && known.x === npc.x && known.y === npc.y) return known.path;
    if (this._autoRouteBudget === 0) {
      prepareProbe(this, cache, npc, opts);
      return null;
    }
    this._autoRouteBudget--;
    const path = preparedProbe(cache, npc) ?? findPath(cfg, origin, npc, opts);
    if (cache.routes.size >= 32) cache.routes.delete(cache.routes.keys().next().value);
    cache.routes.set(npc, { x: npc.x, y: npc.y, path });
    return path;
  }

  /** Compare a selected chase with a direct ride, stopping at weapon reach.
   *  Do this once for the winning target, outside the frame's movement loop.
   *  A blocked entrance can place us up to five tiles from its sign. */
  _autoAttackRide(target, walk) {
    if (this.waves.active || this.arenaDuel || this._dodging || this._classStepActive()
      || target.target === this.player || !target.alive) return null;
    const range = this.attackRange(), from = this.playerTile();
    if (chebyshev(from.x, from.y, target.x, target.y) <= range) return null;
    const limit = walk ? walk.length * Math.SQRT2 + range + 5 : Infinity;
    const stops = this.world.stations.filter(st => chebyshev(st.x, st.y, target.x, target.y) <= limit);
    if (!stops.length) return null;
    const base = this.pathCfg();
    const cfg = { ...base, grid: null, isBlocked: (x, y) => base.isBlocked(x, y)
      || !legalMrtDeparture(this.world, x, y) || (this.hazards.length && this.hazardAt(x, y)) };
    const trip = planTravel(this, [target], { range, from, cfg, stops, allowFerries: false,
      canUseStation: at => !this._autoNearDanger(at.x, at.y), maxNodes: 8000 });
    return trip?.st && !trip.boarding ? trip : null;
  }

  _takeAttackRide(trip) {
    const target = trip.goal;
    return this._travelAction(trip, () => this.attackNpc(target), () => this._attackAutoPick(target));
  }

  _attackAutoPick(target) {
    const plan = this._autoPickedRoute;
    this._autoPickedRoute = null;
    const at = this.playerTile();
    const valid = plan?.target === target && plan.x === target.x && plan.y === target.y
      && plan.origin.x === at.x && plan.origin.y === at.y && this.attackRange() === plan.range;
    const approach = valid ? plan.path : undefined;
    const chase = this.autoBattle && this._autoTrip && !this.waves.active
      && chebyshev(at.x, at.y, target.x, target.y) > this.attackRange();
    const ready = chase && this._mrtCanHop();
    if (ready) {
      const ride = (valid && plan.ride) || this._autoAttackRide(target, approach);
      if (ride) return this._takeAttackRide(ride);
    }
    const started = this.attackNpc(target, { approach });
    if (started && chase && !ready && this.player.action?.npc === target) this.player.action.mrtPending = true;
    return started;
  }

  /** Joystick / WASD: the held direction as an analogue vector (screen axes). */
  setMoveInput(x, y, touch = false) {
    this._touchSteering = touch;
    const oldX = this.moveInput.x, oldY = this.moveInput.y;
    this.moveInput.x = x || 0;
    this.moveInput.y = y || 0;
    // Let the first step, a stop or a sharp turn through the frame limiter.
    // Continuous stick travel still respects the player's graphics settings.
    const wasHeld = Math.hypot(oldX, oldY) >= STICK_DEAD;
    const held = Math.hypot(this.moveInput.x, this.moveInput.y) >= STICK_DEAD;
    if (wasHeld !== held || (held && oldX * x + oldY * y <= 0)) this.ui?.onDirectInput?.();
    // Honour even a short key press that begins and ends between frames.
    if (this.autoBattle && !this._driving && this.player.alive && !(this.playerStun > 0 || this.playerRoot > 0)
      && held) this._stopAutoBattleForMove(true);
  }

  _stopAutoBattleForMove(steering = false, keepAttack = false) {
    if (!this.autoBattle) return;
    const p = this.player;
    if (steering || p.action?.type === 'attack') p.stopNow();
    if (!keepAttack && p.action?.type === 'attack') p.clearAction();
    if (this.bossTrack) this.bossTrack.auto = false;
    if (!keepAttack && (this.queuedAbility?.targeted || this._queuedAbilityArm?.targeted)) this.cancelQueuedAbility();
    this._autoFight = this._autoBossTrip = this._autoResume = this._fleeing = null;
    this._autoBattleStoppedByMove = true;
    this._retreatingFromAutoBattle = !keepAttack;
    this.toggleAutoBattle(false);
  }

  // While a direction is held the player glides that way at full speed (a
  // light push walks slower), sliding along walls, MOBA style. Steering
  // cancels whatever the player was doing (skilling, fighting, a clicked route).
  _driveMovement() {
    const p = this.player, v = this.moveInput;
    const held = Math.hypot(v.x, v.y) >= STICK_DEAD;
    if (!held || !p.alive || this.playerStun > 0 || this.playerRoot > 0) {
      p.stick = null;
      if ((!held || !p.alive) && this._driving) {
        this._driving = false;
        // Letting go of the stick means stop. A close-range target picked up
        // while steering (Attack tapped mid-run) that is now well out of reach
        // would otherwise drag the player off after it the moment the thumb
        // lifts. Holding Attack still chases (until Attack is let go too, see
        // releaseAttack), a foe close by is still fought, and bows and spells
        // keep their target for kiting.
        if (this.attackHeld) this._stopOnAttackRelease = true;
        else this._dropFarMeleeTarget();
      }
      return;
    }
    if (!this._driving) {
      this._stopAutoBattleForMove(true);
      this._driving = true;
      // A second thumb may have selected a target between the first stick
      // movement and this frame. Keep it, without starting any interaction.
      if (this.worldSelection?.whileSteering) this.worldSelection.whileSteering = false;
      else if (!this.worldSelection?.locked) this.worldSelection = null;
      this._stopOnAttackRelease = false;
      if (this._autoLife?.fieldFind) this.toggleAutoGather(false);
      this._autoLife = null;   // steering away ends any auto gather loop
      this.autoGatherBest = null;   // ...and "the best you can" (a Life skills shortcut)
      // Drivers keep their target while steering, just like ranged fighters.
      const shooting = p.action?.type === 'attack' && (p.vehicleRide || this.attackRange() > 1);
      if (p.action && !shooting) p.clearAction();
      p.path = [];           // drop any clicked route
    }
    p.running = this.canRun();
    p.stick ??= { x: 0, y: 0 };
    p.stick.x = v.x;
    p.stick.y = v.y;
    if (this._touchSteering) p.stick.touch = true;
    else if (p.stick.touch) p.stick = { x: v.x, y: v.y };
  }

  /** Drops a close-range (range 3 or less) attack target that is well out of
   *  reach, so letting go of the controls doesn't run the player off after it. */
  _dropFarMeleeTarget() {
    const p = this.player, a = p.action, range = this.attackRange();
    if (a?.type === 'attack' && range <= 3 && a.npc
      && chebyshev(p.x, p.y, a.npc.x, a.npc.y) > range + 2) { p.clearAction(); p.path = []; }
  }

  /** The Attack button is let go. If the stick was let go while Attack was
   *  held, nothing is held any more, so the same "letting go stops" rule
   *  applies now. A plain tapped Attack still chases its target as before. */
  releaseAttack() {
    this.attackHeld = false;
    if (this._stopOnAttackRelease && !this._driving) this._dropFarMeleeTarget();
    this._stopOnAttackRelease = false;
  }

  walkTo(tile) {
    if (!this.player.alive || !this.world.inBounds(tile.x, tile.y)) return false;
    if (this._autoLife?.fieldFind) this.toggleAutoGather(false);
    this._autoLife = null;   // walking off yourself ends any auto gather loop
    this.autoGatherBest = null;   // ...and "the best you can" (a Life skills shortcut)
    const approach = this._plannedWalk(tile, 1);
    let started;
    if (approach) started = this._startWalk(approach);
    else {
      const range = this.world.isBlocked(tile.x, tile.y) ? 1 : 0;
      const trip = planTravel(this, [tile], { range }) || (!range && planTravel(this, [tile], { range: 1 }));
      started = this._followTravel(trip, (path) => this._startWalk(path), () => this.walkTo(tile));
    }
    if (started && !this._autoTrip) this._stopAutoBattleForMove();
    return started;
  }

  _startWalk(path) {
    this.player.setPath(path, path.length > 0 && this.canRun());
    this.player.clearAction();
    this._manualWalk = this._autoTrip ? null : this.player.path;
    return true;
  }

  /** Esc stops a player-started walk or connection, even on the last step. */
  cancelManualTravel() {
    const p = this.player;
    const walking = !p.action && p.path === this._manualWalk && (p.isMoving || p.path.length);
    if (!p.alive || p.stick || !(walking || p.action?.manualTravel || this.routeInfo()?.manualTravel)) return false;
    p.stop();
    p.clearAction();
    this._manualWalk = null;
    this.bossTrack = null;
    this.tripTarget = null;
    this.activeRoute = null;
    this.msg('Travel cancelled.', 'system');
    this.bus.emit('route');
    return true;
  }

  routeInfo() {
    const route = this.activeRoute, p = this.player;
    if (!route || !p.alive || p.stick) return null;
    const following = route.action ? route.action === p.action && (route.transit || p.isMoving || p.path.length)
      : !p.action && route.path === p.path && (p.isMoving || p.path.length);
    return following ? route : null;
  }

  travelDestination() {
    const route = this.routeInfo(), p = this.player;
    if (route) return route;
    if (!p.alive || p.stick || p.action?.type === 'attack') return null;
    const end = p.path.at(-1);
    return end ? { x: end.x, y: end.y, label: p.action?.obj?.def?.name || p.action?.npc?.name
      || this.world.zoneAt(end.x, end.y)?.name || 'Map pin', manualTravel: !p.action && p.path === this._manualWalk } : null;
  }

  _followingBossTrip() {
    const track = this.bossTrack;
    return !!(track?.auto && this.activeRoute?.boss === track.id
      && (this.routeInfo() || (track.arrived == null && (track.fought || this.player.action?.type === 'attack'))));
  }

  /** The world map snaps a blocked destination to a nearby dry tile. */
  walkToFar(tile, fareLimit = Infinity, confirming = false) {
    if (!this.player.alive) return false;
    const t = this._nearestFree(tile.x, tile.y);
    const trip = t && planTravel(this, [t], { fare: fareLimit >= MRT_FARE, details: confirming, confirming,
      maxNodes: Number.isFinite(fareLimit) && confirming ? MAP_ROUTE_SEARCH_LIMIT : undefined });
    if (confirming && (!trip || travelFare(trip.legs) !== fareLimit)) {
      this.msg('The route has changed. Preview it again before travelling.', 'system');
      return false;
    }
    // Walking to a boarding tile does not spend the fare. A ride taken here
    // uses the authorization, so later re-plans cannot add another paid leg.
    const remainingFare = trip?.st && !trip.boarding ? fareLimit - MRT_FARE : fareLimit;
    const owner = !this._autoTrip ? null : this.autoQuest ? 'autoQuest' : this.autoBattle ? 'autoBattle' : null;
    const ok = this._followTravel(trip, (path) => {
      if (path.length) this.msg('You set off across the island.', 'system');
      return this._startWalk(path);
    }, () => this.walkToFar(tile, remainingFare), { label: tile.label || tile.name, boss: tile.boss, owner });
    if (ok && !this._autoTrip) {
      this._autoLife = null;
      this.autoGatherBest = null;
      if (!tile.boss) this._stopAutoBattleForMove();
      if (tile.label) rememberDestination(this, tile);
    }
    if (!ok) this.msg("I can't find a path there.");
    return !!ok;
  }

  attackNpc(npc, { swingNow = true, approach, manualLock = false } = {}) {
    if (!this.player.alive || !npc?.alive || !npc.attackable) { this.msg("You can't attack that."); return false; }
    if (npc.siegeBuilding && !focusBuilding(this, npc)) return false;
    if (this._followingBossTrip()) {
      // A one-hit encounter can finish before the tracker sees an attack target.
      this.bossTrack.fought = true;
      this.bossTrack.idle = 0;
    }
    const p = this.player;
    p.attackCooldown = Math.max(0, p.attackCooldown);
    p.setAction({ type: 'attack', npc });
    this._lockSearch = null;
    if (manualLock) this._markCombatLock(npc);
    this._tickAttack(p.action, approach);   // walk only as far as weapon reach
    if (this.jobClass === 'merchant' && this.companionCommand === 'focus') Mercs.syncCompanionTargets(this);
    if (p.action?.npc !== npc) return false;
    this._retreatingFromAutoBattle = false;
    const queued = this.queuedAbility;
    const armedTarget = this._queuedAbilityArm?.target;
    if ((queued?.targeted && queued.target !== npc) || (armedTarget && armedTarget !== npc)) this.cancelQueuedAbility();
    if (swingNow) this._combatBeat(0);
    return true;
  }

  defaultNpcAction(npc, questId = null) {
    if (npc.attackable) return this.attackNpc(npc, { manualLock: true });
    if (npc.def.role === 'mark') return this.startPickpocket(npc);   // a Thieving mark has nothing to say
    const at = Life.holdNpc(this, npc);   // they stop and turn to you (npclife.js)
    if (npc.def.role === 'shop') return this.beginAction({ type: 'openshop', shop: npc.def.shop, vendorId: npc.npcId, target: at }, at, true);
    if (npc.def.role === 'bank') return this.beginAction({ type: 'openbank', target: at }, at, true);
    return this.beginAction({ type: 'talk', npc, target: at, ...(questId ? { questId } : {}) }, at, true);
  }

  setFishingTackle(id) {
    if (!Object.hasOwn(TACKLE, id)) return false;
    const rig = TACKLE[id];
    const missing = missingTackleReason(this, rig);
    if (missing) {
      this.msg(missing, 'system');
      return false;
    }
    this.fishingTackle = id;
    this.fishSchools.prune();
    this.saveSoon = true;
    const a = this.player.action;
    const stopped = a?.type === 'fish' && tackleReason(this, a.obj.def);
    if (stopped) {
      this.player.stopNow();
      this.player.clearAction();
      this.activeRoute = null;
      this.bus.emit('route');
    }
    this.msg(`Fishing tackle · ${rig.name}${stopped ? '. ' + stopped : ''}`, 'system');
    this.bus.emit('fishingtackle', id);
    this.bus.emit('autogather');
    return true;
  }

  _checkFishingTackle(obj, opts) {
    const why = tackleReason(this, obj.def);
    if (!why) return true;
    this.msg(why, 'system');
    this.ui?.openFishingTackle?.(obj, opts);
    return false;
  }

  catchAndRelease(obj) {
    if (!this.player.alive || obj?.def?.type !== 'fishing' || obj.depleted) return false;
    if (!this._checkFishingTackle(obj, { release: true })) return false;
    return this.beginAction({ type: 'fish', obj, releaseCatch: true }, obj, true);
  }

  defaultObjectAction(obj) {
    if (obj.siege?.active) return goToRaidBuilding(this, obj.siege.target);
    if (obj.siege?.hp === 0 && this.townRaid?.place.id === obj.portTown) {
      this.msg(obj.def.name + ' has already fallen.', 'system');
      return false;
    }
    if (this.world.country && obj.overseasTown) return this.ui?.openWorldMap(obj.overseasTown);
    if (this.world.country && obj.def.portFacade) return this.ui?.openWorldMap(obj);
    if (obj.communityShop && this.ui?.openCommunityShop) return this.ui.openCommunityShop(obj);
    const t = obj.def.type;
    const tgt = { x: obj.x, y: obj.y };
    switch (t) {
      case 'tree': return this.beginAction({ type: 'woodcut', obj }, tgt, true);
      case 'rock': return this.beginAction({ type: 'mine', obj }, tgt, true);
      case 'fishing': return this._checkFishingTackle(obj) && this.beginAction({ type: 'fish', obj }, tgt, true);
      case 'raincap': return this.beginAction({ type: 'raincap', obj }, tgt, true);
      case 'forage': case 'garden': case 'reclaim': return this.beginAction({ type: t, obj }, tgt, true);
      case 'fire': case 'range': return this.beginAction({ type: 'cookmenu', obj, target: tgt }, tgt, true);
      case 'furnace': return this.beginAction({ type: 'smeltmenu', obj, target: tgt }, tgt, true);
      case 'anvil': return this.beginAction({ type: 'smithmenu', obj, target: tgt }, tgt, true);
      case 'craft': return this.beginAction({ type: 'craftmenu', obj, target: tgt }, tgt, true);
      case 'hunt': return this.beginAction({ type: 'hunt', obj }, tgt, true);
      case 'dive': return this.beginAction({ type: 'dive', obj }, tgt, true);
      case 'dig': return this.beginAction({ type: 'excavate', obj }, tgt, true);
      case 'restore': return this.beginAction({ type: 'restoremenu', obj, target: tgt }, tgt, true);
      case 'tinker': return this.beginAction({ type: 'tinkermenu', obj, target: tgt }, tgt, true);
      case 'enchant': return this.beginAction({ type: 'enchantmenu', obj, target: tgt }, tgt, true);
      case 'fletch': return this.beginAction({ type: 'fletchmenu', obj, target: tgt }, tgt, true);
      case 'herblore': return this.beginAction({ type: 'herbmenu', obj, target: tgt }, tgt, true);
      case 'saw': case 'kiln': case 'build': case 'homebench': return this.beginAction({ type: 'conmenu', obj, target: tgt }, tgt, true);
      case 'hawkstall': return this.beginAction({ type: 'hawkmenu', obj, target: tgt }, tgt, true);
      case 'orchid': return this.orchids.tend(obj);
      case 'orchidboard': return this.beginAction({ type: 'orchidmenu', obj, target: tgt }, tgt, true);
      case 'kitefield': return this.beginAction({ type: 'waumenu', obj, target: tgt }, tgt, true);
      case 'waubench': return this.beginAction({ type: 'waumake', obj, target: tgt }, tgt, true);
      case 'birdcorner': return this.beginAction({ type: 'birdmenu', obj, target: tgt }, tgt, true);
      case 'birdhook': return this.songbirds.train(obj);
      case 'islandsite': return this.beginAction({ type: 'islandmenu', obj, target: tgt }, tgt, true);
      case 'islandworkshop': return this.beginAction({ type: 'islandworkshop', obj, target: tgt }, tgt, true);
      case 'farm': return this.beginAction({ type: 'farm', obj, target: tgt }, tgt, true);
      case 'hive': return this.bees.tend(obj);   // stock or harvest a hive (beekeeping.js)
      case 'pen': return this.keeping.tend(obj);   // feed or collect from an animal pen (kampongkeeping.js)
      case 'bank': return this.beginAction({ type: 'openbank', target: tgt }, tgt, true);
      case 'foodcounter': return this.beginAction({ type: 'openshop', shop: obj.def.shop, target: tgt }, tgt, true);
      case 'shrine': return this.beginAction({ type: 'pray', obj }, tgt, true);
      case 'rest': return this.beginAction({ type: 'rest', obj }, tgt, true);
      case 'agility': return this.beginAction({ type: 'agility', obj }, tgt, true);
      case 'stall':
        // Refuse before Auto Gather can remember the stall as its current target.
        if (!this._canStealFromStall(obj.def)) return false;
        return this.beginAction({ type: 'stall', obj }, tgt, true);
      case 'transport': return this.beginAction({ type: 'transport', obj, target: tgt }, tgt, true);
      case 'ferry': return this.beginAction({ type: 'ferry', obj, target: tgt }, tgt, true);
      case 'gate': return this.beginAction({ type: 'gate', obj, target: tgt }, tgt, true);
      case 'home': return this.beginAction({ type: 'homemenu', obj, target: tgt }, tgt, true);
      case 'storyobj': return this.beginAction({ type: 'storyobj', obj, target: tgt }, tgt, true);   // lore notes, story events (story.js)
      default: return this.walkTo(tgt);
    }
  }

  // ---------------- Inventory / equipment actions ----------------
  /** Eat the first food in the inventory (quick-eat hotkey). */
  eatFirstFood() {
    const idx = this.inventory.slots.findIndex((s) => s && getItem(s.id).heal);
    if (idx === -1) { this.msg('You have no food to eat.'); return; }
    this.eatItem(idx);
  }

  eatItem(index) {
    const s = this.inventory.slotAt(index);
    if (!s) return;
    const item = getItem(s.id);
    if (!item.heal) { this.msg(`You can't eat the ${item.name.toLowerCase()}.`); return; }
    if (this.waves.blocksFood()) { this.waves.foodRefused(); return; }   // the Endless Gate's Fasting modifier
    this.inventory.removeAt(index, 1);
    // Endgame dishes heal a share of your life (healPct), so they keep up as it grows.
    // (Stewardship's food perk adds a share on top, see culling.js.)
    const heal = Math.round((item.healPct ? Math.max(item.heal, Math.round(this.maxHp() * item.healPct)) : item.heal) * Culling.foodMult(this));
    this.player.hp = Math.min(this.maxHp(), this.player.hp + heal);
    this.msg(`You ${item.drink ? 'drink' : 'eat'} the ${item.name.toLowerCase()}.`);
    if (item.meal) this._eatMeal(item);
    this.bus.emit('consumed', s.id);
    this.bus.emit('sfx', 'eat');
    this.bus.emit('hp');
  }

  /** A dish with a `meal` boost: its damage boost, or its healing over time
   *  (regenPct of your life spread over its ticks, counted like the Regeneration
   *  perk), for a short while. A new meal replaces the last one. Not saved. */
  _eatMeal(item) {
    const m = item.meal, fx = { ...(m.fx || {}) };
    // (Spread over one tick fewer than it lasts: it wears off just before its last tick.)
    if (m.regenPct) fx.regen = this.maxHp() * m.regenPct / Math.max(1, Math.round(m.ms / TICK_MS) - 1);
    this.meal = { id: item.id, ms: m.ms, fx };
    if (fx.dmg) this.msg(`You feel fired up: +${Math.round(fx.dmg * 100)}% damage for ${Math.round(m.ms / 1000)} seconds.`, 'system');
  }

  /** Can this piece be worn right now (levels, class weapon and class armour)? Silent. */
  /** Give a returning player a quiver of their weapon's tier if they can use
   *  one, their off-hand is empty and they have never received this grant. */
  _giveBowQuiver() {
    const w = this.equipment.get('weapon');
    // Fishers wear tackle, and the free-hand classes no quiver at all.
    if (this.jobClass === 'fisher' || shieldBarred(this.jobClass, 'bronze_quiver')
      || !takesQuiver(w) || this.equipment.get('shield') || this.bowQuiverGiven) return;
    this.bowQuiverGiven = true;
    const owns = (id) => this.inventory.has(id) || this.bank?.count?.(id) > 0;
    if (Object.keys(ITEMS).some((id) => /_quiver$/.test(id) && owns(id))) return;
    const tier = getItem(w).equip.grip?.tier || 'bronze';
    if (tier === 'aworthy' || getItem(w).highTier) return;   // Workshop quivers are crafted separately.
    const matching = `${tier}_quiver`;
    const q = ITEMS[matching] && this._canEquipNow(matching) ? matching : 'bronze_quiver';
    this.equipment.set('shield', q);
    this.msg(`You sling on ${aOrAn(getItem(q).name.toLowerCase())} to go with your ${getItem(w).name.toLowerCase()}.`, 'level');
  }

  /** Issue tackle once and put a Fisher's retired off-hand gear in the pack. */
  _giveFisherTackle() {
    if (this.jobClass !== 'fisher') return;
    const old = this.equipment.get('shield');
    if (old && !isTackleBox(old)) {
      const quality = this.equipment.qualityIn('shield');
      this.equipment.clearSlot('shield');
      this.inventory.add(old, 1, quality);
      this.msg(`Your ${getItem(old).name.toLowerCase()} was put in your pack. Fishers wear tackle boxes in that slot.`, 'system');
    }
    if (this.fisherTackleGiven) return;
    this.fisherTackleGiven = true;
    this.saveSoon = true;
    const owns = (id) => this.equipment.get('shield') === id || this.inventory.has(id) || this.bank?.count?.(id) > 0;
    if (!Object.values(ITEMS).some((it) => it.equip?.tackleBox && owns(it.id))) {
      const matching = old?.replace(/_quiver$/, '_tackle_box');
      const id = matching && ITEMS[matching]?.equip?.tackleBox && !ITEMS[matching].highTier && !ITEMS[matching].aworthy
        && this._canEquipNow(matching) ? matching : 'bronze_tackle_box';
      if (offhandBlocked(this.equipment.get('weapon'), id)) this.inventory.add(id, 1);
      else this.equipment.set('shield', id);
    }
    // Keep named outfits usable when their old accessory no longer fits.
    for (const set of this.loadouts || []) {
      const saved = set.gear.shield;
      if (!saved || isTackleBox(saved.id)) continue;
      const box = this.equipment.get('shield');
      set.gear.shield = box && !offhandBlocked(set.gear.weapon?.id, box)
        ? { id: box, q: this.equipment.qualityIn('shield') } : null;
    }
  }

  /** Move a displaced off-hand piece to the pack. */
  _stowShield(reason = 'Your weapon needs both hands.') {
    const shQ = this.equipment.qualityIn('shield');
    const sh = this.equipment.clearSlot('shield');
    if (!sh) return;
    this.inventory.add(sh, 1, shQ);
    this.msg(`${reason} You put your ${getItem(sh).name.toLowerCase()} in your pack.`, 'system');
  }

  /** A Ninja holds no shield (a shuriken goes in each hand), nor does any other
   *  class in NO_SHIELD_CLASSES: one still worn, from a save made before that,
   *  goes to the bank (the pack if it can't). The off-hand is left empty; Equip
   *  best fills it with a spare shuriken (or a free-hand class's grip stands in). */
  _bankNinjaShield() {
    const sh = this.equipment.get('shield');
    if (!sh || !shieldBarred(this.jobClass, sh)) return;
    const shQ = this.equipment.qualityIn('shield');
    this.equipment.clearSlot('shield');
    const name = getItem(sh).name.toLowerCase();
    if (this.bank?.deposit) { this.bank.deposit(sh, 1, shQ); this.msg(`${noShieldMsg(this.jobClass)} Your ${name} was put in your bank.`, 'system'); }
    else { this.inventory.add(sh, 1, shQ); this.msg(`${noShieldMsg(this.jobClass)} Your ${name} was put in your pack.`, 'system'); }
  }

  _canEquipNow(id) {
    const it = getItem(id), eq = it.equip;
    if (!eq || it.tool) return false;
    if (!meetsReq(id, this.skills).ok) return false;
    const cls = this.jobClass && CLASS_BY_ID[this.jobClass];
    if (cls && eq.weaponType && !canWield(cls.id, eq.weaponType)) return false;
    if (cls && sigBarred(cls.id, id)) return false;   // another class's signature weapon
    return canWear(cls?.id, id);
  }

  /** Put on gear with the strongest fully upgraded stats for the given purpose.
   *  Returns how many pieces were equipped. With no purpose (the key, the quick
   *  bar, What next) it plans for 'general', as the Gear tab's button does: the
   *  full plan weighs both hands together across all eligible weapons. */
  equipBest(purpose = 'general') {
    const before = wornSnapshot(this.equipment);
    applyBestGear(this, purpose);
    const changes = wornChanges(before, wornSnapshot(this.equipment));
    this.bus.emit('equipBest', changes);
    const changed = changes.filter((piece) => piece.to).length;
    if (changed) this.bus.emit('sfx', 'interact:equip');
    const purposeText = { packs: ' for packs', bosses: ' for bosses and champions' }[purpose] ?? '';
    this.msg(changed ? `Best in slot: you put on ${changed} better piece${changed > 1 ? 's' : ''} of gear${purposeText}.` : `You are already wearing your best gear${purposeText}.`, changed ? 'level' : 'system');
    return changed;
  }

  _classWeaponType() { return this.jobClass ? CLASS_BY_ID[this.jobClass]?.weapon : null; }

  /** A quest reward that fits your class: a weapon becomes your class's weapon
   *  of about the same level and armour uses your class’s family. */
  _classReward(id, xpSkill, xp) {
    const cls = this.jobClass && CLASS_BY_ID[this.jobClass];
    let give = id;
    if (cls) {
      const eq = getItem(id).equip;
      if (eq?.weaponType && !canWield(cls.id, eq.weaponType)) give = equivalentWeapon(id, cls.weapon);
      else if (eq?.family && !canWear(cls.id, id)) give = equivalentArmour(id, ARMOUR_FAMILY[cls.id]);
    }
    this.inventory.add(give, 1);
    if (give !== id) this.msg(`Your reward is made for ${aOrAn(cls.name)}: ${getItem(give).name}.`, 'level');
    if (xpSkill && xp) awardQuestPayout(this, { xp: { [cls ? 'combat' : xpSkill]: xp } });
    return give;
  }

  /** Wield a dagger in the off-hand (where a shield would go) for dual wielding. */
  equipOffhand(index) { return this.equipItem(index, { offhand: true }); }

  /** Does `id` go in the off-hand when no hand is asked for? A weapon that pairs with
   *  the one in hand fills an off-hand not yet holding its pair; a different type of the
   *  same kind always goes on the other hand (a Monk's monk gloves beside its knuckles),
   *  while one of the type in hand replaces the main hand's. A Monk's knuckles take the
   *  main hand back from its gloves (takesMainHand), so the pair never sticks the wrong way round. */
  goesOffhand(id) {
    const main = this.equipment.get('weapon');
    if (takesMainHand(this.jobClass, id, main)) return false;
    return canDualPair(id, main, this.jobClass)
      && (!this.equipment.isDualWielding() || weaponTypeOf(id) !== weaponTypeOf(main));
  }

  equipItem(index, opts = {}) {
    const s = this.inventory.slotAt(index);
    if (!s) return;
    const item = getItem(s.id);
    const eq = item.equip;
    if (!eq && (Rounds.isArrow(s.id) || Rounds.isRound(s.id))) return this.loadRounds(index);   // arrows and rounds go in the ammo slot
    if (!eq) { this.msg(`You can't wield the ${item.name.toLowerCase()}.`); return; }
    const { missing } = meetsReq(s.id, this.skills);
    if (missing.length) {
      const needs = missing.map(({ skill, lvl }) => `${SKILL_BY_ID[skill]?.name || capitalize(skill)} level ${lvl}`);
      this.msg(`You need ${needs.join(' and ')} to wear this.`);
      return;
    }
    // Job classes: only your class's weapon type can be wielded (tools are fine).
    const cls = this.jobClass && CLASS_BY_ID[this.jobClass];
    if (cls && eq.weaponType && !canWield(cls.id, eq.weaponType)) {
      this.msg(`Only ${aOrAn(CLASS_FOR_TYPE(eq.weaponType))} can wield ${WEAPON_TYPE_NAMES[eq.weaponType]}. You are ${aOrAn(cls.name)}: you fight with ${classWeaponNames(cls.id)}.`);
      return;
    }
    // A signature weapon is made for one class, even when its type is yours too.
    if (cls && sigBarred(cls.id, s.id)) { this.msg(`Only ${aOrAn(CLASS_BY_ID[item.signature.classId].name)} can wield ${item.name}.`); return; }
    if (eq.classId && cls?.id !== eq.classId && (cls || eq.tackleBox)) {
      this.msg(`${item.name} is reserved for the ${CLASS_BY_ID[eq.classId].name} class.`, 'system');
      return;
    }
    // Ninjas hold a shuriken in each hand, never a shield.
    if (cls && shieldBarred(cls.id, s.id)) { this.msg(noShieldMsg(cls.id)); return; }
    // ...and only your class's kind of helm, body and legs armour.
    if (cls && !canWear(cls.id, s.id)) {
      const mine = ARMOUR_FAMILIES[ARMOUR_FAMILY[cls.id]];
      this.msg(`That's ${ARMOUR_FAMILIES[eq.family].name.toLowerCase()} armour. ${AOrAn(cls.name)} wears ${mine.name.toLowerCase()}: ${mine.desc}`);
      return;
    }
    // A dagger goes in the off-hand when asked, or by default when you already
    // hold a dagger and your off-hand isn't one yet (see goesOffhand).
    const main = this.equipment.get('weapon');
    const offhand = canDualPair(s.id, main, this.jobClass) && (opts.offhand ?? this.goesOffhand(s.id));
    if (opts.offhand && !offhand) { this.msg('This weapon does not pair with your main hand.'); return; }
    const slot = offhand ? 'shield' : eq.slot;
    if (slot === 'shield' && offhandBlocked(main, s.id, this.jobClass)) {
      this.msg(isTackleBox(s.id) ? 'A tackle box goes with a combat rod.'
        : takesQuiver(main) ? `Your ${getItem(main).name.toLowerCase()} needs both hands: only a quiver can go with it.`
        : `Your ${getItem(main).name.toLowerCase()} needs both hands, so you can't hold a shield with it.`);
      return;
    }
    // An off-hand weapon is weighed against the one already in the off-hand (each
    // hand hits with its own weapon's stats), not against a shield.
    const q = s.q || null;   // this copy's quality goes on with it
    const base = baseGearGame(this), mode = this.combatMode();
    const cmp = !offhand || this.equipment.isDualWielding()
      ? compareGear(s.id, base.equipment, slot, null, mode) : null;
    // A better piece can take over the old one's upgrades (carry.js),
    // worked out before the swap while the old piece is still the one worn.
    const carry = planCarry(this.equipment, s.id, slot, q, { upgrade: opts.carryUpgrade, sourceCopy: opts.sourceCopy });
    this.inventory.removeAt(index, 1);
    const prev = this.equipment.get(slot), prevQ = this.equipment.qualityIn(slot);
    this.equipment.set(slot, s.id, q);
    if (prev) this.inventory.add(prev, 1, prevQ);
    if (carry) applyCarry(this.equipment, carry);
    if (!opts.quiet) this.bus.emit('sfx', 'interact:equip');
    // Show the base changes or explain a transfer of upgrades.
    const verdict = () => {
      if (cmp && prev && !carry && cmp.verdict !== 'same' && cmp.verdict !== 'worn' && cmp.deltas.length) {
        const head = { upgrade: 'Upgrade!', downgrade: 'Downgrade:', style: 'New style:' }[cmp.verdict];
        this.msg(`${head} Base stats: ${deltaText(cmp.deltas)} vs your ${offhand ? 'off-hand ' : ''}${getItem(prev).name.toLowerCase()}.`, cmp.verdict === 'upgrade' ? 'level' : 'system');
      }
      for (const m of carryMessages(carry)) this.msg(m, 'level');   // what came across from the old piece
    };
    if (offhand) {
      this.msg(`You wield the ${item.name.toLowerCase()} in your off-hand. Dual wielding: each hand strikes with its own weapon's stats.`, 'level');
      verdict();
      return;
    }
    // Swapping the main hand off daggers sends an off-hand dagger back to the pack.
    const wornOff = this.equipment.get('shield');
    if (slot === 'weapon' && canDualWield(wornOff, this.jobClass) && !canDualPair(s.id, wornOff, this.jobClass)) {
      const offQ = this.equipment.qualityIn('shield');
      const off = this.equipment.clearSlot('shield');
      this.inventory.add(off, 1, offQ);
      this.msg(`You put away your off-hand ${getItem(off).name.toLowerCase()}.`, 'system');
    }
    // A two-handed weapon needs both hands: the shield goes back in the pack.
    if (slot === 'weapon' && this.equipment.get('shield') && offhandBlocked(s.id, this.equipment.get('shield'))) this._stowShield();
    if (slot === 'weapon') Rounds.fitAmmo(this);   // a bow keeps arrows, a gun rounds: the other kind goes to the pack
    this.msg(`You ${eq.slot === 'weapon' ? 'wield' : 'wear'} the ${item.name.toLowerCase()}.`);
    verdict();
  }

  setAutoUpgrade(kind, on) {
    if (!Object.hasOwn(this.autoUpgrade, kind) || typeof on !== 'boolean' || this.autoUpgrade[kind] === on) return false;
    this.autoUpgrade[kind] = on;
    delete this._autoUpgradeResult?.[kind];
    this._autoUpgradeAt = this.tickCount;
    this.saveSoon = true;
    this.bus.emit('auto-upgrades', false);
    return true;
  }

  _autoUpgradeTick() {
    const { refine, enchant } = this.autoUpgrade;
    if ((!refine && !enchant) || !this.player.alive || this.pendingStyleChoice || this.tickCount < this._autoUpgradeAt) return;
    // Keep manual offers and confirmed costs stable while the player decides.
    if (autoUpgradesPaused(this)) return;
    this._autoUpgradeAt = this.tickCount + 5;
    const changed = runAutoUpgrades(this, this.autoUpgrade, {
      report: (results) => { this._autoUpgradeResult = results; },
    });
    this.bus.emit('auto-upgrades', changed);
  }

  // ---------------- Enchanting ----------------
  // An item type holds up to three enchant lines. An attempt offers three
  // random lines; the stones and coins are paid only when you pick one. The
  // offer is kept until you pick, so closing the window can't be used as a
  // free reroll: a reroll costs an upgrade ward.
  // `copy` 'off' works on the off-hand copy of a twin pair (the same weapon in
  // both hands, see Equipment.offRefines), which has its own lines, costs and offer.

  /** What the next enchant of this item costs ({ stones, coins }). */
  enchantCostFor(id, copy = 'main') { return enchantCost(id, this.equipment.enchantLines(id, copy).length); }

  canAffordEnchant(id, copy = 'main') {
    const c = this.enchantCostFor(id, copy);
    return this.inventory.count(UP_STONE) >= c.stones && this.inventory.count('coins') >= c.coins;
  }

  /** The off-hand copy can only be worked on while the pair is worn. */
  _offCopyOk(id, copy) {
    if (copy !== 'off' || this.equipment.twinWorn(id)) return true;
    this.msg(`Wield ${aOrAn(getItem(id).name.toLowerCase())} in each hand to upgrade the off-hand one.`);
    return false;
  }

  /** The three lines on offer for this item (rolled the first time you look). */
  enchantOffers(id, copy = 'main') {
    if (!getItem(id).equip?.bonuses) return [];
    this._enchantOffers ||= {};
    const key = copy === 'off' ? `${id}#off` : id;
    if (!this._enchantOffers[key]) this._enchantOffers[key] = rollEnchantOffers(id);
    return this._enchantOffers[key];
  }

  /** Use up an upgrade ward to swap the offer for three new lines. */
  rerollEnchant(id, copy = 'main') {
    if (this.inventory.count(UP_WARD) < 1) { this.msg('You need an upgrade ward to reroll the offer.'); return null; }
    this.inventory.remove(UP_WARD, 1);
    this._enchantOffers ||= {};
    const key = copy === 'off' ? `${id}#off` : id;
    this._enchantOffers[key] = rollEnchantOffers(id);
    this.msg('Your upgrade ward crumbles, and three new enchantments shimmer into view.', 'system');
    return this._enchantOffers[key];
  }

  /** Take offer `pick` (0-2). When all three lines are full, `replace` (0-2)
   *  says which line it takes the place of. Returns the new line, or null. */
  pickEnchant(id, pick, replace = null, copy = 'main') {
    if (!this._offCopyOk(id, copy)) return null;
    const offers = this.enchantOffers(id, copy);
    const line = offers[pick];
    if (!line) return null;
    const lines = this.equipment.enchantLines(id, copy);
    const full = lines.length >= MAX_ENCHANTS;
    if (full && !(Number.isInteger(replace) && replace >= 0 && replace < lines.length)) { this.msg('Choose which enchantment to replace.'); return null; }
    const c = this.enchantCostFor(id, copy);
    if (this.inventory.count(UP_STONE) < c.stones) { this.msg(`You need ${c.stones} upgrade stones to enchant this. Monsters drop them, bosses most of all.`); return null; }
    if (this.inventory.count('coins') < c.coins) { this.msg(`You need ${c.coins} coins to enchant this.`); return null; }
    this.inventory.remove(UP_STONE, c.stones);
    this.inventory.remove('coins', c.coins);
    const next = lines.slice();
    const old = full ? next[replace] : null;
    if (full) next[replace] = { ...line }; else next.push({ ...line });
    this.equipment.enchantMap(copy)[id] = next;
    delete this._enchantOffers[copy === 'off' ? `${id}#off` : id];
    this.equipment._changed();
    this.spawnSparkle(this.player, '#A66CFF', 16);
    this.bus.emit('sfx', 'level');
    const name = (copy === 'off' ? 'off-hand ' : '') + getItem(id).name;
    this.msg(old ? `Your ${name.toLowerCase()} trades ${enchantLabel(old)} for ${enchantLabel(line)}.`
      : `Your ${name.toLowerCase()} is enchanted: ${enchantLabel(line)}.`, 'level');
    return line;
  }

  // ---------------- Feeding gear with materials ----------------
  // Life-skill materials add mastery XP to an item type, worn or in your
  // pack: bars for metal gear, logs for bows and staves, hides for leather and
  // hide, gems for jewellery, herbs for cloth (see materials.js). Materials
  // stop at Master; the ranks above are earned in battle.

  /** The materials in your pack that can feed this item type, best first:
   *  [{ id, count, points (mastery XP each) }]. */
  feedOptions(id) {
    const out = [];
    for (const s of this.inventory.slots) {
      if (!s || out.some((o) => o.id === s.id)) continue;
      const points = feedXp(id, s.id);
      if (points) out.push({ id: s.id, count: this.inventory.count(s.id), points });
    }
    return out.sort((a, b) => b.points - a.points);
  }

  /** Feed up to `qty` of material `matId` to item type `id` (worn or in your
   *  pack). Only what it takes to reach Master is used up. Returns the
   *  mastery XP added (0 when nothing could be fed). */
  feedMastery(id, matId, qty = 1) {
    if (!getItem(id).equip?.bonuses) return 0;
    if (!EQUIP_SLOTS.some((s) => this.equipment.get(s) === id) && !this.inventory.count(id)) { this.msg('Wear or carry the gear you want to feed.'); return 0; }
    const per = feedXp(id, matId);
    const name = getItem(id).name;
    if (!per) { this.msg(`${getItem(matId).name} can't feed your ${name.toLowerCase()}: it takes ${feedKind(id) || 'nothing'} materials.`); return 0; }
    const have = this.inventory.count(matId);
    if (!have) { this.msg(`You have no ${getItem(matId).name.toLowerCase()}.`); return 0; }
    const pts = this.equipment.masteryXp(id);
    if (pts >= FEED_CAP) { this.msg(`Materials can take gear only to ${MASTERY_RANKS[FEED_CAP_RANK].name} mastery. Fight with your ${name.toLowerCase()} to go further.`); return 0; }
    const n = Math.min(Math.max(1, Math.floor(qty)), have, Math.ceil((FEED_CAP - pts) / per));
    this.inventory.remove(matId, n);
    this._addMastery(id, n * per);
    this.equipment._changed();
    this.spawnSparkle(this.player, '#ffd24a', 8);
    this.msg(`You work ${n} x ${getItem(matId).name} into your ${name.toLowerCase()}: +${n * per} mastery XP.`, 'system');
    return n * per;
  }

  // ---------------- The A-Worthy Monument ----------------
  // Donate any life-skill material for shrine points (a tenth of its value),
  // then spend them on ranks in five permanent offensive blessings (shrine.js).

  /** Every material in your pack the shrine accepts: [{ id, count, points (each) }], best first. */
  shrineDonatables() {
    const out = [];
    for (const s of this.inventory.slots) {
      if (!s || !materialKind(s.id) || out.some((o) => o.id === s.id)) continue;
      out.push({ id: s.id, count: this.inventory.count(s.id), points: materialPoints(s.id) });
    }
    return out.sort((a, b) => b.points - a.points);
  }

  /** Donate up to `qty` of a material. Returns the shrine points gained. */
  donateToShrine(matId, qty = 1) {
    const per = materialPoints(matId);
    if (!per) { this.msg('Select a material to offer at the monument.'); return 0; }
    const n = Math.min(Math.max(1, Math.floor(qty)), this.inventory.count(matId));
    if (n <= 0) return 0;
    this.inventory.remove(matId, n);
    this.shrine.points += n * per;
    this.msg(`You offer ${n} x ${getItem(matId).name} at the monument: +${n * per} shrine points.`, 'system');
    this.bus.emit('sfx', 'interact:offer');
    this.bus.emit('shrine');
    this.saveSoon = true;
    return n * per;
  }

  /** Spend shrine points on the next rank of a blessing. True if it ranked up. */
  shrineRankUp(track) {
    const t = SHRINE_TRACKS[track];
    if (!t) return false;
    const cost = this.shrine.nextCost(track);
    if (!this.shrine.rankUp(track)) { this.msg(`${t.name} rank ${this.shrine.rank(track) + 1} needs ${cost} shrine points.`); return false; }
    const r = this.shrine.rank(track);
    this.equipment._changed();   // the Equipment panel's totals now include it
    this.spawnSparkle(this.player, '#ffe08a', 16);
    this.bus.emit('sfx', 'level');
    this.msg(`The monument glows. ${t.name} rank ${r}: ${trackText(track, r)}.`, 'level');
    if (r % 10 === 0) this.banner(`<span class="big">${t.name} ${r}!</span>${trackText(track, r)}`);
    this.bus.emit('shrine');
    return true;
  }

  /** Spend as many shrine points as it takes on one blessing: every rank the
   *  points afford, in one go, with one message. Returns the ranks bought. */
  shrineRankUpMax(track) {
    const t = SHRINE_TRACKS[track];
    if (!t) return 0;
    const sh = this.shrine, { ranks, cost } = maxAffordable(sh, track);
    if (!ranks) { this.msg(`${t.name} rank ${sh.rank(track) + 1} needs ${sh.nextCost(track)} shrine points.`); return 0; }
    const r0 = sh.rank(track), r1 = r0 + ranks;
    sh.points -= cost;
    sh.ranks[track] = r1;
    sh.rev++;
    this.equipment._changed();
    this.spawnSparkle(this.player, '#ffe08a', 16);
    this.bus.emit('sfx', 'level');
    this.msg(`The monument glows. ${t.name} +${ranks} rank${ranks > 1 ? 's' : ''} (${r0} → ${r1}): ${trackText(track, r1)}.`, 'level');
    // A banner when the ranks passed a tenth rank, as single rank-ups give.
    if (Math.floor(r1 / 10) > Math.floor(r0 / 10)) this.banner(`<span class="big">${t.name} ${r1}!</span>${trackText(track, r1)}`);
    this.bus.emit('shrine');
    this.saveSoon = true;
    return ranks;
  }

  // ---------------- Refining ----------------
  /** Refine an item type one level (★1..★15), on top of its mastery. The
   *  attempt costs refine scrolls only, and ends in success, failure, a
   *  downgrade or (from ★13) the item breaking, destroyed for good. An
   *  upgrade ward in your pack takes a downgrade or a break instead. Returns
   *  the outcome ('success' | 'fail' | 'downgrade' | 'broken' | 'warded'), or
   *  null when the attempt couldn't be made. `r` fixes the roll (for tests).
   *  `copy` 'off' refines the off-hand copy of a twin pair on its own: it
   *  pays its own scrolls and takes its own risks (see Equipment.offRefines). */
  refineItem(id, r = Math.random(), copy = 'main') {
    if (!getItem(id).equip?.bonuses) return null;
    if (!this._offCopyOk(id, copy)) return null;
    const refines = this.equipment.refineMap(copy);
    const lv = this.equipment.refineLevel(id, copy);
    const name = (l) => `${copy === 'off' ? 'off-hand ' : ''}${getItem(id).name}${l ? ' ' + refineTag(l) : ''}`;
    if (lv >= MAX_REFINE) { this.msg(`${name(lv)} is already fully refined.`); return null; }
    const next = lv + 1;
    const cost = refineCost(id, next);
    if (this.inventory.count(REFINE_SCROLL) < cost.scrolls) {
      this.msg(`You need ${cost.scrolls} refine scroll${cost.scrolls > 1 ? 's' : ''} to refine to ${refineTag(next)}. Monsters drop them now and then, bosses always.`);
      return null;
    }
    this.inventory.remove(REFINE_SCROLL, cost.scrolls);
    const out = rollRefine(next, r);
    // A ward takes a downgrade or a break instead (and is used up).
    if ((out === 'downgrade' || out === 'broken') && this.inventory.count(UP_WARD) > 0) {
      this.inventory.remove(UP_WARD, 1);
      this.msg(`The refine went badly, but your upgrade ward crumbled instead: your ${name(lv)} is unharmed.`, 'system');
      this.bus.emit('sfx', 'interact:refine_fail');
      return 'warded';
    }
    if (out === 'success') {
      refines[id] = next;
      this.equipment._changed();
      this.spawnSparkle(this.player, '#9fd8ff', 16);
      this.bus.emit('sfx', 'interact:refine');
      this.msg(`Refine success! Your ${name(next)} shines brighter.`, 'level');
      if (next === MAX_REFINE) this.banner(`<span class="big">${refineTag(MAX_REFINE)}!</span>${getItem(id).name} is fully refined`);
    } else if (out === 'fail') {
      this.bus.emit('sfx', 'interact:refine_fail');
      this.msg(`The refine failed. Your ${name(lv)} is unharmed, but the scrolls are used up.`, 'system');
    } else if (out === 'downgrade') {
      if (lv - 1 > 0) refines[id] = lv - 1; else delete refines[id];
      this.equipment._changed();
      this.bus.emit('sfx', 'interact:refine_fail');
      this.msg(`The refine failed and your gear lost a level: it is now ${name(lv - 1)}. (An upgrade ward would have saved it.)`, 'combat');
    } else {
      // Broken: one copy is destroyed (the worn one first) and the type's refine resets.
      const eqp = this.equipment;
      if (eqp.twinWorn(id)) {
        // One of a twin pair: the off-hand copy goes and its own refine resets.
        // When the main copy breaks, the off-hand copy survives and moves to the
        // main hand with its own upgrades: its refine and lines become the main
        // record, and the broken copy's lines wait in the second copy's record
        // (a break never takes enchant lines). Moved, so nothing is doubled.
        const offQ = eqp.qualityIn('shield');
        eqp.clearSlot('shield');
        if (copy === 'main') {
          eqp.set('weapon', id, offQ);   // the surviving copy keeps its own quality
          const lines = eqp.enchants[id];
          if (eqp.offRefines[id]) eqp.refines[id] = eqp.offRefines[id]; else delete eqp.refines[id];
          if (eqp.offEnchants[id]) eqp.enchants[id] = eqp.offEnchants[id]; else delete eqp.enchants[id];
          if (lines) eqp.offEnchants[id] = lines; else delete eqp.offEnchants[id];
        }
        delete eqp.offRefines[id];
      } else {
        const slot = EQUIP_SLOTS.find((s) => eqp.get(s) === id);
        if (slot) eqp.clearSlot(slot); else this.inventory.remove(id, 1);
        delete eqp.refines[id];
      }
      this.equipment._changed();
      this.bus.emit('sfx', 'interact:refine_fail');
      this.addShake(4, 300);
      this.msg(`The refine shattered your ${name(lv)}! It is destroyed. (An upgrade ward would have saved it.)`, 'combat');
      this.banner(`<span class="big">Broken!</span>${getItem(id).name} shattered`);
    }
    return out;
  }

  /** Load the rounds or arrows in pack slot `index` into the ammo slot (rounds.js). */
  loadRounds(index) {
    const loaded = Rounds.loadRounds(this, index);
    if (loaded) this.bus.emit('sfx', 'interact:equip');
    return loaded;
  }
  /** Take the loaded rounds or arrows back into the pack. */
  unloadRounds() {
    const unloaded = Rounds.unloadRounds(this);
    if (unloaded) this.bus.emit('sfx', 'interact:unequip');
    return unloaded;
  }

  unequip(slot) {
    if (slot === 'ammo') return this.unloadRounds();
    const id = this.equipment.get(slot);
    if (!id) return;
    if (this.inventory.canAdd(id, 1) <= 0) { this.msg("You don't have enough inventory space."); return; }
    const q = this.equipment.qualityIn(slot);
    this.equipment.clearSlot(slot);
    this.inventory.add(id, 1, q);
    this.msg(`You remove the ${getItem(id).name.toLowerCase()}.`);
    this.bus.emit('sfx', 'interact:unequip');
  }

  /** Permanently discard a stack after the bag menu confirms it. */
  discardItem(index, ask) {
    const s = this.inventory.slotAt(index);
    if (!s || !ask?.(s.qty)) return;
    const { id, qty, q } = s;
    this.inventory.removeAt(index, qty);
    this.msg(`You discard ${qty.toLocaleString('en-GB')} × ${qualityName(id, q)}.`);
  }

  lightLogs(index) {
    const s = this.inventory.slotAt(index);
    if (!s) return;
    if (!getItem(s.id).tags?.includes('log')) { this.msg("You can't light that."); return; }
    this.startFiremaking(s.id);   // all of them (the bag asks how many first: ui.js askFireLogs)
  }

  /** The logs you can burn, best (highest Firemaking level) first. */
  burnableLogs() {
    const lvl = this.skills.level('firemaking');
    const ids = [...new Set(this.inventory.slots.filter((sl) => sl && getItem(sl.id).tags?.includes('log')).map((sl) => sl.id))];
    return ids.filter((id) => (getItem(id).firemaking || 1) <= lvl)
      .sort((a, b) => (getItem(b).firemaking || 1) - (getItem(a).firemaking || 1));
  }

  /** Light fires (the Skills menu's "Light a fire", or a log tapped in the bag).
   *  With no `logId` it burns your best logs first and moves on to the next kind
   *  when one runs out. It lights where you stand, or on the nearest free tile
   *  beside you when something is already there (a fire, a tree, a stall).
   *  (It used to aim at player.x/y even mid-step, so a tap while walking waited
   *  for a tile it had already left and nothing ever caught.) */
  startFiremaking(logId = null, count = Infinity) {
    if (!this.hasTool('tinderbox')) { this.msg('You need a tinderbox to light a fire. The Kampong Guide hands one out, and the General Store sells them.'); return false; }
    const all = !logId;
    const id = logId || this.burnableLogs()[0];
    if (!id) {
      const any = this.inventory.slots.some((sl) => sl && getItem(sl.id).tags?.includes('log'));
      this.msg(any ? 'Your Firemaking level is too low to burn any of the logs you carry.' : 'You have no logs to burn. Chop some trees first.');
      return false;
    }
    const lvl = getItem(id).firemaking || 1;
    if (this.skills.level('firemaking') < lvl) { this.msg(`You need a Firemaking level of ${lvl} to burn these logs.`); return false; }
    const tile = this._fireTile();
    if (!tile) { this.msg("There's no room to light a fire here. Step into the open."); return false; }
    return this.beginAction({ type: 'firemake', logId: id, all, tile, count }, tile, false);
  }

  /** Where a fire can go: a fire you stand on or beside (the logs pile onto it:
   *  a bigger bonfire, bonfire.js), else your own tile, else the nearest free
   *  tile within 2. */
  _fireTile() {
    const here = this.playerTile();
    const free = (x, y) => !this.world.isBlocked(x, y) && !this.world.objectAt(x, y);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const o = this.world.objectAt(here.x + dx, here.y + dy);
      if (o?.def.type === 'fire') return { x: o.x, y: o.y };
    }
    if (free(here.x, here.y)) return here;
    for (let r = 1; r <= 2; r++) {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) === r && free(here.x + dx, here.y + dy)) return { x: here.x + dx, y: here.y + dy };
      }
    }
    return null;
  }

  // ---------------- Processing started from UI menus ----------------
  // `limit`: how many to make, by default the amount picked in a station window
  // this session (`makeQty`, ui/makeqty.js; unset or Infinity is all the pack
  // allows). Not saved: a fresh session makes all, as before. "Do all" ignores it.
  startCooking(obj, rawId, limit = this.makeQty) { this.beginAction({ type: 'cook', obj, rawId, limit }, { x: obj.x, y: obj.y }, true); }
  startDish(obj, recipe, limit = this.makeQty) { this.beginAction({ type: 'cookdish', obj, recipe, limit }, { x: obj.x, y: obj.y }, true); }
  startSmelt(recipe, obj, limit = this.makeQty) { this.beginAction({ type: 'smelt', recipe, obj, limit }, { x: obj.x, y: obj.y }, true); }
  startSmith(recipe, obj, limit = this.makeQty) { this.beginAction({ type: 'smith', recipe, obj, limit }, { x: obj.x, y: obj.y }, true); }
  startCraft(recipe, obj, limit = this.makeQty) { this.beginAction({ type: 'craft', recipe, obj, limit }, { x: obj.x, y: obj.y }, true); }
  /** Fletching or Herblore at a station: `recipe` is { result, qty, inputs: [[id, n]], level, xp, tool? }. */
  /** "Do all" at a station: make everything you can there, best recipe first. */
  startAll(kind, obj) {
    const job = nextJob(this, kind);
    if (!job) { this.msg('You have nothing here you can make.'); return false; }
    return this.beginAction({ ...job, obj, all: kind }, { x: obj.x, y: obj.y }, true);
  }
  startRecipe(skill, recipe, obj, limit = this.makeQty) { this.beginAction({ type: 'recipe', skill, recipe, obj, limit }, { x: obj.x, y: obj.y }, true); }

  // ---------------- Farming ----------------
  /** Walked up to a farm patch: harvest it, check on it, or plant the best seed you can. */
  _bestPlantableSeed() {
    const lvl = this.skills.level('farming');
    let seed, best = 0;
    for (const entry of this.inventory.slots) {
      const cropId = entry && CROP_BY_SEED[entry.id]?.[0];
      const level = cropId ? cropFor(cropId).level : 0;
      if (level > best && level <= lvl) { seed = entry.id; best = level; }
    }
    return seed;
  }

  tendPatch(obj, seedId) {
    if (obj.crop) {
      const c = cropFor(obj.crop);
      if (obj.growLeft > 0) {
        const pct = Math.round(100 * farmProgress(obj));
        this.msg(`The ${c.name.toLowerCase()} is growing (${pct}%). About ${Math.ceil(obj.growLeft * TICK_MS / 1000)}s to go.`);
        return;
      }
      return this.harvestPatch(obj);
    }
    const lvl = this.skills.level('farming');
    const seeds = this.inventory.slots.filter((sl) => sl && CROP_BY_SEED[sl.id]).map((sl) => sl.id);
    if (!seeds.length) { this.msg('You have no seeds to plant. The farmer at Kranji or in Kampong Glam sells them.'); return; }
    const can = seeds.filter((id) => cropFor(CROP_BY_SEED[id][0]).level <= lvl);
    if (!can.length) { this.msg(`You need a higher ${SKILL_BY_ID.farming.name} level to plant those seeds.`); return; }
    if (!seedId && this.autoGather) seedId = this._bestPlantableSeed();
    if (!seedId && can.length > 1 && this.ui?.openSeedMenu) { this.ui.openSeedMenu(obj, can); return; }
    this.plantSeed(obj, seedId || can[0]);
  }

  plantSeed(obj, seedId) {
    const c = cropFor(CROP_BY_SEED[seedId]?.[0]);
    if (!c || obj.crop || !this.inventory.has(seedId)) return false;
    if (this.skills.level('farming') < c.level) { this.msg(`You need ${SKILL_BY_ID.farming.name} level ${c.level} to plant this.`); return false; }
    this.inventory.remove(seedId, 1);
    obj.crop = c.id; obj.growTotal = obj.growLeft = growTicks(this, c.grow);   // Farming unlocks grow it faster
    this.skills.addXp('farming', c.plantXp, 'resource');
    Culling.awardStewardship(this, 'plant');
    this.spawnPoof(obj.x * TILE + TILE / 2, obj.y * TILE + TILE / 2, '#8a6a3a');
    this.msg(`You plant the ${c.name.toLowerCase()} seed. It will be ready in about ${Math.ceil(obj.growLeft * TICK_MS / 1000)}s.`);
    this.bus.emit('sfx', 'interact:plant');
    this.bus.emit('skillpose', { id: 'farm_plant', prop: seedId, target: obj });
    return true;
  }

  harvestPatch(obj) {
    const c = cropFor(obj.crop);
    const lvl = this.skills.level('farming');
    // Green fingers grows from this crop's unlock, even for late-game seeds.
    const rolled = randInt(c.yield[0], c.yield[1]);
    // ...and a working hive nearby pollinates it now and then (Beekeeping, beekeeping.js).
    const n = rolled + (Math.random() < greenFingersChance(lvl, c.level) ? 1 : 0) + extraCrop(this) + (this.bees?.pollinated(obj) || 0);
    if (this.inventory.canAdd(c.id, n) <= 0) { this.msg('Your inventory is too full to harvest.'); return false; }
    this.inventory.add(c.id, n);
    awardFieldFind(this, c.id, 1);
    this.skills.addXp('farming', c.harvestXp * n, 'resource');
    obj.crop = null; obj.growLeft = 0; obj.growTotal = undefined;
    this.spawnSparkle({ x: obj.x, y: obj.y }, c.color, 10);
    this.msg(`You harvest ${n} ${c.name.toLowerCase()}.`);
    const extraHarvest = recordHarvest(this, obj, c, rolled);   // now and then the patch gives its yield many times over (jackpot.js)
    if (Math.random() < 0.25) { this.inventory.add(c.seed, 1); this.msg(`You save ${aOrAn(c.name.toLowerCase())} seed for next time.`); }
    this.bus.emit('sfx', 'gather:farming');
    this.bus.emit('skill-yield', { skill: 'farming', id: c.id, qty: n + extraHarvest });
    this.bus.emit('skillpose', { id: 'farm_harvest', prop: c.id, target: obj });
    return true;
  }

  _tickFarms() {
    this._farms ||= this.world.objects.filter((o) => o.def.type === 'farm');
    for (const o of this._farms) if (o.crop && o.growLeft > 0) {
      o.growLeft--;
      if (o.growLeft === 0 && chebyshev(o.x, o.y, this.player.x, this.player.y) < 40) this.msg(`Your ${cropFor(o.crop).name.toLowerCase()} is ready to harvest.`, 'level');
    }
  }

  // ---------------- Potions (Herblore) ----------------
  drinkPotion(index) {
    const s = this.inventory.slotAt(index);
    const pot = s && POTIONS[s.id];
    if (!pot) return;
    this.inventory.removeAt(index, 1);
    if (pot.fx.heal) {
      this.player.hp = Math.min(this.maxHp(), this.player.hp + Math.round(this.maxHp() * pot.fx.heal));
      this.bus.emit('hp');
    }
    if (pot.group) {
      for (const id of Object.keys(this.potions)) if (POTIONS[id].group === pot.group) delete this.potions[id];
      this.potions[s.id] = pot.ms;
    }
    this.spawnSparkle(this.player, pot.color, 10);
    this.msg(pot.group ? `You drink the ${pot.name.toLowerCase()}. You feel stronger for ${Math.round(pot.ms / 60000)} minutes.` : `You drink the ${pot.name.toLowerCase()}.`);
    this.bus.emit('consumed', s.id);
    this.bus.emit('sfx', 'interact:potion');
    this.bus.emit('potions');
  }

  _tickPotions(dt) {
    let changed = false;
    if (this.blessedMs > 0 && (this.blessedMs -= dt) <= 0) {
      this.blessedMs = 0;
      this.msg('Your blessing fades.', 'system');
      this.bus.emit('xpbonus');
    }
    for (const id of Object.keys(this.potions)) {
      this.potions[id] -= dt;
      if (this.potions[id] <= 0) { delete this.potions[id]; changed = true; this.msg(`Your ${POTIONS[id].name.toLowerCase()} has worn off.`, 'system'); }
    }
    if (this.meal && (this.meal.ms -= dt) <= 0) {
      if (this.meal.fx.dmg) this.msg(`The ${getItem(this.meal.id).name.toLowerCase()} wears off.`, 'system');
      this.meal = null;
    }
    if (changed) {
      // A max-life brew (the naga elixir) wearing off takes its extra life with it.
      if (this.player.hp > this.maxHp()) { this.player.hp = this.maxHp(); this.bus.emit('hp'); }
      this.bus.emit('potions');
    }
  }

  /** Combined combat boosts from the potions you have active, for a fighting style. */
  potionMods(mode = this.combatMode()) {
    const out = {};
    // A potion that stands in for others (the phoenix elixir) leaves them out.
    const covered = new Set(Object.keys(this.potions).flatMap((id) => POTIONS[id].covers || []));
    for (const id of Object.keys(this.potions)) {
      const pot = POTIONS[id];
      if (pot.style && pot.style !== mode) continue;
      if (covered.has(pot.group)) continue;
      for (const [k, v] of Object.entries(pot.fx)) if (k !== 'heal') out[k] = (out[k] || 0) + v;
    }
    if (this.meal) for (const [k, v] of Object.entries(this.meal.fx)) out[k] = (out[k] || 0) + v;   // any style
    return out;
  }

  handleDialogueAction(action) {
    const quest = this.quests[QUEST_FOR_DIALOGUE.get(action)];
    const state = quest?.state, stage = quest?.stage;
    if (action === 'giveStarter') this.giveStarter();
    else if (action === 'questStart') {
      const q = this.quests.bone_collector;
      if (q.state === 'notStarted') { q.state = 'active'; this.msg('Quest started — A Bag of Bones: bring 10 bones to the Kampong Guide.', 'level'); }
    } else if (action === 'questTurnIn') this.turnInBoneQuest();
    else if (action === 'skillContracts') this.bus.emit('skillcontractsopen');   // Cikgu Surya's skilling contracts (gathering.js)
    else if (action === 'pestStart') {
      const q = this.quests.pest_control;
      if (q.state === 'notStarted') { q.state = 'active'; q.kills = 0; this.msg('Quest started — Pest Control: slay 8 giant rats.', 'level'); }
    } else if (action === 'pillarsStart') {
      const q = this.quests.pillars;
      if (q.state === 'notStarted') { q.state = 'active'; this.msg('Quest started — Pillars of the Island: pray at the A-Worthy Monument and rest at the Mascot Statue.', 'level'); }
    } else if (action === 'pillarsTurnIn') this.turnInPillars();
    else if (action === 'smithStart') {
      const q = this.quests.smith_apprentice;
      if (q.state === 'notStarted') { q.state = 'active'; this.msg('Quest started — A Smith\'s Apprentice: smelt and bring 8 steel bars.', 'level'); }
    } else if (action === 'smithTurnIn') this.turnInSmith();
    else if (action === 'defenderStart') {
      const q = this.quests.island_defender;
      if (q.state === 'notStarted') { q.state = 'active'; q.startBoss = this.bossKills; this.msg('Quest started — Island Defender: defeat 3 bosses.', 'level'); }
    } else if (action === 'defenderTurnIn') this.turnInDefender();
    else if (action === 'bigGameStart') {
      const q = this.quests.big_game_hunter;
      if (q.state === 'notStarted') { q.state = 'active'; q.startKills = this.totalKills; this.msg('Quest started — Big Game Hunter: defeat 50 creatures.', 'level'); }
    } else if (action === 'bigGameTurnIn') this.turnInBigGame();
    else if (action === 'mysticStart') {
      const q = this.quests.mystic_trial;
      if (q.state === 'notStarted') { q.state = 'active'; this.msg('Quest started — The Mystic\'s Trial: bring 25 death runes to the Kampong Guide.', 'level'); }
    } else if (action === 'mysticTurnIn') this.turnInMystic();
    else if (action === 'provisionsStart') {
      const q = this.quests.island_provisions;
      if (q.state === 'notStarted') { q.state = 'active'; this.msg('Quest started — Island Provisions: bring 10 cooked salmon to the Kampong Guide.', 'level'); }
    } else if (action === 'provisionsTurnIn') this.turnInProvisions();
    else if (action === 'lifeStart') this.startLife('life_skills');
    else if (action === 'lifeTurnIn') this.advanceLife('life_skills');
    else if (action === 'lifeRemind') this.remindLife('life_skills');
    else if (action === 'lifeAdvStart') this.startLife('life_skills_adv');
    else if (action === 'lifeAdvTurnIn') this.advanceLife('life_skills_adv');
    else if (action === 'lifeAdvRemind') this.remindLife('life_skills_adv');
    else if (action === 'lifeWildStart') this.startLife('life_skills_wild');
    else if (action === 'lifeWildTurnIn') this.advanceLife('life_skills_wild');
    else if (action === 'lifeWildRemind') this.remindLife('life_skills_wild');
    else if (action === 'championStart') this.startChampion();
    else if (action === 'championTurnIn') this.turnInChampion();
    else if (action === 'redemptionStart') this.startRedemption();
    else if (action === 'redemptionTurnIn') this.turnInRedemption();
    else if (action === 'redemptionRemind') this.remindRedemption();
    else if (action === 'corruptionStart') this.startCorruption();
    else if (action === 'corruptionTurnIn') this.turnInCorruption();
    else if (action === 'corruptionRemind') this.remindCorruption();
    else if (action === PAGODA_SHORTCUT_ACTION) followBukitTimahShortcut(this);
    else if (action.startsWith('rq:')) RQ.regionAction(this, action);
    else if (action.startsWith('moral:')) { const [, id, side] = action.split(':'); this.moralChoose(id, side); }
    else if (action.startsWith('qc:')) { const [, key, side] = action.split(':'); chooseQuest(this, key, side); }   // a quest line's Good / Evil choice
    if (quest && (quest.state !== state || quest.stage !== stage)) this.bus.emit('sfx', 'interact:quest');
    this.bus.emit('quest');
  }

  // ---------------- Redemption & corruption arc ----------------
  startRedemption() {
    const q = this.quests.redemption;
    if (q.state === 'done') { this.msg('Sister Mei: You walk in the light now, child.', 'system'); return; }
    if (q.state === 'active') { this.remindRedemption(); return; }
    if (this.karma.evil < 10) { this.msg('Sister Mei: Your heart is not yet burdened by sin. Go in peace.', 'system'); return; }
    q.state = 'active';
    q.baseGood = this.karma.good;
    this.msg(`Quest started — The Path of Redemption: perform good works (+${REDEMPTION_GOAL} good karma) to atone.`, 'level');
    this.banner('<span class="big">Quest started!</span>The Path of Redemption');
  }

  remindRedemption() {
    const q = this.quests.redemption;
    if (q.state !== 'active') { this.msg('Sister Mei: Tell me if you wish to atone.', 'system'); return; }
    const done = Math.max(0, this.karma.good - (q.baseGood || 0));
    this.msg(`Sister Mei: Continue your penance through good deeds. (${Math.min(done, REDEMPTION_GOAL)}/${REDEMPTION_GOAL})`, 'system');
  }

  turnInRedemption() {
    const q = this.quests.redemption;
    if (q.state === 'done') { this.msg('Sister Mei: You are redeemed, child.', 'system'); return; }
    if (q.state !== 'active') { this.msg('Sister Mei: Seek atonement first.', 'system'); return; }
    const done = this.karma.good - (q.baseGood || 0);
    if (done < REDEMPTION_GOAL) { this.msg(`Sister Mei: Your penance is not complete. (${Math.max(0, done)}/${REDEMPTION_GOAL})`, 'system'); return; }
    this.karma.evil = 0; // sins washed away
    const reward = awardQuestPayout(this, QUEST_PAYOUTS.redemption);
    q.state = 'done';
    this.spawnSparkle(this.player, '#ffe9a8', 18);
    this.msg(`Quest complete — The Path of Redemption! ${reward}.`, 'level');
    this.banner('<span class="big">Redeemed!</span>Your sins are forgiven.');
    this.bus.emit('karma');
  }

  startCorruption() {
    const q = this.quests.corruption;
    if (q.state === 'done') { this.msg('The Tempter: The darkness is already yours, friend.', 'system'); return; }
    if (q.state === 'active') { this.remindCorruption(); return; }
    if (this.alignment() > -10) { this.msg('The Tempter: You are too... pure. Taste some wickedness first, then return to me.', 'system'); return; }
    q.state = 'active';
    q.baseEvil = this.karma.evil;
    this.msg(`Quest started — The Path of Corruption: deepen your evil (+${CORRUPTION_GOAL} evil karma) to be reborn in darkness.`, 'level');
    this.banner('<span class="big">Quest started!</span>The Path of Corruption');
  }

  remindCorruption() {
    const q = this.quests.corruption;
    if (q.state !== 'active') { this.msg('The Tempter: Ask, and the dark path opens.', 'system'); return; }
    const done = Math.max(0, this.karma.evil - (q.baseEvil || 0));
    this.msg(`The Tempter: Feed your darkness with wicked deeds. (${Math.min(done, CORRUPTION_GOAL)}/${CORRUPTION_GOAL})`, 'system');
  }

  turnInCorruption() {
    const q = this.quests.corruption;
    if (q.state === 'done') { this.msg('The Tempter: You are mine already.', 'system'); return; }
    if (q.state !== 'active') { this.msg('The Tempter: Embrace the path first.', 'system'); return; }
    const done = this.karma.evil - (q.baseEvil || 0);
    if (done < CORRUPTION_GOAL) { this.msg(`The Tempter: Not dark enough yet. (${Math.max(0, done)}/${CORRUPTION_GOAL})`, 'system'); return; }
    this.karma.good = 0; // forsake the light
    const reward = awardQuestPayout(this, QUEST_PAYOUTS.corruption);
    q.state = 'done';
    this.spawnSparkle(this.player, '#6a4a8a', 18);
    this.msg(`Quest complete — The Path of Corruption! ${reward}.`, 'level');
    this.banner('<span class="big">Corrupted!</span>Darkness is your ally now.');
    this.bus.emit('karma');
  }

  // ---------------- Trades of the Island (life-skills quest lines) ----------------
  // The basic and advanced ("Master of Trades") courses share one staged engine,
  // keyed by the quest id and its stage table.
  _lifeLine(key) {
    if (key === 'life_skills_adv') {
      return { q: this.quests.life_skills_adv, stages: LIFE_STAGES_ADV, grad: LIFE_GRAD_ADV, name: 'Master of Trades' };
    }
    if (key === 'life_skills_wild') {
      return { q: this.quests.life_skills_wild, stages: LIFE_STAGES_WILD, grad: LIFE_GRAD_WILD, name: 'Trades of the Wild' };
    }
    return { q: this.quests.life_skills, stages: LIFE_STAGES, grad: LIFE_GRAD, name: 'Trades of the Island' };
  }

  startLife(key) {
    const { q, name } = this._lifeLine(key);
    if (key === 'life_skills_adv' && this.quests.life_skills.state !== 'done') {
      this.msg('Cikgu Surya: Master the basics first — finish Trades of the Island, then return for the advanced course.', 'system');
      return;
    }
    if (q.state !== 'notStarted') { this.remindLife(key); return; }
    q.state = 'active';
    q.stage = 1;
    this.msg(`Quest started — ${name}: learn from Cikgu Surya.`, 'level');
    this.banner(`<span class="big">Quest started!</span>${name}`);
    this._beginLifeStage(key);
  }

  // Announce the current lesson and (for xp-based lessons) snapshot the baseline.
  _beginLifeStage(key) {
    const { q, stages } = this._lifeLine(key);
    const st = stages[q.stage - 1];
    if (!st) return;
    q.base = st.need.xp ? (this.skills.xp[st.skill] || 0) : 0;
    this.msg(`Cikgu Surya: ${st.teach}`, 'system');
  }

  remindLife(key) {
    const { q, stages } = this._lifeLine(key);
    if (q.state === 'done') { this.msg('Cikgu Surya: You have mastered this course, well done lah!', 'system'); return; }
    if (q.state !== 'active') { this.msg('Cikgu Surya: Ask me to teach you first.', 'system'); return; }
    const st = stages[q.stage - 1];
    this.msg(`Cikgu Surya (Lesson ${q.stage}/${stages.length}): ${st.teach}`, 'system');
  }

  advanceLife(key) {
    const { q, stages, grad, name } = this._lifeLine(key);
    if (q.state === 'done') { this.msg('Cikgu Surya: Your training is complete, adventurer.', 'system'); return; }
    if (q.state !== 'active') { this.msg('Cikgu Surya: Ask me to teach you first.', 'system'); return; }
    const st = stages[q.stage - 1];
    // Verify the lesson's requirement is met.
    if (st.need.item) {
      if (this.inventory.count(st.need.item) < st.need.qty) {
        this.msg(`Cikgu Surya: Not yet, lah — bring me ${st.need.qty} ${getItem(st.need.item).name}.`, 'system');
        return;
      }
      this.inventory.remove(st.need.item, st.need.qty);
    } else {
      const gained = (this.skills.xp[st.skill] || 0) - (q.base || 0);
      if (gained < st.need.xp) {
        this.msg(`Cikgu Surya: Keep practising your ${st.name}! (${Math.floor(Math.max(gained, 0))}/${st.need.xp} xp)`, 'system');
        return;
      }
    }
    // Pay out the lesson reward (reward.xp is listed XP: the line says what really landed).
    const got = this.skills.addXp(st.skill, st.reward.xp);
    if (st.reward.coins) this.inventory.add('coins', st.reward.coins);
    if (st.reward.item) this.inventory.add(st.reward.item, 1);
    this.msg(`Lesson complete — ${st.name}! +${xpText(got)} ${st.name} XP${st.reward.coins ? ` and ${st.reward.coins} coins` : ''}.`, 'level');
    this.spawnSparkle(this.player, '#ffe24a', 12);
    // Move on to the next lesson, or graduate.
    q.stage++;
    if (q.stage > stages.length) {
      q.state = 'done';
      const reward = awardQuestPayout(this, courseQuestPayout(grad));
      this.msg(`Quest complete — ${name}! ${reward}.`, 'level');
      this.banner(`<span class="big">Quest complete!</span>${name}`);
    } else {
      this._beginLifeStage(key);
    }
  }

  // ---------------- Champion of Singapore (grandmaster capstone) ----------------
  /** Total quest points = sum over completed quests of their point value. */
  // ---------------- Quest guide ----------------
  /** Choosing a main quest also retargets a running Auto Quest. */
  setPrimaryQuest(id) {
    if (id !== null && (this.quests[id]?.state !== 'active' || !QUESTS.some((q) => q.id === id))) return false;
    if (this.primaryQuestId !== id || this.autoQuestId || (id && this.autoQuestQueue.length && this.autoQuestQueue[0] !== id)) {
      this.primaryQuestId = id;
      this._selectQuest(this.autoQuestQueue.length && this.canQueueQuest(id) ? id : null);
      this.saveSoon = true;
      this.bus.emit('primaryquest');
    }
    return true;
  }

  /** What a quest needs next, and where: { text, kind: 'npc'|'obj'|'hunt'|'boss'|'none', ... }. */
  questGuide(id) {
    // Slayer isn't a quest in the journal, but auto quest can run tasks back to
    // back: get one from the Slayer Master, hunt its monster kind, repeat.
    if (id === 'slayer') {
      const t = this.slayer.task;
      return t ? { kind: 'hunt', family: t.family, text: `Slayer task: slay ${t.remaining} more ${t.name}` }
        : { kind: 'npc', npcId: 'slayer_master', text: `Get a Slayer task from ${getNpc('slayer_master').name}` };
    }
    if (RQ.isRegionQuest(id)) return RQ.regionGuide(this, id);
    const q = this.quests[id];
    if (!q) return { text: '', kind: 'none' };
    const inv = (item) => this.inventory.count(item);
    const npc = (npcId, verb = 'Talk to') => ({ kind: 'npc', npcId, text: `${verb} ${getNpc(npcId).name}`,
      ...(verb === 'Hand in to' ? { handIn: true } : {}) });
    const required = (skill, level, action) => this.skills.level(skill) < level
      ? { text: `Reach ${SKILL_BY_ID[skill].name} ${level} to ${action}`, kind: 'none' } : null;
    const obj = (objId, text, action) => {
      const d = OBJECTS[objId];
      if (d?.skill && (d.level || d.catches)) {
        const locked = required(d.skill, nodeLevel(d), action || `${d.verb.toLowerCase()} ${d.name.toLowerCase()}`);
        if (locked) return locked;
      }
      return { kind: 'obj', objId, text };
    };
    const steelGate = () => required('smithing', SMELT.find((r) => r.result === 'steel_bar').level, 'smelt steel');
    const giver = { life_skills: 'skills_tutor', life_skills_adv: 'skills_tutor', life_skills_wild: 'skills_tutor', redemption: 'light_priestess', corruption: 'shadow_broker' }[id] || 'guide';
    if (q.state === 'done') return { text: 'Complete', kind: 'none' };
    if (q.state !== 'active') {
      if (id === 'champion' && this.questPoints() < CHAMPION_QP) return { text: `Earn ${CHAMPION_QP} quest points first`, kind: 'none' };
      if (id === 'life_skills_adv' && this.quests.life_skills.state !== 'done') return { text: 'Finish Trades of the Island first', kind: 'none' };
      return npc(giver, 'Start it with');
    }
    switch (id) {
      case 'life_skills': case 'life_skills_adv': case 'life_skills_wild': {
        const { stages } = this._lifeLine(id);
        const st = stages[q.stage - 1];
        if (!st) return npc(giver);
        const met = st.need.item ? inv(st.need.item) >= st.need.qty : (this.skills.xp[st.skill] || 0) - (q.base || 0) >= st.need.xp;
        if (met) return npc(giver, 'Hand in to');
        const SOURCE = { logs: 'tree', oak_logs: 'oak', copper_ore: 'copper_rock', iron_ore: 'iron_rock', bronze_bar: 'furnace', steel_bar: 'furnace',
          anchovy: 'range', trout: 'range', chilli: 'farm_patch', attack_potion: 'apothecary_table', arrow_shaft: 'fletching_bench', plank: 'sawmill' };
        const buy = (item, what) => ({ ...npc('farmer', `${st.name}: buy ${what} from`), buy: { item, qty: 1 } });
        // Chillies come from a patch: harvest one that is ripe, wait for one
        // that is growing (other crops don't count), else plant or buy a seed.
        const growChilli = () => {
          const patches = (this._farms ||= this.world.objects.filter((o) => o.def.type === 'farm'));
          const chillies = patches.filter(o => o.crop === 'chilli');
          if (chillies.some(o => !(o.growLeft > 0))) return { ...obj('farm_patch', `${st.name}: harvest your chilli`), crop: 'chilli' };
          if (chillies.length) return { ...obj('farm_patch', `${st.name}: wait for your chilli to grow`), wait: true };
          if (inv('chilli_seed')) return { ...obj('farm_patch', `${st.name}: plant a chilli seed`), seed: 'chilli_seed', needsBagSpace: false };
          return buy('chilli_seed', 'chilli seeds');
        };
        if (st.need.item) {
          // A made item needs its ingredients first: send the player to whichever
          // one is short (ore before the furnace, a catch before the range, logs
          // and a knife before the bench), so Go and auto quest never walk to a
          // station with nothing to work on.
          const left = st.need.qty - inv(st.need.item);
          const lesson = `${st.name}: get ${st.need.qty} ${getItem(st.need.item).name.toLowerCase()}`;
          const short = (item, per = 1) => inv(item) < left * per;
          switch (st.need.item) {
            case 'bronze_bar':
              if (short('copper_ore')) return obj('copper_rock', `${st.name}: mine copper ore (${inv('copper_ore')}/${left})`);
              if (short('tin_ore')) return obj('tin_rock', `${st.name}: mine tin ore (${inv('tin_ore')}/${left})`);
              break;
            case 'steel_bar': {
              const gate = steelGate();
              if (gate) return gate;
              if (short('iron_ore')) return obj('iron_rock', `${st.name}: mine iron ore (${inv('iron_ore')}/${left})`);
              if (short('coal', 2)) return obj('coal_rock', `${st.name}: mine coal (${inv('coal')}/${left * 2})`);
              break;
            }
            case 'raw_anchovy':
            case 'anchovy':
              // The Fishing lesson wants the raw catch itself: never cook it on
              // the way (with 3 of 5 in the bag, "short" of the 2 left read as
              // enough to cook, and Go fished and cooked the same anchovies forever).
              if (st.need.item === 'raw_anchovy' || short('raw_anchovy')) return this._fishQuest('sentosa_coast', 'raw_anchovy', st.need.item === 'raw_anchovy' ? st.need.qty : left, st.name);
              return { ...obj('range', lesson), make: 'anchovy', makeNeeded: left };
            case 'raw_trout':
            case 'trout':
              if (st.need.item === 'raw_trout' || short('raw_trout')) return this._fishQuest('kampong_pond', 'raw_trout', st.need.item === 'raw_trout' ? st.need.qty : left, st.name);
              return required('cooking', COOKING.raw_trout.level, 'cook trout') || { ...obj('range', lesson), make: 'trout', makeNeeded: left };
            case 'attack_potion':
              if (!inv('chilli')) return growChilli();
              if (!inv('vial')) return buy('vial', 'a vial');
              break;
            case 'chilli': return growChilli();
            case 'arrow_shaft':
              if (!this.hasTool('knife')) return buy('knife', 'a knife');
              if (!inv('logs')) return obj('tree', `${st.name}: chop some logs first`);
              break;
            case 'plank': if (short('logs')) return obj('tree', `${st.name}: chop logs (${inv('logs')}/${left})`); break;
          }
          return obj(SOURCE[st.need.item] || 'tree', lesson);
        }
        if (st.skill === 'firemaking') {
          return this.burnableLogs().length ? { kind: 'light', text: 'Firemaking: light your logs' } : obj('tree', 'Firemaking: chop some logs first');
        }
        if (st.skill === 'hunter') return this.hasTool('snare') ? obj('bird_snare', 'Hunter: check a bird snare') : buy('hunting_snare', 'a hunting snare');
        return npc(giver);
      }
      case 'bone_collector': return countBones(this.inventory) >= 10 ? npc('guide', 'Hand in to') : { kind: 'hunt', text: `Collect bones: ${countBones(this.inventory)}/10 (any kind of bones counts)` };
      case 'pest_control': return { kind: 'hunt', target: 'rat', text: `Slay rats: ${q.kills}/8` };
      case 'pillars': return !q.monument ? obj('shrine', 'Pray at the A-Worthy Monument') : !q.obelisk ? obj('mascot_statue', 'Rest at the Mascot Statue') : npc('guide', 'Hand in to');
      case 'smith_apprentice': {
        // Gather the ore for every bar still owed before the furnace, then smelt
        // them all in one visit (it used to head off as soon as it held one ore
        // and two coal, walking rock -> furnace -> rock for each bar).
        const left = 8 - inv('steel_bar');
        if (left <= 0) return npc('guide', 'Hand in to');
        // Only require Mining for ingredients the player still needs.
        const gate = steelGate();
        if (gate) return gate;
        if (inv('iron_ore') < left) return obj('iron_rock', `Mine iron ore (${inv('iron_ore')}/${left})`);
        if (inv('coal') < left * 2) return obj('coal_rock', `Mine coal for the steel (${inv('coal')}/${left * 2})`);
        return { ...obj('furnace', `Smelt ${left} steel bar${left > 1 ? 's' : ''} at the furnace`), make: 'steel_bar' };
      }
      case 'island_defender': return this.bossKills - (q.startBoss || 0) >= 3 ? npc('guide', 'Hand in to') : { kind: 'boss', text: 'Defeat a boss' };
      case 'big_game_hunter': return this.totalKills - (q.startKills || 0) >= 50 ? npc('guide', 'Hand in to') : { kind: 'hunt', text: 'Defeat creatures' };
      case 'mystic_trial': return inv('death_rune') >= 25 ? npc('guide', 'Hand in to') : npc('mage', 'Buy death runes from');
      case 'island_provisions': {
        // Catch the outstanding salmon at the stocked quarry, then cook them.
        const left = 10 - inv('salmon');
        if (left <= 0) return npc('guide', 'Hand in to');
        if (inv('raw_salmon') < left) {
          return this._fishQuest('ubin_quarry', 'raw_salmon', left, 'Island provisions');
        }
        return required('cooking', COOKING.raw_salmon.level, 'cook salmon') || { ...obj('range', `Cook your ${left} salmon on a range`), make: 'salmon', makeNeeded: left };
      }
      case 'champion': return this.bossKills - (q.startBoss || 0) >= 1 ? npc('guide', 'Hand in to') : { kind: 'boss', text: 'Final trial: defeat a boss' };
      default: return npc(giver);
    }
  }

  _fishQuest(objId, fish, qty, name) {
    const def = OBJECTS[objId], level = def.catches.find(c => c.id === fish).level;
    const item = getItem(fish).name.toLowerCase().replace(/^raw /, '');
    if (this.skills.level('fishing') < level) return { kind: 'none', text: `Reach Fishing ${level} to catch ${item}` };
    return { kind: 'obj', objId, fish, text: `${name} · ${item} at ${def.name} (${this.inventory.count(fish)}/${qty}) · Try a soft plastic grub` };
  }

  // A rig can be valid at a quest water without attracting the requested
  // species. Never spend a player's supplies indefinitely on the wrong fish.
  _questTackleReady(guide, autoId) {
    if (!guide.fish || fishingPool(this, OBJECTS[guide.objId]).some(c => c.id === guide.fish)) return true;
    const why = `Choose a soft plastic grub for ${getItem(guide.fish).name.toLowerCase()} at ${OBJECTS[guide.objId].name}.`;
    if (autoId) {
      this._deferAutoQuest(autoId, why);
      if (this.autoQuest) return false;
    } else if (this.autoQuest) this.toggleAutoQuest(false, why);
    else this.msg(why, 'system');
    this.ui?.openFishingTackle?.(null, { siteId: guide.objId });
    return false;
  }

  // Tag only travel started by a quest. A change of objective must leave a
  // separate map trip, a player's manual action or a world event alone.
  _questTrip(id, trip, start, resume) {
    const ok = this._travelAction(trip, start, resume);
    if (ok && this.player.action) this.player.action.questTrip = id;
    return ok;
  }

  _startQuestObject(o, guide) {
    if (guide.seed) return this.beginAction({ type: 'farm', obj: o, target: o, seed: guide.seed }, o, true);
    return this.defaultObjectAction(o);
  }

  /** Go selects the quest. Internal hunt and transfer legs follow that
   *  choice without turning an automatic suggestion into a player choice. */
  questTravel(id, following = false) {
    const g = this.questGuide(id);
    if (!following && this.player.alive && g.text && g.text !== 'Complete') {
      const supported = this._canAutoQuest(id);
      this._selectQuest(supported ? id : null);
      if (this.autoQuest && !supported) this.toggleAutoQuest(false, 'this quest needs your own decision.');
      if (this.autoQuest) {
        this._autoRun(() => this._autoQuestTick());
        return this.autoQuest;
      }
    }
    if (!this._questTackleReady(g)) return false;
    if (!this.player.alive || g.kind === 'none') { if (g.text && g.text !== 'Complete') this.msg(g.text + '.', 'system'); return false; }
    if (g.wait) { this.msg(g.text + '.', 'system'); return true; }
    this._questFoe = null;
    this._questTarget = null;
    this._questFamily = null;
    this._questBoss = false;
    const resume = () => this.questTravel(id, true);
    let ok = false, tooStrong = false, wildOnly = false;
    if (g.kind === 'npc') {
      const trip = this._questNpcTravel(g.npcId, g.zone);
      const questId = RQ.isRegionQuest(id) ? id : null;
      ok = this._questTrip(id, trip, () => this.defaultNpcAction(trip.goal.npc, questId), resume);
    } else if (g.kind === 'obj') {
      const trip = this._objectTravel(this._questObjects(g), { walkLimit: g.zone ? TOWN_ERRAND_WALK_LIMIT : 0, preferFastTravel: true });
      ok = this._questTrip(id, trip, () => this._startQuestObject(trip.goal, g), resume);
    } else if (g.kind === 'light') {
      if (this.burnableLogs().length) ok = this.startFiremaking() !== false;
    } else if (g.kind === 'hunt' || g.kind === 'boss') {
      const cl = this.fightLevel(), here = this.playerTile();
      const inWild = this.world.zoneAt(here.x, here.y)?.wilderness, chosen = g.npc?.alive;
      const fits = g.kind === 'boss'
        ? (n) => n.def.boss && !n.def.fixed && this._autoCanBeat(n)
        : g.target ? (n) => n.npcId === g.target
        : g.family ? (n) => !n.def.boss && n.def.family === g.family
        : (n) => !n.def.boss && (n.def.level || 1) <= cl + 5;
      const targets = chosen ? [g.npc] : this.npcs.filter((n) => n.alive && n.attackable && !n.temporary && fits(n));
      const reachable = chosen || inWild ? targets : targets.filter(n => !this.world.zoneAt(n.x, n.y)?.wilderness);
      // A quest may name a species with several homes. Pick a fightable
      // population before a closer, much stronger one across the border.
      const suitable = !chosen && g.kind === 'hunt' && reachable.filter(n => !this._farAbove(n, cl));
      const trip = planTravel(this, suitable?.length ? suitable : reachable, { range: this.attackRange(), preferFastTravel: true });
      if (trip) {
        this._questFoe = chosen ? g.npc : null;
        this._questTarget = g.target || null;
        this._questFamily = g.family || null;
        // Bosses are taken on for this quest trip only.
        this._questBoss = g.kind === 'boss';
        ok = this._questTrip(id, trip, () => {
          this.attackNpc(trip.goal);
          if (!this.autoBattle) this.toggleAutoBattle(true);
          return true;
        }, resume);
      } else if (g.kind === 'boss') {
        wildOnly = targets.length > 0 && targets.every((n) => this.world.zoneAt(n.x, n.y)?.wilderness);
        tooStrong = !targets.length;
      }
    }
    this.msg(ok ? `Quest: ${g.text}.` : tooStrong ? `Quest: ${g.text}, but every boss is too strong for you for now. Train up first.`
      : wildOnly ? `Quest: ${g.text}, but the only boss you can beat roams the Wilderness. Head there yourself.`
      : `Quest: ${g.text}, but I can't find the way there.`, 'system');
    return ok;
  }

  _questNpcTravel(npcId, zone) {
    const targets = this.npcs.filter((n) => n.alive && n.npcId === npcId
      && (!zone || this.world.zoneAt(n.spawnX, n.spawnY)?.name === zone)).map((npc) => ({
      npc, x: npc.isMoving ? npc.tx : npc.x, y: npc.isMoving ? npc.ty : npc.y,
    }));
    return planTravel(this, targets, { range: 1, walkLimit: zone ? TOWN_ERRAND_WALK_LIMIT : 0, preferFastTravel: true });
  }

  _questObjects(guide) {
    return this.world.objects.filter((o) => o.objId === guide.objId && !o.depleted
      && (!guide.crop || (o.crop === guide.crop && !(o.growLeft > 0)))
      && (!guide.seed || !o.crop)
      && (!guide.zone || this.world.zoneAt(o.x, o.y)?.name === guide.zone));
  }

  // ---------------- Auto quest ----------------
  _canAutoQuest(id) {
    return id === 'slayer' || this.canQueueQuest(id);
  }

  canQueueQuest(id) { return canQueueQuest(this, id); }

  setAutoQuestQueue(ids) {
    const old = this.autoQuestQueue, next = readQuestQueue(this, ids);
    if (old.length === next.length && next.every((id, i) => old[i] === id)) return;
    const change = old[0] !== next[0] || this.autoQuestId === 'slayer';
    this.autoQuestQueue = next;
    this.saveSoon = true;
    if (change) {
      this.autoQuestId = null;
      if (this.autoQuest && !next.length) return this.toggleAutoQuest(false, 'quest list cleared.');
      if (this.autoQuest && this._autoQuestCurrent !== next[0]) return this._selectQuest(null);
    }
    this.bus.emit('autoquest');
  }

  // Hand-ins and kills can complete more than one quest. Drop all finished
  // selections, including objectives completed manually out of order.
  _advanceQuestQueue() {
    const queue = this.autoQuestQueue;
    if (!queue.length || queue.every(id => this.canQueueQuest(id))) return;
    this.autoQuestQueue = queue.filter(id => this.canQueueQuest(id));
    this.saveSoon = true;
    if (this.autoQuest && this.autoQuestId !== 'slayer' && !this.autoQuestQueue.length) {
      const abandoned = isClassJob(queue[0]) && !this.classJobs.times[queue[0]];
      this.toggleAutoQuest(false, abandoned ? 'no quests left in the list.' : 'quest list complete.');
    } else this.bus.emit('autoquest');
  }

  _chosenQuest() {
    const id = this.autoQuestId;
    if (id === 'slayer') return id;
    if (this.autoQuestQueue.length) return this.autoQuestQueue[0];
    if (id && this.classJobs?.active?.id === id) return id;
    if (id && this.quests[id] && this.quests[id].state !== 'done') return id;
    return this.quests[this.primaryQuestId]?.state === 'active' ? this.primaryQuestId : null;
  }

  _clearQuestTrip() {
    this._cancelAutoWalk('autoQuest');
    const p = this.player, a = p.action;
    const hunt = this._questHuntActive();
    if (a?.questTrip || a?.type === 'questtalk' || (hunt && a?.type === 'attack' && a.npc?.target !== p)) {
      p.clearAction();
      p.stop();
    } else if (hunt && this._autoTravel && !a) p.stop();
    if (!hunt) return;
    this._questFoe = this._questTarget = this._questFamily = null;
    this._questBoss = false;
    this._autoTravel = this._autoBossTrip = this._autoFight = this._autoLast = this._autoResume = null;
    this.autoNextFoe = this._autoPickRetry = this._autoRoutes = null;
    this._autoBossNext = this._autoHeadNext = 0;
    if (this._autoQuestFight && this.autoBattle && !this._autoQuestKeepBattle) this.toggleAutoBattle(false);
    this._autoQuestFight = this._autoQuestKeepBattle = false;
  }

  _selectQuest(id) {
    this._clearQuestTrip();
    // An explicit Go or Set main moves just that quest to the front.
    // Endless Slayer is a separate mode and leaves the list intact.
    if (this.autoQuestQueue.length && this.canQueueQuest(id)) {
      this.autoQuestQueue = [id, ...this.autoQuestQueue.filter(other => other !== id)];
      this.saveSoon = true;
      this.autoQuestId = null;
    } else this.autoQuestId = id;
    this._autoQuestCurrent = this._autoQuestStep = this._autoQuestMark = null;
    this._autoQuestStuck = 0;
    if (this.autoQuest) this._autoBattleStoppedByMove = false;
    this.bus.emit('autoquest');
  }

  /** Finish a chosen quest first, even when its next step has a requirement.
   *  Then stay with one available quest until it ends or becomes blocked. */
  autoQuestPick() {
    const chosen = this._chosenQuest();
    if (chosen) return chosen;
    const current = this._autoQuestCurrent;
    if (this.autoQuest && this.canQueueQuest(current) && !this._autoQuestSkip?.has(current)) {
      const step = this.questGuide(current);
      if (step.kind !== 'none' && !step.wait) return current;
    }
    return suggestedQuest(this);
  }

  /** Put auto quest on Slayer: fetch a task, hunt it down, fetch the next. */
  autoSlayer() {
    this._selectQuest('slayer');
    if (!this.autoQuest) this.toggleAutoQuest(true);
    this.msg('Auto quest is on Slayer: it fetches a task from the Slayer Master, hunts it down and comes back for the next one.', 'system');
    this.bus.emit('autoquest');
  }

  toggleAutoQuest(on = !this.autoQuest, why = '') {
    if (on && this.world.country) return followOverseasGoal(this);
    if (on && !this.autoQuest) {
      if (this._autoLife?.fieldFind) this.toggleAutoGather(false);
      this.ui?.releaseMovementKeys?.();
      this._cancelAutoWalk('autoBattle');
      this._pauseGatherApproach();
    }
    if (this.autoQuest || on) this._clearQuestTrip();
    this.autoQuest = !!on;
    this._autoQuestCurrent = null;
    this._autoQuestStep = null;
    this._autoQuestMark = null;
    this._autoQuestStuck = 0;
    if (this.autoQuest) {
      this._autoQuestSkip = null;
      this._autoBattleStoppedByMove = false;
    }
    if (!on && this.autoQuestId === 'slayer') this.autoQuestId = null;
    this.msg(this.autoQuest
      ? 'Auto quest on: you will start, work through and hand in your quests by yourself. Steer to pause.'
      : `Auto quest off${why ? `: ${why}` : '.'}`, 'system');
    this.bus.emit('autoquest');
  }

  autoQuestHuntPaused(id = null) {
    if (!this.autoQuest || !this._autoBattleStoppedByMove) return false;
    id ??= this.autoQuestPick();
    return !!id && ['hunt', 'boss'].includes(this.questGuide(id).kind);
  }

  resumeQuestHunt() {
    if (!this.autoQuestHuntPaused()) return;
    this.ui?.releaseMovementKeys?.();
    // Let the quest start its own fight so it can stop it on hand-in.
    this._clearQuestTrip();
    this._autoBattleStoppedByMove = false;
    this._autoQuestStep = this._autoQuestMark = null;
    this._autoQuestStuck = 0;
    this.bus.emit('autoquest');
  }

  /** One-line description of what auto quest is doing, for the HUD. */
  autoQuestStatus() {
    if (!this.autoQuest) return 'Off';
    const id = this.autoQuestPick();
    if (this.autoQuestHuntPaused(id)) return 'Hunt paused · turn on Auto Battle to continue';
    if (id === 'slayer') return this.slayer.task ? `Slayer: ${this.slayer.task.remaining} ${this.slayer.task.name}` : 'Slayer task';
    return id ? QUESTS.find((d) => d.id === id)?.name || classJobLine(id)?.name || id : 'No quest';
  }

  /** A rough "has anything happened" mark (bag contents and total XP), so auto
   *  quest can tell when it keeps trying the same step and getting nowhere. */
  _autoQuestFingerprint() {
    let n = 0;
    for (const sl of this.inventory.slots) if (sl) n += sl.qty || 1;
    let xp = 0;
    for (const v of Object.values(this.skills.xp)) xp += v || 0;
    return `${n}:${Math.floor(xp)}`;
  }

  // Only suggestions can be set aside. A queued or explicitly selected
  // quest stops at its first obstacle so the player retains control.
  _deferAutoQuest(id, why) {
    if (!this._chosenQuest()) {
      (this._autoQuestSkip ||= new Set()).add(id);
      if (this.autoQuestPick()) {
        this._clearQuestTrip();
        this._autoQuestCurrent = this._autoQuestStep = this._autoQuestMark = null;
        this.msg(`Auto quest · ${why} Trying the next available quest.`, 'system');
        this.bus.emit('autoquest');
        return;
      }
    }
    this.toggleAutoQuest(false, why);
  }

  // Runs each world tick while auto quest is on and you are idle: work out the
  // quest's next step and do it, the same way the journal's "Go" does, but
  // also talking to quest givers, running station menus and buying supplies.
  _autoQuestTick() {
    const p = this.player;
    if (!this.autoQuest || !p.alive || this._driving || this.waves.active) return;   // paused in the Endless Gate
    if (this.autoQuestQueue.length && !this.canQueueQuest(this.autoQuestQueue[0])) {
      this._advanceQuestQueue();
      if (!this.autoQuest) return;
    }
    if (p.action?.obj?.worldEvent) return;
    if (this._followingBossTrip() || this.routeInfo()?.manualTravel) return;
    if (leaveDeadly(this)) return;   // out of a region far above you first (autoflow.js)
    const id = this.autoQuestPick();
    if (!id) { this.toggleAutoQuest(false, 'no quests left that I can do for you.'); return; }
    const g = this.questGuide(id);
    const name = id === 'slayer' ? 'Slayer' : QUESTS.find((d) => d.id === id)?.name || classJobLine(id)?.name || id;
    if (!this._canAutoQuest(id)) { this.toggleAutoQuest(false, `${name} needs your own decision.`); return; }
    if (g.kind === 'none') { this.toggleAutoQuest(false, `${name} · ${g.text || 'Choose the next step in the Journal'}.`); return; }
    const fighting = g.kind === 'hunt' || g.kind === 'boss';
    // Identify the actual destination, independent of progress text such as
    // "3/8". Replan if a drop or another action satisfied a step en route.
    const q = isClassJob(id) ? this.classJobs.active : this.quests[id];
    const step = [id, q?.state, q?.step, q?.stage, g.kind, g.objId, g.fish, g.make, g.seed, g.crop,
      g.npcId, g.zone, g.buy?.item, g.family, g.target, g.wait].join(':');
    const changedStop = p.action?.questTrip === id && this._autoQuestStep && this._autoQuestStep !== step;
    // Two consecutive hunt steps can ask for entirely different enemies,
    // even a named foe of the same species. Keep a kill counter change cheap.
    const changedHunt = this._autoQuestFight && (!fighting || this._questBoss !== (g.kind === 'boss')
      || this._questFoe !== (g.npc || null) || this._questTarget !== (g.target || null)
      || this._questFamily !== (g.family || null));
    if (changedHunt || changedStop || (this._autoQuestCurrent && this._autoQuestCurrent !== id)) this._clearQuestTrip();
    this._autoQuestCurrent = id;
    // A quest hunt may normally start Auto Battle. Wait for the player to
    // resume it after manual movement ended the fight.
    if (fighting && this._autoBattleStoppedByMove) return;
    if (fighting && this.autoBattle) {
      // Auto battle was already on: point it at the quest's monsters (it would
      // otherwise go on fighting whatever it liked), and leave it on afterwards.
      if (!this._autoQuestFight) {
        this._autoQuestStep = step;
        if (!this.questTravel(id, true)) return this._deferAutoQuest(id, `there's nothing I can fight for "${g.text}" right now.`);
        this._autoQuestFight = true;
        this._autoQuestKeepBattle = true;
      }
      return;                                         // auto battle is on the job
    }
    // Fishing spots never run dry, so a catch would go on for ever once the
    // lesson has enough: stop gathering as soon as the step wants something else.
    const a = p.action;
    if (a && (GATHER_ACTIONS.has(a.type) || a.type === 'hunt' || a.type === 'dive' || a.type === 'excavate')
      && (g.kind !== 'obj' || a.obj?.objId !== g.objId || (g.zone && this.world.zoneAt(a.obj.x, a.obj.y)?.name !== g.zone))) {
      p.clearAction(); p.stop();
    }
    if (g.fish && (!p.action || a?.type === 'fish') && !this._questTackleReady(g, id)) {
      if (a?.type === 'fish') { p.clearAction(); p.stop(); }
      return;
    }
    if (p.action || p.isMoving) return;               // busy: wait until idle
    if (step !== this._autoQuestStep) {
      this._autoQuestStep = step;
      this._autoQuestStuck = 0;
      this._autoQuestMark = null;
      this.msg(`Auto quest — ${name}: ${g.text}.`, 'system');
    }
    if (g.wait) return;              // a crop is growing: waiting is not being stuck
    // Same step, nothing gained since the last try: count it, and give up
    // after a few rather than walking back and forth forever.
    const mark = this._autoQuestFingerprint();
    if (mark === this._autoQuestMark) {
      if (++this._autoQuestStuck >= 3) {
        return this._deferAutoQuest(id, `I can't finish "${g.text}" yet. Check the requirements in the Journal.`);
      }
    } else this._autoQuestStuck = 0;
    this._autoQuestMark = mark;
    const resume = () => {
      if (!this.autoQuest || this.autoQuestPick() !== id) return;
      // An MRT upgrade can arrive while the previous walking leg is busy.
      if (p.action?.questTrip === id) { p.clearAction(); p.stop(); }
      this._autoQuestMark = null;
      this._autoQuestTick();
    };
    if (g.kind === 'npc') {
      const trip = this._questNpcTravel(g.npcId, g.zone);
      if (!trip) return this._deferAutoQuest(id, `I can't reach ${getNpc(g.npcId).name}.`);
      const { npc } = trip.goal;
      this._questTrip(id, trip, () => {
        const target = Life.holdNpc(this, npc);
        return this.beginAction({ type: 'questtalk', npc, quest: id, target }, target, true);
      }, resume);
    } else if (g.kind === 'obj') {
      // A farm patch has to be one you can use now: ripe, or empty with a seed to plant.
      const seed = this.inventory.slots.some((sl) => sl && CROP_BY_SEED[sl.id]);
      const objects = this._questObjects(g).filter((o) => o.def.type !== 'farm' || (o.crop ? !(o.growLeft > 0) : seed));
      const trip = this._objectTravel(objects, { walkLimit: g.zone ? TOWN_ERRAND_WALK_LIMIT : 0, preferFastTravel: true });
      if (!trip) return this._deferAutoQuest(id, `I can't find anywhere reachable to "${g.text}".`);
      const o = trip.goal, make = AUTO_QUEST_STATION[o.def.type === 'islandworkshop' ? o.def.skill : o.def.type];
      if (make) {
        // A step that names what it wants makes just that, so a spare
        // ore from a lucky swing isn't smelted into a lesser bar.
        let job = nextJob(this, make);
        const product = next => next.rawId ? COOKING[next.rawId]?.result : next.recipe?.result;
        for (const skip = new Set(); g.make && job && product(job) !== g.make; job = nextJob(this, make, skip)) skip.add(jobKey(job));
        if (!job) return this._deferAutoQuest(id, `you don't have what you need to "${g.text}".`);
        const limit = g.makeNeeded && Math.ceil(g.makeNeeded / (job.recipe?.qty || 1));
        this._questTrip(id, trip, () => g.make ? this.beginAction({ ...job, obj: o, limit }, o, true) : this.startAll(make, o), resume);
      } else {
        if (g.needsBagSpace !== false && this.inventory.freeSlots() <= 0) { this.toggleAutoQuest(false, 'your bag is full. Bank or discard something and switch it back on.'); return; }
        this._questTrip(id, trip, () => this._startQuestObject(o, g), resume);
      }
    } else if (g.kind === 'light') {
      if (!this.burnableLogs().length || !this.hasTool('tinderbox')) return this._deferAutoQuest(id, 'you need logs and a tinderbox to light a fire.');
      this.startFiremaking();
    } else if (fighting) {
      if (!this.questTravel(id, true)) return this._deferAutoQuest(id, `there's nothing I can fight for "${g.text}" right now.`);
      this._autoQuestFight = true;
      this._autoQuestKeepBattle = false;   // auto quest switched auto battle on, so it switches it off again
    }
  }

  /** Auto quest reached a quest NPC: start the quest, hand it in, or (for the
   *  Mystic's Trial) buy the death runes it asks for. */
  _autoQuestTalk(id, npc) {
    if (id === 'slayer') { if (!this.slayer.task && npc.npcId === 'slayer_master') this.assignSlayerTask(); return; }
    const job = this.classJobs?.active?.id === id;
    const q = job ? this.classJobs.active : this.quests[id];
    const acts = job ? [null, `rq:talk:${id}`] : AUTO_QUEST_ACTIONS[id];
    if (!q || !acts) return;
    // A lesson step that sends you shopping (a vial, a knife, seeds): buy it.
    const g = this.questGuide(id);
    if (g.kind !== 'npc' || g.npcId !== npc.npcId ||
        (g.zone && this.world.zoneAt(npc.spawnX, npc.spawnY)?.name !== g.zone)) return;
    if (g.buy && npc.def.role === 'shop') {
      const missing = g.buy.qty - this.inventory.count(g.buy.item);
      if (missing > 0) this.buyItem(npc.def.shop, g.buy.item, missing);
      return;
    }
    if (id === 'mystic_trial' && q.state === 'active' && npc.def.role === 'shop') {
      const need = 25 - this.inventory.count('death_rune');
      if (need > 0) this.buyItem(npc.def.shop, 'death_rune', need);
      return;
    }
    const action = q.state === 'active' ? acts[1] : acts[0];
    if (action) this.handleDialogueAction(action);
  }

  questPoints() {
    let qp = 0;
    for (const def of QUESTS) if (this.quests[def.id]?.state === 'done') qp += def.qp || 0;
    return qp;
  }

  startChampion() {
    const q = this.quests.champion;
    if (q.state === 'done') { this.msg('You are already the Champion of Singapore.', 'system'); return; }
    if (q.state === 'active') { this.msg(`Champion of Singapore: defeat ${Math.max(0, 1 - (this.bossKills - (q.startBoss || 0)))} more boss to claim your title.`, 'system'); return; }
    const qp = this.questPoints();
    if (qp < CHAMPION_QP) { this.msg(`The Kampong Guide: prove yourself first — earn ${CHAMPION_QP} quest points (you have ${qp}).`, 'system'); return; }
    q.state = 'active';
    q.startBoss = this.bossKills;
    this.msg('Quest started — Champion of Singapore: defeat a boss as your final trial.', 'level');
    this.banner('<span class="big">Quest started!</span>Champion of Singapore');
  }

  turnInChampion() {
    const q = this.quests.champion;
    if (q.state === 'done') { this.msg('The island salutes its Champion!', 'system'); return; }
    if (q.state !== 'active') { this.msg('Ask the Kampong Guide about becoming Champion first.', 'system'); return; }
    if (this.bossKills - (q.startBoss || 0) < 1) { this.msg('Defeat a boss as your final trial first.', 'system'); return; }
    const reward = awardQuestPayout(this, QUEST_PAYOUTS.champion);
    q.state = 'done';
    this.msg(`Quest complete — Champion of Singapore! ${reward}.`, 'level');
    this.banner('<span class="big">Champion of Singapore!</span>The island is yours to protect.');
  }

  turnInProvisions() {
    const q = this.quests.island_provisions;
    if (q.state === 'done') { this.msg('The kampung eats well thanks to you.', 'system'); return; }
    if (q.state !== 'active') { this.msg('Ask me about provisions first.', 'system'); return; }
    if (this.inventory.count('salmon') < 10) { this.msg('Bring 10 cooked salmon.', 'system'); return; }
    this.inventory.remove('salmon', 10);
    const reward = awardQuestPayout(this, QUEST_PAYOUTS.island_provisions);
    q.state = 'done';
    this.msg(`Quest complete — Island Provisions! ${reward}.`, 'level');
    this.banner('<span class="big">Quest complete!</span>Island Provisions');
  }

  turnInMystic() {
    const q = this.quests.mystic_trial;
    if (q.state === 'done') { this.msg('May the runes favour you.', 'system'); return; }
    if (q.state !== 'active') { this.msg('Ask me about the mystic trial first.', 'system'); return; }
    if (this.inventory.count('death_rune') < 25) { this.msg('Bring 25 death runes to complete the trial.', 'system'); return; }
    this.inventory.remove('death_rune', 25);
    const gear = this._classReward('ancient_staff');
    const reward = awardQuestPayout(this, QUEST_PAYOUTS.mystic_trial);
    q.state = 'done';
    this.msg(`Quest complete — The Mystic's Trial! ${getItem(gear).name}, ${reward}.`, 'level');
    this.banner('<span class="big">Quest complete!</span>The Mystic\'s Trial');
  }

  turnInBigGame() {
    const q = this.quests.big_game_hunter;
    if (q.state === 'done') { this.msg('A fine hunter you are!', 'system'); return; }
    if (q.state !== 'active') { this.msg('Ask me about the hunt first.', 'system'); return; }
    if (this.totalKills - (q.startKills || 0) < 50) { this.msg(`Slay ${50 - (this.totalKills - (q.startKills || 0))} more creatures first.`, 'system'); return; }
    const gear = this._classReward('magic_shortbow');
    const reward = awardQuestPayout(this, QUEST_PAYOUTS.big_game_hunter);
    if (this._classWeaponType() === 'shortbow' || this._classWeaponType() === 'longbow' || !this.jobClass) this.inventory.add('rune_arrow', 100);
    q.state = 'done';
    this.msg(`Quest complete — Big Game Hunter! ${getItem(gear).name}, ${reward}.`, 'level');
    this.banner('<span class="big">Quest complete!</span>Big Game Hunter');
  }

  turnInSmith() {
    const q = this.quests.smith_apprentice;
    if (q.state === 'done') { this.msg('Fine work, apprentice!', 'system'); return; }
    if (q.state !== 'active') { this.msg('Ask me about smithing work first.', 'system'); return; }
    if (this.inventory.count('steel_bar') < 8) { this.msg('Come back with 8 steel bars.', 'system'); return; }
    this.inventory.remove('steel_bar', 8);
    const reward = awardQuestPayout(this, QUEST_PAYOUTS.smith_apprentice);
    q.state = 'done';
    this.msg(`Quest complete — A Smith's Apprentice! ${reward}.`, 'level');
    this.banner('<span class="big">Quest complete!</span>A Smith\'s Apprentice');
  }

  turnInDefender() {
    const q = this.quests.island_defender;
    if (q.state === 'done') { this.msg('The island is safer for your deeds.', 'system'); return; }
    if (q.state !== 'active') { this.msg('Ask me about defending the island first.', 'system'); return; }
    if (this.bossKills - (q.startBoss || 0) < 3) { this.msg(`Defeat ${3 - (this.bossKills - (q.startBoss || 0))} more bosses first.`, 'system'); return; }
    const gear = this._classReward('champions_helm');
    const reward = awardQuestPayout(this, QUEST_PAYOUTS.island_defender);
    q.state = 'done';
    this.msg(`Quest complete — Island Defender! ${getItem(gear).name}, ${reward}.`, 'level');
    this.banner('<span class="big">Quest complete!</span>Island Defender');
  }

  markPillar(which) {
    const q = this.quests.pillars;
    if (q.state !== 'active' || q[which]) return;
    q[which] = true;
    const label = which === 'monument' ? 'A-Worthy Monument' : 'A-Worthy Mascot Statue';
    this.msg(`Pillars of the Island: you have honoured the ${label}.`, 'system');
    if (q.monument && q.obelisk) this.msg('Both pillars honoured — return to the Kampong Guide for your reward.', 'level');
    this.bus.emit('quest');
  }

  turnInPillars() {
    const q = this.quests.pillars;
    if (q.state === 'done') { this.msg('The pillars watch over you, adventurer.', 'system'); return; }
    if (q.state !== 'active') { this.msg('Ask me about the pillars first.', 'system'); return; }
    if (!q.monument || !q.obelisk) { this.msg('You must honour BOTH pillars first.', 'system'); return; }
    const reward = awardQuestPayout(this, QUEST_PAYOUTS.pillars);
    q.state = 'done';
    this.msg(`Quest complete — Pillars of the Island! ${reward}.`, 'level');
    this.banner('<span class="big">Quest complete!</span>Pillars of the Island');
  }

  turnInBoneQuest() {
    const q = this.quests.bone_collector;
    if (q.state === 'done') { this.msg('Thanks again, adventurer!', 'system'); return; }
    if (q.state !== 'active') { this.msg('Ask me about work first.', 'system'); return; }
    if (countBones(this.inventory) < 10) { this.msg('Come back when you have 10 bones.', 'system'); return; }
    let left = 10;   // any kind counts; hand over the cheapest first
    for (const id of BONE_IDS) { const n = Math.min(left, this.inventory.count(id)); if (n) { this.inventory.remove(id, n); left -= n; } }
    const reward = awardQuestPayout(this, QUEST_PAYOUTS.bone_collector);
    q.state = 'done';
    this.msg(`Quest complete — A Bag of Bones! ${reward}.`, 'level');
    this.banner('<span class="big">Quest complete!</span>A Bag of Bones');
  }

  // ---------------- Shop trading ----------------
  shopUnitPrice(shopId, itemId, side) {
    const shop = getShop(shopId);
    const adjustment = this.priceFactor(side === 'buy' ? shopId : null)[side];
    const price = Math.max(1, Math.round(getItem(itemId).value * shop[`${side}Mul`] * adjustment));
    // A shop never pays more for a thing than it asks for it, so better prices can't make a coin loop.
    return side === 'sell' ? Math.min(price, this.shopUnitPrice(shopId, itemId, 'buy')) : price;
  }

  buyItem(shopId, itemId, qty = 1) {
    if (!Number.isSafeInteger(qty) || qty < 1) return 0;
    const price = this.shopUnitPrice(shopId, itemId, 'buy');
    const affordable = Math.min(qty, Math.floor(this.inventory.count('coins') / price));
    if (affordable <= 0) { this.msg("You don't have enough coins."); return 0; }
    const n = this.inventory.canAdd(itemId, affordable);
    if (n <= 0) { this.msg('Your inventory is full.'); return 0; }
    if (!Number.isSafeInteger(price * n) || !Number.isSafeInteger(this.inventory.count(itemId) + n)) return 0;
    // Even plain gear stacks in the pack. Tell listeners once, with the goods
    // and the payment both in place, however many copies were bought.
    const held = this.inventory.hold();
    let bought;
    try {
      bought = this.inventory.add(itemId, n);
      if (bought > 0) this.inventory.remove('coins', price * bought);
    } finally { if (held) this.inventory.release(); }
    if (!bought) { this.msg('Your inventory is full.'); return 0; }
    this.msg(`You buy ${bought} x ${getItem(itemId).name} for ${price * bought} coins.${affordable < qty ? ' (That is all your coins cover.)' : ''}`);
    this.bus.emit('sfx', 'interact:buy');
    return bought;
  }

  /** The shop quotes one price per item, but each quality is a separate sale. */
  saleStacks(shopId) {
    const rows = new Map();
    for (const slot of this.inventory.slots) {
      if (!slot || slot.id === 'coins') continue;
      const { id, q = null, qty } = slot;
      const key = `${id}|${q || ''}`;
      const row = rows.get(key);
      if (row) row.qty += qty;
      else rows.set(key, { id, q, qty, price: this.shopUnitPrice(shopId, id, 'sell') });
    }
    return [...rows.values()];
  }

  // A missing quality means plain only. Never fill a short order with rarer copies.
  sellItem(shopId, itemId, qty = 1, quiet = false, q = null) {
    if (itemId === 'coins') return 0;
    const price = this.shopUnitPrice(shopId, itemId, 'sell');
    const have = this.inventory.countQ(itemId, q);
    const sell = Math.min(qty, have);
    if (!Number.isSafeInteger(sell) || sell <= 0) return 0;
    this.inventory.remove(itemId, sell, q);
    const rig = tackleForItem(itemId);
    if (rig && !this.inventory.count(itemId) && !this.bank.count(itemId)) delete this.lureWear[rig];
    const premium = q ? 0 : this.lifePlay?.premium(itemId, sell, price, true) || 0;
    const proceeds = price * sell + premium;
    this.inventory.add('coins', proceeds);
    if (!quiet) {
      this.msg(`You sell ${sell} × ${qualityName(itemId, q)} for ${proceeds} coins.` +
        (premium ? ` Includes ${premium} coins for quality.` : ''));
      this.bus.emit('sfx', 'interact:sell');
    }
    return proceeds;
  }

  /** Is this gear for another class? Weapons of another type, armour of another
   *  family, accessories for another style, and arrows if you don't use a bow.
   *  Tools, shields and everything that isn't gear never count. */
  unrelatedToClass(id) {
    const cls = this.jobClass && CLASS_BY_ID[this.jobClass];
    const it = getItem(id);
    if (!cls || !it || id === 'coins' || it.tool) return false;
    if (Rounds.isRound(id)) return it.roundKind !== Rounds.classRoundKind(cls.id);
    if (it.tags?.includes('ammo')) return cls.weapon !== 'shortbow' && cls.weapon !== 'longbow';
    const eq = it.equip;
    if (!eq) return false;
    if (eq.weaponType) return !canWield(cls.id, eq.weaponType);
    if (shieldBarred(cls.id, id)) return true;   // a Ninja's shields
    if (eq.family || eq.classId) return !canWear(cls.id, id);
    if (eq.style) return eq.style !== (cls.style === 'dance' ? 'melee' : cls.style);
    return false;
  }

  /** Recheck the whole selection before taking anything. Loot picked up during
   *  the review must never be added to the sale without the player's consent. */
  sellUnrelated(shopId, reviewed = null) {
    const rows = reviewed ?? this.saleStacks(shopId).filter(({ id, q }) => !q && this.unrelatedToClass(id));
    if (!rows.length) { this.msg('You have nothing for other classes to sell.', 'system'); return 0; }
    const seen = new Set();
    for (const { id, q, qty, price } of rows) {
      const key = `${id}|${q || ''}`;
      if (seen.has(key) || !this.unrelatedToClass(id) || !Number.isSafeInteger(qty) || qty < 1
        || this.inventory.countQ(id, q) < qty || this.shopUnitPrice(shopId, id, 'sell') !== price) return 0;
      seen.add(key);
    }
    const held = this.inventory.hold();
    let earned = 0;
    try {
      for (const { id, q, qty } of rows) earned += this.sellItem(shopId, id, qty, true, q);
    } finally {
      if (held) this.inventory.release();
    }
    this.bus.emit('sfx', 'interact:sell');
    this.msg(`You sell gear for other classes for ${earned} coins.`, 'system');
    return earned;
  }

  // ---------------- Banking ----------------
  // Gear copies keep their quality both ways: `q` (null for plain) picks the
  // copies of one quality, and without it the plainest go first.
  deposit(itemId, qty, q) {
    const have = q === undefined ? this.inventory.count(itemId) : this.inventory.countQ(itemId, q);
    const amount = Math.min(qty, have);
    if (amount <= 0) return;
    for (const p of this.inventory.take(itemId, amount, q)) this.bank.deposit(itemId, p.n, p.q);
    this.bus.emit('sfx', 'interact:deposit');
    updateFirstJourney(this, true);
  }

  depositAll() {
    // Snapshot ids first; removing while iterating compacts the slots.
    const ids = [...new Set(this.inventory.slots.filter(Boolean).map((s) => s.id))];
    let moved = 0;
    for (const id of ids) {
      const n = this.inventory.count(id);
      if (n > 0) { for (const p of this.inventory.take(id, n)) this.bank.deposit(id, p.n, p.q); moved += n; }
    }
    if (moved) {
      this.bus.emit('sfx', 'interact:deposit');
      updateFirstJourney(this, true);
      this.msg('You deposit your inventory.', 'system');
    }
  }

  withdraw(itemId, qty, q) {
    const banked = q === undefined ? this.bank.count(itemId) : this.bank.items.filter((e) => e.id === itemId && (e.q || null) === q).reduce((n, e) => n + e.qty, 0);
    const want = Math.min(qty, banked);
    const amount = this.inventory.canAdd(itemId, want);
    if (amount <= 0) { this.msg('Your inventory is full.'); return; }
    for (const p of this.bank.take(itemId, amount, q)) this.inventory.add(itemId, p.n, p.q);
    this.bus.emit('sfx', 'interact:withdraw');
  }

  // ---------------- MRT fast travel ----------------
  /** Preview the same landing tile a ride would use, so its art can load early. */
  previewMrt(station) {
    const canPreview = station && !station.access && this.player.alive && this.inventory.count('coins') >= MRT_FARE;
    this.bus.emit('warm-mrt', canPreview ? this._nearestFree(station.x, station.y) : null);
  }

  previewFerry(landing) {
    const destination = landing?.destination;
    const canPreview = landing?.def?.type === 'ferry' && destination && this.player.alive;
    this.bus.emit('warm-ferry', canPreview ? this._nearestFree(destination.x, destination.y) : null);
  }

  _nearestFree(x, y) {
    if (this.world.inBounds(x, y) && !this.world.isBlocked(x, y)) return { x, y };
    for (let r = 1; r <= 5; r++) {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        const nx = x + dx, ny = y + dy;
        if (this.world.inBounds(nx, ny) && !this.world.isBlocked(nx, ny)) return { x: nx, y: ny };
      }
    }
    return null;
  }

  _travelArrived() {
    // The camera uses the glide position, which normally catches up on the next player update.
    const p = this.player;
    p.fx = p.x;
    p.fy = p.y;
    this.bus.emit('travel-arrived');
  }

  travelTo(stationId, hop = false) {
    const st = this.world.station(stationId);
    if (!st) return false;
    if (st.access) return this.travelToTile(st);
    if (this.inventory.count('coins') < MRT_FARE) { this.msg(`You need ${MRT_FARE} coins for the MRT fare.`); return false; }
    const tile = this._nearestFree(st.x, st.y);
    if (!tile) { this.msg('That station is unreachable.'); return false; }
    this.bus.emit('warm-mrt', tile);
    this.inventory.remove('coins', MRT_FARE);
    // A ride you choose (the world map, a station's gates) ends "the best you
    // can": it used to ride you straight back. Plain auto gather carries on where
    // you land, as it always has. A hop planned by automatic travel is part
    // of that trip and can carry on with the action it was taking you to.
    if (!hop) {
      this.autoGatherBest = null;
      if (this._autoLife?.fieldFind) this.toggleAutoGather(false);
      if (this._autoLife?.picks) this._autoLife = null;
    }
    const p = this.player;
    p.stopNow(); p.clearAction();
    p.x = p.tx = tile.x; p.y = p.ty = tile.y; p.progress = 0; p.moving = false; p.path = [];
    this.msg(`You take the MRT to ${st.name}.`, 'system');
    this.bus.emit('sfx', 'travel:mrt');
    this.updateRegion(st.id);
    if (!this._autoTrip) this.ui?.closeModal();   // a ride you chose closes the map; an auto trip doesn't (_autoRun)
    this._travelArrived();
    this.spawnSparkle(p, '#8fd6ff', 14);
    if (!hop && !this._autoTrip && !this.backgroundProgress) this.bus.emit('passenger-arrived', st);
    return true;
  }

  boardFerry(landing) {
    if (!this.player.alive || !landing?.destination || chebyshev(this.player.x, this.player.y, landing.x, landing.y) > 1) return false;
    const tile = this._nearestFree(landing.destination.x, landing.destination.y);
    if (!tile) { this.msg('This ferry landing is closed.'); return false; }
    this.bus.emit('warm-ferry', tile);
    const p = this.player;
    p.stopNow(); p.clearAction();
    p.x = p.tx = tile.x; p.y = p.ty = tile.y; p.progress = 0; p.moving = false; p.path = [];
    this.msg(`You take the ferry to ${landing.destination.name}.`, 'system');
    this.bus.emit('sfx', 'travel:ferry');
    this.updateRegion();
    this._travelArrived();
    return true;
  }

  // ---------------- Hover (per frame) ----------------
  // ---------------- Interact target ----------------
  // A deliberate tap sets the Interact target. Otherwise the button finds
  // and labels the nearest thing as the player moves.
  selectedWorldTarget() {
    const selection = this.worldSelection;
    if (!selection) return null;
    const { ref, kind } = selection;
    const p = this.player;
    // Event bosses can be removed from the roster without dying. Recheck
    // membership only on a fresh tick, never for each paint or HUD label.
    const missing = selection.locked && selection.tick !== this.tickCount && !this.nearbyNpcs().includes(ref);
    if (selection.locked) selection.tick = this.tickCount;
    if (!p.alive || chebyshev(p.x, p.y, ref.x, ref.y) > 12
        || (selection.locked && (missing || !this._targetControls(selection.mouse)?.lockBoss || !ref.attackable || ref.ally || ref.temporaryAlly))
        || (kind === 'npc' ? !ref.alive : ref.depleted || this.world.objectAt(ref.x, ref.y) !== ref)) {
      this.worldSelection = null;
      return null;
    }
    return selection;
  }

  _pulseAction(target) {
    this.actionPulse = { ...target, at: this.playMs };
    if (!this.worldSelection?.locked || target.ref !== this.worldSelection.ref) this.worldSelection = null;
    else this.worldSelection.at = this.playMs;
    this.ui?.onDirectInput?.();
  }

  _actionNpcs(x, y, reach) {
    // Keep the original search limit for unusual ranges or a teleport
    // where the player's drawn position has yet to follow the tile.
    const p = this.player;
    if (!(reach >= 0 && reach + chebyshev(x, y, Math.round(p.x), Math.round(p.y)) <= NEAR_RADIUS)) return this.nearbyNpcs();
    return this._npcIndex.sync().actionNpcs(x, y, reach);
  }

  _findInteract(range = null) {
    const p = this.player;
    if (!p.alive) return null;
    const selected = this.selectedWorldTarget();
    if (selected) return selected;
    const at = this.playerTile();
    const fx = p.facing?.dx || 0, fy = p.facing?.dy || 0;
    let best = null, bestScore = Infinity;
    const consider = (kind, ref, x, y, reach) => {
      const d = chebyshev(at.x, at.y, x, y);
      if (d > reach) return;
      // Nearest wins. Ties favour what you're facing, then NPCs over objects.
      const ahead = (Math.sign(x - at.x) === fx && Math.sign(y - at.y) === fy) ? -0.4 : 0;
      const pref = kind === 'npc' ? 0.1 : kind === 'sign' ? 0.65 : 0.2;
      const score = d + ahead + pref;
      if (score < bestScore) { bestScore = score; best = { kind, ref }; }
    };
    const fightReach = Math.max(2, range ?? this.attackRange());
    for (const n of this._actionNpcs(at.x, at.y, fightReach)) {
      if (!n.alive || n.ally) continue;   // mercenaries aren't interactable
      consider('npc', n, n.x, n.y, n.attackable ? fightReach : 2);
    }
    // Keep the sorted neighbours until the tile or scenery changes. Read
    // depletion live so the next action can use a newly replenished node.
    const w = this.world, box = this._interactBox;
    if (!box || box.x !== at.x || box.y !== at.y || box.objects !== w.objects || box.length !== w.objects.length || box.rev !== w._objRev) {
      this._interactObjs = w.objectsIn(at.x - 2, at.y - 2, at.x + 2, at.y + 2, this._interactObjs);
      this._interactBox = { x: at.x, y: at.y, objects: w.objects, length: w.objects.length, rev: w._objRev };
    }
    for (const o of this._interactObjs) {
      if (o.siege?.active) continue;
      if (o.sign) consider('sign', o, o.x, o.y, 1);
      if (!o.def.verb || (o.depleted && (o.def.type === 'tree' || o.def.type === 'rock'))) continue;
      consider('obj', o, o.x, o.y, 2);
    }
    return best;
  }

  _interactLabel(t) {
    if (!t) return null;
    if (t.kind === 'sign') return ['Read', 'Signpost'];
    if (t.kind === 'npc') {
      const n = t.ref;
      if (n.attackable) {
        // The portrait identifies the foe. Interact keeps a short action label.
        // On touch screens this button steps aside when the big Attack button
        // would go for this foe. A tap explicitly selects it for both controls.
        const a = this.player.action, cur = a?.type === 'attack' && a.npc?.alive ? a.npc : null;
        const attackUsesAnother = t !== this.worldSelection && (cur || this.nearestFoe()) !== n;
        return ['Attack', '', null, false, attackUsesAnother];
      }
      if (n.def.role === 'shop') return ['Trade with', n.name];
      if (n.def.role === 'bank') return ['Bank', n.name];
      if (n.def.role === 'mark') return ['Pickpocket', n.name];
      return ['Talk to', n.name];
    }
    const d = t.ref.def;
    // Gathering spots say which skill they use, and warn when you're too low.
    if (d.skill && d.level && this.skills.level(d.skill) < d.level) {
      const sk = SKILLS.find((x) => x.id === d.skill);
      return [d.verb, `${d.name} (needs ${sk ? sk.name : d.skill} ${d.level})`, d.skill, true];
    }
    return [d.verb, d.name, d.skill || null, false];
  }

  /** P: pickpocket the nearest townsperson (the old right-click option). */
  pickpocketNearest() {
    const at = this.playerTile();
    let best = null, bd = Infinity;
    for (const n of this._actionNpcs(at.x, at.y, 2)) {
      if (!n.alive || n.attackable || !n.def.role || n.def.moral) continue;
      const d = chebyshev(at.x, at.y, n.x, n.y);
      if (d <= 2 && d < bd) { bd = d; best = n; }
    }
    if (!best) { this.msg('There is nobody close enough to pickpocket.', 'system'); return; }
    this.startPickpocket(best);
  }

  // ---------------- MOBA-style attack and skill buttons ----------------
  /** The foe the Attack button (or a skill) should go for: whatever is hunting
   *  you first, then the nearest. With `dir` (a unit vector from a dragged
   *  skill), only foes inside a 60° cone that way count, nearest to the line
   *  first. Story bosses are left alone unless they're already on you. */
  nearestFoe(dir = null, reach = 10) {
    const p = this.player;
    let best = null, bestScore = Infinity;
    for (const n of this._actionNpcs(p.fx, p.fy, reach)) {
      if (!n.alive || !n.attackable || n.ally || n.temporaryAlly || n.hp <= 0) continue;
      if (n.def.fixed && n.target !== p && p.action?.npc !== n) continue;
      const dx = n.x - p.fx, dy = n.y - p.fy;
      if (Math.abs(dx) > reach || Math.abs(dy) > reach) continue;
      const d = Math.hypot(dx, dy);
      if (d > reach) continue;
      let score = d - (n.target === p ? 3 : 0);
      if (dir) {
        const cos = d ? (dx * dir.x + dy * dir.y) / d : 1;
        if (cos < 0.5) continue;
        score = d * (2 - cos);
      }
      if (score < bestScore) { bestScore = score; best = n; }
    }
    return best;
  }

  _hasSelectedEnemy() {
    const npc = this.worldSelection?.kind === 'npc' && this.worldSelection.ref;
    return !!(npc?.attackable && !npc.ally && !npc.temporaryAlly);
  }

  // An explicit selection takes priority over the enemy already being fought.
  // A failed pick must not spend the skill on a different enemy.
  _pickedFoe() {
    if (this.worldSelection?.kind !== 'npc') return null;
    const npc = this.selectedWorldTarget()?.ref;
    if (!npc || !npc.attackable || npc.ally || npc.temporaryAlly) {
      this.msg(npc ? 'Choose an enemy to attack.' : 'That target is no longer in reach. Choose another enemy.', 'system');
      return false;
    }
    return npc;
  }

  previewAttack(drag, previous = null) {
    return worldAttackAim(this, drag, previous);
  }

  // Changing a basic lock never interrupts a committed spell, transfers
  // a queued strike, or resets the wait for the next weapon swing.
  lockAttack(aim) {
    if (!validAttackPick(this, aim)) return false;
    const foe = aim.foe, a = this.player.action;
    if (a?.type === 'attack' && a.npc !== foe && (this.casting || this.queuedAbility?.targeted || this._queuedAbilityArm?.targeted)) {
      a.resumeLock = foe;
      a.pickedAttack = true;
      this._pulseAction({ kind: 'npc', ref: foe });
      return true;
    }
    if (!this._pickBasicTarget(foe)) return false;
    this._pulseAction({ kind: 'npc', ref: foe });
    this._combatBeat(0);
    return true;
  }

  _pickBasicTarget(foe) {
    const p = this.player;
    if (!withinReach(p, foe, this.attackRange()) || !this.hasNpc(foe)) return false;
    if (foe !== p.target && !this.attackNpc(foe, { swingNow: false, manualLock: true })) return false;
    if (p.action?.npc !== foe) return false;
    this._markCombatLock(foe);
    p.action.resumeLock = null;
    p.action.pickedAttack = true;
    if (this.autoBattle) {
      this._autoFight = this._autoResume = null;
      this._autoLast = foe;
    }
    return true;
  }

  // A fight starts deliberately. Keep the lock in weapon range without
  // issuing a walk, spending skills, or starting the Auto Battle routine.
  _markCombatLock(npc) {
    const p = this.player, a = p.action;
    if (!p.combatLock || this.autoBattle || this.arenaDuel || this.autoQuest || a?.type !== 'attack' || a.npc !== npc) return;
    a.combatLock = true;
    if (withinReach(p, npc, this.attackRange())) a.inReach = true;
    this._lockSearch = null;
  }

  _loseCombatLock() {
    const p = this.player;
    const resume = p.action?.resumeLock;
    p.clearAction();
    if (this.queuedAbility?.targeted || this._queuedAbilityArm?.targeted) this.cancelQueuedAbility();
    if (this.casting) this._cancelCast();
    this._lockSearch = { until: this.playMs + 3000, next: this.playMs, resume };
  }

  // A manual shot can go elsewhere without moving the basic attack lock.
  // Keep the strike's own target until its cast actually resolves.
  _resumeCombatLock() {
    const p = this.player, a = p.action;
    if (this.casting || this.queuedAbility?.targeted || this._queuedAbilityArm?.targeted) return;
    const original = a.resumeLock;
    a.resumeLock = null;
    if (a.pickedAttack) { this._pickBasicTarget(original); return; }
    if (a.combatLock && !this.autoBattle && withinReach(p, original, this.attackRange()) && this.hasNpc(original)) {
      this.attackNpc(original, { swingNow: false, manualLock: true });
    }
  }

  _advanceCombatLock() {
    const p = this.player, a = p.action;
    if (!p.alive || !p.combatLock || this.autoBattle || this.autoQuest || this.arenaDuel ||
        this._fleeing || this._retreatingFromAutoBattle || this._autoLife || this.backgroundProgress ||
        this.story?.scene || this.photoMode || (a && !a.combatLock) || (!a && p.path.length)) {
      this._lockSearch = null;
      if (a?.combatLock) a.combatLock = false;
      return;
    }
    const reach = this.attackRange();
    if (a?.combatLock) {
      // A deliberate Attack on a distant foe may still approach it once.
      const present = a.npc?.alive && this.hasNpc(a.npc);
      if (present && withinReach(p, a.npc, reach)) a.inReach = true;
      else if (!present || (a.inReach && !this.attackHeld)) this._loseCombatLock();
      else return;
    }
    const search = this._lockSearch;
    if (search && this.playMs >= search.until) { this._lockSearch = null; return; }
    if (this.ui?.modal || this.aim?.skill || this.playerStun > 0 || this.casting || p.quickStep) return;
    if (this.worldSelection) {
      const pick = this.selectedWorldTarget();
      if (!pick || pick.kind !== 'npc' || !withinReach(p, pick.ref, reach) || !this.hasNpc(pick.ref)) return;
      if (pick.ref !== p.target) this.attackNpc(pick.ref, { swingNow: false, manualLock: true });
      return;
    }
    if (!search || p.action) return;
    if (this.playMs < search.next) return;
    search.next = this.playMs + 90;
    const foe = withinReach(p, search.resume, reach) && this.hasNpc(search.resume)
      ? search.resume : worldFoe(this, reach, null, null, 0, true);
    if (foe) this.attackNpc(foe, { swingNow: false, manualLock: true });
  }

  /** Attack button: lock onto the best foe (keeping the current one if it's
   *  still alive, unless a direction was given) and fight it. */
  attackNearest(dir = null) {
    const a = this.player.action;
    const cur = a && a.type === 'attack' && a.npc && a.npc.alive ? a.npc : null;
    const picked = dir ? null : this._pickedFoe();
    if (picked === false) { this.attackHeld = false; return false; }
    const lock = this.player.combatLock && !this.autoBattle && !this.arenaDuel;
    const foe = picked || (!dir && cur) || (lock && worldFoe(this, this.attackRange(), dir)) || this.nearestFoe(dir);
    if (!foe) {
      if (lock && !a && !this._autoLife && !this.autoQuest && !this._lockSearch) {
        this._lockSearch = { until: this.playMs + 5000, next: this.playMs };
      }
      if (!this._noFoeSaid) this.msg(this._lockSearch ? 'Looking for an enemy in range for 5 seconds.' : 'No enemies nearby.', 'system');
      this._noFoeSaid = true;
      return false;
    }
    this._noFoeSaid = false;
    if (picked || foe !== cur || !this.worldSelection) this._pulseAction({ kind: 'npc', ref: foe });
    if (foe === cur) { this._markCombatLock(foe); return true; }
    return this.attackNpc(foe, { manualLock: true });
  }

  /** Next target (the round button by Attack, or Tab): switch to the next
   *  closest enemy within reach. Repeated presses step through every foe in
   *  reach, nearest first, before coming back round; a pause of a few seconds
   *  starts the round again from the nearest. Returns the new target. */
  nextTarget() {
    const p = this.player;
    if (!p.alive) return null;
    const a = p.action;
    const cur = a && a.type === 'attack' && a.npc && a.npc.alive ? a.npc : null;
    const dist = (n) => Math.hypot(n.x - p.fx, n.y - p.fy);
    const foes = this._actionNpcs(p.fx, p.fy, 10).filter((n) => n.alive && n.attackable && !n.ally && !n.temporaryAlly
      && !(n.def.fixed && n.target !== p && n !== cur) && dist(n) <= 10).sort((x, y) => dist(x) - dist(y));
    if (!foes.length) { this.msg('No enemies nearby.', 'system'); return null; }
    if (!this._cycle || this.playMs - this._cycle.at > 4000) this._cycle = { seen: new Set() };
    this._cycle.at = this.playMs;
    if (cur) this._cycle.seen.add(cur);
    let next = foes.find((n) => n !== cur && !this._cycle.seen.has(n));
    if (!next) {   // every foe in reach has had a turn: round again from the nearest
      this._cycle.seen = new Set(cur ? [cur] : []);
      next = foes.find((n) => n !== cur) || foes[0];
    }
    this._cycle.seen.add(next);
    this._pulseAction({ kind: 'npc', ref: next });
    if (next !== cur) this.attackNpc(next, { manualLock: true });
    if (this.autoBattle) { this._autoLast = next; this._autoFight = null; }   // auto battle keeps fighting the one you picked
    return next;
  }

  /** A skill button: attack skills go for the foe it was aimed at (or the
   *  current / nearest foe on a tap), then the skill is readied or fired. */
  useSkillAt(id, dir = null, pressedTarget = null) {
    const ab = ABILITY_BY_ID[id];
    if (!ab || !this._canUseClassTechnique(ab, true)) return;
    if (!dir && (this.queuedAbility?.id === id || this._queuedAbilityArm?.id === id)) { this.cancelQueuedAbility(); return; }
    // Hover updates may have cleared a distant or defeated pick since pointerdown.
    if (pressedTarget && !this.worldSelection && (!pressedTarget.alive || this.player.action?.npc !== pressedTarget)) {
      this.msg('That target is no longer available. Choose another enemy.', 'system');
      return;
    }
    let switched = false;
    this._aimSpot = null;   // a tap or a plain aim: no spot (see aimSkillAt)
    if ((ab.kind === 'attack' || (ab.strike && (dir || this._hasSelectedEnemy()))) && this.player.alive) {
      const a = this.player.action;
      const cur = a && a.type === 'attack' && a.npc && a.npc.alive ? a.npc : null;
      const picked = dir ? null : this._pickedFoe();
      if (picked === false) return;
      const foe = dir ? this.nearestFoe(dir) : (picked || cur || this.nearestFoe());
      if (foe && foe !== cur) {
        switched = this.attackNpc(foe, { swingNow: false, manualLock: true });
        if (!switched) return;
        this.cancelQueuedAbility();
      }
      if (foe && (picked || dir)) this._pulseAction({ kind: 'npc', ref: foe });
    }
    this.requestAbility(ab);
    if (switched) this._combatBeat(0);
  }

  /** Holding the Attack button: when the foe falls, move straight on to the next. */
  _holdAttack() {
    if (!this.attackHeld || !this.player.alive) return;
    const a = this.player.action;
    if (a && a.type === 'attack' && a.npc && a.npc.alive) return;
    if (this.playMs < (this._holdRetryAt || 0)) return;
    if (!this.attackNearest()) this._holdRetryAt = this.playMs + 250;
  }

  /** Interact button / E: act on the nearest thing around you. */
  interact() {
    const t = this._findInteract();
    if (!t) { this.msg('There is nothing to interact with here.', 'system'); return; }
    this._pulseAction(t);
    if (t.kind === 'npc') this.defaultNpcAction(t.ref);
    else if (t.kind === 'sign') this.ui?.openWayfinding?.(t.ref);
    else this.defaultObjectAction(t.ref);
  }

  // Reuse only the stationary HUD preview. An actual press always picks from
  // live state, and explicit selections still check range and expiry every frame.
  _samePrompt(index, range) {
    const c = this._prompt, p = this.player, w = this.world, box = this._interactBox;
    if (!c || c.ui !== this.ui || c.tick !== this.tickCount || c.index !== index ||
        !index.actionBox || c.actions !== index.actionBox || c.roster !== index.revision || c.actors !== index.interactionRevision ||
        c.x !== p.x || c.y !== p.y || c.fx !== p.fx || c.fy !== p.fy ||
        c.dx !== p.facing?.dx || c.dy !== p.facing?.dy || c.range !== range ||
        c.action !== p.action?.type || c.foe !== p.action?.npc ||
        c.def !== this.interactTarget?.ref?.def || (c.skill && c.level !== this.skills.level(c.skill)) ||
        !box || c.box !== box || box.objects !== w.objects || box.length !== w.objects.length || box.rev !== w._objRev) return false;
    // A rock can regrow or deplete without a scenery revision.
    for (let i = 0; i < this._interactObjs.length; i++) {
      if (this._interactObjs[i].depleted !== c.depleted[i]) return false;
    }
    return true;
  }

  updateHover(frame = false) {
    if (!this.ui) return;
    const p = this.player;
    const index = frame && p.alive && !p.moving && !this.worldSelection &&
      Math.abs(p.fx - p.x) <= 1 && Math.abs(p.fy - p.y) <= 1 ? this._npcIndex.sync() : null;
    const reusable = index && !index.duplicates && !index.foreign.length;
    const range = reusable ? this.attackRange() : null;
    if (reusable && this._samePrompt(index, range)) return;
    const t = this._findInteract(range);
    this.interactTarget = t;
    this.hover = t?.kind === 'npc' ? { npc: t.ref } : t?.kind === 'obj' || t?.kind === 'sign' ? { obj: t.ref } : null;
    const label = this._interactLabel(t);
    if (reusable && range <= NEAR_RADIUS && this._interactBox) {
      const def = t?.ref?.def;
      const skill = t?.kind === 'obj' && def.level && def.skill;
      const depleted = this._prompt?.depleted || [];
      for (let i = 0; i < this._interactObjs.length; i++) depleted[i] = this._interactObjs[i].depleted;
      this._prompt = {
        ui: this.ui, tick: this.tickCount, index, actions: index.actionBox, roster: index.revision, actors: index.interactionRevision,
        x: p.x, y: p.y, fx: p.fx, fy: p.fy, dx: p.facing?.dx, dy: p.facing?.dy, range,
        action: p.action?.type, foe: p.action?.npc, def, skill, level: skill && this.skills.level(skill),
        box: this._interactBox, depleted,
      };
    } else this._prompt = null;
    if (label) this.ui.setHoverText(label[0], label[1]);
    else this.ui.setHoverText('');
    this.ui.setInteractLabel?.(label);
  }

  // ---------------- Input entrypoints ----------------
  /** Match the upright picture on either side of its tile, or above where the
   *  old one-row allowance ends. Closer pictures cover the ones behind them. */
  _projectedWorldTarget(x, y, tx, ty, near, contacts = null) {
    if (this.camera.view3d) return this.camera.view3d.pick(x, y, contacts);
    const world = this.world, cam = this.camera, pj = cam.proj();
    const art = {};
    let picked, front = -Infinity, nearest = Infinity;
    const hitDistance = (cx, cy, row, w, h, foot, rise = 0, kind, ref) => {
      const p = cam.worldToScreen(cx, row);
      const scale = cam.zoom * (pj ? rowScaleRel(pj, row - cam.cy) : 1);
      const bottom = p.y + (cy + foot - row) * scale * (1 + rise);
      const across = Math.abs(x - p.x);
      if (contacts) {
        // CSS pixels keep tiny fish and nodes easy to tap at any zoom.
        // Preserve the exact mouse bounds and the actual tilted art centre.
        const hw = w * scale / 2, hh = h * scale * (1 + rise) / 2;
        const vertical = Math.abs(y - bottom + hh);
        if (across > Math.max(hw + 3, 22) || vertical > Math.max(hh + 3, 22)) return Infinity;
        if (kind) contacts.push({ kind, ref, score: Math.hypot(across / Math.max(hw, 22), vertical / Math.max(hh, 22)) });
        return across;
      }
      return across > w * scale / 2 || y < bottom - h * scale * (1 + rise) || y > bottom ? Infinity : across;
    };
    const hit = (kind, ref, cx, cy, row, depth, w, h, foot, rise = 0) => {
      const across = hitDistance(cx, cy, row, w, h, foot, rise, kind, ref);
      if (across === Infinity) return;
      if (depth < front || (depth === front && across >= nearest)) return;
      picked = { kind, ref }; front = depth; nearest = across;
    };
    const objectHit = (o, outside = false) => {
      if ((!o.def.verb && !o.siege?.active) || o.depleted) return;
      const fit = worldArtMax(o, this.playMs);
      if (!fit && !contacts) return;
      const [mw, mh, mf] = fit || [TILE, TILE, TILE / 2];
      const columns = o.def.footprint?.[0] || 1;
      const cx = (o.x + columns / 2) * TILE;
      const lift = o.def.footprint ? 0 : tileLift(world.relief, o.x, o.y);
      const cy = (o.y + .5) * TILE - lift, depth = (o.y + (o.def.overhead ? .9 : .4)) * TILE;
      const rise = (o.def.footprint ? .08 : o.def.type === 'tree' ? .05 : 0) * (pj?.tilt || 0);
      const row = depth + 12 - lift;
      // Check maximum bounds before asking for art at an off-screen stop.
      if (outside && hitDistance(cx, cy, row, mw, mh, mf, rise) === Infinity) return;
      const box = fit && worldArtBox(o, this.playMs, art, true);
      hit('obj', o, cx + (box?.offsetX || 0), cy, row, depth, box?.w ?? mw, box?.h ?? Math.min(mh, mw * 2), box?.foot ?? mf, rise);
    };
    const left = tx - 5, top = ty - 2, right = tx + 3, bottom = ty + 6;
    for (const o of world.objectsIn(left, top, right, bottom)) objectHit(o);
    // Perspective can put the crown over a ground row many tiles away. Look
    // up only the few monuments out of the normal neighbourhood.
    for (const o of this.townMonuments || []) {
      if (o.x < left || o.x > right || o.y < top || o.y > bottom) objectHit(o);
    }
    for (const st of world.stations || []) {
      if (st.x >= left && st.x <= right && st.y >= top && st.y <= bottom) continue;
      const o = world.objectAt(st.x, st.y);
      if (o?.def.type === 'transport') objectHit(o, true);
    }
    for (const n of near) {
      if (!n.alive || n.ally || n.temporaryAlly || n.siegeBuilding) continue;
      const size = worldCreatureScale(n.def);
      if (Math.abs(n.x - tx) > 2 + size * 2 || Math.abs(n.y - ty) > 2 + size * 2) continue;
      const c = n.renderCenter(), off = n.renderOffset?.();
      const pose = creatureCastArt(n.artId || n.npcId, n.def, art);
      const w = pose ? pose.img.naturalWidth * pose.fit : n.attackable ? 44 : 36;
      const h = pose ? pose.img.naturalHeight * pose.fit : n.attackable ? 34 : 40;
      hit('npc', n, c.x + (off?.x || 0), c.y - 2 - creatureRise(n.def, size) + (off?.y || 0), c.y + 12, c.y + (c.lift || 0),
        w * size, h * size, (n.attackable ? 13.5 : 15) * size);
    }
    return picked;
  }

  _targetControls(mouse) {
    return mouse && this.computerControls ? this.computerControls : this.touchControls;
  }

  // The footprint and the painted roof represent the same combat target.
  // When a street falls, its scenery resumes its ordinary View action.
  _raidPick(pick) {
    const building = pick?.kind === 'obj' && pick.ref.siege?.target;
    return building?.alive && building.hp > 0 ? { kind: 'npc', ref: building } : pick;
  }

  // A target menu may outlive a creature or resource. Never apply the old
  // button to a different object that has since occupied the same tile.
  selectTouchTarget(pick, mouse = false) {
    const { kind, ref } = this._raidPick(pick);
    if (!this.player.alive || this.ui?.modal || chebyshev(this.player.x, this.player.y, ref.x, ref.y) > 12) return false;
    if (kind === 'npc') {
      if (!ref.alive || ref.ally || ref.temporaryAlly || !this.nearbyNpcs().includes(ref)) return false;
    } else if (kind !== 'obj' || !ref.def.verb || ref.depleted || this.world.objectAt(ref.x, ref.y) !== ref) return false;
    const locked = !!(this._targetControls(mouse)?.lockBoss && kind === 'npc' && ref.attackable && (ref.def.boss || ref.worldBoss));
    const whileSteering = !this._driving && Math.hypot(this.moveInput.x, this.moveInput.y) >= STICK_DEAD;
    this.worldSelection = { kind, ref, locked, at: this.playMs, whileSteering };
    if (ref.siegeBuilding) focusBuilding(this, ref);
    if (mouse) this.worldSelection.mouse = true;
    this.actionPulse = null;
    this.updateHover();
    this.ui?.onDirectInput?.();
    this.ui?.haptics?.play('press');
    return true;
  }

  // Selection is separate from activation. A second thumb can pick a target
  // without taking control from the stick or immediately attacking it.
  onLeftClick(x, y, touch = false, mouse = false) {
    this.ui?.hideContextMenu?.();
    if (!Number.isFinite(x) || !Number.isFinite(y) || this.ui?.modal || !this.player.alive) return;
    const steering = this._driving || Math.hypot(this.moveInput.x, this.moveInput.y) >= STICK_DEAD;
    if (steering && !touch && !mouse) return;
    this.ui?.onDirectInput?.();
    // A mouse press in empty space can turn into a camera drag. Defer
    // deselection until release, including a drag that starts above the horizon.
    const look = mouse && this.ui?.touchTargeting?.begin && this.computerControls?.freeLook !== false &&
      this.input?.cameraGesture?.();
    if (!steering) {
      if (!look) {
        this.worldSelection = null;
        this.actionPulse = null;
      }
      if (!this.pvpScene && !this.photoMode && !this.arenaDuel) {
        const view = this.camera.view3d;
        if (view?.serveAt?.(x, y) || view?.activityAt?.(x, y, mouse)) return;
      }
      if (this.ui?.readWayfindingAt?.(x, y, true) || this.ui?.modal) return;
    }
    const { x: tx, y: ty } = this.camera.screenToTile(x, y, this.world.relief);
    if (!look && !this.world.inBounds(tx, ty) && !this.camera.view3d?.pick(x, y)) {
      if (!steering) this.ui?.readWayfindingAt?.(x, y);
      return;
    }
    if ((touch || mouse) && this.ui?.touchTargeting?.begin) {
      this.ui.touchTargeting.begin(x, y, tx, ty, steering, mouse);
      return;
    }
    const near = this.nearbyNpcs();
    const at = (row) => {
      if (!this.world.inBounds(tx, row)) return null;
      const npc = near.find((n) => n.alive && !n.ally && !n.temporaryAlly && n.x === tx && n.y === row);
      if (npc) return { kind: 'npc', ref: npc };
      const obj = this.world.objectAt(tx, row);
      return (obj?.def.verb || obj?.siege?.active) && !obj.depleted ? { kind: 'obj', ref: obj } : null;
    };
    // Give occupied tiles the direct tap. Painted overlap (and the old
    // neighbouring-row allowance for procedural art) also counts on open tiles.
    const picked = this._raidPick(this.camera.view3d
      ? this.camera.view3d.pick(x, y) || at(ty)
      : at(ty) || this._projectedWorldTarget(x, y, tx, ty, near) || at(ty + 1));
    if (picked) {
      this.worldSelection = { ...picked, at: this.playMs, whileSteering: steering && !this._driving };
      if (picked.ref.siegeBuilding) focusBuilding(this, picked.ref);
      this.actionPulse = null;
      if (touch && this.selectedWorldTarget()) {
        this.updateHover();
        this.ui?.haptics?.play('press');
      }
      return;
    }
    if (steering) return;
    // The larger touch target still helps on open ground around a sign, but
    // yields to the shopkeeper or workbench the player actually tapped.
    if (this.ui?.readWayfindingAt?.(x, y) || !touch) return;
    this.walkOnTap(tx, ty);
  }

  walkOnTap(tx, ty, mouse = false) {
    if (!this.world.inBounds(tx, ty)) return;
    if (!this._targetControls(mouse)?.tapToMove || !this.player.alive || this.ui?.modal || this._driving ||
        Math.hypot(this.moveInput.x, this.moveInput.y) >= STICK_DEAD) return;
    const near = this.nearbyNpcs();
    if (this.playerStun > 0 || this.playerRoot > 0 || this._dodging || this._classStepActive()
        || this.world.isBlocked(tx, ty) || this.world.objectAt(tx, ty)
        || near.some(n => n.alive && n.x === tx && n.y === ty)) return false;
    // A screen tap can only start a direct, local walk. Never spend money
    // on a ferry or route to a neighbouring tile on an inaccessible shore.
    const path = findPath(this.pathCfg(), this.playerTile(), { x: tx, y: ty }, { maxNodes: 1200 });
    if (!path.length) {
      if (tx === this.player.x && ty === this.player.y) {
        // Tap at your feet to stop a route. Leave combat and work untouched.
        if (this.player.path === this._manualWalk) this.cancelManualTravel();
        return;
      }
      return false;
    }
    this._stopAutoBattleForMove();
    if (this._autoLife?.fieldFind) this.toggleAutoGather(false);
    this._autoLife = null;
    this.autoGatherBest = null;
    this._startWalk(path);
    this.ui?.haptics?.play('press');
    return true;
  }
  // Right-clicking a monster offers Examine, which opens its Monster Codex entry.
  onRightClick(x, y) { this.ui?.hideContextMenu(); if (x !== undefined) this.ui?.worldRightClick?.(x, y); }
}
