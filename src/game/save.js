import { readRaidTreasury } from './raidTreasury.js';
import { restoreIslandLife } from './islandlife.js';
import { readNeighbourhoods } from '../data/townProjects.js';
import { MAX_SP } from './skillTiming.js';
import { AWAKEN_LEVEL } from '../data/awakenings.js';
import { readAwakening, resetAwakening } from './awakenings.js';
import { resetManualCombo } from './manualCombos.js';
import { loadFirstJourney } from './firstjourney.js';
import { readGuide } from './newcomer.js';
import { readPassport, readPhonePins } from './passport.js';
import { readHunterGoal } from './hunterGuide.js';
import { readGames } from './neighbourhoodGames.js';
import { readMutations } from './skillMutations.js';
import { readSiegeRuins } from './siege.js';
import { readSettlementMemory } from './settlementMemory.js';
import { readExpeditions } from './expeditions.js';
import { raidSupplyState } from './raidSupplies.js';
import { readOverseasQuests } from './overseasQuests.js';
import { changeCountry, readOverseasVisits, savedVisits } from './overseasTravel.js';
import { readCraftingProject, readSavedCraftingProject } from './craftingtracker.js';
import { readTrip } from './tripplanner.js';
import { LANDMARK_LIMIT, readDestinations, readLandmarks } from './destinations.js';
import { readBankKits } from './bankkits.js';
import { readLoadouts } from './loadouts.js';
import { readAutoSkillOff, serializeAutoSkillOff } from './autoSkillPrefs.js';
import { normaliseCompanionCommand } from './mercenary.js';
import { roundsForClass } from './rounds.js';
import { readShortcutBindings } from '../data/keyboard.js';
import { readTargetPriority } from '../core/attackTarget.js';
import { readAppearance } from './appearance.js';
import { readPersonal } from './personal.js';
import { readTrophyExchange } from './bossexchange.js';
import { readFieldRecords } from './fieldrecords.js';
import { syncFieldSites } from './fieldweather.js';
import { resetWeatherChanges } from './weatherChanges.js';
import { captureGatherRound, captureResumeTask, readResumeTask } from './resumetask.js';
import { readQuestQueue } from './questOrder.js';
import { GATHER_RANGES } from './gatherarea.js';
import { PICK_SKILLS } from './skillguide.js';
import { activeLifeAuto } from './quickbar.js';
import { jobKey } from './autoprocess.js';
import { GATHER_SKILL } from './gathering.js';
import { POTIONS, CROP_BY_ID } from '../data/trades.js';
import { isCombatPotion } from './quickuse.js';
import { SAVE_KEY } from '../config.js';
import { ACCOUNT_OWNER_KEY, SYNC_KEY } from './accountsave.js';
import { workerUrl } from '../core/workerUrl.js';
import { readCheckpoint, forgetCheckpoint } from './saveJournal.js';
import { RAIL_BY_ID, STATION_BY_ID } from '../data/transport.js';
import { inArena, GATE_MODS } from './waves.js';
import { assignLegacyQuality } from './quality.js';
import { loadCulling } from './culling.js';
import { serializePlay, loadPlay } from './playbalance.js';
import { ensureHunterSnare } from './onboarding.js';
import { serializeLiving, loadLiving } from './living.js';
import { serializeKeep, loadKeep } from './bankkeep.js';
import { readSafety, readTraining, trainingSnapshot } from './training.js';
import { trimBlessings, starterBlessings } from './blessings.js';
import { classSpell } from '../data/magic.js';
import { vehiclePassive } from '../data/abilities.js';
import { geographicTile } from '../data/worldlayout.js';
import { legacyWaterId, OBJECTS } from '../data/objects.js';
import { TACKLE } from '../data/fishingWaters.js';
import { readLureWear } from './lureWear.js';
import { ITEMS } from '../data/items.js';
import { AWORTHY_WEAR_LEVEL } from '../data/aworthyEquipment.js';
import { NPCS } from '../data/npcs.js';
import { ARMOUR_FAMILY, CLASS_BY_ID, equivalentArmour, equivalentWeapon, isTome, noShieldMsg, tomeOnly } from '../data/classes.js';
import { agilityAsCombatXp, saveUsesLegacySkillXp, SKILL_XP_REVISION } from '../data/xp.js';
import { EQUIP_SLOTS } from './equipment.js';
import { migrateWeaponSave } from './weaponMigration.js';
import { gearBySlot, meetsReq } from './gear.js';
import { applyCarry, planCarry } from './carry.js';
import { readClassJobs } from './classquests.js';

const VERSION = 1;
const GEOGRAPHIC_LAYOUT = 'singapore';
const tackleChoice = (id) => typeof id === 'string' && Object.hasOwn(TACKLE, id) ? id : 'grub';
// An unreadable save is copied here before a new game replaces it, so a bug or
// a bad version check never destroys someone's progress for good.
export const BACKUP_KEY = SAVE_KEY + '-backup';
// A second slot, so an old backup doesn't stop a newer unreadable save being kept.
const BACKUP_KEYS = [BACKUP_KEY, BACKUP_KEY + '-2'];
// The save an import replaced, in a key of its own so imports never use up (or
// overwrite) the slots kept for unreadable saves. Each import replaces it.
export const IMPORT_BACKUP_KEY = SAVE_KEY + '-before-import';

// Set once the player deletes their save (or a save half-loaded): the page is
// about to reload, and the leave-the-page save must not write the old game back.
let savesSuppressed = false;
export function suppressSaves(on = true) {
  savesSuppressed = on;
  if (on) {
    cancelAutosave();
    stopWorker();
    uploadRecord = null;
  }
}
export function savesAreSuppressed() { return savesSuppressed; }

function storage() {
  try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch { return null; }
}

// A sleeping tab may miss storage events. Check the exact text it last wrote
// before each background save and once more before returning to normal play.
let backgroundSaves = null;
let foreground = null;
let openingText;
function storedText() {
  // null means the save was deleted. undefined means we cannot read storage.
  try { return storage()?.getItem(SAVE_KEY); } catch { return undefined; }
}

// Storage events may arrive after a suspended tab resumes. Guard the actual
// write too. Read the current value again even for a synchronous checkpoint.
function unchanged(raw) {
  if (backgroundSaves && !backgroundSaves.isCurrent(raw)) return false;
  if (!foreground || foreground.raw === raw) return true;
  suppressSaves();
  foreground.onImport();
  return false;
}

function acceptText(raw) {
  if (foreground) foreground.raw = raw;
  else if (openingText !== undefined) openingText = raw;
  if (backgroundSaves) backgroundSaves.raw = raw;
}

// Called only after sign-in has verified the account, before cloud
// comparison. A newer local write, delete, import, account switch or cloud
// acknowledgement invalidates the outstanding worker's journal entry.
export async function recoverAutosave(username, owns) {
  const owner = username?.toLowerCase();
  if (!owner || !owns() || typeof window === 'undefined' || !storedText()) return false;
  const row = await readCheckpoint(owner);
  if (!row || row.owner !== owner || !owns()) return false;
  const s = storage();
  try {
    if (!s || s.getItem(ACCOUNT_OWNER_KEY) !== owner) return false;
    if (!row.base || typeof row.raw !== 'string' || s.getItem(SAVE_KEY) !== row.base ||
        s.getItem(SYNC_KEY) !== row.sync) {
      void forgetCheckpoint(owner, row.id);
      return false;
    }
    const candidate = JSON.parse(row.raw);
    const before = JSON.parse(row.base);
    if (candidate?.version !== VERSION || !candidate.skills || !candidate.inventory || !candidate.player ||
        !Number.isSafeInteger(candidate.savedAt) || candidate.savedAt <= before.savedAt ||
        candidate.awayWork || before.awayWork || !owns() || s.getItem(SAVE_KEY) !== row.base ||
        s.getItem(SYNC_KEY) !== row.sync) return false;
    s.setItem(SAVE_KEY, row.raw);
    acceptText(row.raw);
    void forgetCheckpoint(owner, row.id);
    return true;
  } catch { return false; }
}

export function beginBackgroundSaves(onReplaced) {
  const guard = { raw: storedText(), isCurrent };
  backgroundSaves = guard;

  function isCurrent(raw = storedText()) {
    if (savesSuppressed || guard !== backgroundSaves) return false;
    if (raw === undefined || guard.raw === undefined || raw === guard.raw) return true;
    suppressSaves();
    onReplaced?.();
    return false;
  }

  function endBackgroundSaves() {
    const current = isCurrent();
    if (backgroundSaves === guard) backgroundSaves = null;
    return current;
  }
  endBackgroundSaves.isCurrent = isCurrent;
  endBackgroundSaves.matches = () => backgroundSaves === guard && guard.raw !== undefined && storedText() === guard.raw;
  return endBackgroundSaves;
}

export function hasSave() {
  return !!storage()?.getItem(SAVE_KEY);
}

// A destructive action must belong to the character open in this tab, even
// if a storage event from a second tab hasn't been delivered yet.
export function ownsCurrentSave(raw) {
  return !savesSuppressed && raw !== undefined && raw === storedText() && unchanged(raw);
}

export function clearSave() {
  cancelAutosave();
  stopWorker();
  uploadRecord = null;
  storage()?.removeItem(SAVE_KEY);
  acceptText(null);
}

