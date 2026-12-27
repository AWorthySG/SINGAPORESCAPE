import {joint,bead,gem,shade,loop,blossom,sides,brass,gleam,gold,teal,ice,red,cream,pink,pearl,rosette} from './forms.js';
import {ink,coronet,tuft,frown,gaze,blush,pad,sculpture,tau,snow} from './finish.js';
import {plume} from './flight.js';
import {fin} from './fins.js';

function batWing(m,p,s,d,chip){
  const {c,k}=p;
  const top=[.201*d,.255,-.008];
  const rays=[[top,[.554*d,.388,-.086]],[top,[.472*d,.233,-.092]],[top,[d*.516,.123,-.111]],
    [top,[.396*d,.047,-.139]],[top,[.423*d,-.092,-.147]],[top,[.309*d,-.116,-.187]],
    [top,[.269*d,-.256,-.173]],[top,[.196*d,-.151,-.108]],[top,[d*.058,-.197,-.041]]];
  fin(m,rays,s.fig?0xa33490:0x467a34,s.fig?gold:ink,.022,s.fig?pink:0x9bd431);
  m.tri([0,0,0],top,rays.at(-1)[1],k);
  m.curve([[0,0,0,.052,c],[...top,.044,c],[.366*d,.337,-.028,.03,c],[.554*d,.388,-.086,.004,c]],9);
  if(!m.coarse)for(let j=0;j<4;j++) {
    const [x,y,z]=rays[j*2][1];
    bead(m,x*.746+d*.048,y*.623+.094,z*.571+.017,.02,s.fig?gold:cream);
  }
}
function lobe(m,d,s,lower){
  const ruby=0xbe3424,butter=0xf8af37;
  const colour=s.thorn?0x3a843d:s.atlas?ruby:s.orchid&&lower?0x70ad40:0xc6347c;
  const edge=s.thorn?0xeaa324:s.atlas?0xf49632:s.orchid&&lower?0xafd655:pink;
  const h=s.atlas&&!lower?.694:lower?.553:.646;
  const r=lower?.211:.231;
  m.group(d*.037,lower?.014:-.011,0,0,()=>{
    const tip=s.thorn?0xeb5e27:s.atlas?0xffcd7a:s.orchid?0xf980ad:0x811651;
    const lip=s.thorn?0x291835:s.atlas?0x6d2016:0x591d4c;
    const front=s.mirage?cream:edge;
    const path=[[0,.006,.017,lip],[h*.19,r*.614,.046,lip],[h*.517,r,.067,lip,-.013],
      [h*.75,r*.934,.053,lip,-.029,0,d*.019],[.942*h,r*.589,.034,lip,-.061,0,d*.044],
      [h,0,0,lip,-.086,0,d*.084]];
    m.lathe(path,15,true);
    for(const a of sides){
      m.lathe(path.map(([y,w,depth,_,z=0,dip,X],j)=>[y*.963,w*.949,depth*.924,
        j<=1?colour:j===2?edge:j===3?tip:lip,z+.022*a,0,X||0]),14,true);
      m.group(0,.44*h,.063*a,0,()=>{
        m.ellipsoid(0,0,0,r*.478,h*.309,.036,s.atlas?0x7f2226:colour,10,7);
        if(s.atlas)m.ellipsoid(.009,0,.013*a,r*.287,h*.219,.027,cream,10,6);
        if(s.thorn)for(let j=-1;j<=1;j++)plume(m,j*.039,-.037,.031*a,.054,.268,0x438a37,j*.281,.01,gold);
        if(s.mirage)for(let j=-1;j<=1;j++)plume(m,j*.036,-.073,.034*a,.061,.297,0xe2468a,j*.294,.051,0xffb366);
      });
    }
    if(s.atlas||s.thorn||s.mirage){
      for(let j=0;j<5;j++){
        const a=(j-2)*.487,x=Math.sin(a)*.168,y=(.684+.159*Math.cos(a))*h;
        const hue=s.atlas?cream:s.thorn?gold:0xffc6b2;
        m.ellipsoid(x,y,.031,.033,.041,.021,lip,8,5);
        m.ellipsoid(x,y,.042,.021,.029,.017,hue,8,5);
      }
      if(!lower&&s.atlas){
        m.curve([[.042*d,h*.877,0,.032,lip],[.151*d,h*.928,-.082,.046,0x983526],
          [.24*d,h*.968,-.096,.026,0xfca736],[.274*d,h*.929,-.041,.002,cream]],7);
      }
    }
    // A raised mark traverses the shoulders of the wing on both strokes.
    if(s.orchid){
      blossom(m,.034*d,.523*h,.099,.09,lower?0xffb3ba:pink);
      blossom(m,-.066*d,.674*h,.071,.063,cream);
      for(let i=0;i<3;i++)bead(m,(.052+.03*i)*d,(.701-i*.121)*h,.063,.017,cream);
    }else if(s.atlas&&!lower){
      m.ellipsoid(.037*d,h*.829,.019,.059,.05,.037,0x7f2014,10,6);
      m.ellipsoid(.037*d,h*.829,.048,.033,.028,.018,ink,10,6);
      bead(m,.024*d,h*.84,.067,.009,cream);
    }else if(s.thorn&&!lower){
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
        bead(m,.024*i,.337+.036*j+.012*(i%2),.121,.019,i?gold:butter);
    }
    if(!m.coarse)for(const x of sides){
      m.curve([[0,.078,.054,.007,lip],[r*.621*x,h*.42,.062,.007,front],
        [r*.713*x,.717*h,.04,.005,gleam],[r*.227*x,.834*h,.021,.003,lip]],5);
    }
  },1,lower?-.163:.157,-d*(lower?2.073:s.atlas?.927:.961));
}

