// Drop locations are planned independently of the weapon's named origin.
// Top-tier weapons stay in the final band when they gain a second source.
export const bandOf = (level) => level < 70 ? 0 : level < 150 ? 1 : level < 300 ? 2 : 3;
export const TARGET_SOURCES = 8;
const hasClass = (site, classId) => site.drops.some((drop) => drop.classId === classId);

function fits(drop, site) {
  const ascended = bandOf(drop.level) === 3;
  if (hasClass(site, drop.classId) || ascended !== (site.band === 3)) return false;
  return site.band === 3 || Math.abs(site.level - drop.level) <= Math.max(18, Math.round(site.level * .32));
}

export function signatureDistribution(bosses, classes, authoredDropsFor) {
  const sites = bosses.map(([boss, level], order) => {
    const band = bandOf(level);
    const drops = authoredDropsFor(boss).map((drop) => ({ ...drop, level }));
    return { boss, level, band, order, capacity: band >= 2 ? 6 : 5, drops };
  });
  const sources = new Map(classes.map(([classId]) => [classId, []]));
  for (const { drops } of sites) for (const drop of drops) sources.get(drop.classId).push(drop);

  // Move only surplus secondary drops. Search the same tier, nearest to the
  // weapon's original boss, with source order breaking ties consistently.
  for (const site of sites) {
    while (site.drops.length > site.capacity) {
      const choices = [];
      for (let i = site.drops.length - 1; i > 0; i--) {
        const drop = site.drops[i];
        for (const target of sites) {
          if (target === site || target.band !== site.band || target.drops.length >= target.capacity || !fits(drop, target)) continue;
          choices.push({ i, target, distance: Math.abs(target.level - drop.level) });
        }
      }
      choices.sort((a, b) => (a.target.drops.length >= 5) - (b.target.drops.length >= 5)
        || a.distance - b.distance || a.target.drops.length - b.target.drops.length || a.target.order - b.target.order);
      const move = choices[0];
      if (!move) break;
      move.target.drops.push(site.drops.splice(move.i, 1)[0]);
    }
  }

  function addSource(classId, band = null) {
    const choices = [];
    for (const target of sites) {
      if ((band !== null && target.band !== band) || target.drops.length >= target.capacity || hasClass(target, classId)) continue;
      const drop = sources.get(classId).filter((entry) => fits(entry, target))
        .sort((a, b) => Math.abs(a.level - target.level) - Math.abs(b.level - target.level))[0];
      if (drop) choices.push({ target, drop, distance: Math.abs(drop.level - target.level) });
    }
    choices.sort((a, b) => a.target.drops.length - b.target.drops.length || a.distance - b.distance || a.target.order - b.target.order);
    const choice = choices[0];
    if (!choice) return false;
    choice.target.drops.push(choice.drop);
    return true;
  }

  // Protect a first, intermediate, late and Ascended source for each class
  // before using the remaining room to spread its drops across more bosses.
  for (let band = 0; band <= 3; band++) {
    for (const [classId] of classes) {
      if (!sites.some((site) => site.band === band && hasClass(site, classId))) addSource(classId, band);
    }
  }
  for (const [classId] of classes) {
    const count = sites.filter((site) => hasClass(site, classId)).length;
    for (let i = count; i < TARGET_SOURCES; i++) if (!addSource(classId)) break;
  }

  // The top band has enough weapons for 5–6 per boss. Give thinner lists a
  // transfer from the same band when an alias could not reach them.
  for (const site of sites) {
    const minimum = site.band === 3 ? 5 : 4;
    while (site.drops.length < minimum) {
      const donors = sites.filter((donor) => donor !== site && donor.band === site.band && donor.drops.length > minimum)
        .sort((a, b) => Math.abs(a.level - site.level) - Math.abs(b.level - site.level) || b.drops.length - a.drops.length);
      const donor = donors.find((candidate) => candidate.drops.slice(1).some((drop) => fits(drop, site)));
      if (!donor) break;
      const index = donor.drops.findIndex((drop, i) => i > 0 && fits(drop, site));
      site.drops.push(donor.drops.splice(index, 1)[0]);
    }
  }

  return new Map(sites.map(({ boss, drops }) => [boss, drops.map(({ id, classId }) => ({ id, classId }))]));
}
