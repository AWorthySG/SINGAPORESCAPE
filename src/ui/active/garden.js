// Everything here advances on a choice. Planting and crossing are practice
// rounds, so neither an inventory operation nor a timer is needed.
const ink = '#22304a', jade = '#1b5e5d', cream = '#fff2da', gold = '#ffd979';
const svg = body => `<svg viewBox="0 0 320 148" aria-hidden="true" stroke="${ink}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
const line = (d, fill = 'none', stroke = ink, width = 2) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const oval = (x, y, rx, ry, c, edge = ink) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${edge}"/>`;
const panel = (x,y,w,h,c,r=8) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`;
const words = (x,y,s,c=ink,size=13) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="800" text-anchor="middle" fill="${c}" stroke="none">${s}</text>`;
const at = (x,y,s,body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
const count = (v, max = 9999) => Number.isInteger(v) && v >= 0 && v <= max ? v : 0;
const clamp = (v,max) => Math.min(max, Math.max(0, v));
const backdrop = panel(2,2,316,144,'#b5e9e7',15) + oval(267,30,19,19,gold,'#ffe6a1') +
  line('M4 83 Q32 38 55 72 Q77 32 118 82 Q143 44 191 75 Q216 36 242 77 Q284 33 316 72 V130 Q316 144 303 144 H17 Q4 144 4 130Z','#8dc575','none') +
  line('M4 106 Q72 84 162 102 T316 95 V130 Q316 144 303 144 H17 Q4 144 4 130Z','#cade8b','none');
const foliage = line('M0 0Q-5 -20 -24 -18Q-21 -2 0 0Z','#87ca6a') + line('M0 0Q6 -22 27 -18Q20 0 0 0Z','#4faf69') +
  line('M-15 -12L0 0L17 -11','none','#277848',1.5);

// A rain shower and a sunny afternoon have different costs. Apply each
// treatment before the day's forecast, including any pests in the bed.
function grow(ctx) {
  const crops = [
    { name:'Chilli', partner:'Basil', bonus:'Basil deters pests', colour:'#ff6958', water:2 },
    { name:'Long bean', partner:'Cucumber', bonus:'Leaves slow drying', colour:'#70cd67', water:3 },
    { name:'Brinjal', partner:'Bush bean', bonus:'Beans enrich soil', colour:'#a88ee1', water:3 },
  ];
  const forecast = ctx.shuffle(['Sun', 'Rain', 'Aphids', 'Breeze', ctx.pick(['Sun','Rain','Aphids'])]);
  const days = ctx.mode === 'assisted' ? 3 : 5;
  let water = 3, soil = 3, ripe = 0, day = 0, crop, note = '';
  function garden(weather) {
    let sprouts = '';
    for (let i = 0; i < 3; i++) {
      const fruit = crop ? line('M1 -44 Q-15 -36 -7 -20 Q4 -11 6 -30 L5 -43Z',crop.colour) +
        line('M0 -44L-5 -39L2 -40L8 -38L5 -44Z','#6aba62') : '';
      const plant = line('M0 0Q9 -16 0 -49','none',jade,4) + foliage + at(2,-21,.8,foliage) +
        (ripe > i ? fruit : oval(1,-48,6,6,'#fff6ec'));
      sprouts += at(50+i*57,108,.76 + day*.064,plant);
    }
    const sky = weather === 'Rain' ? line('M18 31C9 19 26 14 33 19C35 3 64 5 63 20C83 16 87 35 68 35H23Z','#f6ffff') +
      line('M26 39l-5 7M42 39l-5 7M58 39l-5 7','none','#347cac',3) : '';
    const meter = (cy,val,want,name,col) => words(254,cy,name) + Array.from({length:5},(_,i) =>
      panel(205+i*20,cy+7,16,21,i<val ? col : '#e8dfcb',3) +
      (i>=want-1 && i<want+1 ? line(`M${207+i*20} ${cy+33}h12`,'none',jade,3) : '')).join('');
    return svg(backdrop + sky + panel(16,104,172,30,'#c88954') + panel(15,99,174,17,'#704936') + sprouts +
      (weather === 'Aphids' ? at(148,42,1,oval(-5,-4,5,7,'#dae8fa') + oval(5,-4,5,7,'#dae8fa') + oval(0,1,6,9,'#715145')) : '') +
      (crop ? panel(194,13,121,117,cream) + meter(32,water,crop.water,'Water '+water,'#75cbed') + meter(89,soil,2,'Soil '+soil,'#e6aa63') : ''));
  }
  function turn() {
    const weather = forecast[day];
    const dry = weather === 'Sun' ? (crop === crops[1] ? 0 : -1) : weather === 'Rain' ? 1 : 0;
    const hungry = day % 2 === 1 && crop !== crops[2];
    const pests = weather === 'Aphids' && crop !== crops[0];
    const actions = [
      ['Water','+1 water',1,0], ['Drain','−1 water',-1,0],
      ['Compost','+1 soil',0,1], ['Ladybirds','Clear aphids',0,0],
    ];
    const goal = (w,s) => w >= crop.water && w <= crop.water + 1 && s >= 2 && s <= 3;
    const effect = [dry > 0 ? '+1 water' : dry < 0 ? '−1 water' : '', hungry ? '−1 soil' : '', pests ? 'clear aphids' : ''].filter(Boolean);
    ctx.show({
      title: crop.name + ' & ' + crop.partner.toLowerCase(),
      prompt: `${weather} · ${effect.join(', ') || 'no change'}. Finish with water ${crop.water}–${crop.water+1} and soil 2–3.`,
      scene: garden(weather),
      status: `Day ${day+1}/${days} · ${note || crop.bonus}`, progress: day/days,
      options: actions.map(([label,detail],i) => ({label, detail, tone: pests && i === 3 ? 'gold' : undefined})),
    }, i => {
      water = clamp(water + actions[i][2] + dry,5);
      soil = clamp(soil + actions[i][3] - Number(hungry),5);
      const ok = goal(water,soil) && (!pests || i === 3);
      if (ok) ripe++;
      note = ok ? 'A new pod! ' + ripe + ' so far.' : pests && i !== 3 ? 'Aphids ate a bud.' : 'The bed needs rebalancing.';
      if (++day < days) return turn();
      ctx.finish(ripe/days, `${crop.name} and ${crop.partner.toLowerCase()} thrived on ${ripe} of ${days} days. ${crop.bonus}.`, crop.name + ' garden');
    });
  }
  ctx.show({title:'The Kranji allotment', prompt:'Pick a pair of crops, then keep your bed in balance for '+days+' days.', scene:garden(),
    status:'Forecast · '+forecast.slice(0,days).join(' · '), columns:1,
    options:crops.map(c=>({label:c.name+' + '+c.partner.toLowerCase(),detail:c.bonus}))}, i=>{crop=crops[i];turn();});
}

const feather = ['#fff1cd','#e79f68','#c6bfed','#95d8cd'];
const treat = ['Kangkong','Corn','Rice'];
const manner = ['Quiet','Playful','Curious'];
const names = ['Kaya','Milo','Yuzu','Gula','Pandan','Sago'];
function bird(col, happy) {
  return line('M-23 1 Q-52 -15 -43 10 L-39 20 Q-20 42 8 30 L24 15Z',col) +
    line('M-13 25v12m-7 0h12m15-12v12m-5 0h13','none','#b66a2e',4) +
    line('M-6 -28Q-15 -46 0 -42 Q6 -57 13 -40 Q28 -43 19 -25Z','#ff7c65') +
    line('M-7 -25C2 -41 29 -30 24 -6C41 35 3 36 -13 31C-40 19 -30 -3 -7 -9Z',col) +
    line('M-10 4Q-28 -2 -30 13Q-21 27 -6 18Q4 12 -10 4Z','#fff2df') +
    line('M20 -12l13 6l-13 5Z',gold) + oval(7,-3,5,3,'#ffada2','none') +
    (happy ? line('M3 -13q5 -8 11 0') : oval(9,-15,2,3,ink));
}

function keep(ctx) {
  const generation = count(ctx.data.generation), coat = count(ctx.data.coat,3), nature = count(ctx.data.nature,2);
  const food = generation ? count(ctx.data.food,2) : 0;
  const name = names[generation%names.length];
  const mood = ctx.shuffle([0,1,2,3]), total = ctx.mode === 'assisted' ? 3 : 4;
  let pos = 0, hearts = 0, note = '';
  const scene = (action, other = '') => svg(backdrop + panel(12,13,296,26,cream) +
    words(160,31,`${name} · ${manner[nature]} · Generation ${generation+1}`) +
    oval(98,124,42,7,'#99b064','none') + at(99,94,.89,bird(feather[coat],!!hearts)) +
    (other || panel(152,59,150,56,cream) + words(227,81,action) + words(227,102,'♥ '.repeat(hearts) || '♡','#c4435a',16)));
  function pair() {
    const next = (coat + 1 + Math.floor(ctx.rand()*3)) % 4;
    const mates = [
      {label:'Daybreak', detail:'New plumage · same nature', coat:next, nature, food},
      {label:'Cloud', detail:'Same plumage · new nature', coat, nature:(nature+1)%3, food:(food+1)%3},
    ];
    ctx.show({title:'Choose the next generation',prompt:'Which traits should the next chick inherit? The flock stays together.',
      scene:scene('',mates.map((m,i)=>at(184+84*i,91,.7,bird(feather[m.coat],true))+words(184+84*i,134,m.label)).join('')),
      options:mates.map(m=>({label:m.label, detail:manner[m.nature]+' · '+treat[m.food]})),
      status:hearts+' of '+total+' hearts · '+mates[0].detail+' or a new nature', progress:1},i=>{
      const chick = mates[i];
      const nextGeneration = Math.min(9999,generation+1);
      ctx.remember({generation: nextGeneration, coat:chick.coat, nature:chick.nature, food:chick.food});
      const nextName = names[nextGeneration%names.length];
      ctx.finish(hearts/total,`${name} earned ${hearts} hearts. Meet ${nextName}, your ${manner[chick.nature].toLowerCase()} chick who loves ${treat[chick.food].toLowerCase()}.`,nextName+' the chick');
    });
  }
  function tend() {
    const category = mood[pos];
    const cues = [
      ['Tummy rumbling',treat,food],
      ['Muddy feathers',['Brush','Play ball','Scatter feed'],0],
      ['Wants to play',['Nest puzzle','Chase a ball','Explore a box'],nature],
      ['Yawning',['Shade & quiet','Sing loudly','Play ball'],0],
    ];
    const [clue,list,right] = cues[category];
    const order = ctx.shuffle([0,1,2]);
    ctx.show({title:'Kampong hen run', prompt:note || 'Look after '+name+' before the next chick joins your flock.',
      scene:scene(clue), progress:pos/total,
      status:clue+' · '+(category === 2 ? ['Prefers quiet games','Loves to run','Loves to explore'][nature] : 'Favourite food · '+treat[food]),
      columns:3, options:order.map(i=>list[i])},i=>{
      const ok = order[i] === right;
      if (ok) hearts++;
      note = ok ? name+' chirps happily!' : name+' would prefer '+list[right].toLowerCase()+'.';
      if (++pos < total) return tend();
      pair();
    });
  }
  tend();
}

// Side-sharing cells in three staggered rows. Hide a complete nectar trail
// among the blossoms. Choosing a tempting dead end costs a step, never a bee.
const neighbours = [
  [1,3], [0,2,3,4], [1,4,5],
  [0,1,4,6,7], [1,2,3,5,7,8], [2,4,8],
  [3,7], [3,4,6,8], [4,5,7],
];
const honey = ['Coconut', 'Orchid', 'Wildflower'];
const blossom = ['#fcf5dd','#ffb9dd','#ffd656'];
const star = (i,colour) => `<g transform="rotate(${i*72})">${oval(0,-7,4,6,colour)}</g>`;
const petals = colour => Array.from({length:5},(_,i)=>star(i,colour)).join('') + oval(0,0,4,4,'#ffa047');
const queen = line('M-13 -12L-9 -23L-3 -16L4 -23L10 -16L15 -21L11 -9Z',gold) +
  oval(-11,-4,8,6,'#d2f2fa') + oval(11,-4,8,6,'#d2f2fa') + oval(0,1,10,13,gold) +
  line('M-8 2h16M-6 8h12','none',ink,3) + oval(-3,-4,1,1,ink) + oval(3,-4,1,1,ink);
function hive(ctx) {
  const queenAt = ctx.pick([1,3,4,5,7]);
  const stops = ctx.mode === 'assisted' ? 3 : 5;
  function trail(path) {
    if (path.length > stops) return path;
    for (const cell of ctx.shuffle(neighbours[path.at(-1)])) {
      if (path.includes(cell)) continue;
      const answer = trail([...path, cell]);
      if (answer) return answer;
    }
    return null;
  }
  const flowers = Array.from({length:9},()=>Math.floor(ctx.rand()*3));
  const path = trail([queenAt]);
  const aim = ctx.pick([0,1,2]);
  for (const cell of path.slice(1)) flowers[cell] = aim;
  const used = [queenAt];
  let filled = 0, note = '';
  function cellArt(flower,i) {
    const row = Math.floor(i/3), here = i === used.at(-1), start = i === queenAt;
    return at(56+i%3*46+23*(row%2),32+42*row,1,
      line('M0 -25L22 -12V12L0 25L-22 12V-12Z',here ? '#91f4c3' : used.includes(i) ? '#efb24b' : '#ffea9a',here?jade:'#b87232',here?3:2) +
      (start ? queen : at(0,-3,.87,used.includes(i) ? line('M-9 0L-2 7L10 -6','none',ink,4) : petals(blossom[flower]))) +
      words(0,17,i+1,ink,11));
  }
  function turn() {
    const last = used.at(-1);
    const legal = neighbours[last].filter(i=>!used.includes(i));
    if (used.length > stops || !legal.length) {
      const result = honey[aim]+' honey';
      ctx.finish(filled/stops, `${filled}/${stops} matching cells. ${!legal.length && used.length<=stops ? 'The trail ended early. Leave yourself a way out.' : 'The queen has room to raise her brood.'}`, result);
      return;
    }
    const scene = svg(panel(2,2,316,144,'#ffe7af',16) + flowers.map(cellArt).join('') +
      panel(203,15,105,118,cream) + at(255,42,1.4,petals(blossom[aim])) + words(255,78,honey[aim]) +
      words(255,99,filled+' / '+stops,jade,17) + words(255,119,'matched',jade,12));
    ctx.show({title:'The queen’s trail', prompt:'From cell '+(last+1)+', move to a neighbour. Follow '+honey[aim].toLowerCase()+' blossoms without revisiting a cell.',
      scene, status: (stops+1-used.length)+' moves left · '+(note || 'Start at the crown'), progress:(used.length-1)/stops,
      columns:3, options:flowers.map((f,i)=>({label:(i+1)+' · '+(i===queenAt ? 'Queen' : used.includes(i) ? 'Done' : honey[f]),
        disabled:!legal.includes(i), tone:last===i ? 'selected' : undefined}))},i=>{
      if (!legal.includes(i)) return;
      used.push(i);
      const match = flowers[i] === aim;
      if (match) filled++;
      note = match ? 'Nectar collected' : 'Different bloom';
      turn();
    });
  }
  turn();
}

// The practice nursery keeps a small album of named cultivars, separate
// from the world registry of actual seedling unlocks. A cultivar's three
// traits use a single integer, so old saves never store generated SVG.
const colours = ['#fbe8f2','#f2d06a','#e8a8d8','#87dac3'];
const hues = ['Pearl','Gold','Lilac','Jade'], shapes = ['Round','Star','Slipper'], marks = ['Plain','Freckled','Striped'];
const genes = n => [n%4,Math.floor(n/4)%3,Math.floor(n/12)%3];
const flowerId = ([c,s,m]) => c+4*s+12*m;
const describe = n => {
  const [c,s,m] = genes(n);
  return [hues[c],shapes[s],marks[m]].join(' · ');
};
const blossomName = (v,fallback) => (typeof v === 'string' && v.replace(/[^\p{L}\p{N}\p{M} ’'-]/gu,'').trim().slice(0,22)) || fallback;
function bloom(dna) {
  const [c,s,m] = genes(dna);
  const petal = [
    'M0 2C-24 -9 -22 -36 -5 -37Q0 -39 5 -37C22 -36 24 -9 0 2Z',
    'M0 4Q-17 -9 0 -43Q17 -9 0 4Z',
    'M0 5C-3 -9 -24 -27 -11 -34Q0 -29 11 -34C24 -27 3 -9 0 5Z',
  ][s];
  const texture = m === 1 ? oval(2,-21,2,2,'#b3466a','none') + oval(-3,-15,2,2,'#b3466a','none') + oval(0,-29,1,1,'#b3466a','none')
    : m === 2 ? line('M-1 -5Q-5 -15 0 -30M2 -6L4 -20','none','#ce6b74',2) : '';
  return Array.from({length:5},(_,i)=>`<g transform="rotate(${i*72})">${line(petal,colours[c])}${texture}</g>`).join('') +
    line('M0 -6Q-18 -4 -12 10L-6 22Q0 27 6 22L12 10Q18 -4 0 -6Z','#ea6d92') +
    oval(0,2,6,7,'#ffcf59') + line('M-3 14L0 17L3 14','none',cream);
}

function orchids(ctx) {
  const past = [];
  for (let i=0; i<4; i++) {
    const saved = blossomName(ctx.data['name'+i], '');
    if (saved) past.push({name:saved, dna:count(ctx.data['dna'+i],35)});
  }
  const stock = ctx.shuffle([
    {name:'Pigeon',dna:0},{name:'Bamboo',dna:6},{name:'Tiger',dna:17},{name:'Moth',dna:24},
    {name:'Jade',dna:11},{name:'Harbour',dna:31},{name:'Dawn',dna:34},{name:'Pearl',dna:20},
  ]).slice(0,4);
  const nursery = [...stock,...past];
  const pair = [];
  // The judging brief is always achievable with the offered specimens.
  const target = genes(stock[0].dna);
  target[1] = genes(stock[1].dna)[1];
  const goal = flowerId(target);
  const options = ctx.shuffle(nursery);
  const level = ctx.mode === 'assisted' ? 2 : 3;
  function bench() {
    const icons = options.map((plant,i)=>{
      const chosen = pair.includes(plant);
      const x = 39+(i%4)*79, y = 36+Math.floor(i/4)*72;
      return panel(x-34,y-30,68,64,chosen?'#baf3cc':cream) + at(x,y-4,.57,bloom(plant.dna)) + words(x,y+29,i+1);
    }).join('');
    ctx.show({title:'Bukit Timah flower show', prompt:'Choose '+(pair.length ? 'a second parent' : 'two parents')+' to pass on these traits.',
      status:'Judges want '+describe(goal).split(' · ').slice(0,level).join(' · '), scene:svg(icons), columns:2,
      progress:pair.length/5, options:options.map((plant,i)=>({label:(i+1)+' · '+plant.name, detail:describe(plant.dna),
        disabled:pair.includes(plant),tone:pair.includes(plant) ? 'selected' : undefined}))},i=>{
      if (pair.includes(options[i])) return;
      pair.push(options[i]);
      if (pair.length<2) return bench();
      inherit(0,[]);
    });
  }
  function inherit(index, traits) {
    const trait = [hues,shapes,marks][index];
    const variants = pair.map(plant=>genes(plant.dna)[index]);
    const preview = genes(pair[0].dna);
    traits.forEach((v,i)=>{preview[i]=v;});
    ctx.show({title:['Petal colour','Petal shape','Petal markings'][index],
      prompt:'Which parent passes this trait on?', progress:(index+2)/6,
      scene:svg(panel(1,2,318,144,'#b4e6c7') + [0,1].map(i=>{
        const sample = [...preview];
        sample[index] = variants[i];
        return at(81+158*i,62,1.19,bloom(flowerId(sample))) + words(81+158*i,131,trait[variants[i]]);
      }).join('')), status:index < level ? 'Target · '+trait[target[index]] : 'Your choice · any pattern',
      options:pair.map((p,i)=>({label:p.name,detail:trait[variants[i]]}))},i=>{
      traits.push(variants[i]);
      if (traits.length < 3) return inherit(index+1,traits);
      register(traits);
    });
  }
  function register(traits) {
    const dna = flowerId(traits);
    const matched = traits.slice(0,level).filter((v,i)=>v===target[i]).length;
    const suggested = ctx.pick(['Katong','Ubin','Tampines','Changi','Kallang'])+' '+ctx.pick(['Star','Pearl','Wish','Dream','Light']);
    ctx.show({title:'Name your orchid', prompt:describe(dna)+'. Keep up to four varieties to breed again.' +
      (past.length===4?' Saving replaces '+past.at(-1).name+'.':''),
      scene:svg(backdrop + line('M158 140q22 -41 2 -86','none',jade,6) + at(160,126,1.7,foliage) + at(160,62,1.34,bloom(dna))) +
        `<input aria-label="Orchid name" data-orchid-name maxlength="22" style="box-sizing:border-box;width:100%;font:inherit;padding:8px;border:2px solid #22304a;border-radius:10px;background:#fffaf0;color:#22304a" value="${suggested}">`,
      status:matched+' of '+level+' show traits', progress:1,options:['Save variety','Exhibit only']},i=>{
      const name = blossomName(ctx.root?.querySelector?.('[data-orchid-name]')?.value,suggested);
      if (i===0) {
        const album = {};
        [{name,dna},...past].slice(0,4).forEach((v,k)=>{album['name'+k]=v.name;album['dna'+k]=v.dna;});
        ctx.remember(album);
      }
      ctx.finish(matched/level, name+' matched '+matched+' of '+level+' traits.'+(i===0?' You can use it as a parent next time.':''), name);
    });
  }
  bench();
}

export function start(ctx) {
  const play = { farming:grow, kampong_keeping:keep, beekeeping:hive, orchids };
  play[ctx.skill](ctx);
}
