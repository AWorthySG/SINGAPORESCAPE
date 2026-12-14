// Original O-Level Chemistry questions. Randomised measurements are chosen
// so the correct value and all three distractors stay distinct and exact.
const num = n => String(Number(n.toFixed(6)));
const amount = (n, unit) => num(n) + (unit ? ' ' + unit : '');
function q(topic, prompt, correct, wrong, hint, explain, context, figure) {
  return { topic, prompt, correct, wrong, hint, explain, context, figure };
}
function calc(topic, prompt, value, other, unit, hint, explain, context, figure) {
  return q(topic, prompt, amount(value, unit), other.map(n => amount(n, unit)), hint, explain, context, figure);
}
const subs = n => n === 1 ? '' : String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
const drawing = body => '<svg aria-hidden="true" viewBox="0 0 320 120" xmlns="http://www.w3.org/2000/svg" fill="#22304a" font-size="12" font-weight="800"><rect x="1" y="1" width="318" height="118" rx="12" fill="#fff6e1"/>' + body + '</svg>';
const label = (x, y, text) => `<text x="${x}" y="${y}">${text}</text>`;
const line = (d, colour = '#22304a', dash = '') => `<path d="${d}" stroke="${colour}" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round"${dash ? ' stroke-dasharray="' + dash + '"' : ''}/>`;
const fixed = (...args) => () => q(...args);