// A live activity is separate from the optional "resume my trip" prompt.
// Never serialise callbacks, NPCs, recipes or reward amounts into an away job.
export function captureAwayWork(game) {
  if (game.world?.country) return;
  if (!game.awayEnabled || !game.backgroundEnabled || !game.player.alive || !game.jobClass ||
      game.pendingStyleChoice || game.pendingClassChoice || game.story?.scene || game.waves?.active ||
      game.worldEvents?.ownsTravel?.() || game._respawnAt) return;
  const a = game.player.action, job = game._autoLife;
  if (a?.obj?.worldEvent || a?.releaseCatch || a?.contest) return;
  const base = { v: 1, tick: Math.floor(game.tickAcc || 0) };
  if (game.trainingRetreat) return { ...base, kind: 'retreat' };
  if (game.trainingPlan?.active) return { ...base, kind: 'plan' };
  if (game.autoQuest && !game._autoBattleStoppedByMove) {
    const id = game.autoQuestPick();
    // A locked step must not fall through into an unrelated fight or batch.
    if (!id || (id !== 'slayer' && !game.canQueueQuest(id)) || game.questGuide(id).kind === 'none') return;
    const suggested = !game._chosenQuest();
    if (!suggested && !game.autoQuestQueue.length && game.quests[id]?.state === 'notStarted') return;
    return { ...base, kind: 'quest', id, ...(suggested ? { suggested: true } : {}) };
  }
  if (game.autoBattle) return { ...base, kind: 'battle' };
  // A Fieldwork trip stops at a bag count. Saving its node or tending
  // action as ordinary away work would turn that trip into an endless one.
  if (job?.fieldFind) return;
  const site = (obj) => ({ id: obj.objId, x: obj.x, y: obj.y });
  if (a?.type === 'firemake') {
    return { ...base, kind: 'fire', id: a.logId, all: !!a.all, limit: Number.isFinite(a.count) ? a.count : null };
  }
  if (a?.obj && ['smelt', 'smith', 'craft', 'cook', 'cookdish', 'recipe'].includes(a.type)) {
    return { ...base, kind: 'make', ...site(a.obj), key: jobKey(a), all: a.all || null,
      limit: Number.isFinite(a.limit) ? a.limit : null };
  }
  const active = game.autoGather && a?.obj && Object.hasOwn(GATHER_SKILL, a.type);
  if (active || (game.autoGather && (!a || a.type === 'attack') && job?.kind === 'gather')) {
    const target = active ? site(a.obj) : { id: job.objId };
    const work = { ...base, kind: 'gather', ...target, best: game.autoGatherBest || null };
    const round = captureGatherRound(game);
    if (round) work.area = round.area;
    if (a?.pickTicks) work.pickTicks = a.pickTicks;
    if (a?.type === 'fish') work.cast = a.castProgress || 0;
    if (a?.type === 'dive' && a.breath != null) {
      work.breath = a.breath;
      work.surface = a.surface || 0;
    }
    return work;
  }
  const skill = activeLifeAuto(game);
  if (skill) return { ...base, kind: 'life', skill, waiting: !a ? job?.kind : undefined };
  if (game.parenting?.auto) return { ...base, kind: 'care' };
}

export function snapshot(game) {
  return captureSnapshot(game, false);
}

// Recent trades are receipts, never instructions to add or remove items.
// Keep nested lines detached when exposing a snapshot or restoring an import.
function readTradeReceipts(data) {
  if (!data.tradeSeal || !Array.isArray(data.tradeReceipts)) return undefined;
  const lines = rows => rows.slice(0, 12).filter(row => row && typeof row.id === 'string' &&
    Object.hasOwn(ITEMS, row.id) && Number.isSafeInteger(row.qty) && row.qty > 0 &&
    (row.source === 'bag' || row.source === 'bank')).map(({ id, qty, source, q }) =>
      ({ id, qty, source, ...(typeof q === 'string' && q.length <= 16 ? { q } : {}) }));
  return data.tradeReceipts.slice(0, 3).filter(r => r && typeof r.id === 'string' &&
    Number.isSafeInteger(r.at) && typeof r.name === 'string' && Array.isArray(r.sent) &&
    Array.isArray(r.received) && (r.dest === 'bag' || r.dest === 'bank')).map(r => ({
      id: r.id.slice(0, 80), at: r.at, name: r.name.slice(0, 16), sent: lines(r.sent),
      received: lines(r.received), dest: r.dest,
    }));
}

// Only internal writes can borrow the detached slot arrays. An exported
// snapshot belongs to its caller and may be edited before being restored.
function captureSnapshot(game, reuseSlots) {
  // Singapore remains the boot map. Its pins, farms and player coordinates
  // must never be interpreted in another world's (much smaller) grid.
  const home = game._singapore;
  const map = home || game;
  // Saved while dead (closing the tab during the respawn wait): store the
  // respawn spot and full health, so reloading can't skip the trip back to town.
  const dead = !game.player.alive;
  const rp = game.world.respawnPoint;
  // Saved mid-run in the Endless Gate: the run isn't kept, so store the way back out.
  const at = home?.at ?? (game.waves?.active && game.waves.ret ? game.waves.ret : game.player);
  return {
    version: VERSION,
    worldLayout: map.world.layout === GEOGRAPHIC_LAYOUT ? GEOGRAPHIC_LAYOUT : undefined,
    savedAt: Date.now(),
    awayWork: home ? undefined : captureAwayWork(game),
    trainingPlan: game.trainingPlan ? trainingSnapshot(game) : undefined,
    trainingSafety: game.trainingSafety,
    firstJourney: game.firstJourney || undefined,
    neighbourhoods: game.neighbourhoods && readNeighbourhoods(game.neighbourhoods),
    passport: game.passport && readPassport(game.passport),
    neighbourhoodGames: game.neighbourhoodGames && readGames(game.neighbourhoodGames),
    siegeRuins: readSiegeRuins(game.siegeRuins),
    raidTreasury: readRaidTreasury(game.raidTreasury),
    settlementMemory: readSettlementMemory(game.settlementMemory, game.townRaid),
    expeditions: game.expeditions && readExpeditions(game.expeditions),
    raidSupplies: game.raidSupplies && raidSupplyState(game),
    overseasQuests: readOverseasQuests(game.overseasQuests),
    overseasVisits: savedVisits(game),
    phonePins: game.phonePins?.length ? readPhonePins(game.phonePins) : undefined,
    hunterGoal: game.hunterGoal ? { ...game.hunterGoal } : undefined,
    craftingProject: readCraftingProject(game.craftingProject) || undefined,
    tripStops: map.tripStops?.length ? readTrip(map.world, map.tripStops) : undefined,
    personalLandmarks: map.personalLandmarks?.length ? readLandmarks(map.world, map.personalLandmarks) : undefined,
    destinations: map.destinations?.favourites?.length || map.destinations?.recents?.length
      ? readDestinations(map.world, map.destinations) : undefined,
    appearance: game.appearance,
    personal: game.personal,
    trophyExchange: game.trophyExchange,
    fieldRecords: game.fieldRecords,
    lastRaincapSlot: game.lastRaincapSlot,
    weatherMarks: map.weatherMarks ? { ...map.weatherMarks } : undefined,
    islandLife: game.islandLife || undefined,
    resumeTask: home ? undefined : captureResumeTask(game) || undefined,
    player: {
      x: dead && !home ? rp.x : at.x,
      y: dead && !home ? rp.y : at.y,
      hp: dead ? game.maxHp() : game.player.hp,
      style: game.player.style,
      rangedStyle: game.player.rangedStyle,
      danceStyle: game.player.danceStyle,
      spell: game.player.spell,
      spellAuto: !!game.player.spellAuto,
      autoRetaliate: game.player.autoRetaliate,
      combatLock: game.player.combatLock !== false,
      targetPriority: readTargetPriority(game.player.targetPriority),
      name: game.player.name,
    },
    skills: game.skills.serialize(),
    skillXpRevision: SKILL_XP_REVISION,
    inventory: reuseSlots ? copySlots(game.inventory, game.inventory.slots) : game.inventory.serialize(),
    equipment: game.equipment.serialize(),
    bank: reuseSlots ? copySlots(game.bank, game.bank.items) : game.bank.serialize(),
    tradeSeal: game.tradeSeal,
    tradeReceipts: readTradeReceipts(game),
    quests: game.quests,
    primaryQuestId: game.primaryQuestId,
    autoQuestQueue: [...game.autoQuestQueue],
    achievements: [...game.achievements],
    totalKills: game.totalKills,
    bossKills: game.bossKills,
    zonesVisited: [...game.zonesVisited],
    seenRegions: game.cine ? [...game.cine.seenRegions] : [],   // regions whose grand title card has shown (cinematics.js)
    stationsFound: [...game.stationsFound],
    learning: game.learning.serialize(),
    kills: game.kills,
    slayer: game.slayer,
    shrine: game.shrine.serialize(),
    bounties: game.bounties,
    classJobs: game.classJobs,   // class jobs: the running one and each job's wait (classquests.js)
    culling: game.culling,
    karma: game.karma,
    moral: game.moral,
    living: serializeLiving(game),   // region reputation and remembered deeds (living.js)
    attrs: game.attrs,
    clue: game.clue,
    specEnergy: game.specEnergy,
    skillPoints: game.skillPoints,
    blessings: [...game.activePrayers],   // the equipped Blessings (blessings.js)
    prayerPoints: Math.round(game.prayerPoints * 100) / 100,   // Faith
    bossRecord: game.bossRecord,
    waveBest: game.waves?.best || 0,
    play: home ? { ...serializePlay(game), grave: home.grave } : serializePlay(game),
    waveBestByClass: game.waves?.bestByClass || {},
    waveMods: [...(game.waves?.mods || [])],
    collection: game.collection?.serialize(),
    pets: game.pets?.serialize(),
    parenting: game.parenting?.serialize(),
    lifePlay: game.lifePlay?.serialize(),
    gathering: game.gathering?.serialize(),   // daily skilling contracts (gathering.js)
    worldEvents: game.worldEvents?.serialize(),
    story: game.story?.serialize(),   // story chapters, lore pages, lore guardians (story.js)
    discovery: game.discovery?.serialize(),   // encyclopedia discoveries (discovery.js)
    bowQuiverGiven: !!game.bowQuiverGiven,   // the one-off quiver grant (game._giveBowQuiver)
    fisherTackleGiven: !!game.fisherTackleGiven,
    fishingTackle: tackleChoice(game.fishingTackle),
    lureWear: readLureWear(game, game.lureWear),
    inventoryTackle: true,
    splitRounds: true,   // both pistol and rifle stacks may now be held deliberately
    gunRoundsGiven: !!game.gunRoundsGiven,   // the one-off rounds for guns from before the ammo slot (rounds.js)
    playMs: Math.floor(game.playMs || 0),   // time played, shown when choosing between a cloud and a device save
    settings: { running: game.running, autoCfg: game.autoCfg, autoGather: game.autoGather && !game._autoLife?.fieldFind,
      gatherPicks: [...(game.gatherPicks || [])], knowledgeStrikes: game.knowledgeStrikes, minimalHud: !!game.minimalHud,
      gatherRanges: { ...game.gatherRanges }, lastGatherObjId: game.lastGatherObjId || null,
      autoUpgrade: { refine: game.autoUpgrade?.refine === true, enchant: game.autoUpgrade?.enchant === true },
      worldLabels: game.worldLabels || 'smart', tips: game.tipsOn !== false, tipsSeen: [...(game.tipsSeen || [])],
      colourBlind: !!game.colourBlind, reduceMotion: !!game.reduceMotion, screenShake: game.screenShake !== false, xpDisplay: game.xpDisplay || 'combined',
      tapClose: game.tapClose !== false, depthView: game.depthView !== false, cameraAngle: game.cameraAngle || 'deep',
      vibration: game.vibration !== false, immersiveHud: game.immersiveHud !== false, bossAlerts: game.bossAlerts !== false },
    // The windows' remembered tabs and filters (ui/windowease.js); optional on load.
    uiMemory: game.uiMemory && typeof game.uiMemory === 'object' ? game.uiMemory : null,
    // Skills switched off for Auto Battle, per class (autoSkillPrefs.js); optional on load.
    autoSkillOff: serializeAutoSkillOff(game),
    // Keep the Merchant's order across maps and sessions, never a live NPC target.
    companionCommand: game.jobClass === 'merchant' ? normaliseCompanionCommand(game.companionCommand) : undefined,
    // Previously every Merchant saved Aggressive even if they never picked it.
    companionAggressiveChosen: game.jobClass === 'merchant' && game.companionCommand === 'aggressive' ? true : undefined,
    jobClass: game.jobClass,
    newcomer: game.newcomer ? { ...game.newcomer } : undefined,
    awakening: readAwakening(game.awakening, game.jobClass) || undefined,
    mutations: readMutations(game.mutations, game.jobClass) || undefined,
    deliveryRiderMelee: game.jobClass === 'delivery_rider' ? true : undefined,
    potions: game.potions,
    // The farm tick already tracks the patch list. Home changes invalidate it.
    farms: (map._farms || map.world.objects).filter((o) => o.def.type === 'farm' && o.crop)
      .map((o) => ({ x: o.x, y: o.y, crop: o.crop, left: o.growLeft, total: o.growTotal })),
    home: game.home?.serialize(),   // the kampong home (home.js)
    hawker: game.hawker?.serialize(),   // your hawker stall: rented, reputation, totals (hawkerstall.js)
    orchids: game.orchids?.serialize(),   // Orchid Breeding: the pots, the registry, the shade-house (orchids.js)
    enchanting: game.enchanting?.serialize(),   // glyphs bound onto gear and the charm snapped (enchanting.js)
    bees: game.bees?.serialize(),   // Beekeeping's stocked hives, by hive (beekeeping.js)
    keeping: game.keeping?.serialize(),   // Kampong Keeping's fed pens and home pens' animals, by pen (kampongkeeping.js)
    tinkering: game.tinkering?.serialize(),   // how worn each gadget is (tinkering.js)
    wau: game.wau?.serialize(),   // Wau Kite-making: wear on your kites, totals, the kite hung at home (wau.js)
    songbirds: game.songbirds?.serialize(),   // Songbird Keeping: your birds and their songs, totals (songbirds.js)
    festivals: game.festivals?.serialize(),   // which festivals have greeted you and given their treat (festivals.js)
    snareGiven: !!game.snareGiven,  // the one-off Hunter snare for older saves (onboarding.js)
    bankKeep: serializeKeep(game),  // what the bank's Deposit loot leaves in the pack (bankkeep.js)
    bankKits: game.bankKits?.length ? readBankKits(game.bankKits) : undefined,
    loadouts: game.loadouts?.length ? readLoadouts(game.loadouts) : undefined,
    economy: game.economy?.serialize(),   // the coin purse: landmarks restored, the Pasar malam's day (economy.js)
    quickbar: Array.isArray(game.quickbar) ? [...game.quickbar] : undefined,   // the quick bar's slots (quickbar.js)
    quickbarSeen: Array.isArray(game.quickbarSeen) ? [...game.quickbarSeen] : undefined,   // later defaults it was given
    combatPotionShortcut: isCombatPotion(game.combatPotionShortcut) ? game.combatPotionShortcut : undefined,
    shortcutBindings: Object.keys(game.shortcutBindings || {}).length ? readShortcutBindings(game.shortcutBindings) : undefined,
  };
}