function feelers(m,p,s){
  for(const d of sides){
    const col=s.atlas?gold:s.thorn?0x529236:ink;
    const a=.074+.043*p.beat;
    m.curve([[d*.059,.141,.044,.019,col],[d*.121,.281,.046,.016,col],
      [d*.221,.344,.027+a,.013,col],[d*.264,.303,.101,.009,col],[d*.216,.269,.136,.003,col]],7);
    if(s.atlas||s.thorn){
      for(let i=0;i<5;i++){
        const y=.206+.029*i,x=.074+.027*i;
        plume(m,x*d,y,.046,.022,.116-.006*i,col,-d*.047,.111,gleam);
        plume(m,x*d,y,.046,.022,.103-.006*i,col,-d*1.521,.111,gleam);
      }
    }
    if(s.orchid)plume(m,.04*d,.169,.076,.046,.137,0x275331,-d*.669,.282,0x8cca50);
  }
}

function butterfly(m,p,s){
  const {c,k,drive,beat,prep}=p;
  const upper=s.mirage?cream:s.orchid?0xf097ba:0xfde2a3;
  const plate=chip=>{
    m.ellipsoid(0,-.076,.006,.169,.243,.159,c,14,8);
    for(let i=0;i<4;i++) {
      const r=.156-.023*i;
      m.ellipsoid(0,-.119-.058*i,.029,r,.073,r*.742,i%2?c:k,11,6);
    }
    if(!chip)for(let j=-3;j<=3;j++)tuft(m,.046*j,-.008,.173-.009*j*j,.646,j>0?1:-1,upper,cream,Math.PI+j*.406);
  };
  if(s.thorn)joint(m,p,0,0,-.093,.081,.107,plate);else plate(false);
  for(const d of sides){
    const hand=chip=>{
      const z=.183+(d<0?.291*drive:.071*drive);
      m.curve([[d*.097,-.068,.067,.028,c],[d*.22,-.146,.121,.022,k],
        [d*.228,-.216+.279*prep,z,.016,ink],[d*.193,-.183+.274*prep,z+(chip?0:.074),.004,cream]],7);
    };
    if(!s.thorn&&d<0)joint(m,p,1,d*.222,-.148+.231*prep,.152+.277*drive,.076,hand);
    else hand(false);
  }
  m.group(0,.091,.093+.111*drive,.064*beat,()=>{
    m.ellipsoid(0,0,0,.217,.166,.166,upper,15,9);
    feelers(m,p,s);
    for(const d of sides){
      gaze(m,d*.08,.012,.147,.039,1.097,ink,.347);
      blush(m,d*.131,-.027,.127,.039,.617);
      if(!s.orchid)for(let j=0;j<3;j++)tuft(m,d*(.136+.029*j),.059-.042*j,.022,.454,d,j===1?cream:upper,cream,-d*(1.271+.347*j));
    }
    if(s.atlas)m.group(0,.127,.077,0,()=>coronet(m,.081,red));
    if(s.orchid)blossom(m,0,.144,.083,.103,pink);
    if(s.thorn)joint(m,p,1,0,-.063,.166,.071,chip=>{
      if(!chip)for(const d of sides)m.sweep([[d*.034,-.046,.153,.018,brass],[d*.052,-.077,.211,.016,gold],
        [d*.019,-.104,.237,.001,brass]],7);
    });
    else if(s.orchid)joint(m,p,2,0,-.066,.193,.073,chip=>{
      m.curve([[0,-.037,.149,.009,ink],[.019,-.056,.192,.009,ink],
        [-.017,-.072,chip?.196:.229+.16*drive,.007,ink],[0,-.059,chip?.21:.257+.16*drive,.002,ink]],6);
    });
    else m.curve([[-.039,-.036,.149,.008,ink],[0,-.059,.16,.012,ink],[.039,-.036,.149,.007,ink]],6);
  },1,.243*drive);
}
function fruitBat(m,p,s){
  const {beat,c,k,drive}=p;
  joint(m,p,0,0,-.103,.113,.14,chip=>{
    m.ellipsoid(0,-.063,0,.193,.237,.174,c,13,9);
    if(!chip){
      for(let i=-2;i<=2;i++)tuft(m,i*.062,-.059,.093-.011*i*i,.58,i>0?1:-1,s.fig?0xaa508c:0x633463,pink,Math.PI+.412*i);
      gem(m,0,-.137,.209,.068,gold);
    }
  });
  for(const d of sides)pad(m,d*.092,-.267,.046,.052,c,cream);
  m.group(0,.106,.098+.142*drive,.092*beat,()=>{
    m.ellipsoid(0,0,0,.242,.198,.214,c,15,9);
    for(const d of sides) {
      m.curve([[d*.143,.093,.02,.091,ink],[d*.194,.194,.014,.071,c],[d*.281,.292,-.073,.004,c]],9);
      m.curve([[d*.153,.112,.079,.048,pink],[d*.196,.194,.057,.029,k],[d*.247,.256,-.013,.003,pink]],7);
      gaze(m,d*.114,.018,.198,.048,1.143,s.fig?0x8d1f32:0x2a3b35,.428);
      blush(m,d*.169,-.032,.163,.041,.73);
    }
    joint(m,p,1,0,-.081,.224,.093,chip=>{
      const h=.041+drive*.053;
      m.ellipsoid(0,-.08,.196,.087,h,.047,ink,11,7);
      if(!chip)for(const d of sides)m.sweep([[.043*d,-.046,.218,.018,cream],[.047*d,-.061,.227,.018,cream],[.049*d,-.092-.031*drive,.241,.001,cream]],7);
      bead(m,0,-.031,.231,.032,0xf08491);
    });
    if(s.fig)joint(m,p,2,0,.267,.017,.123,chip=>{
      if(chip)return;
      for(let i=-1;i<=1;i++){
        m.ellipsoid(.12*i,.217-.046*i*i,.067,.067,.084,.069,0xb42d74,11,6);
        m.rod(.12*i,.268,.067,0,.353,0,.013,gold,6);
      }
      rosette(m,0,.328,0,.227,0x6a991e,6,.19);
    });
    else m.group(0,.164,.043,0,()=>coronet(m,.092,0xad327f));
  },1,.163*drive);
  if(!s.fig)joint(m,p,2,0,-.189,.156,.087,chip=>{
    if(chip)return;
    blossom(m,0,-.181,.171,.064,cream);
    if(drive>.28)for(let i=0;i<5;i++)bead(m,.073*Math.sin(i*2.88),-.147+.026*i,.257+drive*.074*i,.016,gleam);
  });
}

