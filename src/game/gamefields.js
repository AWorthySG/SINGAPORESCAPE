// The fields a Game picks up during play, declared before the world is built.
//
// A Game used to gain most of these lazily, on the frame something first
// needed them: auto battle's route memos, a fight's strike and ability notes,
// the warmth of a fire, the reputation tally and so on (about 70 in a few
// minutes of auto battle). Each new property gave the Game a new hidden class,
// and every optimised function that had read the old one threw its machine
// code away: bursts of 30-50 deoptimisations, a stutter each, through a
// session (the first fight, the first ability, the first level-up...). It
// also left the Game a handful of properties short of V8's limit, past which
// it turns the whole object into a slow dictionary for the rest of the
// session.
//
// Game extends this class so that V8 counts these fields when it sizes a
// Game, and keeps room for all of them (and more) inside the object. Every
// field starts undefined, exactly what reading the missing property gave, so
// nothing that reads them behaves differently. No code asks whether the Game
// owns one of these (`in`, hasOwn, Object.keys) except returnWorld.js, which
// deletes and rebuilds everything with the world; the settings it keeps
// (`retained` there) are left out of this list on purpose, as are the Game's
// methods and accessors.
//
// The list came from logging the keys a Game gains while playing (town, auto
// battle with every class style, gathering, quest travel; headless and in the
// browser) plus every `this.x =` in game.js and `game.x =` in src/game that
// the world build does not set. A field missing from here still works: it
// only re-shapes the Game once, as before. Add new lazily-set Game fields here.

