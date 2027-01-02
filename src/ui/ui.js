import { adventureGuide, visitStudio } from './adventureGuide.js';
import { addZoomSetting } from './worldZoom.js';
import { contractLabel } from '../game/raidTreasury.js';
import { openOverseasAtlas } from './overseasAtlas.js';
import { openOverseasQuests } from './overseasQuests.js';
import { overseasQuestHint, followOverseasGoal } from '../game/overseasQuests.js';
import { EXPEDITION_TIERS } from '../data/expeditions.js';
import { raidSupplyState } from '../game/raidSupplies.js';
import { raidDefenceStatus } from '../game/raidDefence.js';
import { RAID_PRIORITIES, nextBuilding, orderSiege } from '../game/siege.js';
import { goToRaidBuilding, goToRaidFoe, goToRaidObjective, goToRaidPerson, stopTownRaid } from '../game/townRaid.js';
import { openTownRaid, openRaidSupplies } from './expeditions.js';
import { returnToSingapore } from './countryMap.js';
import { clearGameTimer, gameNow, realNow, requestGameFrame, setGameTimeout } from '../core/loop-controller.js';
import { unwrapChristmasGift } from '../game/christmas.js';
import { awakeningCue } from '../game/awakenings.js';
import { awakeningTip, awakeningStatus, openAwakenings, paintAwakening } from './awakeningui.js';
import { mutationButton, mutationNews, mutationTip, openMutations, paintMutationShortcuts } from './skillMutations.js';
import { openCombatTool } from './combatWorkshop.js';
import { renderBossParts } from './bossParts.js';
import { manualComboCue } from '../game/manualCombos.js';
import { comboOption, manualComboGuide, manualComboTip, paintManualCombo } from './manualComboUI.js';
import { paintThumbCombo, thumbChoice } from './thumbCombo.js';
import { AWAKEN_LEVEL } from '../data/awakenings.js';
import { showSkillCast, paintRoundHint } from './combatCues.js';
import { bindThumbTarget } from './thumbTarget.js';
import { bindAttackDrag } from './attackDrag.js';
import { tradeParadeLight } from '../game/parade.js';
import { installJourneyNotices, openFirstJourney, showProgressionUnlock } from './journeyui.js';
import { installBossFinder, bossTrackRows, bossTrackStatus, drawBossLairs } from './bossfinderui.js';
import { goToBoss, trackInfo } from '../game/bossfinder.js';
import { heritageTownAt, rememberDestination } from '../game/destinations.js';
import { favouriteControl, mountLandmarkControls, mountSavedDestinations } from './destinationui.js';
import { CLASS_PLAY, CLASS_TIPS, classShelf } from '../data/classRoster.js';
import { CLASSES, CLASS_BY_ID, WEAPON_TYPE_NAMES, starterWeapon, canWear, ARMOUR_FAMILY, ARMOUR_FAMILIES, canWield, classWeaponNames, shieldBarred, noShieldMsg, weaponTypeOf, sigBarred, tomeOnly } from '../data/classes.js';
import { SKILL_HOURS, windowLabel } from '../data/skillhours.js';
import { JOB_KITS } from '../data/jobs/index.js';
import { tuitionSubjects } from '../data/jobs/street.js';
import { classPerks, classKeyPerks } from '../game/classperks.js';
import { classAccent } from '../data/classColours.js';
import { LIFE_PERKS, LIFE_PERK_SKILLS, LIFE_PERK_FULL_LEVEL, LIFE_PERK_MAX_LEVEL, LIFE_PERK_TOP_LEVEL, lifePerkText, lifePerkNext } from '../game/lifeperks.js';
import { unlockTipText } from '../game/skillunlocks.js';
import { installHomeUI } from './homeui.js';
import { installHawkerUI } from './hawkerui.js';
import { installOrchidUI } from './orchidui.js';
import { openLifePlay } from './lifePlay.js';
import { installWauUI } from './wauui.js';
import { installSongbirdUI } from './songbirdui.js';
import { rewardQuantity } from './purchaseui.js';
import { installEconomyUI, coinRerollButton } from './economyui.js';
import { installStoryUI } from './storyui.js';
import { installOverheadHud } from './overheadhud.js';
import { openConversation } from './dialogueui.js';
import { journalResults, renderQuestJournal, scrollToQuestCard } from './questjournal.js';
import { restoreQueueEdit } from './questqueue.js';
import { classJobLine } from '../game/classquests.js';
import { deferSlotArt, placeSlots, rememberViewportRows, showViewportRows, watchBagWindow } from './slotgrid.js';
import { openCooking, openSmelting, openCrafting, openSmithing, openTradeStation } from './stationui.js';
import { displayGearTier, gearLevelText, gearSlotLabel, openGearComparison, openGearSlot } from './gearcompareui.js';
import { fieldworkLabel, fieldworkStatus, fieldworkSummary } from './fieldworkStatus.js';
import { signatureAbilitiesHTML } from './signatureui.js';
import { craftingChecklist, craftingPlan } from '../game/craftingtracker.js';
import { installPathUI } from './pathui.js';   // your path, Crossroads, quest choices
import { installReputationUI } from './reputationui.js';
import { personalise } from '../game/memory.js';
import { townConsequenceDialogue } from '../game/consequences.js';
import * as Mercs from '../game/mercenary.js';
import { PERK_SKILLS, PERK_TRACKS, PERK_EVERY, trackPerks, rankName } from '../data/perks.js';
import { actorPortrait, heroArtSrc, portraitFor } from '../render/sprites.js';
import { hasWhiteMatte } from '../render/worldcutout.js';
import { wayfindingInfo } from '../game/wayfinding.js';
import { bindSkillPreviews } from './skillPreview.js';
import { HeroStage, swingActor, prefersReducedMotion } from './title.js';
import { mountClassTrial } from './classtrial.js';
import { installClassFinder, installMatch, confirmBeginnerChange, openNewcomer } from './newcomer.js';
import { ITEMS, gearSignature, getItem } from '../data/items.js';
import { signatureDesign } from '../game/signaturetiers.js';
import { canImproveQuality } from '../game/gearquality.js';
import { bagItemType } from './inventorytypes.js';
import { CROP_BY_SEED } from '../data/trades.js';
import { SKILLS, SKILL_BY_ID, SKILL_GROUPS } from '../data/skills.js';
import { SKILL_GUIDES } from '../game/skillguide.js';
import { agilityBonusHTML } from './agilityBonuses.js';
import { updateTrainingXp } from './skillXpBonuses.js';
import { focusTimer } from './bonusTimers.js';
import { openSkillGuide as openGuide, gatherPicksHTML, mountItemSourcePanel, openItemSourcePanel } from './skillguideui.js';
import { openFishingTackle } from './fishingui.js';
import { TACKLE, tackleForItem } from '../data/fishingWaters.js';
import { lureCondition } from '../game/lureWear.js';
import { OBJECTS } from '../data/objects.js';
import { AWORTHY_SETS } from '../data/aworthyEquipment.js';
import { SUBJECTS, SUBJECT_BY_ID, TOPICS, TOPIC_BY_ID } from '../data/questions.js';
import { DAILY_COUNT } from '../game/learning.js';
import * as Hawker from '../game/hawker.js';
import { buildReport, verifyReport } from '../game/report.js';
import { getDialogue } from '../data/dialogue.js';
import { moralDialogue, MORAL_BY_ID, MORAL_EVENTS, moralCoins } from '../data/moralEvents.js';
import { ALL_MONSTER_IDS as MONSTER_IDS, ALL_BOSS_IDS as BOSS_IDS, getNpc, rankOf } from '../data/npcs.js';
import { skillProgress, skillXpToNext, maxLevelFor } from '../data/xp.js';
import { stackLabel, capitalize, formatNumber, shortNumber, hudNumber, aOrAn } from '../core/utils.js';
import { RHYTHM_MAX, levelBonuses, playerMagicVsNpc, ultimateHitScale } from '../game/combat.js';
import { CHI, chiStacks } from '../game/monk.js';
import { PROFESSION_MAX, PROFESSION_RESOURCE, professionPoints } from '../game/professionCombat.js';
import { JOB_TIPS } from '../game/jobs/tips.js';
import { classPassivesGuideHTML, professionMeterGuide } from './classpassivesguide.js';
import { AOE_RADIUS, ELEMENTS, ELEMENT_MATCHUP, spellsFor, classSpell } from '../data/magic.js';
import { buildBlessingsPanel, renderBlessingsPanel, renderFaithOrb } from './blessingsui.js';
import { ACHIEVEMENTS, rewardFor } from '../data/achievements.js';
import { QUESTS } from '../data/quests.js';
import { SLAYER_REWARDS, SLAYER_FULL_LEVEL, SLAYER_HELM_DMG, slayerBuffs, nextSlayerUnlock } from '../data/slayer.js';
import { mountMrtDirectory, mrtBadgesHTML } from './mrtDirectory.js';
import { atlasDestination, renderSingaporeAtlas } from './atlas.js';
import { mapTravelWarning, mountMapSearch, renderTerrainMap } from './terrainmap.js';
import { addTripStop } from '../game/tripplanner.js';
import { openFieldRecords, openFieldWeather } from './fieldui.js';
import { installHudEditor } from './hudEditor.js';
import { installTouchLayout } from './touchlayout.js';
import { installPhoneVitals } from './phoneVitals.js';
import { installPhoneField } from './phoneField.js';
import { installWorldFolds } from './worldFolds.js';
import { installActiveBuffHud } from './activeBuffHud.js';
import { enrichBuffs } from './activeBuffEffects.js';
import { bindQuickStep } from './quickStep.js';
import { installDesktopCombat, companionChoices } from './desktopCombat.js';
import { bindSkillAim } from './skillAim.js';
import { installMobilePlay } from './mobileplay.js';
import { computerControlRows } from './computerControls.js';
import { installPhoneDock } from './phoneDock.js';
import { EQUIP_SLOTS, canDualPair, isTackleBox, isTwoHanded, offhandBlocked, takesQuiver, takesTackleBox } from '../game/equipment.js';
import { itemCategory } from '../game/inventory.js';
import { MASTERY_RANKS, MAX_ENCHANTS, rankProgress, enchantLabel, compareEnchantOffer, masteryTypeName, STONE as UP_STONE, WARD as UP_WARD } from '../game/mastery.js';
import { MAX_REFINE, SCROLL as REFINE_SCROLL, refineCost, refineOdds, refineTag, refinedBonuses } from '../game/refine.js';
import { glyphMark, glyphSig, glyphTipHTML } from './enchantui.js';
import { glyphUsageHTML } from './glyphguide.js';
import { planCarry, carrySummary } from '../game/carry.js';
import { MATERIAL_KINDS, feedKind, FEED_CAP, FEED_CAP_RANK, materialKind } from '../game/materials.js';
import { SHRINE_TRACKS, SHRINE_TRACK_IDS, trackText } from '../game/shrine.js';
import { isSalvageable, sameKind, nearOfferingShrine } from '../game/salvage.js';
import { QUALITY, qualityName, qualityNameHTML } from '../game/loot.js';
import { ranksCardHTML, openRanksGuide, masteryLine, masteryProgressText, qualityLine, wornIndicators, wornKeyHTML } from './ranksui.js';
import { openSacrifice, openSacrificeFrom, openDismantle, shrineGearSection, askOffer, redraw } from './salvageui.js';
import { hotOffer, TAP_HINT, HOT_HINT } from './shrinehot.js';
import { monumentPrayerSection, shrineGoodsSection, askGoods, shrineMaxButton } from './shrineui.js';
import { goodsKind } from '../game/offerings.js';
import { ATTRS, ATTR_NAMES, attrSummary, attrForMode, MAX_STAT_POINTS, RESET_COST_PER_POINT, holdRepeatDelay } from '../game/attributes.js';
import { STAT_LABELS, STAT_HELP, baseAttackSeconds, compareGear, deltaText, effectiveRating, gearBonusText, gearBySlot, gearRating, gearStatValue, meetsReq, weaponStyle } from '../game/gear.js';
import { autoAttackPower } from '../game/attackPace.js';
import { COMBAT_BEAT_MS, TILE, LEARNING_ENABLED, TICK_MS } from '../config.js';
import { cancelMapPaint, mapPaintBusy, requestMapPaint } from '../render/mapWorker.js';
import { paintMinimapTerrain, sameMinimapTerrain, minimapNpcKind, minimapFoeClusters, drawMinimapDots, drawMinimapTarget, MINIMAP_DOT, MinimapChunks, startMapBake, bakeInSpareTime, minimapObjectBadge, minimapNpcBadge, BADGE_ESSENTIAL, badgeSprite, minimapRing, rimPoint, MINIMAP_ZOOMS, minimapZoomAt } from '../render/minimapart.js';
import { walkingRoute, drawTravelDestination, drawWalkingRoute } from '../render/maproute.js';
import { exportSaveCode, importSaveCode } from '../game/save.js';
import { currentSpell, statSheet } from '../game/statsheet.js';
import { abilityTiming, MAX_SP, SP_REGEN } from '../game/skillTiming.js';
import { hasteLabel, skillPointLabel, timingSummary, timingDetails } from './skillTimingText.js';
import { refreshStatsPanel } from './statspanel.js';
import { gearWorthNotes, gearSwapWorth, fmtWorth, worthTable } from '../game/statworth.js';
import { openCodex, monsterAtScreen, openCompendium } from './codexui.js';
import { setLinkedText } from './links.js';   // names that open their encyclopedia entry
import { openEntry, openSearch } from './encyclopediaui.js';
import { openPestOfficer, contractTrackerRows, stewardLineHTML, cullingInvOptions } from './cullingui.js';
import { eventTrackerRows, drawEventMarker, renderEventHud, runWorldEventNotice, eventDestination } from './worldeventsui.js';
import { openTrails, pendingTrails, trailNotice } from './hiddenTrails.js';
import { WindowMemory, initWindowEase, toggleTapClose, focusSoon } from './windowease.js';   // windows remember where you were; tap outside to close
import { autoSkillTip, bindAutoSkillToggle, mountAutoSkills, paintAutoSkillBadges } from './autoSkillsui.js';
import { itemIconSVG, skillIconSVG, tabIconSVG, sunIconSVG, moonIconSVG, abilityIconHTML, spellIconHTML, playIconHTML, lazyIcon, glyphArtHTML, hudAbilityIcon, hudSkillIcon } from '../render/icons.js';
import { rankBadgeHTML } from '../render/rankart.js';   // a ranked monster's badge (Young to Divine)
import { ABILITY_BY_ID, abilitiesFor, ACTIVE_STRIKE_NOTE, AWORTHY_RESOLVE, CLASS_TECHNIQUES, vehiclePassive } from '../data/abilities.js';
import { SHORTBOW_ARROWS, SHORTBOW_ARROW_DMG } from '../game/volleys.js';
import { weaknessOf, armourTierOf, ARMOUR_TIERS, levelFlatDmg } from '../game/combat.js';
import { isBone } from '../data/bones.js';
import { RACES, RACE_BONUS, raceOf, weaponsFor, weaponTypeName, WEAPON_VS_RACE } from '../data/races.js';
import { WaveHud } from './wavehud.js';
import { PlayHud } from './playhud.js';
import { WarmthChip } from './warmthchip.js';
import { CompactHud, routeOnLifeCard } from './compacthud.js';
import { Haptics } from './haptics.js';
import { quickItemActions } from './touchActions.js';
import { ImmersiveHud } from './immersivehud.js';
import { feedAllPlan, feedAll } from '../game/feedall.js';   // "Feed materials to worn gear" in one go
import { GEAR_PURPOSES, upgradeSlots } from '../game/bestpick.js';
import { baseGearGame, gearEffectsKey } from '../game/gearscore.js';
import { gearMarker } from '../game/gearmark.js';   // ▲ / ▼ on gear against what you wear (cached)
import { gearMarkHTML, gearMarkIcon, gearMarkTag } from './gearmarkui.js';
import { improveCount, wornPieces } from '../game/smartgear.js';
export const COLLAPSE_V = 3;   // the saved fold states' version (see _loadCollapse)
const COMPACT_MENU = '(pointer: coarse), (max-width: 540px), (max-height: 500px)';
// While the stylesheets hide the hover line (touch screens), it is looked at again this often (setHoverText).
const HOVER_RECHECK_MS = 2000;
const MINIMAP_PRIORITY = ['mrt', 'ferry', 'bank', 'boss', 'shop', 'gate', 'shrine', 'smith'];
export const TIP_LINGER_MS = 1000;   // an item's hover description stays this long after the pointer leaves
export const CHAT_LINES = 120;   // the chat keeps (and its log shows) this many lines
const COMBAT_LOG_DRAW_MS = 120;
const COMBAT_LOG_GROUPS = new Set(['damage', 'skill', 'kill', 'loot']);
export const FAITH_DRAW_MS = 100;   // the Faith orb and Blessings panel redraw at most this often in a fight
export const MINIMAP_LONG_NAME = 16;   // a minimap area name longer than this is set smaller (setRegion)
import { NoticeLane, afterLayout } from './noticelane.js';
import { QuickSlot, interactCaption, trackerHTML, loadTrackerFolded, saveTrackerFolded, loadTrackerSelection, saveTrackerSelection, sheetSnap, objectiveRowHTML, questTrackerRow } from './hudease.js';
import { activityCaption, recordActivity } from './activitylog.js';
import { QuickBar, typing } from './quickbar.js';
import { openKeyboardControls, showShortcutHint } from './keyboard.js';
import { BOSS_FINDER_SHORTCUT, ENCHANT_SHORTCUT, LOCAL_MAP_SHORTCUT, PANEL_SHORTCUTS, REFINE_SHORTCUT, SACRIFICE_SHORTCUT, shortcutLabel } from '../data/keyboard.js';
import { CmdSearch } from './cmdsearch.js';
import { addCollectionButton } from './collectionui.js';
import { renderHpBar } from './hpbar.js';
import { PanelSizer } from './panelsize.js';
import { desktopControls } from './deskPerformance.js';
import { isInstalled } from '../pwa.js';
import { mountInstallSetting } from './installation.js';
import { settingCommand, SETTING_NOTES, deviceProfileControl, graphicsControl, contentPackSettings, sectionArt, noteHTML, fillNote, showSettingsPage, settingsBanner } from './settingsui.js';
import { browserEdition, desktopApp, phoneSolo, privateEdition } from '../core/privateEdition.js';
import { mountAwayPush } from './awayPush.js';
import { TIPS, TIPS_KEY, TIP_MS, nextTip, markTipSeen, tipsSeen, tipText } from './tips.js';
import { labelMode, nextLabelMode, LABEL_MODE_NAMES, questNpcIds } from '../render/worldlabels.js';
import { depthRequested, keepDepth } from '../render/depthview.js';
import { installDepthNote } from './depthnote.js';
import { onRedraw, drawHud, applyAccessibility, playCloseGhost, inlineIcon, setAttr, setText, setHidden, setStyle } from './uifx.js';

const RESUME_FIRST = new Set(['hp', 'prayer', 'abilities', 'spec', 'run', 'quickslot']);
const RESUME_HUD_MS = 2;
const RESUME_HUD_BATCH = 6;
const SECONDARY_PANELS = new Set(['statsTab', 'achievements', 'journalProgress', 'equipBestBar', 'worldevents', 'classPassives']);

// Capture work at scheduling time as well as at execution. This includes the
// last short slice of a return, even if catch-up never needed another frame.
function holdDraw(ui, draw, urgent) {
  if (ui.game?.backgroundProgress && typeof requestAnimationFrame === 'function') ui.holdReplayDraws?.();
  if (!ui._replayDraws) return false;
  ui._replayDraws.set(draw, urgent);
  return true;
}
import { installPressStates, easeHeight, swapIn, equipIn, staggerIn, bump, sheetCloseGhost, motionOff } from './motion.js';
import { mechLabel } from '../game/bossmech.js';
import { foeDebuffs } from '../game/debuffs.js';
import { battleBarFoe, renderBossBar, watchBossBarSize } from './bossbar.js';
import { nextTrackerGoal, startTrackerGoal, whatNextTrackerRows, watchUpgrades, watchGoals } from './whatnextui.js';
import { levelNews, levelNewsText } from '../game/levelnews.js';
import { XpDisplay } from './xpdisplay.js';
import { crossesMilestone, xpDisplayMode, nextXpDisplay, XP_DISPLAY_NAMES } from '../game/xptrack.js';
import { regionDialogue } from '../game/regionquests.js';
import { installLifeSkillUI, lifeTrackObjectives } from './lifeskillui.js';
import { isRound, isArrow, ammoKind, ofKind } from '../game/rounds.js';
import { raceBadgeSrc } from '../render/raceart.js';
import { hudFlag, panelFlags } from './hudflags.js';

// Big windows most players don't open in their first minutes. Their code is
// fetched the first time one opens (UI._openLazy), so a slow phone parses and
// compiles less at start-up; once it has arrived they open at once, as before.
// Each is a plain import('./x.js'), which the site build keeps as its own chunk
// (tools/build-site.mjs) and tools/modulepreload.mjs leaves out of the preloads.
function lazyModule(load) {
  const lazy = {
    module: null,   // set once the code has arrived: from then on the window opens synchronously
    pending: null,
    load: () => lazy.pending ??= load().then((module) => (lazy.module = module), (error) => {
      lazy.pending = null;   // a dropped connection: the next opening tries again
      throw error;
    }),
  };
  return lazy;
}
const TRADE_WINDOWS = lazyModule(() => import('./tradeui.js'));   // the bank and shops
const SMART_GEAR = lazyModule(() => import('./smartgearui.js'));   // "Improve worn gear", and the run cards in Refine and Enchant
const COMBAT_GUIDE = lazyModule(() => import('./combatstatguide.js'));   // "How stats are calculated"

/** Each attribute's picture on the Combat tab's Attributes page: the painted
 *  skill it powers (the flexing Strength, the wizard, the archer). */
const ATTR_ART = { str: 'skill-strength', int: 'skill-magic', dex: 'skill-ranged' };
const KNOWLEDGE_SUBJECT_ART = { econ: 'item-coins', math: 'spell-maths_strike', english: 'item-codex_quill' };

function skillStrikeDetails(ab, weaponType) {
  const strike = ab.kind === 'attack' ? ab : ab.strike;
  if (!strike) return '';
  const hits = ab.mode === 'magic' ? 1 : strike.hits || 1;
  const damage = strike.dmgMul ?? 1;
  const details = [];
  if (weaponType === 'shortbow') {
    const perArrow = +(damage * SHORTBOW_ARROW_DMG).toFixed(3);
    details.push(`${hits} ${hits === 1 ? 'volley' : 'volleys'} of ${SHORTBOW_ARROWS} arrows at ${perArrow}× base damage each`);
  } else {
    details.push(hits === 1 ? `${damage}× base damage` : `${hits} hits at ${damage}× base damage each`);
  }
  if (strike.guaranteed) details.push('Rolls at least half the maximum damage');
  if (strike.postRollMult) details.push(`After the roll, each hit deals ${+strike.postRollMult.toFixed(2)}× damage before crits`);
  if (ultimateHitScale(strike, 1) > 1) details.push('Bonus strikes add extra power across the entire flurry');
  if (strike.aoe) {
    const centre = strike.smoke ? 'you' : strike.groundAim ? 'your aim point or target' : 'the target';
    details.push(ab.tier === 'ultimate'
      ? `Hits enemies within ${strike.aoe} tiles of ${centre}`
      : `Base radius of ${strike.aoe} ${strike.aoe === 1 ? 'tile' : 'tiles'} around ${centre}`);
  }
  return `<br><span class="sk-meta">${escapeHtml(details.join(' · '))}</span>`;
}

// These are additional effects for the two skills. The spellbook also
// shows each subject's regular effect, which applies on every cast.
function subjectBonus(spell) {
  return spell.cls === 'tuition_teacher' && tuitionSubjects.find(s => s.id === spell.element)?.effect;
}

function tuitionGuideHTML() {
  const rows = spellsFor('tuition_teacher').map(spell =>
    `<div class="cp-row sk-row"><span class="cp-ic" aria-hidden="true">${spellIconHTML(spell.id, 28)}</span>`
    + `<span><b>${escapeHtml(spell.name)}</b> <i class="sk-meta">Magic level ${spell.level}</i><br>${escapeHtml(subjectBonus(spell))}</span></div>`);
  return '<div class="cp-head"><b>Subject bonuses</b> · Pop Quiz and Full Marks add these effects to your spell.</div>'
    + `<div class="cp-list">${rows.join('')}</div>`
    + '<p class="cp-head"><b>Try English and Maths</b> · Select English and land Worked Example. Switch to Maths and hit with Pop Quiz within 6 seconds. Maths helps this hit pierce armour. English makes your next hits stronger.</p>';
}

function classPortraitHTML(classId, size) {
  const src = heroArtSrc(classId);
  return src ? `<img src="${src}" alt="" width="${size}" height="${size}">` : '';
}

function aworthySetSkillHTML(game) {
  const equipment = game.equipment;
  let set = equipment.activeAWorthySet();
  let missing = [];
  if (!set) {
    const worn = ['head', 'body', 'legs'].map((slot) => {
      const id = equipment.get(slot);
      return id && (getItem(id).fieldBase || id);
    });
    for (const candidate of AWORTHY_SETS) {
      const needed = candidate.pieces.filter((id) => !worn.includes(id));
      if (needed.length < (set ? missing.length : candidate.pieces.length)) { set = candidate; missing = needed; }
    }
  }
  if (!set) return '';
  const ready = !missing.length;
  const slots = missing.map((id) => getItem(id).equip.slot);
  const requirement = ready ? 'Available on your combat bar.' : `Equip the matching ${slots.join(' and ')} to unlock.`;
  return `<div class="eq-aworthy-skill" data-ready="${ready}"><span aria-hidden="true">${abilityIconHTML(AWORTHY_RESOLVE.id, 34)}</span>`
    + `<div><b>${escapeHtml(AWORTHY_RESOLVE.name)}</b><small>${escapeHtml(set.name)} · ${set.pieces.length - missing.length}/${set.pieces.length} worn</small><small>${requirement}</small></div></div>`;
}

// Use the same affordable spell as the combat stat sheet when the selected
// spell is out of runes. A preview may have no live spellbook.
function attackSeconds(game) {
  const spell = game.combatMode?.() === 'magic' && game._hasRunes && game.bestSpell ? currentSpell(game) : null;
  return game.attackInterval(spell) * COMBAT_BEAT_MS / 1000;
}

const EQUIP_LAYOUT = [
  'weapon', 'shield', 'head', 'body',
  'legs', 'hands', 'feet', 'cape',
  'amulet', 'ring', 'ammo',   // gun rounds or a bow's arrows (rounds.js)
];
const EQUIP_BEST_RANKING = `Compares the gear you wear and carry as if each piece were refined to ★${MAX_REFINE} with the best enchantments it can roll for your combat style.`;
const EQUIP_BEST_AIMS = {
  general: ['General', 'Balances regular monster and boss damage, counting attack speed and armour pierce.'],
  packs: ['Packs', 'Weights monster damage and how many enemies your attacks can hit.'],
  bosses: ['Bosses & Champions', 'Weights boss damage and armour pierce against one armoured foe.'],
};

export { farewellSplit } from './dialogueui.js';

// Everything a finger means to press rather than drag. A phone sheet's drag
// (see _initSheets) never starts on one of these, so it never captures the
// pointer away from a tab, slot, row or button and eats its tap.
// The side panel's tabs (the tab buttons' data-view) and the views they hold.
// A tab with more than one view shows a
// row of sub-tabs at the top of the panel body to switch between them.
export const PANEL_TABS = {
  inventory: ['inventory'],
  equipment: ['equipment'],
  skills: ['skills'],
  combat: ['stats', 'passives', 'combat', 'prayer'],
  quests: ['quests', 'achievements', 'story'],
  settings: ['settings'],
};
const TAB_LABELS = { inventory: 'Bag', equipment: 'Gear', skills: 'Skills', combat: 'Combat', quests: 'Journal', settings: 'Settings' };
const SUBTAB_LABELS = { inventory: 'Bag', equipment: 'Worn gear', combat: 'Abilities', prayer: 'Blessings', stats: 'Stats', passives: 'Passives', quests: 'Quests', achievements: 'Awards', story: 'Story', regions: 'Regions' };
/** The tab that holds a view ('prayer' -> 'combat'). */
export const tabOfView = (view) => Object.keys(PANEL_TABS).find((t) => PANEL_TABS[t].includes(view)) || null;
const PANEL_VIEW_ORDER = Object.values(PANEL_TABS).flat();
const ITEM_SLOTS = '.inv-slot.filled, .equip-slot.filled, .item-cell';

const PRESSABLE = 'button, a, input, select, textarea, label, summary, [role="button"], '
  + '.tab-btn, .inv-slot, .equip-slot, .item-cell, .prayer-cell, .quest-row, .ctx-item, .dialogue-option';

/** Whether a pointerdown on this element may start dragging a sheet. */
export function sheetDragStarts(target) {
  return !target?.closest?.(PRESSABLE);
}

/** Attack and Target distinguish taps from directional picks. Interact still
 *  acts on press. All three controls accept assistive clicks. */
export function bindPlayButtons(game, doc = document, ui = game.ui || { game }) {
  bindAttackDrag(ui, doc);
  bindThumbTarget(game, doc);
  const interact = doc.getElementById('interact-btn');
  interact?.addEventListener('pointerdown', e => {
    e.preventDefault();
    game.interact();
  });
  interact?.addEventListener('click', e => { if (e.detail === 0) game.interact(); });
}

function syncPanelControls(panel) {
  if (!panel) return;
  const open = !panel.classList.contains('collapsed');
  for (const tab of panel.querySelectorAll?.('#panel-tabs .tab-btn') || []) {
    setAttr(tab, 'aria-controls', 'panel-body');
    setAttr(tab, 'aria-expanded', open && tab.classList.contains('active'));
  }
  const expand = panel.querySelector?.('#panel-expand');
  if (expand) {
    const full = open && panel.classList.contains('sheet-full');
    setText(expand, full ? 'Reduce' : 'Expand');
    setAttr(expand, 'aria-expanded', full);
  }
  panelFlags(panel);   // the dock and the panel's colours read these (hudflags.js)
}

export class UI {
  constructor(game) {
    this.game = game;
    this.bus = game.bus;
    this.el = {};
    this.modal = null;        // { type, render }
    this.chatFilter = 'all';
    this.chatMessages = [];
    this._lastHover = '';
    this.minimapCtx = null;
  }

  init() {
    const id = (x) => document.getElementById(x);
    this.winMem ||= new WindowMemory(this);
    this.el = {
      hover: id('hover-text'),
      tracker: id('quest-tracker'),
      region: id('region-label'),
      xpDrops: id('xp-drops'),
      chatLog: id('chat-log'),
      chatLatest: id('chat-latest'),
      chatTitle: id('chat-title'),
      chatPin: id('chat-pin'),
      inventory: id('inventory-grid'),
      equipLayout: id('equipment-layout'),
      equipBonuses: id('equipment-bonuses'),
      skillsJump: id('skills-jump'),
      skillsGrid: id('skills-grid'),
      skillsTotal: id('skills-total'),
      combat: id('combat-panel'),
      prayerPanel: id('prayer-panel'),
      questPanel: id('quest-panel'),
      achievementPanel: id('achievement-panel'),
      statsPanel: id('stats-panel'),
      passivesPanel: id('passives-panel'),
      settings: id('settings-panel'),
      contextMenu: id('context-menu'),
      tooltip: id('tooltip'),
      modalOverlay: id('modal-overlay'),
      modalWindow: id('modal-window'),
      modalTitle: id('modal-title'),
      modalBody: id('modal-body'),
      modalBack: id('modal-back'),
      modalClose: id('modal-close'),
      bossBar: id('boss-bar'),
      bossBarName: id('boss-bar-name'),
      bossBarFill: id('boss-bar-fill'),
      daynightBadge: id('daynight-badge'),
      daynightSun: id('daynight-sun'),
      daynightMoon: id('daynight-moon'),
      prayerOrb: id('prayer-orb'),
      prayerOrbVal: id('prayer-orb-value'),
      runOrb: id('run-orb'),
      runOrbVal: id('run-orb-value'),
      specOrb: id('spec-orb'),
      specOrbVal: id('spec-orb-value'),
      minimap: id('minimap-canvas'),
      minimapRegion: id('minimap-region'),
      minimapZoom: id('minimap-zoom'),
      worldEventHud: id('world-event-hud'),
      mapBtn: id('map-btn'),
    };
    // The minimap draws in its own 160-unit square, backed by the screen's
    // pixels (shown a little larger than 160px, minimap.css) so the badges,
    // arrow and ring stay crisp; at most three pixels per unit.
    this._mmSize = this.el.minimap.width;
    this._mmDpr = Math.min(3, Math.max(1, (typeof window !== 'undefined' && window.devicePixelRatio) || 1) * 1.1);
    this.el.minimap.width = this.el.minimap.height = this._mmSize * this._mmDpr;
    this.minimapCtx = this.el.minimap.getContext('2d');

    // Tab buttons: the mascot icon plus a short label, so each tab is easy to find.
    document.querySelectorAll('#panel-tabs .tab-btn').forEach((b) => {
      const view = b.dataset.view, key = PANEL_SHORTCUTS[view];
      b.innerHTML = tabIconSVG(view, 32) + `<span class="tab-label">${TAB_LABELS[view] || ''}</span>`;
      b.setAttribute('aria-label', TAB_LABELS[view] || view);
      // Combat and Journal resume the last view. Their number keys go to
      // specific sub-tabs, so show those hints on the destinations only.
      if (PANEL_TABS[view]?.length === 1) {
        b.title = `${b.title} (${key})`;
        showShortcutHint(b, this.game, key);
      }
    });
    for (const [id, key] of Object.entries({ 'map-btn': 'M', 'attack-btn': 'G', 'interact-btn': 'E' })) {
      showShortcutHint(document.getElementById(id), this.game, key);
    }
    this.bus.on('shortcuts', () => {
      for (const control of document.querySelectorAll('[data-shortcut-default]')) {
        showShortcutHint(control, this.game, control.dataset.shortcutDefault);
      }
      const skills = this.el.combat?.querySelector('.cb-active-skills');
      if (skills) skills._skillsKey = null;
      this._soon('combat', () => this.renderCombatPanel());
      this._coalesce('abilities', () => this.renderAbilities());
    });
    document.getElementById('open-wardrobe')?.addEventListener('click', () => this.openFeature(import('./wardrobeui.js'), 'openWardrobe'));
    document.getElementById('keyboard-help')?.addEventListener('click', () => this.openKeyboardGuide());
    document.getElementById('panel-find')?.addEventListener('click', () => this.cmdSearch.open());
    // A new size or a turned phone may show the hover line again (setHoverText).
    window.addEventListener('resize', () => {
      if (this._hoverHidden) { this._hoverHidden = false; this._hoverRecheck(); }
      if (!this._cardOpen && !this.el.tooltip.classList.contains('hidden')) this.hideTooltip();
      if (!this._itemAnchor) return;
      const popup = this._cardOpen ? this.el.tooltip : this.el.contextMenu;
      if (!popup.classList.contains('hidden')) this._placeItemPopup(popup, this._itemAnchor);
    });
    this.el.panelHead = document.getElementById('panel-head');
    this.el.panelTitle = document.getElementById('panel-title');
    this.el.panelCollapse = document.getElementById('panel-collapse');
    this.el.panelMenu = document.getElementById('panel-menu');
    this.el.panelPin = document.getElementById('panel-pin');
    this.el.sidepanel = document.getElementById('sidepanel');
    // Its window size, the − / + buttons and the grips (panelsize.js).
    this.panelSize = new PanelSizer(this.el.sidepanel, this.el.panelHead);
    this._setPanelTitle('inventory');
    if (typeof matchMedia === 'function') {
      this._touchLayout = matchMedia('(pointer: coarse)');
      this._touchLandscape = matchMedia('(pointer: coarse) and (orientation: landscape)');
      this._shortPortrait = matchMedia('(pointer: coarse) and (orientation: portrait) and (max-height: 680px)');
      const compact = matchMedia(COMPACT_MENU);
      const set = () => {
        this.el.sidepanel.classList.toggle('compact-ui', compact.matches);
        if (!this._collapse) return;
        this._fullForBag();
        syncPanelControls(this.el.sidepanel);
      };
      set();
      for (const media of [compact, this._shortPortrait, this._touchLandscape]) media.addEventListener?.('change', set);
    }
    this._initCollapsibles();

    this._bindTabs();
    installMobilePlay(this);
    this.phoneDock = installPhoneDock(this);
    this._showPanelView('inventory');
    this._bindChatTabs();
    this._buildCombatPanel();
    this._buildPrayerPanel();
    this._buildSettingsPanel();
    // Text size, colour-blind colours and reduced motion live on <body>. A save
    // loads after the UI is built, so check again each tick (a cheap string compare).
    this._accessSig = applyAccessibility(this.game);
    onRedraw(this, 'tick', () => {
      const sig = applyAccessibility(this.game);
      if (sig !== this._accessSig) { this._accessSig = sig; this._buildSettingsPanel(); }
    });
    this._buildAbilityBar();
    // The pills beside it toggle the modes (compacthud.js); the gear at their end opens these settings.
    document.getElementById('auto-battle-cfg')?.addEventListener('click', () => this.openAutoSettings());
    this._initSheets();
    this._initPressHold();
    this._initWindowHotkeys();
    bindPlayButtons(this.game, document, this);
    bindQuickStep(this.game);
    installDesktopCombat(this);
    this.renderAutoBattle();

    this.el.runOrb?.remove();   // no run energy any more: everyone always runs
    this.el.specOrb.addEventListener('click', () => this.game.toggleSpec());
    if (this.el.minimap) {
      const map = this.el.minimap;
      const open = () => this.openLocalMap();
      map.style.cursor = 'var(--cur-pointer)'; map.title = `Open local map (${LOCAL_MAP_SHORTCUT})`;
      map.setAttribute('role', 'button'); map.setAttribute('aria-label', 'Open local map'); map.tabIndex = 0;
      showShortcutHint(map, this.game, LOCAL_MAP_SHORTCUT);
      map.addEventListener('click', open);
      map.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        if (!e.repeat) open();
      });
    }
    this.el.minimapZoom?.addEventListener('click', () => this._setMinimapZoom(((this._mmZoomIndex ?? 1) + 1) % MINIMAP_ZOOMS.length));
    this.el.minimap?.addEventListener('wheel', (e) => {
      if (!e.deltaY) return;
      e.preventDefault();
      if (gameNow() - (this._mmLastWheel ?? -Infinity) < 175) return;
      this._mmLastWheel = gameNow();
      const i = (this._mmZoomIndex ?? 1) - Math.sign(e.deltaY);
      this._setMinimapZoom(Math.max(0, Math.min(MINIMAP_ZOOMS.length - 1, i)));
    }, { passive: false });
    if (this.el.mapBtn) this.el.mapBtn.addEventListener('click', () => this.openWorldMap());
    this.el.worldEventHud?.addEventListener('click', (e) => {
      const button = e.target.closest?.('button[data-act]');
      if (button && !button.disabled) { runWorldEventNotice(this, button.dataset.act); renderEventHud(this); }
    });
    // Keep the portrait useful for a raid building, which has no Monster Codex entry.
    const inspectTarget = (foe, region) => {
      if (!foe) return;
      if (foe.siegeBuilding) return goToRaidBuilding(this.game, foe);
      if (foe.raidWatch || foe.raidResident) return goToRaidPerson(this.game, foe);
      return this.openBestiary(foe.npcId, region);
    };
    watchBossBarSize(this.el.bossBar);
    const portrait = this.el.bossBar?.querySelector?.('#boss-bar-portrait');
    if (portrait) {
      portrait.title = 'Look it up in the Monster Codex';
      portrait.addEventListener('click', () => inspectTarget(this._bossPortraitFor));
    }
    const targetPortrait = this.el.bossBar?.querySelector?.('#boss-bar-target-portrait');
    targetPortrait?.addEventListener('click', () => {
      inspectTarget(this._targetPortraitFor, this._targetPortraitFor?.def.zone);
    });
    for (const button of this.el.bossBar?.querySelectorAll?.('.bb-debuffs') || []) {
      button.addEventListener('click', () => {
        const foe = button.id === 'boss-bar-target-debuffs' ? this._targetPortraitFor : this._bossPortraitFor;
        const activeDebuffs = foe && { name: foe.name, effects: foeDebuffs(this.game, foe) };
        openCompendium(this, 'combat-debuffs', { activeDebuffs });
      });
    }
    this.el.modalBack?.addEventListener('click', () => this.modal?.back?.());
    this.el.modalClose.addEventListener('click', () => this.closeModal());
    initWindowEase(this);   // a tap outside closes the window (and walks there); swipe the title down (windowease.js)
    document.addEventListener('mousedown', (e) => {
      if (!this.el.contextMenu.contains(e.target)) this.hideContextMenu(false);
    });
    // HUD feedback belongs to a deliberate selection, never a panel redraw.
    document.addEventListener('click', (e) => {
      const tabs = '.tab-btn, .subtab-btn, .chat-tab, [role="tab"]';
      const choices = '.ctx-item, .dialogue-option, .dlg-bye, .class-spot-go';
      const control = e.target.closest?.(`button, .orb, ${tabs}, ${ITEM_SLOTS}, ${choices}`);
      if (!control || control.closest(':disabled, [aria-disabled="true"], .mrt-row.current')) return;
      const kind = control.matches(tabs) ? 'tab' : control.matches(ITEM_SLOTS) ? 'item' : control.matches(choices) ? 'choice' : 'panel';
      this.bus.emit('sfx', `ui:${kind}`);
    });

    // Bus subscriptions.
    // Only periodic refreshes of current state may wait. Direct changes,
    // health, targets, warnings and controls still use their usual path.
    const secondaryTick = draw => {
      const run = () => drawHud(this, draw);
      this.bus.on('tick', () => {
        if (!holdDraw(this, run, false)) this._secondaryDraw(run);
      });
    };
    const updateCare = () => this.modal?.refreshParenting?.();
    onRedraw(this, 'parenting', updateCare);
    onRedraw(this, 'tick', updateCare);
    onRedraw(this, 'tick', () => this.modal?.refreshAwakening?.());
    onRedraw(this, 'tick', () => this.modal?.refreshMutations?.());
    this._awakeningLevel = this.game.skills.combatLevel();
    onRedraw(this, 'tick', () => { this.renderAutoBattle(); this.updateBossBar(); }, true);
    onRedraw(this, 'boss-parts', () => renderBossParts(this, this._battleCardFoe), true);
    secondaryTick(() => { this.updateDayNight(); this._refreshModalIfOpen(['field-weather']); this._tipsTick(); });
    secondaryTick(() => this.renderTracker(true));
    const eventAndRoute = () => { this.renderRouteCard(); renderEventHud(this); };
    onRedraw(this, 'tick', eventAndRoute);
    onRedraw(this, 'route', eventAndRoute);
    document.getElementById('route-cancel')?.addEventListener('click', () => this.game.cancelManualTravel());
    document.getElementById('route-destination')?.addEventListener('click', () => {
      const destination = this.game.travelDestination();
      if (destination) this.openWorldMap(destination, { view: 'terrain' });
    });
    id('task-return-open')?.addEventListener('click', () => {
      const task = this._sourceReturn;
      if (!task || this.modal?.locked || !this.game.player.alive) return;
      const current = () => this._sourceReturn === task;
      task.resume(() => { if (current()) this.setSourceReturn(null); }, current);
    });
    id('task-return-dismiss')?.addEventListener('click', () => {
      this.setSourceReturn(null);
      this.el.mapBtn?.focus({ preventScroll: true });
    });
    this._initMinimalHud();
    this.waveHud = new WaveHud(this);   // the Endless Gate's run panel
    this.playHud = new PlayHud(this);   // Focus, Rested and the Grave button (playhud.js)
    this.warmthChip = new WarmthChip(this);   // a fire's warmth, on the life bar (warmthchip.js)
    this.lane ||= new NoticeLane(this);   // the one notification lane (noticelane.js)
    this.bus.on('celebration', (award) => this.showCelebration(award));
    this.quickSlot = new QuickSlot(this);   // food / potion button beside Attack (hudease.js)
    onRedraw(this, 'tick', () => { if (this.lane.queue.items.length) this.lane.placeSoon(); });
    secondaryTick(() => this._warmWorldMap());
    this.xpHud = new XpDisplay(this);   // XP counter, progress ring and level-up toasts (xpdisplay.js)
    this.compactHud = new CompactHud(this);   // Auto status and quiet chat (compacthud.js)
    this.haptics = new Haptics(this.game).attach();   // short buzzes on the big moments (haptics.js)
    this.immersiveHud = new ImmersiveHud(this);   // the HUD fades while you explore (immersivehud.js)
    this.cmdSearch = new CmdSearch(this);   // the / or Ctrl+K search box (cmdsearch.js)
    this.quickBar = new QuickBar(this);     // one-tap favourites (quickbar.js)
    installOverheadHud(this);
    watchUpgrades(this);   // "Wear it" when loot beats your gear (whatnextui.js)
    installJourneyNotices(this);
    installDepthNote(this);   // "Depth view paused to keep things smooth", with Turn back on (depthnote.js)
    installBossFinder(this);   // the Boss Finder window and boss alerts (bossfinderui.js)
    // The Arena (live duels, practice and rated ghosts), loaded when first opened (arenaui.js).
    this.openArena = () => import('./arenaui.js').then((m) => m.openArena(this))
      .catch((err) => this.game.msg(`The Arena could not open: ${err?.message || err}`, 'system'));
    watchGoals(this);      // the journal's "What next?" card follows the goals
    this.bus.on('inventory', (amountSlot) => this.scheduleInventory(amountSlot));
    this.bus.on('fishingtackle', () => this.scheduleInventory());
    installPressStates();   // pressed looks on iPhones (motion.js)
    // Gear changes come in bursts (every worn piece gains mastery on a kill), so redraw once a frame.
    this.bus.on('equipment', () => {
      paintRoundHint(this.game, this.el.bossBar?.querySelector?.('.round-hint'));
      this._soon('equipment', () => this.renderEquipment());
      this._soon('combat', () => this.renderCombatPanel());
      this._refreshShownClassPassives();
      this.scheduleInventory();
    });
    // A bow spends an arrow every shot: only the ammo slot's count is redrawn.
    this.bus.on('ammo', () => this._soon('ammo', () => this._ammoCount()));
    this.bus.on('skillcast', ab => showSkillCast(this, ab));
    paintRoundHint(this.game, this.el.bossBar?.querySelector?.('.round-hint'));
    // Busy events (every hit gives XP, adrenaline, rhythm) only mark a panel to
    // redraw; _soon redraws it once on the next frame (the Skills list at most
    // ~3 times a second), instead of rebuilding it for every single hit.
    this.bus.on('rhythm', () => { if (this.game.combatMode() === 'dance') this._soon('combat', () => this.renderCombatPanel(), 150); });
    this.bus.on('profession', () => this._soon('combat', () => this.renderCombatPanel(), 150));
    this.bus.on('chi', () => this._soon('combat', () => this.renderCombatPanel(), 150));   // a Monk's Chi
    this.bus.on('skills', () => { this._soon('skills', () => this.renderSkills()); this._soon('combat', () => this.renderCombatPanel()); });
    this.bus.on('xp', (p) => { this._soon('skills', () => this.renderSkills(), 350); this.showXpDrop(p); });
    this.bus.on('learning', () => this._soon('skills', () => this.renderSkills()));   // Codex button shows Wisdom and cards
    this.bus.on('trailfound', event => this.showBanner(trailNotice(event), 'trail-' + event.guest.id));
    this.bus.on('trailbonus', ({ skill, left }) => this.modal?.syncTrailBoost?.(skill, left));
    this.bus.on('trailchange', () => {
      this.modal?.syncTrails?.();
      this._soon('skills', () => this.renderSkills());
    });
    this.bus.on('firstjourney', () => { this._finishStarterHud(); this._wnTrack = null; this._trackerSoon(); });
    this.bus.on('levelup', (p) => this.onLevelUp(p));
    // New stat points can come with a level, and spending them changes the Stats box.
    // A stat spend only changes the stats box (and max life, via 'hp'): update
    // it in place rather than rebuilding the whole Combat panel per point.
    onRedraw(this, 'stats', () => this._updateStats());
    this.bus.on('levelup', () => {
      this._soon('combatStats', () => this.renderCombatPanel(), 400);
      this._refreshShownClassPassives();
    });
    this.bus.on('chat', (p) => this.addChat(p.text, p.cls, p.activity));
    this.bus.on('damage-log', ({ dmg, taken, name, hits }) => {
      const amount = formatNumber(dmg);
      const text = taken ? `${amount} damage taken.` : `${amount} damage to ${name}.`;
      this.addChat(text, 'combat', { kind: 'damage', hits, dealt: taken ? 0 : dmg, taken: taken ? dmg : 0 });
    });
    this.bus.on('hp', () => this._soon('hp', () => this.renderHp()));
    const drawRun = () => this.renderRun();
    this.bus.on('run', () => this._coalesce('run', drawRun));
    const drawSpec = () => this.renderSpec();
    const spec = () => this._coalesce('spec', drawSpec);
    for (const event of ['spec', 'equipment']) this.bus.on(event, spec);
    const drawAbilities = () => this.renderAbilities();
    const abilities = () => this._coalesce('abilities', drawAbilities);
    for (const event of ['ability', 'adrenaline', 'equipment', 'profession']) this.bus.on(event, abilities);
    onRedraw(this, 'autobattle', () => this.renderAutoBattle());
    onRedraw(this, 'autoquest', () => { this.renderQuestPanel(); this.renderAutoBattle(); this._trackerSoon(); });
    onRedraw(this, 'autogather', () => this.renderAutoBattle());
    this.bus.on('auto-upgrades', (changed) => {
      if (this.modal?.kind !== 'improve') return;
      this.modal.refreshAutoUpgradeStatus?.();
      if (changed) this._refreshImprove();
    });
    onRedraw(this, 'karma', () => { this.renderAlignment(); this._refreshModalIfOpen(['shop']); });
    // Faith moves on every hit: draw the orb (and the Blessings panel) once per
    // burst, and at most every FAITH_DRAW_MS. A very fast fight (a Pistoler
    // lands ~30 blows a second) redrew them every frame, restyling the HUD 30+
    // times a second for a bar that eases between values anyway (its width
    // transition): most of the page's extra work in such a fight.
    this.bus.on('prayer', () => this._soon('prayer', () => { this.renderPrayer(); this.renderPrayerPanel(); }, FAITH_DRAW_MS));
    onRedraw(this, 'skills', () => this.renderPrayerPanel());
    this.bus.on('quest', () => { this._wnTrack = null; this._soon('journalProgress', () => this.renderQuestPanel()); this._trackerSoon(); });
    this.bus.on('shortcuts', () => this.renderQuestPanel());
    onRedraw(this, 'primaryquest', () => {
      this._wnTrack = null;
      this.renderQuestPanel();
      this.renderTracker();
      const list = this.el.tracker?.querySelector('.trk-rows');
      if (list) list.scrollTop = 0;
    });
    // The next tick samples these only if a tracked row uses them. XP and
    // inventory events often arrive many times in the same combat beat.
    const dirtyProgress = () => { this._trkInputsChanged = true; };
    for (const ev of ['inventory', 'bank', 'skills', 'levelup', 'xp', 'karma', 'equipment']) this.bus.on(ev, dirtyProgress);
    // Items, lessons and the XP preview can change without a quest hand-in.
    for (const event of ['inventory', 'skills', 'levelup', 'play', 'gatherstreak', 'trailchange', 'slayer']) this.bus.on(event, () => {
      this._soon('journalProgress', () => this.renderQuestPanel(), 700);
    });
    // A sweep that fells several bounty targets in one tick redraws the journal once (same frame).
    this.bus.on('bounties', () => { this._coalesce('bounties', () => this.renderQuestPanel()); this._trackerSoon(); });
    onRedraw(this, 'worldevents', () => {
      renderEventHud(this);
      this._mapViewport?.refreshRoute?.();
      this._soon('worldevents', () => { this.renderQuestPanel(); this.renderTracker(); }, 1000);
    });
    this.bus.on('xpbonus', () => this._trackerSoon());
    onRedraw(this, 'spell', () => this.renderCombatPanel());
    for (const ev of ['stats', 'spell', 'potions']) this.bus.on(ev, () => {
      this._equipBestStale = true;
      this._scheduleEquipBestBar();
    });
    onRedraw(this, 'mercs', () => this.renderCombatPanel());
    this.bus.on('inventory', (amountSlot) => {
      if (!Number.isInteger(amountSlot)) this._soon('combatStock', () => this._updateCombatAvailability());
    });
    this.bus.on('hp', () => { if (this.game.jobClass === 'merchant') this._soon('combatStock', () => this._updateCombatAvailability()); });
    onRedraw(this, 'tick', () => { if (this._combatDrawn) this._updateCombatTempo(); });
    // Ability and potion effects can expire with no bag or gear event.
    secondaryTick(() => {
      const bar = this._eqBestBar;
      if (bar && !this._panelHidden(bar) && this._equipBestEffects !== gearEffectsKey(this.game)) this._updateEquipBestBar(bar);
      if (this._skillsPanel && !this._panelHidden(this.el.skillsGrid)) {
        this._renderSkillBonuses();
        if (this.game.playMs >= this._nextSkillPace) this._renderSkillPace();
      }
    });
    this.bus.on('achievement', () => this._soon('achievements', () => this.renderAchievementPanel()));
    // The Stats tab: anything that changes a final stat redraws it (a few times a second at most),
    // and the tick keeps its potion and buff timers counting down.
    for (const ev of ['equipment', 'skills', 'stats', 'potions', 'prayer', 'ability', 'karma', 'slayer', 'spell', 'xpbonus', 'hp', 'tick', 'rhythm', 'chi', 'culling']) {
      this.bus.on(ev, () => this._soon('statsTab', () => this.renderStatsPanel(), 300));
    }
    this.bus.on('slayer', () => { this._refreshModalIfOpen(['slayer', 'slayerRewards']); this._trackerSoon(); });
    onRedraw(this, 'bank', () => this._refreshModalIfOpen(['bank', 'crafting-tracker']));
    this.bus.on('skills', () => this._soon('craftingTracker', () => this._refreshModalIfOpen(['crafting-tracker'])));
    // Culling (culling.js): contracts, Stewardship and the token shop, a few times a second at most.
    this.bus.on('culling', () => this._soon('culling', () => { this._refreshModalIfOpen(['pest', 'pestShop']); this.renderTracker(); this.renderAlignment(); }, 250));

    this.renderInventory();
    this.renderEquipment();
    this.renderSkills();
    this.renderCombatPanel();
    this.renderPrayerPanel();
    this.renderQuestPanel();
    this.renderAchievementPanel();
    this.renderHp();
    this.renderRun();
    this.renderPrayer();
    this.renderSpec();
    this.renderAbilities();
    this.renderTracker();
    installHomeUI(this);
    installTouchLayout(this);
    installPhoneVitals(this);
    installActiveBuffHud(this);
    this.editWorldFolds = installWorldFolds(document.getElementById('game-root'), () => {
      this.resizeDesktopHUD?.();
      this.lane?.placeSoon?.();
    });
    this.phoneField = installPhoneField(this);
    installHudEditor(this);   // the kampong home's panel and its button by the map (homeui.js)
    installHawkerUI(this);   // your hawker stall's window (hawkerui.js)
    installOrchidUI(this);   // the orchid house window (orchidui.js)
    installWauUI(this);   // the kite field window (wauui.js)
    installSongbirdUI(this);   // the bird corner window (songbirdui.js)
    installEconomyUI(this);   // the Coin purse window (economyui.js)
    installStoryUI(this);  // the Journal's Story view and chapter scenes (storyui.js)
    installPathUI(this);   // the Journal's "Your path" card, Crossroads and quest choices (pathui.js)
    installReputationUI(this, PANEL_TABS);   // the Journal's Regions view and the region pill (reputationui.js)
    installLifeSkillUI(this);   // Town / Grave teleports, skilling contracts (lifeskillui.js)
  }

  // ---------------- Active-combat ability bar ----------------
  _buildAbilityBar() {
    this._cancelSkillAim?.(); // The old weapon's skill must not survive the swap.
    this._manualCombo = document.getElementById('manual-combo');
    this._portraitCombo ??= typeof matchMedia === 'function' && matchMedia('(pointer: coarse) and (orientation: portrait)');
    this._casts = document.getElementById('combat-casts');
    const sp = document.getElementById('skill-points');
    if (sp) {
      sp.setAttribute('aria-valuemax', MAX_SP);
      sp.title = `Skill points recover at ${SP_REGEN} SP per second.`;
      sp.querySelector('small').textContent = ` / ${MAX_SP}`;
      this._sp = { bar: sp, fill: sp.querySelector('i'), value: sp.querySelector('span'), pace: sp.querySelector('.sp-pace') };
    }
    const cast = document.getElementById('cast-progress');
    if (cast) this._cast = { bar: cast, name: cast.querySelector('b'), time: cast.querySelector('span'), track: cast.querySelector('div'), fill: cast.querySelector('i') };
    this.el.adrenalineFill = document.getElementById('adrenaline-fill');
    this.el.adrenalineVal = document.getElementById('adrenaline-val');
    const wrap = document.getElementById('ability-buttons');
    this.el.abilityBar = document.getElementById('ability-bar');
    if (!wrap) return;
    wrap.innerHTML = '';
    this._abilityBtns = {};
    this._abilityByKey = new Map();
    // The bar reflects the weapon in hand; renderAbilities rebuilds it on a swap.
    const set = this.game.currentAbilities();
    this._abilitySig = set.map((a) => a.id).join(',');
    for (const ab of set) {
      const btn = document.createElement('button');
      btn.className = 'ability-btn';
      if (ab.setSkill) btn.classList.add('set-skill');
      if (ab.alternate) btn.classList.add('class-technique');
      btn.dataset.ability = ab.id;
      btn.setAttribute('aria-label', ab.name);
      // Our own hover card (the browser's title tip didn't show: the button redraws
      // every tick as its cooldown counts down). Mouse only: a touch uses the skill.
      this.bindSkillHover(btn, () => this._skillTipHTML(ab));
      if (ab.kind === 'passive') {
        // Keep the slot in place on touch layouts. It opens the ride guide
        // and never aims, arms, queues or takes a shortcut.
        btn.classList.add('active', 'passive');
        btn.setAttribute('aria-label', `${ab.name}, always on. View class skills`);
        btn.innerHTML = `<span class="ab-icon">${hudAbilityIcon(ab.id, 36)}</span><span class="ab-state">Passive</span>`;
        btn.addEventListener('click', () => this.openClassPerks(ab.cls));
        wrap.appendChild(btn);
        continue;
      }
      btn.dataset.abilityKey = ab.key;
      const sp = this.game.abilityTiming(ab).sp, coin = this.game.abilityCoinCost(ab);
      if (!sp && !coin) btn.classList.add('ab-free');
      btn.innerHTML =
        `<span class="ab-key">${ab.key}</span>` +
        `<span class="ab-icon">${hudAbilityIcon(ab.id, 36)}</span>` +
        `<span class="ab-cost">${coin ? inlineIcon(itemIconSVG('coins', 12)) : ''}<b>${sp} SP</b></span>` +
        (ab.professionSpend && (ab.key === 'X' || ab.alternate) ? '<span class="ab-profession" aria-hidden="true"></span>' : '') +
        `<span class="ab-meter" aria-hidden="true"></span><span class="ab-cd" aria-hidden="true"></span><span class="ab-state" aria-hidden="true" hidden></span>` +
        `<span class="ab-queue-progress" aria-hidden="true" hidden></span>` +
        (ab.setSkill ? '' : '<span class="ab-auto" aria-hidden="true">A</span>');
      showShortcutHint(btn, this.game, ab.key);
      bindSkillAim(this, btn, ab);
      bindAutoSkillToggle(this, btn, ab);
      wrap.appendChild(btn);
      this._abilityBtns[ab.id] = btn;
      this._abilityByKey.set(ab.key.toUpperCase(), btn);
    }
    wrap.classList.toggle('has-set-skill', set.some((ab) => ab.setSkill));
    wrap.classList.toggle('has-technique', set.some((ab) => ab.alternate));
    this.positionTouchPad?.();
    paintAutoSkillBadges(this);
  }

  /** Spells use the element's race matchups in place of the weapon's. */
  _renderRaceHint(mode) {
    const g = this.game, el = this._raceHint;
    const wt = g.weaponType(), spell = classSpell(g.jobClass, g.player.spell);
    const magic = mode === 'magic';
    const match = magic ? ELEMENTS[spell.element] : WEAPON_VS_RACE[wt];
    const spellType = g.jobClass === 'tuition_teacher' ? 'subject' : g.jobClass === 'staff_nurse' ? 'treatment' : g.jobClass === 'florist' ? 'flower' : g.jobClass === 'financial_advisor' ? 'pitch' : g.jobClass === 'middle_manager' ? 'action item' : 'element';
    const title = magic ? (g.player.spellAuto ? `${spell.name} · current ${spellType}` : spell.name) : wt ? capitalize(weaponTypeName(wt)) : 'Unarmed';
    // Each race wears its painted badge (the boss bar's), its emoji only if the picture fails.
    const races = (ids) => ids.map((id) => `<span class="cb-race-chip"><img class="cb-race-badge" src="${raceBadgeSrc(id)}" alt="" width="24" height="24" draggable="false" onerror="this.nextElementSibling.hidden=false;this.remove()"><span aria-hidden="true" hidden>${RACES[id].icon}</span> ${escapeHtml(RACES[id].name)}</span>`).join('');
    const strength = Math.round(((magic ? ELEMENT_MATCHUP.strong : RACE_BONUS.dmg) - 1) * 100);
    const resist = Math.round((1 - ELEMENT_MATCHUP.weak) * 100);
    const row = (cls, label, percent, ids) => `<div class="cb-race-row ${cls}"><b>${label}</b><div class="cb-race-list">${races(ids)}</div><span class="cb-race-pct">${percent} damage</span></div>`;
    const offhand = !magic && mode !== 'dance' && g.equipment.isDualWielding() ? weaponTypeOf(g.equipment.get('shield')) : null;
    const offMatch = offhand !== wt ? WEAPON_VS_RACE[offhand] : null;
    const html = `<div class="cb-card-head"><h3>Matchups</h3><span>${escapeHtml(title)}</span></div>`
      + (match?.strong.length ? row('rh-strong', 'Strong against', `+${strength}%`, match.strong) : '<p>Equip a weapon to see its race bonuses.</p>')
      + (magic && match?.weak.length ? row('rh-weak', 'Resisted by', `−${resist}%`, match.weak) : '')
      + (offMatch?.strong.length ? row('rh-strong', `Off-hand ${escapeHtml(weaponTypeName(offhand))}`, `+${strength}%`, offMatch.strong) : '');
    if (this._combatMatchups !== html) { this._combatMatchups = html; el.innerHTML = html; }
  }

  /** Label the Interact button with what it will do right now. */
  setInteractLabel(label) {
    const combatAction = this.game?.player?.action;
    const lock = combatAction?.combatLock && combatAction.inReach ? 'Locked' : this.game?._lockSearch ? 'Seeking' : 'Attack';
    if (lock !== this._attackLabel) {
      const attack = globalThis.document?.querySelector?.('#attack-btn .atk-label');
      if (attack) attack.textContent = lock;
      this._attackLabel = lock;
    }
    const btn = this.el.interact || (this.el.interact = document.getElementById('interact-btn'));
    if (!btn) return;
    const keep = !!(label && label[0] === 'Attack' && label[4]);   // the Attack button would go for another foe (game._interactLabel)
    const target = this.game?.interactTarget;
    const shortName = target?.kind === 'obj' ? target.ref?.def?.label : '';
    const key = label ? `${label.join('|')}|${target?.kind || ''}|${shortName || ''}` : '';
    if (key === this._interactKey) return;
    this._interactKey = key;
    btn.classList.toggle('idle', !label);
    // Touch screens already have the big Attack button, so an "Attack" here
    // would be a second one; main.css hides it then (see .is-attack).
    // (Unless the big button would go for a different foe: then this one is the
    // only way to attack the one beside you, so it stays.)
    btn.classList.toggle('is-attack', !!(label && label[0] === 'Attack') && !keep);
    // Gathering spots show their skill's icon, and turn amber when your level is too low.
    const skill = label && label[2];
    btn.classList.toggle('warn', !!(label && label[3]));
    btn.classList.toggle('has-icon', !!skill);
    let ic = btn.querySelector('.ib-icon');
    if (skill) {
      if (!ic) { ic = document.createElement('span'); ic.className = 'ib-icon'; btn.prepend(ic); }
      if (ic._skill !== skill) { ic.innerHTML = skillIconSVG(skill, 26); ic._skill = skill; }
    } else ic?.remove();
    // Always what it will do, short enough to fit: "Chop Oak", "Talk to Aziz" (hudease.js).
    // Walking past things changes it often: the words are edited in place when
    // the caption keeps its shape (a new structure restyles the HUD, see setText).
    const [verb, noun] = interactCaption(label, target);
    btn.classList.toggle('talk-action', verb === 'Talk to' || verb === 'Talk');
    const words = btn.querySelector('.ib-verb');
    const a = words.firstChild, b = a?.nextSibling;
    const nounText = b?.className === 'ib-noun' && !b.nextSibling && b.firstChild?.nodeType === 3 && b.firstChild === b.lastChild ? b.firstChild : null;
    if (verb && noun && a?.nodeType === 3 && nounText) { setText(a, verb); setText(nounText, noun); }
    else if (verb && !noun && a?.nodeType === 3 && !b) setText(a, verb);
    else words.innerHTML = noun ? `${escapeHtml(verb)}<span class="ib-noun">${escapeHtml(noun)}</span>` : escapeHtml(verb);
    btn.title = label ? [label[0], label[1]].filter(Boolean).join(' ') : 'Interact with the nearest thing (E or Space outside an attack)';
    btn.setAttribute?.('aria-label', btn.title);
  }

  // The three Auto modes' one-line statuses and pauses (battle, gather,
  // quest), for the pills' tooltips and amber lights and the pause chip
  // (compacthud.js). Runs every tick.
  renderAutoBattle() {
    const g = this.game;
    const gatherPause = g.autoGather ? g.autoGatherPause() : null;
    const travelPause = !g.player.alive ? { code: 'respawn', message: 'Waiting for respawn' }
      : g._driving ? { code: 'steering', message: 'Paused while steering' } : null;
    const questStatus = g.autoQuest ? g.autoQuestStatus() : 'Off';
    const questPause = travelPause || (g.waves.active ? { code: 'waves', message: 'Paused in the Endless Gate' }
      : g.autoQuest && g.autoQuestHuntPaused?.() ? { code: 'hunt-paused', short: 'Hunt paused', message: questStatus } : null);
    const waiting = g.autoBattle && g._autoIdleSaid && (!g.autoQuest || g._autoQuestFight) && !g.waves.active &&
      !g.player.action && !g.player.isMoving && !g._followingBossTrip();
    const battlePause = travelPause || (waiting ? {
      code: g._questHuntActive() ? 'quest-target' : g.autoCfg.target || g.autoCfg.priority === 'only' ? 'filtered' : 'no-target',
      message: g.autoBattleWaitReason(),
    } : null);
    const pauses = this._autoPauses ||= {};
    pauses.gather = gatherPause;
    pauses.battle = g.autoBattle && battlePause;
    pauses.quest = g.autoQuest && questPause;
    const statuses = this._autoStatuses ||= {};
    statuses.battle = g.autoBattle ? battlePause?.message || g.autoStatus() : 'Off';
    statuses.gather = g.autoGather ? g.autoGatherStatus(gatherPause) : 'Off';
    statuses.quest = g.autoQuest ? questPause?.message || questStatus : 'Off';
  }

  openAutoSettings() {
    const g = this.game;
    const render = (body) => {
      const cfg = g.autoCfg;
      body.innerHTML = '';
      const list = document.createElement('div');
      list.className = 'auto-set';
      // One labelled row per setting, its choices as a segmented control.
      const row = (title, help, opts, cur, set, locked = false) => {
        const r = document.createElement('div'); r.className = 'auto-set-row';
        r.innerHTML = `<div class="as-head"><b>${escapeHtml(title)}</b><span>${escapeHtml(help)}</span></div>`;
        const seg = document.createElement('div'); seg.className = 'as-seg';
        for (const [val, label] of opts) {
          const btn = document.createElement('button');
          btn.className = 'as-opt' + (val === cur ? ' active' : '');
          btn.textContent = label;
          btn.disabled = locked;
          btn.setAttribute('aria-pressed', val === cur ? 'true' : 'false');
          btn.addEventListener('click', () => { set(val); render(body); });
          seg.appendChild(btn);
        }
        r.appendChild(seg);
        list.appendChild(r);
      };
      row('Eat food', 'when your life drops below', [[0, 'Never'], [0.25, '25%'], [0.4, '40%'], [0.6, '60%']], cfg.eatAt, (v) => { cfg.eatAt = v; });
      // Monster types around you right now (plus the current choice).
      const p = g.player;
      const near = new Map();
      for (const n of g.npcsNearTile?.(p.x, p.y, 25) ?? g.npcs) {
        if (n.alive && n.attackable && !n.def.boss && !n.temporary && !n.ally && !n.wave && !n.rqFoe && !n.loreGuard
          && Math.max(Math.abs(n.x - p.x), Math.abs(n.y - p.y)) <= 25) near.set(n.npcId, n.def.name.replace(/^Champion /, ''));
      }
      if (cfg.target && !near.has(cfg.target)) { try { near.set(cfg.target, getNpc(cfg.target).name); } catch { cfg.target = null; } }
      // An active filter must remain visible even in a crowded area.
      const choices = [...near].sort(([a, x], [b, y]) =>
        Number(b === cfg.target) - Number(a === cfg.target) || x.localeCompare(y)).slice(0, 12);
      row('What to fight', 'Champions count as monsters of the same species. You always defend yourself.', [[null, 'Anything'], ...choices],
        cfg.target, (v) => {
          cfg.target = v;
          if (v && cfg.priority === 'only') cfg.priority = 'normal';
          g.refreshAutoTargets();
        });
      const normalFirst = cfg.priority === 'normal', only = cfg.priority === 'only';
      row('Bosses', only ? 'included for Bosses only' : 'take on bosses you can beat', [[true, 'Fight them'], [false, 'Skip']],
        only || cfg.bosses !== false, (v) => { cfg.bosses = v; g.refreshAutoTargets(); }, only);
      const tHelp = only ? 'look for bosses across the map and defend against attackers'
        : normalFirst ? 'fight monsters first, including champions, then eligible nearby bosses'
        : cfg.priority !== false ? 'prioritise eligible bosses, even mid-fight, then monsters' : 'choose the closest target by walking distance';
      row('Targets', tHelp, [[true, 'Bosses first'], ['only', 'Bosses only'], ['normal', 'Monsters first'], [false, 'Nearest']],
        normalFirst || only ? cfg.priority : cfg.priority !== false, (v) => {
          cfg.priority = v;
          if (v === 'only') cfg.target = null;
          g.refreshAutoTargets();
        });
      row('Boss attacks', cfg.dodge !== false ? 'step out of the red ground markers for you' : 'stand your ground: dodging is left to you', [[true, 'Auto dodge'], [false, 'Off']], cfg.dodge !== false, (v) => { cfg.dodge = v; });
      const autoSkills = cfg.abilities !== false;
      row('Skills', 'use enabled skills and renew buffs', [[true, 'Use them'], [false, 'Leave them to me']], autoSkills, (v) => { cfg.abilities = v; g.saveSoon = true; });
      const comboHelp = !autoSkills ? 'set Skills to “Use them” to enable Auto'
        : cfg.combos === false ? 'you control each combo step while Auto Battle keeps attacking'
        : 'start combos or continue yours with enabled skills';
      row('Class combos', comboHelp, [[true, 'Auto'], [false, 'Manual']], cfg.combos !== false,
        (v) => { cfg.combos = v; g.saveSoon = true; }, !autoSkills);
      body.appendChild(list);
      mountAutoSkills(this, body, () => render(body));
      // Auto gather: the kinds ticked in the skill guides, and a way to untick them all.
      if (g.gatherPicks.size) {
        body.insertAdjacentHTML('beforeend', `<div class="skill-group">Auto gather</div>${gatherPicksHTML(g)}`);
        body.querySelector('[data-untick]')?.addEventListener('click', () => { g.clearGatherPicks(); render(body); });
      }
      const hint = document.createElement('div'); hint.className = 'modal-hint';
      hint.textContent = 'With skills enabled, Auto Battle prioritises survival and your specialisation combo, including its amplification. Class combos can also earn boosted finishes when you meet their conditions. Change Auto use above or right-click a skill. Hold a skill to preview it, drag to aim, then release to cast. Drag back to cancel. Each dodge trains Agility. Moving manually turns Auto Battle off. Press T to start it again.';
      body.appendChild(hint);
    };
    this.openModal('Auto Battle', render);
  }

  _renderCastProgress() {
    const parts = this._cast;
    if (!parts) return;
    const g = this.game, cast = g.casting;
    if (!cast || g.backgroundProgress) {
      setHidden(parts.bar, true);
      return;
    }
    const left = Math.max(0, cast.remaining ?? cast.end - g.playMs);
    const done = Math.max(0, 1 - left / Math.max(1, cast.end - cast.start));
    setHidden(parts.bar, false);
    setText(parts.name, cast.name);
    setText(parts.time, abilityTimeLabel(left));
    setStyle(parts.fill, 'transform', `scaleX(${done.toFixed(3)})`);
    setAttr(parts.track, 'aria-valuenow', String(Math.floor(done * 100)));
    if (!this._castFrame && typeof requestAnimationFrame === 'function') {
      this._castFrame = requestGameFrame(() => {
        this._castFrame = null;
        this._renderCastProgress();
      });
    }
  }

  renderAbilities() {
    this.refreshCompanionOrders?.();
    this.modal?.phoneWheel?.();
    this.modal?.refreshAwakening?.();
    const g = this.game;
    if (this._sp) {
      const points = Math.floor(g.skillPoints);
      setText(this._sp.value, String(points));
      setStyle(this._sp.fill, 'transform', `scaleX(${(g.skillPoints / MAX_SP).toFixed(3)})`);
      setAttr(this._sp.bar, 'aria-valuenow', String(points));
      setText(this._combatPoints, skillPointLabel(g));
      setText(this._combatGuidePoints, skillPointLabel(g));
    }
    this.modal?.refreshSkillPoints?.();
    if (g.casting || this._cast && !this._cast.bar.hidden) this._renderCastProgress();
    setStyle(this.el.adrenalineFill, 'width', `${Math.round(g.adrenaline)}%`);
    setText(this.el.adrenalineVal, `${Math.round(g.adrenaline)}%`);
    if (!this._abilityBtns) return;
    const combo = awakeningCue(g);
    if (g.awakening) paintAwakening(this, combo);
    const manual = manualComboCue(g);
    // The phone's combat buttons fill both lower corners in portrait.
    // Join the measured target card so its warnings and the combo both fit.
    if (manual && this._manualCombo) {
      const bar = this.el.bossBar;
      const host = this._portraitCombo?.matches && bar && !bar.classList.contains('hidden') ? bar : this.el.abilityBar.parentNode;
      if (host !== this._manualCombo.parentNode) host.append(this._manualCombo);
    }
    paintManualCombo(this._manualCombo, g, manual);
    // The combo prompt already names the skill. Keep the cast timer visible.
    this._casts?.classList.toggle('mc-quiet', !!manual);
    const set = g.currentAbilities();
    if (set.map((a) => a.id).join(',') !== this._abilitySig) { this._buildAbilityBar(); return this.renderAbilities(); }
    let cooling = false;
    for (const ab of set) {
      const btn = this._abilityBtns[ab.id];
      if (!btn) continue;
      const cd = g.abilityCd[ab.id] || 0;
      const unlocked = g.abilityUnlocked(ab);
      const ready = unlocked && cd <= 0 && g.canAffordAbility(ab);
      const queued = g.queuedAbility?.id === ab.id ? g.queuedAbility : null;
      const armed = !queued && g.armedAbility === ab.id;
      const active = !queued && !armed && g.abilityActive(ab.id);
      const casting = g.casting?.id === ab.id;
      const remaining = unlocked ? abilityTimeLeft(cd) : 0;
      if (remaining) cooling = true;
      const queueable = !!(remaining && !queued && !armed && g.abilityQueueCandidate(ab));
      const state = casting ? 'Casting' : queued ? 'Queued' : armed ? 'Armed' : queueable ? 'Queue' : active ? 'Active' : '';
      const time = abilityTimeLabel(remaining);
      const parts = btn._abilityParts ||= {
        state: btn.querySelector('.ab-state'), progress: btn.querySelector('.ab-queue-progress'),
        profession: btn.querySelector('.ab-profession'), cooldown: btn.querySelector('.ab-cd'), meter: btn.querySelector('.ab-meter'),
        sp: g.abilityTiming(ab).sp,
      };
      const low = parts.sp > g.skillPoints;
      if (parts.low !== low) { parts.low = low; btn.classList.toggle('low-sp', low); }
      const key = shortcutLabel(g.shortcutBindings, ab.key);
      const next = combo?.key === ab.key && ready;
      const option = ready && comboOption(manual, ab);
      const touch = this._touchLayout?.matches;
      const payoff = touch && option ? thumbChoice(g, option, manual.ms) : null;
      const follow = touch ? !!payoff : !!option;
      const changedPayoff = (parts.payoff ?? null) !== payoff;
      if (payoff || changedPayoff) paintThumbCombo(btn, parts, payoff, manual?.ms, option?.boosted);
      if (parts.ready !== ready || parts.unlocked !== unlocked || parts.label !== state || parts.key !== key || parts.active !== active || parts.combo !== next || parts.follow !== follow || changedPayoff) {
        parts.follow = follow;
        btn.classList.toggle('mc-next', follow);
        parts.combo = next;
        btn.classList.toggle('aw-next', next);
        parts.ready = ready; parts.unlocked = unlocked; parts.label = state; parts.key = key; parts.active = active;
        btn.classList.toggle('locked', !unlocked);
        btn.classList.toggle('casting', casting);
        btn.classList.toggle('armed', armed);
        btn.classList.toggle('queued', !!queued);
        btn.classList.toggle('queueable', queueable);
        btn.classList.toggle('active', active);
        btn.classList.toggle('ready', ready && !state);
        btn.classList.toggle('disabled', unlocked && !ready && !state);
        const cue = queued ? 'queued, press again to cancel' : queueable ? 'press to queue' : state.toLowerCase();
        const name = `${ab.name}${key ? ` (${key})` : ''}, ${g.abilityCostText(ab)}${cue ? `, ${cue}` : ''}${unlocked ? '' : `, unlocks at combat level ${ab.unlock}`}`;
        const branch = payoff ? ', ' + (option.boosted ? 'boosted ' : '') + payoff.text : '';
        setAttr(btn, 'aria-label', name + (next ? ', next awakening skill' : '') + (follow ? ', class combo choice' + branch : ''));
        setText(parts.state, state);
        setHidden(parts.state, !state);
      }
      if (btn._queuedAbility !== queued) {
        btn._queuedAbility = queued;
        const { progress } = parts;
        if (queued) {
          const swing = queued.targeted ? g._attackMotion?.ms || 0 : 0;
          progress.style.animationDuration = `${Math.max(remaining, swing)}ms`;
        }
        setHidden(progress, !queued);
      }
      if (parts.profession) setText(parts.profession, `${professionPoints(g)}/${PROFESSION_MAX}`);
      if (this._tipOwner === btn && this.el.tooltip && !this.el.tooltip.classList.contains('hidden')) {
        this.refreshSkillHover(btn);
      }
      // Written only when the countdown shown changes (every tenth of a
      // second), not on every redraw: each write restyles the button.
      if (parts.time !== time || parts.cooldownUnlocked !== unlocked) {
        parts.time = time; parts.cooldownUnlocked = unlocked;
        const fraction = remaining ? remaining / Math.max(1, g.abilityDuration?.[ab.id] || g.abilityTiming(ab).cdMs) : 0;
        setStyle(parts.meter, 'transform', `scaleY(${Math.min(1, fraction)})`);
        setText(parts.cooldown, unlocked ? time : `Lv ${ab.unlock}`);
        setAttr(btn, 'aria-description', time ? `Cooldown remaining ${time}` : '');
        const shown = !unlocked || !!time;   // a countdown or the unlock level (combatfeedback.css)
        if (parts.cdOn !== shown) { parts.cdOn = shown; btn.classList.toggle('cd-on', shown); }
      }
    }
    // Refresh the fractional countdown between world ticks only while needed.
    // The game scheduler suspends this with the rest of the HUD.
    if ((cooling || g.casting || manual) && !this._cooldownTimer && typeof requestAnimationFrame === 'function') {
      const at = g.playMs;
      this._cooldownTimer = setGameTimeout(() => {
        this._cooldownTimer = null;
        if (g.playMs !== at) this.renderAbilities();
      }, 100);
    }
    this._renderClassPlaystyleCue();
  }

  _renderClassPlaystyleCue() {
    const bar = this.el.bossBar;
    const cue = this._classCue ||= bar?.querySelector?.('#class-playstyle-cue');
    if (!cue) return;
    const status = this._battleCardFoe && this.game.classPlaystyleStatus?.(this._battleCardFoe);
    const combo = this._battleCardFoe && this.game.awakening && awakeningStatus(this.game);
    const warning = this.game.arenaDuel?.ghost?.arenaGhost?.warning;
    const game = this.game;
    const key = String(status?.readyKey ?? '').toUpperCase();
    const button = this._abilityByKey?.get(key);
    const ready = button?.classList.contains('ready') ? button : null;
    const action = ready && ABILITY_BY_ID[ready.dataset.ability];
    const job = !!action && action.cls === game.jobClass && !!JOB_TIPS[game.jobClass];
    const shortcut = job && !this._touchLayout?.matches && shortcutLabel(game.shortcutBindings, action.key);
    const next = job && !status.text.includes(action.name) ? action.name : '';
    const prompt = [next, shortcut && '(' + shortcut + ')'].filter(Boolean).join(' ');
    const text = [warning, status?.text, prompt, combo].filter(Boolean).join(' · ');
    setText(cue, text);
    setHidden(cue, !text);
    // The visible clock ticks independently of the live region's text, so
    // screen readers don't announce an unchanged combo every 600 ms.
    const left = status?.until - game.tickCount;
    const timer = left > 0 ? (left * TICK_MS / 1000).toFixed(1) + 's' : '';
    if (cue.dataset.window !== timer) cue.dataset.window = timer;
    cue.classList.toggle('job-ready', !!job);
    this._jobNext = job ? action.id : null;
    this._jobStatus = job ? status.text : '';
    if (this._classReadyButton === ready) return;
    this._classReadyButton?.classList.remove('playstyle-ready');
    this._classReadyButton?.removeAttribute('aria-describedby');
    this._classReadyButton = ready;
    ready?.classList.add('playstyle-ready');
    ready?.setAttribute('aria-describedby', cue.id);
  }

  // ---------------- Objective tracker ----------------
  renderTracker(fromTick = false) {
    const el = this.el.tracker;
    if (!el) return;
    const g = this.game;
    // Tap the header to fold it to one line; remembered on this device (hudease.js).
    if (this._trkFolded === undefined) {
      this._trkFolded = loadTrackerFolded();
      el.addEventListener?.('click', (e) => {
        const countryAction = e.target.closest?.('[data-country-go]')?.dataset.countryGo;
        if (countryAction && this.game.world.country) {
          const raid = this.game.townRaid;
          if (raid) {
            // The second tap must refer to the same encounter. The original
            // Leave button becomes Stay, so a double tap can't end a raid.
            const confirming = this._raidExitFor === raid.foe;
            this._raidExitFor = null;
            if (countryAction === 'building') return goToRaidBuilding(this.game);
            if (raid.pillage && countryAction === 'raid-targets') return this.openWorldMap({ pillage: raid.place.id });
            if (raid.pillage && countryAction === 'next-building') {
              this.game.worldSelection = null;
              nextBuilding(this.game, raid, true);
            }
            if (raid.pillage && countryAction === 'raid-auto') this.game.toggleAutoBattle();
            if (raid.pillage && countryAction === 'priority') {
              raid.priority = (raid.priority + 1) % RAID_PRIORITIES.length;
              this.game.autoNextFoe = null;
              if (this.game.autoBattle) this.game.msg('Next Auto Battle target · ' + RAID_PRIORITIES[raid.priority], 'system');
            }
            if (countryAction === 'patrol') {
              const guard = raidDefenceStatus(this.game, raid).priority;
              if (guard) return goToRaidPerson(this.game, guard);
            }
            if (countryAction === 'ram' || countryAction === 'torch') return orderSiege(this.game, countryAction);
            if (countryAction === 'secure') return goToRaidObjective(this.game);
            if (countryAction === 'engage') return goToRaidFoe(this.game);
            if (countryAction === 'raid-fold') this._raidFolded = !this._raidFolded;
            if (countryAction === 'leave') this._raidExitFor = raid.foe;
            if (countryAction === 'abandon' && confirming) stopTownRaid(this.game, 'Raid abandoned.');
            return this.renderTracker();
          }
          if (countryAction === 'supplies') return this.openRaidSupplies();
          if (countryAction === 'quests') return openOverseasQuests(this);
          if (countryAction === 'go') return followOverseasGoal(this.game);
          if (countryAction === 'map') return this.openWorldMap();
          if (countryAction.startsWith('pillage-')) return this.openWorldMap({ pillage: countryAction.slice(8) });
          if (this.game.world.towns.some(t => t.id === countryAction)) return this.openTownRaid(countryAction);
          return;
        }
        if (e.target.closest?.('.trk-next')) return startTrackerGoal(this);
        const go = e.target.closest?.('.trk-direct-go');
        if (go) {
          const id = go.closest?.('[data-trk-id]')?.dataset.trkId;
          this._trkVisible.find((row) => row.id === id)?.go?.();
          return;
        }
        const eventGo = e.target.closest?.('.trk-event-go');
        if (eventGo) { runWorldEventNotice(this, eventGo.dataset.act); return; }
        if (e.target.closest?.('.trk-craft-plan')) { this.openFeature(import('./craftingtrackerui.js'), 'openCraftingTracker'); return; }
        if (e.target.closest?.('.trk-more')) { this.openObjectivePicker(); return; }
        if (!e.target.closest?.('.trk-fold')) return;
        this._trkFolded = !el.classList.contains('folded');
        if (this.compactHud) this.compactHud.trackerPinned = !this._trkFolded;
        saveTrackerFolded(this._trkFolded);
        this.renderTracker();
      });
    }
    if (g.world?.country) return this._countryTracker(g);
    if (this._starterHud && !g.jobClass) { el.classList.add('hidden'); return; }
    const goal = nextTrackerGoal(this);
    const event = g.worldEvents?.current?.();
    const streak = g.gathering?.streak;
    const prior = this._trkSnapshot;
    const slayerAuto = g.autoQuest && g.autoQuestId === 'slayer';
    const autoId = slayerAuto ? 'slayer' : g.autoQuestQueue?.[0] || g.autoQuestId || (g.autoQuest && g._autoQuestCurrent);
    // Pointers can move while the player stands still. Refresh those, boss
    // status and event timers every tick while shown. A stationary quest or
    // recipe waits for its inputs, a selection, or a new goal suggestion.
    if (fromTick && prior && !this._trkDirty && prior.suggestion === this._wnTrack &&
        prior.boss === g.bossTrack && prior.plan === g.craftingProject && prior.event === event?.id &&
        prior.main === g.primaryQuestId && prior.auto === autoId && prior.running === g.autoQuest &&
        prior.zones === g.zonesVisited?.size && prior.streak === streak && prior.count === streak?.count &&
        !(prior.inputs && this._trkInputsChanged) && (!prior.live || this._trkFolded) &&
        prior.folded === !!(this._trkFolded || this.compactHud?.foldObjectives(this._trkVisible, prior.starter))) return;
    this._trkDirty = false;
    this._trkInputsChanged = false;
    const rows = [];
    const mainId = g.primaryQuestId && `quest:${g.primaryQuestId}`;
    // The picker needs IDs and labels for every objective. Build only the
    // rows the player can actually see, including their nearest-NPC lookups.
    const add = (id, label, draw, go = null, progress = '') => {
      const entry = {
        id, label, go,
        get progressKey() { return typeof progress === 'function' ? progress() : progress; },
        get html() {
          const html = draw(this);
          return this.go ? `<div class="trk-direct">${html}<button type="button" class="trk-go trk-direct-go" aria-label="Go to ${escapeHtml(label)}">Go</button></div>` : html;
        },
      };
      if (id === mainId) rows.unshift(entry);
      else rows.push(entry);
    };
    const bossId = g.bossTrack && g.player ? `boss:${g.bossTrack.id}` : null;
    if (bossId) {
      let info;
      add(bossId, 'Boss route', () => bossTrackRows(this, info ??= trackInfo(g))[0], null,
        () => bossTrackStatus(info ??= trackInfo(g)));
    }

    const plan = craftingPlan(g);
    const planId = plan ? `craft:${plan.pin.key}` : null;
    if (plan) {
      const name = getItem(plan.recipe.output.id).name;
      let checklist;
      const progress = () => {
        checklist ??= craftingChecklist(g, plan);
        return `${checklist.covered}/${checklist.materials.length} ingredients`;
      };
      add(planId, `Crafting · ${name}`, () => `<button type="button" class="trk-row trk-craft-plan" aria-label="Open crafting tracker for ${escapeHtml(name)}"><span class="trk-ic" aria-hidden="true">${glyphArtHTML('skill-crafting', '&#9733;', 21)}</span><b>${escapeHtml(name)}</b> <span class="trk-prog">${progress()}</span></button>`, null, progress);
    }

    const next = goal && (() => whatNextTrackerRows(this, goal)[0]);
    const starter = !plan && !bossId && !!this._starterHud && goal?.kind === 'journey';
    if (starter) add(`next:${goal.key}`, 'Your first quest', next);
    const activeQuests = QUESTS.filter((q) => g.quests[q.id]?.state === 'active');
    const job = autoId && autoId === g.classJobs?.active?.id && classJobLine(autoId);
    if (job) activeQuests.push(job);
    activeQuests.sort((a, b) => Number(b.id === autoId) - Number(a.id === autoId));
    for (const quest of activeQuests) {
      let guide, text;
      const progress = () => {
        if (!guide) {
          guide = g.questGuide(quest.id);
          text = (guide.kind === 'none' && guide.text) || quest.progress?.(g) || guide.text;
        }
        return text;
      };
      add(`${quest === job ? 'job' : 'quest'}:${quest.id}`, quest.name, row => {
        const prefix = quest.id === g.primaryQuestId ? 'Main' : g.autoQuest && quest.id === autoId ? 'Auto' : '';
        const display = prefix ? { ...quest, name: `${prefix} · ${quest.name}` } : quest;
        const html = questTrackerRow(g, display, progress(), guide);
        if (guide.kind !== 'none') row.go = () => g.questTravel(quest.id);
        return html;
      }, null, progress);
    }
    if (g.slayer?.task) {
      const t = g.slayer.task;
      add(`slayer:${t.family}`, `Slayer · ${t.name}`, () => `<div class="trk-row"><span class="trk-ic trk-slayer">${glyphArtHTML('skill-slayer', '&#9760;', 21)}</span>${Number(t.remaining) || 0} ${escapeHtml(t.name)} <span class="trk-buff" title="Slayer bonus against your task">+${g.slayerBonus().dmg}% dmg</span>${this._trkPointer((n) => n.def.family === t.family, `fam:${t.family}`)}</div>`, () => g.goToHunt({ family: t.family }), t.remaining);
    }
    if (event) add(`event:${event.id}`, event.name, () => eventTrackerRows(this)[0]);
    if (next && !starter && !(mainId && goal.quest === g.primaryQuestId)) add(`next:${goal.key}`, `Next step · ${goal.title}`, next);
    for (const t of (g.bounties?.list || []).filter((x) => !x.done)) {
      add(`bounty:${t.id}`, `Bounty · ${t.name}`, () => objectiveRowHTML({ ic: 'trk-bounty', art: glyphArtHTML('ui-bounty', '&#9733;', 24), name: t.name, progress: `${Number(t.have) || 0}/${Number(t.need) || 0}`,
        after: this._trkPointer((n) => n.npcId === t.id && (!t.zone || n._homeProfile?.zone === t.zone), `id:${t.id}:${t.zone}`) }), () => g.goToHunt({ npcId: t.id, zone: t.zone }), t.have);
    }
    this.addHunterGoal?.(add);
    this.addPassportGoal?.(add);
    rows.push(...contractTrackerRows(this, { withObjectives: true }), ...lifeTrackObjectives(this));

    // A new route or recipe adds to the objectives already on the HUD.
    const saved = this._trkChoices ?? loadTrackerSelection();
    const available = new Set(rows.map(({ id }) => id));
    // A running queue gets a temporary lead row. Keep the player's other
    // pins (including the Next quest shortcut) intact when the order changes.
    const running = slayerAuto ? `slayer:${g.slayer?.task?.family}` : `${job ? 'job' : 'quest'}:${autoId}`;
    const lead = g.autoQuest && (slayerAuto || g.autoQuestQueue?.length) && available.has(running) ? running : null;
    if (lead) rows.unshift(...rows.splice(rows.findIndex(row => row.id === lead), 1));
    const choices = new Set([...saved].filter((id) => available.has(id)));
    const pins = [[bossId, this._trkBoss], [planId, this._trkPlan]].filter(([id, old]) =>
      id && id !== old && (old !== undefined || !saved.size));
    if (pins.length) {
      for (const { id } of this._trkVisible || []) if (id !== mainId && id !== this._trkAutoLead && available.has(id)) choices.add(id);
      for (const [id] of pins) choices.add(id);
    }
    this._trkBoss = bossId;
    this._trkPlan = planId;
    if (choices.size !== saved.size || [...choices].some((id) => !saved.has(id))) saveTrackerSelection(choices);
    this._trkChoices = choices;
    this._trkObjectives = rows;
    this._trkAutoLead = lead;
    // The main quest follows the character save. Keep the device's other
    // selected objectives intact when this player switches or clears it.
    this._trkVisible = choices.size || lead ? rows.filter(({ id }) => id === mainId || id === lead || choices.has(id)) : rows.slice(0, 1);
    // Bounties are available on day one, even when none have been picked.
    // Count visible rows so they cannot squeeze the first action off screen.
    const starterCard = starter && this._trkVisible.length === 1 && this._trkVisible[0].id === `next:${goal.key}`
      && !this.phoneField?.readingGoals?.();

    const folded = this._trkFolded || this.compactHud?.foldObjectives(this._trkVisible, starterCard);
    this._trkSnapshot = {
      suggestion: this._wnTrack, boss: g.bossTrack, plan: g.craftingProject, event: event?.id,
      main: g.primaryQuestId, auto: autoId, running: g.autoQuest, zones: g.zonesVisited?.size, streak, count: streak?.count,
      starter: starterCard, folded: !!folded,
      inputs: !this._trkFolded && this._trkVisible.some(({ id }) => /^(quest|job|craft):/.test(id)),
      live: this._trkVisible.some(({ id }) => /^(boss|event|bounty|pest|slayer):/.test(id)),
    };
    this._paintTracker(rows, folded, mainId, starterCard);
  }

  _countryTracker(g) {
    this._trkSnapshot = null;
    const action = (id, label) => '<button type="button" data-country-go="' + id + '">' + label + '</button>';
    if (g.townRaid) {
      const { place, tier, district, foe, objective, secured, rally, structure, guardDown } = g.townRaid;
      const { pillage, buildings, razed, priority, lootedResidents } = g.townRaid;
      const { wave, total, remaining, nextAt, incoming, seconds, waiting, caller, protectedCount, priority: patrol } = raidDefenceStatus(g, g.townRaid);
      const progress = pillage ? `${razed}/${buildings.length} razed` : `Street ${district + 1}/${place.districts.length}`;
      const area = escapeHtml(place.districts[district]);
      const title = escapeHtml(place.name) + ' · ' + EXPEDITION_TIERS[tier].name;
      const confirming = this._raidExitFor === foe;
      const exit = razed || lootedResidents ? 'Leave now? You keep your loot but forfeit the victory rewards.' : 'Leave without raid rewards?';
      const lastStand = guardDown && (!pillage || razed === buildings.length);
      const goal = confirming ? exit : lastStand ? (remaining ? 'Defeat all reinforcements' : 'Wait for reinforcements')
        : guardDown ? (buildings[district].siege.active ? 'Raze ' + escapeHtml(buildings[district].def.name) : 'Raze the remaining buildings')
          : (pillage ? 'Guard ' + (district + 1) + '/3' : area) + ' · Defeat ' + escapeHtml(foe.name);
      // Surface the alarm even when the player has folded the controls.
      const eta = incoming ? (seconds > 0 ? 'in ' + seconds + 's' : 'queued') : '';
      const alarm = incoming ? `Wave ${wave + 1}/${total}`
        : caller ? 'Help called' : remaining ? remaining + ' to defeat' : '';
      const next = nextAt ? (pillage ? 'At ' + nextAt + ' razed' : 'After street ' + nextAt) : 'All waves clear';
      const warning = incoming ? `<strong>${alarm} ${eta}</strong><span>${remaining ? remaining + ' here' : incoming + ' called'}</span>`
        : `<strong>Wave ${remaining ? wave : Math.min(total, wave + 1)}/${total}</strong><span>${remaining ? remaining + ' to defeat' : next}</span>`;
      const call = caller ? escapeHtml(caller.name) + ' called for help' : '';
      const shelter = protectedCount ? protectedCount + ' guarded · 50% less damage' : '';
      const weekly = g.townRaid.contract;
      const challenge = weekly && !weekly.complete && !weekly.failed
        ? contractLabel(g, g.townRaid) + ' · +' + weekly.bonus + ' seals' : '';
      const alert = [call, shelter].filter(Boolean).join(' · ') || challenge;
      const defence = confirming ? '' : `<section class="oq-defence${incoming || caller ? ' oq-alarm' : ''}" role="status">
        ${warning}${alert ? '<span class="oq-call">' + alert + '</span>' : ''}</section>`;
      let siege = '';
      if (!confirming && structure) {
        const { hp, burning } = structure.siege;
        const state = hp ? (burning ? 'Burning · ' : '') + Math.ceil(hp) + '%' : 'Razed';
        const attacking = g.player.target?.siegeBuilding === structure;
        const ram = g.player.action?.obj === structure && g.player.action.method === 'ram';
        const controls = hp ? '<div>' + action('building', attacking ? 'Attacking…' : 'Attack building')
          + action('ram', ram ? 'Ramming…' : 'Ram') + (burning ? '' : action('torch', 'Torch')) + '</div>' : '';
        const next = razed + 1 < buildings.length ? action('next-building', 'Next ›') : '';
        siege = `<section class="oq-siege"><div><strong>${escapeHtml(structure.def.name)} · ${state}</strong>${next}</div>
          <meter aria-label="Building health" min="0" max="100" value="${hp}"></meter>${controls}</section>`;
      }
      let bonus = '';
      if (!confirming && !guardDown && objective) {
        const label = objective.done ? (secured === 3 ? 'Double cargo secured' : 'Cargo secured')
          : objective.entered !== null ? 'Stay on the mark' : objective.instruction;
        const guide = objective.entered !== null ? Math.round(100 * objective.progress) + '%' : 'Go to mark';
        const count = `<b>${secured}/3</b>`;
        bonus = objective.done ? `<span class="oq-secured">${label} ${count}</span>`
          : `<button type="button" class="oq-secure" data-country-go="secure">
              <span>${escapeHtml(objective.name)} · ${label}</span>${count}
              <span>${escapeHtml(objective.effect)} · ${guide}</span></button>`;
      }
      const phase = !confirming && !guardDown && rally ? `<b class="oq-rally">${escapeHtml(rally)}</b>` : '';
      if (!confirming && pillage) {
        siege += '<div class="oq-auto">' + action('raid-auto', g.autoBattle ? 'Stop Auto' : 'Auto Battle')
          + action('priority', RAID_PRIORITIES[priority]) + action('raid-targets', 'Targets') + '</div>';
      }
      const intercept = patrol && (!lastStand || patrol.reinforcement)
        ? `<button type="button" data-country-go="patrol" title="Attack ${escapeHtml(patrol.name)}">${patrol.reinforcement ? 'Intercept' : 'Patrol'}</button>` : '';
      const controls = confirming ? action('abandon', 'End raid') + action('stay', 'Stay')
        : (guardDown ? '' : action('engage', 'Engage')) + intercept + action('leave', 'Leave');
      // The live objective replaces the ordinary header to fit above the
      // joystick. A raid folds independently of the player's quest settings.
      const folded = !!this._raidFolded;
      const header = `<button type="button" class="trk-fold oq-raid-head" data-country-go="raid-fold"
        aria-expanded="${!folded}" aria-label="${title}, ${progress}. ${alarm ? alarm + ' ' + eta + '. ' : ''}${folded ? 'Show' : 'Hide'} raid controls">
        <span>${folded ? alarm || area : title}</span><b>${folded && eta ? eta : progress}</b></button>`;
      const html = `<div class="cm-goals oq-raid">${defence}<span aria-live="polite">${goal}</span>${phase}<div>${controls}</div>${siege}${bonus}</div>`;
      this._trkVisible = [{ id: 'raid', html }];
      return this._paintTracker(this._trkVisible, folded, null, false, header);
    }
    this._raidFolded = false;
    this._raidExitFor = null;
    const nearby = t => Math.max(Math.abs(g.player.x - t.x), Math.abs(g.player.y - t.y)) <= 12;
    const town = g.world.towns.find(nearby);
    const settlement = town || [...g.world.towns, ...(g.world.villages || [])].find(
      t => Math.max(Math.abs(g.player.x - t.x), Math.abs(g.player.y - t.y)) <= 20);
    const pillage = settlement ? action('pillage-' + settlement.id, 'Pillage') : '';
    const hint = overseasQuestHint(g);
    const supply = g.raidSupplies?.active && raidSupplyState(g);
    const guide = supply?.active ? action('supplies', supply.pending ? 'Report' : 'Raid guide') : '';
    const html = '<div class="cm-goals"><div class="oq-country"><b>' + escapeHtml(g.world.country) + '</b>' + guide + '</div><span>' + escapeHtml(hint)
      + '</span><div>' + (hint === 'All local quests complete' ? '' : action('go', 'Go'))
      + action('quests', 'Quests') + action('map', 'Map') + (town ? action(town.id, 'Raid') : '') + pillage + '</div></div>';
    this._trkVisible = [{ id: 'country', html }];
    // Keep the first return prompt available even as combat winds down.
    const folded = this._trkFolded || (!supply?.pending && this.compactHud?.foldObjectives(this._trkVisible, false));
    this._paintTracker(this._trkVisible, folded, null, false);
  }

  _paintTracker(rows, folded, mainId, starterCard, raidHeader = '') {
    const el = this.el.tracker;
    // When folded, trackerHTML reads only the number of visible rows.
    const visible = folded ? this._trkVisible : this._trkVisible.map(({ id, html }) => `<div data-trk-id="${escapeHtml(id)}"${id === mainId ? ' class="trk-primary"' : ''}>${html}</div>`);
    const html = raidHeader
      ? raidHeader + (folded ? '' : `<div class="trk-rows" id="tracked-objectives">${visible[0]}</div>`)
      : trackerHTML(rows, folded, { visible, starter: starterCard });
    if (html !== this._trkHTML) {
      const active = el.ownerDocument?.activeElement;
      const focused = active && el.contains(active) && ['trk-fold', 'trk-more', 'trk-multiple', 'trk-next', 'trk-craft-plan', 'trk-boss', 'bt-stop', 'trk-event-go', 'trk-direct-go'].find((cls) => active.classList.contains(cls));
      const focusId = focused && active.closest?.('[data-trk-id]')?.dataset.trkId;
      const raidFocus = raidHeader && el.contains?.(active) && active?.dataset?.countryGo;
      const openedFromPicker = this._modalOpener?.classList.contains('trk-more') && el.contains(this._modalOpener);
      const scroll = el.querySelector?.('.trk-rows')?.scrollTop || 0;
      this._trkHTML = html;
      el.innerHTML = html;
      el.classList.toggle('trk-many', !!el.querySelector?.('.trk-multiple'));
      el.classList.toggle('trk-raid', !!el.querySelector?.('.oq-raid'));
      el.classList.toggle('journey-active', !!el.querySelector?.('.trk-journey'));
      const list = el.querySelector?.('.trk-rows');
      if (list && scroll) list.scrollTop = scroll;
      if (openedFromPicker) this._modalOpener = el.querySelector('.trk-more') || el.querySelector('.trk-fold');
      if (focused) {
        const scope = focusId ? [...el.querySelectorAll('[data-trk-id]')].find((row) => row.dataset.trkId === focusId) : el;
        (scope?.querySelector(`.${focused}`) || el.querySelector('.trk-fold'))?.focus({ preventScroll: true });
      } else if (raidFocus) {
        // Restore keyboard focus to the safe choice after the prompt opens.
        (el.querySelector('[data-country-go="stay"]') || el.querySelector(`[data-country-go="${raidFocus}"]`)
          || el.querySelector('[data-country-go="engage"]') || el.querySelector('.trk-fold'))?.focus({ preventScroll: true });
      }
    }
    el.classList.toggle('hidden', rows.length === 0);
    el.classList.toggle('folded', !!folded);
    el.classList.toggle('starter-objective', starterCard && !folded);
  }

  openObjectivePicker() {
    const render = (body) => {
      const g = this.game;
      const sync = () => {
        const tracked = new Set(this._trkVisible.map(({ id }) => id));
        for (const button of body.querySelectorAll('[data-objective]')) {
          const selected = tracked.has(button.dataset.objective);
          const main = button.dataset.objective === `quest:${g.primaryQuestId}`;
          button.setAttribute('aria-pressed', String(selected));
          button.setAttribute('aria-disabled', String(main || button.dataset.objective === this._trkAutoLead || (selected && tracked.size === 1)));
        }
      };
      const quests = this._trkObjectives.filter(({ id }) => id.startsWith('quest:'));
      const options = quests.map(({ id, label }) => {
        const questId = id.slice(6);
        return `<option value="${escapeHtml(questId)}"${questId === g.primaryQuestId ? ' selected' : ''}>${escapeHtml(label)}</option>`;
      }).join('');
      const main = options ? `<label class="trk-main-choice">Main quest
        <select><option value="">First available quest</option>${options}</select>
        <small>Your main quest sets the Next quest shortcut and moves to the front of your queue. Track other objectives below without changing the order.</small></label>` : '';
      body.innerHTML = main + '<div class="objective-choices">' + this._trkObjectives.map(({ id, label }) => {
        return `<button type="button" data-objective="${escapeHtml(id)}">${escapeHtml(label)}</button>`;
      }).join('') + '</div><div class="dialogue-options trk-picker-actions"><button type="button" class="dialogue-option" data-objective-done>Done</button></div>';
      body.querySelector?.('.trk-main-choice select')?.addEventListener('change', (event) => {
        if (!g.setPrimaryQuest(event.target.value || null)) { render(body); return; }
        sync();
      });
      sync();
      body.onclick = (event) => {
        if (event.target.closest?.('[data-objective-done]')) { this.closeModal(); return; }
        const id = event.target.closest?.('[data-objective]')?.dataset.objective;
        if (!id || id === this._trkAutoLead || id === `quest:${g.primaryQuestId}`) return;
        if (!this._trkObjectives.some((row) => row.id === id)) { render(body); return; }
        const tracked = new Set(this._trkVisible.map((row) => row.id));
        if (tracked.has(id)) {
          if (tracked.size === 1) return;
          tracked.delete(id);
        } else tracked.add(id);
        const primary = `quest:${g.primaryQuestId}`;
        if (!this._trkChoices.has(primary)) tracked.delete(primary);
        if (!this._trkChoices.has(this._trkAutoLead)) tracked.delete(this._trkAutoLead);
        this._trkChoices = tracked;
        saveTrackerSelection(tracked);
        this.renderTracker();
        sync();
      };
    };
    this.openModal('Track objectives', render);
  }

  /** Arrow + distance from the player to the nearest living monster matching `pred`.
   *  `key` ('id:<npcId>' or 'fam:<family>') names what `pred` picks out: the
   *  search then visits only those NPCs (_trkCandidates), not the whole world. */
  _trkPointer(pred, key) {
    const g = this.game, p = g.player;
    let best = null, bd = Infinity;
    // The whole world is searched (a target can be far off), so compare squared
    // distances and take the one square root at the end.
    for (const n of (key ? this._trkCandidates(key, pred) : g.npcs)) {
      if (!n.alive) continue;
      const dx = n.x - p.x, dy = n.y - p.y, d = dx * dx + dy * dy;
      if (d < bd && pred(n)) { bd = d; best = n; }
    }
    if (!best) return '';
    bd = Math.sqrt(bd);
    if (bd <= 6) return '<span class="trk-dist here">here</span>';
    const deg = Math.round(Math.atan2(best.y - p.y, best.x - p.x) * 180 / Math.PI);
    return `<span class="trk-arrow" style="transform:rotate(${deg}deg)">&#10148;</span><span class="trk-dist">${Math.round(bd)}m</span>`;
  }

  /** The NPCs `pred` picks out (dead ones too: they come back), in list order,
   *  kept per `key` until the NPC list is replaced or grows. The world holds ten
   *  thousand and the tracker points at a few kinds several times a tick; NPCs
   *  only join or leave it that way, and their kind is set before they join. */
  _trkCandidates(key, pred) {
    const g = this.game;
    // The pointer still checks its live predicate (e.g. the bounty zone).
    // A new reinforcement only changes the roster for its own kind.
    if (g.npcsOfKind) {
      if (key.startsWith('fam:')) return g.npcsOfKind(null, key.slice(4));
      if (key.startsWith('id:')) return g.npcsOfKind(key.slice(3).split(':', 1)[0]);
    }
    let c = this._trkIdx;
    if (!c || c.arr !== g.npcs || c.len !== g.npcs.length) c = this._trkIdx = { arr: g.npcs, len: g.npcs.length, lists: new Map() };
    let list = c.lists.get(key);
    if (!list) c.lists.set(key, list = g.npcs.filter(pred));
    return list;
  }

  /** Redraw the objectives once at the end of this task, however many events
   *  ask (one kill can move the XP bonus, a bounty and a contract). That is
   *  still before the browser paints, so it shows at the same moment; and the
   *  tick's own redraw, which comes last in a tick, covers what came before it. */
  _trackerSoon() {
    this._trkDirty = true;
    this._coalesce('tracker', () => { if (this._trkDirty) this.renderTracker(); });
  }

  // ---------------- Tabs ----------------
  _setPanelTitle(view) {
    const el = this.el.panelTitle || this.el.panelHead;
    if (!el) return;
    // Keep the parent section in the heading. The selected sub-tab names
    // the current page, even when reopening a remembered view.
    el.textContent = TAB_LABELS[tabOfView(view)] || SUBTAB_LABELS[view] || '';
  }

  // ---------------- Collapsible menus ----------------
  // Every on-screen menu (side panel, chat, minimap) can be folded away to
  // reduce clutter, and the state is remembered between sessions.
  _initCollapsibles() {
    this._collapse = this._loadCollapse();
    const id = (x) => document.getElementById(x);
    this._wireCollapse('panel', this.el.sidepanel, this.el.panelCollapse, 'panel');
    this._wireCollapse('chat', id('chatbox'), id('chat-collapse'), 'log');
    this._wireCollapse('minimap', id('minimap-panel'), id('minimap-collapse'), 'minimap');
    this.el.panelMenu?.addEventListener('click', () => {
      this._collapseApply.panel(false);
      this.el.sidepanel.querySelector('.tab-btn.active')?.focus({ preventScroll: true });
    });
    const pin = this.el.panelPin;
    const showPin = () => {
      const pinned = !!this._collapse.panelPinned;
      this.el.sidepanel.classList.toggle('panel-pinned', pinned);
      if (pin) {
        setText(pin, pinned ? 'Pinned' : 'Pin');
        pin.setAttribute('aria-pressed', String(pinned));
        pin.title = pinned ? 'Unpin the menu so it can close while playing' : 'Keep the menu open while playing';
      }
    };
    showPin();
    pin?.addEventListener('click', () => {
      this._collapse.panelPinned = !this._collapse.panelPinned;
      showPin();
      this._saveCollapse();
    });
    // The world tap still goes through to movement or the tapped object.
    for (const target of [id('game-canvas'), id('joystick')]) {
      target?.addEventListener('pointerdown', () => {
        const panel = this.el.sidepanel;
        if (!this._collapse.panelPinned && !panel.classList.contains('collapsed')) this._collapseApply.panel(true);
      });
    }
  }

  _wireCollapse(key, panel, btn, label) {
    if (!panel || !btn) return;
    let wired = false;
    const apply = (collapsed) => {
      const foldingPanel = key === 'panel' && collapsed && !panel.classList.contains('collapsed');
      if (key === 'panel') this.xpHud?.closeTip();
      if (foldingPanel) this.winMem?.panelFold();
      if (foldingPanel && this._bagSelection) { this._bagSelection = null; this._invStale = true; }
      const focusMenu = foldingPanel && panel.contains(panel.ownerDocument?.activeElement);
      const focusLog = key === 'chat' && collapsed && panel.ownerDocument?.activeElement && panel.contains(panel.ownerDocument.activeElement);
      // A phone's sheet slides away rather than vanishing (motion.js; the panel folds at once).
      if (key === 'panel' && wired && collapsed && !panel.classList.contains('collapsed')) sheetCloseGhost(panel, this.game, this.winMem?.panelTop(), () => panelFlags(panel));
      panel.classList.toggle('collapsed', collapsed);
      if (collapsed) panel.classList.remove('sheet-full');
      if (key === 'panel' && !collapsed) this._fullForBag();
      // What the rest of the HUD reads about these (hudflags.js).
      if (key === 'panel') panelFlags(panel);
      if ((key === 'panel' || key === 'chat') && !collapsed) this.phoneField?.foldTrays();
      if (key === 'minimap') {
        hudFlag('map-collapsed', collapsed);
        if (collapsed) this.phoneField?.close();
      }
      if (key === 'chat') hudFlag('log-open', !collapsed);
      if (key === 'panel' && !collapsed && this._invStale) this.renderInventory();   // the bag skipped redraws while folded
      if (key === 'panel' && !collapsed) {
        this._catchUpPanels();
        this.winMem?.panelUnfold();
      }
      if (key === 'chat' && collapsed && this.el?.chatTitle) this._renderChatTitle();
      if (key === 'chat' && !collapsed) this._drawChat(!!this._combatHud);
      btn.innerHTML = glyphArtHTML('ui-collapse', collapsed ? '&#9656;' : '&#9662;', 16); // ▸ collapsed / ▾ expanded (the painted chevron turns, styles/compact.css)
      const action = `${collapsed ? 'Expand' : 'Collapse'} ${label}`;
      btn.title = action + (key === 'panel' ? ' (I)' : '');
      btn.setAttribute('aria-label', action);
      btn.setAttribute('aria-expanded', String(!collapsed));
      if (key === 'panel') {
        this.el?.panelMenu?.setAttribute('aria-expanded', String(!collapsed));
        syncPanelControls(panel);
      }
      if (focusMenu) {
        // Compact phones and landscape both return to the visible Menu button.
        const menuFold = panel.querySelector('#fold-menu[aria-expanded="false"]');
        const focus = menuFold?.getClientRects().length ? menuFold
          : this._touchLandscape?.matches || this.phoneField?.active ? this.el.panelMenu : panel.querySelector('.tab-btn.active');
        focus?.focus({ preventScroll: true });
      }
      if (focusLog) btn.focus({ preventScroll: true });
      this.lane?.placeSoon?.();
    };
    // Start with just the menu shortcuts and the folded activity log.
    if (key === 'chat') this._collapse.chat ??= true;
    apply(this._collapse[key] ?? (key === 'panel'));
    wired = true;
    this._collapseApply = this._collapseApply || {};
    this._collapseApply[key] = (c) => { this._collapse[key] = c; apply(c); this._saveCollapse(); };
    if (key === 'chat') {
      this._applyChatFold = apply;
      const pin = this.el?.chatPin;
      pin?.setAttribute('aria-pressed', String(!!this._collapse.chatPinned));
      this._setChatPinned = (pinned) => {
        this._collapse.chatPinned = pinned;
        if (pinned) this._collapse.chat = false;
        pin?.setAttribute('aria-pressed', String(pinned));
        this._saveCollapse();
      };
      pin?.addEventListener('click', () => this._setChatPinned(!this._collapse.chatPinned));
    }
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const collapsed = !panel.classList.contains('collapsed');
      if (key === 'chat' && collapsed && this._collapse.chatPinned) this._setChatPinned(false);
      if (key === 'chat' && this._combatHud) apply(collapsed);
      else this._collapseApply[key](collapsed);
    });
  }

  setCombatHud(active) {
    if (!!this._combatHud === active) return;
    this._combatHud = active;
    if (active) this.lane?.onEngage?.();
    if (this._applyChatFold && !this._collapse.chatPinned) this._applyChatFold(active || !!this._collapse.chat);
  }

  // While a finger (or the mouse) is down on a panel or window, its redraws
  // wait until the press is over. A panel rebuilt mid-tap replaces the very
  // button under the finger, and the phone's click then lands on nothing, so
  // taps "did nothing" whenever the game was busy (gathering, fighting, a
  // world event ticking). Held redraws run once, right after the click.
  _initPressHold() {
    if (typeof document === 'undefined') return;
    const HELD = ['renderInventory', 'renderEquipment', 'renderCombatPanel', 'renderPrayerPanel',
      'renderQuestPanel', 'renderStatsPanel', 'renderAchievementPanel', '_redrawOpenModal', '_refreshImprove'];
    const held = new Map();
    this._bagPressPending = () => pressing || held.has('renderInventory');
    let pressing = false, timer = 0, since = 0;
    this._unheld = {};   // the redraws themselves, for a view coming into sight (_catchUpPanels)
    for (const name of HELD) {
      const orig = this[name];
      if (typeof orig !== 'function') continue;
      this._unheld[name] = orig;
      this[name] = (...args) => {
        // A press held for seconds (a slow scroll) doesn't freeze the panel for good.
        if (pressing && gameNow() - since < 3000) { held.set(name, args); return undefined; }
        return orig.apply(this, args);
      };
    }
    const flush = () => {
      clearGameTimer(timer); timer = 0;
      if (!pressing) return;
      pressing = false;
      const jobs = [...held]; held.clear();
      for (const [name, args] of jobs) this[name](...args);
    };
    const AREAS = '#sidepanel, #modal-overlay, #chatbox, #tooltip';
    document.addEventListener('pointerdown', (e) => {
      if (!e.target?.closest?.(AREAS)) return;
      pressing = true; since = gameNow(); clearGameTimer(timer); timer = 0;
    }, true);
    // The click comes after the finger lifts: let it reach its button first
    // (bubble phase, after the button's own handler), then catch up.
    document.addEventListener('click', () => { if (pressing) setGameTimeout(flush, 0); });
    // A press that became a scroll, or a click that never came.
    const later = () => { if (pressing && !timer) timer = setGameTimeout(flush, 350); };
    document.addEventListener('pointerup', later, true);
    document.addEventListener('pointercancel', later, true);
  }

  // Shop amounts work like the bank's. Only item offerings act on the pointer.
  _initWindowHotkeys() {
    if (typeof document === 'undefined') return;
    const KEYS = { '1': 1, '5': 5, 'x': 10, 'a': Infinity };
    // Shrine rows can move after each offering, so look up the pointer afresh.
    let mx = -1, my = -1;
    document.addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; }, { capture: true, passive: true });
    document.addEventListener('keydown', (e) => {
      if (!this.modal) return;
      // A held Enter must never activate a replacement row or confirm a review.
      if (e.repeat && e.key === 'Enter' && ['bank', 'shop', 'sale-review', 'custom-purchase', 'pestShop', 'slayerRewards', 'orchids', 'purse', 'songbirds', 'shrine'].includes(this.modal.kind)) {
        e.preventDefault(); e.stopImmediatePropagation();
        return;
      }
      if (!['shop', 'shrine'].includes(this.modal.kind)) return;
      if (e.defaultPrevented || e.isComposing || typing(e.target) || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (this.modal.kind === 'shop') {
        const menu = this.el.contextMenu;
        if (e.repeat || this._cardOpen || this.cmdSearch?.isOpen?.() || (menu && !menu.classList.contains('hidden'))) return;
        if (this.modal.shopShortcut?.(e.key, e.target)) {
          e.preventDefault(); e.stopImmediatePropagation();
        }
        return;
      }
      const n = KEYS[(e.key || '').toLowerCase()];
      const at = n && mx >= 0 ? document.elementFromPoint(mx, my) : null;
      const over = at?.closest?.('.hot');
      // On Offer items, an item in the bag takes the keys too (shrinehot.js).
      const bag = !over && this.modal.kind === 'shrine' && typeof this.modal._hotItem === 'function' ? at?.closest?.('.inv-slot.filled') : null;
      const slot = bag ? this.game.inventory.slotAt((this._invCells || []).indexOf(bag)) : null;
      if (slot) {
        e.preventDefault(); e.stopImmediatePropagation();
        this.modal._hotItem(slot.id, n);
        return;
      }
      if (!n || !over || typeof over._hot !== 'function') return;
      e.preventDefault(); e.stopImmediatePropagation();   // (not the game's own 1-5 tab keys)
      over._hot(n);
    }, true);
  }

  // Drag the handle or header down to close a bottom sheet, or to the right
  // to close a short landscape side sheet. A tap on the handle also closes.
  _initSheets() {
    if (typeof document === 'undefined' || typeof matchMedia !== 'function') return;
    const phone = matchMedia('(pointer: coarse) and (max-width: 540px), (pointer: coarse) and (max-height: 500px)');
    const portrait = matchMedia('(pointer: coarse) and (orientation: portrait)');
    const sidePanel = matchMedia('(pointer: coarse) and (orientation: landscape) and (max-height: 500px)');
    const sideWindow = matchMedia('(max-height: 500px)');
    // Dragging the handle up snaps a portrait sheet to full height. Drag
    // down for half height, or further down to fold (hudease.js).
    const wire = (sheet, grips, close, isOpen, snap = false) => {
      if (!sheet) return;
      const side = () => snap
        ? sidePanel.matches || !!(this.phoneField?.active && this._touchLandscape?.matches)
        : sideWindow.matches;
      const enabled = () => snap ? portrait.matches || side() : phone.matches;
      let start = null, d = 0, up = 0;
      // Keep the axis and the original inline dimensions for the life of a
      // drag. Safari can rotate between the last move and pointercancel.
      const resetDrag = () => {
        if (!start) return;
        const { grip, id, across, previous } = start;
        start = null;
        if (grip.hasPointerCapture?.(id)) grip.releasePointerCapture?.(id);
        if (snap) sheet.style[across ? 'width' : 'height'] = previous;
        sheet.style.transition = '';
        sheet.style.transform = '';
      };
      const cancel = () => {
        if (!start) return;
        resetDrag();
        d = up = sheet._dragD = 0;
      };
      const move = (e) => {
        if (!start || e.pointerId !== start.id) return;
        if (start.across !== side() || !isOpen()) return cancel();
        const raw = start.across ? e.clientX - start.x : e.clientY - start.y;
        d = Math.max(0, raw);
        up = snap ? Math.max(0, -raw) : 0;
        // Only a real drag takes the pointer: capturing it on pointerdown
        // would steer a plain tap's events to the grip as well.
        if ((d >= 6 || up >= 6) && !start.captured) { start.captured = true; start.grip.setPointerCapture?.(e.pointerId); }
        sheet.style.transform = start.across ? `translateX(${d}px)` : `translateY(${d}px)`;
        if (snap && !start.across) sheet.style.height = up ? `${Math.min(start.h + up, (globalThis.innerHeight || 800) * 0.85)}px` : '';
        if (snap && start.across) sheet.style.width = up ? `min(${start.h + up}px, 92dvw, 572px)` : '';
      };
      const end = (e) => {
        if (!start || e.pointerId !== start.id) return;
        if (e.type !== 'pointerup' || start.across !== side() || !isOpen()) return cancel();
        const tap = d < 6 && up < 6 && start.handle && e.target?.nodeType && start.grip.contains(e.target);
        const h = start.h;
        resetDrag();
        sheet._dragD = d;   // a sheet let go part-way down slides away from there (motion.js)
        if (snap && !tap) {
          const to = sheetSnap({ full: sheet.classList.contains('sheet-full'), dy: d || -up, h });
          if (to === 'full' || to === 'half') {
            this._setSheetSize(to === 'full');
          } else if (to === 'close') close();
        } else if (d > 70 || tap) close();
        d = 0; up = 0; sheet._dragD = 0;
      };
      this._touchLandscape?.addEventListener?.('change', cancel);
      (snap ? sidePanel : sideWindow).addEventListener?.('change', cancel);
      window.addEventListener('pagehide', cancel);
      window.addEventListener('blur', cancel);
      // A tap can finish a few pixels outside a grip before it captures.
      window.addEventListener('pointerup', end);
      window.addEventListener('pointercancel', end);
      for (const g of grips) {
        if (!g) continue;
        g.addEventListener('pointerdown', (e) => {
          // Anything pressable in the header (fold, close) keeps its own taps.
          if (start || !enabled() || !isOpen() || !sheetDragStarts(e.target)) return;
          const bounds = sheet.getBoundingClientRect?.(), across = !!side();
          start = { id: e.pointerId, x: e.clientX, y: e.clientY, handle: g.classList.contains('sheet-handle'), grip: g,
            captured: false, across, previous: sheet.style[across ? 'width' : 'height'],
            h: (across ? bounds?.width : bounds?.height) || 0 };
          d = up = 0;
          sheet.style.transition = 'none';
        });
        g.addEventListener('pointermove', move);
        g.addEventListener('pointerup', end);
        g.addEventListener('pointercancel', end);
        g.addEventListener('lostpointercapture', e => { if (e.target === g) end(e); });
      }
    };
    const panel = this.el.sidepanel;
    panel?.querySelector('#panel-expand')?.addEventListener('click', () => {
      this._setSheetSize(!panel.classList.contains('sheet-full'));
    });
    wire(panel, [panel?.querySelector('.sheet-handle'), this.el.panelHead],
      () => this._collapseApply?.panel?.(true), () => !panel.classList.contains('collapsed'), true);
    const win = document.getElementById('modal-window');
    wire(win, [win?.querySelector('.sheet-handle'), this.el.modalTitle],
      () => this.closeModal(), () => !!this.modal);
  }

  /** The I key: open the side panel (the menu) if it's folded, fold it if open. */
  toggleMenu() {
    const p = this.el.sidepanel;
    if (!p) return;
    this._dropTips();
    this._collapseApply?.panel?.(!p.classList.contains('collapsed'));
  }

  _closeSidePanel() {
    const panel = this.el.sidepanel;
    if (!panel || panel.classList.contains('collapsed')) return false;
    if (this._collapse.panelPinned && !panel.contains(panel.ownerDocument?.activeElement)) return false;
    this._collapseApply.panel(true);
    return true;
  }

  _loadCollapse() {
    let c;
    try { c = JSON.parse(localStorage.getItem('ss_ui_collapse')) || {}; } catch { c = {}; }
    // Reset the old panel default once when upgrading to the shortcut dock.
    // The minimap and log keep their saved layouts.
    if (c.v !== COLLAPSE_V) { delete c.panel; c.v = COLLAPSE_V; }
    return c;
  }

  _saveCollapse() {
    try { localStorage.setItem('ss_ui_collapse', JSON.stringify(this._collapse)); } catch {}
  }

  _bindTabs() {
    const tabs = document.querySelectorAll('#panel-tabs .tab-btn');
    // The sub-tab each tab last showed, remembered per viewer (it is only a convenience).
    try { this._subView = JSON.parse(localStorage.getItem('ss_ui_subtab')) || {}; } catch { this._subView = {}; }
    this._legacyBagView = this._subView.inventory === 'equipment';
    tabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        this._dropTips();   // switching tabs never leaves an item's description behind
        // A folded panel opens on the tab you tap; tapping the open tab again folds it.
        const panel = document.getElementById('sidepanel');
        const folded = panel?.classList.contains('collapsed');
        // A quick second tap (a double tap, or a tap the phone sent twice) on
        // the tab just chosen is not a request to fold the panel again.
        const now = typeof performance !== 'undefined' ? gameNow() : Date.now();
        const quick = this._tabTap?.btn === btn && now - this._tabTap.t < 450;
        this._tabTap = { btn, t: now };
        if (!folded && btn.classList.contains('active')) {
          if (!quick) this._collapseApply?.panel?.(true);
          return;
        }
        tabs.forEach((b) => b.classList.toggle('active', b === btn));
        const tab = btn.dataset.view;
        const views = PANEL_TABS[tab] || [tab];
        this._showPanelView(views.includes(this._subView?.[tab]) ? this._subView[tab] : views[0]);
        if (folded) this._collapseApply?.panel?.(false);
      });
    });
  }

  /** Show one view of the side panel (and its sub-tab row), without touching
   *  which tab button is lit or folding anything. */
  _showPanelView(view) {
    this.deskWindows?.recall(view);
    if (this.measureMenuOpen && (view === 'inventory' || view === 'skills')) {
      this.measureMenuOpen(view === 'inventory' ? 'Bag' : 'Skills',
        () => this._panelView === view && !this._panelHidden(this.el.sidepanel));
    }
    this.xpHud?.closeTip();
    const tab = tabOfView(view) || view;
    const previous = this._panelView;
    if (previous === 'inventory' && view !== previous && this._bagSelection) {
      this._bagSelection = null;
      this._invStale = true;
    }
    const previousScroll = this.winMem ? this.winMem.panelTop() : document.getElementById('panel-body')?.scrollTop;
    this._panelView = view;
    if (tab !== tabOfView(previous)) this._fullForBag();
    syncPanelControls(this.el?.sidepanel);
    this._setPanelTitle(view);
    let active;
    document.querySelectorAll('#panel-body .panel-view').forEach((v) => {
      const shown = v.dataset.view === view;
      v.classList.toggle('hidden', !shown);
      if (shown) active = v;
    });
    if (this._subView) {
      this._subView[tab] = view;
      try { localStorage.setItem('ss_ui_subtab', JSON.stringify(this._subView)); } catch {}
    }
    this._renderSubtabs(tab, view);
    this.phoneDock?.show(tab);
    // Reuse the same search button beside the two phone shortcuts. The
    // landscape panel has room for the current story as soon as it opens.
    if (tab === 'quests' && this._journalSearch && this.el.sidepanel?.classList.contains('phone-enhanced')) {
      const row = this.el.sidepanel.querySelector('.pd-tools[data-tab="quests"]');
      if (row && !row.hidden) row.append(this._journalSearch);
    }
    this._catchUpPanels();   // before the view's scroll is put back, so it lands on what will show
    if (view === 'stats') this.renderStatsPanel();   // it only redraws while showing, so bring it up to date
    if (view === 'passives') this._renderClassPassives();
    if (view === 'inventory' && this._invStale) this.renderInventory();   // likewise
    if (view === 'story') this.renderStoryPanel?.();  // (storyui.js) likewise
    if (view === 'settings') {
      this._refreshDisplaySettings?.();
      if (this._setPage === 'Display') this._contentPackSettings?.refresh();
    }
    // The skills list carries a name + description per row, so it gets more room.
    document.getElementById('sidepanel')?.classList.toggle('wide', view === 'skills');
    panelFlags(this.el?.sidepanel);
    this.winMem?.panelShown(tab, view, previousScroll);   // restore after the new content has a height
    if (previous && view !== previous && active && !this._panelHidden(active)) {
      swapIn(active, this.game, PANEL_VIEW_ORDER.indexOf(view) - PANEL_VIEW_ORDER.indexOf(previous), this._touchLayout?.matches);
    }
  }

  _sheetKey() {
    const tab = tabOfView(this._panelView) || this._panelView || 'inventory';
    return (this._touchLandscape?.matches ? 'landscape-' : 'portrait-') + tab;
  }

  _setSheetSize(full) {
    const sizes = this._collapse.sheets ||= {};
    sizes[this._sheetKey()] = full;
    this._saveCollapse();
    this.el.sidepanel.classList.toggle('sheet-full', full);
    syncPanelControls(this.el.sidepanel);
    this.lane?.placeSoon?.();
  }

  /** Each tab keeps its own height in portrait and width in landscape. */
  _fullForBag() {
    const p = this.el?.sidepanel;
    if (!p || p.classList.contains('collapsed') || !p.classList.contains('compact-ui')) return;
    const saved = this._collapse?.sheets?.[this._sheetKey()];
    // Lists need room below their filters. Keep the player's own choice of
    // height on every page of the same section.
    const tall = !this._touchLandscape?.matches && (this._shortPortrait?.matches ||
      ['inventory', 'equipment', 'skills', 'quests', 'combat'].includes(tabOfView(this._panelView)));
    p.classList.toggle('sheet-full', saved ?? tall);
  }

  /** True while `el`, inside a side-panel view, can't be seen: the panel is
   *  folded (as it mostly is on a phone) or another view is showing. */
  _panelHidden(el) {
    const pinned = el?.closest?.('.dw-window');
    if (pinned) return pinned.classList.contains('dw-mini');
    return !!(this.el.sidepanel?.classList?.contains('collapsed') || el?.closest?.('.panel-view')?.classList.contains('hidden'));
  }

  /** The Gear, Combat, Skills, Journal and Awards views skip their redraws
   *  while out of sight: bring any that missed one up to date (each draws only
   *  if it now shows). Straight away, even while
   *  the tab is still pressed: the press-hold (_initPressHold) would draw it
   *  only after the click, so the view's first frame showed its old state.
   *  Nothing in a view just coming into sight is under the finger. */
  _catchUpPanels() {
    const draw = (name) => (this._unheld?.[name] || this[name]).call(this);
    if (this._equipStale) draw('renderEquipment');
    else if (this._equipBestStale) this._refreshEquipBestBar();
    if (this._combatStale) draw('renderCombatPanel');
    if (this._skillsStale) draw('renderSkills');
    else if (this._skillsPanel && !this._panelHidden(this.el.skillsGrid)) {
      this._renderSkillBonuses();
      this._renderSkillPace();
    }
    if (this._questStale) draw('renderQuestPanel');
    if (this._achStale) draw('renderAchievementPanel');
    if (this._alignStale) draw('renderAlignment');
  }

  /** The row of sub-tabs at the top of the panel body. */
  _renderSubtabs(tab, view) {
    const row = document.getElementById('panel-subtabs');
    if (!row) return;
    const views = PANEL_TABS[tab] || [], combat = tab === 'combat';
    if (tab === 'quests' && !this._journalSearch) {
      const search = this._journalSearch = document.createElement('button');
      search.type = 'button';
      search.className = 'journal-find-all';
      search.innerHTML = '<img src="assets/icons/ui-search.webp" alt="" width="20" height="20"><span>Search all</span>';
      search.title = 'Search quests, monsters, items and awards';
      search.setAttribute('aria-label', 'Search all quests, monsters, items and awards');
      search.setAttribute('aria-haspopup', 'dialog');
      search.addEventListener('click', () => {
        openSearch(this, this._ency?.search?.query || '');
        const input = this.el.modalBody?.querySelector('[data-search="all"]');
        input?.focus();
        input?.select();
      });
    }
    if (this._journalSearch) {
      // Keep the two search scopes together. Other Journal pages have no
      // local filter, so their global search stays below the sub-tabs.
      const search = this._journalSearch;
      search.hidden = tab !== 'quests';
      if (!search.hidden) {
        const tools = view === 'quests' && document.querySelector('[data-list-controls="quests"]');
        if (tools) tools.appendChild(search);
        else row.after(search);
      }
    }
    row.classList.toggle('hidden', views.length < 2);
    if (row.dataset.tab !== tab) {
      row.dataset.tab = tab;
      if (this.el?.sidepanel) this.el.sidepanel.dataset.subtabs = tab;   // for the Combat header's colours (hudflags.js)
      if (views.length > 1) row.setAttribute('aria-label', combat ? 'Combat views' : 'Journal views');
      else row.removeAttribute('aria-label');
      row.innerHTML = views.length < 2 ? '' : views.map((v) => {
        const art = v === 'passives' ? glyphArtHTML('ui-perks', '&#128214;', 18) : combat ? tabIconSVG(v, 18) : '';
        const icon = art ? `<span class="combat-tab-icon" aria-hidden="true">${art}</span>` : '';
        const target = ` id="${combat ? 'combat' : 'journal'}-tab-${v}" aria-controls="panel-view-${v}"`;
        const key = PANEL_SHORTCUTS[v];
        const shortcut = key ? ` aria-keyshortcuts="${key}"` : '';
        const badge = key ? `<kbd class="panel-key" aria-hidden="true">${key}</kbd>` : '';
        const label = SUBTAB_LABELS[v] || v;
        return `<button type="button" class="subtab-btn" role="tab" data-view="${v}"${shortcut}${target}>`
          + icon + (combat ? `<span class="subtab-label">${label}</span>` : label) + badge + '</button>';
      }).join('');
      const select = (next) => {
        this._dropTips();
        this._showPanelView(next);
      };
      const buttons = [...row.querySelectorAll('.subtab-btn')];
      buttons.forEach((button, index) => {
        const key = PANEL_SHORTCUTS[button.dataset.view];
        if (key) showShortcutHint(button, this.game, key);
        button.addEventListener('click', () => select(button.dataset.view));
        button.addEventListener('keydown', (event) => {
          const steps = { ArrowLeft: -1, ArrowRight: 1 };
          let next;
          if (event.key in steps) next = (index + steps[event.key] + buttons.length) % buttons.length;
          else if (event.key === 'Home') next = 0;
          else if (event.key === 'End') next = buttons.length - 1;
          else return;
          event.preventDefault();
          event.stopPropagation();
          select(buttons[next].dataset.view);
          buttons[next].focus({ preventScroll: true });
        });
      });
    }
    row.querySelectorAll('.subtab-btn').forEach((b) => {
      const on = b.dataset.view === view;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
    });
  }

  /** Open the side panel on a view, wherever it lives: lights its tab, picks
   *  its sub-tab and unfolds the panel. For code (and keys) that want, say,
   *  the achievements up rather than whatever the Journal tab last showed. */
  showPanelView(view) {
    if (typeof document === 'undefined') return;
    const tab = tabOfView(view);
    if (!tab) return;
    document.querySelectorAll('#panel-tabs .tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.view === tab));
    this._showPanelView(view);
    if (document.getElementById('sidepanel')?.classList.contains('collapsed')) this._collapseApply?.panel?.(false);
  }

  _bindChatTabs() {
    const log = this.el.chatLog;
    const size = document.getElementById('chat-size');
    const setSize = (large) => {
      log.parentElement.classList.toggle('reading', large);
      size.setAttribute('aria-pressed', String(large));
      if (this._chatFollowing !== false) this._chatToLatest();
    };
    if (size && log) {
      setSize(!!this._collapse.chatLarge);
      size.addEventListener('click', () => {
        this._collapse.chatLarge = !this._collapse.chatLarge;
        setSize(this._collapse.chatLarge);
        this._saveCollapse();
      });
      log.addEventListener('scroll', () => {
        if (log.parentElement.classList.contains('collapsed')) return;
        this._chatFollowing = log.scrollHeight - log.clientHeight - log.scrollTop <= 8;
        if (this.el.chatLatest) this.el.chatLatest.hidden = this._chatFollowing;
      }, { passive: true });
      this.el.chatLatest?.addEventListener('click', () => {
        log.focus({ preventScroll: true });
        this._chatToLatest();
      });
      const dock = document.getElementById('centre-hud');
      if (dock && typeof ResizeObserver === 'function') {
        // When the log has to sit above the combat dock, follow its height
        // as the controls wrap or switch between combat and gathering.
        const observer = new ResizeObserver(([entry]) => {
          const height = entry.borderBoxSize?.[0]?.blockSize ?? dock.offsetHeight;
          log.parentElement.style.setProperty('--log-dock-height', `${Math.ceil(height)}px`);
          // The folded side menu's tabs match it to make one bottom bar (hud-panels.css).
          // On the menu, its only reader: changed on #game-root it restyled the whole HUD.
          this.el.sidepanel?.style.setProperty('--dock-height', `${Math.ceil(height)}px`);
        });
        observer.observe(dock, { box: 'border-box' });
        // A combo has one or two choices and may wrap. Keep the log above
        // its actual height without measuring anything on animation frames.
        const combo = document.getElementById('manual-combo');
        if (combo) {
          const follow = new ResizeObserver(([entry]) => {
            const h = entry.borderBoxSize?.[0]?.blockSize ?? combo.offsetHeight;
            log.parentElement.style.setProperty('--log-combo', (h ? Math.ceil(h) + 8 : 0) + 'px');
          });
          follow.observe(combo, { box: 'border-box' });
        }
      }
    }
    document.querySelectorAll('.chat-tab').forEach((t) => {
      t.addEventListener('click', () => {
        document.querySelectorAll('.chat-tab').forEach((x) => {
          x.classList.toggle('active', x === t);
          x.setAttribute('aria-pressed', String(x === t));
        });
        this.chatFilter = t.dataset.filter;
        this._applyChatFilter();
      });
    });
  }

  // ---------------- Region label ----------------
  setRegion(name, wildLevel = 0) {
    // Called every tick: the labels are rewritten only when the place (or its
    // Wilderness level) changes, not rebuilt the same each time.
    if (!wildLevel) name = heritageTownAt(this.game?.world, this.game?.player)?.name || name;
    const key = `${name}|${wildLevel}`;
    if (key === this._regionKey) return;
    this._regionKey = key;
    const wild = wildLevel > 0;
    const caption = wild ? `${name} (Lvl ${wildLevel})` : name;
    for (const label of [this.el.region, this.el.minimapRegion]) {
      if (!label) continue;
      label.textContent = caption;
      label.classList.toggle('wild', wild);
      label.classList.toggle('long', caption.length > MINIMAP_LONG_NAME);
    }
    hudFlag('map-long-name', !!this.el.minimapRegion && caption.length > MINIMAP_LONG_NAME);
  }

  // ---------------- Hover text ----------------
  setHoverText(verb, target = '', extra = '') {
    if (verb === 'Attack') extra = '· E';
    // The portrait names a foe, so the line only carries its rank badge (Dire, Ancient...).
    const rank = verb === 'Attack' ? rankOf(this.game?.interactTarget?.ref?.def) : '';
    const str = verb ? `${verb}|${target}|${extra}|${rank}` : '';
    if (str === this._lastHover) return;
    this._lastHover = str;
    this._hoverArgs = [verb, target, extra, rank];
    // Phones and other touch screens never show this line (the stylesheets hide
    // it): writing it anyway, on every step past something, changed the page's
    // structure, and the stylesheets' :has() rules then made the browser restyle
    // the HUD each time (tens of ms a step on a phone). While it is hidden the
    // text is only kept; a check every couple of seconds (and any resize) puts
    // it back in, so it is right as soon as the line can show.
    if (this._hoverHidden) {
      const wait = this._hoverCheckedAt + HOVER_RECHECK_MS - gameNow();
      if (wait > 0) { this._hoverTimer ||= setGameTimeout(() => this._hoverRecheck(), wait); return; }
    }
    this._hoverRecheck();
  }

  /** Draw the kept hover line now, and look again at whether it shows. */
  _hoverRecheck() {
    clearGameTimer(this._hoverTimer);
    this._hoverTimer = 0;
    const el = this.el.hover;
    const [verb, target, extra, rank] = this._hoverArgs || [''];
    if (!el) return;
    this._hoverCheckedAt = gameNow();
    if (!verb) { el.innerHTML = ''; return; }   // (an empty line can't tell: it is hidden either way)
    el.innerHTML = escapeHtml(verb) + (rank ? ` ${rankBadgeHTML(rank)}` : '') +
      (target ? ` <span class="target">${escapeHtml(target)}</span>` : '') +
      (extra ? ` <span class="extra">${escapeHtml(extra)}</span>` : '');
    // Once this frame is painted (its styles are worked out by then, so the
    // check costs nothing), see whether the stylesheets hide the line.
    if (this._hoverCheck || typeof requestAnimationFrame !== 'function' || typeof getComputedStyle !== 'function') return;
    this._hoverCheck = true;
    requestGameFrame(() => setGameTimeout(() => {
      this._hoverCheck = false;
      if (el.firstChild) { this._hoverHidden = getComputedStyle(el).display === 'none'; this._hoverCheckedAt = gameNow(); }
    }, 0));
  }

  // ---------------- Chat ----------------
  // A big fight sends twenty-odd lines a second. Group consecutive identical
  // messages and draw each task's changes before the browser paints.
  // While the chat is folded its log is out of sight, so nothing is drawn until
  // it opens; then its newest CHAT_LINES are, just as they would have been.
  addChat(text, cls = 'game', activity) {
    this._chatSeq = (this._chatSeq || 0) + 1;   // count every event for the folded badge
    const row = recordActivity(this.chatMessages, text, cls, this._chatSeq, this.game.playMs, activity, CHAT_LINES);
    // A line that joined an earlier open group (activitylog.js): that row's
    // summary is redrawn with the next draw.
    if (row?.el && row !== this.chatMessages.at(-1)) (this._chatDirty ||= new Set()).add(row);
    if (this.el.chatLog?.parentElement?.classList.contains('collapsed')) {
      if (this.el.chatTitle) this._soon('chat-summary', () => this._renderChatTitle(), 600);
    } else if (this._combatHud && COMBAT_LOG_GROUPS.has(row?.kind)) {
      this._soon('combat-chat', () => this._drawChat(), COMBAT_LOG_DRAW_MS);
    } else this._coalesce('chat', () => this._drawChat());
  }

  _renderChatTitle() {
    const title = this.el.chatTitle;
    if (!title) return;
    const unread = this.el.chatLog.parentElement.classList.contains('collapsed')
      ? (this._chatSeq || 0) - (this._chatDrawn || 0) : 0;
    // The title holds a painted icon beside its words: only the words change.
    this.phoneField?.messages(unread);
    setText(title.querySelector?.('.chat-title-text') || title, unread > 0 ? `Log · ${unread > 99 ? '99+' : unread} new` : 'Log');
  }

  /** Draw the lines added since the log was last drawn (the newest CHAT_LINES
   *  at most), unless the chat is folded. `follow`: then keep to the bottom. */
  _drawChat(follow = true) {
    const log = this.el.chatLog;
    const drawn = this._chatDrawn || 0;
    this._renderChatTitle();
    if (!log || drawn >= (this._chatSeq || 0) || log.parentElement?.classList.contains('collapsed')) return;
    this._chatDrawn = this._chatSeq;
    this._drawChatCount(this._chatTail);
    if (this._chatDirty?.size) {
      for (const message of this._chatDirty) if (message.el?.isConnected) this._drawChatCount({ message, row: message.el });
      this._chatDirty.clear();
    }
    const first = this.chatMessages.findIndex(({ seq }) => seq > drawn);
    if (first >= 0) {
      const frag = document.createDocumentFragment();
      for (let i = first; i < this.chatMessages.length; i++) {
        const message = this.chatMessages[i], { text, cls } = message;
        const row = document.createElement(message.kind ? 'details' : 'div');
        row.className = `msg ${cls}`;
        if (message.kind) {
          row.classList.add('chat-activity', `act-${message.kind}`);
          row.append(document.createElement('summary'), document.createElement('div'));
          message.el = row;
          row.addEventListener('toggle', () => this._drawChatCount({ message, row }));
        } else setLinkedText(row, this.game, text);
        row.dataset.cls = cls;
        this._applyVisibility(row);
        this._chatTail = { message, row };
        this._drawChatCount(this._chatTail);
        frag.appendChild(row);
      }
      const added = this.chatMessages.length - first;
      if (added >= CHAT_LINES) log.textContent = '';
      else for (let k = log.childElementCount + added - CHAT_LINES; k > 0; k--) log.removeChild(log.firstChild);
      log.appendChild(frag);
    }
    if (!follow || this._chatFollowing === false) return;
    // Scrolling to the bottom needs the page laid out: do it once a frame, not
    // per message, right after the browser's own layout (where reading the
    // log's height costs nothing; noticelane.js afterLayout), and not while the
    // chat is folded (its log isn't laid out, so there is nothing to scroll).
    if (this._chatScrollQueued) return;
    this._chatScrollQueued = true;
    const scroll = () => {
      this._chatScrollQueued = false;
      if (this._chatFollowing !== false && !log.parentElement?.classList.contains('collapsed')) this._chatToLatest();
    };
    if (!afterLayout(scroll)) this._soon('chatScroll', scroll);
  }

  _drawChatCount(tail) {
    if (!tail) return;
    const { message, row } = tail;
    if (message.kind) {
      const summary = activityCaption(message);
      setText(row.firstElementChild, summary);
      if (row.open && row._drawnCount !== message.count) {
        const lines = row.lastElementChild;
        const rendered = lines.childElementCount;
        if (rendered) this._drawChatEntryCount(lines.lastElementChild, message.entries[rendered - 1].count);
        if (message.entries.length > rendered) {
          const fragment = document.createDocumentFragment();
          for (let i = rendered; i < message.entries.length; i++) {
            const { text, count, cls } = message.entries[i];
            const line = document.createElement('div');
            if (cls) line.dataset.cls = cls;
            setLinkedText(line, this.game, text);
            this._drawChatEntryCount(line, count);
            fragment.appendChild(line);
          }
          lines.appendChild(fragment);
        }
        row._drawnCount = message.count;
      }
      return;
    }
    if (message.count < 2) return;
    if (!tail.badge) {
      tail.badge = document.createElement('span');
      tail.badge.className = 'chat-repeat';
      tail.row.appendChild(tail.badge);
    }
    setText(tail.badge, `×${tail.message.count}`);
  }

  _drawChatEntryCount(line, count) {
    if (count < 2) return;
    if (!line._repeat) line._repeat = line.appendChild(document.createElement('span'));
    setText(line._repeat, ` ×${count}`);
  }

  _chatToLatest() {
    const log = this.el.chatLog;
    this._chatFollowing = true;
    // Scroll first, then hide the "Latest" button if it shows: changing the
    // page before the scroll made the browser lay it out again to scroll it
    // (this runs after layout with the notice lane's reads, noticelane.js).
    log.scrollTop = log.scrollHeight;
    if (this.el.chatLatest && !this.el.chatLatest.hidden) this.el.chatLatest.hidden = true;
  }

  // The once-per-second snapshot for a still-visible second window needs
  // current controls, but never wakes the queued bag, journal or log.
  renderBackgroundControls() {
    drawHud(this, () => {
      this.renderAutoBattle();
      this.updateBossBar();
      this.renderAbilities();
      this.renderPrayer();
      this.renderSpec();
      this.quickSlot?.render();
      this.compactHud?.tick();
    });
  }

  // Only coalesced draws from current state wait for replay. Queued draws
  // from the hidden tab are included. Accounting and chat still see every event.
  holdReplayDraws() { this._replayDraws ??= new Map(); }
  releaseReplayDraws() {
    const draws = this._replayDraws;
    if (!draws) return;
    this._replayDraws = null;
    // A second window switch can interrupt an earlier drain. Keep one shared
    // backlog and one frame callback, including across those interruptions.
    const backlog = this._resumeDraws ??= new Map();
    for (const [draw, urgent] of draws) backlog.set(draw, urgent);
    this._drainHud(backlog);
  }
  _paceHud() {
    return this.mobileBattleLevel > 0 ||
      this.game?.graphicsProfile === 'automatic' && this.game.performanceStats?.hitches?.easing('hud');
  }
  _secondaryDraw(draw) {
    if (!this._paceHud()) {
      this._resumeDraws?.delete(draw);
      draw();
      return;
    }
    const backlog = this._resumeDraws ??= new Map();
    backlog.set(draw, false);
    this._drainHud(backlog);
  }
  _drainHud(backlog) {
    if (!backlog.size || this._resumeScheduled) return;
    this._resumeScheduled = true;
    const run = draw => {
      backlog.delete(draw);
      try { draw(); }
      catch (err) { console.error('Error refreshing the HUD:', err); }
    };
    const drain = () => {
      if (this._replayDraws) {
        for (const [draw, urgent] of backlog) this._replayDraws.set(draw, urgent);
        backlog.clear();
      }
      const start = realNow();
      // Health, target and play controls are ready on the first refresh.
      let drewUrgent = false;
      for (const [draw, urgent] of backlog) if (urgent) { run(draw); drewUrgent = true; }
      const pace = this._paceHud();
      const batch = pace ? 2 : RESUME_HUD_BATCH;
      const budget = pace ? 1 : RESUME_HUD_MS;
      let count = 0;
      for (const draw of backlog.keys()) {
        if (count >= batch || ((drewUrgent || count) && realNow() - start >= budget)) break;
        run(draw);
        count++;
      }
      if (backlog.size) requestGameFrame(drain);
      else this._resumeScheduled = false;
    };
    if (typeof requestAnimationFrame === 'function') requestGameFrame(drain);
    else {
      for (const draw of backlog.keys()) run(draw);
      this._resumeScheduled = false;
    }
  }

  /** Run `fn` once on the next animation frame, however many times it is asked
   *  for before then (keyed by `key`), and no sooner than `minMs` after its last
   *  run. Busy game events use this so the HUD redraws once a frame at most. */
  _soon(key, fn, minMs = 0) {
    const q = (this._soonQ || (this._soonQ = {}))[key] || (this._soonQ[key] = { pending: false, last: 0, fn: null });
    q.fn = fn;
    if (q.pending) return;
    q.pending = true;
    const urgent = RESUME_FIRST.has(key);
    const run = () => {
      if (holdDraw(this, run, urgent)) return;
      q.pending = false; q.last = gameNow();
      drawHud(this, q.fn);
    };
    if (holdDraw(this, run, urgent)) return;
    if (typeof requestAnimationFrame === 'undefined') { run(); return; }
    const wait = this.game?.backgroundProgress ? 0 : q.last + minMs - gameNow();
    // Keep the existing minimum refresh interval and coalescing key even
    // when a secondary panel waits its turn in the shared draw queue.
    if (wait > 0) setGameTimeout(() => this._schedulePanel(key, run), wait);
    else this._schedulePanel(key, run);
  }

  _schedulePanel(key, run) {
    if (SECONDARY_PANELS.has(key) && this._paceHud()) this._secondaryDraw(run);
    else requestGameFrame(run);
  }

  /** Run `fn` once at the end of the current task (a microtask), however many
   *  times it is asked for before then (keyed by `key`). Unlike _soon it lands
   *  in the same frame: the browser paints only after the task, so a redraw a
   *  burst of events each asked for shows at the very same moment, done once. */
  _coalesce(key, fn, urgent = RESUME_FIRST.has(key)) {
    const q = this._coalesceQ || (this._coalesceQ = new Map());
    const queued = q.has(key);
    q.set(key, fn);
    if (queued) return;
    const flush = () => {
      if (holdDraw(this, flush, urgent)) return;
      const f = q.get(key);
      q.delete(key);
      // Like the event bus: one bad redraw is logged, never thrown at the page.
      try { drawHud(this, f); } catch (err) { console.error(`Error in queued redraw "${key}":`, err); }
    };
    if (holdDraw(this, flush, urgent)) return;
    // Microtasks still run between background batches. A game frame waits
    // until the player returns, keeping only the latest draw for each key.
    if (this.game?.backgroundProgress && typeof requestAnimationFrame === 'function') requestGameFrame(flush);
    else if (typeof queueMicrotask === 'function') queueMicrotask(flush);
    else flush();
  }

  _applyChatFilter() {
    [...this.el.chatLog.children].forEach((c) => this._applyVisibility(c));
    this._chatToLatest();
  }

  _applyVisibility(div) {
    const cls = div.dataset.cls;
    let show = true;
    if (this.chatFilter === 'combat') show = cls === 'combat';
    else if (this.chatFilter === 'game') show = cls !== 'combat';
    div.style.display = show ? '' : 'none';
  }

  // ---------------- Inventory ----------------
  _filterPanelList(view, list, selector, filters = []) {
    const panel = list?.closest('.panel-view');
    const tools = panel?.querySelector(`[data-list-controls="${view}"]`);
    if (!tools) return;
    const input = tools.querySelector('input'), select = tools.querySelector('select');
    if (!tools._apply) {
      for (const [key, name] of filters) select.append(new Option(name, key));
      tools._apply = () => {
        const terms = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
        const filter = select?.value;
        const active = terms.length > 0 || !!filter;
        if (view === 'quests') list.classList.toggle('journal-searching', active);
        if (view === 'equipment') {
          panel.classList.toggle('gear-filtered', active);
          this._syncGearFilterLabel?.();
        }
        const groups = new Set();
        let visible = 0;
        for (const row of list.querySelectorAll(selector)) {
          const group = row.dataset.group || row.dataset.slot;
          const words = (row.dataset.search || row.querySelector('.q-top')?.textContent || '').toLowerCase();
          const matches = (!filter || filter === group) && terms.every((word) => words.includes(word));
          if (row.hidden !== !matches) row.hidden = !matches;   // only a change: each redraw runs this over every card
          if (matches) { visible++; groups.add(group); }
        }
        for (const heading of list.querySelectorAll('[data-filter-heading]')) heading.hidden = active && !groups.has(heading.dataset.filterHeading);
        const jumps = panel.querySelector('#skills-jump');
        if (jumps) jumps.hidden = active;
        const empty = panel.querySelector('.panel-list-empty');
        if (view === 'quests') journalResults(this, panel, input, empty, terms, visible);
        else empty.hidden = !active || visible > 0;
      };
      input.addEventListener('input', tools._apply);
      select?.addEventListener('change', tools._apply);
    }
    tools._apply();
  }

  // Share favourite item designs across the Bag and bank on this device.
  // A favourite is a shortcut only. It never consumes, moves or sells items.
  isBagFavourite(id) {
    if (!this._bagFavourites) {
      let saved;
      try { saved = JSON.parse(localStorage.getItem('ss_bag_favourites')); } catch {}
      this._bagFavourites = new Set(Array.isArray(saved) ? saved.filter(s => typeof s === 'string') : []);
    }
    return this._bagFavourites.has(id);
  }

  setBagFavourites(ids, on) {
    for (const id of ids) {
      if (this.isBagFavourite(id) === on) continue;
      if (on) this._bagFavourites.add(id);
      else this._bagFavourites.delete(id);
    }
    try { localStorage.setItem('ss_bag_favourites', JSON.stringify([...this._bagFavourites])); } catch {}
    this.renderInventory();
  }

  _buildInvBar() {
    if (this._invTools) return;
    const search = document.getElementById('inv-search'), filter = document.getElementById('inv-filter');
    if (!search || !filter) return;
    const empty = document.getElementById('inventory-empty');
    const clear = document.createElement('button');
    clear.type = 'button';
    clear.textContent = 'Clear all filters';
    this._invTools = { search, filter, empty, clear };
    const changed = () => { this._dropTips(); this.renderInventory(); };
    filter.add(new Option('Favourites', 'favourites'), 1);
    const actions = document.createElement('div');
    actions.className = 'bag-shortcuts';
    actions.innerHTML = '<span class="bag-usage"></span><button type="button" data-stars aria-pressed="false">★ Favourites</button><button type="button" data-select>Select items</button>'
      + '<button type="button" data-fave="yes" hidden>★ Add</button><button type="button" data-fave="no" hidden>Remove ★</button>'
      + '<button type="button" data-cancel hidden>Cancel</button>';
    this._invTools.usage = actions.querySelector('.bag-usage');
    empty.before(actions);
    actions.addEventListener('click', (e) => {
      const button = e.target.closest('button');
      if (!button) return;
      const { fave, select, stars } = button.dataset;
      if (stars != null) filter.value = filter.value === 'favourites' ? 'all' : 'favourites';
      else if (select != null) this._bagSelection = new Set();
      else {
        const ids = this._bagSelection;
        this._bagSelection = null;
        if (fave && ids?.size) return this.setBagFavourites(ids, fave === 'yes');
      }
      changed();
    });
    this._invTools.sync = () => {
      const selected = this._bagSelection;
      if (this._invTools.usage) this._invTools.usage.hidden = !!selected;
      const stars = actions.querySelector('[data-stars]');
      stars.hidden = !!selected;
      setAttr(stars, 'aria-pressed', filter.value === 'favourites');
      actions.querySelector('[data-select]').hidden = !!selected;
      actions.querySelector('[data-cancel]').hidden = !selected;
      for (const b of actions.querySelectorAll('[data-fave]')) {
        b.hidden = !selected;
        b.disabled = !selected?.size;
        if (selected) setText(b, (b.dataset.fave === 'yes' ? '★ Add' : 'Remove ★') + ` (${selected.size})`);
      }
      this.el.inventory.classList.toggle('selecting', !!selected);
    };
    clear.addEventListener('click', (event) => {
      search.value = '';
      filter.value = 'all';
      changed();
      if (!event.detail) search.focus();   // keyboard activation only, so a tap keeps the phone keyboard away
    });
    search.addEventListener('input', changed);
    filter.addEventListener('change', changed);
    document.getElementById('inv-sort')?.addEventListener('click', () => { this.game.inventory.sort(); this.game.msg('You tidy your pack.', 'system'); });
  }

  /** Coalesce bursts of inventory changes (auto-loot can add several items in
   *  one tick) into a single repaint on the next frame. */
  scheduleInventory(amountSlot) {
    this._equipBestStale = true;
    if (Number.isInteger(amountSlot)) (this._bagAmounts ||= new Set()).add(amountSlot);
    else this._bagStructureChanged = true;
    if (this._invQueued) return;
    this._invQueued = true;
    const run = () => {
      this._invQueued = false;
      const full = this._bagStructureChanged;
      this._bagStructureChanged = false;
      const amounts = this._bagAmounts;
      this._bagAmounts = null;
      if (full || !amounts || !this._patchBagAmounts(amounts)) this.renderInventory();
      this._scheduleEquipBestBar();
      this._refreshModalIfOpen(['bank', 'shop', 'crafting-tracker']);
    };
    this._soon('inventory', run);
  }

  // A gathered resource commonly changes only one stack. Keep the existing
  // observer, filter and gear judgement intact, even on a very large bag.
  _patchBagAmounts(indices) {
    const slots = this.game.inventory.slots, cells = this._invCells;
    if (this._invStale || cells?.length !== slots.length || this._bagPressPending?.() ||
        this._panelHidden(this.el.inventory)) return false;
    for (const i of indices) {
      const s = slots[i], cell = cells[i];
      if (!s) return false;
      if (!cell && this._invWindow) continue;   // an unmounted button reads the live stack when shown
      if (!cell || cell._itemId !== s.id || cell._quality !== s.q) return false;
      if (!cell._shown || cell._amount === s.qty) continue;
      this._inventoryAmount(cell, s);
      if (cell._sig !== null) this._paintInventoryCell(cell, s);
    }
    return true;
  }

  // Search and selection use real slot indices, independent of which
  // buttons currently fit in the panel or floating Bag window.
  renderInventory() {
    const grid = this.el.inventory;
    // While the bag can't be seen (the panel folded, as it mostly is on a phone,
    // or another tab open) just note it is out of date: every pickup redrew
    // hundreds of hidden cells, and a whole seam or a busy fight brings many.
    // It catches up when shown (_showPanelView, and unfolding the panel).
    if (this._panelHidden(grid)) {
      this._invStale = true;
      return;
    }
    this._invStale = false;
    this._buildInvBar();
    this._invTools?.sync();
    const slots = this.game.inventory.slots;
    const filter = this._invTools?.filter.value || 'all';
    const query = this._invTools?.search.value.trim().toLowerCase() || '';
    const words = query ? query.split(/\s+/) : [];
    const filtering = filter !== 'all' || !!query;
    const matches = this._invMatches ||= [];
    matches.length = slots.length;
    const order = [];
    let i = 0, count = 0;
    for (const s of slots) {
      let show = !filtering;
      if (filtering && s) {
        const tackle = (query || filter === 'tackle') && tackleForItem(s.id);
        const category = filter === 'tackle' && tackle ? 'tackle' : itemCategory(s.id);
        show = filter === 'favourites' ? this.isBagFavourite(s.id) :
          filter === 'all' || (category === 'coins' ? 'other' : category) === filter;
        if (show && query) {
          const label = (qualityName(s.id, s.q) + (tackle ? ` fishing tackle ${TACKLE[tackle].name}` : '')).toLowerCase();
          show = words.every(word => label.includes(word));
        }
      }
      matches[i] = show;
      if (show) { order.push(i); if (s) count++; }
      i++;
    }
    const usage = this._invTools?.usage;
    if (usage) setText(usage, filtering ? count + (count === 1 ? ' match' : ' matches') : count + ' / ' + slots.length + ' slots');
    const empty = this._invTools?.empty;
    if (empty) {
      empty.hidden = count > 0;
      const noMatch = filter + ':' + !!query;
      if (!count && this._invTools.noMatch !== noMatch) {
        this._invTools.noMatch = noMatch;
        empty.textContent = filter === 'favourites' && !query ? 'No favourites here yet. Hold an item or use Select items to add favourites.' : filtering ? 'No items match. Try another name or category.' : 'Your bag is empty.';
        if (filtering) empty.appendChild(this._invTools.clear);
      }
    }
    const root = grid.closest?.('.dw-scroll, #panel-body');
    if (this._invWindow && (this._invWindow.root !== root || slots.length < 80)) {
      this._invWindow.close();
      this._invWindow = null;
    }
    if (slots.length >= 80 && !this._invWindow) {
      this._invWindow = watchBagWindow(root, grid, () => !this._panelHidden(grid) && !this._invStale,
        (indices, positions, columns, refresh) => this._mountInventory(indices, positions, columns, refresh));
    }
    this._invMarkOf = null;   // recompute gear comparisons only for mounted items
    if (this._invWindow) this._invWindow.update(order, slots);
    else this._mountInventory();
  }

  _makeInventoryCell(i) {
    const cell = document.createElement('button');
    cell._slotIndex = i;
    cell.type = 'button';
    cell.className = 'inv-slot';
    cell.setAttribute('aria-keyshortcuts', 'Shift+F10');
    cell.addEventListener('click', (e) => {
      if (!this.handleDeskSlot?.(e, i)) this._invDefault(i);
    });
    cell.addEventListener('contextmenu', (e) => { e.preventDefault(); this._invContext(i, e); });
    cell.addEventListener('keydown', (e) => {
      if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
        e.preventDefault(); e.stopPropagation(); this._invContext(i, e);
      } else if (e.key === ' ') e.stopPropagation();
    });
    this._tip(cell, () => {
      const sl = this.game.inventory.slotAt(i);
      if (!sl) return '';
      const item = getItem(sl.id);
      const type = bagItemType(item);
      const tackle = tackleForItem(sl.id);
      const wear = tackle && lureCondition(this.game, tackle);
      const tackleInfo = tackle ? ` · ${wear ? 'Reusable' : 'Consumable'}` : '';
      const condition = wear?.stock ? `<div><b>${wear.pct}% durability</b> · ${wear.left}/${wear.max} · ${formatNumber(wear.spares)} spare${wear.spares === 1 ? '' : 's'}</div>`
        + (wear.damage ? `<div>${escapeHtml(wear.damage)} · −${wear.penalty}% cast speed</div>` : '') : '';
      return itemTipTitle(sl.id, sl.q, gearMarkTag(gearMarker(this.game)(sl.id, sl.q)))
        + `<span class="bag-item-type" data-bag-type="${type.id}">${type.label}${tackleInfo}</span>`
        + (tackle ? `<div><b>${tackle === this.game.fishingTackle ? 'Selected for fishing' : 'Use for fishing'}</b></div>` : '')
        + condition
        + itemTipDescription(item) + (item.equip ? this._gearTip(sl.id, 'main', sl.q || null) : '');
    }, () => this._invOptions(i));
    deferSlotArt(cell, (show) => this._paintInventoryCell(cell, show ? this.game.inventory.slotAt(i) : null));
    cell._sig = null;
    return cell;
  }

  _mountInventory(order = null, positions = null, columns = 0, refresh = true) {
    const grid = this.el.inventory, slots = this.game.inventory.slots;
    const cells = this._invCells ||= [];
    cells.length = slots.length;
    const mounted = [], filled = [];
    const selectedTackle = TACKLE[this.game.fishingTackle]?.itemId;
    const length = positions?.length ?? order?.length ?? slots.length;
    for (let k = 0; k < length; k++) {
      const pos = positions ? positions[k] : k;
      const i = order ? order[pos] : pos;
      const cell = cells[i] ||= this._makeInventoryCell(i);
      mounted.push(cell);
      const size = columns ? order.length : 0;
      const samePosition = cell._bagAt === pos && cell._bagSize === size;
      cell._bagAt = pos;
      cell._bagSize = size;
      const area = columns ? `${Math.floor(pos / columns) + 1} / ${pos % columns + 1}` : '';
      if ((cell._bagArea || '') !== area) cell.style.gridArea = cell._bagArea = area;
      // A scroll alone cannot change the item. Never rebind an existing
      // button during a press while an inventory redraw is waiting.
      if (!refresh && samePosition) {
        if (cell._itemId) filled.push(cell);
        continue;
      }
      const s = slots[i];
      const favourite = !!s && this.isBagFavourite(s.id);
      const picked = s && this._bagSelection?.has(s.id);
      const selected = s && s.id === selectedTackle;
      const show = this._invMatches[i];
      if (cell.hidden === show) cell.hidden = !show;
      const unchanged = cell._itemId === s?.id && cell._quality === s?.q &&
        cell._favourite === favourite && cell._picked === picked && cell._selected === selected;
      const wasShown = cell._shown;
      cell._shown = show;
      if (!show) continue;
      if (s) filled.push(cell);
      if (wasShown && unchanged && samePosition) {
        if (s && cell._amount !== s.qty) this._inventoryAmount(cell, s);
        continue;
      }
      cell._itemId = s?.id;
      cell._quality = s?.q;
      cell._favourite = favourite;
      cell._picked = picked;
      cell._selected = selected;
      cell.className = 'inv-slot' + (s ? ' filled' : '') + (favourite ? ' bag-favourite' : '') + (picked ? ' bag-picked' : '');
      cell.disabled = !s;
      cell.removeAttribute('aria-pressed');
      if (!s) {
        cell._amount = undefined;
        this._paintInventoryCell(cell, null);
        cell.removeAttribute('aria-label');
        cell.removeAttribute('aria-description');
        delete cell.dataset.bagType;
        continue;
      }
      const type = bagItemType(getItem(s.id));
      cell.dataset.bagType = type.id;
      if (this._bagSelection || type.id === 'tackle') cell.setAttribute('aria-pressed', String(this._bagSelection ? picked : selected));
      const action = this._bagSelection ? 'Select this item type' : type.id === 'tackle' ? (selected ? 'Selected for fishing' : 'Use for fishing') : type.label;
      const position = columns ? `. Slot ${pos + 1} of ${size}.` : '';
      cell.setAttribute('aria-description', (favourite ? 'Favourite. ' : '') + action + position);
      this._inventoryAmount(cell, s);
    }
    // Keep the very same button under an active finger or keyboard focus.
    // Release off-screen cells and their listeners rather than accumulating
    // detached buttons as the player explores a long pack.
    placeSlots(grid, mounted);
    for (const old of this._invMounted || []) {
      if (old.parentNode !== grid && cells[old._slotIndex] === old) delete cells[old._slotIndex];
    }
    this._invMounted = mounted;
    const root = grid.closest?.('.dw-scroll, #panel-body');
    if (columns) {
      if (this._invRows) showViewportRows(root, grid, []);
      this._invRows = null;
      this._invViewport = root;
      for (const cell of filled) if (refresh || cell._sig === null) {
        this._paintInventoryCell(cell, slots[cell._slotIndex]);
      }
    } else if (root !== this._invViewport || filled.length !== this._invRows?.length ||
        filled.some((cell, i) => cell !== this._invRows[i])) {
      this._invViewport = root;
      this._invRows = filled;
      showViewportRows(root, grid, filled);
    } else {
      // The observer still owns exactly these buttons. Only mounted icons
      // need checking, including gear whose rank or comparison could change.
      for (const cell of filled) if (cell._sig !== null) {
        this._paintInventoryCell(cell, slots[cell._slotIndex]);
      }
    }
  }

  _inventoryAmount(cell, s) {
    cell._amount = s.qty;
    const name = qualityName(s.id, s.q);
    cell.setAttribute('aria-label', s.qty === 1 ? name : `${name}, ${s.qty.toLocaleString('en-SG')}`);
  }

  _paintInventoryCell(cell, s) {
    if (!s) {
      if (cell._sig !== null) cell.replaceChildren();
      cell._sig = null;
      return;
    }
    const item = getItem(s.id), eq = this.game.equipment;
    const up = item.equip ? eq.masteryRank(s.id) : 0, rl = item.equip ? eq.refineLevel(s.id) : 0;
    const mark = item.equip ? (this._invMarkOf ||= gearMarker(this.game))(s.id, s.q) : null;
    const stack = item.stackable || s.qty > 1;
    const sig = `${s.id}|${stack}|${up}|${rl}|${mark || ''}|${s.q || ''}|${item.equip ? glyphSig(this.game, s.id) : ''}`;
    const changed = cell._paintedQty !== s.qty;
    cell._paintedQty = s.qty;
    if (cell._sig === sig) {
      if (stack && changed) {
        const qty = cell.querySelector('.qty'), label = stackLabel(s.qty);
        qty.className = `qty ${label.cls}`;
        setText(qty, label.text);
      }
      return;
    }
    cell._sig = sig;
    let html = '';
    if (stack) {
      const lbl = stackLabel(s.qty);
      html += `<span class="qty ${lbl.cls}">${lbl.text}</span>`;
    }
    if (up || rl) html += this._gearBadge(s.id);
    if (item.equip) html += glyphMark(this.game, s.id);
    if (s.q) html += this._qualityPip(s.q);
    html += gearMarkHTML(mark);
    // Same picture, new marks (a ▲ after a swap, a rank, a refine): keep the
    // icon itself and redo only what sits on it, so its <img> is not made
    // and decoded again for every gear piece each time you change gear.
    const icon = itemIconSVG(s.id, 32), pic = cell.firstChild;
    if (pic && cell._icon === icon && pic.className === 'icon') {
      while (pic.nextSibling) pic.nextSibling.remove();
      if (html) pic.insertAdjacentHTML('afterend', html);
      return;
    }
    cell._icon = icon;
    cell.innerHTML = `<span class="icon">${icon}</span>` + html;
  }

  _invDefault(i) {
    const s = this.game.inventory.slotAt(i);
    if (!s) return;
    if (this._bagSelection) {
      if (!this._bagSelection.delete(s.id)) this._bagSelection.add(s.id);
      this.renderInventory();
      return;
    }
    const tackle = tackleForItem(s.id);
    if (tackle) return this.game.setFishingTackle(tackle);
    const item = getItem(s.id);
    if (item.heal) this.game.eatItem(i);
    else if (item.potion) this.game.drinkPotion(i);
    else if (item.charm) this.game.enchanting.useCharm(i);   // an Enchanting charm (enchanting.js)
    else if (item.equip) this.game.equipItem(i);
    else if (isRound(s.id) || isArrow(s.id)) this.game.loadRounds(i);   // into the ammo slot
    else if (item.tags?.includes('log')) this.askFireLogs(s.id);   // how many on this fire
    else if (isBone(s.id)) this.game.buryBones(i);
    else if (s.id === 'mark_of_grace') this.game.useMarkOfGrace(i);
    else if (s.id.startsWith('clue_scroll_')) this.game.readClue(i);
    else if (s.id.startsWith('reward_casket_')) this.game.openCasket(i);
    else if (item.christmasGift) unwrapChristmasGift(this.game, i, s.id);
    else if (item.parade) tradeParadeLight(this.game, item.id, i);
    else if (s.id === 'birds_nest') this.game.openNest(i);
    else openItemSourcePanel(this, s.id);
  }

  _invContext(i, e) {
    const slot = this.game.inventory.slotAt(i);
    if (!slot) return;
    const opts = this._invOptions(i);
    if (!opts.length) return;
    const keyboard = e.type === 'keydown';
    const opener = keyboard ? e.currentTarget : null;
    const bounds = opener?.getBoundingClientRect();
    const title = qualityName(slot.id, slot.q);
    // The item is already named in the header. Keep the actions easy to scan.
    const baseName = getItem(slot.id).name;
    for (const option of opts) if (option.target === baseName) delete option.target;
    this.showContextMenu(bounds?.left ?? e.clientX, bounds?.bottom ?? e.clientY, opts, title, opener);
  }

  /** Everything you can do with an inventory item (right-click menu / hold card). */
  _invOptions(i) {
    const s = this.game.inventory.slotAt(i);
    if (!s) return [];
    if (this._bagSelection) return [{ label: this._bagSelection.has(s.id) ? 'Deselect' : 'Select', fn: () => this._invDefault(i) }];
    const item = getItem(s.id);
    const opts = [];
    if (item.tags?.includes('field_find')) opts.push({ label: 'Preview Fieldwork…', target: item.name,
      fn: () => this.openFieldwork(null, null, null, s.id) });
    const tackle = tackleForItem(s.id);
    if (tackle) {
      opts.push({ label: 'Use for fishing', target: item.name, fn: () => this.game.setFishingTackle(tackle) });
      opts.push({ label: 'Preview catches', target: item.name, fn: () => this.openFishingTackle(null, { tackleId: tackle }) });
    }
    if (item.heal) opts.push({ label: item.drink ? 'Drink' : 'Eat', target: item.name, fn: () => this.game.eatItem(i) });
    if (item.potion) opts.push({ label: 'Drink', target: item.name, fn: () => this.game.drinkPotion(i) });
    if (item.charm) opts.push({ label: 'Snap', target: item.name, fn: () => this.game.enchanting.useCharm(i) });
    if (item.equip) {
      const main = this.game.equipment.get('weapon'), dual = canDualPair(s.id, main, this.game.jobClass);
      if (dual) {
        // Holding a dagger already: choose which hand the new one goes in. A Monk's
        // knuckles (its gloves in the off-hand) offer the main hand first.
        const off = { label: 'Wield in off-hand', target: item.name, fn: () => this.game.equipOffhand(i) };
        const inMain = { label: 'Wield in main hand', target: item.name, fn: () => this.game.equipItem(i, { offhand: false }) };
        const shield = this.game.equipment.get('shield');
        const mixed = canDualPair(main, shield, this.game.jobClass) && weaponTypeOf(main) !== weaponTypeOf(shield);
        opts.push(...(mixed && !this.game.goesOffhand(s.id) ? [inMain, off] : [off, inMain]));
      } else opts.push({ label: item.equip.slot === 'weapon' ? 'Wield' : 'Wear', target: item.name, fn: () => this.game.equipItem(i) });
      // Straight to its Refine or Enchant window (the runs are there), without the Gear Mastery list on the way.
      if (!item.tool) opts.push({ label: 'Compare', target: item.name, fn: () => openGearComparison(this, s.id, { quality: s.q }) });
      if (signatureDesign(s.id)) opts.push({ label: 'Upgrade signature…', target: item.name, fn: () => this.openSignatureUpgrade(s.id) });
      if (canImproveQuality(s.id, s.q)) opts.push({ label: 'Improve quality…', target: item.name,
        fn: () => this.openFeature(import('./gearqualityui.js'), 'openGearQuality', s.id, s.q ?? null) });
      opts.push({ label: item.fieldBase ? 'Refit or restore…' : 'Rework gear…', target: item.name,
        fn: () => this.openFieldwork(s.id, s.q ?? null) });
      if (item.equip.bonuses && !item.tool) {
        opts.push({ label: 'Refine…', target: item.name, fn: () => this.openRefine(s.id, 'main', s.q ?? null) });
        opts.push({ label: 'Enchant…', target: item.name, fn: () => this.openEnchant(s.id, null, 'main', s.q ?? null) });
      }
    }
    if (isRound(s.id) || isArrow(s.id)) opts.push({ label: isArrow(s.id) ? 'Equip' : 'Load', target: item.name, fn: () => this.game.loadRounds(i) });
    if (item.tags?.includes('log')) opts.push({ label: 'Light', target: item.name, fn: () => this.askFireLogs(item.id) });
    if (isBone(s.id)) {
      opts.push({ label: s.qty > 1 ? `Bury ${Math.min(100, s.qty)}` : 'Bury', target: item.name, fn: () => this.game.buryBones(i) });
      if (s.qty > 100) opts.push({ label: `Bury all ${s.qty}`, target: item.name, fn: () => this.game.buryBones(i, Infinity) });
      if (s.qty > 1) opts.push({ label: 'Bury one', target: item.name, fn: () => this.game.buryBones(i, 1) });
      if (this.game.nearShrine()) opts.push({ label: 'Offer for Prayer XP', target: item.name, fn: () => this.game.buryBones(i, Infinity, true) }, { label: 'Offer all bones for XP', target: 'every kind', fn: () => this.game.buryAllBones(true) });
      opts.push({ label: 'Bury all bones', target: 'every kind', fn: () => this.game.buryAllBones() });
    }
    if (s.id === 'mark_of_grace') opts.push({ label: 'Trade for XP', target: item.name, fn: () => this.game.useMarkOfGrace(i) });
    if (s.id.startsWith('clue_scroll_')) opts.push({ label: 'Read', target: item.name, fn: () => this.game.readClue(i) });
    opts.push(...cullingInvOptions(this, s, i));   // a forager's lamp or a Codex quill
    if (s.id.startsWith('reward_casket_')) opts.push({ label: 'Open', target: item.name, fn: () => this.game.openCasket(i) });
    if (item.christmasGift) opts.push({ label: 'Unwrap', target: item.name, fn: () => unwrapChristmasGift(this.game, i, item.id) });
    if (item.parade) opts.push({ label: 'Trade ' + item.parade.cost + ' for ' + item.parade.rewards, target: item.name, fn: () => tradeParadeLight(this.game, item.id, i) });
    if (s.id === 'birds_nest') opts.push({ label: 'Open', target: item.name, fn: () => this.game.openNest(i) });
    // Alchemy, once you can cast it and carry (or wield the staff for) nature runes.
    if (s.id !== 'coins' && item.value && !item.tags?.includes('rune') && this.game.skills.magic >= 21
      && (this.game.inventory.count('nature_rune') > 0 || this.game.freeRune() === 'nature_rune')) {
      opts.push({ label: 'Alchemise', target: `${item.name} (${this.game.alchemyValue(s.id)} coins)`, fn: () => this.game.alchemise(i) });
    }
    // Spare gear: sacrifice it to another piece's mastery, or break it down (salvage.js).
    if (isSalvageable(s.id)) {
      opts.push({ label: 'Sacrifice…', target: item.name, fn: () => openSacrificeFrom(this, s.id) });
      opts.push({ label: 'Dismantle', target: item.name, fn: () => openDismantle(this, s.id) });
    }
    // Bones can also be offered as goods. Keep this distinct from Prayer XP.
    if ((isSalvageable(s.id) || goodsKind(s.id) || materialKind(s.id)) && nearOfferingShrine(this.game)) {
      // One tap offers (shrinehot.js): one, or every one you carry.
      const offer = (n) => {
        if (this.modal?.kind === 'shrine' && this.modal._hotItem) return this.modal._hotItem(s.id, n);
        const a = { pending: null, result: null }, b = { pending: null, result: null };
        if (!hotOffer(this, a, b, s.id, n) && (a.result || b.result)) this.game.msg(String(a.result || b.result).replace(/<[^>]+>/g, ''));
      };
      opts.push({ label: isBone(s.id) ? 'Offer for points' : 'Offer at monument', target: item.name, fn: () => offer(1) });
      if (this.game.inventory.count(s.id) > 1) opts.push({ label: isBone(s.id) ? 'Offer all for points' : 'Offer all at monument', target: item.name, fn: () => offer(Infinity) });
      opts.push({ label: 'Open monument', target: item.name, fn: () => this.openOfferingShrine() });
    }
    const favourite = this.isBagFavourite(s.id);
    opts.push({ label: favourite ? 'Remove from favourites' : '★ Add to favourites', fn: () => this.setBagFavourites([s.id], !favourite) });
    opts.push({ label: 'Discard', target: item.name, fn: () => this.game.discardItem(i, (n) => typeof confirm === 'function'
      && confirm(`Permanently discard ${n.toLocaleString('en-GB')} × ${qualityName(s.id, s.q)}?`)) });
    const inspect=this.game.camera?.view3d?.itemType?.(s.id);
    opts.push({ label: 'Where to get', target: item.name, fn: () => openItemSourcePanel(this, s.id) });
    if (inspect) opts.push({ label: 'Inspect in 3D', target: item.name, fn: () => openItemSourcePanel(this, s.id, { inspect: true }) });
    opts.push({ label: 'Examine', target: item.name, fn: () => this.game.msg(item.examine, 'system') });
    return opts;
  }

  openFieldwork(id = null, quality = null, slot = null, material) {
    return this.openFeature(import('./fieldworkui.js'), 'openFieldwork', id, quality, slot, material);
  }

  // ---------------- Equipment ----------------
  /** The ammo slot: the rounds a gun fires or a bow's arrows (rounds.js), with how many are left. */
  _ammoCell(cell) {
    const a = this.game.equipment.ammo, weapon = this.game.equipment.get('weapon');
    const kind = ammoKind(weapon);
    cell.dataset.slot = 'ammo';
    cell.setAttribute('aria-label', a ? `Swap or unload ${getItem(a.id).name}` : 'Load ammo from your bag');
    if (!a) {
      cell.className = 'equip-slot empty';
      cell.textContent = 'Ammo';
      const hint = !kind ? 'Choose arrows, pistol rounds or rifle rounds from your bag.'
        : kind === 'arrow' ? 'Your bow loads the best arrows in your bag.'
        : `Load ${kind} rounds here. You automatically reload the strongest matching stack in your bag. With none left, you fire plain shots.`;
      this._tip(cell, () => `<b>Ammo slot</b><br>${hint}`,
        () => [{ label: 'Load ammo', fn: () => openGearSlot(this, 'ammo') }]);
      return;
    }
    const it = getItem(a.id), lbl = stackLabel(a.qty), round = isRound(a.id);
    cell.className = 'equip-slot filled';
    cell.innerHTML = `${itemIconSVG(a.id, 32)}<span class="qty ${lbl.cls}">${lbl.text}</span>`;
    // (Read when shown: a shot only changes the count, in place.)
    const power = round ? `+${it.roundStr} shot power` : `+${Math.round((it.arrowDmg || 0) * 100)}% Ranged damage`;
    const fits = ofKind(a.id, kind);
    this._tip(cell, () => `<b>${escapeHtml(it.name)}</b> &times;${formatNumber(a.qty)}<br>${power}<br><span style="opacity:.8">${escapeHtml(it.examine)}</span>`
      + `${fits ? '' : '<br>Incompatible with your current weapon.'}<br><span style="opacity:.8">Tap to swap or unload</span>`,
      () => [{ label: 'Swap', fn: () => openGearSlot(this, 'ammo') }, { label: 'Unload', target: it.name, fn: () => this.game.unloadRounds() }]);
  }
  /** The ammo slot's count after a shot or a recovered pile (Equipment.changeAmmo). */
  _ammoCount() {
    const a = this.game.equipment.ammo, q = this.el.equipLayout?.querySelector('[data-slot="ammo"] .qty');
    if (!a || !q) return;
    const lbl = stackLabel(a.qty);
    q.className = `qty ${lbl.cls}`;
    q.textContent = lbl.text;
  }

  renderEquipment() {
    const layout = this.el.equipLayout;
    // Out of sight (the panel folded, or the Bag showing) it only notes it is
    // out of date: every kill's gear mastery rebuilt it unseen. It catches up
    // when it shows (_catchUpPanels).
    if (this._panelHidden(layout)) { this._equipStale = true; return; }
    const shown = this._equipShown || (this._equipShown = new Map());
    const animate = this._equipDrawn && !this._equipStale;
    const lastFocus = document.activeElement;
    const focusSlot = layout.contains(lastFocus) ? lastFocus.dataset.slot : null;
    let receiptCount = 0;
    this._equipDrawn = true;
    this._equipStale = false;
    this._equipBestBar(layout, !animate);
    this.phoneDock?.gear();
    const equipment = this.game.equipment;
    const worn = EQUIP_SLOTS.filter((s) => equipment.get(s));
    const indicators = new Map(worn.map((slot) => [slot, wornIndicators(this.game, slot)]));
    const legend = layout.querySelector('.eq-key');
    if (!worn.some((slot) => indicators.get(slot)?.upgraded)) legend?.remove();
    else if (!legend) layout.insertAdjacentHTML('afterbegin', wornKeyHTML);
    // Keep unchanged tiles (and their touch handlers and focus) in place.
    // Mastery advances frequently, but a visible rank rarely changes.
    const cells = this._wornCells ||= new Map();
    for (const slot of EQUIP_LAYOUT) {
      const id = this.game.equipment.get(slot);
      const info = indicators.get(slot);
      const q = info ? info.q : equipment.qualityIn(slot);
      const old = cells.get(slot);
      const signature = slot === 'ammo' ? null : [id, q, this.game.jobClass, info?.copy, info?.description, id && glyphSig(this.game, id)].join('|');
      if (signature && old?._wornSignature === signature) continue;
      const cell = document.createElement('button');
      cell._wornSignature = signature;
      cells.set(slot, cell);
      cell.type = 'button';
      cell.dataset.slot = slot;
      cell.setAttribute('aria-haspopup', 'dialog');
      const choose = () => openGearSlot(this, slot);
      cell.addEventListener('click', choose);
      cell.addEventListener('keydown', (e) => { if (e.key === ' ') e.stopPropagation(); });
      if (slot === 'ammo') {
        this._ammoCell(cell);
        if (old) old.replaceWith(cell); else layout.appendChild(cell);
        if (focusSlot === slot) cell.focus({ preventScroll: true });
        continue;
      }
      const previous = shown.get(slot);
      const key = id ? `${id}|${q || ''}` : '';
      shown.set(slot, key);
      if (id) {
        const item = getItem(id);
        cell.className = 'equip-slot filled' + (info ? ' eq-levelled' : '');
        const label = gearSlotLabel(slot, this.game.jobClass);
        const description = info ? `${item.name}. ${info.description}` : `${qualityName(id, q)}.`;
        const fitting = fieldworkLabel(id);
        cell.setAttribute('aria-label', `${label}, ${description}${fitting ? ' Fieldwork · ' + fitting + '.' : ''} Swap or unequip`);
        const copy = info?.copy || equipment.copyIn(slot);
        if (info && QUALITY[q]) cell.style.setProperty('--eq-ring', QUALITY[q].color);
        // Keep the art first for the equip animation and the A-Worthy glint.
        cell.innerHTML = itemIconSVG(id, 32) + (info ? info.tile : this._qualityPip(q)) + glyphMark(this.game, id);
        // Keep the direct actions on hold and right-click, including this copy's upgrades.
        const gear = !!item.equip?.bonuses && !item.tool;
        const acts = () => [{ label: 'Swap', target: item.name, fn: choose },
          { label: 'Fieldwork…', target: item.name, fn: () => this.openFieldwork(id, q, slot) },
          { label: 'Unequip', target: item.name, fn: () => this.game.unequip(slot) },
          ...(signatureDesign(id) ? [{ label: 'Upgrade signature…', target: item.name, fn: () => this.openSignatureUpgrade(id) }] : []),
          ...(gear ? [{ label: 'Refine…', target: item.name, fn: () => this.openRefine(id, copy, q) }, { label: 'Enchant…', target: item.name, fn: () => this.openEnchant(id, null, copy, q) }] : [])];
        cell.addEventListener('contextmenu', (e) => { e.preventDefault(); this.showContextMenu(e.clientX, e.clientY, acts()); });
        this._tip(cell, () => itemTipTitle(id, q) + this._gearTip(id, copy, q) + `<br><span style="opacity:.8">Tap to swap or unequip${gear ? ' · hold or right-click to refine or enchant' : ''}</span>`, acts);
      } else {
        cell.className = 'equip-slot empty';
        cell.textContent = gearSlotLabel(slot, this.game.jobClass);
        cell.setAttribute('aria-label', `${cell.textContent}, empty. Choose gear from your bag`);
      }
      if (old) old.replaceWith(cell); else layout.appendChild(cell);
      if (animate && key && previous !== key && receiptCount < 4) {
        equipIn(cell.firstElementChild, this.game);
        receiptCount++;
      }
      if (focusSlot === slot) cell.focus({ preventScroll: true });
    }
    const b = this.game.equipment.bonuses();
    const speed = attackSeconds(this.game);
    const sets = this.game.equipment.activeSets();
    const wid = this.game.equipment.get('weapon');
    const openDetails = new Set([...this.el.equipBonuses.querySelectorAll('details.eq-row[open]')].map((row) => row.dataset.slot));
    const showBonuses = !!this.el.equipBonuses.querySelector('.eq-totals')?.open;
    let specLine = '';
    try { const sp = wid && getItem(wid).spec; if (sp) specLine = `<div class="row"><span>Special</span><span>${sp.name} (${sp.cost}%)</span></div>`; } catch {}
    const totals =
      `<details class="eq-totals"${showBonuses ? ' open' : ''}><summary>Equipment bonuses</summary><div class="row"><span>Melee attack</span><span>+${b.attack}</span></div>` +
      `<div class="row"><span>Melee power</span><span>+${b.strength}</span></div>` +
      `<div class="row"><span>Defence bonus</span><span>+${b.defence}</span></div>` +
      // Dual wielding: both weapons' stats count above, and each hand hits with its own weapon.
      (() => { const dm = this.game.dualMaxHits?.(); return dm ? `<div class="row dual-hits"><span>Max hit (each weapon its own)</span><span>Main hand ${dm.main} · Off-hand ${dm.off}</span></div>` : ''; })() +
      (b.ranged ? `<div class="row"><span>Ranged bonus</span><span>+${b.ranged}</span></div>` : '') +
      (b.magic ? `<div class="row"><span>Magic attack</span><span>+${b.magic}</span></div>` : '') +
      (b.crit ? `<div class="row"><span>Crit chance</span><span>${gearStatValue('crit', b.crit, true)}</span></div>` : '') +
      (b.hp ? `<div class="row"><span>Bonus HP</span><span>+${b.hp}</span></div>` : '') +
      // The extra offensive stats, from armour families and gear.
      [['atkPct', 'Physical damage bonus'], ['magPct', 'Magic bonus'], ['pierce', 'Armour pierce'], ['critDmg', 'Crit damage'], ['haste', 'Gear attack speed (ASPD)'], ['lifesteal', 'Lifesteal'], ['bossDmg', 'Boss damage'], ['mobDmg', 'Monster damage']]
        .map(([k, l]) => (b[k] ? `<div class="row off-stat"><span>${l}</span><span>${gearStatValue(k, b[k], true)}</span></div>` : '')).join('') +
      // What your fighting levels add on top of your gear (see levelBonuses).
      (() => { const lb = levelBonuses({ attack: this.game.skills.attack, ranged: this.game.skills.ranged, magic: this.game.skills.magic, agility: this.game.skills.agility });
        const sk = this.game.skills;
        return `<div class="row lvl-bonus"><span>From your levels</span><span>+${lb.attack} Atk/Str · +${lb.ranged} Rng · +${lb.magic} Mag (+${lb.magicStr} dmg) · +${lb.dance} Dance</span></div>`
          + `<div class="row lvl-bonus"><span>Level damage</span><span>+${levelFlatDmg(sk.attack)} melee · +${levelFlatDmg(sk.ranged)} ranged · +${levelFlatDmg(sk.magic)} magic max hit</span></div>`; })() +
      `<div class="row"><span>Time between attacks</span><span>${Number(speed.toFixed(3))}s</span></div>` +
      `<div class="row"><span>Skill Haste</span><span>${hasteLabel(this.game)}</span></div>` +
      specLine +
      (sets.length ? `<div class="row set-bonus"><span>Set bonus</span><span>${sets.join(', ')}</span></div>` : '') + '</details>';
    // Mastery XP changes on a kill. Most of the time, only the inside of an
    // open row can show that change. Keep the summaries, focus and handlers.
    const stats = new Map();
    const setSkill = aworthySetSkillHTML(this.game);
    let viewKey = totals + setSkill;
    for (const slot of worn) {
      const tier = equipment.signatureTier(equipment.get(slot));
      const line = (tier ? `Signature Lv ${tier} · ` : '') + this._gearStats(equipment.get(slot), false, equipment.copyIn(slot), equipment.qualityIn(slot));
      stats.set(slot, line);
      viewKey += `|${slot}:${cells.get(slot)._wornSignature}:${line}`;
    }
    if (viewKey === this._wornViewKey) {
      for (const row of this.el.equipBonuses.querySelectorAll('details.eq-row[open]')) row._showGearDetail();
      return;
    }
    this.el.equipBonuses.innerHTML = totals;
    // What you're wearing, slot by slot: name, mastery rank and stats. Tap a
    // row to open its full details (tier, requirements, class armour note).
    const list = document.createElement('div');
    list.className = 'eq-list';
    list.innerHTML = `<div class="eq-head">Equipped (${worn.length}/${EQUIP_SLOTS.length})</div>`;
    if (!worn.length) list.insertAdjacentHTML('beforeend', '<div class="eq-empty">Nothing equipped yet.</div>');
    for (const slot of worn) {
      const id = this.game.equipment.get(slot);
      const eq = getItem(id).equip;
      const info = indicators.get(slot);
      const copy = info?.copy || equipment.copyIn(slot), q = info ? info.q : equipment.qualityIn(slot);
      const fam = eq.family ? `<span class="eq-fam">${ARMOUR_FAMILIES[eq.family].name}</span>` : '';
      const row = document.createElement('details');
      row.className = 'eq-row';
      row.dataset.slot = slot;
      const slotLabel = gearSlotLabel(slot, this.game.jobClass, slot === 'shield' && this.game.equipment.isDualWielding() ? 'Off-hand' : capitalize(slot));
      row.dataset.search = `${getItem(id).name} ${slotLabel} ${info?.description || q || ''} Fieldwork ${fieldworkLabel(id)}`;
      row.open = openDetails.has(slot);
      // Its stats sit on the row itself, so every worn piece shows what it gives
      // without a tap (the open row hides its own copy: .eq-detail .gt-stats).
      row.innerHTML = `<summary class="item-plate"><span class="eq-ic item-plate-art">${itemIconSVG(id, 44)}</span>`
        + `<span class="eq-txt item-plate-copy"><span class="eq-slot-line"><span class="eq-slot">${slotLabel}</span>${info?.grade || ''}${fam}</span>`
        + `<b class="eq-name item-plate-title">${info ? escapeHtml(getItem(id).name) : qualityNameHTML(id, q, escapeHtml)}</b>${info?.summary || ''}`
        + fieldworkSummary(this.game, id)
        + `<span class="eq-stats">${stats.get(slot)}</span></span></summary>`
        + '<div class="eq-detail"><div></div></div>';
      // Gear comparisons can be expensive. Build them on expansion and
      // leave the action buttons in place when mastery text changes.
      const detail = row.querySelector('.eq-detail');
      row._showGearDetail = () => {
        if (!row.open) return;
        const html = this._gearTip(id, copy, q);
        if (detail._html !== html) {
          detail.firstElementChild.innerHTML = html;
          detail._html = html;
        }
      };
      row.addEventListener('toggle', row._showGearDetail);
      if (row.open) row._showGearDetail();
      const swap = document.createElement('button');
      swap.className = 'eq-swap'; swap.type = 'button'; swap.textContent = 'Swap';
      swap.addEventListener('click', () => openGearSlot(this, slot));
      const off = document.createElement('button');
      off.className = 'eq-remove'; off.type = 'button'; off.textContent = 'Unequip';
      off.addEventListener('click', () => this.game.unequip(slot));
      if (signatureDesign(id)) {
        const upgrade = document.createElement('button');
        upgrade.className = 'eq-swap'; upgrade.type = 'button'; upgrade.textContent = 'Upgrade signature';
        upgrade.addEventListener('click', () => this.openSignatureUpgrade(id));
        detail.appendChild(upgrade);
      }
      const fit = document.createElement('button');
      fit.className = 'eq-swap'; fit.type = 'button'; fit.textContent = 'Fieldwork';
      fit.addEventListener('click', () => this.openFieldwork(id, q, slot));
      detail.append(swap, fit, off);
      list.appendChild(row);
    }
    this.el.equipBonuses.prepend(list);
    this.el.equipBonuses.insertAdjacentHTML('afterbegin', setSkill);
    this._filterPanelList('equipment', this.el.equipBonuses, '.eq-row', EQUIP_SLOTS.map((slot) => [slot, slot === 'shield' ? 'Off-hand' : capitalize(slot)]));
    const guide = document.createElement('button');
    guide.className = 'bestiary-open gear-guide-open';
    guide.textContent = 'Gear Guide: which equipment is better?';
    guide.addEventListener('click', () => this.openGearGuide());
    this.el.equipBonuses.appendChild(guide);
    // What mastery ranks and quality tiers mean, as two ladders.
    const rq = document.createElement('button');
    rq.className = 'bestiary-open gear-guide-open ranks-open';
    rq.textContent = '? Mastery ranks & quality tiers explained';
    rq.addEventListener('click', () => openRanksGuide(this));
    this.el.equipBonuses.appendChild(rq);
    const ms = document.createElement('button');
    ms.className = 'bestiary-open gear-guide-open';
    ms.textContent = 'Gear mastery & enchanting';
    ms.addEventListener('click', () => this.openMastery());
    this.el.equipBonuses.appendChild(ms);
    // Refining lives in the same window, next to each piece's Enchant button.
    const rf = document.createElement('button');
    rf.className = 'bestiary-open gear-guide-open';
    rf.textContent = `Refine gear (★1 to ★${MAX_REFINE})`;
    rf.addEventListener('click', () => this.openMastery());
    this.el.equipBonuses.appendChild(rf);
    this._wornViewKey = viewKey;
  }

  /** "Equip best in slot", pinned to the top of the Gear view: one tap puts on
   *  the strongest gear in the bag, and it says how many pieces would change.
   *  (It sat below the worn slots, so on a phone's short sheet the owner had to
   *  scroll down to it and back up to see what changed.) */
  _equipBestBar(layout, opening) {
    let bar = this._eqBestBar;
    const first = !bar;
    if (!bar) {
      bar = this._eqBestBar = document.createElement('div');
      bar.className = 'eq-bestbar';
      // Beside it, every safe upgrade on what you wear in one go (smartgearui.js).
      bar.innerHTML = `<button type="button" class="bestiary-open gear-guide-open eq-best">${inlineIcon(tabIconSVG('equipment', 18))} <span>Equip best<span class="eq-long"> in slot</span></span> <span class="eq-best-n hidden"></span></button>`
        + '<button type="button" class="bestiary-open gear-guide-open eq-improve"></button>'
        + '<button type="button" class="bestiary-open gear-guide-open eq-loadouts">Loadouts</button>'
        + '<div class="eq-best-purpose as-seg" role="group" aria-labelledby="eq-best-purpose-label">'
        + '<span id="eq-best-purpose-label" class="eq-best-purpose-label">Gear purpose</span>'
        + GEAR_PURPOSES.map((purpose) => {
          const [label, hint] = EQUIP_BEST_AIMS[purpose];
          return `<button type="button" class="as-opt" data-equip-purpose="${purpose}" title="${escapeHtml(hint)}">${escapeHtml(label)}</button>`;
        }).join('') + '</div>'
        + '<p class="eq-best-rationale" id="eq-best-rationale"></p>'
        + '<p class="eq-best-result" role="status"></p>';
      const best = bar.firstChild;
      const rationale = bar.querySelector('.eq-best-rationale');
      best.setAttribute('aria-describedby', 'eq-best-rationale');
      const choices = bar.querySelectorAll('[data-equip-purpose]');
      const panel = layout.closest('.panel-view');
      const controls = panel?.querySelector('[data-list-controls="equipment"]');
      if (controls) {
        const toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'gear-filter-toggle';
        controls.id = 'gear-search-tools';
        bar.querySelector('.eq-best-purpose').id = 'gear-purpose-tools';
        toggle.setAttribute('aria-controls', 'gear-search-tools gear-purpose-tools eq-best-rationale');
        this._syncGearFilterLabel = () => {
          const full = panel.classList.contains('gear-options');
          const active = panel.classList.contains('gear-filtered');
          const purpose = EQUIP_BEST_AIMS[this._equipBestPurpose || 'general'][0];
          setText(toggle, `${purpose} · ${active ? 'Filters on' : 'Search & purpose'} ${full ? '▴' : '▾'}`);
          setAttr(toggle, 'aria-expanded', full);
        };
        toggle.addEventListener('click', () => {
          panel.classList.toggle('gear-options');
          this._syncGearFilterLabel();
        });
        controls.before(toggle);
      }
      const selectPurpose = (purpose) => {
        this._equipBestPurpose = purpose;
        this._syncGearFilterLabel?.();
        for (const option of choices) {
          const selected = option.dataset.equipPurpose === purpose;
          option.classList.toggle('active', selected);
          option.setAttribute('aria-pressed', String(selected));
        }
        const [label, hint] = EQUIP_BEST_AIMS[purpose];
        setText(rationale, hint);
        best.title = `${label}: ${hint}\n${EQUIP_BEST_RANKING}`;
      };
      selectPurpose(this._equipBestPurpose ?? 'general');
      for (const option of choices) option.addEventListener('click', () => {
        if (this._equipBestPurpose === option.dataset.equipPurpose) return;
        selectPurpose(option.dataset.equipPurpose);
        this._updateEquipBestBar(bar);
        this.scheduleInventory();   // the ▲ / ▼ on gear follow the purpose (gearmark.js)
      });
      best.addEventListener('click', () => this.game.equipBest(this._equipBestPurpose));
      bar.querySelector('.eq-improve').addEventListener('click', () => this.openImproveGear());
      bar.querySelector('.eq-loadouts').addEventListener('click', () => this.openFeature(import('./loadoutui.js'), 'openLoadouts'));
      layout.parentNode?.insertBefore(bar, layout);
    }
    if (first || opening) this._updateEquipBestBar(bar);
    else this._scheduleEquipBestBar();
    // It pins just under the Bag / Gear switch, which is pinned too: measured
    // after the browser's own layout (next frame), so this forces none.
    if (!this._touchLayout?.matches && typeof requestAnimationFrame === 'function') requestGameFrame(() => {
      const pb = document.getElementById('panel-body'), st = document.getElementById('panel-subtabs');
      if (!pb || !bar.isConnected) return;
      const pad = parseFloat(getComputedStyle(pb).paddingTop) || 0;
      const under = st && st.offsetParent && getComputedStyle(st).position === 'sticky' ? st.getBoundingClientRect().bottom - pb.getBoundingClientRect().top : 0;
      bar.style.top = `${Math.round(under - pad)}px`;
    });
  }

  // Refresh the preview on the frame after a burst of loot or gear swaps.
  // Opening the panel or changing the scoring purpose stays immediate.
  _scheduleEquipBestBar() {
    if (this._eqBestBar && this._equipBestStale && !this._panelHidden(this._eqBestBar)) {
      this._soon('equipBestBar', () => this._refreshEquipBestBar());
    }
  }

  _refreshEquipBestBar() {
    const bar = this._eqBestBar;
    if (bar && this._equipBestStale && !this._panelHidden(bar)) this._updateEquipBestBar(bar);
  }

  _updateEquipBestBar(bar) {
    this._equipBestStale = false;
    this._equipBestEffects = gearEffectsKey(this.game);
    // Several candidates for the same slot still count as one upgrade.
    const n = upgradeSlots(this.game, this._equipBestPurpose).size;
    const best = bar.firstChild, badge = best.querySelector('.eq-best-n');
    setText(badge, n ? `${n} upgrade${n > 1 ? 's' : ''}` : '');
    badge.classList.toggle('hidden', !n);
    best.classList.toggle('has-up', n > 0);
    const k = improveCount(this.game), imp = bar.querySelector('.eq-improve');
    const ih = `&#10022; Improve${k ? ` <span class="eq-best-n">${k}</span>` : ''}`;
    if (imp._html !== ih) { imp._html = ih; imp.innerHTML = ih; }
    imp.classList.toggle('none', !k);
    imp.title = k ? `${k} worn piece${k > 1 ? 's' : ''} can be improved safely` : 'Nothing safe to improve right now';
  }

  showEquipBestResult(html) {
    const result = this._eqBestBar?.querySelector('.eq-best-result');
    if (!result || this.modal || this._panelHidden(result)) return false;
    result.innerHTML = html;
    clearGameTimer(this._equipBestResultTimer);
    this._equipBestResultTimer = setGameTimeout(() => { result.textContent = ''; }, 6000);
    return true;
  }

  /** The bag's compact mastery and refine badge. Worn slots use wornIndicators. */
  _gearBadge(id, copy = 'main') {
    const rk = this.game.equipment.masteryRank(id), rl = this.game.equipment.refineLevel(id, copy);
    const title = [rk ? `${masteryTypeName(id)} mastery: ${MASTERY_RANKS[rk].name}` : '', rl ? `Refined ${refineTag(rl)}` : ''].filter(Boolean).join(', ');
    return `<span class="up-badge" title="${title}">${rk ? MASTERY_RANKS[rk].abbr : ''}${rl ? `<span class="refine-star">${refineTag(rl)}</span>` : ''}</span>`;
  }

  /** A quality copy's dot, in the quality's colour (on its icon). */
  _qualityPip(q) {
    // Its painted badge on the coloured dot (the dot shows if the picture can't load).
    return QUALITY[q] ? `<span class="q-pip q-${q}" style="background:${QUALITY[q].color}" title="${QUALITY[q].label} quality">${playIconHTML(`quality-${q}`, 14)}</span>` : '';
  }

  /** Stat chips for one piece of gear, e.g. "+12 Defence · 1.2s" (`q`: the copy's quality).
   *  `notes` (statworth.js gearWorthNotes): what each offensive stat is worth to you. */
  _gearStats(id, base = false, copy = 'main', q = null, notes = null) {
    const eq = getItem(id).equip;
    const b = base ? this.game.equipment.baseBonuses(id) : this.game.equipment.itemBonuses(id, copy, q);
    const chips = Object.keys(STAT_LABELS).filter((k) => b[k]).map((k) => gearBonusText(k, b[k])
      + (notes?.[k] ? ` <span class="gt-worth">(${notes[k]})</span>` : ''));
    if (eq.slot === 'weapon') chips.push(`${capitalize(weaponStyle(id))}, ${Number(baseAttackSeconds(id).toFixed(3))}s base attack`);
    if (eq.range) chips.push(`${eq.range}-tile range`);
    if (eq.runes) chips.push(`Unlimited ${getItem(eq.runes).name.toLowerCase()}s`);
    return chips.join(' · ') || 'No combat stats';
  }

  /** Tooltip block for equipment: stats, tier in its slot, requirements and
   *  how it compares with what's worn. `copy` 'off': the worn off-hand copy of
   *  a twin pair, which has its own refine and enchant lines. */
  _gearTip(id, copy = 'main', q = null) {
    const item = getItem(id), eq = item.equip;
    const t = displayGearTier(id);
    const req = meetsReq(id, this.game.skills);
    const reqTxt = escapeHtml(gearLevelText(eq, req.ok ? null : this.game.skills));
    const reqLine = reqTxt ? `<div class="gt-req ${req.ok ? 'ok' : 'no'}">Needs ${reqTxt}${req.ok ? ' ✓' : ''}</div>` : '';
    const rk = this.game.equipment.masteryRank(id), lines = this.game.equipment.enchantLines(id, copy), rl = this.game.equipment.refineLevel(id, copy);
    // The boss in the design may differ from the current drop sources.
    const sig = gearSignature(item);
    const tier = sig && this.game.equipment.signatureTier(id);
    let html = (req.ok ? '' : reqLine)
      + fieldworkStatus(this.game, id)
      + (sig ? `<div class="gt-sig">${escapeHtml(CLASS_BY_ID[sig.classId].name)} signature weapon · Inspired by ${escapeHtml(getNpc(sig.boss).name)}</div>` : '')
      + (signatureDesign(id) ? `<div class="gt-up">${tier ? 'Signature Lv ' + tier : 'Original signature'} · ${tier === 900 ? 'Fully upgraded' : 'Upgrade with Trophy Exchange credit'}</div>` : '')
      + signatureAbilitiesHTML(item)
      // An ordinary weapon's special attack: signature ones are described just above.
      + (item.spec && !item.spec.signature ? `<div class="gt-spec"><b>Special · ${escapeHtml(item.spec.name)}</b> · ${item.spec.cost}% Special energy: `
        + `${(item.spec.hits || 1) > 1 ? `${item.spec.hits} hits at ${item.spec.dmg}× damage each` : `one hit at ${item.spec.dmg}× damage`}`
        + `${item.spec.heal ? `, healing you for ${Math.round(item.spec.heal * 100)}% of the damage` : ''}.</div>` : '')
      + (QUALITY[q] ? `<div class="gt-qual">${qualityLine(q)}</div>` : '')
      + `<div class="gt-up">${masteryLine(masteryTypeName(id), this.game.equipment.masteryXp(id))}</div>`
      + (copy === 'off' ? '<div class="gt-up">Off-hand copy: its own refine and enchantments</div>' : '')
      + (rl ? `<div class="gt-refine">Refined ${refineTag(rl)}</div>` : '')
      + (lines.length ? `<div class="gt-ench">Enchanted: ${lines.map(enchantLabel).join(' · ')}</div>` : '')
      + glyphTipHTML(this.game, id)   // glyphs bound on it, and what they do (enchantui.js)
      + `<div class="gt-stats">${this._gearStats(id, false, copy, q, gearWorthNotes(this.game, id, copy, q))}</div>`
      + (tier ? '' : `<div class="gt-tier">#${t.rank} of ${t.of} ${eq.slot === 'weapon' ? weaponStyle(id) + ' weapons' : isTackleBox(id) ? 'tackle boxes' : eq.slot + ' items'}</div>`);
    if (req.ok) html += reqLine;
    if (sig && sigBarred(this.game.jobClass, id)) return html + `<div class="gt-req no">Made for ${escapeHtml(CLASS_BY_ID[sig.classId].name)}s only: a trophy for you</div>`;
    if (eq.classId) {
      const own = this.game.jobClass === eq.classId;
      html += `<div class="gt-req ${own ? 'ok' : 'no'}">${escapeHtml(CLASS_BY_ID[eq.classId].name)} exclusive</div>`;
      if (!own) return html;
    }
    const quiver = takesQuiver(id);
    const tackle = takesTackleBox(id);
    if (isTwoHanded(id)) {
      html += `<div class="gt-req">Two-handed: no shield${quiver ? ' (a quiver fits)' : ''}</div>`;
      // The grip bonus that stands in for the off-hand (already counted in the stats above).
      const g = eq.grip;
      if (g) html += `<div class="gt-grip">Two-handed grip: +${g.defence} Defence, +${g.hp} life${g.ranged ? `, +${g.ranged} Ranged` : ''}${g.atkPct != null ? `, +${g.atkPct}% damage, +${g.haste}% attack speed` : ''} (makes up for having no ${quiver ? 'shield' : 'off-hand'})</div>`;
    }
    // A free-hand class weapon (FREE_HAND_TYPES): its grip stands in for the shield its class never holds.
    else if (eq.grip) {
      const g = eq.grip;
      html += `<div class="gt-grip">Free-hand grip: +${g.defence} Defence, +${g.hp} life${g.ranged ? `, +${g.ranged} Ranged` : ''}, +${g.atkPct}% damage, +${g.haste}% attack speed (makes up for having no shield)</div>`;
    }
    else if (shieldBarred(this.game.jobClass, id)) { html += `<div class="gt-req no">${noShieldMsg(this.game.jobClass)}</div>`; return html; }
    else if (eq.slot === 'shield' && offhandBlocked(this.game.equipment.get('weapon'), id, this.game.jobClass)) {
      const hint = isTackleBox(id) ? 'Requires a combat rod' : 'Your weapon needs both hands';
      html += `<div class="gt-req no">${hint}</div>`;
    }
    else if (tackle) html += '<div class="gt-req">Fits a Fisher’s tackle box</div>';
    // Accessories suit one fighting style. Class equipment already says who can wear it.
    if (eq.style && !eq.classId) {
      const mine = this.game.combatMode() === 'dance' ? 'melee' : this.game.combatMode();
      html += `<div class="gt-req ${eq.style === mine ? 'ok' : 'no'}">For ${eq.style} fighters${eq.style === mine ? ' ✓' : ''}</div>`;
    }
    // Class armour: say whose armour this is, and warn when it isn't yours.
    if (eq.family) {
      const who = Object.keys(ARMOUR_FAMILY).filter((c) => ARMOUR_FAMILY[c] === eq.family).map((c) => CLASS_BY_ID[c].name).join(', ');
      const ok = canWear(this.game.jobClass, id);
      html += `<div class="gt-req ${ok ? 'ok' : 'no'}">${ARMOUR_FAMILIES[eq.family].name} armour: ${who}${ok ? '' : ' (not your class)'}</div>`;
      if (!ok) return html;
    }
    const eqp = this.game.equipment;
    // A different type of the dual kind always goes on the other hand (a Monk's gloves
    // beside its knuckles, Game.goesOffhand), so it is weighed there alone.
    const main = eqp.get('weapon');
    const paired = canDualPair(id, main, this.game.jobClass);
    const mixedOff = paired && weaponTypeOf(id) !== weaponTypeOf(main) && this.game.goesOffhand(id);
    // A dual wielder's spare weapon is weighed against the off-hand too (each hand hits with its own weapon).
    const dualOff = !mixedOff && eqp.isDualWielding() && paired;
    if (copy === 'off' || ((dualOff || mixedOff) && eqp.get('shield') === id && main !== id && eqp.qualityIn('shield') === q)) return html + '<div class="gt-verdict same">Currently worn (off-hand)</div>';
    const compareSlot = mixedOff ? 'shield' : eq.slot;
    if (eqp.get(compareSlot) === id && eqp.qualityIn(compareSlot) === q) return html + '<div class="gt-verdict same">Currently worn</div>';
    const base = baseGearGame(this.game), mode = this.game.combatMode();
    const cmp = compareGear(id, base.equipment, compareSlot, null, mode);
    const offCmp = dualOff && eqp.get('shield') !== id ? compareGear(id, base.equipment, 'shield', null, mode) : null;
    // A matching weapon goes in a free off-hand first, as equipItem does.
    const slot = mixedOff || (paired && !dualOff) ? 'shield' : eq.slot;
    // The verdict is the corner badge's (gearmark.js): what Equip best would do,
    // so the two never disagree. The stat changes under it are base stats.
    const mark = gearMarker(this.game)(id, q), worn = cmp.worn ? escapeHtml(getItem(cmp.worn).name) : '';
    const verdict = mark === 'up' ? 'upgrade' : mark === 'down' ? 'downgrade' : cmp.verdict === 'style' ? 'style' : 'same';
    const wearable = this.game._canEquipNow(id);
    const label = {
      upgrade: `Equip best would wear this${worn ? ` over your ${worn}` : ''}`,
      downgrade: `Equip best would keep your ${worn || 'gear'}`,
      style: `Different fighting style${worn ? ` from your ${worn}` : ''}`,
      same: wearable ? `Equip best would leave ${worn ? `your ${worn}` : 'this slot'} as it is` : `You can't wear it yet${worn ? ` (you wear ${worn})` : ''}`,
    }[verdict];
    const badge = verdict === 'same' && !wearable ? '' : gearMarkIcon({ upgrade: 'up', downgrade: 'down' }[verdict] || verdict);
    html += `<div class="gt-verdict ${verdict}">${badge}${label}</div>`;
    const deltas = cmp.deltas;
    if (deltas.length && cmp.worn) html += `<div class="gt-deltas"><span class="gt-deltas-k">Base stats:</span> ${deltas.map((d) => {
      const good = d.lowerIsBetter ? d.delta < 0 : d.delta > 0;
      return `<span class="${good ? 'pos' : 'neg'}">${deltaText([d])}</span>`;
    }).join(' ')}</div>`;
    // The offensive stats summed up in plain damage terms (statworth.js).
    const sw = cmp.worn && cmp.verdict !== 'style' && !mixedOff ? gearSwapWorth(base, id, eq.slot) : null;
    if (sw != null && Math.abs(sw) >= 0.05) {
      html += `<div class="gt-worth-all ${sw > 0 ? 'pos' : 'neg'}">Damage with base stats: ≈ ${fmtWorth(sw)} vs equipped <span class="gt-worth">(offensive stats)</span></div>`;
    }
    if (offCmp?.worn) html += `<div class="gt-verdict ${offCmp.verdict}">Off-hand base stats: ${{ upgrade: 'stronger than', downgrade: 'weaker than', same: 'the same as' }[offCmp.verdict] || 'vs'} your ${escapeHtml(getItem(offCmp.worn).name)}</div>`;
    // Say what a better piece would take over from the worn one (carry.js).
    for (const [s, pre] of [[slot, ''], ...(dualOff ? [['shield', 'Off-hand: ']] : [])]) {
      const summary = carrySummary(planCarry(eqp, id, s, q));
      if (summary) html += `<div class="gt-carry">${pre}Equipping carries over ${escapeHtml(summary)}</div>`;
    }
    return html;
  }

  // ---------------- Gear mastery & enchanting ----------------
  // Every piece you wear or carry: its mastery rank with a bar to the next,
  // and its enchant lines with a button to add (or replace) one.
  openMastery(focusId = null) {
    const g = this.game;
    const render = (body) => {
      // The ranks card and the rules fold away under one line: open, they
      // filled a phone's whole window before the first piece of gear.
      body.innerHTML = '<div class="gear-intro"><details class="gear-help"><summary>How mastery, quality, enchanting and refining work</summary>'
        + ranksCardHTML() + '<p>Gear grows stronger as you fight with it: <b>mastery</b> and <b>quality</b> are shown above. '
        + `<b>Enchanting</b> adds up to ${MAX_ENCHANTS} bonus lines: choose one of three on offer, paid for with upgrade stones and coins. An <b>upgrade ward</b> rerolls the offer. `
        + `<b>Refining</b> (★1 to ★${MAX_REFINE}) adds a share of the base stats on top, paid for with <b>refine scrolls</b> only; the higher you go, the riskier it gets. `
        + `<b>Feed materials</b> from your life skills to add mastery too (bars for metal, logs for bows and staves, hides for leather, gems for jewellery, herbs for cloth), up to ${MASTERY_RANKS[FEED_CAP_RANK].name}. `
        + '<b>Sacrifice</b> spare gear of the same type for mastery as well, or <b>dismantle</b> it for upgrade stones and refine scrolls. '
        + 'Enchantments and refining belong to the item, so every copy you own shares them; a weapon worn in both hands is the one exception, as its off-hand copy has its own refine and enchantments. '
        + '</p></details>'
        + `<p>You have ${formatNumber(g.inventory.count(UP_STONE))} stones, ${g.inventory.count(UP_WARD)} wards and ${formatNumber(g.inventory.count(REFINE_SCROLL))} refine scrolls.</p></div>`;
      // One go: feed what your pack holds to every piece you wear (feedall.js),
      // after a look at what it would use. Then the spare-gear dismantler.
      const top = document.createElement('div');
      top.className = 'gear-view';
      // First: every safe upgrade on everything worn, in one go (smartgearui.js).
      const imp = document.createElement('button');
      imp.type = 'button';
      imp.className = 'gear-tab improve-open' + (improveCount(g) > 0 ? ' active' : '');
      imp.innerHTML = '&#10022; Improve all worn gear…';
      imp.addEventListener('click', () => this.openImproveGear());
      top.appendChild(imp);
      const plan = feedAllPlan(g);
      if (plan.length) {
        const fa = document.createElement('button');
        fa.type = 'button';
        fa.className = 'gear-tab feed-all active';
        fa.textContent = 'Feed materials to worn gear…';
        fa.addEventListener('click', () => this._openFeedAll());
        top.appendChild(fa);
      }
      // Spare gear can be broken down for stones and scrolls (salvage.js).
      const dis = document.createElement('button');
      dis.type = 'button';
      dis.className = 'gear-tab salvage-open';
      dis.textContent = 'Dismantle spare gear…';
      dis.addEventListener('click', () => openDismantle(this));
      top.appendChild(dis);
      body.appendChild(top);
      const worn = [...new Set(EQUIP_SLOTS.map((s) => g.equipment.get(s)).filter(Boolean))];
      const bag = [...new Set(g.inventory.slots.filter((s) => s && getItem(s.id).equip?.bonuses).map((s) => s.id))].filter((id) => !worn.includes(id));
      // Wearing first; the gear in your bag (often a pile of spares) a tab away.
      if (bag.length && !worn.includes(focusId) && bag.includes(focusId)) this._gearView = 'bag';
      const view = bag.length && this._gearView === 'bag' ? 'bag' : 'worn';
      if (bag.length) {
        const tabs = document.createElement('div');
        tabs.className = 'gear-view';
        for (const [v, label] of [['worn', `Wearing (${worn.length})`], ['bag', `In your bag (${bag.length})`]]) {
          const t = document.createElement('button');
          t.type = 'button';
          t.className = 'gear-tab' + (v === view ? ' active' : '');
          t.dataset.view = v;
          t.textContent = label;
          t.addEventListener('click', () => { this._gearView = v; redraw(body, render); });
          tabs.appendChild(t);
        }
        body.appendChild(tabs);
      }
      const ids = view === 'bag' ? bag : worn;
      const list = document.createElement('div');
      list.className = 'gear-list';
      if (!ids.length) list.innerHTML = '<div class="modal-hint">Wear or carry some gear to see its mastery.</div>';
      for (const id of ids) {
        const xp = g.equipment.masteryXp(id), p = rankProgress(xp);
        const lines = g.equipment.enchantLines(id);
        const c = g.enchantCostFor(id);
        const okS = g.inventory.count(UP_STONE) >= c.stones, okC = g.inventory.count('coins') >= c.coins;
        const worn = EQUIP_SLOTS.some((s) => g.equipment.get(s) === id);
        const q = this._gearUpgradeQuality(id, 'main');
        const rl = g.equipment.refineLevel(id);
        const row = document.createElement('div');
        row.className = 'gear-row mastery-row';
        row.dataset.id = id;   // so coming Back from a piece's Enchant or Refine lands on it again
        row.innerHTML = `<span class="gear-ic">${itemIconSVG(id, 28)}</span>`
          + `<div class="gear-info"><div class="gear-name"><b>${qualityNameHTML(id, q, escapeHtml)}</b>${rl ? `<span class="gear-tag refine-tag">${refineTag(rl)}</span>` : ''}<span class="gear-tag mastery-tag">${masteryTypeName(id)}: ${MASTERY_RANKS[p.rank].name}</span>${worn ? '<span class="gear-tag worn">Wearing</span>' : ''}</div>`
          + `<div class="mastery-bar"><span style="width:${Math.round(p.frac * 100)}%"></span></div>`
          + `<div class="gear-stats mastery-xp">${masteryProgressText(xp)}</div>`
          + `<div class="gear-stats">${this._gearStats(id, false, 'main', q)}</div>`
          + `<div class="ench-lines">Enchantments ${lines.length}/${MAX_ENCHANTS}: ${lines.length ? lines.map((l) => `<span class="ench-chip">${enchantLabel(l)}</span>`).join(' ') : 'none yet'}</div>`
          + (g.enchanting?.has(id) ? glyphTipHTML(g, id) : '')
          + (g.equipment.twinWorn(id) ? (() => {
            // One in each hand: the off-hand copy has its own ★ and lines (Enchant and Refine ask which hand).
            const ol = g.equipment.enchantLines(id, 'off'), orl = g.equipment.refineLevel(id, 'off');
            return `<div class="ench-lines off-copy">Off-hand copy: ${orl ? `<span class="gear-tag refine-tag">${refineTag(orl)}</span>` : 'not refined'} · ${ol.length}/${MAX_ENCHANTS}: ${ol.length ? ol.map((l) => `<span class="ench-chip">${enchantLabel(l)}</span>`).join(' ') : 'none yet'}</div>`;
          })() : '')
          + '</div>';
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'gear-tab ench-open' + (okS && okC ? ' active' : '');
        b.innerHTML = `${lines.length >= MAX_ENCHANTS ? 'Replace a line' : 'Enchant'}<br><span class="${okS ? '' : 'short'}">${c.stones} stones</span>, <span class="${okC ? '' : 'short'}">${formatNumber(c.coins)} coins</span>`;
        b.addEventListener('click', () => this.openEnchant(id));
        showShortcutHint(b, g, ENCHANT_SHORTCUT);
        // Refine sits next to Enchant: the next ★ and its scroll cost.
        const btns = document.createElement('div');
        btns.className = 'gear-btns';
        btns.appendChild(b);
        const rb = document.createElement('button');
        rb.type = 'button';
        if (rl >= MAX_REFINE) {
          rb.className = 'gear-tab refine-open';
          rb.innerHTML = `Refine<br>${refineTag(MAX_REFINE)} (max)`;
        } else {
          const rc = refineCost(id, rl + 1), okR = g.inventory.count(REFINE_SCROLL) >= rc.scrolls;
          rb.className = 'gear-tab refine-open' + (okR ? ' active' : '');
          rb.innerHTML = `Refine ${refineTag(rl + 1)}<br><span class="${okR ? '' : 'short'}">${rc.scrolls} scroll${rc.scrolls > 1 ? 's' : ''}</span>`;
        }
        rb.addEventListener('click', () => this.openRefine(id));
        showShortcutHint(rb, g, REFINE_SHORTCUT);
        btns.appendChild(rb);
        // Feed sits below: life-skill materials for mastery points, up to Master.
        const fb = document.createElement('button');
        fb.type = 'button';
        const kind = feedKind(id), capped = xp >= FEED_CAP;
        fb.className = 'gear-tab feed-open' + (!capped && g.feedOptions(id).length ? ' active' : '');
        fb.innerHTML = capped ? `Feed materials<br>${MASTERY_RANKS[FEED_CAP_RANK].name} reached` : `Feed materials<br>${MATERIAL_KINDS[kind] || ''}`;
        fb.addEventListener('click', () => this.openFeed(id));
        btns.appendChild(fb);
        // ...and spare gear (any class, any slot) can be sacrificed to it.
        const sb = document.createElement('button');
        sb.type = 'button';
        sb.className = 'gear-tab sacrifice-open' + (!capped && g.inventory.slots.some((x) => x && x.id !== id && isSalvageable(x.id) && sameKind(id, x.id)) ? ' active' : '');
        sb.innerHTML = capped ? `Sacrifice gear<br>${MASTERY_RANKS[FEED_CAP_RANK].name} reached` : `Sacrifice gear<br>spare ${masteryTypeName(id).toLowerCase()} gear`;
        sb.addEventListener('click', () => openSacrifice(this, id));
        sb.title = `Open Sacrifice Gear (${SACRIFICE_SHORTCUT})`;
        showShortcutHint(sb, g, SACRIFICE_SHORTCUT);
        btns.appendChild(sb);
        row.appendChild(btns);
        list.appendChild(row);
      }
      body.appendChild(list);
    };
    this.openModal('Gear Mastery', render);
    if (this.modal) this.modal.gearOverview = true;
    // Back from a piece's Enchant or Refine: scroll that piece's row into view.
    if (focusId && this.el?.modalBody) {
      const row = [...this.el.modalBody.querySelectorAll('.mastery-row')].find((r) => r.dataset.id === focusId);
      try { row?.scrollIntoView({ block: 'center' }); } catch { /* old browsers */ }
      row?.classList.add('focus-flash');
    }
  }

  /** "Improve worn gear" (smartgearui.js, loaded on first use), for the Gear bar, Gear Mastery, the quick bar and search. */
  openImproveGear() { return this._openLazy(SMART_GEAR, (m) => m.openImprove(this)); }
  openSignatureUpgrade(id) { return this.openFeature(import('./signatureupgradeui.js'), 'openSignatureUpgrade', id); }

  /** Open the gear window for the current piece, with the main weapon as a shortcut from the world. */
  openGearShortcut(kind, control) {
    const g = this.game;
    const current = this.modal?.gearUpgrade?.();
    if (current) {
      if (kind === 'sacrifice') return openSacrifice(this, current.id);
      if (kind === current.kind) return;
      if (kind === 'refine') this.openRefine(current.id, current.copy, current.quality);
      else this.openEnchant(current.id, null, current.copy, current.quality);
      return;
    }
    const selectors = this.modal?.gearOverview ? ['.mastery-row'] : ['.inv-slot.filled', '.equip-slot.filled', '.eq-row'];
    const cell = control?.closest?.(selectors.join(', ')) || (typeof document === 'undefined' ? null
      : document.querySelector(selectors.map((s) => `${s}:hover`).join(', ')));
    const slot = cell?.dataset.slot;
    const bagIndex = this._invCells?.indexOf(cell) ?? -1;
    const carried = g.inventory.slotAt(bagIndex);
    const id = slot ? g.equipment.get(slot) : cell?.dataset.id || carried?.id;
    const eligible = (itemId) => {
      const item = itemId && getItem(itemId);
      return kind === 'sacrifice' ? isSalvageable(itemId) : item?.equip?.bonuses && !item.tool;
    };
    const piece = eligible(id) ? { id, copy: slot ? g.equipment.copyIn(slot) : 'main', q: carried ? carried.q ?? null : undefined }
      : wornPieces(g)[0] || g.inventory.slots.find((s) => eligible(s?.id));
    if (!piece) { g.msg(`You have no gear to ${kind}.`, 'system'); return; }
    if (kind === 'sacrifice') openSacrifice(this, piece.id);
    else if (kind === 'refine') this.openRefine(piece.id, piece.copy, piece.q);
    else this.openEnchant(piece.id, null, piece.copy, piece.q);
  }

  /** "Feed materials to worn gear": what it would use and add, then Feed or Back. */
  _openFeedAll() {
    const g = this.game;
    const render = (body) => {
      const plan = feedAllPlan(g);
      body.innerHTML = '';
      if (!plan.length) {
        body.insertAdjacentHTML('beforeend', '<div class="modal-hint">Nothing to feed: your worn gear is at Master, or your pack holds no materials it takes.</div>');
      } else {
        const used = new Map();
        for (const p of plan) used.set(p.matId, (used.get(p.matId) || 0) + p.n);
        body.insertAdjacentHTML('beforeend', `<p>This uses ${[...used].map(([id, n]) => `<b>${formatNumber(n)} ${escapeHtml(getItem(id).name)}</b>`).join(', ')} from your pack, up to ${MASTERY_RANKS[FEED_CAP_RANK].name} on each piece:</p>`
          + `<ul class="feed-plan">${plan.map((p) => `<li>${itemIconSVG(p.gearId, 18)} ${escapeHtml(getItem(p.gearId).name)}: ${formatNumber(p.n)} ${escapeHtml(getItem(p.matId).name)}, +${formatNumber(p.xp)} mastery XP</li>`).join('')}</ul>`);
        const go = document.createElement('button');
        go.type = 'button';
        go.className = 'gear-tab active';
        go.textContent = 'Feed';
        go.addEventListener('click', () => { feedAll(g, plan); this.openMastery(); });
        body.appendChild(go);
      }
      const back = document.createElement('button');
      back.type = 'button';
      back.className = 'gear-tab';
      back.textContent = 'Back to all gear';
      back.addEventListener('click', () => this.openMastery());
      body.appendChild(back);
    };
    this.openModal('Feed materials to worn gear', render);
  }

  /** "Main hand | Off-hand" tabs for a weapon worn in both hands: each copy
   *  of a twin pair is refined and enchanted on its own. Null otherwise. */
  _handPicker(id, copy, pick) {
    if (!this.game.equipment.twinWorn(id)) return null;
    const box = document.createElement('div');
    box.className = 'hand-pick';
    box.insertAdjacentHTML('beforeend', '<span class="hand-pick-label">Which copy?</span>');
    for (const [c, label] of [['main', 'Main hand'], ['off', 'Off-hand']]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'gear-tab hand-tab' + (c === copy ? ' active' : '');
      b.dataset.hand = c;
      b.textContent = `${label} ${refineTag(this.game.equipment.refineLevel(id, c)) || '★0'}`;
      b.addEventListener('click', () => pick(c));
      box.appendChild(b);
    }
    return box;
  }

  /** Enchant one item type: three lines on offer, pick one (the cost is paid
   *  then), reroll with a ward, or go back. A full item first asks which of its
   *  lines to replace. `copy` 'off': a twin pair's off-hand copy. */
  openEnchant(id, replace = null, copy = 'main', quality) {
    // Its "Keep enchanting until…" card is in smartgearui.js, fetched the first time.
    if (!SMART_GEAR.module) return this._openLazy(SMART_GEAR, () => this.openEnchant(id, replace, copy, quality));
    const g = this.game;
    if (!g.equipment.twinWorn(id)) copy = 'main';
    const name = escapeHtml(getItem(id).name);
    const button = (html, fn, cls = '') => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'gear-tab ' + cls;
      b.innerHTML = html;
      b.addEventListener('click', fn);
      return b;
    };
    let done = null;   // the line just added, shown at the top
    const render = (body) => {
      const lines = g.equipment.enchantLines(id, copy);
      const full = lines.length >= MAX_ENCHANTS;
      const c = g.enchantCostFor(id, copy);
      const can = g.canAffordEnchant(id, copy);
      body.innerHTML = `<div class="gear-intro"><p>${done ? `<b class="refine-out success">Enchanted: ${enchantLabel(done)}</b><br>` : ''}${copy === 'off' ? 'Your off-hand ' : ''}${name} has ${lines.length}/${MAX_ENCHANTS} enchantments${lines.length ? ': ' + lines.map(enchantLabel).join(', ') : ''}. `
        + `Enchanting costs <b>${c.stones} upgrade stones</b> and <b>${formatNumber(c.coins)} coins</b>, paid when you pick a line. `
        + `You have ${formatNumber(g.inventory.count(UP_STONE))} stones and ${formatNumber(g.inventory.count('coins'))} coins.`
        + (can ? '' : ' <span class="short">You can\'t afford it yet.</span>') + '</p></div>';
      const hands = this._handPicker(id, copy, (c2) => {
        if (c2 !== copy) quality = undefined;
        copy = c2; replace = null; redraw(body, render);
      });
      if (hands) body.prepend(hands);
      SMART_GEAR.module.mountEnchantRun(this, body, id, copy, () => redraw(body, render));   // "Keep enchanting until…"
      const box = document.createElement('div');
      box.className = 'ench-choices';
      const wards = g.inventory.count(UP_WARD);
      const reroll = () => button(`Reroll the offer (uses a ward, ${wards} left; wards also save ★10+ refines)`, () => { g.rerollEnchant(id, copy); redraw(body, render); });
      if (full && replace == null) {
        // What is on offer, so you can choose which line goes knowing what comes in.
        box.insertAdjacentHTML('beforeend', `<div class="ench-preview">On offer now: ${g.enchantOffers(id, copy).map(enchantLabel).join(' · ')}</div>`
          + '<div class="ench-head">All three lines are full. Which one should go?</div>');
        lines.forEach((l, i) => box.appendChild(button(`Replace ${enchantLabel(l)}`, () => { replace = i; redraw(body, render); })));
        if (wards > 0) box.appendChild(reroll());
        const coin = coinRerollButton(this, id, copy, () => redraw(body, render));   // the fortune teller (economy.js)
        if (coin) box.appendChild(coin);
      } else {
        box.insertAdjacentHTML('beforeend', `<div class="ench-head">${full ? `Replacing ${enchantLabel(lines[replace])}. ` : ''}Choose one:</div>`);
        g.enchantOffers(id, copy).forEach((o, i) => {
          // Picking a line stays on this piece (the owner found jumping back to the list clunky).
          // Each offer says how it measures up against the lines the piece already has.
          const v = compareEnchantOffer(o, lines, replace);
          const b = button(`${enchantLabel(o)}<span class="ench-verdict ${v.kind}">${escapeHtml(v.text)}</span>`, () => { if (g.pickEnchant(id, i, replace, copy)) { done = o; replace = null; } redraw(body, render); }, 'active ench-offer');
          b.disabled = !can;
          box.appendChild(b);
        });
        if (wards > 0) box.appendChild(reroll());
        const coin = coinRerollButton(this, id, copy, () => redraw(body, render));   // the fortune teller (economy.js)
        if (coin) box.appendChild(coin);
      }
      box.appendChild(button('Refine this piece', () => this.openRefine(id, copy, quality), 'ench-switch'));
      box.appendChild(button('Back to all gear', () => this.openMastery(id), 'ench-cancel'));
      body.appendChild(box);
    };
    this.openModal(`Enchant ${getItem(id).name}`, render);
    if (this.modal) this.modal.gearUpgrade = () => ({ kind: 'enchant', id, copy, quality });
  }

  /** The quality of the worn copy for a shared upgrade record, or a copy in the pack. */
  _gearUpgradeQuality(id, copy) {
    const { equipment, inventory } = this.game;
    const slot = EQUIP_SLOTS.find((s) => equipment.get(s) === id && equipment.copyIn(s) === copy);
    return slot ? equipment.qualityIn(slot) : inventory.slots.find((s) => s?.id === id)?.q;
  }

  /** Refine one item type: its ★ level, what the next level adds, the odds,
   *  the scrolls it takes against the scrolls you have, and a button to try.
   *  `copy` 'off': a twin pair's off-hand copy, refined on its own. */
  openRefine(id, copy = 'main', quality) {
    // Its "Keep refining until…" card is in smartgearui.js, fetched the first time.
    if (!SMART_GEAR.module) return this._openLazy(SMART_GEAR, () => this.openRefine(id, copy, quality));
    const g = this.game;
    if (!g.equipment.twinWorn(id)) copy = 'main';
    const pct = (x) => `${Math.round(x * 100)}%`;
    let last = null;   // the outcome of the attempt just made, shown at the top
    const render = (body) => {
      const q = quality === undefined ? this._gearUpgradeQuality(id, copy) : quality;
      const name = qualityNameHTML(id, q, escapeHtml);
      const lv = g.equipment.refineLevel(id, copy);
      const have = g.inventory.count(REFINE_SCROLL), wards = g.inventory.count(UP_WARD);
      const said = { success: 'Success! It shines brighter.', fail: 'The refine failed; the scrolls are used up.', downgrade: 'The refine failed and the item lost a level.',
        broken: 'The item shattered and is gone.', warded: 'It went badly, but your upgrade ward crumbled instead.' }[last];
      let html = `<div class="gear-intro"><p>${said ? `<b class="refine-out ${last}">${said}</b><br>` : ''}`
        + `${copy === 'off' ? 'Your off-hand ' : ''}${name} is ${lv ? `refined <b>${refineTag(lv)}</b>` : 'not refined yet'}. You have ${wards} upgrade ward${wards === 1 ? '' : 's'}.</p>`
        // The rules fold away, so the Refine button stays on a phone's screen.
        + '<details class="gear-help"><summary>How refining works</summary><p>'
        + `Each ★ adds a share of <i>this item's own</i> base stats (stronger gear gains more) on top of mastery: 6% a level to ★9, 10% to ★12, 15% to ★${MAX_REFINE}. `
        + '★1–★5 always work; from ★6 an attempt can <b>fail</b> (scrolls lost); from ★10 it can <b>downgrade</b> the item a level; from ★13 it can <b>break</b> the item, destroying it. '
        + 'An <b>upgrade ward</b> in your pack takes a downgrade or a break instead.</p></details></div>'
        + `<div class="gear-stats refine-current">Now: ${this._gearStats(id, false, copy, q)}</div>`;
      if (lv >= MAX_REFINE) {
        html += `<div class="ench-head">Fully refined: ${refineTag(MAX_REFINE)}.</div>`;
      } else {
        // What the next ★ adds: the gain at the next level less the gain now, both from the base stats.
        const next = lv + 1, c = refineCost(id, next), o = refineOdds(next);
        const base = this.game.equipment.baseBonuses(id);
        const gain = refinedBonuses(base, {}, next), had = refinedBonuses(base, {}, lv);
        const add = (k) => Math.round(((gain[k] || 0) - (had[k] || 0)) * 10) / 10;
        const chips = Object.keys(STAT_LABELS).filter((k) => add(k) > 0).map((k) => gearBonusText(k, add(k)));
        html += `<div class="ench-head">Next: ${refineTag(next)}</div>`
          + `<div class="gear-stats refine-gain">${refineTag(next)} ${chips.length ? `adds ${chips.join(' · ')}` : 'gives no stat increase after rounding'}</div>`
          + `<div class="gear-stats">${pct(o.success)} success` + (o.fail ? ` · ${pct(o.fail)} fail` : '')
          + (o.downgrade ? ` · <span class="short">${pct(o.downgrade)} downgrade</span>` : '')
          + (o.broken ? ` · <span class="short">${pct(o.broken)} break</span>` : '') + '</div>'
          + `<div class="gear-stats">Costs <span class="${have >= c.scrolls ? '' : 'short'}"><b>${c.scrolls} refine scroll${c.scrolls > 1 ? 's' : ''}</b></span> (you have ${formatNumber(have)}). `
          + `${o.downgrade || o.broken ? (wards ? 'A ward will take the blow if it goes badly.' : '<span class="short">No ward: a bad roll will cost you.</span>') : ''}</div>`;
      }
      body.innerHTML = html;
      const hands = this._handPicker(id, copy, (c2) => {
        if (c2 !== copy) quality = undefined;
        copy = c2; last = null; redraw(body, render);
      });
      if (hands) body.prepend(hands);
      SMART_GEAR.module.mountRefineRun(this, body, id, copy, () => redraw(body, render));   // "Keep refining until…"
      const box = document.createElement('div');
      box.className = 'ench-choices refine-box';
      if (lv < MAX_REFINE) {
        const c = refineCost(id, lv + 1);
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'gear-tab active refine-go';
        b.textContent = `Refine to ${refineTag(lv + 1)}`;
        b.disabled = have < c.scrolls;
        b.addEventListener('click', () => {
          last = g.refineItem(id, Math.random(), copy);
          // A broken item may be gone for good: back to the list if no copy is left.
          if (last === 'broken' && !EQUIP_SLOTS.some((s) => g.equipment.get(s) === id) && !g.inventory.count(id)) { this.openMastery(); return; }
          if (!g.equipment.twinWorn(id)) copy = 'main';   // a broken twin leaves one copy, on the main record
          if (last === 'broken') quality = undefined;
          redraw(body, render);
        });
        box.appendChild(b);
      }
      const back = document.createElement('button');
      back.type = 'button';
      back.className = 'gear-tab ench-cancel';
      back.textContent = 'Back to all gear';
      back.addEventListener('click', () => this.openMastery(id));
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'gear-tab ench-switch';
      sw.textContent = 'Enchant this piece';
      sw.addEventListener('click', () => this.openEnchant(id, null, copy, quality));
      box.appendChild(sw);
      box.appendChild(back);
      body.appendChild(box);
    };
    this.openModal(`Refine ${getItem(id).name}`, render);
    if (this.modal) this.modal.gearUpgrade = () => ({ kind: 'refine', id, copy, quality });
  }

  /** Feed one item type with materials: the ones in your pack that fit it,
   *  the mastery each gives, and 1 / 10 / all buttons. */
  openFeed(id) {
    const g = this.game;
    const name = escapeHtml(getItem(id).name);
    const render = (body) => {
      const pts = g.equipment.masteryXp(id), p = rankProgress(pts);
      const cap = MASTERY_RANKS[FEED_CAP_RANK].name, kind = MATERIAL_KINDS[feedKind(id)] || 'nothing';
      body.innerHTML = `<div class="gear-intro"><p>${name} is <b>${MASTERY_RANKS[p.rank].name}</b> mastery (${masteryProgressText(pts)}). `
        + `It is fed with <b>${kind}</b>; finer materials give more. Materials can take it up to <b>${cap}</b> (${formatNumber(FEED_CAP)} XP); after that, only battle trains it.</p></div>`;
      const list = document.createElement('div');
      list.className = 'gear-list feed-list';
      const opts = g.feedOptions(id);
      if (pts >= FEED_CAP) list.innerHTML = `<div class="modal-hint">Already ${MASTERY_RANKS[p.rank].name}: fight with it to go further.</div>`;
      else if (!opts.length) list.innerHTML = `<div class="modal-hint">You carry no ${kind} to feed it. (Materials in the bank don't count: take some out first.)</div>`;
      else for (const o of opts) {
        const row = document.createElement('div');
        row.className = 'gear-row feed-row';
        row.innerHTML = `<span class="gear-ic">${itemIconSVG(o.id, 28)}</span>`
          + `<div class="gear-info"><div class="gear-name"><b>${escapeHtml(getItem(o.id).name)}</b><span class="gear-tag">x${formatNumber(o.count)}</span></div>`
          + `<div class="gear-stats">+${formatNumber(o.points)} mastery XP each</div></div>`;
        const btns = document.createElement('div');
        btns.className = 'qty-btns';
        for (const [label, n] of [['Offer', 1], ['10', 10], ['All', Infinity]]) {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'gear-tab small';
          b.textContent = label;
          b.addEventListener('click', () => { g.feedMastery(id, o.id, n); redraw(body, render); });
          btns.appendChild(b);
        }
        row.appendChild(btns);
        list.appendChild(row);
      }
      body.appendChild(list);
      const back = document.createElement('button');
      back.type = 'button';
      back.className = 'gear-tab ench-cancel feed-back';
      back.textContent = 'Back';
      back.addEventListener('click', () => this.openMastery(id));
      body.appendChild(back);
    };
    this.openModal(`Feed ${getItem(id).name}`, render);
  }

  // ---------------- A-Worthy Monument ----------------
  // The bag and quick bar go straight to offerings without praying first.
  openOfferingShrine(itemId = null) {
    this.openMonument('items', itemId);
  }

  // Walking up to the monument has already restored health and Faith.
  openMonument(page = 'prayer', itemId = null) {
    const g = this.game;
    const prayer = { prayed: page === 'prayer', result: '' };
    const st = { pending: null, result: null }, stGoods = { pending: null, result: null };   // offers awaiting a second tap
    if (itemId && isSalvageable(itemId)) askOffer(this, st, itemId, 1);
    else if (itemId && goodsKind(itemId)) askGoods(this, stGoods, itemId, 1);
    const renderBlessings = (body) => {
      const sh = g.shrine;
      body.insertAdjacentHTML('beforeend', '<div class="modal-hint">Spend shrine points for permanent combat bonuses. Each rank costs more than the last.</div>');
      const tracks = document.createElement('div');
      tracks.className = 'gear-list shrine-tracks';
      for (const t of SHRINE_TRACK_IDS) {
        const T = SHRINE_TRACKS[t], r = sh.rank(t), cost = sh.nextCost(t), ok = sh.points >= cost;
        const row = document.createElement('div');
        row.className = 'gear-row shrine-row';
        row.innerHTML = `<div class="gear-info"><div class="gear-name"><b>${T.name}</b><span class="gear-tag mastery-tag">Rank ${r}</span></div>`
          + `<div class="gear-stats">${r ? `Now ${trackText(t, r)}` : 'Not blessed yet'} &middot; each rank ${escapeHtml(T.label)}</div>`
          + `<div class="mastery-bar"><span style="width:${Math.min(100, Math.round(sh.points / cost * 100))}%"></span></div></div>`;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'gear-tab shrine-up' + (ok ? ' active' : '');
        b.innerHTML = `Rank ${r + 1}<br><span class="${ok ? '' : 'short'}">${formatNumber(cost)} pts</span>`;
        b.disabled = !ok;
        b.addEventListener('click', () => { g.shrineRankUp(t); redraw(body, render); });
        // One rank, or every rank the points afford ("Max", shrineui.js).
        const btns = document.createElement('div');
        btns.className = 'shrine-btns';
        btns.appendChild(b);
        btns.appendChild(shrineMaxButton(g, t, () => redraw(body, render)));
        row.appendChild(btns);
        tracks.appendChild(row);
      }
      body.appendChild(tracks);
    };
    const render = (body) => {
      body.replaceChildren();
      const tabs = document.createElement('div');
      tabs.className = 'gear-tabs';
      tabs.setAttribute('role', 'group');
      tabs.setAttribute('aria-label', 'Monument activities');
      for (const [key, label] of [['prayer', 'Prayer & bones'], ['items', 'Offer items'], ['blessings', 'Blessings']]) {
        const tab = document.createElement('button');
        tab.type = 'button';
        tab.className = 'gear-tab' + (key === page ? ' active' : '');
        tab.textContent = label;
        tab.setAttribute('aria-pressed', String(key === page));
        tab.addEventListener('click', () => {
          if (key === page) return;
          page = key;
          // A previous bulk preview might include bones just used for XP.
          st.pending = stGoods.pending = null;
          st.result = stGoods.result = prayer.result = '';
          render(body);
          body.scrollTop = 0;
          body.querySelector('.gear-tabs .active')?.focus({ preventScroll: true });
        });
        tabs.appendChild(tab);
      }
      body.appendChild(tabs);
      // Pointing at a bag item must never spend it for points while praying.
      this.modal._hotItem = page === 'items' ? hot : null;
      if (page === 'prayer') return monumentPrayerSection(g, body, prayer, () => redraw(body, render));
      body.insertAdjacentHTML('beforeend', `<p class="shrine-points" role="status">Shrine points <b>${formatNumber(g.shrine.points)}</b></p>`);
      if (page === 'blessings') return renderBlessings(body);
      body.insertAdjacentHTML('beforeend', '<div class="gear-intro"><p>Offer materials, spare gear or other items for shrine points to spend on <b>Blessings</b>. Materials give a tenth of their value in points.</p></div>'
        + `<div class="modal-hint">${TAP_HINT}</div><div class="modal-hint hotkey-hint">${HOT_HINT}</div>`);
      body.insertAdjacentHTML('beforeend', '<div class="ench-head shrine-head">Offer materials</div>');
      const list = document.createElement('div');
      list.className = 'gear-list feed-list';
      const opts = g.shrineDonatables();
      if (!opts.length) list.innerHTML = '<div class="modal-hint">You carry no materials to offer. Gather some, or take them out of the bank.</div>';
      for (const o of opts) {
        const row = document.createElement('div');
        row.className = 'gear-row feed-row hot';
        row._hot = (n) => { g.donateToShrine(o.id, n); redraw(body, render); };
        row.innerHTML = `<span class="gear-ic">${itemIconSVG(o.id, 28)}</span>`
          + `<div class="gear-info"><div class="gear-name"><b>${escapeHtml(getItem(o.id).name)}</b><span class="gear-tag">x${formatNumber(o.count)}</span></div>`
          + `<div class="gear-stats">${formatNumber(o.points)} point${o.points > 1 ? 's' : ''} each (${formatNumber(o.points * o.count)} for all)</div></div>`;
        const btns = document.createElement('div');
        btns.className = 'qty-btns';
        for (const [label, n] of [['Offer', 1], ['10', 10], ['All', Infinity]]) {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'gear-tab small';
          b.textContent = label;
          b.addEventListener('click', () => { g.donateToShrine(o.id, n); redraw(body, render); });
          btns.appendChild(b);
        }
        row.appendChild(btns);
        list.appendChild(row);
      }
      body.appendChild(list);
      shrineGearSection(this, body, st, () => redraw(body, render), hot);
      shrineGoodsSection(this, body, stGoods, () => redraw(body, render), hot);
    };
    // A hotkey on a gear or goods row, or on an item in the bag (shrinehot.js).
    const hot = (id, n) => { hotOffer(this, st, stGoods, id, n); if (this.modal?.kind === 'shrine') redraw(this.el.modalBody, render); };
    this.openModal('A-Worthy Monument', render);
    this.modal.kind = 'shrine';
    // The window remembers scroll by title, but each activity has its own list.
    this.el.modalBody.scrollTop = 0;
  }

  // ---------------- Gear guide ----------------
  // Every equippable item per slot, ranked best first, with what it needs and
  // whether you already own it — so players can see which equipment is better.
  openGearGuide(slot) {
    const g = this.game;
    // The slot and style tabs you left it on (remembered: windowease.js).
    const mem = this._gearGuide || (this._gearGuide = {});
    slot ||= mem.slot || 'weapon';
    let style = mem.style || g.combatMode?.() || g.equipment.combatType();
    const render = (body) => {
      body.innerHTML = '';
      const intro = document.createElement('div');
      intro.className = 'gear-intro';
      intro.innerHTML = `<p><b>Equip best in slot</b><br>${EQUIP_BEST_RANKING} Swapping gear uses your actual upgrades and the usual carry-over rules.</p>`
        + `<p>Each slot is ranked <b>best first</b> for a fighting style (yours, to start): only the stats that style uses count, with weapons counted as damage per swing, so a fast sword can beat a slow axe. <b>★ Best in slot</b> marks the strongest compatible item, <b>★ Best you can wear now</b> the strongest one you meet the level requirements for. The green <span class="gear-up-inline">${gearMarkIcon('up')}</span> badge in your bag marks a piece Equip best would wear (for the purpose it is set to), the red <span class="gear-up-inline">${gearMarkIcon('down')}</span> one it would leave in the bag.</p>`
        + '<p>Select an item name to see where to get it in the Codex.</p>'
        + `<details><summary>What do the stats mean?</summary><ul>${STAT_HELP.map(([k, v]) => `<li><b>${k}</b>: ${v}</li>`).join('')}</ul></details>`;
      body.appendChild(intro);
      const tabs = document.createElement('div');
      tabs.className = 'gear-tabs';
      const bySlot = gearBySlot();
      for (const s of EQUIP_SLOTS) {
        if (!bySlot[s].length) continue;
        const b = document.createElement('button');
        b.className = 'gear-tab' + (s === slot ? ' active' : '');
        b.textContent = gearSlotLabel(s, g.jobClass, capitalize(s));
        b.addEventListener('click', () => { slot = mem.slot = s; render(body); });
        tabs.appendChild(b);
      }
      body.appendChild(tabs);
      // Show owned material-specific fittings alongside the base catalogue.
      const owned = new Set(Object.values(g.equipment.slots));
      for (const stack of [...g.inventory.slots, ...g.bank.items]) if (stack) owned.add(stack.id);
      let ids = [...(bySlot[slot] || []), ...[...owned].filter(id => ITEMS[id]?.fieldTemplate && ITEMS[id].equip.slot === slot)];
      const myCls = CLASS_BY_ID[g.jobClass];
      if (myCls) ids = ids.filter((id) => !getItem(id).equip.classId || getItem(id).equip.classId === myCls.id);
      if (slot === 'shield' && (g.jobClass === 'fisher' || tomeOnly(g.jobClass))) ids = ids.filter((id) => canWear(g.jobClass, id));
      if (slot === 'weapon' && myCls) {
        // A job class can only wield its own weapon type, so list just those.
        const note = document.createElement('div');
        note.className = 'modal-hint';
        note.innerHTML = `Your <b>${myCls.name}</b> can wield <b>${classWeaponNames(myCls.id)}</b>. You can sell or trade weapons for other classes.`;
        body.appendChild(note);
        ids = ids.filter((id) => { const t = getItem(id).equip?.weaponType; return t && canWield(myCls.id, t) && !sigBarred(myCls.id, id); });
      } else {
        // The style the list is ranked for: weapons only compare fairly within one,
        // and jewellery, capes and the like are worth most to the style they suit.
        const st = document.createElement('div');
        st.className = 'gear-tabs gear-styles';
        for (const k of ['melee', 'ranged', 'magic', 'dance']) {
          const b = document.createElement('button');
          b.className = 'gear-tab small' + (k === style ? ' active' : '');
          b.textContent = capitalize(k);
          b.addEventListener('click', () => { style = mem.style = k; render(body); });
          st.appendChild(b);
        }
        body.appendChild(st);
        if (slot === 'weapon') ids = ids.filter((id) => weaponStyle(id) === style);
      }
      // Ranked for the style: a weapon for its own, anything else for the style picked
      // (a Magic ring is worth little to a swordsman). The owner asked to see the best plainly.
      const styleOf = (id) => (slot === 'weapon' ? weaponStyle(id) : style);
      const score = (id) => effectiveRating(id, {}, styleOf(id));
      ids = [...ids].sort((a, b) => score(b) - score(a) || gearRating(b) - gearRating(a));
      const weapon = g.equipment.get('weapon');
      const incompatibility = (id) => {
        if (!canWear(myCls?.id, id)) return 'Not for your class';
        if (slot === 'shield' && offhandBlocked(weapon, id, g.jobClass)) return 'Doesn’t fit your weapon';
        return '';
      };
      const best = ids.find((id) => !incompatibility(id));
      const bestNow = ids.find((id) => !incompatibility(id) && meetsReq(id, g.skills).ok);
      const list = document.createElement('div');
      list.className = 'gear-list';
      const worn = g.equipment.get(slot);
      ids.forEach((id, i) => {
        const it = getItem(id);
        const req = meetsReq(id, g.skills);
        const blocked = incompatibility(id);
        const reqTxt = escapeHtml(gearLevelText(it.equip));
        let tag = '';
        if (id === worn) tag = '<span class="gear-tag worn">Wearing</span>';
        else if (g.inventory.count(id)) tag = '<span class="gear-tag own">In pack</span>';
        else if (g.bank.count(id)) tag = '<span class="gear-tag own">In bank</span>';
        if (!req.ok) tag += `<span class="gear-tag lock">Needs ${reqTxt}</span>`;
        if (blocked) tag += `<span class="gear-tag lock">${blocked}</span>`;
        if (id === best) tag += '<span class="gear-tag best">★ Best in slot</span>';
        else if (id === bestNow) tag += '<span class="gear-tag best now">★ Best you can wear now</span>';
        // Which style a piece is for (jewellery, capes, gloves, boots carry one).
        const st = it.equip.style;
        if (slot !== 'weapon' && st) tag += `<span class="gear-tag style">${capitalize(st)}</span>`;
        else if (slot !== 'weapon' && ['ring', 'amulet'].includes(slot) && !st && (it.equip.bonuses?.attack || it.equip.bonuses?.ranged || it.equip.bonuses?.magic)) tag += '<span class="gear-tag style">All styles</span>';
        const row = document.createElement('div');
        row.className = 'gear-row' + (id === worn ? ' is-worn' : '') + (req.ok && !blocked ? '' : ' locked');
        row.innerHTML = `<span class="gear-rank">#${i + 1}</span><span class="gear-ic">${itemIconSVG(id, 28)}</span>`
          + `<div class="gear-info"><div class="gear-name"><button type="button" class="gear-source-link ency-link" data-guide-item="${escapeHtml(id)}">${escapeHtml(it.name)}</button>${tag}</div>`
          + `<div class="gear-stats">${this._gearStats(id, true)}${reqTxt && req.ok ? ` · <i>req ${reqTxt}</i>` : ''}</div></div>`
          + `<span class="gear-score" title="Gear score for this style">${Math.round(score(id))}</span>`;
        list.appendChild(row);
      });
      body.appendChild(list);
      list.addEventListener('click', (event) => {
        const link = event.target.closest('[data-guide-item]');
        if (!link) return;
        openEntry(this, 'item', link.dataset.guideItem, { back: this.rememberModal(link), backLabel: 'Gear Guide' });
      });
      // Start the list at the piece you're wearing, so the next upgrades sit just above it.
      const mine = list.querySelector('.is-worn');
      if (mine) list.scrollTop = Math.max(0, mine.offsetTop - list.offsetTop - list.clientHeight / 2);
    };
    this.openModal('Gear Guide', render);
  }

  // ---------------- Skills ----------------
  renderSkills() {
    const grid = this.el.skillsGrid;
    if (!grid) return;
    if (this._panelHidden(grid)) {
      this._skillsStale = true;
      return;
    }
    this._skillsStale = false;
    if (this._skillsPanel?.grid !== grid) {
      grid.innerHTML = '';
      this._skillsPanel = this._buildSkillsGrid(grid);
    }
    const { rows, codex, trails } = this._skillsPanel;
    const g = this.game, skills = g.skills;
    const pending = pendingTrails(g);
    if (trails) setText(trails, pending ? `Hidden Trails · ${pending}` : 'Hidden Trails');
    let changedLevel = false;
    for (const row of rows) {
      const xp = skills.xp[row.id] ?? 0;
      if (xp !== row.xp) {
        const level = skills.level(row.id);
        if (level !== row.level) {
          changedLevel = true;
          row.level = level;
          setText(row.levelText, level);
          if (row.agility) row.agility.innerHTML = agilityBonusHTML(g);
          if (row.ranks) setText(row.ranks, `${Math.min(10, Math.floor(level / PERK_EVERY))}/10 perks${level >= 220 ? ' · ranked up' : ''}`);
          if (row.life) setText(row.life, `Combat: ${lifePerkText(row.id, level)}`);
          if (row.slayer) {
            const buff = slayerBuffs(level);
            setText(row.slayer, `On task: +${buff.dmg}% damage, ${buff.loot}% extra loot`);
          }
        }
        const width = `${Math.round(skillProgress(skills, row.id) * 100)}%`;
        if (row.bar.style.width !== width) row.bar.style.width = width;
        const tip = this.el.tooltip;
        if (this._tipOwner === row.cell && tip && !tip.classList.contains('hidden')
          && Math.floor(row.xp) !== Math.floor(xp)) tip.innerHTML = row.cell._tipGet();
        row.xp = xp;
      }
    }
    if (changedLevel && this.el.skillsTotal) {
      const total = this.el.skillsTotal;
      total.innerHTML = this._skillsBanner(rows);
      const brief = total.parentElement?.querySelector?.('.skill-brief');
      if (brief) setText(brief, 'Total level ' + formatNumber(g.skills.totalLevel()));
      this._skillsPanel.focusLabel = total.querySelector('.sk-focus-label');
      this._skillsPanel.focusTime = total.querySelector('.sk-focus-time');
    }
    this._renderSkillBonuses();
    this._renderSkillPace();
    if (codex) {
      const L = g.learning, dailyReady = !L.dailyDone(g.todayKey());
      const mastered = L.masteredCount();
      const sig = `${L.level}|${dailyReady}|${mastered}`;
      if (sig !== codex._sig) {
        codex._sig = sig;
        codex.classList.toggle('daily', dailyReady);
        codex.innerHTML = `<b>${inlineIcon(itemIconSVG('arcane_tome', 18))} Knowledge Codex · Wisdom ${L.level}${dailyReady ? ' · ✨ daily revision ready' : ''}</b><span>Study topics to master them: ${mastered}/${TOPICS.length} cards collected</span>`;
      }
    }
    this.renderAlignment();
  }

  /** Training modifiers can change without an XP drop or level-up. */
  _renderSkillBonuses() {
    const g = this.game, hour = g.gameHour();
    if (this._skillsPanel.focusTime) {
      const timer = focusTimer(g);
      setText(this._skillsPanel.focusLabel, timer.label);
      setText(this._skillsPanel.focusTime, timer.time);
    }
    for (const row of this._skillsPanel.rows) {
      if (!row.bonus) continue;
      updateTrainingXp(row, g, hour);
      const lit = row.bonuses.golden > 1;
      if (row.golden && lit !== row.lit) {
        row.lit = lit;
        row.golden.classList.toggle('on', lit);
        setText(row.golden, `Golden hours${lit ? ' now' : ''} · ${windowLabel(row.id)}`);
      }
    }
  }

  /** Read the HUD's rolling XP history, including when the HUD itself is off.
   *  Let rates decay while this sheet is open even if the player stops. */
  _renderSkillPace() {
    if (!this._skillsPanel) return;
    const now = this.game.playMs ?? gameNow();
    this._nextSkillPace = now + 15000;
    for (const row of this._skillsPanel.rows) {
      const rate = this.xpHud?.track?.ratePerHour(row.id, now);
      const next = skillXpToNext(this.game.skills, row.id);
      const progress = next > 0 ? `${hudNumber(next)} XP to next` : 'Max level';
      setText(row.pace, rate ? `${progress} · ${hudNumber(rate)} XP/h` : progress);
    }
  }

  /** The Skills tab's petrol summary (sidepanelviews.css): total level, how
   *  many skills, and the fighting perks earned so far (one every PERK_EVERY
   *  levels, ten a skill) with a mint meter. */
  _skillsBanner(rows) {
    const ranked = rows.filter((row) => row.ranks);
    const perks = ranked.reduce((n, row) => n + Math.min(10, Math.floor(row.level / PERK_EVERY)), 0), most = ranked.length * 10;
    const pct = most ? Math.round((perks / most) * 100) : 0;
    return `<span class="sk-art">${tabIconSVG('skills', 44)}</span>`
      + `<span class="sk-main"><span class="sk-label">Total level</span><b class="sk-count">${formatNumber(this.game.skills.totalLevel())}</b></span>`
      + `<span class="sk-stats"><span>Skills <b>${rows.length}</b></span><span>Perks <b>${perks} / ${most}</b></span></span>`
      + `<span class="sk-meter" role="img" aria-label="Fighting perks: ${perks} of ${most}" title="A fighting perk every ${PERK_EVERY} levels"><i style="width:${pct}%"></i></span>`
      + `<span class="sk-focus">${playIconHTML('ui-focus', 18)}Focus <span class="sk-focus-label"></span> <b class="sk-focus-time"></b></span>`;
  }

  /** Mount the Skills controls once so ticks keep their focus and tooltip. */
  _buildSkillsGrid(grid) {
    this._initSkillJumps(grid);
    const controls = grid.closest('.panel-view')?.querySelector('[data-list-controls="skills"]');
    if (controls) {
      const details = document.createElement('button');
      details.type = 'button';
      details.className = 'skill-details-toggle';
      details.setAttribute('aria-controls', 'skills-grid');
      const show = (expanded) => {
        setAttr(details, 'aria-expanded', expanded);
        setText(details, expanded ? 'Compact' : 'Details');
        grid.classList.toggle('skill-expanded', expanded);
      };
      show(!!this._collapse?.skillDetails);
      details.addEventListener('click', () => {
        this._collapse.skillDetails = !this._collapse.skillDetails;
        show(this._collapse.skillDetails);
        this._saveCollapse();
      });
      controls.appendChild(details);
    }
    // One labelled row per skill (icon, name, what it's for, level), grouped
    // into Combat / Gathering / Production / Other. The skills come first; the
    // perk and Resources links follow as one row of small chips under them
    // (as big cards on top they pushed the skills below the fold).
    const links = document.createElement('div');
    links.className = 'skill-links';
    const perkBtn = document.createElement('button');
    perkBtn.className = 'perks-open';
    perkBtn.title = 'A new perk every 20 levels in a fighting skill';
    perkBtn.innerHTML = '<b>Passive perks</b>';
    perkBtn.addEventListener('click', () => this.openPerks());
    links.appendChild(perkBtn);
    // Life skill perks: every life skill level adds a little to your fighting.
    const lifeBtn = document.createElement('button');
    lifeBtn.className = 'perks-open life-perks-open';
    lifeBtn.title = 'Every life skill level makes your fighter stronger';
    lifeBtn.innerHTML = '<b>Life skill perks</b>';
    lifeBtn.addEventListener('click', () => this.openLifePerks());
    links.appendChild(lifeBtn);
    const activities = document.createElement('button');
    activities.className = 'perks-open life-perks-open';
    activities.innerHTML = '<b>Activities</b>';
    activities.addEventListener('click', () => openLifePlay(this));
    links.appendChild(activities);
    const trailsBtn = document.createElement('button');
    trailsBtn.className = 'perks-open life-perks-open';
    const trails = document.createElement('b');
    trailsBtn.appendChild(trails);
    trailsBtn.addEventListener('click', () => openTrails(this));
    links.appendChild(trailsBtn);
    const awakenBtn = document.createElement('button');
    awakenBtn.className = 'perks-open life-perks-open';
    awakenBtn.innerHTML = '<b>Class awakening</b>';
    awakenBtn.addEventListener('click', () => openAwakenings(this));
    links.appendChild(awakenBtn);
    // Resources: where every material comes from and what it goes into.
    const resBtn = document.createElement('button');
    resBtn.className = 'perks-open resources-open';
    resBtn.title = 'Where every material comes from, and what it makes';
    resBtn.innerHTML = '<b>Resources</b>';
    resBtn.addEventListener('click', () => this.openSkillGuide(null));
    links.appendChild(resBtn);
    // Study: the Knowledge Codex, with Wisdom level and topic mastery (switched
    // off for now: see LEARNING_ENABLED in config.js).
    let codex = null;
    if (LEARNING_ENABLED) {
      codex = document.createElement('button');
      codex.className = 'perks-open codex-open';
      codex.addEventListener('click', () => this.openCodex());
      links.appendChild(codex);
    }
    const rows = [];
    for (const grp of SKILL_GROUPS) {
      const head = document.createElement('h3');
      head.className = 'skill-group';
      head.id = `skills-group-${grp.id}`;
      head.dataset.filterHeading = grp.id;
      head.tabIndex = -1;
      head.textContent = grp.name;
      grid.appendChild(head);
      for (const sk of SKILLS.filter((x) => x.group === grp.id && !x.hidden)) {
        const hasGuide = !!SKILL_GUIDES[sk.id];
        const cell = document.createElement(hasGuide ? 'button' : 'div');
        cell.className = 'skill-cell';
        cell.dataset.skillHover = '';
        cell.dataset.search = `${sk.name} ${sk.desc || ''}`;
        if (sk.id === 'agility') cell.dataset.search += ' obstacle XP movement speed attack speed casting speed dance dodge';
        cell.dataset.group = grp.id;
        cell.dataset.skill = sk.id;
        const lifeSkill = sk.group !== 'combat';
        // A card: the painted icon in a tile, the name and a level pill, the
        // description on one line, the perks as small pills and a mint XP bar
        // (the bar sits in its own track, so its width is the level's share).
        const tags = (PERK_SKILLS.includes(sk.id) ? '<span class="skill-perks perk-ranks"></span>' : '') +
          (LIFE_PERKS[sk.id] ? '<span class="skill-perks life life-perk"></span>' : '') +
          (sk.id === 'slayer' ? '<span class="skill-perks life slayer-perk"></span>' : '') +
          (SKILL_HOURS[sk.id] ? '<span class="skill-perks golden"></span>' : '');
        cell.innerHTML =
          `<span class="skill-icon">${skillIconSVG(sk.id, 44)}</span>` +
          `<span class="skill-text"><b class="skill-name">${sk.name}</b><span class="skill-desc">${sk.id === 'agility' ? 'Bonuses at your current level' : sk.desc || ''}</span>` +
          (tags ? `<span class="skill-tags">${tags}</span>` : '') +
          '<span class="skill-pace"></span><span class="skill-xp" aria-hidden="true"><span class="xp-bar"></span></span></span>' +
          '<span class="skill-lvl"><span class="skill-level-label">Lvl</span><span class="cur"></span></span>' +
          (sk.id === 'agility' ? '<span class="agility-bonuses"></span>' : '') +
          (lifeSkill ? '<span class="sk-bonus"></span>' : '');
        const q = (selector) => cell.querySelector(selector);
        rows.push({
          id: sk.id, cell, xp: null, level: null, lit: null,
          levelText: q('.cur'), bar: q('.xp-bar'), pace: q('.skill-pace'), ranks: q('.perk-ranks'),
          life: q('.life-perk'), slayer: q('.slayer-perk'), golden: q('.golden'),
          agility: sk.id === 'agility' ? q('.agility-bonuses') : null,
          bonus: lifeSkill ? q('.sk-bonus') : null,
        });
        this._tip(cell, () => {
          const skills = this.game.skills;
          const lvl = skills.level(sk.id), xp = skills.xp[sk.id] ?? 0;
          const toNext = skillXpToNext(skills, sk.id);
          // The card cuts the description to one line, so the tip has it whole.
          return `<b>${sk.name}</b> &mdash; level ${lvl}${sk.desc ? `<br><span class="item-tip-examine">${sk.desc}</span>` : ''}<br>XP: ${formatNumber(Math.floor(xp))}<br>` +
            (toNext > 0 ? `Next level: ${formatNumber(toNext)} xp` : 'Maxed!') + this._lifePerkTip(sk.id, lvl) + this._slayerTip(sk.id, lvl)
            + (sk.id === 'agility' ? agilityBonusHTML(this.game, true) : '');
        });
        // Every skill opens a guide: what you can gather, make or unlock, and where.
        if (hasGuide) {
          cell.type = 'button';
          cell.classList.add('has-guide');
          cell.addEventListener('click', () => this.openSkillGuide(sk.id));
        }
        grid.appendChild(cell);
      }
    }
    grid.appendChild(links);
    this._filterPanelList('skills', grid, '.skill-cell', SKILL_GROUPS.map(({ id, name }) => [id, name]));
    return { grid, rows, codex, trails };
  }

  _initSkillJumps(grid) {
    const nav = this.el.skillsJump;
    if (!nav || nav.childElementCount) return;
    const panel = grid.closest('#panel-body');
    // The pill of the group in view is marked with aria-current:
    // set on a tap, and kept up to date as the list scrolls under the pinned row.
    const buttons = [];
    const mark = (group) => {
      for (const b of buttons) { if (b.dataset.group === group) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }
    };
    for (const { id, name } of SKILL_GROUPS) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = name;
      button.dataset.group = id;
      button.addEventListener('click', () => {
        const heading = grid.querySelector(`#skills-group-${id}`);
        if (!heading || !panel) return;
        panel.scrollTop += heading.getBoundingClientRect().top - nav.getBoundingClientRect().bottom - 6;
        heading.focus({ preventScroll: true });
        mark(id);
      });
      nav.appendChild(button);
      buttons.push(button);
    }
    mark(SKILL_GROUPS[0].id);
    let queued = false;
    panel?.addEventListener?.('scroll', () => {
      if (queued || !nav.offsetParent) return;   // only while the Skills list shows
      queued = true;
      requestGameFrame(() => {
        queued = false;
        // The last heading above the row's foot; at the very end of the list,
        // the last one in sight (the final group may never reach the top).
        const line = nav.getBoundingClientRect().bottom + 8, foot = panel.getBoundingClientRect().bottom;
        const end = panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 2;
        let current = SKILL_GROUPS[0].id;
        for (const { id } of SKILL_GROUPS) {
          const top = grid.querySelector(`#skills-group-${id}`)?.getBoundingClientRect().top;
          if (top !== undefined && (top <= line || (end && top < foot))) current = id;
        }
        mark(current);
      });
    }, { passive: true });
  }

  /** A skill's guide (skillguideui.js): every node or recipe with its level,
   *  XP, inputs and outputs and where to go; for a fighting skill its perks,
   *  gear and training spots. With no skill, the Resources index. */
  openSkillGuide(skill, opts) {
    openGuide(this, skill, opts);
  }

  openFishingTackle(obj, opts) {
    openFishingTackle(this, obj, opts);
  }

  /** The Knowledge Codex: Wisdom level, subject perks, your title, and a card
   *  per topic (learning objective), each with a Study button. */
  openCodex() {
    const g = this.game, L = g.learning;
    const render = (body) => {
      body.innerHTML = '';
      const lvl = L.level, left = L.xpToNext;
      const head = document.createElement('div');
      head.className = 'codex-head';
      head.innerHTML = `<span class="codex-head-art">${playIconHTML('item-codex_quill', 38)}</span><div class="codex-wis"><b>Wisdom ${lvl}</b><span>${formatNumber(Math.floor(L.xp))} xp · ${left > 0 ? formatNumber(left) + ' to next level' : 'maxed'}</span>` +
        `<div class="codex-bar"><i style="width:${Math.round(L.levelProgress * 100)}%"></i></div></div>`;
      const mixed = document.createElement('button');
      mixed.className = 'wm-go'; mixed.textContent = 'Mixed revision';
      // Knowledge Strikes switch: boss specials pause for a question you can answer to interrupt them.
      const ks = document.createElement('button');
      ks.className = 'sg-auto codex-ks' + (g.knowledgeStrikes ? ' on' : '');
      ks.setAttribute('role', 'switch');
      ks.setAttribute('aria-label', 'Knowledge Strikes');
      ks.setAttribute('aria-checked', String(g.knowledgeStrikes));
      ks.innerHTML = `<span class="ab-switch" aria-hidden="true"><i></i></span><span><b>Knowledge Strikes</b> ${g.knowledgeStrikes ? 'On' : 'Off'}: answer a question to interrupt a boss's special move</span>`;
      ks.addEventListener('click', () => {
        g.knowledgeStrikes = !g.knowledgeStrikes;
        const hadFocus = document.activeElement === ks;
        render(body);
        if (hadFocus) body.querySelector('.codex-ks').focus({ preventScroll: true });
      });
      mixed.addEventListener('click', () => this.openStudy({}));
      head.appendChild(mixed);
      body.appendChild(head);
      // Daily revision and mistake bounties.
      const habits = document.createElement('div');
      habits.className = 'codex-habits';
      const done = L.dailyDone(g.todayKey());
      const daily = document.createElement('button');
      daily.className = 'wm-go' + (done ? ' ride' : '');
      daily.innerHTML = done ? `Daily done · ${inlineIcon(skillIconSVG('firemaking', 16))} ${L.daily.streak}-day streak` : `${playIconHTML('ui-daily', 18)} Daily revision (${DAILY_COUNT} questions)${L.daily.streak ? ` · ${inlineIcon(skillIconSVG('firemaking', 16))} ${L.daily.streak}` : ''}`;
      daily.disabled = done;
      daily.addEventListener('click', () => this.openStudy({ queue: L.dailySet(), daily: true }));
      habits.appendChild(daily);
      if (L.mistakes.length) {
        const mb = document.createElement('button');
        mb.className = 'wm-go bounty';
        mb.innerHTML = `${playIconHTML('ui-bounty', 18)} Mistake bounties (${L.mistakes.length}): double XP`;
        mb.addEventListener('click', () => this.openStudy({ mistakes: true }));
        habits.appendChild(mb);
      }
      const rc = document.createElement('button');
      rc.className = 'wm-go ride';
      rc.innerHTML = `${playIconHTML('ui-report', 18)} Report card`;
      rc.addEventListener('click', () => this.openReport());
      habits.appendChild(rc);
      body.appendChild(habits);
      body.appendChild(ks);
      // Perks earned from each subject, and the title picker.
      const perks = L.perks();
      const perkVal = { econ: `${Math.round(perks.shop * 100)}% better shop prices`, math: `+${Math.round(perks.crit * 100)}% crit chance`, english: `+${Math.round(perks.dmg * 100)}% damage` };
      const pk = document.createElement('div');
      pk.className = 'codex-perks';
      pk.innerHTML = SUBJECTS.map((sb) => `<span style="--sc:${sb.color}" title="${sb.perkDesc}"><b>${sb.perk}</b> ${L.masteredIn(sb.id) ? perkVal[sb.id] : `master ${/^[AEIOU]/.test(sb.name) ? 'an' : 'a'} ${sb.name} topic to unlock`}</span>`).join('');
      body.appendChild(pk);
      const titles = L.titles();
      if (titles.length) {
        const tl = document.createElement('label');
        tl.className = 'codex-title';
        tl.innerHTML = 'Title shown above your name: ';
        const sel = document.createElement('select');
        sel.innerHTML = '<option value="">None</option>' + titles.map((t) => `<option value="${t.id}"${L.title === t.id ? ' selected' : ''}>${t.title}</option>`).join('');
        sel.addEventListener('change', () => { L.title = sel.value || null; g.bus.emit('learning'); });
        tl.appendChild(sel);
        body.appendChild(tl);
      }
      for (const sb of SUBJECTS) {
        const h = document.createElement('div');
        h.className = 'skill-group codex-subject';
        h.innerHTML = `${sb.name} <small>${L.masteredIn(sb.id)}/${TOPICS.filter((t) => t.subject === sb.id).length} mastered</small>`;
        body.appendChild(h);
        if (sb.id === 'econ') {
          // Learn by doing: run a chicken rice stall for five days.
          const hk = document.createElement('button');
          hk.className = 'perks-open hawker-open';
          hk.innerHTML = `<b>${inlineIcon(skillIconSVG('cooking', 18))} Run a hawker stall</b><span>Set prices for five days of news, see demand and supply at work${L.hawker.best ? ` · best $${L.hawker.best.toFixed(2)}` : ''}</span>`;
          hk.addEventListener('click', () => this.openHawker());
          body.appendChild(hk);
        }
        const grid = document.createElement('div');
        grid.className = 'codex-grid';
        for (const t of TOPICS.filter((x) => x.subject === sb.id)) {
          const done = L.isMastered(t.id), prog = L.progress(t.id), st = L.topics[t.id];
          const card = document.createElement('div');
          card.className = 'codex-card' + (done ? ' mastered' : '');
          card.style.setProperty('--sc', sb.color);
          card.innerHTML = `<div class="cc-icon">${playIconHTML(done ? KNOWLEDGE_SUBJECT_ART[sb.id] : 'ui-lock', 28)}</div><b>${t.name}</b>` +
            (done ? `<span class="cc-title">« ${t.title} »</span>` : `<div class="codex-bar"><i style="width:${Math.round(prog * 100)}%"></i></div>`) +
            `<span class="cc-desc">${t.desc}</span>` +
            `<span class="cc-stat">${st ? `${st.correct} right · ${st.wrong} wrong` : 'Not started'}</span>`;
          const b = document.createElement('button');
          b.className = 'wm-go'; b.textContent = done ? 'Revise' : 'Study';
          b.addEventListener('click', () => this.openStudy({ topic: t.id }));
          card.appendChild(b);
          grid.appendChild(card);
        }
        body.appendChild(grid);
      }
    };
    this.openModal('Knowledge Codex', render);
    this.modal.kind = 'codex';
  }

  /** The learning report card: mastery per learning objective, to copy,
   *  download or print and hand in through the LMS. Teachers can paste a
   *  report back in to check its code. */
  openReport() {
    const g = this.game;
    const rep = buildReport(g.learning, { name: g.player.name });
    const render = (body) => {
      body.innerHTML = '';
      const t = rep.totals;
      const head = document.createElement('div');
      head.className = 'rc-head';
      head.innerHTML = `<b>${escapeHtml(g.player.name)}</b><span>Wisdom ${t.wisdom} · ${t.mastered}/${t.topics} topics mastered · ${t.answered} questions${t.accuracy !== null ? ` · ${t.accuracy}% correct` : ''}</span>` +
        `<span>Daily streak ${t.streak} (best ${t.bestStreak}) · ${t.openMistakes} mistakes to revisit · check code <code>${rep.code}</code></span>`;
      body.appendChild(head);
      const table = document.createElement('table');
      table.className = 'rc-table';
      table.innerHTML = '<thead><tr><th>Learning objective</th><th>Mastery</th><th>Right</th><th>Wrong</th></tr></thead>';
      const tb = document.createElement('tbody');
      for (const sb of SUBJECTS) {
        tb.insertAdjacentHTML('beforeend', `<tr class="rc-sub"><td colspan="4" style="--sc:${sb.color}">${sb.name}</td></tr>`);
        for (const r of rep.rows.filter((x) => x.subject === sb.id)) {
          tb.insertAdjacentHTML('beforeend', `<tr><td>${r.topic}</td><td>${r.mastered ? '<b class="rc-m">Mastered</b>' : `${r.mastery}%`}</td><td>${r.correct}</td><td>${r.wrong}</td></tr>`);
        }
      }
      table.appendChild(tb);
      body.appendChild(table);
      const row = document.createElement('div');
      row.className = 'study-row rc-actions';
      const btn = (label, fn, cls = '') => { const b = document.createElement('button'); b.className = 'wm-go ' + cls; b.textContent = label; b.addEventListener('click', fn); row.appendChild(b); return b; };
      const copy = btn('Copy', async () => {
        try { await navigator.clipboard.writeText(rep.text); copy.textContent = 'Copied!'; } catch { copy.textContent = 'Copy failed: use Download'; }
      });
      btn('Download', () => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([rep.text], { type: 'text/plain' }));
        a.download = `a-worthy-adventure-report-${String(g.player.name).replace(/[^a-z0-9]+/gi, '_')}.txt`;
        a.click();
        setGameTimeout(() => URL.revokeObjectURL(a.href), 2000);
      });
      btn('Print / PDF', async () => {
        const w = window.open('', '_blank');
        if (!w) return;
        w.document.title = 'A-Worthy Adventure learning report';
        const pre = w.document.createElement('pre');
        pre.style.cssText = 'font:14px/1.5 Nunito,system-ui,sans-serif;white-space:pre-wrap;padding:24px';
        pre.textContent = rep.text;
        w.document.body.appendChild(pre);
        // An about:blank popup can defer its own font requests until it is painted.
        try {
          const fontUrl = new URL('assets/fonts/nunito-latin-wght-normal.woff2', document.baseURI);
          const response = await fetch(fontUrl, { signal: AbortSignal.timeout?.(3000) });
          if (response.ok && !w.closed) {
            const face = new w.FontFace('Nunito', await response.arrayBuffer(), { weight: '200 1000' });
            w.document.fonts.add(await face.load());
          }
        } catch { /* The report can still print if the font request fails. */ }
        if (!w.closed) w.print();
      }, 'ride');
      body.appendChild(row);
      body.insertAdjacentHTML('beforeend', '<div class="modal-hint">Hand this in through your LMS (paste it into an assignment, or upload the downloaded file).</div>');
      // Teacher check: paste a report to see whether it was edited.
      const det = document.createElement('details');
      det.className = 'rc-verify';
      det.innerHTML = '<summary>Teachers: check a report</summary><textarea rows="5" placeholder="Paste a report here"></textarea><div class="rc-result"></div>';
      const ta = det.querySelector('textarea'), out = det.querySelector('.rc-result');
      ta.addEventListener('input', () => {
        const v = ta.value.trim();
        out.textContent = !v ? '' : verifyReport(v) ? '✓ The check code matches: this report has not been edited.' : '✗ The check code does not match: the report was changed or is incomplete.';
        out.className = 'rc-result ' + (v && verifyReport(v) ? 'ok' : 'no');
      });
      body.appendChild(det);
    };
    this.openModal('Learning report card', render);
    this.modal.kind = 'report';
  }

  /** The hawker stall simulation: five days of setting a price and cooking
   *  plates, each day's news shifting demand or cost, with a debrief after each. */
  openHawker() {
    const g = this.game;
    const run = Hawker.newRun();
    let price = 4, cooked = 50, last = null, reward = null;
    const money = (v) => `${v < 0 ? '−' : ''}$${Math.abs(v).toFixed(2)}`;
    // A small demand-curve chart: your price and the best price on today's curve.
    const chart = (res) => {
      const p = Hawker.params(res.event);
      const W = 260, H = 150, qMax = 200, pMax = 12;
      const X = (q) => 30 + (q / qMax) * (W - 40), Y = (pr) => H - 22 - (pr / pMax) * (H - 32);
      const pt = (q, pr, col, label) => `<circle cx="${X(q)}" cy="${Y(pr)}" r="5" fill="${col}" stroke="#22304A" stroke-width="1.5"/>` +
        `<text x="${X(q) + 8}" y="${Y(pr) + 4}" font-size="10" font-weight="800" fill="#22304A">${label}</text>`;
      return `<svg class="hk-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Demand curve for the day">` +
        `<line x1="30" y1="${H - 22}" x2="${W - 8}" y2="${H - 22}" stroke="#22304A"/><line x1="30" y1="8" x2="30" y2="${H - 22}" stroke="#22304A"/>` +
        `<text x="${W - 8}" y="${H - 8}" font-size="9" text-anchor="end" fill="#625d54">plates wanted</text>` +
        `<text x="34" y="14" font-size="9" fill="#625d54">price ($)</text>` +
        `<line x1="${X(0)}" y1="${Y(Math.min(pMax, p.a / p.b))}" x2="${X(Math.min(qMax, p.a))}" y2="${Y(Math.max(0, (p.a - Math.min(qMax, p.a)) / p.b))}" stroke="#e0a03a" stroke-width="3"/>` +
        `<text x="${X(Math.min(qMax, p.a)) - 4}" y="${Y(0) - 6}" font-size="10" font-weight="900" fill="#b07a1a" text-anchor="end">Demand</text>` +
        pt(res.best.wanted, res.best.price, '#5fbf5f', 'best') + pt(res.wanted, res.price, '#e05a3a', 'you') + `</svg>`;
    };
    const render = (body) => {
      body.innerHTML = '';
      const done = run.day >= Hawker.DAYS && !last;
      if (done) {
        const sum = Hawker.summary(run);
        reward ||= g.finishHawker(sum);
        body.innerHTML = `<div class="study-summary"><b>Stall closed for the week!</b>` +
          `<span>Your profit: <b>${money(sum.profit)}</b> · best possible: ${money(sum.best)} (${Math.round(sum.score * 100)}%)</span>` +
          `<span>+${reward.xp} Wisdom xp${reward.coins ? ` · +${reward.coins} coins` : ' · coins are paid on your first week each day'}${reward.record ? ' · new record!' : ''}</span></div>` +
          `<div class="hk-table">${run.results.map((r, i) => `<span>Day ${i + 1}: ${Hawker.EVENT_BY_ID[r.event].news}</span><b class="${r.profit < 0 ? 'neg' : ''}">${money(r.profit)}</b>`).join('')}</div>`;
        const row = document.createElement('div'); row.className = 'study-row';
        const again = document.createElement('button'); again.className = 'wm-go'; again.textContent = 'Play another week';
        again.addEventListener('click', () => this.openHawker());
        const back = document.createElement('button'); back.className = 'wm-go ride'; back.textContent = 'Back to Codex';
        back.addEventListener('click', () => this.openCodex());
        row.append(back, again); body.appendChild(row);
        return;
      }
      if (last) {
        // Debrief: what happened, which curve moved, and the best you could have done.
        const r = last, ev = Hawker.EVENT_BY_ID[r.event];
        body.innerHTML = `<div class="hk-day">Day ${run.day} of ${Hawker.DAYS} · results</div>` +
          `<div class="hk-results"><div class="hk-nums">` +
          `<span>Price</span><b>${money(r.price)}</b><span>Customers wanting a plate</span><b>${r.wanted}</b>` +
          `<span>Plates cooked</span><b>${r.cooked}</b><span>Plates sold</span><b>${r.sold}</b>` +
          (r.unsold ? `<span>Wasted</span><b class="neg">${r.unsold}</b>` : '') + (r.missed ? `<span>Turned away</span><b class="neg">${r.missed}</b>` : '') +
          `<span>Revenue</span><b>${money(r.revenue)}</b><span>Costs (plates + rent)</span><b>${money(r.cost)}</b>` +
          `<span>Profit</span><b class="${r.profit < 0 ? 'neg' : 'pos'}">${money(r.profit)}</b></div>${chart(r)}</div>` +
          `<div class="study-fb ok"><b>The economics:</b> ${ev.why}<div class="study-why">Best today: charge ${money(r.best.price)} and cook ${r.best.cooked} plates for ${money(r.best.profit)} profit.</div></div>`;
        const row = document.createElement('div'); row.className = 'study-row';
        const nx = document.createElement('button'); nx.className = 'wm-go';
        nx.textContent = run.day >= Hawker.DAYS ? 'Close the stall' : 'Next day';
        nx.addEventListener('click', () => { last = null; render(body); });
        row.appendChild(nx); body.appendChild(row);
        return;
      }
      // Plan the day: read the news, then set price and plates.
      const ev = Hawker.EVENT_BY_ID[run.events[run.day]], p = Hawker.params(ev.id);
      body.innerHTML = `<div class="hk-day">Day ${run.day + 1} of ${Hawker.DAYS}</div>` +
        `<div class="hk-news"><b>📰 Today's news</b><span></span></div>` +
        `<div class="hk-facts">Each plate costs <b>${money(p.cost)}</b> to make · stall rent <b>${money(p.rent)}</b> a day · unsold plates are wasted</div>` +
        `<label class="hk-slider">Price per plate <b class="hk-pv">${money(price)}</b><input type="range" min="1" max="12" step="0.1" value="${price}" class="hk-price"></label>` +
        `<label class="hk-slider">Plates to cook <b class="hk-cv">${cooked}</b><input type="range" min="0" max="200" step="1" value="${cooked}" class="hk-cooked"></label>`;
      body.querySelector('.hk-news span').textContent = ev.news;
      const pi = body.querySelector('.hk-price'), ci = body.querySelector('.hk-cooked');
      pi.addEventListener('input', () => { price = Number(pi.value); body.querySelector('.hk-pv').textContent = money(price); });
      ci.addEventListener('input', () => { cooked = Number(ci.value); body.querySelector('.hk-cv').textContent = cooked; });
      const row = document.createElement('div'); row.className = 'study-row';
      const go = document.createElement('button'); go.className = 'wm-go'; go.textContent = 'Open the stall';
      go.addEventListener('click', () => { last = Hawker.playDay(run, price, cooked); render(body); });
      row.appendChild(go); body.appendChild(row);
    };
    this.openModal('Hawker stall: chicken rice', render);
    this.modal.kind = 'hawker';
  }

  /** Knowledge Strike: a boss is winding up its special. A question card drops
   *  in over the fight (the game keeps running) with a countdown bar. */
  showKnowledgeStrike(q, ms, npc) {
    if (typeof document === 'undefined') return;
    let el = this.el.ks;
    if (!el) { el = this.el.ks = document.createElement('div'); el.id = 'ks-card'; document.body.appendChild(el); }
    clearGameTimer(this._ksHide);
    const t = TOPIC_BY_ID[q.topic], sb = SUBJECT_BY_ID[t.subject];
    const order = q.answers.map((_, i) => i).sort(() => Math.random() - 0.5);
    el.style.setProperty('--sc', sb.color);
    el.className = 'show';
    el.innerHTML = `<div class="ks-head"><b>${playIconHTML('spell-radiance_strike', 20)} Knowledge Strike!</b><span>${npc.name} is charging · ${playIconHTML(KNOWLEDGE_SUBJECT_ART[sb.id], 18)} ${t.name}</span></div>` +
      `<div class="ks-q"></div><div class="ks-answers"></div><div class="ks-timer"><i style="animation-duration:${ms}ms"></i></div>`;
    el.querySelector('.ks-q').textContent = q.q;
    const list = el.querySelector('.ks-answers');
    order.forEach((ai, n) => {
      const b = document.createElement('button');
      b.className = 'study-ans'; b.dataset.ai = ai;
      b.innerHTML = `<i>${'ABCD'[n]}</i><span></span>`;
      b.querySelector('span').textContent = q.answers[ai];
      b.addEventListener('click', () => { if (ai !== 0) b.classList.add('wrong'); this.game.answerKnowledgeStrike(ai === 0); });
      list.appendChild(b);
    });
  }

  hideKnowledgeStrike(correct, q) {
    const el = this.el.ks;
    if (!el) return;
    if (correct === null) { el.className = ''; return; }
    // Show the right answer and the explanation for a moment, then slide away.
    for (const b of el.querySelectorAll('.study-ans')) {
      b.disabled = true;
      if (b.dataset.ai === '0') b.classList.add('right');
    }
    el.querySelector('.ks-timer')?.remove();
    const fb = document.createElement('div');
    fb.className = 'study-fb ' + (correct ? 'ok' : 'no');
    fb.innerHTML = `<b>${correct ? 'Interrupted!' : 'The special lands!'}</b> `;
    fb.appendChild(document.createTextNode(q.why));
    el.appendChild(fb);
    clearGameTimer(this._ksHide);
    this._ksHide = setGameTimeout(() => { el.className = ''; }, correct ? 2200 : 3800);
  }

  /** A study session: one multiple-choice question at a time from a topic (or
   *  mixed), with the explanation after each answer. */
  openStudy(opts) {
    const g = this.game, L = g.learning;
    let q = null, order = null, picked = null, result = null, streak = 0, answered = 0, right = 0, idx = 0, reward = null;
    const next = () => {
      // A fixed set (the daily revision), your open bounties, or a free pick.
      q = opts.queue ? opts.queue[idx++] || null : opts.mistakes ? (L.mistakes.length ? L.pick({ ids: L.mistakes }) : null) : L.pick(opts);
      picked = null; result = null;
      if (!q && opts.daily && !reward) reward = g.finishDaily() || { streak: L.daily.streak, coins: 0 };
      order = q ? q.answers.map((_, i) => i).sort(() => Math.random() - 0.5) : [];
    };
    next();
    const render = (body) => {
      body.innerHTML = '';
      if (!q) {
        // End of a daily set or of the bounty list: a short summary.
        const sum = document.createElement('div');
        sum.className = 'study-summary';
        sum.innerHTML = opts.daily ? `<b>Daily revision done!</b><span>${right}/${answered} right · ${inlineIcon(skillIconSVG('firemaking', 16))} ${reward.streak}-day streak${reward.coins ? ` · +${reward.coins} coins` : ''}</span><span>Come back tomorrow to keep the streak going.</span>`
          : opts.mistakes ? `<b>All mistake bounties cleared!</b><span>${right}/${answered} right this session.</span>`
          : '<b>No questions here yet.</b>';
        body.appendChild(sum);
        const back = document.createElement('button');
        back.className = 'wm-go'; back.textContent = 'Back to Codex';
        back.addEventListener('click', () => this.openCodex());
        body.appendChild(back);
        return;
      }
      const t = TOPIC_BY_ID[q.topic], sb = SUBJECT_BY_ID[t.subject];
      const top = document.createElement('div');
      top.className = 'study-top';
      top.style.setProperty('--sc', sb.color);
      const prog = Math.round(L.progress(t.id) * 100);
      top.innerHTML = `<span class="study-topic">${playIconHTML(KNOWLEDGE_SUBJECT_ART[sb.id], 20)} ${sb.name} · ${t.name}</span>` +
        `<span class="study-meta">${opts.queue ? `Question ${idx} of ${opts.queue.length} · ` : ''}${L.isMastered(t.id) ? 'Mastered ✓' : `Mastery ${prog}%`} · ${right}/${answered} this session${streak >= 3 ? ` · 🔥 ${streak} in a row` : ''}</span>`;
      body.appendChild(top);
      const qe = document.createElement('div');
      qe.className = 'study-q'; qe.textContent = q.q;
      body.appendChild(qe);
      const list = document.createElement('div');
      list.className = 'study-answers';
      order.forEach((ai, n) => {
        const b = document.createElement('button');
        b.className = 'study-ans';
        b.innerHTML = `<i>${'ABCD'[n]}</i><span></span>`;
        b.querySelector('span').textContent = q.answers[ai];
        if (picked !== null) {
          b.disabled = true;
          if (ai === 0) b.classList.add('right');
          else if (ai === picked) b.classList.add('wrong');
        } else {
          b.addEventListener('click', () => {
            picked = ai;
            result = g.studyAnswer(q, ai === 0);
            answered++;
            if (ai === 0) { right++; streak++; } else streak = 0;
            render(body);
          });
        }
        list.appendChild(b);
      });
      body.appendChild(list);
      if (result) {
        const fb = document.createElement('div');
        fb.className = 'study-fb ' + (result.correct ? 'ok' : 'no');
        fb.innerHTML = `<b>${result.correct ? (result.bounty ? 'Bounty cleared! 🎯' : 'Correct!') : 'Not quite.'}</b> <span class="study-xp">+${result.xp} Wisdom xp${result.bounty ? ' · +40 coins' : ''}</span>` +
          (!result.correct ? '<div class="study-note">Added to your mistake bounties: get it right later for double XP.</div>' : '') +
          (result.mastered ? `<div class="study-master">${playIconHTML(KNOWLEDGE_SUBJECT_ART[sb.id], 20)} Topic mastered! Codex card and title “${t.title}” unlocked.</div>` : '');
        const why = document.createElement('div');
        why.className = 'study-why'; why.textContent = q.why;
        fb.appendChild(why);
        body.appendChild(fb);
        const row = document.createElement('div');
        row.className = 'study-row';
        const nx = document.createElement('button');
        nx.className = 'wm-go'; nx.textContent = 'Next question';
        nx.addEventListener('click', () => { next(); render(body); });
        const back = document.createElement('button');
        back.className = 'wm-go ride'; back.textContent = 'Back to Codex';
        back.addEventListener('click', () => this.openCodex());
        row.append(back, nx);
        body.appendChild(row);
      }
    };
    this.openModal(opts.daily ? 'Daily revision' : opts.mistakes ? 'Mistake bounties' : opts.topic ? `Study: ${TOPIC_BY_ID[opts.topic].name}` : 'Mixed revision', render);
    this.modal.kind = 'study';
  }

  /** Every perk track: what each perk does, its rank, and when the next rank unlocks. */
  openPerks() {
    const g = this.game;
    const NAMES = { attack: 'Melee', strength: 'Melee power', defence: 'Defence', ranged: 'Ranged', magic: 'Magic', agility: 'Agility' };
    let tab = PERK_SKILLS.includes(this._perksTab) ? this._perksTab : PERK_SKILLS.find((s) => g.skills.level(s) >= PERK_EVERY) || 'attack';
    const render = (body) => {
      body.innerHTML = '<div class="modal-hint">Every 20 levels in a fighting skill unlocks that skill\'s next passive perk. After level 200 the perks rank up again (Rank II at 220, III at 420...) until the skill\'s top level (9,999 for Defence, 30,000 for Agility, 99,999 for Melee, Ranged and Magic). Defence perks help in every style.</div>';
      const tabs = document.createElement('div'); tabs.className = 'gear-tabs';
      for (const s of PERK_SKILLS) {
        const b = document.createElement('button');
        b.className = 'gear-tab' + (s === tab ? ' active' : '');
        b.textContent = `${NAMES[s]} ${g.skills.level(s)}`;
        b.addEventListener('click', () => { tab = this._perksTab = s; render(body); });
        tabs.appendChild(b);
      }
      body.appendChild(tabs);
      const lvl = g.skills.level(tab);
      const list = document.createElement('div'); list.className = 'perk-list';
      for (const p of trackPerks(tab, lvl)) {
        // The next level at which this perk unlocks or ranks up.
        const next = (p.index + 1 + p.rank * 10) * PERK_EVERY;
        const row = document.createElement('div');
        row.className = 'perk-row' + (p.rank ? ' owned' : '');
        row.innerHTML = `<span class="perk-rank">${p.rank ? rankName(p.rank) : '–'}</span>`
          + `<span class="perk-text"><b>${escapeHtml(p.name)}</b><span>${escapeHtml(p.desc)}${p.rank > 1 ? ` (x${p.rank})` : ''}</span></span>`
          + `<span class="perk-next">${next <= maxLevelFor(tab) ? `${p.rank ? 'Rank up' : 'Unlocks'} at ${next}` : 'Max rank'}</span>`;
        list.appendChild(row);
      }
      body.appendChild(list);
    };
    this.openModal('Passive Perks', render);
    this.modal.kind = 'perks';
  }

  /** A life skill's combat perk for its tooltip: now, and at the next milestone. */
  _lifePerkTip(skill, lvl) {
    if (!LIFE_PERKS[skill]) return '';
    const next = lifePerkNext(skill, lvl);
    return `<br>Combat perk: <b>${lifePerkText(skill, lvl)}</b>` +
      (next ? `<br>At level ${next.level}: ${next.text}` : '<br>Full strength') + unlockTipText(skill, lvl);
  }

  /** Slayer's tooltip: the on-task bonuses now and at full strength, and the next unlock. */
  _slayerTip(skill, lvl) {
    if (skill !== 'slayer') return '';
    const b = slayerBuffs(lvl), full = slayerBuffs(SLAYER_FULL_LEVEL), next = nextSlayerUnlock(lvl);
    return `<br>Against your Slayer task: <b>+${b.dmg}% damage</b>, <b>${b.loot}% chance of extra loot</b>` +
      `<br>At level ${SLAYER_FULL_LEVEL}: +${full.dmg}% damage, ${full.loot}% extra loot` +
      `<br>Slayer helmet worn: +${SLAYER_HELM_DMG}% more on-task damage` +
      (next ? `<br>Level ${next.level} unlocks: ${escapeHtml(next.names.slice(0, 3).join(', '))}${next.names.length > 3 ? '…' : ''}` : '');
  }

  /** Every life skill's combat perk: what it gives now and at full strength. */
  openLifePerks() {
    const g = this.game;
    const render = (body) => {
      body.innerHTML = `<div class="modal-hint">The perks below stack with your gear and appear in your Equipment totals. They grow fastest up to level ${LIFE_PERK_FULL_LEVEL} and keep growing to level ${formatNumber(LIFE_PERK_TOP_LEVEL)}.<br>Agility gives you a separate <b>+${g.agilityAttackSpeed().toFixed(1)}% attack speed</b> for basic attacks and spells.</div>`;
      const list = document.createElement('div'); list.className = 'perk-list';
      for (const s of LIFE_PERK_SKILLS) {
        const lvl = g.skills.level(s), next = lifePerkNext(s, lvl);
        const row = document.createElement('div');
        row.className = 'perk-row' + (lvl > 1 ? ' owned' : '');
        row.innerHTML = `<span class="perk-rank">${lvl}</span>`
          + `<span class="perk-text"><b>${escapeHtml(SKILLS.find((x) => x.id === s).name)}: ${escapeHtml(lifePerkText(s, lvl))}</b>`
          + `<span>At level ${LIFE_PERK_FULL_LEVEL}: ${escapeHtml(lifePerkText(s, LIFE_PERK_FULL_LEVEL))} · at ${LIFE_PERK_MAX_LEVEL}: ${escapeHtml(lifePerkText(s, LIFE_PERK_MAX_LEVEL))} · full, at ${formatNumber(LIFE_PERK_TOP_LEVEL)}: ${escapeHtml(lifePerkText(s, LIFE_PERK_TOP_LEVEL))}</span></span>`
          + `<span class="perk-next">${next ? `${escapeHtml(next.text.split(' ')[0])} at ${next.level}` : 'Full'}</span>`;
        list.appendChild(row);
      }
      body.appendChild(list);
    };
    this.openModal('Life Skill Perks', render);
    this.modal.kind = 'lifeperks';
  }

  // ---------------- Good / evil alignment ----------------
  renderAlignment() {
    const el = this.el.alignment || (this.el.alignment = document.getElementById('alignment-readout'));
    if (!el) return;
    // It sits under the Skills list: out of sight it waits (Culling's Stewardship
    // line moved it a few times a second in a fight) and catches up when shown.
    if (this._alignDrawn && this._panelHidden(el)) { this._alignStale = true; return; }
    this._alignDrawn = true;
    this._alignStale = false;
    const g = this.game;
    const { title, cls } = g.alignmentTitle();
    const good = g.karma.good, evil = g.karma.evil, total = good + evil || 1;
    const goodPct = Math.round((good / total) * 100);
    el.className = `align-${cls}`;
    const html =
      `<div class="align-head">Alignment: <b>${title}</b> <span class="align-net">(${g.alignment() >= 0 ? '+' : ''}${g.alignment()})</span></div>` +
      `<div class="align-bar"><span class="align-good" style="width:${goodPct}%"></span></div>` +
      `<div class="align-legend"><span class="ag-good">Good ${good}</span><span class="ag-evil">Evil ${evil}</span></div>` +
      `<div class="align-combat">${this._karmaCombatText(g.karmaCombat())}</div>` + stewardLineHTML(g) +
      `<div class="align-hint">Make choices around the island to shape your path (${Object.keys(g.moral?.choices || {}).length}/${MORAL_EVENTS.length} met).</div>`;
    // (Unchanged, left alone: a rewrite restyles the HUD, see setText.)
    if (html !== this._alignHTML || el.innerHTML === '') { this._alignHTML = html; el.innerHTML = html; }
  }

  /** One line on what your alignment does in a fight. */
  _karmaCombatText(kc) {
    if (kc.side === 'holy') return `Holy path: +${Math.round(kc.holyDmg * 100)}% damage to Undead, Spirits and Demons; each kill heals ${Math.round(kc.killHeal * 100)}% of your life.`;
    if (kc.side === 'dark') return `Dark path: +${kc.critDmg}% crit damage and +${kc.lifesteal}% lifesteal against everything.`;
    return 'Neutral: lean good (Holy path) or evil (Dark path) for a combat bonus.';
  }

  // ---------------- Combat panel ----------------
  _buildCombatPanel() {
    const panel = this.el.combat;
    panel.innerHTML = `<section class="cb-hero cb-level combat-card">
      <div class="cb-hero-main">
        <span class="cb-class-icon" aria-hidden="true"></span>
        <div class="cb-identity"><h2 class="cb-class"></h2><p class="cb-style-label"></p><p class="cb-resource" hidden></p><span class="cb-job-points" hidden aria-hidden="true">${'<i></i>'.repeat(PROFESSION_MAX)}</span></div>
        <div class="cb-combat-level"><b></b><span>Combat level</span></div>
      </div>
      <dl class="cb-pace">
        <div><dt title="Basic attacks per second">ASPD</dt><dd data-aspd></dd></div>
        <div><dt>Skill Haste</dt><dd data-haste></dd></div>
        <div><dt>SP</dt><dd data-sp></dd></div>
      </dl>
    </section>
    <details class="cb-buffs">
      <summary>Active buffs <b data-buff-count>0</b></summary>
      <ul class="buff-list"></ul>
    </details>
    <details class="cb-setup">
      <summary>Combat settings</summary>
      <section class="cb-utility" aria-label="Combat controls">
        <label class="auto-retal combat-card"><span class="cb-retal-text">PvE lock-on</span><input type="checkbox" id="combat-lock-cb" role="switch" aria-describedby="combat-lock-help"><span class="cb-switch" aria-hidden="true"></span></label>
        <p id="combat-lock-help">Start a fight to lock on. If your target falls or leaves range, you’ll look for another nearby for 3 seconds.</p>
        <label class="cb-target-priority" for="target-priority">Target priority · PvE &amp; PvP
          <select id="target-priority" aria-describedby="target-priority-help">
            <option value="nearest">Nearest enemy</option>
            <option value="lowHP">Lowest HP</option>
            <option value="lowPct">Lowest HP percentage</option>
          </select>
        </label>
        <p id="target-priority-help">Applies when picking a new target. Drag Attack towards an enemy and release to lock on. Pull farther to reach past a crowd. Slide back to cancel.</p>
        <p id="skill-aim-help">Tap a skill to use your lock, or hold to preview and drag to aim it yourself.</p>
        <label class="auto-retal combat-card"><span class="cb-retal-text">Auto retaliate</span><input type="checkbox" id="auto-retal-cb" role="switch"><span class="cb-switch" aria-hidden="true"></span></label>
        <button type="button" class="cb-nav cb-auto-options">Auto Battle settings</button>
      </section>
    </details>
    <div class="round-hint" hidden></div>
    <button type="button" class="cb-awakening aw-link">Class awakening</button>
    <nav class="cb-workshop" aria-label="Customise and practise combat">
      <button type="button" class="cb-mutations">${playIconHTML('ui-perks', 30)}<span>Skill mutations<small>Pair upgrades · Save sets</small></span></button>
      <button type="button" class="cb-dungeons">${playIconHTML('ui-places', 30)}<span>Dungeons<small>Solo fights for gear</small></span></button>
      <button type="button" class="cb-growth">${playIconHTML('skill-smithing', 30)}<span>Weapon growth<small>Forge lasting bonuses</small></span></button>
      <button type="button" class="cb-simulator">${playIconHTML('ui-report', 30)}<span>Simulator<small>Compare two builds</small></span></button>
    </nav>
    <section class="cb-mutation-sets" aria-label="Quick mutation sets" hidden></section>
    <button type="button" class="cb-nav cb-overseas"><span class="cb-nav-ic" aria-hidden="true">${playIconHTML('skill-sailing', 40)}</span>Raid campaign</button>
    <button type="button" class="cb-nav cb-arena"><span class="cb-nav-ic" aria-hidden="true">${playIconHTML('ui-arena', 40)}</span>Arena · Live PvP</button>
    <button type="button" class="cb-nav cb-local-party"><span class="cb-nav-ic" aria-hidden="true">${playIconHTML('ui-arena', 40)}</span>Party boss practice · Local</button>
    <button type="button" class="cb-nav cb-local-arena"><span class="cb-nav-ic" aria-hidden="true">${playIconHTML('ui-arena', 40)}</span>Local Arena · 1–4 players</button>
    <section class="cb-active-skills combat-card" hidden aria-label="Skills for your equipped weapon"></section>
    <dl class="cb-metrics combat-card">
      <div class="cb-metric cb-weapon"><dt>Equipped weapon</dt><dd><span class="cb-weapon-icon" aria-hidden="true"></span><span class="cb-weapon-name"></span></dd></div>
      <div class="cb-metric cb-reach"><dt>Reach</dt><dd></dd></div>
      <div class="cb-metric cb-tempo"><dt>Attack interval</dt><dd></dd></div>
    </dl>
    <section class="cb-specials combat-card" hidden aria-labelledby="combat-specials-title">
      <div class="cb-card-head"><h3 id="combat-specials-title">Weapon specials</h3><span class="cb-spec-energy"></span></div>
      <div class="cb-spec-list"></div>
    </section>
    <section class="cb-spellbook combat-card" hidden aria-labelledby="combat-spellbook-title">
      <div class="cb-card-head"><h3 id="combat-spellbook-title">Spellbook</h3></div>
      <div class="style-row spells cb-spell-list"></div>
    </section>
    <section class="cb-contracts combat-card" hidden aria-labelledby="combat-contract-title">
      <div class="cb-card-head"><h3 id="combat-contract-title">Companions</h3><span class="cb-contract-count"></span></div>
      <p class="cb-contract-note">Orders apply to A-Worthlings and mercenaries. Your own coin throws still splash.</p>
      ${companionChoices(this.game)}
      <p class="cb-contract-note cb-hire-note"></p>
      <button type="button" class="wm-go merc-hire" aria-describedby="combat-contract-status"></button>
      <p class="cb-contract-status" id="combat-contract-status"></p>
    </section>
    <section class="cb-matchups race-hint combat-card"></section>
    <button class="cb-nav cb-signature-finder" type="button"><span class="cb-nav-ic" aria-hidden="true">${playIconHTML('skill-attack', 40)}</span>Find my signature drops</button>
    <button class="cb-nav cb-debuff-guide" type="button"><span class="cb-nav-ic" aria-hidden="true">${playIconHTML('debuff-hex', 40)}</span>Combat debuffs</button>`;
    this._styleRow = panel.querySelector('.style-row');
    this._combatPoints = panel.querySelector('[data-sp]');
    this._combatAspd = panel.querySelector('[data-aspd]');
    this._combatHaste = panel.querySelector('[data-haste]');
    this._raceHint = panel.querySelector('.race-hint');
    this._specialPanel = panel.querySelector('.cb-specials');
    this._specialList = this._specialPanel.querySelector('.cb-spec-list');
    this._specialEnergy = this._specialPanel.querySelector('.cb-spec-energy');
    this._specialList.addEventListener('click', (e) => {
      const option = e.target.closest('button[data-weapon-special]');
      if (option && option.getAttribute('aria-disabled') !== 'true') this.game.toggleSpec(option.dataset.weaponSpecial);
    });
    const cb = panel.querySelector('#auto-retal-cb');
    const lock = panel.querySelector('#combat-lock-cb');
    const priority = panel.querySelector('#target-priority');
    priority.addEventListener('change', () => {
      this.game.player.targetPriority = priority.value;
      this.game.saveSoon = true;
    });
    lock.addEventListener('change', () => {
      const g = this.game, p = g.player;
      p.combatLock = lock.checked;
      g._lockSearch = null;
      if (!p.combatLock && p.action?.combatLock) p.action.combatLock = false;
      if (p.combatLock && p.target) g._markCombatLock(p.target);
      g.saveSoon = true;
    });
    panel.querySelector('.cb-auto-options').addEventListener('click', () => this.openAutoSettings());
    bindSkillPreviews(panel.querySelector('.cb-active-skills'), this.game);
    panel.querySelector('.cb-arena').addEventListener('click', () => this.openArena());
    panel.querySelector('.cb-local-arena').addEventListener('click',()=>this.openLocalMatch('arena'));
    panel.querySelector('.cb-local-party').addEventListener('click',()=>this.openLocalMatch('party'));
    panel.querySelector('.cb-mutations')?.addEventListener('click', () => openMutations(this));
    for (const key of ['growth', 'simulator', 'dungeons', 'overseas']) {
      panel.querySelector('.cb-' + key).addEventListener('click', () => openCombatTool(this, key));
    }
    this._awakenButton = panel.querySelector('.cb-awakening');
    this._awakenButton?.addEventListener('click', () => openAwakenings(this));
    cb.addEventListener('change', () => { this.game.player.autoRetaliate = cb.checked; });
    panel.querySelector('.cb-signature-finder').addEventListener('click', () => this.openBossFinder?.({ signatureOnly: true }));
    panel.querySelector('.cb-debuff-guide').addEventListener('click', () => openCompendium(this, 'combat-debuffs'));
    panel.querySelector('.companion-choices').addEventListener('click', e => {
      const button = e.target.closest('[data-companion]');
      if (button) this.game.setCompanionCommand(button.dataset.companion);
    });
    panel.querySelector('.merc-hire').addEventListener('click', () => { this.game.hireMercenary(); this.renderCombatPanel(); });
    this._styleRow.addEventListener('click', (e) => {
      const button = e.target.closest('[data-spell]');
      if (!button || button.disabled) return;
      const id = button.dataset.spell;
      const p = this.game.player;
      p.spellAuto = id === 'auto';
      if (!p.spellAuto) p.spell = id;
      this.bus.emit('spell');
    });
    this._buildCombatStatsNav();
    this._bindClassPassivePicker(this.el.passivesPanel, (classId) => {
      this._browsedPassiveClass = classId;
      this._renderClassPassives();
    });
  }

  _buildCombatStatsNav() {
    const stats = this.el.statsPanel;
    const nav = stats.ownerDocument.createElement('div');
    nav.className = 'cb-stat-actions';
    nav.innerHTML = `<button type="button" class="cb-stat-action cb-guide-open">${glyphArtHTML('ui-perks', '&#128214;', 24)}<span>How stats are calculated</span></button>
      <button type="button" class="cb-stat-action cb-attributes-jump" aria-controls="combat-attributes">${playIconHTML(ATTR_ART.str, 24)}<span>Attributes</span><span class="cb-nav-count" hidden></span></button>`;
    stats.before(nav);
    this._combatStatsNav = nav;
    nav.querySelector('.cb-guide-open').addEventListener('click', () => this.openCombatStatGuide());
    nav.querySelector('.cb-attributes-jump').addEventListener('click', () => this._showCombatPage('attributes'));
  }

  openCombatStatGuide() {
    const guide = COMBAT_GUIDE.module;   // combatstatguide.js, fetched the first time
    if (!guide) return this._openLazy(COMBAT_GUIDE, () => this.openCombatStatGuide());
    this.openModal('How combat stats are calculated', (body) => {
      body.innerHTML = `<div class="cb-combat-guide">${guide.combatStatGuideHTML(this.game)}</div>`;
      const points = body.querySelector('[data-stats-disclosure="guide:sp"] .combat-guide-value');
      this.modal.refreshSkillPoints = () => setText(points, skillPointLabel(this.game));
    });
    this.modal.kind = 'combat-guide';
  }

  /** Open attribute allocation within Combat stats and keep its controls mounted. */
  _showCombatPage(page) {
    const attributes = page === 'attributes';
    if (attributes) this._renderStats(this.game.combatMode());
    const stats = this.el.statsPanel;
    stats.hidden = attributes;
    this._combatStatsNav.hidden = attributes;
    this._stats.box.hidden = !attributes;
    if (!attributes) this.renderStatsPanel();
    const body = stats.closest('#panel-body');
    if (body) body.scrollTop = 0;
    const focus = attributes ? this._stats.box.querySelector('#combat-attributes-title') : this._combatStatsNav.querySelector('.cb-attributes-jump');
    focus?.focus({ preventScroll: true });
  }

  // Combat panel adapts to the wielded weapon: melee styles, ranged styles, or spellbook.
  /** Strength / Intelligence / Dexterity: spend stat points (see attributes.js).
   *  The box is built once and its buttons kept: a spend only rewrites the
   *  numbers in place (via the 'stats' event), so taps land instantly and a
   *  button is never swapped out from under the finger pressing it. */
  _renderStats(mode) {
    const g = this.game;
    let box = this._stats?.box;
    if (!box) {
      box = document.createElement('section');
      box.className = 'cb-stats combat-card';
      box.id = 'combat-attributes';
      box.hidden = true;
      box.setAttribute('aria-labelledby', 'combat-attributes-title');
      this.el.statsPanel.after(box);
      // Its own page of the Combat tab: a back arrow, the points earned over a
      // bar, then a card per attribute with its painted skill picture.
      box.innerHTML = `<div class="st-head cb-card-head"><button type="button" class="cb-back" aria-label="Back to Combat stats"></button><h3 id="combat-attributes-title" tabindex="-1">Attributes</h3><span class="st-free"></span></div>`
        + `<div class="st-meter" aria-hidden="true"><span></span></div>`
        + `<button type="button" class="st-all">Spend all on <span></span></button>`
        + ATTRS.map((k) => `<div class="st-row" data-k="${k}"><span class="st-ic" aria-hidden="true">${playIconHTML(ATTR_ART[k], 56)}</span><span class="st-name">${ATTR_NAMES[k]} <b class="st-val"></b><span class="cb-attribute-role" hidden>Primary damage stat</span></span>`
          + `<span class="st-btns"><button type="button" class="st-add" data-n="1" aria-label="Add 1 point to ${ATTR_NAMES[k]}">+1</button>`
          + `<button type="button" class="st-add" data-n="10" aria-label="Add up to 10 points to ${ATTR_NAMES[k]}">+10</button></span>`
          + `<span class="st-eff"><span></span><span></span></span></div>`).join('')
        + `<div class="st-foot"><p>Earn points by training combat. Hold a + button to keep adding.</p>`
        + ` <button type="button" class="st-reset" aria-describedby="combat-reset-status"></button><p class="cb-reset-status" id="combat-reset-status"></p></div>`;
      const rows = {};
      for (const k of ATTRS) {
        const row = box.querySelector(`.st-row[data-k="${k}"]`);
        rows[k] = { row, val: row.querySelector('.st-val'), eff: [...row.querySelectorAll('.st-eff > span')], role: row.querySelector('.cb-attribute-role') };
        // Only spend while points remain, so a held button stops quietly
        // instead of printing "no stat points" every repeat.
        row.querySelectorAll('.st-add').forEach((b) => this._holdToRepeat(b, () => g.unspentPoints() > 0 && g.addStat(k, +b.dataset.n) && g.unspentPoints() > 0));
      }
      const all = box.querySelector('.st-all');
      all.addEventListener('click', () => g.spendAllStats());
      box.querySelector('.st-reset').addEventListener('click', () => g.resetStats());
      box.querySelector('.cb-back').addEventListener('click', () => this._showCombatPage('main'));
      this._stats = { box, rows, free: box.querySelector('.st-free'), meter: box.querySelector('.st-meter'), all, allName: all.querySelector('span'),
        adds: [...box.querySelectorAll('.st-add')], reset: box.querySelector('.st-reset'), resetStatus: box.querySelector('.cb-reset-status') };
    }
    this._updateStats(mode);
  }

  /** Rewrite the stats box's numbers and button states in place (cheap: no rebuild). */
  _updateStats(mode = this.game.combatMode()) {
    const s = this._stats;
    if (!s) return;
    const g = this.game, set = (el, t) => { if (el.textContent !== t) el.textContent = t; };
    const free = g.unspentPoints(), sum = attrSummary(g.attrs), main = attrForMode(mode);
    const next = g.nextStatPointLevel?.();   // so the wait for the next point is never a mystery
    set(s.free, free ? `${formatNumber(free)} point${free === 1 ? '' : 's'} available` : `${formatNumber(g.statPoints())} / ${formatNumber(MAX_STAT_POINTS)} points earned${next ? ` · next at level ${formatNumber(next)}` : ''}`);
    s.free.classList.toggle('has', free > 0);
    s.meter.style.setProperty('--fill', String(Math.min(1, g.statPoints() / MAX_STAT_POINTS)));
    // The overview's Attributes row counts the points waiting to be spent.
    const count = this._combatStatsNav?.querySelector('.cb-nav-count');
    if (count) { count.hidden = !free; count.parentElement?.classList.toggle('has-count', !!free); set(count, free ? `Spend ${formatNumber(free)} ${free === 1 ? 'point' : 'points'}` : ''); }
    for (const k of ATTRS) {
      const r = s.rows[k];
      r.row.classList.toggle('main', k === main);
      r.role.hidden = k !== main;
      set(r.val, formatNumber(g.attrs[k]));
      // "+x% damage, +y% other" reads as two short lines.
      const [first, ...rest] = sum[k].split(', ');
      set(r.eff[0], first); set(r.eff[1], rest.join(', '));
    }
    for (const b of s.adds) b.disabled = !free;
    s.all.hidden = !free;
    set(s.allName, ATTR_NAMES[main]);
    this._updateStatReset();
    this._updateCombatTempo();
  }

  _updateStatReset() {
    const s = this._stats;
    if (!s) return;
    const g = this.game, spent = g.spentPoints(), cost = spent * RESET_COST_PER_POINT;
    const short = cost - g.inventory.count('coins');
    s.reset.hidden = !spent;
    s.reset.disabled = spent > 0 && short > 0;
    const text = `Reset · ${formatNumber(cost)} coins`;
    const status = spent && short > 0 ? `${formatNumber(short)} more coins needed.` : '';
    if (s.reset.textContent !== text) s.reset.textContent = text;
    if (s.resetStatus.textContent !== status) s.resetStatus.textContent = status;
  }

  /** Spend with `fire` on a press, then keep firing while it is held, faster
   *  and faster (holdRepeatDelay). `fire` returns false to stop.
   *  - Mouse / pen: fires the moment the button goes down (no click delay).
   *  - Touch: a tap fires when the finger lifts, and a hold starts repeating
   *    after the first repeat delay. Nothing is spent until then, so a swipe
   *    that starts on a button scrolls the panel (touch-action: pan-y) and
   *    costs nothing: moving more than a few pixels, or the browser taking
   *    the gesture (pointercancel), drops the press.
   *  A press ends when it is released anywhere, slides off the button, or the
   *  window loses focus or is hidden, so a missed release can't keep spending.
   *  Enter / Space add one each, as for any button. */
  _holdToRepeat(btn, fire) {
    let timer = 0, n = 0, press = null, lastPress = -1e9;
    const end = () => { clearGameTimer(timer); timer = 0; if (press) { press = null; lastPress = gameNow(); } };
    // Repeat only while the press is live and the button is still on screen and usable.
    const live = () => press && !btn.disabled && btn.isConnected && btn.offsetParent !== null;
    const step = () => { timer = 0; if (!live()) return end(); press.spent = true; if (fire()) timer = setGameTimeout(step, holdRepeatDelay(n++)); };
    btn.addEventListener('pointerdown', (e) => {
      if (e.button > 0 || btn.disabled) return;
      end(); n = 0;
      press = { id: e.pointerId, x: e.clientX, y: e.clientY, touch: e.pointerType === 'touch', spent: false };
      if (press.touch) {
        // A touch is captured by the button it starts on, so without this the
        // finger could slide away and never leave it. Off-button moves are
        // caught below.
        if (btn.hasPointerCapture?.(e.pointerId)) btn.releasePointerCapture(e.pointerId);
        timer = setGameTimeout(step, holdRepeatDelay(n++));
      } else {
        e.preventDefault();        // no text selection or focus-scroll on a long press
        step();
      }
    });
    btn.addEventListener('pointerleave', (e) => { if (press && e.pointerId === press.id) end(); });
    // Window-level, capture phase: these see the press wherever the pointer goes.
    const mine = (e) => press && e.pointerId === press.id;
    window.addEventListener('pointermove', (e) => {
      if (!mine(e)) return;
      const r = btn.getBoundingClientRect();
      const off = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      // A touch that wanders before its first spend is a scroll or a swipe, not a tap.
      if (off || (press.touch && !press.spent && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 8)) end();
    }, { capture: true, passive: true });
    window.addEventListener('pointerup', (e) => {
      if (!mine(e)) return;
      const tap = press.touch && !press.spent && btn.contains(e.target);
      end();
      if (tap && !btn.disabled) fire();
    }, true);
    window.addEventListener('pointercancel', (e) => { if (mine(e)) end(); }, true);
    window.addEventListener('blur', end);
    document.addEventListener('visibilitychange', () => { if (document.hidden) end(); });
    // Enter / Space add one here (a held key repeats), and are kept from the
    // game's Space shortcut, which would otherwise talk to a nearby NPC.
    btn.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault(); e.stopPropagation();
      fire();
    });
    // The click that follows a press is already counted; only a click with no
    // press just before it (a screen reader's, say) adds a point here.
    btn.addEventListener('click', () => { if (!press && gameNow() - lastPress > 500) fire(); });
  }

  renderCombatPanel() {
    if (!this._styleRow) return;
    // Out of sight it waits too (gear and levels change all fight long).
    if (this._combatDrawn && this._panelHidden(this._styleRow)) { this._combatStale = true; return; }
    this._combatDrawn = true;
    this._combatStale = false;
    const g = this.game, panel = this.el.combat, p = g.player;
    paintMutationShortcuts(this, panel);
    paintAwakening(this, awakeningCue(g));
    paintRoundHint(g, panel.querySelector('.round-hint'));
    const mode = g.combatMode(), cls = CLASS_BY_ID[g.jobClass];
    const weapon = g.equipment.get('weapon');
    const style = { ranged: 'Ranged', magic: 'Magic', dance: 'Dance', melee: 'Melee' }[mode];
    const profession = PROFESSION_RESOURCE[g.jobClass];
    const resource = profession ? `${profession} ${professionPoints(g)}/${PROFESSION_MAX}`
      : mode === 'dance' ? `Rhythm ${g.danceRhythm}/${RHYTHM_MAX}`
      : cls?.id === 'monk' ? `Chi ${chiStacks(g)}/${CHI.max}` : '';
    const icon = panel.querySelector('.cb-class-icon');
    const iconHtml = classPortraitHTML(cls?.id, 120) || itemIconSVG(weapon || 'bronze_sword', 72);
    if (this._combatIcon !== iconHtml) { this._combatIcon = iconHtml; icon.innerHTML = iconHtml; }
    panel.querySelector('.cb-class').textContent = cls?.name || 'Adventurer';
    panel.querySelector('.cb-style-label').textContent = style;
    const resourceLine = panel.querySelector('.cb-resource');
    resourceLine.textContent = resource;
    resourceLine.hidden = !resource;
    const points = panel.querySelector('.cb-job-points');
    points.hidden = !profession;
    if (profession) {
      const current = professionPoints(g);
      for (let i = 0; i < points.children.length; i++) points.children[i].classList.toggle('filled', i < current);
    }
    panel.querySelector('.cb-combat-level b').textContent = formatNumber(g.skills.combatLevel());
    const weaponIcon = itemIconSVG(weapon || 'bronze_sword', 48);
    if (this._combatWeaponIcon !== weaponIcon) { this._combatWeaponIcon = weaponIcon; panel.querySelector('.cb-weapon-icon').innerHTML = weaponIcon; }
    panel.querySelector('.cb-weapon-icon').classList.toggle('unarmed', !weapon);
    panel.querySelector('.cb-weapon-name').textContent = weapon ? getItem(weapon).name : 'Unarmed';
    const reach = g.attackRange();
    panel.querySelector('.cb-reach dd').textContent = `${reach} tile${reach === 1 ? '' : 's'}`;
    this._renderActiveSkills(cls, weapon, mode);
    panel.querySelector('#auto-retal-cb').checked = p.autoRetaliate;
    panel.querySelector('#combat-lock-cb').checked = p.combatLock !== false;
    const priority = panel.querySelector('#target-priority');
    if (priority.value !== p.targetPriority) priority.value = p.targetPriority || 'nearest';
    const spellbook = panel.querySelector('.cb-spellbook');
    spellbook.hidden = mode !== 'magic';
    if (mode === 'magic') this._renderCombatSpells();
    this._renderRaceHint(mode);
    this._renderStats(mode);
    this._renderMercenaryContracts();
  }

  _updateCombatTempo() {
    const el = this.el.combat.querySelector('.cb-tempo dd');
    if (!el) return;
    const g = this.game;
    const secs = attackSeconds(g);
    const rate = `${(1 / secs).toFixed(2)}/s`;
    setText(this._combatAspd, rate);
    setText(this._combatPoints, skillPointLabel(g));
    const haste = hasteLabel(g);
    setText(this._sp?.pace, ` · ASPD ${rate} · Haste ${haste}`);
    if (this._combatHaste && this._combatHaste.textContent !== haste) {
      setText(this._combatHaste, haste);
      this._renderActiveSkills(CLASS_BY_ID[g.jobClass], g.equipment.get('weapon'), g.combatMode());
    }
    const text = `${Number(secs.toFixed(3))} s`;
    if (el.textContent !== text) el.textContent = text;
  }

  _updateCombatAvailability() {
    if (!this._combatDrawn) return;
    if (this._panelHidden(this._styleRow)) { this._combatStale = true; return; }
    if (this.game.combatMode() === 'magic') this._renderCombatSpells();
    if (this.game.jobClass === 'merchant') this._renderMercenaryContracts();
    this._updateStatReset();
  }

  _renderCombatSpells() {
    const g = this.game, p = g.player, row = this._styleRow, current = classSpell(g.jobClass, p.spell);
    const freeRune = g.freeRune();
    const spells = spellsFor(g.jobClass).map((spell) => {
      const known = g.skills.magic >= spell.level, hasRunes = known && g._hasRunes(spell);
      const lesson = subjectBonus(spell);
      const selected = !p.spellAuto && current === spell;
      const status = !known ? `Magic ${spell.level} required` : hasRunes ? (selected ? 'Selected' : 'Ready') : (selected ? 'Selected · need runes' : 'Need runes');
      const element = ELEMENTS[spell.element];
      const runes = Object.entries(spell.runes).map(([id, qty]) => {
        const name = getItem(id).name;
        return id === freeRune ? `${name} supplied` : `${qty} ${name.toLowerCase()}${qty === 1 ? '' : 's'}`;
      }).join(', ');
      const base = playerMagicVsNpc(g.skills, g.equipment, spell, { defence: 1 }).max;
      const max = Math.round(base * autoAttackPower(g.rawAttackInterval(spell), g.baseAttackInterval?.(spell)));
      return `<button type="button" class="style-btn spell cb-spell${selected ? ' active' : ''}" data-spell="${spell.id}"
          data-ready="${hasRunes}" aria-pressed="${selected}"${known ? '' : ' disabled'}>
        <span class="sp-ic" aria-hidden="true">${spellIconHTML(spell.id, 28)}</span>
        <span class="sp-text"><span class="cb-spell-name">${escapeHtml(spell.name)}</span>
          <span class="cb-spell-status">${status}</span>
          <span class="style-skill">Base max ${formatNumber(max)} · ${element.aoeRadius || AOE_RADIUS}-tile area</span>
          <span class="style-skill cb-spell-runes">${escapeHtml(runes)}</span>
          <span class="style-skill cb-spell-effect">${escapeHtml(element.effect)}</span>
          ${lesson ? `<span class="style-skill"><b>Pop Quiz and Full Marks</b> · ${escapeHtml(lesson)}</span>` : ''}
        </span>
      </button>`;
    }).join('');
    const spellType = g.jobClass === 'tuition_teacher' ? 'subject' : g.jobClass === 'staff_nurse' ? 'treatment' : g.jobClass === 'florist' ? 'flower' : g.jobClass === 'financial_advisor' ? 'pitch' : g.jobClass === 'middle_manager' ? 'action item' : 'element';
    const auto = `<button type="button" class="style-btn spell spell-auto cb-spell${p.spellAuto ? ' active' : ''}" data-spell="auto" data-ready="true" aria-pressed="${!!p.spellAuto}">
      <span class="sp-ic" aria-hidden="true">${skillIconSVG('magic', 28)}</span>
      <span class="sp-text"><span class="cb-spell-name">Auto ${spellType}</span>
        ${p.spellAuto ? '<span class="cb-spell-status">Selected</span>' : ''}
        <span class="style-skill">Auto Battle chooses ${spellType === 'element' ? 'an' : 'a'} ${spellType} for each target.${p.spellAuto ? ` Current ${spellType}: ${escapeHtml(current.name)}.` : ''}</span>
      </span></button>`;
    const html = auto + spells;
    if (this._combatSpells === html) return;
    const focus = row.contains(document.activeElement) ? document.activeElement.dataset.spell : null;
    this._combatSpells = html;
    row.innerHTML = html;
    if (focus) row.querySelector(`[data-spell="${focus}"]:enabled`)?.focus({ preventScroll: true });
  }

  _renderMercenaryContracts() {
    const box = this.el.combat.querySelector('.cb-contracts'), g = this.game;
    box.hidden = g.jobClass !== 'merchant';
    if (box.hidden) return;
    const count = Mercs.activeMercs(g).length, followers = Mercs.activeFollowers(g).length;
    const cost = Mercs.hireCost(g), short = cost - g.inventory.count('coins');
    const btn = box.querySelector('.merc-hire');
    box.querySelector('.cb-contract-count').textContent = `${count} / ${Mercs.MAX_MERCS} on contract`;
    box.querySelector('.cb-hire-note').textContent = `Each hire lasts ${Mercs.MERC_TICKS * TICK_MS / 1000} seconds.${followers ? ` ${followers} A-Worthling${followers === 1 ? '' : 's'} alongside you.` : ''}`;
    const status = !g.player.alive ? 'You can hire once you revive.'
      : count >= Mercs.MAX_MERCS ? 'All contracts filled.'
        : short > 0 ? `${formatNumber(short)} more coins needed.` : '';
    btn.disabled = !!status;
    btn.textContent = `Hire mercenary · ${formatNumber(cost)} coins`;
    box.querySelector('.cb-contract-status').textContent = status;
  }

  _bindClassPassivePicker(panel, selected) {
    panel?.addEventListener('change', (event) => {
      if (event.target.matches('[data-combat-passive-class]')) selected(event.target.value);
    });
    panel?.addEventListener('click', (event) => {
      if (!event.target.closest('button[data-passive-my-class]') || !this.game.jobClass) return;
      selected(this.game.jobClass);
      panel.querySelector('[data-combat-passive-class]')?.focus({ preventScroll: true });
    });
  }

  _rememberClassPassiveDetails(mount, disclosures) {
    const guide = mount.querySelector('[data-passive-class]');
    const classId = guide?.dataset.passiveClass;
    if (!classId) return null;
    const state = disclosures.get(classId) || new Map();
    for (const detail of guide.querySelectorAll('details[data-passive-disclosure]')) {
      state.set(detail.dataset.passiveDisclosure, detail.open);
    }
    disclosures.set(classId, state);
    return classId;
  }

  _renderClassPassives(panel = this.el.passivesPanel, classId = this._browsedPassiveClass, disclosures) {
    const mount = panel?.querySelector('[data-combat-passives]');
    if (!mount) return;
    const html = classPassivesGuideHTML(this.game, classId);
    if (mount._passivesHTML === html) return;
    disclosures ??= panel._passiveDisclosures ||= new Map();
    const previousClass = this._rememberClassPassiveDetails(mount, disclosures);
    const scroller = mount.closest('#panel-body, #modal-body');
    const scrollTop = scroller?.scrollTop;
    const active = mount.ownerDocument.activeElement;
    const focused = mount.contains(active) ? active : null;
    const focusKey = focused?.closest('summary')?.parentElement?.dataset.passiveDisclosure;
    mount._passivesHTML = html;
    mount.innerHTML = html;
    const next = mount.querySelector('.class-passives-next');
    if (next?.querySelector('span')) this.bindSkillHover(next, () => {
      const [label, level, effect] = next.querySelectorAll('span');
      return { name: next.querySelector('strong').textContent, effect: effect.textContent,
        note: label.textContent + ' · ' + level.textContent };
    });
    for (const row of mount.querySelectorAll('.cp-row')) {
      const copy = row.querySelector('.class-passives-copy');
      if (!copy) continue;
      this.bindSkillHover(row, () => {
        const notes = [...copy.querySelectorAll('.cb-passive-status, .class-passives-level')].map(el => el.textContent);
        return { name: copy.querySelector('b').textContent, effect: copy.querySelector('p').textContent, note: notes.join(' · ') };
      });
    }
    const guide = mount.querySelector('[data-passive-class]');
    const nextClass = guide?.dataset.passiveClass;
    const state = disclosures.get(nextClass);
    const sameClass = previousClass === nextClass;
    let focusSummary = null;
    for (const detail of guide?.querySelectorAll('details[data-passive-disclosure]') || []) {
      const key = detail.dataset.passiveDisclosure;
      if (state?.has(key)) detail.open = state.get(key);
      if (sameClass && key === focusKey) focusSummary = detail.querySelector('summary');
    }
    if (sameClass && scroller) scroller.scrollTop = scrollTop;
    if (focused) {
      const picker = guide?.querySelector('[data-combat-passive-class]');
      const previousButton = focused.matches('[data-passive-my-class]') && guide?.querySelector('[data-passive-my-class]');
      (focusSummary || previousButton || picker)?.focus({ preventScroll: true });
    }
  }

  _refreshShownClassPassives() {
    const panel = this.el.passivesPanel;
    const shown = () => panel && !this._panelHidden(panel);
    if (!shown() && this.modal?.kind !== 'classperks') return;
    this._soon('classPassives', () => {
      if (shown()) this._renderClassPassives();
      if (this.modal?.kind === 'classperks') this.modal.refreshClassPassives?.();
    }, 150);
  }

  _renderActiveSkills(cls, weapon, mode) {
    const panel = this.el.combat.querySelector('.cb-active-skills');
    panel.hidden = !cls;
    if (!cls) return;
    const g = this.game;
    const key = [cls.id, weapon, mode, !!g.camera?.view3d?.portrait, g.skills.combatLevel(), g.skillHaste(), cls.id === 'merchant' ? g.skills.ranged : 0,
      g.equipment.activeAWorthySet()?.id].join('|');
    if (panel._skillsKey === key && panel._mutations === g.mutations) return;
    panel._mutations = g.mutations;
    panel._skillsKey = key;
    const play = JOB_KITS[cls.id]?.summary || cls.desc;
    const guide = play ? `<p class="cp-head"><b>Playing as ${escapeHtml(cls.name)}</b> · ${escapeHtml(play)}</p>` : '';
    const readingCombos = panel.querySelector('.mc-guide')?.open;
    panel.innerHTML = guide + this._skillsSection(cls);
    this._bindSkillRows(panel);
    if (readingCombos) panel.querySelector('.mc-guide')?.setAttribute('open', '');
    this._combatGuidePoints = panel.querySelector('[data-current-sp]');
  }

  /** Your class's perks in full: its signature, weapon speed, reach, cleave,
   *  dual wielding, crit, strong and weak matchups and passive perk tracks. */
  openClassPerks(classId = this.game.jobClass) {
    const cls = CLASS_BY_ID[classId];
    if (!cls) return;
    let page = 'skills', passiveClass = classId;
    const disclosures = new Map();
    this.openModal(`${cls.name}: skills and passives`, (body) => {
      body.innerHTML = `<div class="cb-perks-panel"><div class="sg-head"><span class="class-pic">${classPortraitHTML(cls.id, 48) || itemIconSVG(starterWeapon(cls.id), 40)}</span>`
        + `<div><b>${cls.name} · ${classWeaponNames(cls.id)}</b><span>${escapeHtml(JOB_KITS[cls.id]?.summary || cls.desc)}</span></div></div>`
        + `<div class="cb-perk-tabs" role="tablist" aria-label="Class details"><button type="button" role="tab" id="class-detail-skills" aria-controls="class-detail-skills-panel" data-class-page="skills">${vehiclePassive(cls.id) ? 'Skills' : 'Active skills'}</button><button type="button" role="tab" id="class-detail-passives" aria-controls="class-detail-passives-panel" data-class-page="passives">Class passives</button></div>`
        + '<button type="button" class="aw-link">Class awakening · View paths and combos ›</button>'
        + `<div id="class-detail-skills-panel" role="tabpanel" aria-labelledby="class-detail-skills" data-class-details="skills">${this._skillsSection(cls)}</div>`
        + '<div id="class-detail-passives-panel" role="tabpanel" aria-labelledby="class-detail-passives" data-class-details="passives"><div data-combat-passives></div></div>'
        + (classId === this.game.jobClass ? '<div class="dialogue-options"><button type="button" class="dialogue-option cb-signature-finder">Find my signature drops</button></div>' : '')
        + '</div>';
      const skills = body.querySelector('[data-class-details="skills"]');
      this._bindSkillRows(skills);
      bindSkillPreviews(skills, this.game);
      const points = body.querySelector('[data-current-sp]');
      if (points) this.modal.refreshSkillPoints = () => setText(points, skillPointLabel(this.game));
      const tabs = [...body.querySelectorAll('[data-class-page]')];
      body.querySelector('.aw-link')?.addEventListener('click', () => openAwakenings(this, classId, () => this.openClassPerks(classId)));
      const passivePanel = body.querySelector('[data-class-details="passives"]');
      const passiveMount = passivePanel.querySelector('[data-combat-passives]');
      const refreshPassives = () => {
        if (page === 'passives') this._renderClassPassives(passivePanel, passiveClass, disclosures);
      };
      const select = (next) => {
        if (page === 'passives' && next !== page) this._rememberClassPassiveDetails(passiveMount, disclosures);
        page = next;
        for (const tab of tabs) {
          const on = tab.dataset.classPage === page;
          tab.setAttribute('aria-selected', String(on));
          tab.tabIndex = on ? 0 : -1;
        }
        for (const details of body.querySelectorAll('[data-class-details]')) details.hidden = details.dataset.classDetails !== page;
        refreshPassives();
      };
      for (const [index, tab] of tabs.entries()) {
        tab.addEventListener('click', () => select(tab.dataset.classPage));
        tab.addEventListener('keydown', (event) => {
          if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
          event.preventDefault();
          event.stopPropagation();
          const next = tabs[event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : 1 - index];
          select(next.dataset.classPage);
          next.focus({ preventScroll: true });
        });
      }
      this._bindClassPassivePicker(passivePanel, (id) => {
        passiveClass = id;
        refreshPassives();
      });
      this.modal.refreshClassPassives = refreshPassives;
      this.modal.resume = refreshPassives;
      select(page);
      const finder = body.querySelector('.cb-signature-finder');
      finder?.addEventListener('click', () => this.openBossFinder?.({
        signatureOnly: true, back: this.rememberModal(finder), backLabel: 'Class skills and passives',
      }));
    });
    this.modal.kind = 'classperks';
  }

  /** How many logs go on this fire (the owner's ask): a few choices and All.
   *  `logId` null burns your best logs first and moves on to the next kind. */
  askFireLogs(logId = null) {
    const g = this.game;
    const have = logId ? g.inventory.count(logId) : g.burnableLogs().reduce((n, id) => n + g.inventory.count(id), 0);
    if (have <= 1) { g.startFiremaking(logId); return; }
    const name = logId ? getItem(logId).name.toLowerCase() : 'logs';
    this.openModal('Light a fire', (body) => {
      body.innerHTML = `<div class="modal-hint">How many ${escapeHtml(name)} go on this fire? You have ${formatNumber(have)}. More logs make a bigger fire that burns longer and warms you more, from further away.</div>`;
      const row = document.createElement('div');
      row.className = 'dialogue-options';
      for (const n of [...[1, 5, 10, 25, 100].filter((k) => k < have), have]) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'dialogue-option';
        b.textContent = n === have && n !== 100 ? `All ${formatNumber(have)}` : String(n);
        b.addEventListener('click', () => { this.closeModal(); g.startFiremaking(logId, n); });
        row.appendChild(b);
      }
      body.appendChild(row);
    });
  }

  /** The class's active skills in full: the owner found them only on
   *  the action bar's hover, which phones never show. Yours follow the weapon in
   *  your hand, as the bar does; another class's show its own weapon's set. */
  _skillsSection(cls) {
    if (!cls) return '';
    const g = this.game, own = cls.id === g.jobClass;
    const baseline = abilitiesFor(cls.style, cls.id);
    const set = own ? g.currentAbilities() : baseline;
    const technique = CLASS_TECHNIQUES[cls.id];
    const row = (ab, detail = '') => {
      const passive = ab.kind === 'passive';
      const locked = !passive && own && !g.abilityUnlocked(ab);
      const bits = [];
      let timing = '';
      if (passive) bits.push('Passive', 'Always on');
      else {
        const times = own ? g.abilityTiming(ab) : abilityTiming(ab);
        const costs = [`${times.sp} SP`];
        if (cls.id === 'merchant' && ab.cost) costs.push('coins');
        if (ab.lifeCost) costs.push(`${Math.round(ab.lifeCost * 100)}% of your current life`);
        bits.push(own ? g.abilityCostText(ab) : costs.join(' + '), timingSummary(times));
        timing = timingDetails(times).map(part => `<span class="sk-timing">${escapeHtml(part)}</span>`).join('');
        if (ab.unlock > 1) bits.push(`from combat level ${ab.unlock}`);
      }
      if (detail) bits.push(detail);
      const weapon = own && set.includes(ab) ? g.weaponType() : cls.weapon;
      const key = !passive && shortcutLabel(g.shortcutBindings, ab.key);
      return `<div class="cp-row sk-row${locked ? ' locked' : ''}"><span class="cp-ic">${abilityIconHTML(ab.id, 28)}</span>`
        + `<span><span class="sk-copy"><b>${key ? `<kbd>${escapeHtml(key)}</kbd> ` : ''}${escapeHtml(ab.name)}</b> <i class="sk-meta sk-cost">${escapeHtml(bits.join(' · '))}</i>${timing}${escapeHtml(ab.desc)}${skillStrikeDetails(ab, weapon)}${own ? `<span class="sk-mutation-note">${mutationTip(g, ab)}</span>` : ''}</span>`
        + (own ? mutationButton(g, ab) : '')
        + `<button type="button" class="skill-play" data-preview-class="${cls.id}" data-preview-skill="${ab.id}" aria-label="Preview ${escapeHtml(ab.name)}" aria-expanded="false">${g.camera?.view3d?.portrait ? '3D preview' : 'Preview'}</button></span></div>`;
    };
    const gear = set.find((ab) => ab.setSkill);
    const ride = vehiclePassive(cls.id);
    const resource = PROFESSION_RESOURCE[cls.id];
    const meter = resource ? `<div class="cp-head"><b>${escapeHtml(resource)}</b> · ${escapeHtml(professionMeterGuide(cls.id))}</div>` : '';
    const mounted = ride ? `<div class="cp-head"><b>Class vehicle</b></div><div class="cp-list">${row(ride)}</div>` : '';
    const rows = set.filter((ab) => !ab.setSkill && !ab.alternate && ab.kind !== 'passive').map((ab) => row(ab)).join('');
    const heading = own ? 'for the weapon in your hand' : `with ${classWeaponNames(cls.id)}`;
    const skills = `<div class="cp-head"><b>Skills</b> · ${heading}</div><div class="cp-list">${rows}</div>`;
    const techniqueDetail = own && technique && !set.includes(technique) ? 'requires your class’s combat style' : '';
    const classSkill = technique ? `<div class="cp-head"><b>Class technique</b></div><div class="cp-list">${row(technique, techniqueDetail)}</div>` : '';
    const setSkill = gear ? `<div class="cp-head"><b>Gear skill</b></div><div class="cp-list">${row(gear, g.equipment.activeAWorthySet()?.name)}</div>` : '';
    const timing = `<p class="cp-head timing-guide">${own
      ? `<b>SP <span data-current-sp>${skillPointLabel(g)}</span> · Skill Haste ${hasteLabel(g)}</b>`
      : '<b>Base times before Haste</b>'} · Recover ${SP_REGEN} skill points per second. ASPD counts basic attacks per second. Skill Haste shortens only the variable part of casts and cooldowns.</p>`;
    const cast = '<p class="cp-head"><b>Casting</b> · Stand still and keep your target in range. You spend SP and start the cooldown when the skill fires. Press the same skill again to cancel for free. Moving, getting stunned, losing your target or changing weapons, spells or targets also cancels the cast. Your recovery skill can be used during a cast. Other ready skills interrupt the cast.</p>';
    const note = `<div class="cp-head"><b>Skill damage</b> · Before critical hits, a full skill strike beats your strongest normal attack. ${escapeHtml(ACTIVE_STRIKE_NOTE)}</div>`;
    const subjects = cls.id === 'tuition_teacher' ? tuitionGuideHTML() : '';
    const tip = JOB_TIPS[cls.id];
    const tactic = tip ? `<aside class="cp-job-tip"><b>Try this in PvE</b> ${escapeHtml(tip)}</aside>` : '';
    return tactic + manualComboGuide(g, cls) + timing + meter + mounted + skills + classSkill + subjects + setSkill + cast + note;
  }

  _bindSkillRows(panel) {
    for (const button of panel.querySelectorAll('[data-mutate-skill]'))
      button.addEventListener('click', () => openMutations(this, button.dataset.mutateSkill, button));
    // Use the class being browsed, including its own weapon, costs and timings.
    // Leave Preview and its playback controls outside the hover targets.
    for (const copy of panel.querySelectorAll('.sk-copy')) {
      const details = () => copy.innerHTML;
      this.bindSkillHover(copy, details);
      this.bindSkillHover(copy.closest('.sk-row').querySelector('.cp-ic'), details);
    }
  }

  /** A skill button's hover card: name, key, cost, cooldown and what it does. */
  _skillTipHTML(ab) {
    if (ab.kind === 'passive') return skillDescription(ab.name, ab.desc, 'Passive · Always on · View class skills');
    const g = this.game, cd = g.abilityCd[ab.id] || 0;
    const key = shortcutLabel(g.shortcutBindings, ab.key);
    const time = abilityTimeLabel(abilityTimeLeft(cd));
    const timing = g.abilityTiming(ab);
    const details = timingDetails(timing).map(part => `<br>${escapeHtml(part)}`).join('');
    const state = !g.abilityUnlocked(ab) ? `🔒 Unlocks at combat level ${ab.unlock}`
      : g.casting?.id === ab.id ? `Casting · ${abilityTimeLabel(Math.max(1, g.casting.remaining ?? g.casting.end - g.playMs))} left`
      : g.queuedAbility?.id === ab.id ? `Queued · ${time || 'after basic attack'} · press again to cancel`
      : g.armedAbility === ab.id ? 'Armed · starts when your target is in range'
      : cd > 0 ? `${g.abilityActive(ab.id) ? 'Active · ' : ''}Ready in ${time}${g.abilityQueueCandidate?.(ab) ? ' · press now to queue' : ''}`
      : g.abilityActive(ab.id) ? 'Active'
      : g.skillPoints < timing.sp ? `Need ${Math.ceil(timing.sp - g.skillPoints)} more SP`
      : g.lifeCostBlocked(ab) ? 'Life too low to use' : !g.canAffordAbility(ab) ? 'Not enough coins'
      : g.abilityQueueCandidate?.(ab) ? 'Press to queue after your basic attack' : 'Ready';
    return `<b>${escapeHtml(ab.name)}</b>${key ? ` (${escapeHtml(key)})` : ''}<br>${escapeHtml(ab.desc)}${skillStrikeDetails(ab, g.weaponType())}`
      + `<small><b>${escapeHtml(g.abilityCostText(ab))} · ${timingSummary(timing)}</b><br>SP ${skillPointLabel(g)} · Skill Haste ${hasteLabel(g)}${details}${timing.castMs ? '<br>Stand still to cast. Spend SP on release.' : ''}</small>`
      + (this._jobNext === ab.id ? `<b>Combo · ${escapeHtml(this._jobStatus)}</b><br>` : '')
      + `<i>${state}${ab.professionSpend ? ` · ${PROFESSION_RESOURCE[g.jobClass]} ${professionPoints(g)}/${PROFESSION_MAX}` : ''}</i>${mutationTip(g, ab)}${manualComboTip(g, ab, manualComboCue(g))}${awakeningTip(g, ab)}`
      + `<br><i>Hold to preview${ab.kind === 'attack' || ab.strike ? ' · Drag to aim' : ''} · Slide back or Esc to cancel</i>${autoSkillTip(g, ab)}`;
  }

  // ---------------- First-time tips ----------------
  // One small, dismissible tip at a time, each shown once per save (ui/tips.js),
  // as a slim card in the notification lane (noticelane.js) with a close button
  // and "Don't show tips" (the same switch as Settings > Tips).
  _tipsTick() {
    const g = this.game;
    if (this.lane?.has('tip')) return;
    if (this.modal || g.story?.scene || g.pendingStyleChoice || g.pendingClassChoice || !g.player.alive) return;
    if (g.tipsFromDevice) {
      // A save from before tips were saved: carry over what this device had
      // already dismissed, once, so a returning player isn't shown them again.
      g.tipsFromDevice = false;
      try { for (const id of JSON.parse(localStorage.getItem(TIPS_KEY) || '[]')) if (TIPS[id]) tipsSeen(g).add(id); } catch { /* ignore */ }
    }
    const id = nextTip(g);
    if (id) this.showTip(id);
  }

  showTip(id) {
    markTipSeen(this.game, id);   // seen as soon as it shows: a reload can't repeat it
    const lane = (this.lane ||= new NoticeLane(this));
    lane.dismissKind('tip');
    // The boss marker tip is urgent; the others wait their turn. Each puts
    // itself away after TIP_MS (tips.js), so none sits over the play area.
    lane.push({ kind: 'tip', key: `tip:${id}`, html: tipText(id, this._touchLayout?.matches), ttl: TIP_MS, priority: id === 'dodge' ? 2 : 0 });
  }

  /** "Don't show tips" on a tip card: the Settings switch, turned off. */
  tipsOff() {
    this.game.tipsOn = false;
    this.game.saveSoon = true;
    this.lane?.dismissKind('tip');
    this._tipsBtn?.refresh?.();
    this.game.msg('Tips are off. Settings > Tips turns them back on.', 'system');
  }

  // ---------------- Minimal HUD ----------------
  /** After loading saves, only a fresh character gets the focused first quest. */
  startStarterHud() {
    if (!this.game.pendingStyleChoice) return;
    this._starterHud = true;
    this._hudRoot = document.getElementById('game-root');
    this._hudRoot?.classList.add('starter-hud');
    const useBag = () => { this._starterBagTouched = true; };
    this.el.sidepanel?.addEventListener('pointerdown', useBag, { once: true, capture: true });
    this.el.sidepanel?.addEventListener('click', useBag, { once: true, capture: true });
  }

  _finishStarterHud() {
    if (!this._starterHud || this.game.firstJourney?.phase === 'offer') return;
    this._starterHud = false;
    this._hudRoot?.classList.remove('starter-hud');
    // Clear the default desktop Bag when the player has chosen what to do.
    // An explicitly used or remembered panel keeps the player's layout.
    if (!this._starterBagTouched && this._collapse.panel === undefined && this._panelView === 'inventory'
      && !this.el.sidepanel?.classList.contains('collapsed')) this._collapseApply.panel(true);
    this._minimalHudTick();
  }

  // With the setting on, the side panel, chat log, objectives and labels tuck
  // away while you're exploring (out of combat, nothing open), leaving the
  // orbs, minimap, adrenaline and action buttons. Hovering or tapping where a
  // panel was brings everything back for a few seconds (see .hud-min in main.css).
  _initMinimalHud() {
    const peek = () => { this._hudPeekUntil = this._now() + 8000; this._minimalHudTick(); };
    for (const id of ['sidepanel', 'chatbox']) {
      const el = document.getElementById(id);
      el?.addEventListener('pointerdown', peek, true);
      el?.addEventListener('click', peek, true);   // the number keys "click" the tabs
    }
    onRedraw(this, 'tick', () => this._minimalHudTick());
  }

  _now() { return typeof performance !== 'undefined' ? gameNow() : Date.now(); }

  _minimalHudTick() {
    const root = this._hudRoot || (this._hudRoot = document.getElementById('game-root'));
    if (!root) return;
    const g = this.game;
    const starter = this._starterHud && this._touchLayout?.matches && !g.story?.scene;
    const on = !!(g.minimalHud || starter) && g.player.alive && !g.cine?.inFight && !this.modal && this._now() > (this._hudPeekUntil || 0);
    root.classList.toggle('hud-min', on);
  }

  // ---------------- Settings ----------------
  startContentPack() {
    return this._contentPackSettings?.startAutoDownload();
  }

  /** Search only reveals a setting. Even a result like Import save still
   *  needs its own deliberate button press after arriving here. */
  revealSetting(id) {
    const match = this._settingRows?.get(id);
    if (!match || this.modal?.locked) return false;
    if (this.modal) this.closeModal();
    const { control, page } = match;
    this._setPage = page;
    showSettingsPage(this.el.settings, page);
    this.showPanelView('settings');
    const focus = control.querySelector('input, [aria-checked="true"], #set-pack-title') || control;
    const jump = this.el.settings.querySelector('.set-jump');
    control.style.scrollMarginBlockStart = (jump.offsetHeight + 8) + 'px';
    focus.focus({ preventScroll: true });
    control.scrollIntoView({ block: 'center', inline: 'nearest' });
    return true;
  }

  // Grouped cards (Account, Sound, Display, Gameplay, Help) of label + switch
  // rows, the same switch as Auto battle (.ab-switch). A row's title still
  // reads "Sound: On", the words the old pill buttons showed. One card shows
  // at a time, picked with the pills at the top (settingsui.js).
  _buildSettingsPanel() {
    const p = this.el.settings;
    p.innerHTML = '';
    const jump = p.appendChild(document.createElement('nav'));
    jump.className = 'set-jump';
    jump.setAttribute('aria-label', 'Settings sections');
    const banner = p.appendChild(settingsBanner(this.game, p));
    // Jump to the real setting. The summary never changes a preference.
    banner.querySelector('.sb-sound').addEventListener('click', () => this.revealSetting('Sound'));
    banner.querySelector('.sb-gfx').addEventListener('click', () => this.revealSetting('Graphics'));
    banner.querySelector('.sb-layout').addEventListener('click', () => this.openTouchLayout());
    let group = p;
    // The search index follows the actual controls (including optional ones).
    // Rebuild it with the panel so no match points at a discarded button.
    this._settingRows = new Map();
    this.settingCommands = [];
    const index = (label, control) => {
      if (this._settingRows.has(label)) return;
      const page = group.dataset.page;
      this._settingRows.set(label, { control, page });
      this.settingCommands.push(settingCommand(label, page));
    };
    const heading = (text) => {
      const title = group.appendChild(document.createElement('h3'));
      title.className = 'set-subheading';
      title.textContent = text;
    };
    // A card of settings under a small heading; what follows goes in it.
    const sec = (label) => {
      group = p.appendChild(document.createElement('div'));
      group.className = 'set-group';
      group.dataset.page = label;
      const h = group.appendChild(document.createElement('h2'));
      h.className = 'set-section';
      h.textContent = label;
      h.insertBefore(sectionArt(label), h.firstChild);
      h.tabIndex = -1;
      const link = jump.appendChild(document.createElement('button'));
      link.type = 'button';
      link.textContent = label;
      link.dataset.page = label;
      link.addEventListener('click', () => {
        this._setPage = label;
        showSettingsPage(p, label);
        if (label === 'Display') this._contentPackSettings?.refresh();
        h.style.scrollMarginBlockStart = (jump.offsetHeight + 6) + 'px';
        h.focus({ preventScroll: true });
        h.scrollIntoView({ block: 'start' });
      });
      return group;
    };
    const mk = (label, fn, danger) => {
      const b = document.createElement('button');
      b.textContent = label;
      b.className = danger ? 'set-act danger' : 'set-act';
      b.addEventListener('click', fn);
      group.appendChild(b);
      index(label, b);
      return b;
    };
    // A label + switch row. `isOn` reads the setting, `flip` changes it; the
    // row redraws itself after (and on `.refresh()`, for changes made elsewhere).
    const row = (label, isOn, flip) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'set-row';
      b.setAttribute('role', 'switch');
      b.innerHTML = `<span class="set-lbl"></span>${noteHTML(label)}<span class="ab-switch" aria-hidden="true"><i></i></span>`;
      b.querySelector('.set-lbl').textContent = label;
      fillNote(b, label);
      b.refresh = () => {
        const on = !!isOn();
        b.classList.toggle('on', on);
        b.setAttribute('aria-checked', on ? 'true' : 'false');
        b.title = `${label}: ${on ? 'On' : 'Off'}`;
      };
      b.addEventListener('click', () => { flip(); b.refresh(); });
      b.refresh();
      group.appendChild(b);
      index(label, b);
      return b;
    };
    // A row with a few choices (World labels: Smart / All / Off): its value on a chip, a tap moves to the next.
    const cycle = (label, value, next) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'set-row set-cycle';
      b.innerHTML = `<span class="set-lbl"></span>${noteHTML(label)}<span class="set-val"></span>`;
      b.querySelector('.set-lbl').textContent = label;
      fillNote(b, label);
      const show = () => { const v = value(); b.querySelector('.set-val').textContent = v; b.title = `${label}: ${v}`; };
      b.addEventListener('click', () => { next(); show(); });
      show();
      group.appendChild(b);
      index(label, b);
      return b;
    };
    const au = () => this.game.audio;

    // ---- Account: who you are, and your save ----
    const account = sec(browserEdition ? (desktopApp || phoneSolo ? 'Offline solo save' : 'Browser save') : 'Account');
    account.classList.add('set-pairs');   // its actions two to a row
    // Account and cloud save (accountui.js fills this in; its own heading is
    // hidden here, under this card's).
    const acct = account.appendChild(document.createElement('div'));
    import('./accountui.js').then((m) => m.accountSettings(acct)).catch(() => {});
    mk('Save game now', () => { import('../game/save.js').then((m) => {
      const saved = m.saveGame(this.game);
      if (saved) this.game.msg('Game saved.', 'system');
      else if (saved === null) this.game.msg('Saving is paused: reload the page to carry on.', 'system');
      else this.game.msg('Could not save: this browser\'s storage is full or blocked. Your progress is not being kept.', 'system');
    }); }).classList.add('set-wide');
    this._stopInstallListener?.();
    if (!isInstalled()) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'set-act set-wide install-app';
      this._stopInstallListener = mountInstallSetting(this, btn);
      account.insertBefore(btn, acct.nextSibling);
      index('Install A-Worthy Adventure', btn);
    }
    // Carry a character to another browser, device or web address (saves live
    // in one site's storage, so they don't follow the player on their own).
    mk('Export save', () => this.openExportSave());
    mk('Import save', () => this.openImportSave());
    mk('Delete save & restart', () => this.openFeature(import('./accountui.js'), 'openDeleteCharacter'), true);

    // ---- Sound: the three switches, then the three volume sliders together ----
    sec('Sound');
    row('Sound', () => !(au() && au().muted), () => { const a = au(); if (a) { a.unlock(); a.toggle(); } });
    row('Music', () => !!au()?.musicOn, () => { const a = au(); if (a) { a.unlock(); a.toggleMusic(); } });
    row('Ambience', () => au()?.ambienceOn !== false, () => { const a = au(); if (a) { a.unlock(); a.toggleAmbience(); } });
    // Volume sliders: everything, then the sound effects and the music on their own.
    const slider = (label, level, set, sample) => {
      const vol = document.createElement('label');
      vol.className = 'set-slider';
      const pct = Math.round((level ?? 1) * 100);
      vol.innerHTML = `<span>${label} <b>${pct}%</b></span><input type="range" min="0" max="100" step="5" value="${pct}">`;
      vol.querySelector('input').addEventListener('input', (e) => {
        const v = Number(e.target.value);
        vol.querySelector('b').textContent = `${v}%`;
        const a = this.game.audio;
        if (a) { a.unlock(); set(a, v / 100); }
      });
      if (sample) vol.querySelector('input').addEventListener('change', () => this.game.audio?.play('pickup'));
      group.appendChild(vol);
      index(label === 'Music' ? 'Music volume' : label, vol);
    };
    slider('Volume', au()?.volume, (a, v) => a.setVolume(v), true);
    slider('Sound effects', au()?.sfxVolume, (a, v) => a.setSfxVolume(v), true);
    slider('Music', au()?.musicVolume, (a, v) => a.setMusicVolume(v), false);

    // ---- Display: what is drawn, and how (accessibility included) ----
    sec('Display');
    const refreshDevice = this.game.deviceProfile ? deviceProfileControl(this, group, index) : null;
    if (typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches) {
      heading('Touch controls');
      const setup = mk('Touch layout', () => this.openTouchLayout());
      setup.classList.add('set-wide');
      mk('Personalise HUD', () => this.openHudEditor());
      const guide = document.createElement('p');
      guide.className = 'set-hint';
      guide.textContent = 'Adjust the joystick, quick actions and combat buttons separately for portrait and landscape. Hold a bag item or equipped piece for details and actions.';
      group.appendChild(guide);
      row('Swipe between tabs', this.swipeTabs.enabled, this.swipeTabs.toggle);
    }
    if (this.game.desktopDisplay) {
      heading('Desktop tools');
      const tools = group.appendChild(document.createElement('div'));
      tools.className = 'desk-tools';
      const tool = (label, method) => {
        const button = mk(label, () => {
          if (typeof this[method] === 'function') this[method]();
          else this.game.msg('Desktop tools are unavailable in this window. Reopen the game to retry.', 'system');
        });
        tools.appendChild(button);
      };
      tool('HUD layout', 'openDeskLayout');
      tool('Arrange windows', 'openDeskWindows');
      tool('Desktop action bar', 'openDeskBar');
      tool('Session statistics', 'openDeskStats');
      tool('Performance dashboard', 'openDesktopPerformance');
      computerControlRows(this.game, row);
      heading('Graphics & power');
    } else {
      heading('Graphics & camera');
      mk('Performance dashboard', () => this.openDesktopPerformance?.()).classList.add('set-wide');
    }
    // Low graphics draws flat and keeps the selected camera angle for later.
    let angleRow = null, depthRow = null;
    const depthEnabled = () => this.game.depthView !== false;
    const profiles = graphicsControl(this.game, preset => {
      this.setGraphics(preset);
      if (preset === 'performance') {
        if (!depthEnabled()) { this.game.depthView = true; this.game.saveSoon = true; }
        this.game.depthPaused = false;
      }
      this._refreshDisplaySettings();
    });
    group.appendChild(profiles);
    index('Graphics', profiles.querySelector('select'));
    this.viewSwitch = mk(this.game.camera.view3d ? 'Switch to 2.5D' : 'Play this character in 3D',
      () => this.toggleWorldView?.());
    this.viewSwitch.classList.add('set-wide');
    this.viewStatus=group.appendChild(document.createElement('p'));
    this.viewStatus.className='set-wide set-hint';
    this.viewStatus.setAttribute('role','status');
    this.viewStatus.hidden=true;
    this.syncWorldStatus?.();
    addZoomSetting(this, group, index);
    mk('3D player guide',()=>this.openGuide3D()).classList.add('set-wide');
    mk('Practise all classes in 3D',()=>visitStudio(this,'practice')).classList.add('set-wide');
    mk('Save & open 3D gallery',()=>visitStudio(this,'gallery')).classList.add('set-wide');
    const trialNote = document.createElement('p');
    trialNote.className = 'set-hint';
    trialNote.textContent = 'Play in 3D keeps your character and progress. Drag the camera button or middle mouse to orbit. Practice opens a separate Kampong Glam session. Press Q there to try any class.';
    group.appendChild(trialNote);
    mk('Reset performance learning', () => {
      this.resetPerformanceLearning?.();
      this.game.msg('Automatic graphics will learn fresh settings on this device as you play.', 'system');
    }).classList.add('set-wide');
    const refreshDesktop = this.game.desktopDisplay ? desktopControls(this, group, index) : null;
    const frameSwitch = (label, key) => row(label, () => !!this.game[key],
      () => this.setFramePreference?.(key, !this.game[key]));
    const highRefreshRow = this.game.desktopDisplay ? null : frameSwitch('High refresh rate', 'highRefresh');
    const smoothRow = frameSwitch('Maximum Smoothness', 'maxSmoothness');
    const batteryRow = row('30 FPS battery mode', () => !!this.game.batteryFrameRate,
      () => {
        this.setBatteryFrameRate?.(!this.game.batteryFrameRate);
        this._refreshDisplaySettings();
      });
    if (document.fullscreenEnabled && document.documentElement.requestFullscreen &&
        (this.game.desktopDisplay || !isInstalled())) {
      const fullscreen = mk('Toggle full screen', async () => {
        try {
          if (document.fullscreenElement) await document.exitFullscreen();
          else await document.documentElement.requestFullscreen();
        } catch {
          this.game.msg(desktopApp ? 'Choose Window → Toggle Full Screen from the app menu.' : 'Full screen is unavailable in this browser. You can install the game from the browser menu.', 'system');
        }
      });
      fullscreen.classList.add('set-wide');
    } else if (navigator.maxTouchPoints && /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent) &&
        !isInstalled()) {
      const hint = document.createElement('p');
      hint.className = 'set-install-hint';
      hint.textContent = 'For more room in Safari, tap Share → Add to Home Screen. Open A-Worthy from its new icon.';
      group.appendChild(hint);
    }
    if (navigator.gpu) row('Experimental WebGPU effects', () => !!this.game.experimentalWebGPU, () => {
      const enabled = this.game.experimentalWebGPU = !this.game.experimentalWebGPU;
      try { localStorage.setItem('awa-gpu-effects', enabled ? '1' : '0'); } catch { /* Just this session. */ }
    });
    mk('Island phone', () => this.openPhone?.());
    if (!privateEdition) mk('Shared island', () => this.openSharedIsland?.());
    if (!privateEdition && !desktopApp) mk('App updates', () => this.openAppUpdates?.());
    const wakeRow = this.toggleScreenWake && row('Keep screen awake', () => !!this.game.keepScreenOn, () => this.toggleScreenWake());
    const backgroundRow = row('Background progress', () => this.game.backgroundEnabled !== false, () => {
      this.setBackgroundEnabled?.(this.game.backgroundEnabled === false);
      if (!this.game.backgroundEnabled && this.game.autoAway) this.toggleAutoAway?.();
      autoRow?.refresh();
      refreshDevice?.();
    });
    const autoRow = privateEdition ? null : row('Automatic server handoff', () => !!this.game.autoAway && !!this.game.backgroundEnabled,
      () => this.toggleAutoAway?.());
    mk('Training plan', () => this.openTrainingPlan());
    if (!privateEdition) mk('Last away report', () => this.openAwayReport?.());
    if (!privateEdition) mk('Continue on server', () => this.continueOnServer?.()).classList.add('set-wide');
    const awayHint = group.appendChild(document.createElement('p'));
    awayHint.className = 'set-hint';
    awayHint.textContent = browserEdition
      ? (desktopApp || phoneSolo ? 'Keep the game open for background progress. Closing the app pauses solo play.'
        : 'Keep this tab open for background progress. Closing it stops play until you return.')
      : privateEdition
      ? 'Private edition · Leave the launcher running and the game tab open for background progress.'
      : 'Start an automatic activity or a batch, then hand it over before closing the game. Your character can work for up to 8 hours.';
    this._pushCleanup?.();
    this._pushCleanup = privateEdition || desktopApp ? null : mountAwayPush(this, group, index);
    // The tilted 2.5D camera (render/depthview.js). Its label says when it is
    // not showing although on: paused to keep a slow moment smooth, flat in
    // Automatic's lean step (phonePerformance.js autoLean), or Low graphics.
    // A tap while paused turns it back on (and keeps it on for the visit).
    depthRow = row('Depth view', () => depthEnabled() && !this.game.depthPaused, () => {
      const game = this.game;
      if (depthEnabled() && game.depthPaused) keepDepth(game);
      else {
        game.depthView = !depthEnabled();
        if (game.depthView) keepDepth(game);
      }
      game.saveSoon = true;
      if (game.depthView && game.lowFx) game.msg('Choose Automatic, Balanced or a higher graphics profile to use Depth view.', 'system');
      angleRow?.refresh();
    });
    {
      const plain = depthRow.refresh, lbl = depthRow.querySelector('.set-lbl');
      depthRow.refresh = () => {
        plain();
        const g = this.game;
        lbl.textContent = !depthEnabled() ? 'Depth view'
          : g.lowFx ? 'Depth view (flat in this profile)'
            : g.depthPaused ? 'Depth view (paused to keep things smooth)'
              : g.graphicsProfile === 'automatic' && g.autoRenderStep >= 2 ? 'Depth view (flat to keep things smooth)' : 'Depth view';
      };
    }
    // How far the depth view's camera leans back (render/projection.js): three
    // choices side by side, the current one lit; faded while Depth view is off.
    angleRow = group.appendChild(document.createElement('div'));
    angleRow.className = 'set-row set-seg';
    index('Camera angle', angleRow);
    const angleLbl = angleRow.appendChild(document.createElement('span'));
    angleLbl.className = 'set-lbl'; angleLbl.textContent = 'Camera angle';
    const segs = angleRow.appendChild(document.createElement('span'));
    segs.className = 'set-segs'; segs.setAttribute('role', 'radiogroup'); segs.setAttribute('aria-label', 'Camera angle');
    for (const [id, name] of [['gentle', 'Gentle'], ['deep', 'Deep'], ['deeper', 'Deeper']]) {
      const b = segs.appendChild(document.createElement('button'));
      b.type = 'button'; b.textContent = name; b.dataset.angle = id; b.setAttribute('role', 'radio');
      b.addEventListener('click', () => { this.game.cameraAngle = id; this.game.saveSoon = true; angleRow.refresh(); });
    }
    const angleNote = angleRow.appendChild(document.createElement('span'));
    angleNote.className = 'set-desc';
    angleNote.textContent = SETTING_NOTES['Camera angle'];
    angleRow.refresh = () => {
      for (const b of segs.children) {
        const on = b.dataset.angle === (this.game.cameraAngle || 'deep');
        b.classList.toggle('on', on);
        b.setAttribute('aria-checked', on ? 'true' : 'false');
      }
      angleRow.classList.toggle('off', !depthRequested(this.game));
    };
    let immersiveRow;
    this._refreshDisplaySettings = () => {
      refreshDevice?.();
      backgroundRow.refresh();
      autoRow?.refresh(); wakeRow?.refresh();
      immersiveRow?.refresh();
      profiles.refresh();
      refreshDesktop?.();
      smoothRow.refresh();
      highRefreshRow?.refresh();
      if (highRefreshRow) {
        highRefreshRow.querySelector('.set-desc').textContent = this.game.batteryFrameRate
          ? 'Battery mode limits the world to 30 FPS. Your high refresh preference is kept.'
          : SETTING_NOTES['High refresh rate'];
      }
      batteryRow.hidden = this.game.graphicsProfile === 'battery';
      if (this.game.manualBatteryLimit && !batteryRow.hidden) {
        const note = profiles.querySelector('.set-desc');
        note.textContent += ' Your 30 FPS limit is on.';
      }
      batteryRow.refresh();
      depthRow.refresh(); angleRow.refresh(); p.setBanner?.refresh();
    };
    this._refreshDisplaySettings();
    // A small readout of frame times and what fills each frame, for a screenshot
    // of what is slow (perfhud.js; main.js keeps the choice on this device).
    row('Show performance', () => !!this.perfOn, () => this.setPerf?.(!this.perfOn));
    // Phones keep the minimap's camera and day/night badges off the HUD
    // (compact.css), so both are here too: postcard mode, and the time of day
    // (updateDayNight keeps it current).
    this._clockLine = group.appendChild(document.createElement('div'));
    this._clockLine.className = 'set-clock';
    this.updateDayNight();
    mk('Postcard mode: snap this view (O)', () => document.getElementById('photo-btn')?.click());

    heading('HUD & reading');
    row('Minimal HUD', () => !!this.game.minimalHud, () => {
      this.game.minimalHud = !this.game.minimalHud;
      this.game.saveSoon = true;
      if (this.game.minimalHud) this.game.msg('Minimal HUD: panels tuck away while you explore. Hover or tap where they were to bring them back.', 'system');
      this._hudPeekUntil = this._now() + 4000;   // don't vanish the button you just pressed
      this._minimalHudTick();
    });
    // The secondary HUD fades while you explore and comes back on a touch (immersivehud.js).
    immersiveRow = row('Immersive HUD', () => this.game.immersiveHud !== false, () => {
      this.game.immersiveHud = this.game.immersiveHud === false;
      this.game.saveSoon = true;
      this.immersiveHud?.wake?.();
      refreshDevice?.();
    });
    // XP display: Combined / Per skill / Off (xpdisplay.js).
    cycle('XP display', () => XP_DISPLAY_NAMES[xpDisplayMode(this.game)], () => {
      this.game.xpDisplay = nextXpDisplay(xpDisplayMode(this.game));
      this.game.saveSoon = true;
      this.xpHud?.refresh();
    });
    // World labels: Smart (only what matters now), All, or Off. See render/worldlabels.js.
    cycle('World labels', () => LABEL_MODE_NAMES[labelMode(this.game)], () => {
      this.game.worldLabels = nextLabelMode(labelMode(this.game));
      this.game.saveSoon = true;
    });
    // The side panel sizes itself to the device (panelsize.js autoPanelSize:
    // no size choice any more); on a touch screen, bigger menu text if wanted.
    const ps = this.panelSize;
    if (ps instanceof PanelSizer) row('Bigger menu text', () => ps.bigText, () => ps.setBigText(!ps.bigText));
    // Accessibility: saved with the other settings; uifx.js puts them on <body>.
    // (No Text size setting any more: it enlarged panels with CSS zoom, which
    // iPhone Safari hit-tests a few pixels off, so taps missed their buttons.)
    const access = () => { this._accessSig = applyAccessibility(this.game); this.game.saveSoon = true; };
    row('Colour-blind friendly', () => !!this.game.colourBlind, () => { this.game.colourBlind = !this.game.colourBlind; access(); });
    heading('Effects & motion');
    row('Reduce motion', () => !!this.game.reduceMotion, () => { this.game.reduceMotion = !this.game.reduceMotion; access(); });
    // Screen shake on big hits and crits (render/juice.js); Reduce motion turns it off too.
    row('Screen shake', () => this.game.screenShake !== false, () => {
      this.game.screenShake = this.game.screenShake === false;
      this.game.saveSoon = true;
    });
    // A short buzz on crits, big hits, boss kills, level-ups and quests (haptics.js).
    row('Vibration', () => this.game.vibration !== false, () => {
      this.game.vibration = this.game.vibration === false;
      this.game.saveSoon = true;
      if (this.game.vibration) this.haptics?.play?.('crit');   // a taste of it
    });
    const vibHint = group.appendChild(document.createElement('div'));
    vibHint.className = 'set-hint';
    vibHint.textContent = 'Available in supported browsers. Safari on iPhone does not support vibration.';
    if (!privateEdition && !desktopApp) {
      heading('Downloads');
      group.appendChild(this._contentPackSettings ||= contentPackSettings(undefined, this.game));
      index('Downloadable content pack', this._contentPackSettings);
    }

    // ---- Gameplay ----
    sec('Gameplay');
    mk('Beginner guide & class change', () => openNewcomer(this)).classList.add('set-wide');
    mk('Keyboard shortcuts (?)', () => this.openKeyboardGuide());
    mk('Touch layout', () => this.openTouchLayout());
    if (this.controller) {
      this._controllerSwitch = row('Game controller', this.controller.enabled, this.controller.toggle);
      const guide = group.appendChild(document.createElement('p'));
      guide.className = 'set-hint';
      const fifth = vehiclePassive(this.game.jobClass) ? 'Your vehicle is always active.' : 'Click the right stick for skill 5.';
      guide.textContent = `Pair a standard controller, press a button and release it. Move with the left stick or D-pad. Tilt the right stick to turn the 3D world camera. A interacts, B goes back, X attacks and Y changes target. LB, RB, LT and RT use skills 1–4. ${fifth} Merchants can click the left stick to cycle companion commands. Select uses the quick slot. Start toggles the menu. Use touch or mouse inside menus.`;
    }
    // Tapping the dim space around a window closes it (windowease.js); some prefer the ✕ alone.
    row('Tap outside a window to close it', () => this.game.tapClose !== false, () => toggleTapClose(this.game));
    this._tipsBtn = row('Tips', () => this.game.tipsOn !== false, () => {
      this.game.tipsOn = this.game.tipsOn === false;
      this.game.saveSoon = true;
      if (!this.game.tipsOn) this.lane?.dismissKind('tip');
    });
    mk('Show tips again', () => {
      try { localStorage.removeItem(TIPS_KEY); } catch {}
      this.game.tipsSeen = new Set();
      this.game.tipsOn = true;
      this.game.saveSoon = true;
      this._tipsBtn.refresh();
      this.game.msg('Tips will show again as you play.', 'system');
    });

    // ---- Help ----
    sec('Help');
    mk('Opening quest', () => this.openFirstJourney());
    mk('Keyboard shortcuts (?)', () => this.openKeyboardGuide());
    mk('Touch layout', () => this.openTouchLayout());
    mk('Compendium: how the game works', () => openCompendium(this));
    const hint = document.createElement('div');
    hint.className = 'hint';
    hint.textContent = 'Use active skills when their cooldown ends and you have enough SP. Stand still until the cast finishes. Passive skills are always on. Eat food to heal and bank your loot. Your progress auto-saves.';
    group.appendChild(hint);
    showSettingsPage(p, this._setPage || account.dataset.page);   // the last section chosen, kept through a rebuild
  }

  openGuide3D() { adventureGuide(this); }
  openLocalMatch(kind) {
    const play=kind==='party'
      ? import('../local-3d/party.js').then(m=>m.openPartyPractice({ui:this}))
      : import('../local-3d/arena.js').then(m=>m.openLocalArena({ui:this}));
    play.catch(()=>this.game.msg('Local match could not load. Reopen Combat and try again.','system'));
  }
  openKeyboardGuide() { openKeyboardControls(this); }

  /** The save as a code to copy out. Buttons and a plain textarea, so it works
   *  the same with a mouse or a finger. */
  openExportSave() {
    const code = exportSaveCode(this.game);
    this.openModal('Export save', (body) => {
      if (!code) {
        body.innerHTML = `<div class="modal-hint">${this.game.pendingStyleChoice ? 'There is nothing to export yet: pick a class first.'
          : 'There is no save here to export. Reload the page and try again.'}</div>`;
        return;
      }
      body.innerHTML = '<p class="save-xfer-note">Copy this code and keep it somewhere safe. To carry on elsewhere, open the game there and paste it into <b>Settings → Import save</b>.</p>' +
        '<textarea class="save-code" readonly rows="6" spellcheck="false"></textarea><div class="study-row save-xfer-actions"></div>';
      const ta = body.querySelector('textarea');
      ta.value = code;
      // One tap selects the whole code, ready for the system Copy menu.
      const selectAll = () => { ta.focus(); ta.setSelectionRange(0, ta.value.length); };
      ta.addEventListener('focus', selectAll);
      const copy = document.createElement('button');
      copy.className = 'wm-go';
      copy.textContent = 'Copy';
      copy.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(code); copy.textContent = 'Copied!'; return; } catch { /* fall back below */ }
        // No clipboard access (older browsers, insecure pages): select it instead.
        selectAll();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch { /* ignore */ }
        copy.textContent = ok ? 'Copied!' : 'Selected: copy it now';
      });
      body.querySelector('.save-xfer-actions').appendChild(copy);
    });
    this.modal.kind = 'saveExport';
  }

  /** Paste a save code to replace this browser's save. The current save is kept
   *  as a backup, and the page reloads so the imported game starts cleanly.
   *  From the class picker (a returning player on a new address), back() goes
   *  back to it, and the modal can't be closed in between. */
  openImportSave(back = null) {
    this.openModal('Import save', (body) => {
      body.innerHTML = '<p class="save-xfer-note">Paste a save code from <b>Export save</b>. It replaces the character saved here; your current save is kept as a backup. Close any other tabs with the game open first.</p>' +
        '<textarea class="save-code" rows="6" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="AWA1:…"></textarea>' +
        '<div class="save-xfer-msg" role="status"></div><div class="study-row save-xfer-actions"></div>';
      const ta = body.querySelector('textarea'), msg = body.querySelector('.save-xfer-msg');
      const go = document.createElement('button');
      go.className = 'wm-go';
      go.textContent = 'Import';
      go.addEventListener('click', () => {
        const res = importSaveCode(ta.value);
        msg.textContent = res.ok ? 'Save imported! Loading your character…' : res.error;
        msg.className = 'save-xfer-msg ' + (res.ok ? 'ok' : 'no');
        if (!res.ok) return;
        go.disabled = ta.disabled = true;
        if (backBtn) backBtn.disabled = true;
        if (this.modal) this.modal.locked = true;   // nothing else to do now but reload
        // An imported character has played before: don't greet it with beginner tips.
        try { localStorage.setItem(TIPS_KEY, JSON.stringify(Object.keys(TIPS))); } catch { /* ignore */ }
        setGameTimeout(() => location.reload(), 900);
      });
      ta.addEventListener('input', () => { msg.textContent = ''; msg.className = 'save-xfer-msg'; });
      const actions = body.querySelector('.save-xfer-actions');
      let backBtn = null;
      if (back) {
        backBtn = document.createElement('button');
        backBtn.className = 'wm-go';
        backBtn.textContent = 'Back';
        backBtn.addEventListener('click', () => { if (this.modal) this.modal.locked = false; back(); });
        actions.appendChild(backBtn);
      }
      actions.appendChild(go);
    });
    this.modal.kind = 'saveImport';
    if (back) {
      this.modal.locked = true;
      if (this.el.modalClose) this.el.modalClose.classList.add('hidden');
    }
  }

  /** Another tab has changed the save. Keep this tab from overwriting it. */
  showSaveReplacedElsewhere() {
    if (this.modal) { this.modal.locked = false; this.closeModal(); }
    this.openModal('Save replaced', (body) => {
      body.innerHTML = '<p class="save-xfer-note">Another tab changed your save. This tab has stopped saving to protect your progress. Reload to continue from the latest save.</p><div class="study-row save-xfer-actions"></div>';
      const b = document.createElement('button');
      b.className = 'wm-go';
      b.textContent = 'Reload';
      b.addEventListener('click', () => location.reload());
      body.querySelector('.save-xfer-actions').appendChild(b);
    });
    this.modal.kind = 'saveReplaced';
    this.modal.locked = true;
    if (this.el.modalClose) this.el.modalClose.classList.add('hidden');
  }

  // ---------------- Boss battle bar ----------------
  updateBossBar() {
    if (!this.el.bossBar) return;
    const phase = this.game.firstJourney?.phase;
    const starting = this.modal?.kind === 'classpick' || (this._touchLayout?.matches
      && (phase === 'offer' || phase === 'field' || phase === 'bank' || phase === 'explore'));
    const boss = battleBarFoe(this.game, starting);
    if (boss && !this._battleCardFoe) this.lane?.onEngage?.();
    this._battleCardFoe = boss;
    this._renderClassPlaystyleCue();
    const on = !!boss;
    renderBossParts(this, on ? boss : null);
    document.body.classList.toggle('boss-on', on);   // lets the tracker/tips move out of its way
    this.el.bossBar.classList.toggle('hidden', !on);
    this.placeReaction?.();
    if (!on) { this.lane?.setWarning?.(false); return; }
    renderBossBar(this, boss);   // name, life, mechanic badge, threat frame, portrait (bossbar.js)
    this.lane?.setWarning?.(this.el.bossBar.classList.contains('warn'));
  }

  // ---------------- Day/night badge ----------------
  updateDayNight() {
    const g = this.game;
    if (!this.el.daynightBadge) return;
    if (!this._dnInit) {
      this.el.daynightSun.innerHTML = sunIconSVG(18);
      this.el.daynightMoon.innerHTML = moonIconSVG(18);
      this._dnInit = true;
    }
    const night = g.isNight();
    this.el.daynightBadge.classList.toggle('night', night);
    setStyle(this.el.daynightSun, 'opacity', night ? 0 : 1);
    setStyle(this.el.daynightMoon, 'opacity', night ? 1 : 0);
    const when = `${night ? 'Night' : 'Day'} · ${g.clockLabel()}`;
    // The badge's tooltip only matters while pointed at: the clock moves every
    // tick, and rewriting the title each time restyled the HUD as often.
    const badge = this.el.daynightBadge;
    this._dnWhen = when;
    this.phoneField?.time(when);
    if (!this._dnHover) {
      this._dnHover = true;
      const show = () => { if (badge.title !== this._dnWhen) badge.title = this._dnWhen; };
      badge.addEventListener('pointerenter', show);
      badge.addEventListener('focus', show);
      show();
    } else if (badge.title !== when && badge.matches(':hover')) badge.title = when;
    const cl = this._clockLine;
    if (cl && cl._when !== when) { cl._when = when; setText(cl, `${night ? '🌙' : '☀️'} Time of day: ${when}`); }
  }

  // ---------------- Health and combat resources ----------------
  renderHp() {
    const hp = this.game.player.hp;
    const max = this.game.maxHp();
    renderHpBar(this, hp, max, this.game.player.alive, this.game.player.ward);   // the HUD's life bar (hpbar.js), and a Grace ward
  }

  renderRun() {
    if (!this.el.runOrb?.isConnected) return;
    const orb = this.el.runOrb, value = Math.round(this.game.runEnergy);
    if (orb._value === value && orb._running === this.game.running) return;
    orb._value = value;
    orb._running = this.game.running;
    setText(this.el.runOrbVal || orb, `${value}%`);
    orb.classList.toggle('active', this.game.running);
  }

  renderSpec() {
    const { game, el } = this, orb = el.specOrb;
    if (!orb) return;
    const selected = game.selectedWeaponSpecial(), specials = game.weaponSpecials();
    const energy = Math.round(game.specEnergy), spec = selected?.spec;
    const armed = !!(spec && game.specArmed);
    setText(el.specOrbVal, energy);
    orb.classList.toggle('armed', armed);
    orb.classList.toggle('disabled', !spec);
    hudFlag('spec-off', !spec);
    const fill = Math.max(0, Math.min(1, energy / 100)).toFixed(3);   // the bar's width (vitals.css), written on a change
    if (orb.style.getPropertyValue?.('--fill') !== fill) orb.style.setProperty('--fill', fill);
    if (orb._specArmed !== armed) {
      orb._specArmed = armed;
      orb.setAttribute('aria-pressed', String(armed));
    }
    const name = spec ? `Special · ${spec.name} (${spec.cost}% energy)` : 'Special attack';
    const action = armed ? 'Tap or press Q to disarm.' : 'Tap or press Q to strike now or arm until a foe is in range.';
    const choice = specials.length > 1 ? ' Choose a different special in the Combat panel.' : '';
    const label = spec ? `${name}, ${energy}% available` : name;
    if (orb._specLabel !== label) {
      orb._specLabel = label;
      orb.setAttribute('aria-label', label);
    }
    const title = spec ? [name, spec.desc || spec.description, action + choice].filter(Boolean).join('\n')
      : 'Equip a weapon with a special attack';
    if (orb.title !== title) orb.title = title;
    this._renderCombatSpecials(specials, selected?.weaponId, armed, energy);
  }

  _renderCombatSpecials(specials, selectedId, isArmed, energy) {
    if (!this._specialPanel) return;
    setHidden(this._specialPanel, !specials.length);
    setText(this._specialEnergy, `${energy}% energy`);
    // Energy charges during combat. Replace the buttons only when the weapons change.
    const key = specials.map(({ weaponId, hand }) => `${hand}/${weaponId}`).join(' ');
    if (this._specialKey !== key) {
      this._specialKey = key;
      this._specialList.innerHTML = specials.map(({ weaponId, hand, spec }) => {
        const weapon = getItem(weaponId).name, side = hand === 'off' ? 'Off hand' : 'Main hand';
        const desc = spec.desc || spec.description || 'Strikes immediately when a foe is in range.';
        return `<button type="button" class="cb-spec-choice" data-weapon-special="${escapeHtml(weaponId)}" aria-pressed="false">
          <span class="cb-spec-icon" aria-hidden="true">${itemIconSVG(weaponId, 30)}</span>
          <span class="cb-spec-copy"><strong>${escapeHtml(spec.name)}</strong>
            <span>${escapeHtml(weapon)} · ${side} · ${spec.cost}% energy</span>
            <span>${escapeHtml(desc)}</span><span class="cb-spec-state"></span>
          </span>
        </button>`;
      }).join('');
      this._specialChoices = [...this._specialList.querySelectorAll('button')];
    }
    for (const [i, { weaponId, spec }] of specials.entries()) {
      const button = this._specialChoices[i], selected = selectedId === weaponId;
      const armed = selected && isArmed;
      const ready = this.game.specEnergy >= spec.cost;
      const disabled = !armed && !ready;
      const state = armed ? 'Armed' : ready ? 'Use special' : 'Not enough energy';
      const label = !armed && selected && specials.length > 1 ? `${state} · Selected` : state;
      if (button._specState !== label) {
        button._specState = label;
        button.setAttribute('aria-pressed', String(armed));
        button.setAttribute('aria-disabled', String(disabled));
        setText(button.querySelector('.cb-spec-state'), label);
      }
    }
  }

  // ---------------- Prayer: Blessings and Faith (blessingsui.js) ----------------
  renderPrayer() { renderFaithOrb(this); }
  _buildPrayerPanel() { buildBlessingsPanel(this); }
  renderPrayerPanel() { renderBlessingsPanel(this); }

  // ---------------- Quest journal ----------------
  // Jump from either search box to the actual card, even if the journal
  // last showed another quest status or had a different filter applied.
  revealJournalEntry(kind, id) {
    const quest = kind === 'quest';
    if (quest) {
      const state = this.game.quests[id]?.state;
      this._journalView = state === 'active' || state === 'done' ? state : 'notStarted';
      const filter = document.querySelector('[data-list-controls="quests"] input');
      if (filter) filter.value = '';
      this._questStale = true;
    }
    const view = quest ? 'quests' : 'achievements';
    this.showPanelView(view);
    requestGameFrame(() => {
      if (this._panelView !== view) return;
      const panel = quest ? this.el.questPanel : this.el.achievementPanel;
      const cards = panel.querySelectorAll(quest ? '.journal-card' : '.ach-cell');
      const card = [...cards].find((el) => el.dataset[kind] === id);
      if (!card) return;
      const brief = card.querySelector('.journal-brief');
      if (brief) brief.open = true;
      card.tabIndex = -1;
      card.focus({ preventScroll: true });
      if (quest) scrollToQuestCard(card);
      else card.scrollIntoView({ block: 'center', inline: 'nearest' });
    });
    return true;
  }

  renderQuestPanel() {
    // Out of sight, even the first time: its draw at start-up (about a third
    // of a second on a slow phone) waits until the Journal first shows (_catchUpPanels).
    if (this._panelHidden(this.el.questPanel)) { this._questStale = true; return; }
    this._questDrawn = true;
    this._questStale = false;
    renderQuestJournal(this, this.el.questPanel);
    this._filterPanelList('quests', this.el.questPanel, '.journal-card');
    restoreQueueEdit(this, this.el.questPanel);
  }

  // ---------------- Achievements / collection log ----------------
  // ---------------- Stats tab (final values, everything combined) ----------------
  /** Only draw the live Stats tab while it is showing. */
  renderStatsPanel() {
    const el = this.el.statsPanel;
    if (!el || el.closest('.panel-view')?.classList.contains('hidden')) return;
    this._updateStats();
    if (el.hidden) return;
    try {
      const sheet = statSheet(this.game);
      sheet.effects = enrichBuffs(this.game, sheet.effects);
      this._statsHTML = refreshStatsPanel(el, sheet, worthTable(this.game), this._statsHTML);
    } catch (e) { console.warn('Stats tab:', e); }
  }

  renderAchievementPanel() {
    const panel = this.el.achievementPanel;
    if (!panel) return;
    // Out of sight it waits too (every new collection entry redrew it).
    if (this._achDrawn && this._panelHidden(panel)) { this._achStale = true; return; }
    this._achDrawn = true;
    this._achStale = false;
    const game = this.game;
    const owned = game.achievements;
    const cats = [...new Set(ACHIEVEMENTS.map((a) => a.cat))];
    const unlocked = Math.round(owned.size / (ACHIEVEMENTS.length || 1) * 100);
    const head = `<div class="ach-head"><span>Unlocked: ${owned.size} / ${ACHIEVEMENTS.length}</span>`
      + `<span class="ach-head-bar" aria-hidden="true"><i style="width:${unlocked}%"></i></span></div>`;
    let html = head;
    const cells = [];
    for (const cat of cats) {
      html += `<div class="ach-cat">${escapeHtml(cat)}</div><div class="ach-grid">`;
      for (const a of ACHIEVEMENTS.filter((x) => x.cat === cat)) {
        const done = owned.has(a.id);
        let prog = '';
        if (!done && a.progress) { try { prog = a.progress(game); } catch { prog = ''; } }
        // "12/25"-style progress also fills a thin bar along the card's foot.
        const m = /^\s*([\d,]+)\s*\/\s*([\d,]+)/.exec(prog);
        const frac = m ? Math.min(1, Number(m[1].replace(/,/g, '')) / (Number(m[2].replace(/,/g, '')) || 1)) : 0;
        const cell = `<div class="ach-cell ${done ? 'done' : 'locked'}" data-achievement="${escapeHtml(a.id)}" title="${escapeHtml(a.desc)}">` +
          `<div class="ach-top"><b>${escapeHtml(a.name)}</b>` +
          (done ? '<span class="ach-tick">&#10003;</span>' : (prog ? `<span class="ach-prog">${escapeHtml(prog)}</span>` : '')) + '</div>' +
          `<span class="ach-desc">${escapeHtml(a.desc)}</span>` +
          `<span class="ach-reward">&#9733; ${shortNumber(rewardFor(a.id))}</span>` +
          (!done && m ? `<span class="ach-bar"><i style="width:${Math.round(frac * 100)}%"></i></span>` : '') +
          `</div>`;
        cells.push(cell);
        html += cell;
      }
      html += '</div>';
    }
    const ids = MONSTER_IDS.length + BOSS_IDS.length;
    const seen = [...MONSTER_IDS, ...BOSS_IDS].filter((id) => (game.kills[id] || 0) > 0).length;
    const codex = `${playIconHTML('ui-monster-journal', 20)} Open Monster Codex (${seen}/${ids})`;
    // Once drawn, only the cards that changed (an award won, a count gone up)
    // and the counts are swapped: every new collection entry rebuilt the
    // whole wall of cards, and the Journal paid for it when it next opened.
    const kept = this._achKept;
    if (kept?.panel === panel && kept.codex.parentNode === panel && kept.cells.length === cells.length) {
      const swap = (old, markup) => {
        if (old.html === markup) return old;
        const box = document.createElement('div');
        box.innerHTML = markup;
        const el = box.firstElementChild;
        old.el.replaceWith(el);
        return { html: markup, el };
      };
      kept.head = swap(kept.head, head);
      kept.cells = kept.cells.map((old, i) => swap(old, cells[i]));
      if (kept.codexHTML !== codex) kept.codex.innerHTML = kept.codexHTML = codex;
      addCollectionButton(this, panel);   // its count, in place
      return;
    }
    panel.innerHTML = html;
    const btn = document.createElement('button');
    btn.className = 'bestiary-open';
    btn.innerHTML = codex;
    btn.addEventListener('click', () => this.openBestiary());
    panel.insertBefore(btn, panel.firstChild);
    addCollectionButton(this, panel);   // the Collection log and pets (collectionui.js)
    const drawn = panel.querySelectorAll?.('.ach-cell') || [], headEl = panel.querySelector?.('.ach-head');
    this._achKept = headEl && drawn.length === cells.length ? { panel, codex: btn, codexHTML: codex,
      head: { html: head, el: headEl }, cells: cells.map((markup, i) => ({ html: markup, el: drawn[i] })) } : null;
    const records = document.createElement('button');
    records.type = 'button'; records.className = 'bestiary-open collection-open';
    records.innerHTML = `${playIconHTML('ui-report', 20)} Personal records`;
    records.onclick = () => openFieldRecords(this);
    panel.append(records);
    // (The Compendium is one tap away in the Codex and in Settings: a third
    // copy at the top of the Journal only pushed the quests down.)
  }

  // ---------------- Bestiary / Monster Codex ----------------
  /** The old Bestiary entry point now opens the Monster Codex (codexui.js);
   *  with an npc id it opens straight on that creature's entry. */
  openFirstJourney() { openFirstJourney(this); }

  openBestiary(id = null, region) { openCodex(this, id, { region }); }

  /** Right-click a monster to examine it or a fishing spot for casting options. */
  worldRightClick(x, y) {
    const game = this.game;
    if (this.modal) return;
    const tile = game.camera.screenToTile(x, y, game.world.relief);
    const raidHit = game.townRaid && game.world.inBounds(tile.x, tile.y)
      && game._projectedWorldTarget(x, y, tile.x, tile.y, game.nearbyNpcs())?.ref;
    const n = raidHit?.raidWatch || raidHit?.raidResident ? raidHit : raidHit?.siege?.target || monsterAtScreen(game, x, y, TILE);
    const r = game.input?.canvas?.getBoundingClientRect?.() || { left: 0, top: 0 };
    if (n?.raidWatch || n?.raidResident) {
      this.showContextMenu(r.left + x, r.top + y, [
        { label: n.raidResident ? 'Attack ' + n.def.occupation : n.reinforcement ? 'Attack reinforcement' : 'Attack patrol', fn: () => goToRaidPerson(game, n) },
        { label: 'Examine', fn: () => game.msg(n.def.examine, 'system') },
      ], n.name);
      return;
    }
    if (!n || n.siegeBuilding) {
      if (!game.world.inBounds(tile.x, tile.y)) return;
      const direct = game.world.objectAt(tile.x, tile.y);
      const spot = direct?.def.type === 'fishing' ? direct : game._projectedWorldTarget(x, y, tile.x, tile.y, [])?.ref;
      const building = n?.siegeBuilding ? n : direct?.siege?.target || spot?.siege?.target;
      if (building?.alive) {
        this.showContextMenu(r.left + x, r.top + y, [
          { label: 'Attack building', fn: () => goToRaidBuilding(game, building) },
        ], building.name);
        return;
      }
      if (spot?.def.type !== 'fishing') return;
      this.showContextMenu(r.left + x, r.top + y, [
        { label: 'Choose bait or lure', fn: () => this.openFishingTackle(spot) },
        { label: 'Catch and release', fn: () => game.catchAndRelease(spot) },
      ], spot.def.name);
      return;
    }
    this.showContextMenu(r.left + x, r.top + y, [
      { label: 'Examine', target: n.name, fn: () => { game.msg(n.def.examine || n.name, 'system'); this.openBestiary(n.npcId, n.def.zone); } },
    ]);
  }

  // ---------------- XP drops / level up ----------------
  // The running counter, ring and pills live in xpdisplay.js (under the minimap).
  showXpDrop(p) { this.xpHud?.onXp(p); }

  onLevelUp({ skill, level }) {
    // A big kill (a boss) can give dozens or hundreds of levels at once: gather
    // them and announce each skill once a frame, rather than redrawing the
    // Skills panel and posting a chat line for every single level (that froze
    // the game for a moment on boss and champion kills).
    const q = this._levelUps || (this._levelUps = new Map());
    const e = q.get(skill);
    q.set(skill, { from: e ? e.from : level - 1, to: level });
    this._soon('levelups', () => this._flushLevelUps(), this._combatHud ? 1600 : 0);
    this._soon('skills', () => this.renderSkills());
    this.scheduleInventory();   // a new level can unlock gear (green upgrade arrows)
  }

  _flushLevelUps() {
    const q = this._levelUps;
    if (!q?.size) return;
    const combat = this.game.skills.combatLevel();
    if (this._awakeningLevel < AWAKEN_LEVEL && combat >= AWAKEN_LEVEL && this.game.jobClass && !this.game.awakening)
      this.addChat('Class awakening unlocked! Open Combat → Class awakening to choose a specialisation.', 'level');
    const mutationUnlock = mutationNews(this.game, this._awakeningLevel, combat);
    if (mutationUnlock) this.addChat(mutationUnlock, 'level');
    this._awakeningLevel = combat;
    let last = null, big = false, combatCount = 0, highlighted;
    for (const [skill, { from, to }] of q) {
      const sk = SKILLS.find((s) => s.id === skill);
      const n = to - from;
      // What the new level opened: trees, recipes, gear (levelnews.js).
      const opened = levelNews(this.game, skill, from, to);
      const news = levelNewsText(opened);
      showProgressionUnlock(this, skill, from, to, opened);
      this.addChat((n > 1
        ? `Congratulations, you just advanced ${n} ${sk.name} levels! You are now level ${to}.`
        : `Congratulations, you just advanced ${aOrAn(sk.name)} level! You are now level ${to}.`) + (news ? ` ${news}` : ''), 'level');
      highlighted = skill;
      // Life skills already show the pink ribbon beside the player.
      if (sk.group !== 'combat') continue;
      combatCount++;
      if (!big || crossesMilestone(from, to)) last = { sk, n, to, news };   // the banner names a milestone skill
      big = big || crossesMilestone(from, to);
    }
    q.clear();
    this.xpHud?.levelUp(last?.sk.id || highlighted);
    if (!last) return;
    const more = combatCount > 1 ? ` (and ${combatCount - 1} more skill${combatCount > 2 ? 's' : ''})` : '';
    const kind = big ? 'milestone' : 'level';
    (this.lane ||= new NoticeLane(this)).push({ kind, key: `${kind}:${last.sk.id}`, ttl: big ? 4200 : 2800, priority: big ? 1 : -1,
      html: `<span class="nl-level-icon">${hudSkillIcon(last.sk.id, 18)}</span><span class="big">${last.sk.name} ${last.to}</span>`
        + `${last.n > 1 ? `+${last.n} levels` : 'Level up!'}${more}${last.news && big ? ` <span class="lvl-news">${escapeHtml(last.news)}</span>` : ''}`,
    });
  }

  // Banners go to the one notification lane (noticelane.js): a small card,
  // a couple at a time, the same one twice shown once as "x2".
  showBanner(html, tag = null) {
    this.immersiveHud?.wake();   // a notice brings a faded HUD back (immersivehud.js)
    (this.lane ||= new NoticeLane(this)).push({ html, tag, kind: 'banner' });
  }

  noticeAct(action) {
    if (action?.startsWith('trail:')) {
      if (!this.modal?.locked) openTrails(this, { visit: action.slice(6), back: this.rememberModal() });
      return;
    }
    return runWorldEventNotice(this, action);
  }

  showCelebration({ title, name, itemId, boss, pet, detail }) {
    const portrait = boss ? actorPortrait(boss) : pet ? portraitFor(pet, getNpc(pet)) : null;
    const paint = portrait
      ? `<img ${hasWhiteMatte(portrait.src) ? 'data-cutout-src' : 'src'}="${portrait.src}" style="${portrait.tint ? `filter:${portrait.tint}` : ''}" alt="" onerror="this.remove()" />`
      : itemId ? itemIconSVG(itemId, 52) : playIconHTML(pet ? 'ui-pets' : 'ui-monster-journal', 48);
    const html = `<span class="nl-award-art" aria-hidden="true">${paint}</span>`
      + `<span class="nl-award-copy"><span class="nl-award-title">${escapeHtml(title)}</span>`
      + `<b>${escapeHtml(name)}</b>${detail ? `<small>${escapeHtml(detail)}</small>` : ''}</span>`;
    (this.lane ||= new NoticeLane(this)).push({ kind: 'celebration', html, ttl: 5700, priority: boss ? 4 : 3 });
  }

  /** Take down early only what `tag` put up (leaving the Endless Gate clears
   *  its wave banners, never a level-up). */
  hideBanner(tag) {
    this.lane?.dismissTag(tag);
  }

  // ---------------- Context menu ----------------
  // Measure only on open or resize. The canvas extends under the notch, so
  // the tapped canvas position can be outside the area usable by buttons.
  _placeItemPopup(el, anchor) {
    this._itemAnchor = anchor;
    const { x, y, card } = anchor;
    const css = this._touchLayout?.matches ? window.getComputedStyle(el) : null;
    const edge = side => (card ? 8 : 4) + (parseFloat(css?.getPropertyValue('--sa-' + side)) || 0);
    const w = el.offsetWidth, h = el.offsetHeight;
    const right = (el.offsetParent?.clientWidth || window.innerWidth) - w - edge('r');
    const bottom = (el.offsetParent?.clientHeight || window.innerHeight) - h - edge('b');
    const top = edge('t');
    const preferredY = card ? (y - h - 18 >= top ? y - h - 18 : y + 18) : y;
    el.style.left = Math.max(edge('l'), Math.min(card ? x - w / 2 : x, right)) + 'px';
    el.style.top = Math.max(top, Math.min(preferredY, bottom)) + 'px';
  }

  showContextMenu(x, y, options, title = 'Actions', opener = null) {
    this._dropTips();   // the item's description never stays up beside its menu
    const menu = this.el.contextMenu;
    this._contextReturn = opener;
    menu.innerHTML = `<div class="ctx-title">${escapeHtml(title)}</div>`;
    for (const o of options) {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'ctx-item';
      item.innerHTML = `${escapeHtml(o.label)}${o.target ? ` <span class="ctx-target">${escapeHtml(o.target)}</span>` : ''}`;
      item.addEventListener('click', () => { this.hideContextMenu(); o.fn(); });
      item.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Tab') e.stopPropagation(); });
      menu.appendChild(item);
    }
    menu.classList.remove('hidden');
    menu.scrollTop = 0;
    this._placeItemPopup(menu, { x, y });
    if (opener) menu.querySelector('.ctx-item')?.focus({ preventScroll: true });
  }

  hideContextMenu(restore = true) {
    this.el.contextMenu.classList.add('hidden');
    const opener = this._contextReturn;
    this._contextReturn = null;
    if (restore && opener?.isConnected && !opener.hidden) opener.focus({ preventScroll: true });
  }

  // ---------------- Tooltip ----------------
  /** Hover only. A press still belongs to the skill, its preview or its drag. */
  bindSkillHover(el, read) {
    el.dataset.skillHover = '';
    el.dataset.tipHost = '';
    el._tipGet = () => {
      const info = read();
      return info && typeof info !== 'string' ? skillDescription(info.name, info.effect, info.note) : info;
    };
    el.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse' || e.buttons || this._cancelSkillAim || this._cardOpen) return;
      const html = el._tipGet();
      if (html) this.showTooltip(e, html, el);
      else this.hideTooltip();
    });
    el.addEventListener('pointerdown', () => {
      if (this._tipOwner === el) this.hideTooltip();
    });
    el.addEventListener('pointerleave', () => {
      if (this._tipOwner !== el) return;
      // Keep a long card stationary and reachable across the gap to its scrollbar.
      if (this.el.tooltip.classList.contains('tip-scroll')) this._lingerHide();
      else this.hideTooltip();
    });
  }

  refreshSkillHover(el) {
    if (this._tipOwner !== el || this._cardOpen) return;
    const html = el._tipGet();
    if (!html) return this.hideTooltip();
    if (html === this._lastSkillTip) return;
    this._lastSkillTip = html;
    const t = this.el.tooltip, top = t.scrollTop;
    t.innerHTML = html;
    this.moveTooltip(this._skillTipPoint);
    t.scrollTop = top;
  }

  showTooltip(e, html, owner = null) {
    const t = this.el.tooltip;
    const skill = owner?.dataset?.skillHover != null;
    this._lastSkillTip = skill ? html : null;
    // Keep scrollable cards clear of adjacent skill buttons. On a very short
    // screen use the usual side placement instead of a sliver above the bar.
    let point = e;
    if (skill) {
      const top = owner.closest('#ability-buttons, #desk-bar, .lb-keys')?.getBoundingClientRect().top;
      point = this._skillTipPoint = { clientX: e.clientX, clientY: e.clientY, above: top >= 180 ? top - 8 : 0 };
      if (point.above) t.style.setProperty('--skill-space', (point.above - 8) + 'px');
    }
    t.innerHTML = html;
    // Choose the reading size before measuring, including custom ammo and shop tips.
    const item = !!owner?.matches?.(ITEM_SLOTS);
    t.classList.toggle('item-hover', item);
    // Prefer the empty side of a docked or floating panel. Remember the edge
    // for this hover, rather than remeasuring the window on every mousemove.
    this._tipPanel = item || owner?.matches?.('.skill-cell')
      ? owner.closest?.('.dw-window, #sidepanel')?.getBoundingClientRect() : null;
    t.classList.toggle('skill-hover', skill);
    t.classList.toggle('above-skill', !!point.above);
    t.classList.toggle('arena-hover', skill && owner.matches('.lb-skill'));
    t.classList.remove('hidden');
    t.scrollTop = 0;
    clearGameTimer(this._tipLinger);
    this._tipLingerArmed = false;
    this._tipOwner = owner;
    this.moveTooltip(point);
    if (!this._tipGuard) {
      // A hover tip can outlive its item: the bag and equipment panels redraw
      // as you fight or gather, and a removed item never sends "mouse left".
      // Moving onto the redrawn copy of the item keeps the tip (it used to
      // close on the slightest nudge, so it barely stayed up while gathering);
      // moving away lets it linger a moment before closing; a click, a scroll,
      // a key press or the window losing focus closes it at once.
      this._tipGuard = (ev) => {
        const o = this._tipOwner;
        if (this._cardOpen || t.classList.contains('hidden')) return;
        // Long comparisons accept wheel and scrollbar input. Keep the tip
        // open while crossing the gap from the item and reading inside it.
        if (ev.type !== 'blur' && ev.type !== 'keydown' && ev.target?.nodeType && t.contains(ev.target)) {
          clearGameTimer(this._tipLinger);
          this._tipLingerArmed = false;
          return;
        }
        // A scroll closes it only if it moves the item: its own list, or the
        // page. (The chat log scrolls itself as lines arrive while you gather,
        // which used to close the tip with the mouse still resting on the item.)
        if (ev.type === 'scroll') {
          const sc = ev.target;
          if (sc && sc !== document && sc !== document.documentElement && sc !== document.body && o && !sc.contains?.(o)) return;
          this.hideTooltip(); return;
        }
        if (ev.type !== 'mousemove') { this.hideTooltip(); return; }
        if (o && o.isConnected && o.contains(ev.target)) { clearGameTimer(this._tipLinger); return; }
        const host = ev.target?.closest?.('[data-tip-host]');
        if (host && o && !o.isConnected && host._tipGet && !ev.buttons) {   // the item was redrawn under the pointer
          const h = host._tipGet();
          if (h) { this.showTooltip(ev, h, host); return; }
        }
        if (host && host !== o) return;   // another item: its own hover shows its tip
        this._lingerHide();
      };
      document.addEventListener('mousemove', this._tipGuard, { passive: true });
      document.addEventListener('mousedown', this._tipGuard, { capture: true });
      document.addEventListener('wheel', this._tipGuard, { passive: true });
      document.addEventListener('keydown', this._tipGuard);
      window.addEventListener('blur', this._tipGuard);
      window.addEventListener('scroll', this._tipGuard, { passive: true, capture: true });
    }
  }

  moveTooltip(e) {
    const t = this.el.tooltip;
    // Flip the card at the far edges so it never covers the pointer when
    // it needs its own scrollbar. Short tips still let clicks pass through.
    const place = (pointer, size, edge) => {
      const start = pointer + 14 + size <= edge - 8 ? pointer + 14 : pointer - size - 14;
      return Math.max(8, Math.min(start, edge - size - 8)) + 'px';
    };
    const parent = t.offsetParent;
    const width = parent?.clientWidth || window.innerWidth;
    const height = parent?.clientHeight || window.innerHeight;
    const panel = this._tipPanel;
    const w = t.offsetWidth, h = t.offsetHeight;
    const edge = panel && (panel.left >= w + 18 ? panel.left - w - 10 :
      width - panel.right >= w + 18 ? panel.right + 10 : null);
    if (edge != null && !e.above) {
      t.style.left = edge + 'px';
      t.style.top = Math.max(8, Math.min(e.clientY - h / 2, height - h - 8)) + 'px';
    } else {
      t.style.left = e.above ? Math.max(8, Math.min(e.clientX - w / 2, width - w - 8)) + 'px'
        : place(e.clientX, w, width);
      t.style.top = e.above ? (e.above - h) + 'px' : place(e.clientY, h, height);
    }
    t.classList.toggle('tip-scroll', t.scrollHeight > t.clientHeight);
  }

  /** Close every item pop-up: the hover tip and a held-open touch card. */
  _dropTips() {
    this.xpHud?.closeTip();
    if (this._cardOpen) this.closeTouchCard();
    this._tipOwner = null;
    this.el.tooltip?.classList.add('hidden');
  }

  /** Close the hover tip after a short moment (TIP_LINGER_MS), unless the
   *  pointer comes back to the item or onto another. */
  _lingerHide() {
    if (this._tipLinger && this._tipLingerArmed) return;
    clearGameTimer(this._tipLinger);
    this._tipLingerArmed = true;
    this._tipLinger = setGameTimeout(() => { this._tipLingerArmed = false; this.hideTooltip(); }, TIP_LINGER_MS);
  }

  hideTooltip() {
    if (this._cardOpen) return;            // a held-open touch card stays until you tap away
    clearGameTimer(this._tipLinger); this._tipLingerArmed = false;
    this._tipOwner = null;
    this.el.tooltip.classList.add('hidden');
  }

  /** Details on hover (mouse) or press-and-hold (touch). On touch the details open
   *  as a card with the item's actions as buttons, since phones can't hover. */
  _tip(el, html, actions) {
    const get = () => (typeof html === 'function' ? html() : html);
    el.dataset.tipHost = '';   // marks it for the tip guard (a redrawn copy keeps the tip)
    el._tipGet = get;
    // Opening a panel can put a row under a stationary pointer. A tap can
    // also synthesise mouse events there. Wait for real mouse movement and
    // keep long press available on the same device.
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || e.buttons || this._cardOpen) return;
      if (this._tipOwner !== el) {
        const h = get();
        if (h) this.showTooltip(e, h, el);
        else this.hideTooltip();
        return;
      }
      clearGameTimer(this._tipLinger);
      this._tipLingerArmed = false;
      this.moveTooltip(e);
    });
    el.addEventListener('pointerleave', () => {
      if (this._tipOwner === el && !this._cardOpen) this._lingerHide();
    });
    let timer = 0, sx = 0, sy = 0, fired = false, touching = false, moved = false;
    const endHold = () => {
      clearGameTimer(timer);
      el.classList.remove('holding-item');
    };
    const open = () => {
      endHold();
      if (moved || fired || !touching || !el.isConnected || document.hidden) return;
      const h = get();
      if (!h) return;                         // nothing to show (an empty slot)
      fired = true;
      this.haptics?.play?.('press');   // (haptics.js: a no-op where phones can't buzz)
      this.showTouchCard(sx, sy, h, actions ? actions() : [], el);
    };
    el.addEventListener('touchstart', (e) => {
      endHold();
      touching = true; fired = false; moved = e.touches.length !== 1;
      if (moved) return;
      const t = e.touches[0]; sx = t.clientX; sy = t.clientY;
      if (actions) el.classList.add('holding-item');
      timer = setGameTimeout(open, 420);
    }, { passive: true });
    el.addEventListener('touchmove', (e) => {
      const t = e.touches[0];
      if (!moved && (e.touches.length !== 1 || Math.hypot(t.clientX - sx, t.clientY - sy) > 10)) {
        moved = true;
        endHold();
      }
    }, { passive: true });
    el.addEventListener('touchend', (e) => { touching = false; endHold(); if (fired && e.cancelable) e.preventDefault(); });
    el.addEventListener('touchcancel', () => { touching = false; endHold(); });
    // Android turns a long press into a right-click: show our card instead of the menu.
    el.addEventListener('contextmenu', (e) => {
      if (!touching) return;
      e.preventDefault(); e.stopImmediatePropagation();
      open();
    }, { capture: true });
  }

  showTouchCard(x, y, html, actions = [], owner = null) {
    const t = this.el.tooltip;
    this.hideContextMenu();
    const details = document.createElement('div');
    details.className = 'tc-details';
    details.innerHTML = html;
    t.replaceChildren(details);
    if (actions.length) {
      // The bag may change while the card is open, e.g. during auto-gather.
      const slot = owner?._slotIndex;
      const bagItem = () => Number.isInteger(slot) ? this.game.inventory.slotAt(slot) : null;
      const before = bagItem();
      const id = before?.id, quality = before?.q;
      const row = document.createElement('div');
      row.className = 'tc-actions';
      row.setAttribute('role', 'group');
      row.setAttribute('aria-label', 'Item actions');
      for (const o of actions) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = o.label;
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          this.closeTouchCard();
          const current = bagItem();
          if (id && (current?.id !== id || current?.q !== quality)) {
            this.game.msg('This bag slot has changed. Hold the item again.', 'system');
            return;
          }
          o.fn();
        });
        row.appendChild(b);
      }
      quickItemActions(this, row, id);
      t.appendChild(row);
    }
    t.classList.add('touch-card');
    t.classList.remove('hidden');
    this._cardOpen = true;
    this._tipOwner = owner;
    t.scrollTop = 0;
    this._placeItemPopup(t, { x, y, card: true });
    swapIn(t, this.game);
    if (!this._cardCloser) {
      // Any tap outside the card closes it.
      this._cardCloser = (e) => { if (this._cardOpen && !t.contains(e.target)) this.closeTouchCard(); };
      document.addEventListener('touchstart', this._cardCloser, { passive: true, capture: true });
      document.addEventListener('mousedown', this._cardCloser, { capture: true });
    }
  }

  closeTouchCard() {
    this._cardOpen = false;
    this._tipOwner = null;
    this.el.tooltip.classList.remove('touch-card');
    this.el.tooltip.classList.add('hidden');
  }

  // ---------------- Modals ----------------
  openModal(title, render, { locked = false, back = null, backLabel = '', perfName, returnTask } = {}) {
    let opening;
    if (this.measureMenuOpen && (perfName || title === 'Monster Codex' || title === 'Item Encyclopedia')) {
      this.measureMenuOpen(perfName || title, () => this.modal === opening);
    }
    this._dropTips();
    this.immersiveHud?.wake();   // so does a window or a dialogue, at once
    this.winMem?.leave();   // a window opened from another: remember where that one was
    this._mapViewport?.destroy();
    this._mapViewport = null;
    this.deskWindows?.clearReference();
    const swap = !!this.modal && this.el.modalOverlay?.classList?.contains?.('hidden') === false;
    const win = this.el.modalWindow;
    if (!swap) this._modalOpener = this._focusBack || win?.ownerDocument.activeElement;
    this._focusBack = null;
    this.modal?.leaveLifePlay?.();
    this.modal?.leaveArena?.();
    opening = this.modal = { title, render, locked, back, backLabel, returnTask };
    this.el.modalTitle.textContent = title;
    this.el.modalBack?.classList.toggle('hidden', locked || !back);
    this.el.modalBack?.setAttribute?.('aria-label', backLabel ? `Back to ${backLabel}` : 'Back');
    this.el.modalClose?.classList.toggle('hidden', locked);
    this.el.modalOverlay.classList.remove('hidden');
    this.lane?.placeSoon();
    // A new window starts at its top. The body element is shared, so without
    // this a window opened from a scrolled one (Gear Mastery -> Dismantle)
    // opened part-way down, its intro and first rows out of sight. Only when it
    // was left scrolled (WindowMemory.leave): the write lays the page out there
    // and then, before the new window has even drawn.
    if (this.winMem?.bodyTop !== 0) this.el.modalBody.scrollTop = 0;
    // From another window, the shared window's height glides to the new page's (motion.js).
    if (swap) easeHeight(win, () => render(this.el.modalBody), this.game);
    else render(this.el.modalBody);
    this.winMem?.enter();   // ...then back to where this window was last time (windowease.js)
    if (win && !win.contains(win.ownerDocument.activeElement)) focusSoon(win, () => this.modal === opening && !win.contains(win.ownerDocument.activeElement));
    // Opened from another window, the new page fades in; a fresh window's
    // sections rise in one after another (motion.js; both only visual).
    if (swap) swapIn(this.el.modalBody, this.game);
    else staggerIn(this.el.modalBody, this.game);
    this.deskWindows?.modalOpened();
    this.onWorldViewChange?.();
  }

  setModalBack(back, backLabel = '') {
    if (!this.modal) return;
    this.modal.back = back;
    this.modal.backLabel = backLabel;
    this.el.modalBack?.classList.toggle('hidden', this.modal.locked || !back);
    this.el.modalBack?.setAttribute?.('aria-label', backLabel ? `Back to ${backLabel}` : 'Back');
  }

  /** A linked window can return to the same controls and scroll position. */
  rememberModal(trigger) {
    const modal = this.modal, body = this.el.modalBody;
    if (!modal || modal.locked || !body) return;
    const nodes = [...body.childNodes], scroll = body.scrollTop;
    const opener = trigger || body.ownerDocument?.activeElement;
    const viewport = this._mapViewport;
    const restoreRows = rememberViewportRows(body);
    return () => {
      this.openModal(modal.title, (body) => {
        this.modal = modal;
        body.replaceChildren(...nodes);
        restoreRows?.();
      }, { back: modal.back, backLabel: modal.backLabel });
      if (viewport) {
        this._mapViewport = viewport;
        viewport.resume();
      }
      modal.resume?.();
      body.scrollTop = scroll;
      if (opener && body.contains(opener)) opener.focus?.({ preventScroll: true });
    };
  }

  /** Choosing a first class is required. Returning for a free change always
   *  allows backing out, even after trying a different class. */
  openStyleChoice(changing = false) {
    const g = this.game;
    const groups = [
      { id: 'str', blurb: 'Hit harder with melee weapons.' },
      { id: 'int', blurb: 'Deal more spell damage.' },
      { id: 'dex', blurb: 'Deal more ranged damage. Dancer also scales with Agility.' },
    ];
    const render = (body) => {
      body.innerHTML = '<div class="dialogue path-intro"></div>';
      body.firstElementChild.textContent = changing
        ? 'Try any class. Changing class is final once you confirm.'
        : g.pendingClassChoice ? 'Try any class first. You keep your gear and can only wield your class weapons.'
        : 'You can change class once for free in your first three hours of play.';
      // A returning player on a new web address or device: bring the old
      // character in straight away, instead of first starting a throwaway one.
      if (g.pendingStyleChoice) {
        const imp = document.createElement('div');
        imp.className = 'save-xfer-intro';
        imp.innerHTML = '<span>Already have a character?</span>';
        const b = document.createElement('button');
        b.className = 'wm-go';
        b.textContent = 'Import save';
        b.addEventListener('click', () => this.openImportSave(() => this.openStyleChoice()));
        imp.appendChild(b);
        body.appendChild(imp);
      }
      const picker = document.createElement('div');
      picker.className = 'class-picker';
      body.appendChild(picker);
      const shelf = document.createElement('div');
      shelf.className = 'class-picker-shelf';
      const roles = document.createElement('nav');
      roles.className = 'class-role-nav';
      roles.setAttribute('aria-label', 'Primary combat attributes');
      const directory = document.createElement('div');
      directory.className = 'class-directory';
      picker.append(shelf, directory);
      const cards = new Map(), links = new Map();
      const still = g.reduceMotion || prefersReducedMotion();
      let chosen = false;
      let current;
      const choose = (id) => {
        if (chosen || !CLASS_BY_ID[id]) return;
        if (changing) return confirmBeginnerChange(this, id);
        chosen = true;
        g.chooseClass(id);
        g.bus.emit('newcomer');
        if (this.modal) this.modal.locked = false; // a choice has been made — safe to close now
        this.renderCombatPanel();
        spot.show(id, true, true);
        const close = () => { if (this.modal?.kind === 'classpick') this.closeModal(); };
        if (still) close(); else setGameTimeout(close, 900);
      };
      const spot = this._classSpotlight(shelf, still, choose, (id) => {
        if (!chosen) mountClassTrial(body, id, { still, camera:g.camera, onBack: () => spot.tryClass.focus({ preventScroll: true }) });
      });
      const preview = (c, swing = true) => {
        if (chosen) return;
        if (current) {
          cards.get(current.id).setAttribute('aria-pressed', 'false');
          links.get(attrForMode(current.style)).removeAttribute('aria-current');
        }
        current = c;
        cards.get(c.id).setAttribute('aria-pressed', 'true');
        links.get(attrForMode(c.style)).setAttribute('aria-current', 'true');
        spot.show(c.id, swing);
        if (changing) {
          spot.go.disabled = c.id === g.jobClass;
          spot.go.textContent = spot.go.disabled ? 'Current class' : 'Review change';
        }
      };
      let n = 0;
      for (const { id, blurb } of groups) {
        const group = classShelf(CLASSES.filter((c) => attrForMode(c.style) === id));
        const name = ATTR_NAMES[id];
        const sec = document.createElement('section');
        sec.className = 'class-section';
        const sectionId = `class-attribute-${id}`;
        sec.id = sectionId;
        sec.setAttribute('aria-labelledby', `${sectionId}-heading`);
        sec.innerHTML = `<div class="class-head"><h3 id="${sectionId}-heading" tabindex="-1">${name}</h3><span>${blurb}</span></div>`;
        const link = document.createElement('a');
        link.href = `#${sectionId}`;
        link.textContent = name;
        link.addEventListener('click', (event) => {
          event.preventDefault();
          if (chosen) return;
          const first = group.find(c => !cards.get(c.id).hidden);
          if (!first) return;
          preview(first);
          // On a phone the preview sits above the rows. In a wide window
          // the search and attribute links occupy the top of the right pane.
          const top = body.getBoundingClientRect().top;
          const pinned = [shelf, finder.tools].find(part =>
            getComputedStyle(part).position === 'sticky' && part.getBoundingClientRect().right > directory.getBoundingClientRect().left);
          body.scrollTop += sec.getBoundingClientRect().top - top - (pinned?.offsetHeight || 0) - 8;
          sec.querySelector('h3').focus({ preventScroll: true });
        });
        links.set(id, link);
        roles.appendChild(link);
        const grid = document.createElement('div');
        grid.className = 'dialogue-options class-grid';
        for (const c of group) {
          const card = document.createElement('button');
          card.type = 'button';
          card.className = 'dialogue-option class-card';
          card.dataset.cls = c.id;
          card.setAttribute('aria-pressed', 'false');
          const accent = classAccent(c.id);
          if (accent) card.style.setProperty('--class-accent-rgb', accent.rgb);
          card.innerHTML = `<span class="class-pic has-stage" aria-hidden="true"><canvas class="class-stage"></canvas></span><span class="class-text"><b>${c.name}</b>`
            + `<span class="class-play">${escapeHtml(CLASS_PLAY[c.id] || c.desc)}</span></span>`
            + '<span class="class-preview-mark" aria-hidden="true">✓</span>';
          // The card's hero idles on its little stage (each a step out of time with the next).
          const actor = { classId: c.id, phase: (n++) * 431 };
          new HeroStage(card.querySelector('canvas'), (w, h) => [{ actor, x: w / 2, y: h - 6, scale: Math.min(w / 68, h / 68) }], { fps: 24, still, camera:g.camera, mode:'card' });
          card.addEventListener('click', (event) => {
            if (chosen) return;
            preview(c);
            // Keyboard and assistive activation can move directly to the
            // explicit chooser. Touch and mouse keep their place in the list.
            if (shelf.getBoundingClientRect().top < body.getBoundingClientRect().top - 4) body.scrollTop = 0;
            if (event.detail === 0) (spot.go.disabled ? spot.tryClass : spot.go).focus({ preventScroll: true });
          });
          cards.set(c.id, card);
          grid.appendChild(card);
        }
        sec.appendChild(grid);
        directory.appendChild(sec);
      }
      const finder = installClassFinder(directory, roles, cards, preview);
      installMatch(body, changing ? g.jobClass : null, c => { finder.reset(); preview(c); },
        (id, onBack) => mountClassTrial(body, id, { still, camera:g.camera, onBack }));
      preview(changing ? CLASS_BY_ID[g.jobClass] : CLASS_BY_ID.swordsman, false);
    };
    this.openModal(changing ? 'Change your class' : 'Choose Your Class', render,
      changing ? { back: () => openNewcomer(this), backLabel: 'Beginner guide' } : { locked: true });
    this.modal.kind = 'classpick';
  }


  /** The class picker's spotlight: a bigger stage where the class shown swings
   *  its weapon every couple of seconds, with its signature, perks and actions. */
  _classSpotlight(parent, still, onChoose, onTry) {
    const el = document.createElement('div');
    el.className = 'class-spot';
    el.innerHTML = '<canvas class="class-spot-stage" aria-hidden="true"></canvas><div class="class-spot-info"><div class="class-spot-name" aria-live="polite"><b></b><span></span></div>'
      + '<p class="class-spot-sig"></p><ul class="class-spot-perks"></ul><button class="class-spot-more" type="button" aria-controls="class-picker-perks" aria-expanded="false"></button><ul class="class-spot-all" id="class-picker-perks"></ul></div>'
      + '<div class="class-spot-actions"><button class="class-spot-try" type="button">Try class</button><button class="class-spot-go" type="button"></button></div>';
    parent.appendChild(el);
    // Keep the full list open while previewing other classes for comparison.
    const more = el.querySelector('.class-spot-more');
    more.addEventListener('click', () => {
      const open = el.classList.toggle('open');
      more.setAttribute('aria-expanded', String(open));
      more.textContent = open ? 'Hide perks' : 'All perks';
      // A short screen unpins the shelf when the list expands. Keep the
      // toggle and new copy in view even when browsing the last class.
      if (open && getComputedStyle(parent).position !== 'sticky') {
        const body = this.el.modalBody;
        const offset = el.getBoundingClientRect().top - body.getBoundingClientRect().top;
        if (offset < 0) body.scrollTop += offset - 6;
      }
    });
    const actor = { classId: null };
    let next = 0;
    const stage = new HeroStage(el.querySelector('canvas'), (w, h, now) => {
      if (!still && now > next) { swingActor(actor, now); next = now + 2300; }
      // A square phone stage has extra room above the hero. Keep the
      // weapon's follow-through on the right, with the feet on the glow.
      const square = w < 116 && h >= w * .95;
      return [{ actor, x: w * .4, y: h * .81, scale: Math.min(w / (square ? 105 : 122), h / 92) }];
    }, { fps: 40, still, camera:this.game.camera, mode:'spot' });
    const show = (id, swing = false, picked = false) => {
      const c = CLASS_BY_ID[id];
      if (!c) return;
      if (actor.classId !== id) {
        actor.classId = id; actor.blend = null;
        const accent = classAccent(id);
        if (accent) el.style.setProperty('--class-accent-rgb', accent.rgb);
        el.querySelector('.class-spot-name b').textContent = c.name;
        el.querySelector('.class-spot-name span').textContent = WEAPON_TYPE_NAMES[c.weapon];
        const perks = classPerks(id);
        el.querySelector('.class-spot-sig').textContent = CLASS_TIPS[id] || c.desc;
        const { key } = classKeyPerks(id);
        el.querySelector('.class-spot-perks').innerHTML = key.map((p) => `<li title="${escapeHtml(p.text)}"${p.label === 'Speed' || p.label === 'Reach' ? ' class="terse"' : ''}><b><span>${p.label}</span></b> ${p.chip}</li>`).join('');
        if (!el.classList.contains('open')) more.textContent = 'All perks';
        // The full list also gives readers the complete signature description.
        el.querySelector('.class-spot-all').innerHTML = perks.map((p, i) => `<li${i ? '' : ' class="sig"'}><b>${p.label}</b> ${p.text}</li>`).join('');
        if (el.classList.contains('open')) el.querySelector('.class-spot-all').scrollTop = 0;
        go.textContent = `Choose ${c.name}`;
        tryClass.setAttribute('aria-label', `Try ${c.name}`);
        if (!still) { el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); }
        if (still) stage.draw(0);
      }
      if (picked) { go.disabled = true; go.textContent = `${c.name} chosen`; tryClass.disabled = true; }
      if (swing && !still) { swingActor(actor, gameNow()); next = gameNow() + 2300; }
    };
    const go = el.querySelector('.class-spot-go');
    go.addEventListener('keydown', (event) => {
      if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault();
    });
    go.addEventListener('click', () => onChoose(actor.classId));
    const tryClass = el.querySelector('.class-spot-try');
    tryClass.addEventListener('click', () => onTry(actor.classId));
    return { go, show, tryClass };
  }

  closeModal() {
    if (this.modal?.locked) return; // e.g. the starting-style choice — must pick one
    const wasOpen = !!this.modal;
    // Its scroll is noted first, while the page is still laid out as shown:
    // read after the closing copy went in, it made the browser lay it all out again.
    this.winMem?.leave();
    this._dropTips();
    this.deskWindows?.clearReference();
    if (this.modal && typeof document !== 'undefined') playCloseGhost(this.el.modalOverlay);
    this._mapViewport?.destroy();
    this._mapViewport = null;
    this.modal?.leaveLifePlay?.();
    this.modal?.leaveArena?.();
    this.modal = null;
    this.winMem?.closed();
    this.el.modalOverlay.classList.add('hidden');
    this.lane?.placeSoon();
    this.el.modalBody.innerHTML = '';
    // Removed cells never fire mouseleave, and the hover tip now sits above
    // the modal, so drop it here rather than leave it floating over the game.
    this.hideTooltip();
    this.el.modalBack?.classList.add('hidden');
    if (this.el.modalClose) this.el.modalClose.classList.remove('hidden');
    const opener = this._modalOpener;
    this._modalOpener = null;
    if (opener?.isConnected && !this.cmdSearch?.isOpen?.()) {
      // Back to what opened it once the next frame is painted (focusSoon);
      // a window opened before then takes it as its own opener instead.
      const back = this._focusBack = opener;
      focusSoon(opener, () => {
        if (this._focusBack !== back) return false;
        this._focusBack = null;
        return !this.modal && !this.cmdSearch?.isOpen?.();
      });
    }
    if (wasOpen) this.onWorldViewChange?.();
  }

  _refreshModalIfOpen(types) {
    // Check the kind before queuing a redraw. Otherwise a weather tick can
    // replace the bank refresh that shows the first deposit went through.
    if (this.modal && types.includes(this.modal.kind)) this._redrawOpenModal(this.modal);
  }

  _redrawOpenModal(modal) {
    // The click might have closed the window or opened another of the same kind.
    if (modal === this.modal) modal.render(this.el.modalBody);
  }

  _refreshImprove() {
    if (this.modal?.kind === 'improve') this.modal.refreshAutoUpgradePlan?.(this.el.modalBody);
  }

  // Defer specialist menus until requested. If another window wins the
  // race or the character moved to a new session, discard the stale request.
  // `name` is the module's opening function, or a function given the module.
  async openFeature(module, name, ...args) {
    const current = this._featureRequest = {};
    const modal = this.modal, player = this.game.player;
    const root = document.getElementById('game-root');
    root?.setAttribute('aria-busy', 'true');
    try {
      const panel = await module;
      if (this._featureRequest !== current || this.modal !== modal || root?.inert ||
          player !== this.game.player || document.hidden) return;
      return typeof name === 'function' ? name(panel, ...args) : panel[name](this, ...args);
    } catch (error) {
      if (current === this._featureRequest) this.game.msg('This menu could not open. Reconnect and try again.', 'system');
    } finally {
      if (current === this._featureRequest) root?.removeAttribute('aria-busy');
    }
  }

  /** Open a window whose code loads on first use (lazyModule, top of this file):
   *  straight away once it has arrived, else through openFeature above. */
  _openLazy(lazy, open) {
    return lazy.module ? open(lazy.module) : this.openFeature(lazy.load(), open);
  }

  openTrainingPlan() {
    return this.openFeature(import('./trainingui.js'), 'openTrainingPlan');
  }
  openBank() { return this._openLazy(TRADE_WINDOWS, (m) => m.openBank(this)); }
  openShop(shopId, vendorId) { return this._openLazy(TRADE_WINDOWS, (m) => m.openShop(this, shopId, vendorId)); }

  openCookMenu(obj) { openCooking(this, obj); }
  openSmeltMenu(obj) { openSmelting(this, obj); }
  openCraftMenu(obj) { openCrafting(this, obj); }
  openRecipeMenu(skill, obj) { openTradeStation(this, skill, obj); }

  // Farming: choose which seed to plant ------------------------------------
  openSeedMenu(obj, seeds) {
    const render = (body) => {
      body.innerHTML = '<div class="modal-hint">Choose a seed to plant in this patch.</div>';
      const list = document.createElement('div');
      for (const id of seeds) {
        const c = CROP_BY_SEED[id];
        const row = document.createElement('div');
        row.className = 'dialogue-option';
        row.innerHTML = `<span class="row-ic">${itemIconSVG(id, 22)}</span> <b>${getItem(id).name}</b> <span style="opacity:.75">(${SKILL_BY_ID.farming.name} ${c[2]} &mdash; ${this.game.inventory.count(id)} in pack)</span>`;
        row.addEventListener('click', () => { this.closeModal(); this.game.plantSeed(obj, id); });
        list.appendChild(row);
      }
      body.appendChild(list);
    };
    this.openModal('Plant a seed', render);
    this.modal.kind = 'farm';
  }

  /** Kampong Keeping: which animals a home pen keeps (kampongkeeping.js choose), then feed them. */
  openPenMenu(obj, farms) {
    const render = (body) => {
      body.innerHTML = '<div class="modal-hint">Choose the animals for this pen. They stay until you choose again (only while they\'re hungry).</div>';
      const list = document.createElement('div');
      for (const f of farms) {
        const row = document.createElement('div');
        row.className = 'dialogue-option';
        row.innerHTML = `<span class="row-ic">${itemIconSVG(f.produce, 22)}</span> <b>${escapeHtml(f.animal)}</b>${obj.animal === f.id ? ' <i>(here now)</i>' : ''} <span style="opacity:.75">(Kampong Keeping ${f.level} &mdash; ${escapeHtml(getItem(f.produce).name.toLowerCase())})</span>`;
        row.addEventListener('click', () => { this.closeModal(); if (obj.animal === f.id || this.game.keeping.choose(obj, f.id)) this.game.keeping.tend(obj, true); });
        list.appendChild(row);
      }
      body.appendChild(list);
    };
    this.openModal('Choose the animals', render);
    this.modal.kind = 'farm';
  }

  openSmithMenu(obj) { openSmithing(this, obj); }

  openSlayerMaster(npc) {
    const render = (body) => {
      const g = this.game;
      const t = g.slayer.task;
      body.innerHTML = '';
      const info = document.createElement('div');
      info.className = 'dialogue';
      info.innerHTML = `<div class="speaker">${escapeHtml(npc.name)}</div>` +
        (t ? `Your task: slay <b>${t.remaining}</b> more <b>${escapeHtml(t.name)}</b> (${t.amount - t.remaining}/${t.amount}).`
          : 'You have no task, lah. Want one?') +
        `<div class="slayer-stats">Slayer level ${g.skills.slayer} &middot; <b>${g.slayer.points}</b> points &middot; ${g.slayer.completed} tasks done</div>`;
      body.appendChild(info);
      // What Slayer gives you, spelled out: the on-task bonuses, the helmet,
      // the next unlock and what points are for.
      const sb = g.slayerBonus(), next = nextSlayerUnlock(g.skills.slayer);
      const buffs = document.createElement('div');
      buffs.className = 'slayer-buffs';
      buffs.innerHTML = '<b>Your Slayer bonuses</b> (against monsters on your task)<ul>' +
        `<li><b>+${sb.dmg}% damage</b>${sb.helm ? ` (includes +${sb.helm}% from your Slayer helmet)` : ` &middot; wear a Slayer helmet for +${SLAYER_HELM_DMG}% more`}</li>` +
        `<li><b>${sb.loot}% chance of extra loot</b> from each kill</li>` +
        '<li>Both grow with your Slayer level</li>' +
        (next ? `<li>Level ${next.level} unlocks tougher tasks: ${escapeHtml(next.names.slice(0, 3).join(', '))}${next.names.length > 3 ? '…' : ''}</li>` : '<li>Every task monster is unlocked</li>') +
        '<li>Finish tasks for points: 10 each, 25 every 5th, 50 every 10th. Spend them in the rewards shop.</li></ul>';
      body.appendChild(buffs);
      const opts = document.createElement('div');
      opts.className = 'dialogue-options';
      const mk = (label, fn) => { const d = document.createElement('div'); d.className = 'dialogue-option'; d.textContent = label; d.addEventListener('click', fn); opts.appendChild(d); };
      if (!t) mk('Give me a Slayer task', () => g.assignSlayerTask());
      else mk('Cancel my current task', () => g.cancelSlayerTask());
      // Auto quest can run Slayer tasks back to back by itself.
      if (g.autoQuest && g.autoQuestId === 'slayer') mk('Stop doing Slayer tasks automatically', () => { g.toggleAutoQuest(false); render(body); });
      else mk('Auto quest: do Slayer tasks for me', () => { g.autoSlayer(); this.closeModal(); });
      mk('Slayer rewards shop', () => this.openSlayerRewards());
      mk('Goodbye', () => this.closeModal());
      body.appendChild(opts);
    };
    this.openModal('Slayer Master', render);
    this.modal.kind = 'slayer';
  }

  openSlayerRewards() {
    const mode = { custom: false };
    const render = (body) => {
      const g = this.game;
      body.innerHTML = `<div class="modal-hint">Slayer points: <b>${g.slayer.points}</b></div>`;
      const grid = document.createElement('div');
      grid.className = 'item-grid shop';
      const reward = rewardQuantity(body, mode);
      for (const r of SLAYER_REWARDS) {
        const it = getItem(r.id);
        grid.appendChild(this._cell(r.id, r.qty, {
          tooltip: `<b>${it.name}</b><br>Cost: ${r.cost} Slayer points`,
        }));
        const last = grid.lastChild;
        reward(this, last, r, 'Slayer points', () => g.slayer.points, (count) => g.buySlayerReward(r.id, count));
        const tag = document.createElement('span');
        tag.className = 'slayer-cost' + (g.slayer.points < r.cost ? ' short' : '');
        tag.textContent = `${r.cost}p`;
        last.appendChild(tag);
      }
      body.appendChild(grid);
      const back = document.createElement('div');
      back.className = 'dialogue-options';
      const b = document.createElement('div'); b.className = 'dialogue-option'; b.textContent = 'Back';
      b.addEventListener('click', () => this.openSlayerMaster({ name: 'Slayer Master', def: {} }));
      back.appendChild(b);
      body.appendChild(back);
    };
    this.openModal('Slayer Rewards', render);
    this.modal.kind = 'slayerRewards';
  }

  // The Endless Gate (wavehud.js) ----------------------------------------
  openWaveGate() { (this.waveHud ||= new WaveHud(this)).openGate(); }

  // MRT fast travel ----------------------------------------------------
  openWayfinding(obj) {
    if (this.game.world.country) return this.openWorldMap(obj.overseasTown || obj);
    const sign = wayfindingInfo(this.game.world, obj);
    if (!sign) return;
    const type = obj.def.type;
    this.openModal(sign.title, (body) => {
      if (type === 'ferry' && obj.destination) this.game.previewFerry?.(obj);
      const badges = mrtBadgesHTML(sign.station?.badges);
      const rows = sign.rows.map(({ name, bearing, kind }) => {
        const icon = kind ? `<img src="assets/places/wayfinding-${kind}.webp" alt="" width="38" height="38">` : '';
        const heading = `<b>${escapeHtml(name)}</b>`;
        const title = badges ? `<span class="mrt-sign-name">${heading}${badges}</span>` : heading;
        const detail = bearing || sign.station?.service;
        return `<li class="wayfinding-row">${icon}<span>${title}${detail ? `<small>${escapeHtml(detail)}</small>` : ''}</span></li>`;
      }).join('');
      const action = type === 'ferry' ? 'Board ferry' : type === 'transport' ? 'MRT destinations' : '';
      body.innerHTML = `<ul class="wayfinding-list">${rows}</ul>`
        + (action ? `<button class="wm-go wayfinding-go" type="button">${action}</button>` : '');
      body.querySelector('.wayfinding-go')?.addEventListener('click', () => this.game.goToObject(obj));
    });
  }

  openTransport(obj, back = null) {
    if (this.game.world.country) return openOverseasAtlas(this, back);
    const { player, world } = this.game;
    const here = obj ? this._nearestStation(obj) : world.stations.find(s => s.x === player.x && s.y === player.y)?.id;
    // Station gates can be used under attack. A ride from the directory on
    // the map must go through the same checks as tapping a map pin.
    const ride = (station) => obj ? this.game.travelTo(station.id) : this.startMapTravel({
      x: station.x, y: station.y, label: station.name + (station.localLink ? ' link' : ' MRT'), station,
    }, true);
    const warning = station => mapTravelWarning(this.game, station);
    this.openModal('MRT Network', body => mountMrtDirectory(body, this.game, here, ride, warning),
      { back, backLabel: 'World Map', returnTask: this.modal?.returnTask });
    this.modal.kind = 'transport';
    // The nearest stops change with the player, so an old list's scroll
    // position no longer identifies a destination.
    this.el.modalBody.scrollTop = 0;
  }

  _nearestStation(obj) {
    let best = null, bd = Infinity;
    for (const st of this.game.world.stations) {
      const d = Math.abs(st.x - obj.x) + Math.abs(st.y - obj.y);
      if (d < bd) { bd = d; best = st.id; }
    }
    return best;
  }

  // Dialogue -----------------------------------------------------------
  openDialogue(npc, given = null, questId = null) {   // `given`: a ready tree (a quest choice, pathui.js)
    if (this.game.world.country && npc._spawnOpts?.overseasTown) return openOverseasQuests(this, null, npc._spawnOpts.overseasTown);
    if (!given && npc.def.settlement && npc.def.occupation && npc.def.dialogue === 'villager') {
      return openConversation(this, npc, { start: {
        speaker: npc.name + ' · ' + npc.def.occupation,
        text: npc.def.examine,
        options: [{ label: 'See you around.', next: 'end' }],
      } });
    }
    if (npc.def.dialogue === 'slayer') return this.openSlayerMaster(npc);
    if (npc.def.dialogue === 'pest') return openPestOfficer(this, npc);   // Pest Control contracts (cullingui.js)
    if (npc.def.dialogue === 'museum') return this.openFeature(import('./museumui.js'), 'openMuseum', npc);   // Archaeology's museum (museumui.js)
    if (npc.def.dialogue === 'story') return this.game.story?.talkTo(npc);   // a story messenger (story.js)
    if (npc.homecoming && !given) return openConversation(this, npc, npc.homecoming);
    const town = !given && townConsequenceDialogue(this.game, npc);
    const tree = given || personalise(this.game, npc, town || (npc.def.moral ? this._moralTree(npc.def.moral) : npc.def.dialogue === 'region' ? regionDialogue(this.game, npc, questId) : getDialogue(npc.def.dialogue)));   // memory.js
    if (!tree) { this.game.msg(`${npc.name} has nothing to say.`); return false; }
    openConversation(this, npc, tree);
  }

  /** A moral encounter's dialogue: its two choices, or a parting line once answered. */
  _moralTree(id) {
    const g = this.game, ev = MORAL_BY_ID[id];
    const cost = ev?.good.cost ? moralCoins(ev.good.cost, g.fightLevel()) : 0;
    return moralDialogue(id, { chosen: g.moral.choices[id], cost, canAfford: g.inventory.count('coins') >= cost });
  }

  // Shared item cell ---------------------------------------------------
  // `menu` lists the amount choices (Buy 5, Withdraw all ...): a right-click menu on
  // desktop, and buttons on the press-and-hold card on phones, which have no right-click.
  _cell(id, qty, { onClick, menu, tooltip, q = null, action = null, mark = null, deferArt = false } = {}) {
    const item = getItem(id);
    const cell = document.createElement(action ? 'button' : 'div');
    const choices = menu && (() => {
      const options = menu(), body = this.el?.modalBody, parent = this.modal;
      if (!parent || !body?.contains(cell)) return options;
      return [...options, { label: 'Where to get', fn: () => {
        if (this.modal === parent) mountItemSourcePanel(this, body, id, { backLabel: parent.title, trigger: cell });
      } }];
    });
    cell.className = 'item-cell';
    if (action) {
      cell.type = 'button';
      cell.classList.add('bank-item');
      cell.dataset.bankItem = `${id}|${q || ''}`;
      const quality = q && QUALITY[q] ? `${QUALITY[q].name} ` : '';
      cell.setAttribute('aria-label', `${action} ${quality}${item.name}${qty > 1 ? `, ${formatNumber(qty)} available` : ''}`);
      if (choices) cell.addEventListener('keydown', (e) => {
        if (e.key !== 'ContextMenu' && !(e.shiftKey && e.key === 'F10')) return;
        e.preventDefault();
        e.stopPropagation();
        const at = cell.getBoundingClientRect();
        this.showContextMenu(at.left, at.bottom, choices(), 'Amounts', cell);
      });
    }
    const itemArt = (marker) => `${lazyIcon(itemIconSVG(id, 30))}${gearMarkHTML(marker)}`;
    if (deferArt) {
      const art = document.createElement('span');
      cell.appendChild(art);
      if (q) cell.insertAdjacentHTML('beforeend', this._qualityPip(q));
      let lastMark;
      deferSlotArt(cell, (show) => {
        if (!show) {
          if (lastMark !== undefined) art.replaceChildren();
          lastMark = undefined;
          return;
        }
        const next = typeof mark === 'function' ? mark() : mark;
        if (next === lastMark) return;
        art.innerHTML = itemArt(next);
        lastMark = next;
      });
    } else cell.innerHTML = `<span>${itemArt(mark)}</span>${q ? this._qualityPip(q) : ''}`;
    if (item.stackable || qty > 1) {
      const lbl = stackLabel(qty);
      const q = document.createElement('span'); q.className = 'qty'; q.textContent = lbl.text;
      cell.appendChild(q);
    }
    if (onClick) cell.addEventListener('click', onClick);
    if (choices) cell.addEventListener('contextmenu', (e) => { e.preventDefault(); this.showContextMenu(e.clientX, e.clientY, choices()); });
    // Built when first pointed at: a bank of hundreds of slots needn't write every card up front.
    // Gear shows how it compares with what you wear, plain copies too (the bank and shops showed nothing).
    this._tip(cell, tooltip || (() => itemTipTitle(id, q, item.equip ? gearMarkTag(gearMarker(this.game)(id, q)) : '')
      + itemTipDescription(item) + (item.equip ? this._gearTip(id, 'main', q) : '')), choices);
    return cell;
  }

  // ---------------- World map ----------------
  openLocalMap() { this.openWorldMap(null, { view: 'terrain', local: true }); }

  renderRouteCard() {
    const card = document.getElementById('active-route');
    if (!card) return;
    const route = this.game.travelDestination();
    // (Walking to the gathering card's own target: that card says so, compacthud.js.)
    const shown = !!route && !routeOnLifeCard(this.game, route);
    setHidden(card, !shown);
    hudFlag('route-on', shown);
    if (!shown) return;
    setText(card.querySelector('strong'), route.label);
    setText(card.querySelector('small'), route.leg || 'Walking');
    setHidden(card.querySelector('#route-cancel'), !route.manualTravel);
  }

  setSourceReturn(task) {
    this._sourceReturn = task;
    const card = globalThis.document?.getElementById('task-return');
    if (!card) return;
    card.hidden = !task;
    hudFlag('task-return-on', !!task);
    if (!task) return;
    const button = card.querySelector('#task-return-open');
    setText(button.querySelector('strong'), task.label);
    const detail = button.querySelector('small');
    setText(detail, task.detail || '');
    detail.hidden = !task.detail;
    const description = task.detail ? `${task.label} · ${task.detail}` : task.label;
    button.title = description;
    button.setAttribute('aria-label', description);
  }

  startMapTravel(target, ride = false, confirmedFare) {
    const game = this.game;
    if (!target || !game.player.alive || (ride && !target.station)) return false;
    const modal = this.modal;
    const started = target.eventId != null ? game.worldEvents.travel(target.eventId)
      : ride ? game.mrtFromMap(target.station.id) : target.boss ? goToBoss(game, target.boss)
        : target.obj ? game.goToObject(target.obj) : game.travelToTile({ x: target.x, y: target.y }, target, confirmedFare);
    if (started) {
      if (ride || target.obj) rememberDestination(game, target);
      if (this.modal === modal) this.closeModal();
      if (modal?.returnTask) this.setSourceReturn(modal.returnTask);
    }
    return !!started;
  }

  openTownRaid(townId, tier = 0, pillage = false) { return openTownRaid(this, townId, tier, pillage); }
  openRaidSupplies() { if (!this.modal?.locked) return openRaidSupplies(this); }
  returnToSingapore() { return returnToSingapore(this); }

  openWorldMap(focus = null, { back, view, local = false, returnTask } = {}) {
    if (this.game.world.country) return openOverseasAtlas(this, back, focus);
    const game = this.game, world = game.world;
    const filters = this._mapFilters ??= new Set(['mrt', 'ferry', 'boss', 'bank', 'shop', 'monument']);
    let selected = focus && Number.isFinite(focus.x) && Number.isFinite(focus.y) ? focus : null;
    const showRoute = !view && !!game.travelDestination();
    let mode = selected || showRoute ? 'terrain' : view || this._mapMode || (game.camera?.view3d?.portrait ? 'terrain' : 'atlas');
    const onTravel = (target, ride, fare) => this.startMapTravel(target, ride, fare);
    const terrain = () => {
      if (this._mapBase) return this._mapBase;
      this._warmWorldMap(true);
      // Keep the viewport interactive while its backing picture is being
      // painted. The full resolution bitmap replaces this flat underlay.
      return this._mapBase || this._minimapTerrain();
    };
    const render = (body) => {
      this._mapViewport?.destroy();
      body.replaceChildren();
      const switcher = document.createElement('div');
      switcher.className = 'wm-view-switch';
      switcher.setAttribute('role', 'group');
      switcher.setAttribute('aria-label', 'Map view');
      for (const [id, name] of [['atlas', 'Singapore atlas'], ['terrain', 'Playable terrain']]) {
        const b = document.createElement('button');
        b.type = 'button';
        const full = document.createElement('span'), short = document.createElement('span');
        full.textContent = name;
        short.textContent = id === 'atlas' ? 'Atlas' : 'Terrain';
        short.className = 'wm-short';
        b.setAttribute('aria-label', name);
        b.append(full, short);
        b.dataset.mapView = id;
        b.setAttribute('aria-pressed', String(id === mode));
        b.addEventListener('click', () => {
          if (mode === id) return;
          this._mapMode = mode = id;
          render(body);
          body.querySelector(`[data-map-view="${id}"]`)?.focus({ preventScroll: true });
        });
        switcher.appendChild(b);
      }
      const mrt = document.createElement('button');
      mrt.type = 'button';
      mrt.className = 'wm-mrt';
      mrt.title = 'Find an MRT station';
      mrt.innerHTML = playIconHTML('ui-mrt', 24) + 'MRT';
      mrt.onclick = () => this.openTransport(null, this.rememberModal(mrt));
      switcher.appendChild(mrt);
      const overseas = document.createElement('button');
      overseas.type = 'button';
      overseas.textContent = 'Overseas';
      overseas.title = 'Travel to Malaysia or Indonesia for town raids';
      overseas.onclick = () => openCombatTool(this, 'overseas', this.rememberModal(overseas));
      switcher.appendChild(overseas);
      const header = document.createElement('div');
      header.className = 'wm-map-header';
      header.appendChild(switcher);
      body.appendChild(header);
      const showMarker = (target, changed = false) => {
        // A changed landmark also changes the search index and pin list.
        if (mode === 'terrain' && !changed) this._mapViewport.showMarker(target);
        else { selected = target; mode = 'terrain'; render(body); }
        const preview = body.querySelector(target ? '.wm-info' : '.wm-mark');
        preview.focus({ preventScroll: true });
        preview.scrollIntoView({ block: 'nearest' });
      };
      const landmarkControls = mountLandmarkControls(header, game, showMarker);
      const destinationButton = document.createElement('button');
      destinationButton.type = 'button';
      destinationButton.className = 'wm-current-destination';
      destinationButton.onclick = () => {
        const destination = game.travelDestination();
        if (!destination) return;
        if (mode !== 'terrain') { mode = 'terrain'; render(body); }
        this._mapViewport?.showDestination?.(destination);
        body.querySelector('.wm-current-destination')?.focus({ preventScroll: true });
      };
      const updateDestination = () => {
        const destination = game.travelDestination();
        destinationButton.hidden = !destination;
        if (destination) setText(destinationButton, `⚑ Destination · ${destination.label}`);
      };
      updateDestination();
      body.appendChild(destinationButton);
      const eventButton = document.createElement('button');
      eventButton.type = 'button';
      eventButton.className = 'wm-current-destination wm-current-event';
      eventButton.onclick = () => {
        const point = eventDestination(game);
        if (!point) return;
        if (mode === 'terrain') this._mapViewport?.showEvent?.(point);
        else { selected = point; mode = 'terrain'; render(body); }
        body.querySelector('.wm-info .wm-go')?.focus({ preventScroll: true });
      };
      const updateEvent = () => {
        const point = eventDestination(game);
        eventButton.hidden = !point;
        if (point) setText(eventButton, `World event · ${point.label}`);
      };
      updateEvent();
      body.appendChild(eventButton);
      const tools = document.createElement('div');
      tools.className = 'field-actions map-field-actions';
      const trips = document.createElement('button');
      const setTripLabel = () => { trips.textContent = `Trip planner (${game.tripStops?.length || 0})`; };
      const weather = document.createElement('button');
      trips.type = weather.type = 'button';
      setTripLabel();
      weather.textContent = 'Weather and tides';
      trips.onclick = () => this.openFeature(import('./tripui.js'), 'openTripPlanner', this.rememberModal(trips));
      weather.onclick = () => openFieldWeather(this, this.rememberModal(weather));
      // Every boss and where it lives, a tap from the map (bossfinderui.js).
      const bosses = document.createElement('button');
      bosses.type = 'button';
      bosses.className = 'wm-bossfinder';
      bosses.textContent = 'Boss Finder';
      bosses.title = `Open Boss Finder (${BOSS_FINDER_SHORTCUT})`;
      bosses.onclick = () => this.openBossFinder?.({ back: this.rememberModal(bosses), backLabel: 'World Map' });
      tools.append(trips, weather, bosses);
      if (mode === 'atlas') {
        const refreshSaved = mountSavedDestinations(body, game, onTravel, (target) => mapTravelWarning(game, target),
          () => this._mapViewport?.refreshFavourite?.());
        this._mapViewport = renderSingaporeAtlas(body, heritageTownAt(world, game.player)?.name || game.currentZoneName, {
          game, onTravel, travelWarning: (target) => mapTravelWarning(game, target),
          onSelect: (target) => game.previewMrt?.(target?.station),
          makeFavourite: (target) => favouriteControl(game, target, refreshSaved),
          resolveDestination: (place) => atlasDestination(place, world), still: () => motionOff(game, true),
          onTerrain: (target) => {
            selected = target;
            mode = 'terrain';
            render(body);
            body.querySelector('.wm-info .wm-go')?.focus({ preventScroll: true });
          },
        });
      } else {
        this._mapViewport = renderTerrainMap(body, {
          game, filters, terrain, selected, local, landmarkControls,
          makeFavourite: (target) => favouriteControl(game, target),
          onSelect: (target) => { selected = target; game.previewMrt?.(target?.station); },
          onAddStop: (target) => { const added = addTripStop(game, target); setTripLabel(); return added; },
          onTravel,
        });
      }
      mountMapSearch(header, game, showMarker, this._mapViewport.markers);
      const refreshRoute = this._mapViewport?.refreshRoute;
      if (this._mapViewport) this._mapViewport.refreshRoute = () => { updateDestination(); updateEvent(); refreshRoute?.(); };
      body.append(tools);
      this.modal.resume = () => { setTripLabel(); this._mapViewport?.refreshFavourite?.(); };
    };
    this.openModal('World Map — Singapore', render, { back, returnTask });
    this.modal.kind = 'worldmap';
  }

  // ---------------- Minimap ----------------
  /** The HUD survives server handoff. Detach its old world before reopening
   *  a map, retaining the zoom, ring and compatible flat terrain only. */
  rebindMapWorld(previous) {
    if (previous === this.game.world) return;
    if (previous) cancelMapPaint(previous);
    this._cancelMapBake?.();
    this._cancelMapBake = null;
    this._mapBake = this._mapWarmAt = undefined;
    this._mapPainting = false;
    this._mapBase?.close?.();
    this._mapBase = null;
    this._mmChunks?.dispose();
    this._mmChunks = this._mmServices = null;
    for (const list of [this._mmObjs, this._mmQuest, this._mmIdle]) if (list) list.length = 0;
    this._mmWhole = false;
    this._lastMinimap = 0;
    if (!this._miniTerr || !sameMinimapTerrain(previous, this.game.world)) {
      this._miniTerr?.close?.();
      this._miniTerr = undefined;
    }
  }

  refreshCanvasFonts() {
    this._mmRing = undefined;
    this._mapViewport?.refresh();
  }

  /** Once you're playing (the title gone, a few ticks in), bake the world
   *  map's picture in spare moments, so its first opening is quick (minimapart.js). */
  _warmWorldMap(immediate = false) {
    if (this._mapBake !== undefined || this._mapBase || this._mapPainting || typeof document === 'undefined') return;
    if (!immediate) {
      if (this.game.graphicsProfile === 'automatic' && this.game.performanceStats?.hitches?.easing('monsters')) return;
      const sp = document.getElementById('splash');
      if (sp && !sp.classList.contains('hidden')) return;
      this._mapWarmAt ??= this.game.tickCount + 15;
      if (this.game.tickCount < this._mapWarmAt) return;
    }
    const w = this.game.world, height = w.mapHeight || w.height;
    if (mapPaintBusy(w.width, height, 2, true)) return;   // retry on the next tick or viewport redraw
    const present = (image) => {
      if (this._mapBase || this.game.world !== w) { image?.close?.(); return; }
      this._mapBake = this._cancelMapBake = null;
      this._mapBase = image;
      this._mapViewport?.refresh();
    };
    const fallback = () => {
      this._mapBake = startMapBake(w, w.width, height, 2);
      if (this._mapBake) this._cancelMapBake = bakeInSpareTime(this._mapBake, present);
    };
    this._mapPainting = requestMapPaint(w, 0, 0, w.width, height, 2, image => {
      if (this.game.world !== w) { image?.close?.(); return; }
      this._mapPainting = false;
      if (image) present(image);
      else fallback();
    }, true);
    if (!this._mapPainting) fallback();
  }

  _minimapTerrain() {
    if (this._miniTerr !== undefined) return this._miniTerr;
    const world = this.game.world, w = world.width, h = world.height;
    if (typeof document === 'undefined') return (this._miniTerr = null);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const c = cv.getContext('2d'); if (!c) return (this._miniTerr = null);
    // The painted ground's own colours, soft edges where ground kinds meet (minimapart.js).
    const img = c.createImageData(w, h);
    paintMinimapTerrain(world, img.data);
    c.putImageData(img, 0, 0);
    return (this._miniTerr = cv);
  }

  _setMinimapZoom(index) {
    const current = this._mmZoomIndex ?? 1;
    if (index === current) return;
    const now = gameNow();
    const from = this._mmZoomChange ? minimapZoomAt(this._mmZoomChange, now) : MINIMAP_ZOOMS[current];
    const to = MINIMAP_ZOOMS[index];
    this._mmZoomIndex = index;
    this._mmZoomChange = { from, to, start: now };
    this._mmWhole = false;   // zooming out can expose unpainted chunks
    const button = this.el.minimapZoom;
    if (button) {
      button.textContent = `${to}×`;
      button.setAttribute('aria-label', `Change minimap zoom, currently ${Math.round(to * 100)}%`);
    }
  }

  // The world index returns every tree and rock in draw order. Keep just
  // the services in a slightly larger square, so that walking and zooming
  // rarely need another sort. NPCs and badge placement stay live.
  _minimapServices(world, px, py, radius) {
    const last = this._mmServices;
    if (last && last.objects === world.objects && last.rev === world._objRev &&
        last.length === world.objects.length && Math.abs(px - last.x) + radius <= last.reach &&
        Math.abs(py - last.y) + radius <= last.reach) return last.list;
    const x = Math.round(px), y = Math.round(py);
    const reach = Math.max(radius, Math.ceil((this._mmSize || this.el.minimap.width) / (8 * MINIMAP_ZOOMS[0]))) + 8;
    const nearby = world.objectsIn ? world.objectsIn(x - reach, y - reach, x + reach, y + reach,
      this._mmObjs || (this._mmObjs = [])) : world.objects;
    const list = [];
    for (const o of nearby) {
      const kind = minimapObjectBadge(o);
      if (kind) list.push({ kind, x: o.x, y: o.y });
    }
    if (this._mmObjs) this._mmObjs.length = 0;
    this._mmServices = { objects: world.objects, rev: world._objRev, length: world.objects.length, x, y, reach, list };
    return list;
  }

  renderMinimap() {
    // Run at ~7 fps normally. Briefly paint sooner during a zoom.
    const now = (typeof performance !== 'undefined' ? gameNow() : Date.now());
    const change = this._mmZoomChange;
    // Spare a busy frame when the phone is already drawing a packed
    // battle. Keep map zoom and a newly selected target responsive.
    const current = this.game?.player?.target;
    const interval = change ? 32 : this.mobileBattleLevel >= 2 && this._mapTarget === current ? 200 : 140;
    if (this._lastMinimap && now - this._lastMinimap < interval) return;
    this._mapTarget = current;
    this._lastMinimap = now;
    this._mapViewport?.refreshRoute?.();
    if (this._collapse?.minimap) return;
    const ctx = this.minimapCtx;
    const game = this.game;
    const dpr = this._mmDpr || 1;
    const W = this._mmSize || this.el.minimap.width, H = W;
    const still = motionOff(game);
    const zoom = change ? minimapZoomAt(change, now, still || game.lowFx) : MINIMAP_ZOOMS[this._mmZoomIndex ?? 1];
    if (change && zoom === change.to) this._mmZoomChange = null;
    const scale = 4 * zoom;         // px per tile
    const MR = W / 2 - 8;            // the map's radius inside the sticker ring
    const radius = Math.ceil(MR / scale);
    const px = game.player.x, py = game.player.y;
    // A small minimap (phones) keeps only the badges you look for most.
    // (Its drawn width is read again only when it changes size: a read every
    // redraw made the browser lay the page out there and then, mid-frame.)
    if (this._mmWide === undefined && typeof ResizeObserver === 'function') {
      new ResizeObserver(() => { this._mmWide = null; }).observe(this.el.minimap);
      this._mmWide = null;
    }
    if (this._mmWide == null) this._mmWide = this.el.minimap.clientWidth;
    const small = (this._mmWide || W) < 130;
    if (typeof ResizeObserver !== 'function') this._mmWide = undefined;   // (no way to hear of a change: read each time)
    const pulse = still ? 0.5 : (Math.sin(now / 260) + 1) / 2;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.beginPath(); ctx.arc(W / 2, H / 2, MR, 0, Math.PI * 2); ctx.clip();

    // Ground: the sticker map, baked in chunks as you walk into them and then
    // just copied (minimapart.js). Until a chunk is ready the flat
    // one-pixel-per-tile picture shows underneath, scaled up.
    const chunks = this._mmChunks || (this._mmChunks = new MinimapChunks(game.world));
    const terr = this._mmWhole && !change ? null : this._minimapTerrain();
    if (terr) {
      const prev = ctx.imageSmoothingEnabled;
      ctx.imageSmoothingEnabled = false;
      const side = radius * 2 + 1;
      ctx.drawImage(terr, Math.round(px) - radius, Math.round(py) - radius, side, side,
        W / 2 + (Math.round(px) - px - radius) * scale - scale / 2, H / 2 + (Math.round(py) - py - radius) * scale - scale / 2, side * scale, side * scale);
      ctx.imageSmoothingEnabled = prev;
    }
    this._mmWhole = chunks.draw(ctx, px, py, W, H, scale);
    // Night colours are confined to the ground so that travel and quest pins stay crisp.
    const night = 1 - game.daylightFactor();
    if (night > 0.05) {
      ctx.fillStyle = `rgba(20,30,70,${Math.min(0.16, night * 0.2).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }
    // Keep the map north-up for travel. The pale fan points towards the
    // top of the playfield while the small arrow shows the hero's facing.
    const view3d = game.camera.view3d;
    if (view3d && !game.pvpScene) {
      const r = Math.min(MR - 7, Math.max(22, scale * view3d.zoom * .82));
      const arc = Math.atan2(view3d.width, 2 * view3d.focal);
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.rotate(-Math.PI / 2 - view3d.angle);
      const fade = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      fade.addColorStop(0, 'rgba(255,255,219,.53)');
      fade.addColorStop(1, 'rgba(247,255,224,.095)');
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, -arc, arc); ctx.closePath();
      ctx.fillStyle = fade; ctx.fill();
      ctx.lineWidth = 1.1; ctx.strokeStyle = 'rgba(255,255,231,.88)'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(r + 2.5, 0); ctx.lineTo(r - 4, 4.2); ctx.lineTo(r - 4, -4.2); ctx.closePath();
      ctx.fillStyle = '#ffda74'; ctx.fill(); ctx.strokeStyle = '#15353b'; ctx.stroke();
      ctx.restore();
    }
    const destination = game.travelDestination();
    if (walkingRoute(game.player, destination)) {
      drawWalkingRoute(ctx, game.player, (x) => W / 2 + (x - px) * scale, (y) => H / 2 + (y - py) * scale, 2.5, destination);
    }
    const inView = (dx, dy) => dx * dx + dy * dy <= (radius + 0.5) * (radius + 0.5);
    // Merge fixed services with moving bosses and shopkeepers before
    // resolving collisions. The closest badge of each priority wins.
    const landmarks = this._mmLandmarks || (this._mmLandmarks = []);
    landmarks.length = 0;
    const landmark = (kind, x, y) => {
      if (small && !BADGE_ESSENTIAL.has(kind)) return;
      const dist = (x - W / 2) ** 2 + (y - H / 2) ** 2;
      if (dist < 11 ** 2 || dist > (MR - 6) ** 2) return;
      landmarks.push({ kind, x, y, dist });
    };
    for (const o of this._minimapServices(game.world, px, py, radius)) {
      const dx = o.x - px, dy = o.y - py;
      if (inView(dx, dy)) landmark(o.kind, W / 2 + dx * scale, H / 2 + dy * scale);
    }
    // Idle enemies recede at wide zoom. Attackers, badges, objectives and the
    // selected foe stay separate so their positions are easy to pick out.
    const quest = this._mmQuest || (this._mmQuest = []);
    quest.length = 0;
    const dots = this._mmDots || (this._mmDots = []);
    dots.length = 0;
    const idle = this._mmIdle || (this._mmIdle = []);
    idle.length = 0;
    const target = game.player.target;
    const cb = !!game.colourBlind;
    for (const n of (game.nearbyNpcs ? game.nearbyNpcs() : game.npcs)) {
      if (!n.alive) continue;
      const dx = n.x - px, dy = n.y - py;
      if (!inView(dx, dy)) continue;
      const kind = minimapNpcKind(game, n);
      if (kind === 'quest') { quest.push(n); continue; }
      const x = W / 2 + dx * scale, y = H / 2 + dy * scale;
      const nb = minimapNpcBadge(n);
      if (nb) { landmark(nb, x, y); continue; }
      if (kind === 'foe' && n !== target && n.target !== game.player) { idle.push(n); continue; }
      dots.push(x, y, kind === 'foe' ? 1 : 0);
    }
    const packs = minimapFoeClusters(idle, zoom, this._mmClusters ||= {});
    drawMinimapDots(ctx, packs, dots, W / 2 - px * scale, H / 2 - py * scale, scale, cb);
    idle.length = 0;
    // Travel and service badges take precedence where landmarks cluster.
    const placed = this._mmPlaced || (this._mmPlaced = []);
    placed.length = 0;
    landmarks.sort((a, b) => MINIMAP_PRIORITY.indexOf(a.kind) - MINIMAP_PRIORITY.indexOf(b.kind) || a.dist - b.dist);
    for (const m of landmarks) {
      if (placed.some((p) => (p.x - m.x) ** 2 + (p.y - m.y) ** 2 < (p.kind === m.kind ? 21 : 14) ** 2)) continue;
      placed.push(m);
      const sp = badgeSprite(m.kind, 7, dpr);
      if (sp) ctx.drawImage(sp, m.x - sp.width / dpr / 2, m.y - sp.height / dpr / 2, sp.width / dpr, sp.height / dpr);
    }
    // Your pet, if one follows you: a small lilac dot.
    const pet = game.pets?.follower;
    if (pet && inView(pet.x - px, pet.y - py)) {
      ctx.fillStyle = MINIMAP_DOT.ink; ctx.beginPath(); ctx.arc(W / 2 + (pet.x - px) * scale, H / 2 + (pet.y - py) * scale, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#C7B5F0'; ctx.beginPath(); ctx.arc(W / 2 + (pet.x - px) * scale, H / 2 + (pet.y - py) * scale, 2, 0, Math.PI * 2); ctx.fill();
    }
    // Other players use a mint centre and white rim. The gold selection
    // ring sits above other visitors, below quest pins and your own arrow.
    const visitors = game.sharedIsland?.visible();
    if (visitors?.length) {
      for (const selected of [false, true]) for (const player of visitors) {
        const dx = player.x - px, dy = player.y - py;
        if (!!player.selected !== selected || !inView(dx, dy)) continue;
        const x = W / 2 + dx * scale, y = H / 2 + dy * scale;
        ctx.beginPath(); ctx.arc(x, y, selected ? 4 : 3, 0, Math.PI * 2);
        ctx.fillStyle = '#65dfbb'; ctx.fill();
        ctx.lineWidth = selected ? 4 : 3; ctx.strokeStyle = MINIMAP_DOT.ink; ctx.stroke();
        ctx.lineWidth = selected ? 2 : 1.1; ctx.strokeStyle = selected ? '#ffd152' : '#fffbed'; ctx.stroke();
      }
    }
    // Treasure-trail dig spot (pulsing gold).
    if (game.clue && !game.world.country) {
      const spot = game.clue.spots[game.clue.step];
      if (spot) {
        const dx = spot.x - px, dy = spot.y - py;
        if (inView(dx, dy)) {
          ctx.fillStyle = '#ffd24a';
          ctx.beginPath(); ctx.arc(W / 2 + dx * scale, H / 2 + dy * scale, 3, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#3a2a00'; ctx.lineWidth = 1; ctx.stroke();
        }
      }
    }
    if (!game.world.country) drawEventMarker(ctx, game, W, H, px, py, radius, scale, MR - 6);
    drawBossLairs(ctx, game, W, H, px, py, radius, scale, MR - 6, dpr, pulse);   // dead bosses' lairs, and the boss you track (bossfinderui.js)
    // Quest markers on top: a gold diamond with a navy edge in a gently
    // pulsing glow.
    for (const n of quest) {
      const x = W / 2 + (n.x - px) * scale, y = H / 2 + (n.y - py) * scale;
      ctx.fillStyle = `rgba(255,210,74,${(0.25 + pulse * 0.3).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(x, y, 6.5 + pulse * 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = MINIMAP_DOT.quest; ctx.strokeStyle = MINIMAP_DOT.ink; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x, y - 5.5); ctx.lineTo(x + 4.5, y); ctx.lineTo(x, y + 5.5); ctx.lineTo(x - 4.5, y); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    // You: a white arrow pointing the way you face, in a soft halo.
    const f = game.player.facing;
    if (f && (f.dx || f.dy)) this._mmFace = Math.atan2(f.dy, f.dx);
    const want = this._mmFace ?? Math.PI / 2;
    let ang = this._mmAng ?? want;
    ang += Math.atan2(Math.sin(want - ang), Math.cos(want - ang)) * (still ? 1 : 0.6);   // turn the short way, smoothly
    this._mmAng = ang;
    ctx.fillStyle = 'rgba(34,48,74,0.16)';   // a halo that shows on pale paving and on grass
    ctx.beginPath(); ctx.arc(W / 2, H / 2, 9.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(W / 2, H / 2, 9.5, 0, Math.PI * 2); ctx.stroke();
    ctx.save();
    ctx.translate(W / 2, H / 2); ctx.rotate(ang + Math.PI / 2);
    ctx.fillStyle = 'rgba(34,48,74,0.3)';
    ctx.beginPath(); ctx.moveTo(0, -5.5 + 1.2); ctx.lineTo(4.6, 5.2 + 1.2); ctx.lineTo(0, 2.6 + 1.2); ctx.lineTo(-4.6, 5.2 + 1.2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.strokeStyle = MINIMAP_DOT.ink; ctx.lineWidth = 1.6; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(0, -5.5); ctx.lineTo(4.6, 5.2); ctx.lineTo(0, 2.6); ctx.lineTo(-4.6, 5.2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    if (target?.alive && inView(target.x - px, target.y - py)) {
      drawMinimapTarget(ctx, W / 2 + (target.x - px) * scale, H / 2 + (target.y - py) * scale);
    }
    if (destination) {
      const dx = destination.x - px, dy = destination.y - py;
      if (Math.hypot(dx, dy) * scale < MR - 10) drawTravelDestination(ctx, W / 2 + dx * scale, H / 2 + dy * scale);
      else {
        const edge = rimPoint(W, H, dx, dy, MR - 8);
        drawTravelDestination(ctx, edge.x, edge.y, edge.a);
      }
    }
    ctx.restore();
    // The sticker ring and its compass, painted once.
    if (this._mmRing === undefined) this._mmRing = minimapRing(W, MR, dpr);
    if (this._mmRing) ctx.drawImage(this._mmRing, 0, 0, W, H);
    // Quest people off the edge of the map: a small gold arrow on the rim
    // pointing the way (the nearest of each, at most three).
    let shown = 0;
    for (const id of questNpcIds(game)) {
      if (shown >= 3) break;
      let best = null, bd = Infinity;
      for (const n of this._trkCandidates('id:' + id, (m) => m.npcId === id)) {
        if (!n.alive) continue;
        const d = (n.x - px) ** 2 + (n.y - py) ** 2;
        if (d < bd) { bd = d; best = n; }
      }
      if (!best || inView(best.x - px, best.y - py)) continue;
      shown++;
      const p = rimPoint(W, H, best.x - px, best.y - py, MR - 6 - pulse * 1.5);
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.a);
      ctx.fillStyle = MINIMAP_DOT.quest; ctx.strokeStyle = MINIMAP_DOT.ink; ctx.lineWidth = 1.5; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-4, -5.5); ctx.lineTo(-1.5, 0); ctx.lineTo(-4, 5.5); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  }
}

// Cooldowns already include the partial tick elapsed since the last update.
function abilityTimeLeft(ticks) {
  return ticks > 0 ? ticks * TICK_MS : 0;
}

function abilityTimeLabel(ms) {
  if (!ms) return '';
  return `${ms < 100000 ? Math.ceil(ms / 100 - 1e-9) / 10 : Math.ceil(ms / 1000)}s`;
}

function skillDescription(name, effect, note) {
  return `<b>${escapeHtml(name)}</b><br>${escapeHtml(effect)}` + (note ? `<small>${escapeHtml(note)}</small>` : '');
}

function itemTipTitle(id, q, mark = '') {
  return `<div class="item-tip-title item-plate"><span class="item-plate-art">${itemIconSVG(id, 28)}</span>`
    + `<div class="item-plate-copy"><b class="tt-name item-plate-title">${qualityNameHTML(id, q, escapeHtml)}</b>${mark}</div></div>`;
}

// The plain Examine message already contains a glyph's effect. Use its rich
// equivalent in the bag, bank and shop hover tips and their touch cards.
function itemTipDescription(item) {
  return glyphUsageHTML(item.id) || `<div class="item-tip-examine">${escapeHtml(item.examine || '')}</div>`;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