export function flutter(m,p){
  const {key,t,drive,prep,c}=p;
  const fig=key==='sultan_of_figs',fruit=fig||key==='mangosteen_marshal';
  const s={thorn:key==='needlewing_matriarch',atlas:key==='atlas_moth_empress',orchid:key==='orchid_veil',
    mirage:key==='orchid_mirage',fruit,fig};
  const flap=Math.sin(t*(p.rage?8.731:6.392)),y=.548+.068*Math.sin(t*4.37)-.124*drive;
  m.group(0,y,.261*drive-.111*prep,0,()=>{
    for(const d of sides)m.group(d*.126,.016,-.068,d*(.108+.422*flap+.424*drive-.244*prep),()=>{
      const wing=chip=>sculpture(m,'silkwings/'+key+'/'+d+'/'+chip,q=>{
        q.group(0,0,0,0,()=>{
          if(fruit){
            batWing(q,p,s,d,chip);
            if(!chip)for(let i=0;i<3;i++){
              const x=d*(.207+.096*i),y=.139-i*.071;
              const tint=fig?gold:0xa6cd36;
              q.ellipsoid(x,y,.001,.046,.069,.024,tint,8,6);
              q.ellipsoid(x,y,.017,.021,.036,.017,fig?pink:0x3c601a,7,5);
            }
          }
          else{
            lobe(q,d,s,true);lobe(q,d,s,false);
            if(s.thorn&&!chip)for(let i=0;i<3;i++)plume(q,d*(.181+i*.109),.184-.11*i,.082,.034,.256,gold,-d*(.989+.517*i),.007,gleam);
          }
        },chip?.691:1);
      });
      if(!fruit&&d>0)joint(m,p,s.thorn?2:0,.379,.169,.019,.164,wing);else wing(false);
      if((s.atlas||s.mirage)&&d<0)joint(m,p,2,-.387,-.193,.026,.127,chip=>{
        if(chip)return;
        for(let i=0;i<6;i++){
          const x=i*.047+.174;
          plume(m,-x,-.119-i*.023,.013,.039,.167,s.atlas?0xf78b22:pink,2.394,.197,cream);
          if(drive>.206)bead(m,-x-.144,-.211-.087*Math.sin(i),.079+drive*.224,.017,gleam);
        }
      });
    },1,-.083,d*(.123*flap-.212*drive));
    if(s.fruit)fruitBat(m,p,s);else butterfly(m,p,s);
  },1,.243*drive-.092*prep);
}
