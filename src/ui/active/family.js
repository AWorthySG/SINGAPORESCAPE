import { babyArt } from '../../render/babyArt.js';

// A short play session can be started at any time. No elapsed-time checks,
// hunger drain or automatic spending. Ordinary nursery routines, the price
// of a family plan and its permanent reward still belong to Parenting.
const ink = '#22304a', cream = '#fff3d9', teal = '#1b5e5d', gold = '#ffdb77';
const colour = ['#fe9993','#7fcdf4','#ffd76e','#9de1aa'];
const hues = ['Coral','Blue','Gold','Green'];
const names = ['Curious','Creative','Adventurous','Caring','Independent','Sociable'];
const activities = [
  ['Shape school','Find colours & shapes','🧩','play'],
  ['Bedtime story','Tell a tale & sing','📖','story'],
  ['Family outing','Plan a day together','📷','cuddle'],
  ['Breakfast','Follow Baby’s cues','🥄','bottle'],
  ['Building blocks','Balance a tower','🧸','play'],
  ['Peekaboo','Remember who hid','🙈','play'],
];
const line = (d,c='none',edge=ink,w=2)=>`<path d="${d}" fill="${c}" stroke="${edge}" stroke-width="${w}"/>`;
const box = (x,y,w,h,c,r=10)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const oval = (x,y,rx,ry,c,s=ink)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${s}"/>`;
const text = (x,y,s,c=ink,size=14)=>`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" font-weight="800" stroke="none" text-anchor="middle">${s}</text>`;
const at = (x,y,scale,art)=>`<g transform="translate(${x} ${y}) scale(${scale})">${art}</g>`;
const scene = body=>`<svg viewBox="0 0 320 148" aria-hidden="true" stroke="${ink}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
const count = n => Number.isInteger(n) && n >= 0 && n < 10000 ? n : 0;
const floor = line('M3 113Q108 91 316 105V131Q316 144 304 144H16Q3 144 3 131Z','#f6c090','none');
const room = box(2,2,316,144,'#fde1c4',14) + floor + line('M10 14Q120 39 310 14','none','#aa7556') +
  [28,68,108,148,188,228,268].map((x,i)=>at(x,18+8*Math.sin(i*.5),1,line('M0 0h19L9 16Z',colour[i%4]))).join('');
const night = box(2,2,316,144,'#303b65',14) +
  line('M17 12Q6 54 49 44Q14 81 17 12Z',gold) +
  [85,134,197,254,283].map((x,i)=>at(x,13+i%2*12,1,line('M-4 0H4M0 -4V4','none',gold,2))).join('') + floor;
const outside = box(2,2,316,144,'#b2e4fd',14) + oval(46,33,15,15,gold,'#ffe29e') +
  [14,65,120,209,261].map((x,i)=>at(x,45+(i%3)*10,1,box(0,0,41,72,['#e8a476','#f5d8ac','#ebaaac'][i%3],5)+
    [0,1,2].map(j=>box(6,8+j*14,29,7,'#486582',2)).join(''))).join('') +
  line('M3 104Q96 63 170 104Q231 80 316 91V130Q316 144 302 144H17Q3 144 3 129Z','#a1d67a','none');
const family = {};
function baby(face='smile',x=28,y=31,s=.63) {
  if (!family[face]) {
    let body = '';
    babyArt((d,fill,edge,width)=>{body+=line(d,fill||'none',edge||'none',width||0);},face);
    family[face]=body;
  }
  return at(x,y,s,family[face]);
}
const shape = (kind,c) => [
  oval(0,0,15,15,c), box(-14,-14,28,28,c,4), line('M0 -17L17 12H-17Z',c),
][kind];
const forms = ['circle','square','triangle'];
const favPlaces = ['Science Centre','National Gallery','East Coast Park','Botanic Gardens','Tampines Library','Kampong Glam'];
const experiences = ['Explorer','Illustrator','Trail scout','Little helper','Builder','Friend maker'];

// A child's top interest influences later outings. Recent play breaks ties.
// New activities can always catch up, and established badges never expire.
export function start(ctx) {
  const data = ctx.data || {};
  const interests = names.map((_,i)=>count(data['interest'+i]));
  const last = count(data.latest) % names.length;
  const bond = interests.reduce((s,n)=>s+n,0);
  const favourite = interests.reduce((best,n,i)=>n>interests[best]?i:best,last);
  const care = ctx.game.parenting;
  const current = care?.choice || care?.journal?.at(-1)?.option;
  const need = care?.need;
  const request = need === 'nap' ? 1 : activities.findIndex(a=>a[3]===need);
  const featured = bond ? favourite : Math.max(0,request);
  const short = ctx.mode === 'assisted';
  const play = [school, story, outing, meal, blocks, peek];
  const stage = bond >= 20 ? 'Little teacher' : bond >= 10 ? 'Confident helper' : bond >= 4 ? 'Playmate' : 'Getting to know you';
  const stars = interests.map((v,i)=>box(136,29+17*i,164,15,'#fffaeb',6) +
    box(137,30+17*i,Math.round(162*Math.min(1,v/5)),13,colour[i%4],5) + text(216,41+17*i,names[i]+'  '+v,ink,11)).join('');
  ctx.show({title:'Time with Baby', prompt:bond ? `${stage} · Baby loves ${activities[favourite][0].toLowerCase()}. Five sessions in one interest earn a badge.`
    : 'Play together to discover Baby’s interests. Try the favourite or introduce something new.',
    scene:scene(room + baby('joy',7,22,.7) + stars),
    status:current ? 'Family memory · '+current.name : 'Practice is free · Paid plans stay in the nursery',
    columns:2, options:activities.map(([label,,icon],i)=>({label, icon, detail:interests[i]>=5?'★ '+experiences[i]:names[i],
      tone:i===featured?'gold':undefined}))},i=>{
    const finish = (score,message,record,extra={})=>{
      const value = Math.min(9999,interests[i]+1);
      ctx.remember({...extra,['interest'+i]:value,latest:i});
      const newBadge = interests[i]===4;
      const response = newBadge ? ' Badge earned · '+experiences[i] : ` ${names[i]} +1 · ${value} play sessions`;
      ctx.finish(score,message+response,newBadge ? experiences[i] : record);
    };
    play[i](ctx,short,finish,featured);
  });
}

// Each lesson uses a different pattern. The voice prompt and named options
// let a player teach Baby without relying on hue recognition alone.
function school(ctx,short,finish) {
  const rounds = short?2:4;
  let done = 0, right = 0, note = '';
  function ask() {
    const i = Math.floor(ctx.rand()*3), j = Math.floor(ctx.rand()*4);
    const a = [i,j], b = [(i+1)%3,(j+1)%4], c = [(i+2)%3,(j+2)%4];
    const examples = done%2 ? [a,b,c,a,b] : [a,b,a,b,a];
    const answer = done%2 ? c : b;
    const options = ctx.shuffle([a,b,c]);
    ctx.show({title:'Shape school',prompt:'Show Baby which block comes next.',
      scene:scene(room+baby(right?'joy':'smile',-2,27,.6)+box(92,44,213,61,cream)+
        examples.map(([f,k],n)=>at(111+n*35,75,.86,shape(f,colour[k]))).join('')+text(287,81,'?',teal,23)),
      status: (note || 'Pattern '+(done+1)+' of '+rounds)+' · '+examples.map(([f])=>forms[f]).join(' '),
      progress:done/rounds,columns:3,options:options.map(([f,k])=>({label:hues[k],detail:forms[f]}))},index=>{
      const ok = options[index]===answer;
      if(ok)right++;
      note= ok?'A match!':'It was a '+forms[answer[0]]+'.';
      if (++done<rounds) return ask();
      finish(right/rounds,`Baby copied ${right} of ${rounds} patterns.`,'Shape school');
    });
  }
  ask();
}

function story(ctx,short,finish) {
  const tales = [
    ['Otter','🦦','a floating coconut','follows it home to the river'],
    ['Hornbill','🪶','a red fig','shares it with a friend'],
    ['Turtle','🐢','a tiny shell','returns it to the beach'],
  ];
  const pitch = ['Low','Middle','High'];
  ctx.show({title:'The moonlit library', prompt:'Pick tonight’s hero. After the last page, repeat the tune that settles Baby.',
    scene:scene(night+baby('smile')+line('M136 56Q174 45 211 63Q253 42 291 56V119Q260 109 211 129Q164 109 136 119Z',cream)+
      line('M211 64V128') + text(171,89,'Once…')+text(252,89,'🌙',ink,24)),columns:3,options:tales.map(([label,icon])=>({label,icon}))},i=>{
    const [hero,icon,item,outcome] = tales[i];
    const tune = ctx.shuffle([0,1,2]);
    if (!short) tune.push(i,ctx.pick([0,1,2]));
    let step=0, hits=0, note='';
    const music = visible=>scene(night+baby(step>0?'sleep':'joy')+box(122,37,187,88,cream)+
      [0,1,2].map(n=>line('M133 '+(60+n*21)+'h164','none','#ba9f88',1)).join('')+
      tune.map((n,k)=>at(143+k*34,visible||k<step ? 102-n*21 : 81,1,
        visible||k<step ? oval(0,0,7,5,colour[n])+line('M6 0v-17l7 3') : text(0,4,k===step?'?':'·',teal,20))).join(''));
    const verse = hero+' finds '+item+' and '+outcome+'.';
    function listen() {
      ctx.show({title:'Sing to Baby',prompt:verse,scene:music(true),status:'Remember · '+tune.map(n=>pitch[n]).join(' / '),
        columns:1,options:[{label:'Sing the tune',icon}]},sing);
    }
    function sing() {
      ctx.show({title:'Sing to Baby',prompt:'Repeat the notes in order.',scene:music(short),status:(note||hero+' listens')+' · Note '+(step+1)+' of '+tune.length,
        progress:step/tune.length,columns:3,options:pitch},index=>{
        const ok=index===tune[step];
        note=ok?'Baby hums along':'The note was '+pitch[tune[step]];
        if(ok)hits++;
        if(++step<tune.length)return sing();
        finish(hits/tune.length, `${hero} watches over Baby. ${hits}/${step} notes in tune.`,hero+' lullaby',{storybook:i+1});
      });
    }
    listen();
  });
}

// The allowance is local to the outing. The nursery is the only place that
// can commit real coins. The permanent family choice changes this itinerary.
function outing(ctx,short,finish,favourite) {
  const plan = ctx.game.parenting?.choice || ctx.game.parenting?.journal?.at(-1)?.option;
  const place = favPlaces[favourite];
  const came = plan?.focus;
  const theme = came === 'combat' ? 'playground' : came === 'making' ? 'workshop' : 'nature walk';
  const allowance = short ? 9 : ctx.pick([7,8,9]);
  let left = allowance, joy=0, page=0;
  const stages = [
    ['Choose transport', [['Bus',1,2],['Walk',0,came==='combat'?3:1],['Scenic ride',4,4]]],
    ['Choose a lesson', [['Story corner',0,1],['Nature guide',3,came==='gathering'?5:3],['Craft class',4,came==='making'?6:4]]],
    ['Save a memory', [['Family photo',2,3],['Draw a postcard',0,1],['Photo book',5,5]]],
  ];
  function planDay() {
    const [question,choices] = stages[page];
    const sky = outside+baby('joy',101,35,.63)+panelTag('♥ '+joy,54,120)+panelTag(left+' tokens',260,120);
    ctx.show({title:place,prompt:question+'. Aim for 8 hearts and keep one token for another day.',
      status:(came ? 'Family bonus · '+theme : 'Practice budget')+' · '+left+'/'+allowance+' tokens · No coins spent',
      scene:scene(sky),progress:page/3,columns:3,options:choices.map(([label,cost,value])=>({label,
        detail:cost+' · ♥ '+value,disabled:cost>left}))},i=>{
      const [,cost,value]=choices[i];
      if (cost>left)return;
      left-=cost;joy+=value;
      if (++page < stages.length) return planDay();
      const score=(Math.min(8,joy)+(left>0?1:0))/9;
      const stamp = place+' · '+theme;
      const previous = count(ctx.data?.stamps)&63;
      const stamps = previous | (1<<favourite);
      const visited = favPlaces.filter((_,k)=>stamps&(1<<k)).length;
      ctx.show({title:'Family scrapbook',prompt:stamp+'. '+joy+' hearts and '+left+' tokens left. The practice budget resets next trip.',
        scene:scene(outside+baby('joy',95,25,.71)+panelTag('♥ '+joy,54,120)+panelTag(visited+' / 6',260,120)),
        status:'A different favourite takes Baby to a new destination.',columns:1,options:['Keep the memory']},
        ()=>finish(score,`Visited ${visited} of 6 family destinations.`,stamp,{stamps}));
    });
  }
  planDay();
}
function panelTag(label,x,y) {
  return box(x-42,y-14,84,28,cream)+text(x,y+5,label,teal);
}

// Baby sets the pace. A comfort round replaces breakfast now and then.
function meal(ctx,short,finish) {
  const offDay = ctx.rand()<.25;
  const cards = offDay ? [
    ['Baby seeks a hug','Cuddle','💕'],['A little yawn','Rest','🌙'],['Baby reaches out','Hold hands','🤝'],
  ] : [
    ['Mouth open','Offer spoon','🥄'],['Mouth closed','Pause','✋'],['Points to cup','Offer sip','🥤'],
  ];
  const sequence = ctx.shuffle([0,1,2]);
  if (!short) sequence.push(ctx.pick([0,1,2]),ctx.pick([0,1,2]));
  let step = 0, hits = 0, note = '';
  const bowl = line('M158 89H269Q265 126 213 126Q164 126 158 89Z','#ff9c84') + oval(213,89,55,10,gold)+
    line('M234 87L284 48','none',ink,8)+line('M234 87L284 48','none','#fee3ae',4)+oval(228,88,18,6,cream);
  function respond() {
    const cue=sequence[step];
    const face = offDay && cue===1 ? 'sleep' : cue===0 ? 'joy' : 'smile';
    const art = offDay ? at(208,92,1.6,oval(-15,-18,8,8,'#d58c5d')+oval(15,-18,8,8,'#d58c5d')+
      oval(0,0,22,22,'#f4b174')+oval(-8,-4,1,1,ink)+oval(8,-4,1,1,ink)+oval(0,6,8,5,cream)) : bowl;
    ctx.show({title:offDay?'A quiet day at home':'Breakfast together',prompt: offDay?'Baby feels under the weather. Find small comforts.':'Follow Baby’s cues. Pause whenever Baby needs a break.',
      scene:scene(room+baby(face,4,25,.73)+art+box(132,10,178,29,cream)+text(221,29,cards[cue][0])),
      progress:step/sequence.length,status:(note?note+' · ':'')+cards[cue][0],
      columns:3,options:cards.map(([,label,icon])=>({label,icon}))},i=>{
      const ok=i===cue;
      if (ok) hits++;
      note=ok?'A happy coo':'Give Baby a moment';
      if (++step<sequence.length) return respond();
      finish(hits/step,`Baby settles down. You followed ${hits}/${step} cues.`,offDay?'Cosy afternoon':'Breakfast together');
    });
  }
  respond();
}

function blocks(ctx,short,finish) {
  const total=short?3:5;
  const pile=[{x:206,w:102}];
  let points=0;
  function draw() {
    const top=pile.at(-1), width=top.w-12;
    const start=top.x-ctx.pick([-12,0,12]);
    const art = pile.map(({x,w},k)=>box(x-w/2,116-k*19,w,19,colour[k%4],4)).join('');
    const incoming=box(start-width/2,8,width,18,cream,4)+text(start,21,'↓',teal);
    ctx.show({title:'Build a block tower',prompt:'Centre the falling block over the one below. Move one notch, or let it drop straight.',
      scene:scene(room+baby(points?'joy':'smile',8,29,.66)+art+incoming+
        line('M'+start+' 28V'+(116-(pile.length-1)*19),'none',teal,1)),
      status:'Block '+pile.length+' of '+total+' · '+points+' centred',progress:(pile.length-1)/total,
      options:['← Left','Drop','Right →'],columns:3},i=>{
      const x=start+(i-1)*12;
      if (x===top.x) points++;
      // Reset a wobbling block on its base before adding another.
      pile.push({x:Math.max(135,Math.min(264,top.x+Math.sign(x-top.x)*5)),w:width});
      if(pile.length<=total)return draw();
      finish(points/total, `${points}/${total} blocks centred. Baby cheers and knocks down the tower!`,'Block tower');
    });
  }
  draw();
}

function peek(ctx,short,finish) {
  const friends=[['Otter','🦦'],['Tiger','🐯'],['Monkey','🐵'],['Panda','🐼']];
  const total=short?3:4, rounds=short?2:3;
  let turn=0, points=0;
  function reveal() {
    const lineUp=ctx.shuffle(friends).slice(0,total);
    const target=Math.floor(ctx.rand()*total);
    const faces=(hide)=>scene(room+baby(hide?'smile':'joy',-11,43,.57)+
      lineUp.map(([,icon],i)=>at((total===4?111:131)+i*55,75,1,
        box(-23,-32,46,63,colour[i],7)+text(0,4,hide?'?':icon,ink,22)+text(0,24,i+1,ink,12))).join(''));
    ctx.show({title:'Peekaboo',prompt:'Remember who is behind each door, from left to right.',scene:faces(false),
      status:lineUp.map(([name],i)=>(i+1)+' '+name).join(' · '),progress:turn/rounds,columns:1,options:['Close the doors']},()=>{
      ctx.show({title:'Peekaboo',prompt:'Where did '+lineUp[target][0]+' hide?',scene:faces(true),
        status:'Round '+(turn+1)+' of '+rounds+' · '+points+' found',columns:total,
        options:lineUp.map((_,i)=>'Door '+(i+1))},i=>{
        if (i===target)points++;
        if(++turn<rounds)return reveal();
        finish(points/rounds, `You found ${points} of ${rounds} friends. Baby waves goodbye.`,'Peekaboo');
      });
    });
  }
  reveal();
}