export class GameFields {
  constructor() {
    // Plain named stores, one per field: V8 sizes the object from them.
    this._abAoe = undefined; this._abAoeAt = undefined; this._abCleave = undefined; this._abHit = undefined;
    this._abRider = undefined; this._abStun = undefined; this.activeRoute = undefined;
    this._aggroAttackers = undefined; this._aimSpot = undefined; this._allyFoes = undefined;
    this._lockSearch = undefined;
    this._allyFoesTick = undefined; this._allyNews = undefined; this._alStyle = undefined;
    this._ammoSaidAt = undefined; this._aoeCritCh = undefined; this.appearance = undefined;
    this.arenaDuel = undefined; this._arenaWatching = undefined; this._around = undefined;
    this.attackHeld = undefined; this._autoBattleStoppedByMove = undefined; this._autoBossNext = undefined;
    this._autoBossTrip = undefined; this._autoDanger = undefined; this._autoFight = undefined;
    this._autoHeadNext = undefined; this._autoIdleSaid = undefined; this._autoLife = undefined;
    this._autoPickedRoute = undefined; this._autoPickPending = undefined; this._autoPickRetry = undefined;
    this._autoQuestFight = undefined; this._autoQuestKeepBattle = undefined; this._autoQuestMark = undefined;
    this._autoQuestSkip = undefined; this._autoQuestStep = undefined; this._autoQuestStuck = undefined;
    this._autoResume = undefined; this._autoRetarget = undefined; this._autoRouteBudget = undefined;
    this._autoRoutes = undefined; this._autoTop = undefined; this._autoTopFor = undefined;
    this._autoTravel = undefined; this._autoTrip = undefined; this._autoUpgradeResult = undefined;
    this.awayEnabled = undefined; this.awaySimulation = undefined; this.backgroundProgress = undefined;
    this.backgroundSaveBatch = undefined; this.bankKeep = undefined; this.bankKits = undefined;
    this.classJobs = { active: null, ready: {}, times: {} };   // class jobs (classquests.js freshClassJobs); saved, so a fresh game round-trips
    this._bankSpots = undefined; this._batchNews = undefined; this._bossAlert = undefined;
    this.bossAlerts = undefined; this._bossLairs = undefined; this.bossTrack = undefined;
    this.bowQuiverGiven = undefined; this.braceAbility = undefined; this.braceCounter = undefined;
    this._castElement = undefined; this._castingSpell = undefined; this._chaseRetryAt = undefined;
    this.checkAwayBudget = undefined; this.chiAt = undefined; this._chiTick = undefined;
    this.classField = undefined; this._classStepPath = undefined; this._classStrike = undefined;
    this._cmdPlaces = undefined; this._codexHabitat = undefined; this.combatPotionShortcut = undefined;
    this._consecrated = undefined; this._courses = undefined; this.craftingProject = undefined;
    this._crowd = undefined; this._cullSeed = undefined; this._cycle = undefined; this.deeds = undefined;
    this._delegatedAt = undefined; this.depthPaused = undefined; this.destinations = undefined;
    this._dodgeTo = undefined; this._dodging = undefined; this._enchantOffers = undefined;
    this._farms = undefined; this._fieldLap = undefined; this.fieldRecords = undefined;
    this.firstJourney = undefined; this.fisherTackleGiven = undefined; this._fleeing = undefined;
    this._followerCount = undefined; this._followersMade = undefined; this._followerTick = undefined;
    this._followUps = undefined; this._ftMemo = undefined; this._gatherUpgradeDue = undefined;
    this._gatherWaitingNode = undefined; this._gatherWaitSaid = undefined; this._goldenWas = undefined;
    this.groundMarks = undefined; this._guards = undefined; this.gunRoundsGiven = undefined;
    this._hand = undefined; this._heldEarly = undefined; this._hitMode = undefined;
    this._holdRetryAt = undefined; this.hudCalmed = undefined; this._interactBox = undefined;
    this._interactObjs = undefined; this.interactTarget = undefined; this.islandLife = undefined;
    this._islandMusicTipReady = undefined; this._islandPaceAt = undefined; this._karmaSeen = undefined;
    this._lairRegions = undefined; this._lastHitDmg = undefined; this.lastRaincapSlot = undefined;
    this._lastWorldBossId = undefined; this._leaving = undefined; this._life = undefined;
    this._lifeSeen = undefined; this.loadouts = undefined; this._lookupPlaces = undefined;
    this._loreTiles = undefined; this._lvlFxTick = undefined; this._manualWalk = undefined;
    this._mechActive = undefined; this._near = undefined; this._noFoeSaid = undefined;
    this._objRegions = undefined; this._pendingCrit = undefined;
    this._perkCtx = undefined; this.personalLandmarks = undefined; this._photoFrame = undefined;
    this._planAction = undefined; this._planPath = undefined; this._planStop = undefined;
    this._planWait = undefined; this.professionCombat = undefined; this._professionTick = undefined;
    this._prompt = undefined; this._qbClean = undefined; this._questFamily = undefined;
    this._questTarget = undefined; this.quickbar = undefined; this.quickbarSeen = undefined;
    this._quipAt = undefined; this._quipN = undefined; this._quipTarget = undefined;
    this._reflectLeft = undefined; this._reflectTick = undefined; this._regenAcc = undefined;
    this._regionList = undefined; this.rep = undefined; this.replayingOnReturn = undefined;
    this._residentsAbout = undefined; this._respawnAt = undefined; this.resumeTask = undefined;
    this._retreatingFromAutoBattle = undefined; this._rqFoes = undefined;
    this._rqSaid = undefined; this._rqSpots = undefined; this._sailingSerial = undefined;
    this.saveBackedUp = undefined; this.saveWarned = undefined; this._sealCargoObjects = undefined;
    this.shadowCast = undefined; this.shadowThrow = undefined; this.shortcutBindings = undefined;
    this._shotAmmo = undefined; this._sigAoe = undefined; this._signatureHit = undefined;
    this._skillTpReady = undefined; this.skipPresentation = undefined; this._sorcererCurses = undefined;
    this._strikeAb = undefined; this.supportPose = undefined; this.tapClose = undefined;
    this.tipsFromDevice = undefined; this.trainingPlan = undefined; this.trainingRetreat = undefined;
    this.trainingSafety = undefined; this._travelApproach = undefined; this.tripStops = undefined;
    this.tripTarget = undefined; this.trophyExchange = undefined; this.uiMemory = undefined;
    this._unlockSeed = undefined; this._warmMsg = undefined; this.warmth = undefined;
    this.warmthFire = undefined; this._wasNight = undefined; this._wbTowns = undefined;
    this._worldBoss = undefined; this._worthCache = undefined; this.xpDisplay = undefined;
    this._zoneLeft = undefined; this.autoSkillOff = undefined;
  }
}