export const questions = [
  ({ pick }) => {
    const front = pick([50, 60, 80]), ratio = pick([.2, .3, .4, .6, .7, .8]);
    const spot = Math.round(front * ratio), y = 100 - 80 * ratio;
    const chart = drawing('<rect x="26" y="8" width="92" height="104" rx="3" fill="#fff" stroke="#7d8778"/>' +
      line('M27 20H142', '#287f89', '5 3') + line('M27 100H142') +
      line(`M72 ${y}H142`, '#b24778', '3 4') +
      `<circle cx="72" cy="${y}" r="6" fill="#c84985"/>` +
      label(150, 24, 'Solvent front · ' + front + ' mm') + label(150, y + 4, 'Dye · ' + spot + ' mm') + label(150, 104, 'Pencil line · 0 mm'));
    return calc('Chromatography', 'What is the Rf value of this dye?', ratio, [1 - ratio, ratio / 10, ratio * 10], '',
      'Measure both distances from the pencil line.', `Rf = distance moved by dye ÷ distance moved by solvent front = ${spot} ÷ ${front} = ${ratio}. The units cancel.`,
      `The dye travels ${spot} mm and the solvent front travels ${front} mm from the start line.`, chart);
  },
  ({ pick }) => {
    const [ion, z, charge] = pick([['Mg²⁺', 12, 2], ['Al³⁺', 13, 3], ['Ca²⁺', 20, 2], ['S²⁻', 16, -2], ['Cl⁻', 17, -1], ['F⁻', 9, -1]]);
    const a = 2 * z + pick([1, 2, 3]), pair = (n, e) => n + ' neutrons, ' + e + ' electrons';
    return q('Atomic structure', `Which counts describe one ion of ${ion}?`, pair(a - z, z - charge),
      [pair(z, z - charge), pair(a - z, z), pair(a - z, z + charge)],
      'A charge changes the electron count. The nucleon number counts protons and neutrons.',
      `Neutrons = ${a} − ${z} = ${a - z}. The atom ${charge > 0 ? 'loses' : 'gains'} ${Math.abs(charge)} electron(s), giving ${z - charge} electrons.`,
      `Proton number = ${z}. Nucleon number = ${a}.`);
  },
  ({ pick }) => {
    const low = pick([10, 24, 35, 63]), high = low + 2, p = pick([60, 65, 70, 75, 80, 85]);
    const mean = low + 2 * (100 - p) / 100;
    return calc('Isotopes', 'What is the relative atomic mass of element X in this sample?', mean,
      [low + 1, low + 2 * p / 100, low + high], '',
      'Weight each isotopic mass by its fractional abundance.',
      `(${low} × ${p} + ${high} × ${100 - p}) ÷ 100 = ${num(mean)}. The mean lies closer to the more abundant isotope.`,
      `X has two isotopes in the sample. Relative mass ${low} accounts for ${p}% and relative mass ${high} for ${100 - p}%.`);
  },
  ({ pick }) => {
    const [ion1, a, charge1] = pick([['Ca²⁺', 'Ca', 2], ['Mg²⁺', 'Mg', 2], ['Al³⁺', 'Al', 3], ['Fe³⁺', 'Fe', 3]]);
    const [ion2, b] = pick([['NO₃⁻', 'NO₃'], ['OH⁻', 'OH']]);
    const formula = a + '(' + b + ')' + subs(charge1);
    return q('Ionic formulae', 'What is the simplest formula of the neutral compound?', formula,
      [a + b, a + subs(charge1) + b, a + '(' + b + ')' + subs(charge1 === 2 ? 3 : 2)],
      'Balance the charges. Use brackets around a repeated group of atoms.',
      `One ${ion1} needs ${charge1} ions of ${ion2} to balance its positive charge. This gives ${formula}.`, `Ions present are ${ion1} and ${ion2}.`);
  },
  ({ pick }) => {
    const [name, units, mr, data] = pick([
      ['calcium carbonate', 'CaCO₃', 100, 'Ca = 40, C = 12, O = 16'],
      ['magnesium oxide', 'MgO', 40, 'Mg = 24, O = 16'],
      ['glucose', 'C₆H₁₂O₆', 180, 'C = 12, H = 1, O = 16'],
      ['sodium chloride', 'NaCl', 58.5, 'Na = 23, Cl = 35.5'],
    ]);
    const n = pick([.05, .1, .15, .2, .25, .4]), m = num(n * mr);
    return calc('The mole', `How many moles of ${name} are in a pure ${m} g sample?`, n, [n / 10, n * 2, n * 10], 'mol',
      'Add the relative atomic masses in one formula unit, then divide mass by molar mass.',
      `The molar mass of ${units} is ${mr} g/mol. Amount = ${m} ÷ ${mr} = ${n} mol.`, `Formula ${units}. Relative atomic masses are ${data}.`);
  },
  ({ pick, int }) => {
    const [metal, ar, x, y] = pick([['Mg', 24, 1, 1], ['Fe', 56, 2, 3], ['Cu', 64, 2, 1], ['Al', 27, 2, 3], ['Ti', 48, 1, 2]]);
    const scale = int(1, 6) / 20;
    const metalMass = num(ar * x * scale), oxideMass = num((ar * x + 16 * y) * scale);
    const formula = metal + subs(x) + 'O' + subs(y);
    return q('Empirical formulae', 'What is the empirical formula of the oxide?', formula,
      [metal + 'O', metal + '₂O', metal + 'O₂', metal + '₂O₃'].filter(s => s !== formula),
      'Subtract to find the oxygen mass, then compare the amounts in moles.',
      `${metal} contributes ${metalMass} ÷ ${ar} = ${num(x * scale)} mol. Oxygen contributes ${num(16 * y * scale)} ÷ 16 = ${num(y * scale)} mol. The ratio is ${x} to ${y}.`,
      `${oxideMass} g of an oxide contains ${metalMass} g of ${metal}. The rest is oxygen. Relative atomic masses are ${metal} = ${ar} and O = 16.`);
  },
  ({ pick }) => {
    const ml = pick([50, 100, 200, 250, 500]), c = pick([.08, .1, .15, .2, .4]), n = num(ml * c / 1000);
    return calc('Concentration', 'What is the concentration of the dissolved salt?', c, [c / 1000, c * 2, Number(n)], 'mol/dm³',
      'One cubic decimetre contains 1000 cubic centimetres.',
      `Volume = ${ml / 1000} dm³. Concentration = ${n} ÷ ${ml / 1000} = ${c} mol/dm³.`,
      `A ${ml} cm³ sample of solution contains ${n} mol of salt.`);
  },
  ({ pick }) => {
    const va = pick([15, 20, 25]), vb = pick([20, 25]), ca = pick([.05, .1, .15, .2]), cb = 2 * ca * va / vb;
    return calc('Neutralisation', 'What is the concentration of the sodium hydroxide solution?', cb, [cb / 2, cb / 4, cb * 2], 'mol/dm³',
      'One mole of sulfuric acid neutralises two moles of sodium hydroxide.',
      `Amount of acid = ${num(va * ca / 1000)} mol. Twice this amount of NaOH is present in ${vb / 1000} dm³, so its concentration is ${num(cb)} mol/dm³.`,
      `At the end point, ${va} cm³ of ${ca} mol/dm³ H₂SO₄ exactly neutralises ${vb} cm³ of NaOH.\nH₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O`);
  },
  ({ pick }) => {
    const mass = pick([1.68, 3.36, 4.2, 8.4, 16.8]), volume = mass / 168 * 24000;
    return calc('Gas volumes', 'What volume of carbon dioxide is formed at room temperature and pressure?', volume,
      [volume / 2, volume * 2, volume / 1000], 'cm³',
      'Use the 2 to 1 mole ratio before converting moles of gas to volume.',
      `${mass} ÷ 84 gives ${num(mass / 84)} mol of NaHCO₃. Half as many moles of CO₂ occupy ${num(volume)} cm³ at room conditions.`,
      `2NaHCO₃ → Na₂CO₃ + CO₂ + H₂O\n${mass} g of NaHCO₃ reacts completely. Molar mass of NaHCO₃ = 84 g/mol. Gas molar volume = 24 dm³/mol.`);
  },
  ({ int, pick }) => {
    const factor = int(2, 9), nitrogen = pick([2, 4]) * factor, hydrogen = 3 * factor;
    return calc('Limiting reactants', 'What is the maximum amount of ammonia that these reactants can form?', factor * 2,
      [factor, hydrogen, nitrogen * 2], 'mol',
      'Compare the available amounts with the coefficients in the balanced equation.',
      `${hydrogen} mol of H₂ needs ${factor} mol of N₂, so H₂ limits the yield. Each 3 mol of H₂ can form 2 mol of NH₃.`,
      `N₂ + 3H₂ ⇌ 2NH₃\nInitial amounts are ${nitrogen} mol N₂ and ${hydrogen} mol H₂, with no ammonia present. Assume complete conversion of the limiting reactant.`);
  },
  ({ pick, int }) => {
    const total = int(2, 12) * 5, pct = pick([55, 60, 65, 70, 75, 80, 85, 90]), mass = num(total * pct / 100);
    return calc('Percentage yield', 'What is the percentage yield?', pct, [100 - pct, pct / 10, 100 + pct], '%',
      'Compare the mass actually collected with the theoretical maximum.',
      `Yield = (${mass} ÷ ${total}) × 100% = ${pct}%.`,
      `A process gives ${mass} g of dry crystals. Its theoretical yield is ${total} g.`);
  },
  ({ pick }) => {
    const [formula, element, oxygen, charge] = pick([['NO₃⁻', 'N', 3, -1], ['SO₄²⁻', 'S', 4, -2], ['SO₃²⁻', 'S', 3, -2], ['NO₂⁻', 'N', 2, -1], ['PO₄³⁻', 'P', 4, -3]]);
    const x = 2 * oxygen + charge;
    return q('Oxidation states', `What is the oxidation state of ${element} in ${formula}?`, '+' + x, ['−' + x, '+' + 2 * oxygen, String(charge)],
      'The sum of the oxidation states must equal the charge on the ion.',
      `The ${oxygen} oxygen atoms contribute −${oxygen * 2} in total. For the ion to have charge ${charge}, ${element} must have oxidation state +${x}.`,
      'Each oxygen has oxidation state −2.');
  },
  ({ pick }) => {
    const [salt, metal, ion, other, group, neg, solid] = pick([
      ['calcium chloride', 'Ca²⁺', 'Cl⁻', 'sodium carbonate', 'Na⁺', 'CO₃²⁻', 'CaCO₃'],
      ['barium nitrate', 'Ba²⁺', 'NO₃⁻', 'potassium sulfate', 'K⁺', 'SO₄²⁻', 'BaSO₄'],
      ['silver nitrate', 'Ag⁺', 'NO₃⁻', 'sodium chloride', 'Na⁺', 'Cl⁻', 'AgCl'],
    ]);
    return q('Ionic equations', 'Which two ions are spectator ions?', group + ' and ' + ion,
      [metal + ' and ' + neg, metal + ' and ' + ion, group + ' and ' + neg],
      'Identify the two ions in the precipitate. The remaining ions stay dissolved.',
      `${metal} and ${neg} form solid ${solid}. The ${group} and ${ion} ions remain unchanged in solution.`,
      `Aqueous ${salt} and aqueous ${other} give a precipitate of ${solid}.`);
  },
  ({ int, pick }) => {
    const t = pick([10, 20, 30, 40]), r = int(3, 9) / 2, v = t * r;
    const graph = drawing(line('M44 9V92H307') + line('M44 92Q85 63 143 48Q209 27 242 27H302', '#1b7871') +
      line('M44 48H143V92', '#82728b', '4 4') + '<circle cx="143" cy="48" r="4" fill="#b44060"/>' +
      label(50, 16, 'Volume / cm³') + label(11, 52, num(v)) + label(137, 108, t) + label(239, 108, 'Time / s') + label(30, 105, '0'));
    return calc('Reaction rates', `What is the average rate of gas collection in the first ${t} seconds?`, r, [r * 2, r / 2, r * t], 'cm³/s',
      'Use the change in gas volume over the stated time interval.',
      `The volume increases by ${v} cm³ in ${t} s. Average rate = ${v} ÷ ${t} = ${r} cm³/s.`,
      `The gas volume rises from zero to ${v} cm³ at ${t} s.`, graph);
  },
  ({ pick, int }) => {
    const r = int(4, 7) * 10, change = pick([-30, -20, 20, 30]), p = r + change, peak = r + 50;
    const direction = pick([true, false]);
    const y = n => 100 - n * .7;
    const graph = drawing(line('M30 9V103H306') +
      line(`M35 ${y(r)}H92C125 ${y(r)} 125 ${y(peak)} 160 ${y(peak)}S204 ${y(p)} 232 ${y(p)}H301`, '#1b7972') +
      label(41, y(r) - 6, 'R · ' + r) + label(137, y(peak) - 5, 'Peak · ' + peak) + label(243, y(p) - 6, 'P · ' + p) +
      label(58, 116, 'Reaction progress →'));
    return calc('Energy profiles', `What is the activation energy of the ${direction ? 'forward' : 'reverse'} reaction?`,
      direction ? peak - r : peak - p, [direction ? peak - p : peak - r, Math.abs(change), peak], 'kJ/mol',
      'Start at the energy of the reactants for the direction asked. Measure the rise to the peak.',
      `The reaction starts at ${direction ? r : p} kJ/mol. The barrier is ${peak} − ${direction ? r : p} = ${direction ? peak - r : peak - p} kJ/mol.`,
      `Energies in kJ/mol are ${r} for reactants R, ${peak} at the peak and ${p} for products P.`, graph);
  },
  ({ int }) => {
    const n = int(2, 7), formula = 'C' + subs(n) + 'H' + subs(2 * n);
    return calc('Covalent bonding', `How many shared pairs of electrons are present in one molecule of ${formula}?`,
      3 * n, [3 * n - 1, 2 * n, 6 * n], '',
      'A double bond contains two shared pairs. Count the C–H bonds as well.',
      `There are ${2 * n} C–H shared pairs. Between carbon atoms there are ${n - 1} links, with one extra shared pair at the double bond. Total = ${3 * n}.`,
      'This molecule is an open-chain alkene with one C=C bond.');
  },
  ({ int }) => {
    const n = int(2, 8), formula = 'C' + subs(n) + 'H' + subs(2 * n + 2);
    return calc('Complete combustion', `How many moles of oxygen are required for 2 mol of ${formula}?`,
      3 * n + 1, [6 * n + 2, 2 * n, 3 * n], 'mol',
      'Balance carbon and hydrogen first. Oxygen is diatomic.',
      `The products are ${2 * n} mol CO₂ and ${2 * n + 2} mol H₂O. They contain ${6 * n + 2} mol of oxygen atoms, so ${3 * n + 1} mol O₂ are needed.`,
      'All carbon forms carbon dioxide and all hydrogen forms water.');
  },
  ({ int, pick }) => {
    const n = int(2, 8), m = pick([1, 2, 3, 4]), left = 'C' + subs(m) + 'H' + subs(2 * m + 2);
    const right = (c, h) => 'C' + subs(c) + 'H' + subs(h);
    return q('Cracking', 'What is the formula of the only other hydrocarbon formed?', right(n, 2 * n),
      [right(n, 2 * n + 2), right(n, 2 * n - 2), right(n + 1, 2 * n + 2)],
      'Atoms are conserved. Subtract the atoms in the known product.',
      `There are ${n + m} − ${m} = ${n} carbon atoms and ${2 * (n + m) + 2} − ${2 * m + 2} = ${2 * n} hydrogen atoms left.`,
      `One molecule of ${right(n + m, 2 * (n + m) + 2)} cracks into one molecule of ${left} and one molecule of the unknown hydrocarbon.`);
  },
  ({ pick }) => {
    const [monomer, mr] = pick([['ethene', 28], ['propene', 42], ['but-1-ene', 56]]), n = pick([350, 500, 750, 1200]);
    return calc('Addition polymers', 'How many monomer molecules make up this polymer chain?', n, [n / 2, n * 2, n * mr], '',
      'No small molecules are lost during addition polymerisation.',
      `Each repeat unit has relative mass ${mr}. The chain contains ${n * mr} ÷ ${mr} = ${n} units.`,
      `A chain made from ${monomer} has relative molecular mass ${n * mr}. The monomer has relative molecular mass ${mr}. Ignore end groups.`);
  },
  ({ pick }) => {
    const [alcohol, alkyl, side] = pick([['methanol', 'methyl', 'CH₃'], ['ethanol', 'ethyl', 'CH₂CH₃'], ['propan-1-ol', 'propyl', 'CH₂CH₂CH₃']]);
    const [acid, suffix, start] = pick([['methanoic', 'methanoate', 'H'], ['ethanoic', 'ethanoate', 'CH₃'], ['propanoic', 'propanoate', 'CH₃CH₂']]);
    const other = alkyl === 'ethyl' ? 'methyl' : 'ethyl', alt = suffix === 'ethanoate' ? 'propanoate' : 'ethanoate';
    return q('Esters', `What is the name of the ester ${start}COO${side}?`, alkyl + ' ' + suffix,
      [alkyl + ' ' + alt, other + ' ' + suffix, other + ' ' + alt],
      'The group joined to the single-bonded oxygen supplies the first word.',
      `The alcohol part comes from ${alcohol}, giving “${alkyl}”. Counting the carbon in COO, the acid part comes from ${acid} acid, giving “${suffix}”.`);
  },
  ({ pick }) => {
    const [atom, arrangement, period, group, wrongGroup] = pick([
      ['X', '2,8,1', 3, 'I', 'VII'], ['Y', '2,6', 2, 'VI', 'II'], ['Z', '2,8,7', 3, 'VII', 'I'], ['Q', '2,8,8,2', 4, 'II', 'VI'],
    ]);
    const position = (p, g) => `Period ${p}, Group ${g}`;
    return q('Periodic Table', `Where is element ${atom} in the Periodic Table?`, position(period, group),
      [position(period, wrongGroup), position(period + 1, group), position(period + 1, wrongGroup)],
      'Count occupied shells for the period and outer electrons for the group.',
      `${atom} has ${period} occupied shells and ${arrangement.at(-1)} outer electrons, placing it in ${position(period, group)}.`,
      `A neutral atom of ${atom} has electronic configuration ${arrangement}.`);
  },
  ({ shuffle }) => {
    const [a, b, c] = shuffle(['P', 'Q', 'R']);
    const series = (...xs) => xs.join(' > ');
    return q('Reactivity series', 'Which order runs from most to least reactive?', series(a, b, c),
      [series(c, b, a), series(a, c, b), series(b, a, c)],
      'A more reactive metal displaces a less reactive one from its salt solution.',
      `${a} displaces ${b}, so ${a} is more reactive. Similarly, ${b} is more reactive than ${c}. Combining both gives ${series(a, b, c)}.`,
      `Metal ${a} displaces ${b} from its nitrate solution. Metal ${b} displaces ${c} from its nitrate solution.`);
  },
  fixed('Kinetic particle theory', 'Why does the pressure increase?', 'Particles strike the walls more often and with greater momentum.',
    ['The number of particles increases.', 'Each particle grows larger.', 'The container loses volume.'],
    'Pressure comes from particle collisions with the walls.',
    'At higher temperature the particles have more average kinetic energy. They travel faster, so momentum is transferred to the walls more frequently and more strongly.',
    'A fixed amount of gas in a rigid sealed flask warms from 20 °C to 40 °C. No chemical reaction occurs.'),
  fixed('Diffusion', 'Which gas diffuses fastest under the same conditions?', 'Methane, CH₄',
    ['Neon, Ne', 'Oxygen, O₂', 'Carbon dioxide, CO₂'],
    'Lighter particles move faster on average at a common temperature.',
    'The relative masses are 16, 20, 32 and 44 respectively for CH₄, Ne, O₂ and CO₂. Methane has the lowest relative mass.',
    'Relative atomic masses are H = 1, C = 12, O = 16 and Ne = 20.'),
  fixed('Separation techniques', 'Which process would best recover pure water from this sample?', 'Simple distillation',
    ['Filtration alone', 'Crystallisation of the salt', 'Paper chromatography'],
    'The desired product is the solvent. It must be collected.',
    'Water boils and the vapour condenses into another vessel. Non-volatile dissolved salts remain behind.',
    'A water sample contains only water and dissolved sodium chloride.'),
  fixed('Purity', 'What is the most likely conclusion about sample B?', 'It contains an impurity.',
    ['It is purer than sample A.', 'It is exactly at its boiling point.', 'It contains only the pure substance in A.'],
    'Consider both the melting temperature and the width of the melting range.',
    'An impurity typically lowers the melting point and broadens the melting range. A sharp melting point is characteristic of a pure sample.',
    'Pure sample A melts sharply at 82 °C. A second sample B of the same substance melts from 74 °C to 79 °C under the same conditions.'),
  fixed('Structure and properties', 'Which structure best explains all three observations?', 'A giant ionic lattice',
    ['A metallic lattice', 'Small non-polar molecules', 'A giant covalent diamond structure'],
    'Think about which charged particles can move after melting.',
    'Strong electrostatic attractions give a high melting point. The ions become mobile upon melting, so charge can flow.',
    'A pure compound has a high melting point. It conducts electricity when molten but is an insulator as a solid.'),
  fixed('Carbon structures', 'Why can graphite conduct electricity along its layers?', 'Each carbon contributes a delocalised electron.',
    ['The layers contain mobile carbon ions.', 'Each carbon forms four single bonds.', 'The layers slide over one another.'],
    'Each carbon in graphite forms three covalent bonds.',
    'One outer electron per carbon is delocalised and can carry charge along a layer. Sliding layers account for graphite’s softness.'),
  fixed('Electrolysis', 'Which equation describes the change at the cathode?', 'Cu²⁺ + 2e⁻ → Cu',
    ['Cu → Cu²⁺ + 2e⁻', 'Cu²⁺ → Cu + 2e⁻', 'Cu²⁺ + e⁻ → Cu'],
    'A copper(II) ion needs two negative charges to become a neutral atom.',
    'Reduction occurs at the cathode. Each Cu²⁺ ion gains two electrons and joins the copper coating.',
    'A metal object gains a coating of copper from a solution containing copper(II) ions.'),
  fixed('Electrolysis', 'Why does the blue colour stay nearly constant?', 'Copper dissolves at the anode as copper deposits at the cathode.',
    ['All ions move to the cathode.', 'Sulfate ions become copper atoms.', 'Copper ions gain electrons at both electrodes.'],
    'The colour comes from dissolved copper(II) ions.',
    'Each Cu²⁺ ion reduced at the cathode is replaced by one formed when a copper atom loses two electrons at the anode.',
    'A copper(II) sulfate solution is electrolysed with pure copper electrodes. Both electrodes change mass by equal amounts in opposite directions.'),
  fixed('Acids and bases', 'Why does solution X conduct electricity better than Y?', 'X has more mobile ions per unit volume.',
    ['Y contains no ions at all.', 'X has a higher pH than Y.', 'X is more concentrated than Y.'],
    'Strong and weak acids differ in the extent of ionisation.',
    'Hydrochloric acid ionises completely in water. Ethanoic acid ionises only partially, so the same formal concentration gives fewer ions.',
    'X is 0.10 mol/dm³ hydrochloric acid. Y is 0.10 mol/dm³ ethanoic acid. Both are at 25 °C.'),
  fixed('Qualitative analysis', 'Which cation best fits both observations?', 'Zn²⁺',
    ['Al³⁺', 'Ca²⁺', 'Cu²⁺'],
    'Compare the solubility of the white precipitate in each excess reagent.',
    'Zinc ions give a white precipitate soluble in excess of either reagent. Aluminium hydroxide remains insoluble in excess aqueous ammonia.',
    'In separate portions, an unknown ion gives a white precipitate with both aqueous sodium hydroxide and aqueous ammonia. Each precipitate dissolves in excess reagent.'),
  fixed('Rates and catalysts', 'Which pair of changes is expected when a catalyst is added?', 'Lower activation energy, unchanged enthalpy change',
    ['Higher activation energy, unchanged enthalpy change', 'Lower activation energy, more negative enthalpy change', 'Unchanged activation energy, more positive enthalpy change'],
    'The initial reactants and final products are identical in both pathways.',
    'The catalyst offers an alternative pathway with a lower activation energy. The energy difference between products and reactants stays the same.'),
  fixed('Collision theory', 'Which description matches the graph for the powdered sample?', 'A steeper initial slope with the same final volume',
    ['A shallower initial slope with the same final volume', 'A steeper initial slope and twice the final volume', 'The same initial slope and half the final volume'],
    'Particle size affects exposed surface area. The mass controls the total amount available.',
    'Powder has a larger exposed area, giving more frequent effective collisions. Both samples contain the same moles of carbonate, so their final gas volumes match.',
    'A graph shows CO₂ volume against time. Equal masses of pure calcium carbonate powder and chips react separately to completion with identical excess acid at the same temperature and pressure.'),
  fixed('Redox reactions', 'Which substance is the reducing agent?', 'CO',
    ['Fe₂O₃', 'CO₂', 'Fe'],
    'The reducing agent is itself oxidised.',
    'Carbon monoxide removes oxygen from iron(III) oxide. CO gains oxygen to become CO₂ and therefore acts as the reducing agent.',
    'Fe₂O₃ + 3CO → 2Fe + 3CO₂'),
  fixed('Corrosion', 'Why is the steel still protected at the scratch?', 'The zinc oxidises more readily than iron.',
    ['The exposed steel contains no iron.', 'Zinc removes all moisture from the air.', 'The iron is more reactive than zinc.'],
    'Compare the positions of zinc and iron in the reactivity series.',
    'The more reactive zinc loses electrons preferentially. This sacrificial protection continues while enough zinc remains in electrical contact with the steel.',
    'A zinc-coated steel railing has a scratch that exposes steel to moist air. The surrounding zinc is intact.'),
  fixed('Group VII', 'Which change occurs?', 'Iodide ions lose electrons to form iodine.',
    ['Bromide ions gain electrons to form bromine.', 'Iodide ions gain electrons to form iodine.', 'No displacement occurs.'],
    'Reactivity decreases down Group VII. Bromine lies above iodine.',
    'Bromine is the stronger oxidising agent. It accepts electrons from iodide ions, producing bromide ions and iodine.',
    'A reaction diagram shows Br₂ and aqueous iodide ions as the starting substances.'),
  fixed('Bond energy', 'What is the enthalpy change for the reaction as written?', '−92 kJ',
    ['+92 kJ', '−872 kJ', '+780 kJ'],
    'Breaking bonds requires energy. Forming bonds releases energy.',
    'Energy change = energy absorbed − energy released = 780 − 872 = −92 kJ. The reaction is exothermic.',
    'In a model reaction, breaking all reactant bonds requires 780 kJ. Forming all product bonds releases 872 kJ.'),
  fixed('Earth’s atmosphere', 'Which gas is mainly responsible for the increase in acidity?', 'Sulfur dioxide',
    ['Nitrogen', 'Oxygen', 'Argon'],
    'Look for an acidic oxide produced when sulfur burns.',
    'Sulfur dioxide dissolves in cloud water and can undergo further oxidation. The resulting acids lower the pH of rainwater.',
    'After combustion of a sulfur-containing fuel, rain downwind is more acidic. Assume all other emission sources are unchanged.'),
  fixed('Alloys', 'Why is brass harder than pure copper?', 'Different-sized atoms disrupt the regular layers.',
    ['Brass contains only identical atoms.', 'Brass contains no delocalised electrons.', 'Copper ions can slide more easily in brass.'],
    'Hardness depends on how easily layers of particles move past each other.',
    'Zinc atoms differ in size from copper atoms. They distort the regular lattice and make it harder for layers to slide.',
    'A brass fitting is made from copper and zinc.'),
  fixed('Fuel cells', 'Which statement best accounts for both observations?', 'The cell converts chemical energy into electricity and produces water.',
    ['The cell stores electricity as carbon dioxide.', 'Oxygen is the only fuel consumed.', 'The cell splits water into hydrogen and oxygen.'],
    'Read the reaction from left to right. Identify the transfer of energy.',
    'Hydrogen reacts with oxygen to form water. Electrons flowing through the external circuit supply electrical energy to the lamp.',
    'A hydrogen–oxygen fuel cell lights a lamp. Water appears at its outlet.'),
  fixed('Organic compounds', 'Which pair belongs to the same homologous series?', 'CH₃OH and CH₃CH₂OH',
    ['CH₃OH and CH₃COOH', 'C₂H₄ and C₂H₆', 'CH₃COOH and CH₃COOCH₃'],
    'Members share a functional group and general formula.',
    'Methanol and ethanol both have the alcohol functional group. Their formulae differ by one CH₂ unit.'),
  fixed('Polymer structure', 'Which bond links neighbouring monomer residues in this polymer?', 'An ester linkage, –COO–',
    ['An amide linkage, –CONH–', 'A carbon–carbon double bond, –C=C–', 'An ionic bond between metal ions'],
    'Think about the product of a carboxylic acid reacting with an alcohol.',
    'The acid groups react with the alcohol groups to form ester linkages. Two functional groups on each monomer allow the chain to grow.',
    'A condensation polymer forms from a dicarboxylic acid and a diol. Water is released as the monomers join.'),
];
