import {sides,cream,gold,brass,wood,slate,pearl,red,gem,ice,loop} from './forms.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {streamer} from '../creatures/vapours.js';
import {blade} from '../creatures/foliage.js';
import {crag} from '../creatures/masonry.js';

function tassel(m,x,y,z,r,d,p){
  m.group(x,y,z,0,()=>{
    loop(m,0,.027,0,.027,.043,.009,gold,10);
    m.frustum(0,-.054,0,.057,.051,.076,red,8);
    m.frustum(0,-.01,0,.056,.037,.026,brass,8);
    m.frustum(0,-.081,0,.06,.062,.018,gold,9);
    for(let j=-1;j<=1;j++)m.curve([[0,-.091,0,.009,brass],[.014*j,-.129,0,.011,red],
      [.026*j+.027*p.beat,-.177,.012*j,.002,gold]],5);
  },r,.156*p.drive,.271*d*p.beat);
}

// Older versions of the island tales carry the material of their lair.
// All of them are drawn in a moving torso or costume frame, never in UI.
export function relics(m,p){
  if(!p.form?.lair||p.arm)return;
  const {c,k,key,beat}=p;
  for(const d of sides){
    switch(key){
      case 'demon_lord':{
        const spine=[.146*d,.181,-.066];
        for(let j=0;j<4;j++){
          const x=d*(.548-.056*j);
          const h=.283-.146*j+.074*beat;
          vaneTip(m,spine,[d*.351,.149-.049*j,-.197],[x,h,-.266],
            [.032*d,.107,.019],0x772041,0x451f36);
          m.curve([[...spine,.023,brass],[d*.321,.169-.046*j,-.182,.029,k],
            [x*.943,h+.041,-.243,.016,c],[x,h,-.256,.002,cream]],6);
        }
        break;
      }
      case 'shadow_sovereign':
        for(let j=0;j<3;j++)streamer(m,p,[[d*.142,.128,-.016,.044],[d*.296,.083-.024*j,-.116,.066],
          [d*.363,.212-.096*j,-.21,.061],[d*.437,.239-.111*j,-.207,.039],
          [d*.458,.401-.15*j,-.311,.002]],j%2?k:c,0xf8a9ef,d+j);
        break;
      case 'hungry_ghost_king':
        for(let j=0;j<3;j++){
          const x=d*(.226+j*.049),u=.209-j*.113;
          m.curve([[.137*d,u*.677,-.092,.012,wood],[x,u,-.083,.017,brass],
            [x+.147*d,u+.08,-.071,.009,wood]],6);
          const point=(a,h,z)=>[x+d*a,u+h,z-.067];
          vane(m,[[point(.022,.009,0),point(.113,.054,0)],
            [point(.039,-.071,.011),point(.152,-.023,0)],
            [point(.088,-.106,-.019),point(.188,-.07,.018)],
            [point(.096,-.17,-.091),point(.218,-.099,-.021)]],cream,red,{vein:gold});
        }
        break;
      case 'changi_phantom':
        m.curve([[0,.039,.129,.037,cream],[.214*d,.102,.089,.043,pearl],
          [.237*d,.077,-.143,.036,cream],[.124*d,.081,-.242,.026,red]],7);
        m.group(.205*d,.091,-.059,d*.466,()=>{
          vaneTip(m,[0,.013,.091],[.146*d,.111,.044],[.344*d,.146+.04*beat,-.144],
            [.021,.073,.027],pearl,k);
          vaneTip(m,[0,.009,.031],[.138*d,.061,-.063],[.236*d,.007,-.227],
            [.037,.049,.017],cream,k);
        });
        break;
      case 'hantu_tinggi':
        for(let j=0;j<3;j++){
          const x=(.241+.063*j)*d;
          m.curve([[.129*d,.021,-.114,.037,wood],[x-.047*d,.112,-.089,.046,wood],
            [x,.203-.041*j,-.07,.026,brass],[x+.061*d,.371-.098*j,-.119,.019,wood],
            [x+.023*d,.451-.096*j,-.074,.003,wood]],7);
        }
        break;
      case 'toyol_kingpin':
        m.rod(.126*d,.174,-.063,.361*d,.206,-.133,.013,gold,7);
        tassel(m,.357*d,.207,-.11,1.267,d,p);
        break;
      case 'jembalang_lord':
        for(let i=0;i<3;i++){
          crag(m,d*(.276+.044*i),.02+i*.063,-.173,.103,.161,.101,i%2?0x94252a:0xc74937,.353*d);
          vaneTip(m,[.24*d,.174,-.167],[d*.368,.303-.067*i,-.182],
            [d*(.447+.052*i),.411-.079*i,-.171],[.051,.026,.019],0xaf4641,0x622135);
        }
        break;
      case 'pulau_hantu_djinn':
        for(let i=0;i<3;i++)streamer(m,p,[[.124*d,.074,.021,.054],[.202*d,.214,-.151,.038],
          [.279*d,.351,-.159,.071],[.373*d,.327-i*.062,-.184,.043],
          [.476*d,.467-i*.132,-.192,.008]],i%2?0xc564ef:k,0xffae53,i+.623*d);
        break;
      case 'orang_minyak':
        for(let i=0;i<3;i++) {
          const x=d*(.261+.028*i);
          m.curve([[.077*d,.076,-.041,.041,c],[.128*d,.172,-.129,.069,k],
            [x,.227+.044*i,-.226,.036,c],[x+.021*d,.381-.037*i,-.106,.017,k],
            [x+.137*d,.417-.039*i,-.122,.006,c]],7);
          if(i===2)tassel(m,x+.136*d,.301,-.109,.747,d,p);
        }
        break;
      case 'jenglot_sovereign':
        for(let i=0;i<4;i++)m.curve([[d*.244,-.218+.077*i,-.107,.032,wood],
          [d*.337,-.091+.074*i,-.131,.039,cream],[d*(.439+.023*i),.119+.069*i,-.157,.021,pearl],
          [d*(.381+.027*i),.243+.07*i,-.037,.003,0xff807c]],8);
        break;
      case 'punggol_lantern_spirit':
        m.group(d*.169,.168,-.103,d*1.473,()=>{
          for(let j=-2;j<=2;j++)m.group(0,0,0,j*.351,()=>blade(m,.316,.064,.231,
            j%2?0x167fa3:0x4bbcbf,.036*j,false,ice),1,-.832+.094*j*j);
        });
        break;
      case 'bunian_queen':
        for(let j=0;j<4;j++)m.group(.134*d,.076,-.128,d*(1.918+.186*j),()=>{
          blade(m,.432-j*.017,.091,.112,j%2?k:c,.049*d,true,0xe8ef95);
        },1,-.861+j*.343+.067*beat);
        break;
      case 'langsuir_matriarch':
        for(let j=0;j<2;j++)streamer(m,p,[[.122*d,.317,.039,.036],
          [.237*d,.261,.113,.073],[.271*d,.066,.154-.14*j,.059],[.401*d,-.082,.107-.13*j,.041],
          [.412*d,-.174,.041-.19*j,.027],[.477*d,-.067-.13*j,-.059,.003]],
          j?0x752532:0xbc2436,0xffb276,j+.541*d);
        break;
      case 'duyung_queen':
        for(let i=0;i<4;i++){
          m.curve([[.156*d,.103,-.052,.038,c],[.291*d,.114+.051*i,-.154,.021,k],
            [(.312+.051*i)*d,.289+.042*i,-.261+.014*i,.009,pinkCoral],
            [(.276+.062*i)*d,.309+.054*i,-.218,.004,pinkCoral]],6);
          gem(m,(.276+.062*i)*d,.309+.054*i,-.218,.026,i%2?pearl:pinkCoral);
        }
        break;
      case 'typhoon_mother':
        m.group(.396*d,.014,-.044,.236*d,()=>{
          m.frustum(0,0,0,.042,.044,.432,wood,8);
          m.rod(-.106,.144,0,.106,.144,0,.012,brass,6);
          for(let j=-1;j<=1;j++)vaneTip(m,[.053*j,.13,0],[.05*j,-.019,.038],
            [.088*j,-.167,.007],[.052,.011,0],j?pearl:red,slate);
        },1,.117,-d*(.36+.277*beat));
        break;
    }
  }
}
const pinkCoral=0xff819b;