// Only retain a reference to the running game. Build the snapshot once, as
// late as possible, so a second request never writes an older character.
let pendingAutosave = null;
let uploadRecord = null;
let saveBudget = 4;
const saveClock = () => globalThis.performance?.now?.() ?? Date.now();

// Keep one compact set of upload fields, never a second mutable character.
// Player and skill values are detached by snapshot(). Quests are live, so
// capture the count here. Only reuse on an exact match with stored text.
function uploadSummary(data) {
  const { player, skills, skillXpRevision, jobClass, playMs, savedAt } = data;
  let quests = 0;
  for (const id in data.quests) {
    if (Object.hasOwn(data.quests, id) && data.quests[id]?.state === 'done') quests++;
  }
  return { fields: { player, skills, skillXpRevision, jobClass, playMs, savedAt, tradeSeal: data.tradeSeal }, quests };
}

export function uploadFields(raw) {
  return uploadRecord?.raw === raw ? uploadRecord : null;
}

function cancelAutosave() {
  const job = pendingAutosave;
  pendingAutosave = null;
  job?.cancel?.();
}

function writeAutosave(game, expected) {
  const saved = commitSave(game, false, expected);
  warnOnFailure(game, saved);
  return saved;
}

function warnOnFailure(game, saved) {
  if (saved === false && !game.saveWarned) {
    game.saveWarned = true;
    game.msg('Could not save: this browser\'s storage is full or blocked. Your progress is not being kept.', 'system');
  }
}

function sampleCost(game, ms) {
  saveBudget = Math.max(2, Math.min(10, saveBudget * .7 + (ms + 1) * .3));
  game.performanceStats?.save?.(ms);
}

let checkpointWorker = null;
let encodedSections = null;
let retryAt = 0, retryDelay = 0;
function stopWorker() {
  if (checkpointWorker) {
    checkpointWorker.onmessage = checkpointWorker.onerror = checkpointWorker.onmessageerror = null;
    checkpointWorker.terminate();
  }
  checkpointWorker = encodedSections = null;
}

function reportWorker(game, state, delay = 0) {
  try { game.performanceStats?.saveWorker?.(state, delay); } catch { /* Saving takes priority. */ }
}

// A busy browser can miss the watchdog even when workers are supported.
// Retry on an ordinary foreground save, never wake a sleeping tab to probe.
// Until then every requested checkpoint still writes synchronously.
function delayWorker(game) {
  retryDelay = Math.min(120000, retryDelay ? retryDelay * 2 : 5000);
  retryAt = saveClock() + retryDelay;
  reportWorker(game, 'retry', retryDelay);
}

// Compare the live slots before allocating hundreds of identical objects.
// Keep one private copy per bag or bank. Neither the container nor its old
// world stays alive simply because it has been saved.
const slotCopies = new WeakMap();
function copySlots(container, live) {
  const previous = slotCopies.get(container);
  if (sameSlots(live, previous)) return previous;
  const copy = container.serialize();
  slotCopies.set(container, copy);
  return copy;
}

// These two serializers produce ordered, detached {id, qty, q?} copies.
// Never use revision counters or counts alone to decide that they match.
function sameSlots(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  // Inventory's iterator accesses the live array without a trap per slot.
  let i = 0;
  for (const left of a) {
    const right = b[i++];
    if (left === right) continue;
    if (!left || !right || left.id !== right.id || left.qty !== right.qty || left.q !== right.q) return false;
  }
  return true;
}

// Restrict reuse to the detached slot copies and long lists of primitive
// IDs. Never retain live quest, collection, gear or learning objects here.
function sameIds(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (typeof a[i] !== 'string' || a[i] !== b[i]) return false;
  return true;
}

function reusableSections(data, owner, id) {
  const values = { bank: data.bank, inventory: data.inventory };
  for (const key of ['achievements', 'zonesVisited', 'seenRegions', 'stationsFound']) {
    if (data[key].length >= 32) values[key] = data[key];
  }
  const d = data.discovery;
  if (d && Object.keys(d).length === 3 && Array.isArray(d.items) && Array.isArray(d.places) &&
      Array.isArray(d.claimed) && d.items.length + d.places.length + d.claimed.length >= 32) {
    values.discovery = d;
  }
  const cache = Object.keys(values);
  const keys = [];
  if (encodedSections?.owner === owner) {
    for (const key of cache) {
      const before = encodedSections.values[key], current = values[key];
      if (!before) continue;
      const same = key === 'inventory' || key === 'bank' ? before === current :
        key === 'discovery' ? sameIds(d.items, before.items) && sameIds(d.places, before.places) &&
          sameIds(d.claimed, before.claimed) : sameIds(current, before);
      if (!same) continue;
      keys.push(key);
      data[key] = undefined; // preserve the key's position in the worker output
    }
  }
  return { cache, next: { owner, id, values }, reuse: keys.length ? { id: encodedSections.id, keys } : null };
}

function fallbackCheckpoint(job, expected) {
  if (writeAutosave(job.game, expected)) job.afterSave?.();
}

// Capture the mutable world at a single instant. postMessage detaches a copy
// before returning. The worker writes the journal, then we publish the exact
// bytes to the slot used by signed-in and legacy clients.
function queueCheckpoint(job) {
  const game = job.game;
  if (!game.ownsDeviceSave) return false;
  if (typeof Worker !== 'function') { reportWorker(game, 'unavailable'); return false; }
  if (!game.ownsDeviceSave() || savesSuppressed) { cancelAutosave(); return true; }
  const start = saveClock();
  if (start < retryAt) return false;
  let timer;
  try {
    const store = storage();
    const base = store?.getItem(SAVE_KEY);
    const owner = store?.getItem(ACCOUNT_OWNER_KEY);
    if (!base || !owner || owner.startsWith('!')) return false;
    if (!unchanged(base)) return true;
    const sync = store.getItem(SYNC_KEY);
    const thread = checkpointWorker ??= new Worker(workerUrl('save-checkpoint'), {
      type: 'module', name: 'Adventure saves',
    });
    const id = globalThis.crypto?.randomUUID?.() || Date.now() + '-' + Math.random();
    const data = captureSnapshot(game, true);
    const summary = uploadSummary(data);
    const sections = reusableSections(data, owner, id);
    const retry = () => {
      if (pendingAutosave !== job) return;
      cancelAutosave();
      delayWorker(game);
      if (!game.pendingStyleChoice) fallbackCheckpoint(job, { base, owner });
    };
    job.sending = true;
    job.cancel = () => { clearTimeout(timer); stopWorker(); };
    thread.onerror = thread.onmessageerror = retry;
    thread.onmessage = ({ data: result }) => {
      if (pendingAutosave !== job || result?.id !== id) return;
      if (result.failed || typeof result.raw !== 'string') { retry(); return; }
      // A wait for another tab's publish lock is not a worker failure.
      // An explicit save can still cancel this job before the lock arrives.
      clearTimeout(timer);
      thread.onmessage = thread.onerror = thread.onmessageerror = null;
      const publish = () => {
        if (pendingAutosave !== job) return;
        pendingAutosave = null;
        const writeStart = saveClock();
        try {
          if (savesSuppressed || game.pendingStyleChoice || !game.ownsDeviceSave() ||
              owner !== store.getItem(ACCOUNT_OWNER_KEY)) { stopWorker(); return; }
          const current = store.getItem(SAVE_KEY);
          if (!unchanged(current) || base !== current) { stopWorker(); return; }
          if (store.getItem(SYNC_KEY) !== sync) {
            // An upload was acknowledged while the worker ran. Start from
            // the newly agreed revision with a fresh, consistent snapshot.
            encodedSections = null;
            if (job.switching) saveSwitchCheckpoint(game, job);
            else autosave(game, false);
            return;
          }
          store.setItem(SAVE_KEY, result.raw);
          acceptText(result.raw);
          uploadRecord = { raw: result.raw, ...summary };
          encodedSections = sections.next;
          reportWorker(game, retryDelay ? 'recovered' : 'active');
          retryAt = retryDelay = 0;
        } catch {
          encodedSections = null;
          warnOnFailure(game, false);
          return;
        } finally {
          sampleCost(game, saveClock() - writeStart);
        }
        if (result.staged) {
          try { thread.postMessage({ done: true, owner, id }); } catch { stopWorker(); }
        }
        job.afterSave?.();
        if (job.again) autosave(game, false);
      };
      // Serialise final writes across tabs when Web Locks are available.
      // Recheck ownership *inside* the lock, after any competing write.
      try {
        const locks = globalThis.navigator?.locks;
        if (locks?.request) locks.request(SAVE_KEY + ':publish', publish).catch(() => publish());
        else publish();
      } catch { publish(); }
    };
    timer = setTimeout(retry, 2500);
    thread.postMessage({ id, owner, base, data, sync, cache: sections.cache, reuse: sections.reuse });
    sampleCost(game, saveClock() - start);
    return true;
  } catch {
    clearTimeout(timer);
    stopWorker();
    delayWorker(game);
    return false;
  }
}

