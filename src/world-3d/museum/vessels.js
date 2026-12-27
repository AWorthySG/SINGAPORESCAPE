import { vessel,band,garland,hook,ring,feet,bead,loop,badge,stroke,shade,sides,tau,
  pearl,gold,steel,ink,wood,jute,red,jade,teak,glass,glaze,indigo,clay,copper,bronze,celadon,sand } from './craft.js';

export const ceramics={
  tiffin_carrier(m){
    for(let i=0;i<3;i++){
      const c=[0x277279,0xf2993e,0xd64e3c][i];
      m.group(0,.31*i,0,0,()=>{
        vessel(m,[[.01,0,steel],[.016,.277],[.058,.342,c],[.276,.348,pearl],[.309,.361],[.326,0]],20);
        garland(m,.159,.351,pearl,0xffd452,12);
      });
    }
    band(m,.976,.357,steel,.059);
    band(m,1.022,.327,0x248680,.055);
    for(const d of sides){
      m.block(d*.37,.528,0,.047,1.05,.121,steel,.02);
      for(let i=0;i<4;i++)bead(m,d*.397,.089+.29*i,.006,.024,gold);
    }
    hook(m,1.042,.363,steel,.037);
    m.rod(-.151,1.391,0,.151,1.391,0,.062,teak,8);
  },
  belanga_pot(m){pot(m,false);},
  gambier_pot(m){pot(m,true);},
  spice_tin(m){
    feet(m,.264,bronze);
    m.block(0,.499,0,.769,.866,.642,0xbb3236,.066);
    for(const d of sides) {
      m.box(.323*d,.503,0,.036,.819,.648,copper);
      m.group(0,.525,.328*d,d<0?Math.PI:0,()=>{
        loop(m,0,0,0,.234,.294,.023,gold,15);
        m.ellipsoid(0,0,0,.219,.267,.027,0x257575,12,6);
        badge(m,0,0,.03,.184,sand,8);
        bead(m,0,0,.073,.053,red);
      });
    }
    m.block(0,.939,0,.803,.1,.674,gold,.029);
    m.block(0,1.011,0,.773,.073,.649,bronze,.031);
    m.block(0,1.058,0,.541,.046,.418,red,.018);
  },
  porcelain_teacup(m){cup(m,false);},
  changi_enamel_cup(m){cup(m,true);},
  celadon_bowl(m) {
    vessel(m,[[.022,0,jade],[.021,.241],[.089,.248,celadon],[.159,.401],[.399,.59],
      [.654,.662,jade],[.685,.658,celadon],[.685,.624],[.418,.559],[.209,.367],[.11,0]],30);
    for(let i=0;i<12;i++)m.group(0,.373,0,tau*i/12,()=>{
      m.curve([[-.059,-.137,.447,.015,jade],[0,-.014,.565,.025],[.014,.129,.63,.012],[.096,.206,.626,.005]],6);
    });
    ring(m,.667,.654,.012,gold);
    ring(m,.149,.131,.012,jade);
  },
  indigo_moon_flask(m){
    vessel(m,[[.015,0,glaze],[.016,.288],[.133,.25,pearl],[.211,.167],[.212,0]],16);
    m.ellipsoid(0,.626,0,.496,.532,.211,pearl,23,12);
    for(const d of sides){
      m.group(0,.616,0,d<0?Math.PI:0,()=>{
        loop(m,0,0,.141,.349,.386,.021,glaze,24);
        loop(m,0,0,.117,.402,.436,.016,indigo,24);
        m.curve([[-.251,-.089,.196,.016,glaze],[0,-.211,.199,.025],[.219,-.055,.201,.011]],6);
        for(let i=0;i<5;i++)m.group(0,.013,.216,(i%2-.5)*.21,()=>{
          m.sweep([[0,-.061,0,.012,glaze],[.084*(i-2),.059,0,.057,indigo],
            [.115*(i-2),.233-.045*Math.abs(i-2),-.026,.004,glaze]],6);
        });
      });
      m.curve([[.337*d,.905,0,.047,glaze],[.281*d,1.158,0,.032],[.134*d,1.151,0,.041]],7);
    }
    vessel(m,[[.98,.167,glaze],[1.081,.121,pearl],[1.307,.119,glaze],[1.347,.143,indigo],[1.375,.129],[1.375,.076],[1.098,.075]]);
  },
  swallow_sauce_dish(m){
    vessel(m,[[.008,0,glaze],[.02,.312,pearl],[.067,.328],[.13,.535],[.267,.649,glaze],[.303,.669,pearl],
      [.329,.634],[.285,.59,glaze],[.26,.57,pearl],[.112,.386],[.092,0]],26);
    m.ellipsoid(0,.106,0,.059,.024,.235,indigo,10,4);
    for(const d of sides){
      m.sweep([[0,.108,.109,.04,indigo],[.173*d,.135,.074,.066],[.369*d,.157,-.067,.005]],7);
      m.tri([0,.121,-.059],[.125*d,.121,-.293],[.022*d,.131,-.152],glaze);
      m.rod(d*.095,.081,0,d*.149,.213,.361,.021,bronze,6);
      m.rod(d*.159,.09,-.224,d*.135,.156,.132,.025,bronze,6);
    }
  },
  lotus_spice_box(m){
    vessel(m,[[.009,0,indigo],[.013,.317],[.093,.375,pearl],[.456,.411,glaze],[.501,.437],
      [.538,.439,pearl],[.621,.354],[.676,.159,glaze],[.729,.103],[.801,0]],16);
    garland(m,.218,.403,glaze,indigo,11);
    ring(m,.393,.41,.014,glaze);
    for(let i=0;i<8;i++)m.group(0,.609,0,i*.785,()=>{
      m.curve([[0,.059,.038,.014,indigo],[0,.047,.209,.043,glaze],[0,-.011,.347,.009]],7);
    });
    bead(m,0,.77,0,.084,gold);
  },
  dragon_handle_ewer(m){
    vessel(m,[[.007,0,bronze],[.013,.293],[.103,.273,copper],[.223,.389],[.499,.416],
      [.719,.339],[.921,.146],[1.111,.126,bronze],[1.197,.169],[1.217,.137,teak],[1.099,.104]]);
    garland(m,.399,.415,sand,0x9c4822,11);
    m.curve([[.236,.511,0,.157,copper],[.479,.697,0,.103],[.545,.959,0,.071],[.657,1.002,0,.088,bronze]],9);
    m.curve([[-.268,.342,0,.078,jade],[-.582,.504,0,.061],[-.533,.944,0,.073],[-.279,1.038,0,.088],[-.161,.952,0,.046]],9);
    for(let i=0;i<6;i++)bead(m,-.623+.013*i,.567+.073*i,0,.036,gold);
    for(const d of sides){
      m.sweep([[-.316,1.038,.04*d,.047,celadon],[-.377,1.114,.062*d,.029],[-.451,1.151,.089*d,.003,gold]],7);
      bead(m,-.251,1.074,.068*d,.022,gold);
    }
  },
  ash_glaze_planter(m){
    feet(m,.267,bronze);
    m.frustum(0,.397,0,.453,.609,.641,0x41806a,4);
    m.frustum(0,.726,0,.642,.657,.115,0xadb87a,4);
    m.frustum(0,.791,0,.533,.535,.023,teak,4);
    for(let i=0;i<4;i++)m.group(0,0,0,.785+i*1.571,()=>{
      for(let j=-3;j<=3;j++)m.curve([[j*.098,.706,.43,.027,pearl],[j*.098,.599,.418,.024,sand],
        [j*.098+.009,.411+.11*Math.cos(j*3),.383+.023*Math.cos(j*3),.008]],5);
    });
  },
  mandai_clay_vent(m){
    vessel(m,[[0,.331,clay],[.071,.388],[.184,.372,0xb75130],[.23,.265],[1.024,.271,teak],[1.117,.344],
      [1.192,.351,clay],[1.205,.207,teak],[.04,.19]],13,false);
    for(let i=0;i<4;i++)ring(m,.332+.158*i,.268,.018,shade(clay,.861),13);
    m.rod(0,.513,0,0,.513,.522,.149,clay,10);
    m.rod(0,.513,.493,0,.513,.527,.11,ink,10);
  },
};
function pot(m,iron){
  const c=iron?0x3f4551:clay,b=iron?0x707a80:0xd36b37;
  vessel(m,[[.015,0,ink],[.015,.249],[.11,.397,c],[.264,.501],[.483,.49],[.628,.36],
    [.701,.371,b],[.752,.433],[.813,.436,c],[.816,.346,ink],[.614,.256]]);
  ring(m,.571,.439,.017,b);
  for(const d of sides)m.group(.51*d,.492,0,0,()=>loop(m,0,0,0,.126,.097,.037,b,12),1,1.571);
  if(iron)hook(m,.485,.616,steel,.028);
  else{
    vessel(m,[[.811,.417,c],[.859,.371,b],[.908,.174],[.949,.091,clay],[.986,.125],[1.052,0]]);
    for(let i=0;i<10;i++)bead(m,Math.cos(i*.628)*.502,.32,Math.sin(i*.628)*.502,.031,copper);
  }
}
function cup(m,enamel){
  const rim=enamel?0x274843:glaze,c=enamel?0x539c78:pearl;
  vessel(m,[[0,0,rim],[.01,.268],[.096,.276,c],[.144,.319],[.29,.366],[.699,.39,rim],
    [.749,.405],[.771,.392,pearl],[.77,.353],[.184,.301],[.111,0]],24,true);
  m.curve([[-.364,.614,0,.048,rim],[-.572,.623,0,.058,c],[-.612,.418,0,.051],[-.451,.246,0,.05],[-.345,.254,0,.034]],7);
  if(enamel){
    m.group(0,.741,.394,0,()=>m.tri([-.091,.029,0],[0,-.084,0],[.021,.033,0],sand));
    ring(m,.209,.349,.014,pearl);
  }else{
    garland(m,.416,.389,glaze,indigo,9);
    ring(m,.282,.371,.014,glaze);ring(m,.543,.39,.014,glaze);
  }
}