/** Keep the first save and background checkpoints immediate. During normal
 * play, let the frame finish before serializing and writing to localStorage. */
export function autosave(game, first) {
  if (game.awaySimulation || savesSuppressed || game.pendingStyleChoice) return;
  // Replaying missed time can cross many autosave ticks in a few frames.
  // Finish and a second blur both request fresh checkpoints. Leave actual
  // background play, the first save and explicit saves on the immediate path.
  if (!first && game.replayingOnReturn) return;
  if (!first && game.backgroundSaveBatch) {
    // The hidden timer publishes the latest state after this slice. A
    // second blur, page close or finished replay owns its own checkpoint.
    game.backgroundSaveBatch.write = writeAutosave;
    return;
  }
  if (first || backgroundSaves || game.backgroundProgress || typeof window === 'undefined'
      || typeof window.setTimeout !== 'function' || typeof window.clearTimeout !== 'function') {
    writeAutosave(game);
    return;
  }
  if (pendingAutosave?.game === game) {
    if (pendingAutosave.sending) pendingAutosave.again = true;
    return;
  }
  scheduleCheckpoint({ game });
}

// A visible window losing focus can start encoding straight away. On
// return, take the latest snapshot outside the first interactive frame.
// A real hide or close always has a synchronous way to pre-empt either.
export function saveSwitchCheckpoint(game, { blur = false, afterSave } = {}) {
  if (game.awaySimulation || savesSuppressed || game.pendingStyleChoice) return;
  cancelAutosave();
  scheduleCheckpoint({ game, switching: true, blur, afterSave }, blur);
}

export function switchSavePending(game) {
  return pendingAutosave?.game === game && pendingAutosave.switching === true;
}

function scheduleCheckpoint(job, immediate = false) {
  pendingAutosave = job;
  const commit = () => {
    if (pendingAutosave !== job) return;
    if (queueCheckpoint(job)) return;
    pendingAutosave = null;
    fallbackCheckpoint(job);
  };
  if (immediate || typeof window === 'undefined' || typeof window.setTimeout !== 'function' ||
      typeof window.clearTimeout !== 'function') return commit();
  if (typeof window.requestIdleCallback === 'function' && typeof window.cancelIdleCallback === 'function') {
    // Idle callbacks can arrive with only a fraction of a frame left.
    // Use the last few writes to estimate room, with one fixed deadline
    // even during a long fight. A leave or manual save can still pre-empt it.
    const due = saveClock() + 300;
    let id;
    const whenReady = (slot) => {
      if (pendingAutosave !== job) return;
      const remaining = due - saveClock();
      if (remaining > 0 && slot && !slot.didTimeout && slot.timeRemaining?.() < saveBudget) {
        id = window.requestIdleCallback(whenReady, { timeout: Math.ceil(remaining) });
      } else commit();
    };
    id = window.requestIdleCallback(whenReady, { timeout: 300 });
    job.cancel = () => window.cancelIdleCallback(id);
  } else {
    // Safari without idle callbacks can still finish the current frame first.
    const id = window.setTimeout(commit, 0);
    job.cancel = () => window.clearTimeout(id);
  }
}

/** true when saved, false when storage failed (full or blocked), and null when
 *  saving is paused on purpose (the page is about to reload), which is not a
 *  failure to warn the player about. */
export function saveGame(game) {
  return commitSave(game, false);
}

// The server needs a checkpoint with a job attached. Return its exact bytes
// and two scalar fields, never a live view of the character. A cloud upload
// may still be in flight when we take the checkpoint.
export function saveAwayCheckpoint(game) {
  const previous = game.awayEnabled;
  game.awayEnabled = true;
  try { return commitSave(game, true); }
  finally { game.awayEnabled = previous; }
}

function commitSave(game, forHandoff, expected) {
  // Manual saves, exports, logout and page-hide checkpoints take priority.
  if (pendingAutosave?.game === game) cancelAutosave();
  if (savesSuppressed || (game.ownsDeviceSave && !game.ownsDeviceSave())) return null;
  const s = storage();
  if (!s) return false;
  const start = saveClock();
  try {
    const data = captureSnapshot(game, true);
    const raw = JSON.stringify(data);
    const current = s.getItem(SAVE_KEY);
    if (!unchanged(current)) return null;
    // A failed worker must never overwrite another tab's newer progress.
    if (expected && (current !== expected.base || s.getItem(ACCOUNT_OWNER_KEY) !== expected.owner)) return null;
    s.setItem(SAVE_KEY, raw);
    acceptText(raw);
    if (game.ownsDeviceSave) uploadRecord = { raw, ...uploadSummary(data) };
    return forHandoff ? { raw, savedAt: data.savedAt, hasWork: !!data.awayWork } : true;
  } catch (err) {
    // Storage full, or blocked (private browsing, site data turned off).
    console.warn('Save failed:', err);
    return false;
  } finally {
    sampleCost(game, saveClock() - start);
  }
}

/** Keep a copy of a save we could not use, in the first empty backup slot.
 *  A copy already kept is never overwritten with yet another unusable save. */
function backupBadSave(s, raw) {
  try {
    const key = BACKUP_KEYS.find((k) => !s.getItem(k));
    if (!key) return false;
    s.setItem(key, raw);
    return true;
  } catch { return false; }
}

// ---------------- Save transfer ----------------
// Saves live in localStorage, which belongs to one web address in one browser.
// To move a character (to the game's new address, another browser or another
// device) the player copies a save code out and pastes it in on the other side.
// The code is one line: a prefix that says what it is, the save JSON as UTF-8
// safe base64, and a checksum so a code cut short or edited while pasting is
// caught before it replaces anything.
const CODE_PREFIX = 'AWA1:';
const NAME_MAX = 24;   // longest player name a save (or a shared code) may set

/** FNV-1a: a tiny 32-bit hash, plenty to catch a truncated or mistyped paste. */
function checksum(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16).padStart(8, '0');
}

// btoa/atob only take Latin-1, and a player's name can hold any character,
// so the JSON goes through UTF-8 bytes first.
function toBase64(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
function fromBase64(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

/** The current game as a save code, or null if there is nothing to export yet
 *  (a brand-new player who has not picked a class). Saves first, so the code
 *  matches where the player is standing now. */
export function exportSaveCode(game) {
  // Before a class is picked nothing is saved (see the autosave in game.js).
  if (game.pendingStyleChoice) return null;
  const s = storage();
  let raw = null;
  const saved = saveGame(game);
  if (saved) raw = s.getItem(SAVE_KEY);
  // Saving paused (an import is waiting for the reload): the stored save is the
  // one to carry out, not a game in memory that may be about to be replaced.
  else if (saved === null) raw = s?.getItem(SAVE_KEY) ?? null;
  // Storage full or blocked: the game in memory can still be carried out.
  else raw = JSON.stringify(snapshot(game));
  if (!raw) return null;
  const b64 = toBase64(raw);
  return CODE_PREFIX + b64 + ':' + checksum(b64);
}

/** The save stored in this browser as a save code, without loading a game,
 *  or null if there is none. Used to carry a player's save to the game's new address. */
export function storedSaveCode() {
  try {
    const raw = storage()?.getItem(SAVE_KEY);
    return raw ? saveCodeFromRaw(raw) : null;
  } catch { return null; }
}

/** A save's JSON text as a portable save code. */
export function saveCodeFromRaw(raw) {
  const b64 = toBase64(raw);
  return CODE_PREFIX + b64 + ':' + checksum(b64);
}

/** Replace the stored save with the one in a save code. Returns { ok, error }
 *  and never throws: a bad code leaves the stored save exactly as it was.
 *  The current save is kept under IMPORT_BACKUP_KEY first, and on success
 *  further saves are stopped so the old game can't write itself back before
 *  the page reloads into the imported one. */
export function importSaveCode(code) {
  const decoded = readSaveCode(code);
  return decoded.ok ? importSaveData(decoded.data) : decoded;
}

// Inspect a portable backup before confirming an account replacement.
// Decoding alone must never touch the current character or stop autosaves.
export function readSaveCode(code) {
  try {
    // Pasting can wrap a long line or add spaces: none belong in a code.
    const text = String(code ?? '').replace(/\s+/g, '');
    if (!text) return { ok: false, error: 'Paste a save code first.' };
    if (!text.startsWith(CODE_PREFIX)) return { ok: false, error: `That is not an A-Worthy Adventure save code. A save code starts with ${CODE_PREFIX}` };
    const body = text.slice(CODE_PREFIX.length);
    const cut = body.lastIndexOf(':');
    const b64 = cut > 0 ? body.slice(0, cut) : '';
    if (!b64 || checksum(b64) !== body.slice(cut + 1).toLowerCase()) {
      return { ok: false, error: 'This save code is incomplete or has been changed. Copy the whole code again and paste all of it.' };
    }
    let data;
    try { data = JSON.parse(fromBase64(b64)); } catch { data = null; }
    return validateSaveData(data);
  } catch {
    return { ok: false, error: 'This save code could not be read.' };
  }
}

// Cloud responses are already decoded. Share validation and backup with
// pasted saves without a round trip through UTF-8, base64 and a checksum.
function validateSaveData(data) {
  if (!data || typeof data !== 'object') return { ok: false, error: 'This save code could not be read.' };
  // Same rule as loadGame: a save from another version would be thrown away on load.
  if (data.version !== VERSION) return { ok: false, error: 'This save is from a different version of the game and cannot be loaded here.' };
  const p = data.player;
  if (!p || typeof p !== 'object' || typeof p.x !== 'number' || typeof p.y !== 'number' ||
      !data.skills || typeof data.skills !== 'object' || !data.inventory || typeof data.inventory !== 'object') {
    return { ok: false, error: 'This save code does not hold a complete save.' };
  }
  // Codes get shared between players, and the name ends up on screen: keep it
  // a short string (the UI escapes it too).
  if (p.name !== undefined) data = { ...data, player: { ...p, name: typeof p.name === 'string' ? p.name.slice(0, NAME_MAX) : undefined } };
  return { ok: true, data };
}

export function importSaveData(input) {
  try {
    const checked = validateSaveData(input);
    if (!checked.ok) return checked;
    const data = checked.data, s = storage();
    if (!s) return { ok: false, error: 'This browser is not letting the game store anything, so the save cannot be imported.' };
    // Marks the save as freshly imported, so another open tab of the game can
    // tell (see watchForImports). Saving again drops it, as snapshot() leaves it out.
    const raw = JSON.stringify({ ...data, importedAt: Date.now() });
    // The backup must include progress queued just before the import.
    if (pendingAutosave && !writeAutosave(pendingAutosave.game)) {
      return { ok: false, error: 'Could not save your latest progress, so nothing was imported.' };
    }
    const current = s.getItem(SAVE_KEY);
    // A save imported but never played since (importing twice, say) is only a
    // copy of a code: keep the backup of the character it replaced instead.
    if (current && !importedUnplayed(current)) {
      try { s.setItem(IMPORT_BACKUP_KEY, current); } catch {
        return { ok: false, error: 'Could not keep a backup of your current save, so nothing was changed.' };
      }
    }
    s.setItem(SAVE_KEY, raw);
    acceptText(raw);
    suppressSaves();
    return { ok: true };
  } catch (err) {
    console.warn('Import failed:', err);
    return { ok: false, error: 'Could not import: this browser\'s storage is full or blocked.' };
  }
}

function importedUnplayed(raw) {
  if (!raw.includes('"importedAt"')) return false;
  try { return !!JSON.parse(raw).importedAt; } catch { return false; }
}

/** A signed-in tab cannot keep writing its old game over a second tab's
 *  newer checkpoint. Unsigned legacy clients only watch for imports. */
export function watchForImports(onImport) {
  if (typeof window === 'undefined' || !window.addEventListener) return;
  try {
    if (storage()?.getItem(ACCOUNT_OWNER_KEY)) {
      const current = storedText();
      foreground = { raw: openingText === undefined ? current : openingText, onImport };
      openingText = undefined;
      unchanged(current);
    }
  } catch { /* Browser storage may be unavailable. */ }
  window.addEventListener('storage', (e) => {
    if (savesSuppressed || e.key !== SAVE_KEY) return;
    if (foreground) {
      unchanged(storedText());
      return;
    }
    if (!e.newValue) return;
    // Freeze sibling tabs as soon as one transfers play to the server.
    // Otherwise a stale tab could borrow its sibling's new cloud revision.
    const parking = e.newValue.slice(0, 240).includes('"awayWork":{');
    if (!parking && !importedUnplayed(e.newValue)) return;
    suppressSaves();
    onImport();
  });
}

export function loadGame(game) {
  const s = storage();
  if (!s) return false;
  const raw = s.getItem(SAVE_KEY);
  if (!foreground && game.ownsDeviceSave) openingText = raw;
  if (!raw) return false;
  let data;
  try { data = JSON.parse(raw); } catch { data = null; }
  if (!data || typeof data !== 'object' || data.version !== VERSION) {
    game.saveBackedUp = backupBadSave(s, raw);   // false: both slots full, the player is told
    return false;
  }
  try {
    restoreSnapshot(game, data);
  } catch (err) {
    // Right version but bad data: keep a copy, and stop the half-loaded game
    // saving over the original before the error reaches the player.
    backupBadSave(s, raw);
    suppressSaves();
    throw err;
  }
  return true;
}

// The server restores a private copy. It never touches device storage, backs up
// a different player's save or suppresses saves for subsequent requests.
export function restoreSnapshot(game, data) {
  if (data?.version !== VERSION) return false;
  if (game._singapore) changeCountry(game);
  game._overseasScenes = {};
  if (game.world.layout === GEOGRAPHIC_LAYOUT && (data.worldLayout == null || data.worldLayout === 'legacy')) {
    migrateMapCoordinates(game, data);
  }
  migrateOfferingDestinations(game, data);
  migrateFishingSites(game, data);
  migratePistolRounds(game, data);
  exchangeRetiredLoot(data);
  if (migrateWeaponSave(data)) {
    game.saveSoon = true;
    game.msg('Your weapons now match your class. Any displaced off-hand gear and spare glyphs are in your bank.', 'system');
  }
  resetWeatherChanges(game, data.weatherMarks);
  syncFieldSites(game, Number.isFinite(data.playMs) ? data.playMs : 0, data.player);
  loadFields(game, data);
  migrateDeliveryRider(game, data);
  loadFirstJourney(game, data.firstJourney);
  game.neighbourhoods = readNeighbourhoods(data.neighbourhoods);
  game.passport = data.passport ? readPassport(data.passport) : undefined;
  game.neighbourhoodGames = data.neighbourhoodGames ? readGames(data.neighbourhoodGames) : undefined;
  game.siegeRuins = readSiegeRuins(data.siegeRuins);
  game.raidTreasury = readRaidTreasury(data.raidTreasury);
  game.settlementMemory = readSettlementMemory(data.settlementMemory);
  game.expeditions = data.expeditions ? readExpeditions(data.expeditions) : undefined;
  game.raidSupplies = data.raidSupplies ? raidSupplyState({ raidSupplies: data.raidSupplies, expeditions: game.expeditions }) : undefined;
  game.overseasQuests = readOverseasQuests(data.overseasQuests);
  game.overseasVisits = readOverseasVisits(data.overseasVisits);
  game.phonePins = readPhonePins(data.phonePins);
  game.hunterGoal = readHunterGoal(data.hunterGoal);
  if (saveUsesLegacySkillXp(data)) rebaseQuestXp(game, data.skills);
  game.islandLife = data.islandLife ? restoreIslandLife(data.islandLife) : undefined;
  game.resumeTask = readResumeTask(game, data.resumeTask);
  // A saved switch is a preference, not a running route. The first
  // explicit Gather press should start work if nothing has resumed yet.
  game._gatherStartPending = !!game.autoGather;
  return true;
}

/** Old spot ids described a single fish. A saved work tile identifies the
 *  exact water, even for species that used to be caught in several places.
 *  Picks and contracts without a tile use the species' usual water. */
function migrateFishingSites(game, data) {
  const task = data.resumeTask;
  const current = task?.kind === 'work' ? readResumeTask(game, task) : null;
  const remap = (id) => {
    if (typeof id !== 'string') return id;
    const water = legacyWaterId(id);
    if (!water || water === id) return id;
    return id === task?.id && current ? current.id : water;
  };
  const settings = data.settings;
  if (settings && typeof settings === 'object') {
    if (Array.isArray(settings.gatherPicks)) settings.gatherPicks = settings.gatherPicks.map(remap);
    if (settings.lastGatherObjId) settings.lastGatherObjId = remap(settings.lastGatherObjId);
  }
  const board = data.gathering?.contracts?.list;
  if (Array.isArray(board)) {
    for (const job of board) if (job?.skill === 'fishing') job.objId = remap(job.objId);
  }
  // The atlas stored generated labels, sometimes followed by "(Fishing 1)".
  // Only migrate a recognised old site label on its water or approach tile.
  // Never rename player landmarks or arbitrary labels at the same location.
  let oldLabels;
  const world = game.world;
  const translated = world.layout === GEOGRAPHIC_LAYOUT && (data.worldLayout == null || data.worldLayout === 'legacy');
  for (const list of [data.destinations?.favourites, data.destinations?.recents, data.tripStops]) {
    if (!Array.isArray(list)) continue;
    for (const point of list) {
      if (point?.boss || typeof point?.label !== 'string' || !Number.isInteger(point.x) || !Number.isInteger(point.y)) continue;
      oldLabels ||= new Map(Object.getOwnPropertyNames(OBJECTS).filter((id) => {
        const water = legacyWaterId(id);
        return water && water !== id;
      }).map((id) => [OBJECTS[id].name, id]));
      const id = oldLabels.get(point.label.replace(/ \(Fishing [\d,]+\)$/, ''));
      if (!id) continue;
      const at = translated ? geographicTile(point.x, point.y) : point;
      if (!at) continue;
      for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const target = readResumeTask(game, { kind: 'work', id, x: at.x + dx, y: at.y + dy });
        if (!target) continue;
        Object.assign(point, { x: target.x, y: target.y, label: OBJECTS[target.id].name });
        game.saveSoon = true;
        break;
      }
    }
  }
}

/** Keep the XP gained during an active lesson, measured against its saved start. */
function rebaseQuestXp(game, oldXp) {
  const rebase = (id, baseline) => {
    const amount = oldXp?.[id];
    const previous = Number.isFinite(amount) ? Math.max(0, amount) : 0;
    const earned = previous - (Number.isFinite(baseline) ? baseline : 0);
    return game.skills.xp[id] - earned;
  };
  const journey = game.firstJourney;
  if (journey?.phase === 'field' && journey.route === 'gather') {
    journey.baseline = rebase('woodcutting', journey.baseline);
  }
  for (const id of ['life_skills', 'life_skills_adv', 'life_skills_wild']) {
    const { q, stages } = game._lifeLine(id);
    if (q.state !== 'active') continue;
    const stage = stages[q.stage - 1];
    if (stage?.need.xp) q.base = rebase(stage.skill, q.base);
  }
}

function canLoadAt(game, tile) {
  return game.world.inBounds(tile.x, tile.y) && !game.world.isBlocked(tile.x, tile.y)
    && !(game.waves?.inArena?.(tile.x, tile.y) ?? inArena(tile.x, tile.y));
}

/** Older saves use the original world tiles. Named regions, quests and
 *  stations retain their identities across layouts. */
function migrateMapCoordinates(game, data) {
  const mapPoint = (point) => Number.isInteger(point?.x) && Number.isInteger(point?.y)
    ? geographicTile(point.x, point.y) : null;
  const mapOpenTile = (point) => {
    const tile = mapPoint(point);
    if (!tile || inArena(point.x, point.y)) return null;
    if (canLoadAt(game, tile)) return tile;
    const nearby = game._nearestFree?.(tile.x, tile.y);
    return nearby && canLoadAt(game, nearby) ? nearby : null;
  };

  if (data.player && typeof data.player === 'object') {
    Object.assign(data.player, mapOpenTile(data.player) ?? game.world.spawnPoint);
  }

  const grave = data.play?.grave;
  if (Number.isFinite(grave?.x) && Number.isFinite(grave.y)) {
    Object.assign(grave, mapOpenTile(grave) ?? game.world.respawnPoint);
  }

  const task = data.resumeTask;
  if (task?.kind === 'work' || task?.kind === 'walk') {
    const tile = task.kind === 'walk' ? mapOpenTile(task) : mapPoint(task);
    data.resumeTask = tile ? { ...task, ...tile } : null;
  } else if (task?.kind === 'gather') {
    const centre = mapPoint(task.area);
    data.resumeTask = centre ? { ...task, area: { ...centre, radius: task.area.radius } } : null;
  }

  if (Array.isArray(data.clue?.spots)) {
    for (const spot of data.clue.spots) {
      const tile = mapPoint(spot);
      if (tile) Object.assign(spot, tile);
    }
  }

  if (Array.isArray(data.personalLandmarks)) {
    data.personalLandmarks = data.personalLandmarks.slice(0, LANDMARK_LIMIT).flatMap((point) => {
      const tile = mapOpenTile(point);
      return tile ? [{ ...tile, label: point.label }] : [];
    });
  }

  // The home plot keeps its authored offsets. Its patches are built by the
  // home loader before farm data restores crops to these remapped positions.
  if (Array.isArray(data.farms)) {
    data.farms = data.farms.flatMap((farm) => {
      const tile = mapPoint(farm);
      return tile ? [{ ...farm, ...tile }] : [];
    });
  }
}

// The route card could save the old shrine or its approach tile. Redirect only
// those labelled routes, before the destination readers remove duplicates.
// Player-created landmarks keep their chosen coordinates.
function migrateOfferingDestinations(game, data) {
  const oldSite = ({ x, y }) => Math.abs(x - 54) <= 1 && Math.abs(y - 60) <= 1;
  for (const list of [data.destinations?.favourites, data.destinations?.recents, data.tripStops]) {
    if (!Array.isArray(list)) continue;
    for (const point of list) {
      if (point?.label !== 'Offering Shrine' || point.boss || !Number.isInteger(point.x) || !Number.isInteger(point.y)) continue;
      if (!oldSite(point) && !oldSite(game.world.legacyTile(point))) continue;
      Object.assign(point, game.world.authoredTile({ x: 58, y: 50 }), { label: OBJECTS.shrine.name });
      game.saveSoon = true;
    }
  }
}

// The shared stack ids became rifle rounds. Change only the ids for old
// Pistolers, before the normal loaders validate and join inventory stacks.
function migratePistolRounds(game, data) {
  if (data.splitRounds || (data.jobClass !== 'pistoler' && ITEMS[data.equipment?.weapon]?.equip?.weaponType !== 'pistol')) return;
  const convert = id => typeof id === 'string' ? roundsForClass(id, 'pistoler') : id;
  const stacks = list => {
    if (!Array.isArray(list)) return;
    for (const slot of list) if (typeof slot?.id === 'string') slot.id = convert(slot.id);
  };
  stacks([data.equipment?._ammo]);
  stacks(data.inventory);
  stacks(data.bank);
  stacks(data.home?.chest);
  stacks(data.play?.grave?.items);
  if (Array.isArray(data.bankKits)) for (const kit of data.bankKits) stacks(kit?.items);
  if (Array.isArray(data.bankKeep)) data.bankKeep = data.bankKeep.map(convert);
  if (Array.isArray(data.discovery?.items)) data.discovery.items = data.discovery.items.map(convert);

  // Preserve the selected output of pinned, queued and in-progress batches.
  const recipe = key => key.replace(/^(smithing:|smith:|smith\/smith:)([^:]+)/, (_, prefix, id) => prefix + convert(id));
  const plan = data.trainingPlan;
  if (Array.isArray(plan?.steps)) {
    for (const step of plan.steps) if (step?.kind === 'make' && typeof step.id === 'string') step.id = recipe(step.id);
    if (plan.loot && typeof plan.loot === 'object') {
      plan.loot = Object.fromEntries(Object.entries(plan.loot).map(([id, qty]) => [convert(id), qty]));
    }
  }
  for (const job of [data.craftingProject, data.awayWork]) if (typeof job?.key === 'string') job.key = recipe(job.key);
  data.splitRounds = true;
  game.saveSoon = true;
}

// Retired fishing junk is exchanged at its coin value. Send the player's
// copies to the bank so even a full pack can load without losing anything.
function exchangeRetiredLoot(data) {
  let credited = 0;
  const remove = (entry) => {
    if (entry?.id !== 'old_boot' && entry?.id !== 'seaweed') return entry;
    if (Number.isFinite(entry.qty) && entry.qty > 0) credited += Math.floor(entry.qty) * (entry.id === 'seaweed' ? 2 : 1);
    return null;
  };
  if (Array.isArray(data.inventory)) data.inventory = data.inventory.map(remove);
  if (Array.isArray(data.bank)) data.bank = data.bank.map(remove).filter(Boolean);
  if (Array.isArray(data.home?.chest)) data.home.chest = data.home.chest.map(remove).filter(Boolean);
  if (credited) {
    if (!Array.isArray(data.bank)) data.bank = [];
    data.bank.push({ id: 'coins', qty: credited });
  }

  const grave = data.play?.grave;
  if (Array.isArray(grave?.items)) {
    credited = 0;
    grave.items = grave.items.map(remove).filter(Boolean);
    if (credited) grave.coins = Math.max(0, Number(grave.coins) || 0) + credited;
  }
}

const needsRiderMigration = (data) => data.jobClass === 'delivery_rider' && data.deliveryRiderMelee !== true;

/** Carry over existing Riders' gear when the job moves to melee. */
function migrateDeliveryRider(game, data) {
  if (!needsRiderMigration(data)) return;

  const { skills, equipment, attrs, jobClass: id } = game;
  // Their old combat attribute points are free to spend on Strength.
  attrs.dex = 0;

  const armour = ARMOUR_FAMILY[id], primary = CLASS_BY_ID[id].weapon;
  const converted = new Map();
  for (const slot of EQUIP_SLOTS) {
    const old = equipment.get(slot);
    const item = ITEMS[old], gear = item?.equip;
    const fan = slot === 'weapon' && gear?.weaponType === 'fan';
    if (!fan && gear?.family !== 'dancewear') continue;

    const matches = (candidate) => {
      const eq = ITEMS[candidate]?.equip;
      return eq?.slot === slot && (fan ? eq.weaponType === primary : eq.family === armour);
    };
    const wearable = (candidate) => matches(candidate) && meetsReq(candidate, skills).ok;
    const oldLevel = Math.max(0, ...Object.values(gear.req || {}));
    const tier = item.aworthy && gearBySlot()[slot].find((candidate) => ITEMS[candidate].aworthy && wearable(candidate));
    const equivalent = fan ? equivalentWeapon(old, primary) : equivalentArmour(old, armour);
    const replacement = tier || (wearable(equivalent) ? equivalent : gearBySlot()[slot].find((candidate) =>
      wearable(candidate) && !ITEMS[candidate].aworthy && !ITEMS[candidate].bossReward && !ITEMS[candidate].signature
        && Math.max(0, ...Object.values(ITEMS[candidate].equip.req || {})) <= oldLevel));
    const q = equipment.qualityIn(slot);
    game.bank.deposit(old, 1, q);
    if (!replacement) { equipment.clearSlot(slot); continue; }

    const carry = planCarry(equipment, replacement, slot, q, { upgrade: true, classConversion: true });
    equipment.setMastery(replacement, Math.max(equipment.masteryXp(replacement), equipment.masteryXp(old)));
    equipment.set(slot, replacement, q);
    applyCarry(equipment, carry, { quiet: true });
    converted.set(old, { id: replacement, q });
  }
  for (const loadout of game.loadouts) {
    for (const slot of EQUIP_SLOTS) {
      const piece = converted.get(loadout.gear[slot]?.id);
      if (piece) loadout.gear[slot] = { ...piece };
    }
  }
  if (typeof data.player?.hp === 'number' && data.player.hp > 0) game.player.hp = Math.min(data.player.hp, game.maxHp());
  game.saveSoon = true;
  game.msg('Delivery Riders now fight with Strength. Your previous combat progress carries over to Melee, and your Dexterity points are available to spend again.', 'system');
  if (converted.size) game.msg('Your replaced equipment is in the bank. Your current outfit has matching melee gear.', 'system');
}

// Only revalidate changed off-hand and tier rules, including fieldwork copies.
// Starter outfits can intentionally include gear above the player's level.
function bankLockedGear(game) {
  const { equipment, skills } = game;
  const slots = new Set(), notices = new Set();
  for (const slot of EQUIP_SLOTS) {
    const id = equipment.get(slot), item = ITEMS[id];
    if (slot === 'shield' && id && tomeOnly(game.jobClass) && !isTome(id)) {
      slots.add(slot);
      notices.add(noShieldMsg(game.jobClass));
      continue;
    }
    const combatLevel = item?.equip?.combatLevel;
    if ((!item?.aworthy && !combatLevel) || meetsReq(id, skills).ok) continue;
    slots.add(slot);
    notices.add(item.aworthy
      ? `A-Worthy gear now requires level ${AWORTHY_WEAR_LEVEL} in its listed skills.`
      : `Eternal gear now requires Combat level ${combatLevel} and level ${combatLevel} in its listed skills.`);
  }
  if (!slots.size) return;
  // A second weapon needs a matching main hand. Ordinary shields can stay.
  if (slots.has('weapon') && ITEMS[equipment.get('shield')]?.equip?.slot === 'weapon') slots.add('shield');
  // Move worn copies only. Mastery, glyphs and both hands' upgrade records stay intact.
  for (const slot of slots) {
    game.bank.deposit(equipment.get(slot), 1, equipment.qualityIn(slot));
    equipment.clearSlot(slot);
  }
  game.saveSoon = true;
  game.msg(`${[...notices].join(' ')} Your unequipped gear is in the bank with its upgrades intact.`, 'system');
}

function loadFields(game, data) {
  // Combat level depends on the class's Dance formula and final Melee XP.
  game.jobClass = typeof data.jobClass === 'string' ? data.jobClass : null;
  const oldCompanionDefault = data.companionCommand === 'aggressive' && data.companionAggressiveChosen !== true;
  game.companionCommand = normaliseCompanionCommand(game.jobClass === 'merchant' && !oldCompanionDefault ? data.companionCommand : undefined);
  game.player.vehicleRide = vehiclePassive(game.jobClass)?.ride ?? null;
  game.skills.loadSave(data);
  if (needsRiderMigration(data)) {
    // Riders used to train Agility in combat. Keep that XP and match it in Melee.
    const { xp } = game.skills;
    xp.attack = Math.max(xp.attack, agilityAsCombatXp(xp.agility));
    xp.strength = xp.attack;
  }
  resetAwakening(game);
  resetManualCombo(game);
  game.awakening = data.awakening && game.skills.combatLevel() >= AWAKEN_LEVEL
    ? readAwakening(data.awakening, game.jobClass) : null;
  game.mutations = readMutations(data.mutations, game.jobClass);
  game.inventory.load(data.inventory);
  game.equipment.load(data.equipment);
  game.bank.load(data.bank);
  game.tradeSeal = typeof data.tradeSeal === 'string' && /^[a-f0-9]{32}$/.test(data.tradeSeal) ? data.tradeSeal : undefined;
  game.tradeReceipts = game.tradeSeal ? readTradeReceipts(data) || [] : [];
  assignLegacyQuality(game);   // old saves' per-item quality tally goes onto the copies you own
  bankLockedGear(game);     // before calculating max HP or fitting class-specific off-hands

  let p = data.player || {};
  // A revised gathering site can have an object on a player's former standing
  // tile. Stand beside it so an older save resumes in the same area.
  const movedNode = game.world.inBounds(p.x, p.y) && game.world.objectAt(p.x, p.y);
  if ((movedNode?.miningOrigin || movedNode?.gatheringOrigin || movedNode?.wasWalkable) && game.world.isBlocked(p.x, p.y)) {
    const nearby = game._nearestFree(p.x, p.y);
    if (nearby) p = { ...p, ...nearby };
  }
  // (Never into the Endless Gate's arena: a run isn't saved, and there's no walking out.)
  if (canLoadAt(game, p)) {
    game.player.x = game.player.tx = p.x;
    game.player.y = game.player.ty = p.y;
  }
  game.player.hp = typeof p.hp === 'number'
    ? Math.max(0, Math.min(p.hp, game.maxHp()))
    : game.maxHp();
  if (game.player.hp <= 0) game.player.hp = game.maxHp();
  // Combat stances were removed: saved style ids are ignored.
  game.player.style = 'balanced';
  game.player.rangedStyle = 'balanced';
  game.player.danceStyle = 'balanced';
  game.player.spell = p.spell || 'wind_strike';
  game.player.spellAuto = p.spellAuto === true;   // optional: older saves keep the chosen element
  game.player.autoRetaliate = p.autoRetaliate !== false;
  game.player.combatLock = p.combatLock !== false;
  game.player.targetPriority = readTargetPriority(p.targetPriority);
  if (typeof p.name === 'string' && p.name && p.name !== 'Adventurer') game.player.name = p.name.slice(0, NAME_MAX); // migrate old default
  if (data.quests && typeof data.quests === 'object') {
    for (const k of Object.keys(game.quests)) {
      const v = data.quests[k];
      if (v && typeof v === 'object') game.quests[k] = { ...game.quests[k], ...v };
    }
  }
  game.primaryQuestId = typeof data.primaryQuestId === 'string' && game.quests[data.primaryQuestId]?.state === 'active'
    ? data.primaryQuestId : null;
  if (Array.isArray(data.achievements)) game.achievements = new Set(data.achievements);
  if (typeof data.totalKills === 'number') game.totalKills = data.totalKills;
  if (typeof data.bossKills === 'number') game.bossKills = data.bossKills;
  if (Array.isArray(data.zonesVisited)) game.zonesVisited = new Set(data.zonesVisited);
  // Older saves have no list: every region already visited counts as greeted,
  // so a returning player isn't shown grand "first visit" cards for home.
  if (game.cine) game.cine.seenRegions = new Set(Array.isArray(data.seenRegions) ? data.seenRegions.filter((r) => typeof r === 'string') : game.zonesVisited);
  if (Array.isArray(data.stationsFound)) game.stationsFound = new Set(['kampong_glam', ...data.stationsFound.filter((id) => Object.hasOwn(STATION_BY_ID, id) || RAIL_BY_ID.has(id))]);
  if (data.kills && typeof data.kills === 'object') game.kills = { ...data.kills };
  if (data.slayer && typeof data.slayer === 'object') {
    game.slayer = {
      task: data.slayer.task && typeof data.slayer.task === 'object' ? data.slayer.task : null,
      points: Number(data.slayer.points) || 0,
      completed: Number(data.slayer.completed) || 0,
    };
  }
  // The Monument keeps the original save key for offering points and blessings.
  game.shrine.load(data.shrine);
  if (data.bounties && typeof data.bounties === 'object' && Array.isArray(data.bounties.list)) {
    const b = data.bounties;
    game.bounties = { day: typeof b.day === 'string' ? b.day : null, list: b.list.filter((t) => t && typeof t.id === 'string'),
      streak: Number(b.streak) || 0, lastFull: typeof b.lastFull === 'string' ? b.lastFull : null };
  }
  // Class jobs (older saves have none: nothing running, nothing waiting).
  game.classJobs = readClassJobs(data.classJobs);
  game.autoQuestQueue = readQuestQueue(game, data.autoQuestQueue);
  // Codex mastery extras, Pest Control contracts and Stewardship (older saves have none).
  game.culling = loadCulling(data.culling);
  // Spent stat points (older saves have none).
  if (data.attrs && typeof data.attrs === 'object') {
    for (const k of ['str', 'int', 'dex']) game.attrs[k] = Math.max(0, Math.floor(Number(data.attrs[k]) || 0));
  }
  if (data.karma && typeof data.karma === 'object') {
    game.karma = { good: Number(data.karma.good) || 0, evil: Number(data.karma.evil) || 0 };
  }
  // Moral choice encounters answered, aggressive kills towards the next good
  // point, and the Paragon's last gift day (older saves have none of these).
  { const m = data.moral && typeof data.moral === 'object' ? data.moral : {}, choices = {};
    if (m.choices && typeof m.choices === 'object') for (const [id, side] of Object.entries(m.choices)) if (side === 'good' || side === 'evil') choices[id] = side;
    game.moral = { choices, heroKills: Math.max(0, Math.floor(Number(m.heroKills) || 0)), giftDay: typeof m.giftDay === 'string' ? m.giftDay : null }; }
  loadLiving(game, data.living);   // region reputation and remembered deeds (older saves have none)
  if (data.clue && typeof data.clue === 'object' && Array.isArray(data.clue.spots)) game.clue = data.clue;
  if (typeof data.specEnergy === 'number') game.specEnergy = Math.max(0, Math.min(100, data.specEnergy));
  // A cast points to a live NPC and has no cost until release. Never
  // resurrect an in-progress action when switching characters or loading.
  game.casting = null;
  game.skillPoints = Number.isFinite(data.skillPoints) ? Math.max(0, Math.min(MAX_SP, data.skillPoints)) : MAX_SP;
  // Blessings and Faith (blessings.js). Older saves have neither: the old toggled
  // prayers were never saved (an `activePrayers` list is still taken if present),
  // so they start with nothing equipped and a full bar, as they used to reload.
  // The loadout is trimmed to the Prayer level's slots and conflict groups.
  { const list = Array.isArray(data.blessings) ? data.blessings : Array.isArray(data.activePrayers) ? data.activePrayers : [];
    game.activePrayers = new Set(trimBlessings(game.skills.prayer, list.filter((id) => typeof id === 'string')));
    // A save from before the rework has no loadout: start it with the best blessings
    // for its fighting style, so nobody loses their prayer bonuses in the change.
    if (!Array.isArray(data.blessings) && !game.activePrayers.size) game.activePrayers = new Set(starterBlessings(game.skills.prayer, game.combatMode?.() || 'melee'));
    game.prayerPoints = typeof data.prayerPoints === 'number' && data.prayerPoints >= 0 ? Math.min(data.prayerPoints, game.maxPrayer()) : game.maxPrayer(); }
  game.running = data.settings?.running ?? game.running;
  // A Priest or a Zealot casts only its own elements: a save from before they had
  // them (or any other spell not its class's) loads onto the class's first.
  game.player.spell = classSpell(game.jobClass, game.player.spell).id;
  game.pendingClassChoice = !game.jobClass && !game.pendingStyleChoice;
  // Herblore boosts still running, and crops still growing in their patches.
  game.potions = {};
  if (data.potions && typeof data.potions === 'object') {
    for (const [id, ms] of Object.entries(data.potions)) if (POTIONS[id] && ms > 0) game.potions[id] = Math.min(ms, POTIONS[id].ms || 0);
  }
  // The kampong home goes up before the crops are put back: some of them grow in its patches.
  game.home?.load(data.home);
  game.hawker?.load(data.hawker);   // older saves have none: no stall yet
  game.orchids?.load(data.orchids);   // older saves have none: empty pots (after the home: the shade-house stands beside it)
  game.enchanting?.load(data.enchanting);   // older saves have none: no glyphs yet
  game.bees?.load(data.bees);   // older saves have none: every hive empty (after the home: its hives go up with it)
  game.tinkering?.load(data.tinkering);   // older saves have none: every gadget as good as new
  game.wau?.load(data.wau);   // older saves have none (after the home: the kite pole stands beside it)
  game.songbirds?.load(data.songbirds);   // older saves have none: no birds yet
  game.festivals?.load(data.festivals);   // older saves have none: nothing greeted or given yet
  if (Array.isArray(data.farms)) {
    for (const f of data.farms) {
      const o = game.world.objectAt(f.x, f.y);
      if (o && o.def.type === 'farm' && CROP_BY_ID[f.crop]) {
        o.crop = f.crop;
        o.growLeft = Math.max(0, Number(f.left) || 0);
        o.growTotal = Number.isFinite(f.total) && f.total > 0 && f.total >= o.growLeft ? f.total : undefined;
      }
    }
  }
  game.keeping?.load(data.keeping);   // older saves have none: every pen unfed (after the home: its pens go up with it)
  game.economy?.load(data.economy);   // older saves have none: no landmarks restored yet
  if (data.settings?.autoGather === true) game.autoGather = true;
  const lastGather = data.settings?.lastGatherObjId;
  game.lastGatherObjId = typeof lastGather === 'string' && Object.hasOwn(OBJECTS, lastGather) ? lastGather : null;
  game.autoUpgrade = { refine: data.settings?.autoUpgrade?.refine === true, enchant: data.settings?.autoUpgrade?.enchant === true };
  game._autoUpgradeAt = game.tickCount;
  game._autoUpgradeResult = null;
  // What auto battle learned about bosses (beaten / lost to at a fight level); older saves have none.
  {
    const br = data.bossRecord, ok = (o) => o && typeof o === 'object' && !Array.isArray(o);
    game.bossRecord = { beat: {}, lost: {} };
    if (ok(br?.beat)) for (const [k, v] of Object.entries(br.beat)) if (v === true) game.bossRecord.beat[k] = true;
    if (ok(br?.lost)) for (const [k, v] of Object.entries(br.lost)) if (typeof v === 'number' && v > 0) game.bossRecord.lost[k] = Math.floor(v);
  }
  // Focus, Rested XP and the gravestone; older saves start with a full bar. Time since the save counts as time away.
  // The same seconds cannot both earn rested XP and count as active play.
  loadPlay(game, data.play, game.awaySimulation ? null : data.savedAt);
  // The Endless Gate: your best wave (older saves: none yet).
  // Time played (older saves: not counted yet).
  const initialClock = game.playMs;
  game.playMs = typeof data.playMs === 'number' && data.playMs > 0 ? data.playMs : 0;
  game.newcomer = readGuide(game, data.newcomer, initialClock);
  game.bowQuiverGiven = data.bowQuiverGiven === true;
  game.gunRoundsGiven = data.gunRoundsGiven === true;   // older saves: not yet (start() hands gun users some rounds)
  if (game.waves) game.waves.best = typeof data.waveBest === 'number' && data.waveBest > 0 ? Math.floor(data.waveBest) : 0;
  // ...and per class, and the modifiers last picked (older saves: none).
  if (game.waves) {
    game.waves.bestByClass = {};
    const bc = data.waveBestByClass;
    if (bc && typeof bc === 'object') for (const [k, v] of Object.entries(bc)) if (typeof v === 'number' && v > 0) game.waves.bestByClass[k] = Math.floor(v);
    game.waves.mods = new Set(Array.isArray(data.waveMods) ? data.waveMods.filter((id) => GATE_MODS[id]) : []);
  }
  // The Collection log and pets (older saves: empty).
  game.collection?.load(data.collection);
  game.pets?.load(data.pets);
  game.personal = data.personal ? readPersonal(data.personal, game.pets) : undefined;
  game.parenting?.load(data.parenting);
  game.lifePlay?.load(data.lifePlay);
  game.gathering?.load(data.gathering);   // skilling contracts (older saves: none yet)
  // World events' schedule and the weekly region challenge (older saves: none yet).
  game.worldEvents?.load(data.worldEvents);
  game.story?.load(data.story);   // the main story and lore pages (older saves: caught up from their quests)
  game.discovery?.load(data.discovery);   // encyclopedia discoveries (older saves: from the bag, bank and Collection log)
  if (Array.isArray(data.settings?.gatherPicks)) game.gatherPicks = new Set(data.settings.gatherPicks.filter((id) => typeof id === 'string'));
  game.gatherRanges = {};
  for (const skill of PICK_SKILLS) {
    const radius = data.settings?.gatherRanges?.[skill];
    if (GATHER_RANGES.includes(radius)) game.gatherRanges[skill] = radius;
  }
  if (data.learning) game.learning.load(data.learning);
  if (data.settings?.knowledgeStrikes === false) game.knowledgeStrikes = false;
  game.minimalHud = data.settings?.minimalHud === true;   // Settings > Minimal HUD (older saves: off)
  // Settings > World labels and Tips, and the tips this save has seen. Older
  // saves have none: labels go Smart, tips stay on, and the tips this device
  // already dismissed are carried over once by the UI (tipsFromDevice).
  game.worldLabels = ['smart', 'all', 'off'].includes(data.settings?.worldLabels) ? data.settings.worldLabels : 'smart';
  game.tipsOn = data.settings?.tips !== false;
  // Settings > Accessibility (older saves: normal text, standard colours, full motion).
  // (A saved textSize from the old Text size setting is ignored: the setting is gone.)
  game.colourBlind = data.settings?.colourBlind === true;
  game.reduceMotion = data.settings?.reduceMotion === true;
  game.screenShake = data.settings?.screenShake !== false;   // on unless turned off (older saves: on)
  game.tapClose = data.settings?.tapClose !== false;   // Settings > Tap outside a window to close it (older saves: on)
  game.depthView = data.settings?.depthView !== false;   // Settings > Depth view (older saves: on)
  game.vibration = data.settings?.vibration !== false;   // Settings > Vibration (older saves: on)
  game.immersiveHud = data.settings?.immersiveHud !== false;
  game.bossAlerts = data.settings?.bossAlerts !== false;   // the Boss Finder's alerts (older saves: on)   // Settings > Immersive HUD (older saves: on, as the owner wants)
  // Settings > Camera angle (render/projection.js); older saves: Deep, the new default.
  game.cameraAngle = ['gentle', 'deep', 'deeper'].includes(data.settings?.cameraAngle) ? data.settings.cameraAngle : 'deep';
  // The windows' remembered tabs and filters (older saves: none; windowease.js checks each value).
  game.uiMemory = data.uiMemory && typeof data.uiMemory === 'object' && !Array.isArray(data.uiMemory) ? data.uiMemory : null;
  // Settings > XP display (xpdisplay.js); older saves: Combined.
  game.xpDisplay = ['combined', 'skill', 'off'].includes(data.settings?.xpDisplay) ? data.settings.xpDisplay : 'combined';
  if (Array.isArray(data.settings?.tipsSeen)) {
    game.tipsSeen = new Set(data.settings.tipsSeen.filter((id) => typeof id === 'string'));
    game.tipsFromDevice = false;
  } else { game.tipsSeen = new Set(); game.tipsFromDevice = true; }
  const ac = data.settings?.autoCfg;
  if (ac && typeof ac === 'object') {
    // Retired species can no longer be selected or found by Auto Battle.
    const target = typeof ac.target === 'string' && Object.hasOwn(NPCS, ac.target) ? ac.target : null;
    const targetDef = NPCS[target];
    game.autoCfg = {
      eatAt: [0, 0.25, 0.4, 0.6].includes(ac.eatAt) ? ac.eatAt : 0.4,
      target: (targetDef?.boss ? targetDef.fieldParent : null) || target,
      abilities: ac.abilities !== false,
      combos: ac.combos !== false,
      bosses: ac.bosses !== false,
      // Ignore the old champions toggle. These targets follow their species.
      priority: ac.priority === 'only' ? (target ? 'normal' : 'only')
        : ac.priority === 'normal' ? 'normal' : ac.priority !== false,
      dodge: ac.dodge !== false,   // older saves: auto dodge stays on
    };
  }
  // Older saves: every skill may be used by Auto Battle.
  game.autoSkillOff = readAutoSkillOff(data.autoSkillOff);
  // Hunter onboarding: a snare for characters that never got one, once per save.
  game.snareGiven = data.snareGiven === true;
  ensureHunterSnare(game);
  loadKeep(game, data.bankKeep);   // older saves: an empty keep list
  game.trainingSafety = readSafety(data.trainingSafety);
  game.trainingPlan = readTraining(data.trainingPlan, game.awaySimulation && data.awayWork?.kind === 'plan');
  game.trainingRetreat = !!game.awaySimulation && data.awayWork?.kind === 'retreat';
  game._planAction = game._planPath = game._planWait = game._planStop = null;
  if (game.trainingPlan?.active) game.autoGather = false;
  else if (data.trainingPlan?.active && game.trainingPlan?.previousAuto) game.autoGather = true;
  game.bankKits = readBankKits(data.bankKits);
  game.loadouts = readLoadouts(data.loadouts);
  for (const { gear } of game.loadouts) {
    if (gear.shield && tomeOnly(game.jobClass) && !isTome(gear.shield.id)) gear.shield = null;
  }
  game.fisherTackleGiven = data.fisherTackleGiven === true;
  game.fishingTackle = tackleChoice(data.fishingTackle);
  game.lureWear = readLureWear(game, data.lureWear);
  // Previously these lures were menu choices. Honour the last selection once,
  // without replacing sold lures or replenishing consumables on future loads.
  if (!data.inventoryTackle) {
    for (const rig of new Set([TACKLE.grub, TACKLE[game.fishingTackle]])) {
      if (!rig.consumable && rig !== TACKLE.feather && !game.inventory.count(rig.itemId) && !game.bank.count(rig.itemId)) {
        game.inventory.add(rig.itemId, 1);
      }
    }
    game.saveSoon = true;
  }
  game._giveFisherTackle();
  // The quick bar's slots; quickbar.js cleans them on first use (older saves: none, so the defaults).
  game.quickbar = Array.isArray(data.quickbar) ? data.quickbar.map((k) => (typeof k === 'string' ? k : null)) : null;
  game.quickbarSeen = Array.isArray(data.quickbarSeen) ? data.quickbarSeen.filter((k) => typeof k === 'string') : null;
  game.combatPotionShortcut = typeof data.combatPotionShortcut === 'string' && isCombatPotion(data.combatPotionShortcut)
    ? data.combatPotionShortcut : null;
  game.shortcutBindings = readShortcutBindings(data.shortcutBindings);
  game.craftingProject = readSavedCraftingProject(data.craftingProject);
  game.tripStops = readTrip(game.world, data.tripStops);
  game.personalLandmarks = readLandmarks(game.world, data.personalLandmarks);
  game.destinations = readDestinations(game.world, data.destinations);
  game.tripTarget = null;
  game.appearance = data.appearance == null ? undefined : readAppearance(data.appearance);
  game.trophyExchange = data.trophyExchange == null ? undefined : readTrophyExchange(data.trophyExchange);
  game.fieldRecords = data.fieldRecords == null ? undefined : readFieldRecords(data.fieldRecords);
  game.lastRaincapSlot = Number.isSafeInteger(data.lastRaincapSlot) ? data.lastRaincapSlot : undefined;
}
