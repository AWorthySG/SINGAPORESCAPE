// Surface detail in object space. The reflected studio sky is intentionally
// broad so it reads on hand-sized metal, even with a low sun or a small phone.
// UVs come from each part's local mesh. The optional relief pass uses
// the same coordinates so grain follows the surface through a moving pose.
export const finishVertex=`
  varying mediump vec3 grain;
  void unpackPaint(){
    if(colour.a<.5){
      paint=colour.rgb;
      float tag=floor(.5+255.*colour.a);
      float id=mod(tag,32.);
      vec2 uv=vec2(position.x+.547*position.z,position.y-.379*position.z);
      if(id==19.||id==20.||id==28.||id==30.)uv=position.xz;
      else if(id==18.||(id>=21.&&id<=23.)||id==27.)uv=vec2(position.x+.89*position.z,position.y);
      grain=vec3(uv,tag);
    }else{
      vec3 code=floor(colour.rgb*.5+.0625);
      paint=colour.rgb-2.*code;
      grain=vec3((code.xy-512.)/144.,code.z);
    }
  }
`;
export const finishFragment=`
  varying mediump vec3 grain;
  // A normalised GGX highlight. Bound the peak in sRGB so a moving metal
  // edge reads as a highlight even when the sun covers less than a pixel.
  float distribution(float cosine,float roughness){
    float a=max(.036,roughness*roughness);
    float width=a*a;
    float c=cosine*cosine;
    float lobe=width/(max(0.,1.-c)+c*width);
    return lobe*lobe;
  }
  // Crossing fibres vary the dye as well as the bump. Fade the finer
  // thread first, so a moving silhouette never turns into a noisy plaid.
  float woven(vec2 p,float fine,float bend){
    if(fine<.01)return 1.;
    float nap=sin(dot(p,vec2(79.,43.))+bend)*cos(dot(p,vec2(-53.,71.))+.95*bend);
    float warp=sin(dot(p,vec2(342.,156.))+.41*bend);
    float weft=cos(dot(p,vec2(-226.,315.))+.51*nap);
    float yarn=sin(dot(p,vec2(633.,244.))+.56*nap);
    return 1.+fine*(.042*nap+.102*warp*weft+fine*.051*yarn);
  }
  float tooling(vec2 p,float fine){
    if(fine<.01)return 1.;
    float stroke=796.*p.y+.97*sin(23.*p.x+4.5*p.y)+17.2*p.x+.8*sin(132.*p.y+2.72*p.x);
    float brush=sin(stroke)*sin(167.*p.y+1.6*sin(9.*p.x))+.49*cos(1.79*stroke);
    float nick=max(0.,1.-12.*abs(sin(34.*p.y+15.25*p.x+.18*sin(7.*p.x+p.y))));
    return 1.+fine*(.046*brush-.155*nick*smoothstep(.27,.92,sin(dot(p,vec2(26.,-13.)))));
  }
  vec3 portraitLight(vec3 N,vec3 V,float key,float spec,float facing,float rim,float rough,float fine,float resolved){
    float kind=mod(floor(grain.z+.5),32.);
    float wet=climate.x*smoothstep(-.26,.82,N.y);
    float direct=keyLight.w;
    float skyLight=1.-.46*climate.y;
    float sheet=wet*step(16.5,kind);
    rough=mix(rough,.192,.72*sheet);
    float front=smoothstep(-.49,.95,key);
    float lift=max(0.,N.y), bounce=max(0.,-N.y);
    float velvet=(1.-facing)*(1.-facing);
    float soft=pow(spec,8.+9.*(1.-rough))*(.16+.84*direct);
    float hard=mix(pow(spec,58.),distribution(spec,.17+.68*rough),.61)*direct;
    float kick=smoothstep(.27,1.,dot(N,normalize(vec3(-keyLight.x,.45,-keyLight.z))));
    vec3 reflection=reflect(-V,N);
    float horizon=reflection.y+.12*reflection.x;
    float sky=smoothstep(-.21,.32,horizon);
    float strip=(1.-smoothstep(.016,.095+.23*rough,abs(horizon-.34-.08*reflection.z)))*skyLight;
    float gleam=(1.-smoothstep(.029,.087+.31*rough,abs(reflection.x+.54*reflection.y-.52)))*skyLight;
    float warm=max(0.,.33-key*key*2.);
    vec3 sun=mix(vec3(1.,.928,.802),vec3(.59,.758,1.),smoothstep(.42,.82,climate.y));
    vec3 blue=vec3(.68,.842,1.);
    // Keep a rich blue fill on the return side and a narrow warm
    // half-tone where the surface turns towards the sun. At game size
    // the break between these two large planes survives a missing bump map.
    vec3 open=vec3(.437,.461,.56)+blue*(.166*lift+.035)+vec3(.149,.084,.052)*bounce;
    float turnLight=smoothstep(-.2,.235,key);
    vec3 diffuse=mix(vec3(.276,.283,.291)+.113*lift,
      sun*(.323*front+.236*turnLight+.122*max(0.,key)),direct);
    open+=vec3(.035,.023,.008)*warm+blue*.032*lift;
    vec3 base=paint*(open+diffuse);
    base+=blue*kick*(.047+.192*velvet)*skyLight+sun*.026*rim;
    // Fade fine patterning beyond arm's length. Orthographic galleries
    // have a unit view vector. Distant crowds only need the broad shading.
    float distanceToEye=length(view);
    float closeup=1.-smoothstep(3.5,10.4,distanceToEye);
    // The battle camera is 15.6 units away. A boss at this distance
    // can fill as many pixels as a close-up. Use the measured footprint
    // for coats and costumes while keeping the distant crowd inexpensive.
    float legible=grain.z>63.5?resolved*(1.-smoothstep(17.,24.,distanceToEye)):0.;
    fine*=max(closeup,legible);
    vec2 p=grain.xy;
    if(grain.z>95.5){
      // Fur and keratin scatter the key light. Tint the edge with the
      // coat, so a dark animal stays dark when it turns towards the sky.
      // Keep low-frequency colour breaks longer than individual hairs.
      float nearCoat=max(legible,1.-smoothstep(8.,20.,distanceToEye));
      float ripple=sin(17.3*p.x+9.7*p.y)*sin(23.4*p.y-11.8*p.x);
      float fibre=sin(61.*p.x+4.75*ripple-29.*p.y);
      float roll=kick*skyLight*velvet;
      vec3 edge=mix(paint,blue,.24);
      vec3 coat=paint*(open+diffuse)*(.873+.133*front+.055*lift);
      coat+=edge*(.037*kick+.089*roll)+paint*sun*(.079*bounce+.048*warm);
      if(kind>15.5){
        coat=mix(coat,paint,.44)+edge*.116*roll;
      }else if(kind<7.5){
        float feather=step(6.5,kind);
        // Short clumps of underfur and narrower, paired feather barbs.
        // The soft outer edge picks up the sky rather than a glassy stripe.
        float curl=sin(36.*p.y+8.*ripple+feather*19.*p.x);
        float nap=fibre*curl;
        float guard=0.;
        if(fine>.01){
          vec2 axis=vec2(186.,-73.)+feather*vec2(-74.,207.);
          float comb=dot(axis,p)+2.86*nap+1.73*ripple;
          guard=sin(comb)*cos(.57*comb+61.*p.y+fibre);
        }
        coat*=.945+nearCoat*(.066*ripple+.034*nap*max(legible,closeup))+fine*.081*guard;
        coat+=edge*(.026*soft+.132*roll+feather*.038*hard);
        coat+=mix(paint,sun,.32)*(.083*velvet+.044*warm)*direct;
      }else if(kind<8.5){
        // Place the dark edge and the polished lip on the actual ridges
        // of the scale swatch (four scales by six rows at 2.16 repeats).
        vec2 row=p*vec2(8.64,12.96);
        float lip=fract(row.y+.173*cos(6.283185*row.x+3.141593*floor(row.y)));
        float seam=smoothstep(.743,.964,lip)-smoothstep(.964,1.,lip);
        float ridge=smoothstep(.31,.78,lip)-smoothstep(.78,.945,lip);
        coat*=.987+.045*ripple*nearCoat+(.009+.083*ridge-.287*seam)*fine;
        coat+=mix(paint,sun,.29)*(.057*soft+.059*hard+.032*strip)*(.85+fine*ridge*.68);
        coat+=edge*(.076*velvet+.018*kick);
      }else if(kind<9.5){
        // Moist skin has a broken sheen. Reserve the small white glint for
        // the separate eye material, including on tiny moving instances.
        coat*=1.+.036*ripple*nearCoat;
        coat+=mix(paint,sun,.56)*(.105*soft+.177*hard+.048*strip)*(.91+.09*fibre);
      }else if(kind<10.5){
        // Translucent colour return in the meniscus. Keep the interior
        // saturated and catch small reflections along the turning edge.
        float scatter=smoothstep(.16,.89,1.-facing);
        // A returned band just inside the surface reads as the far
        // wall of the gel. Separate the sky above it from the warmer
        // ground bounce. No scene copy, blending pass or depth sort.
        float edgeWave=facing+.024*ripple*nearCoat;
        float beam=1.-smoothstep(.019,.141,abs(edgeWave-.382));
        vec3 translucent=mix(blue,paint,.51);
        coat=coat*(.785+.148*front+.065*ripple*nearCoat)+paint*(.254*bounce+.079*warm);
        coat+=translucent*(.282*scatter+.113*roll+.04*lift+.084*sky);
        coat+=mix(sun,paint,.38)*(.23*beam+.113*bounce)*skyLight;
        coat+=sun*(.064*soft+.27*hard+.293*hard*hard)+blue*(.079*gleam+.105*strip);
      }else{
        float fluting=sin(dot(p,vec2(35.,143.))+1.93*ripple);
        coat*=1.+.035*ripple*nearCoat+.055*fluting*fine;
        coat+=mix(paint,sun,.36)*(.065*soft+.103*hard+.041*strip+.053*velvet);
      }
      base=coat+wet*mix(paint,blue,.34)*(.074*soft+.094*hard+.028*sky);
    }else if(grain.z>63.5){
      // Light scatters further through the ivory face than through a
      // leather strap. Keep the dark side coloured even in open shade.
      float wrap=smoothstep(-.78,.86,key);
      float through=1.-smoothstep(.015,.68,abs(key+.17));
      float lip=smoothstep(.48,.92,1.-facing);
      float sculpt=max(legible,1.-smoothstep(5.7,14.,distanceToEye));
      vec3 dye=paint*(open+diffuse);
      vec3 back=mix(paint,blue,.44)*kick*skyLight;
      if(kind<.5){
        // Warm cheek against the cool sky. The specular lobe is mostly
        // in the warm bounce on the cheekbones and tip of the nose.
        vec3 blood=vec3(.178,.057,.031)*through*direct;
        base=dye*.833+paint*(.102+.093*wrap+blood+.018*lift);
        base+=back*(.033+.149*velvet)+sun*(.055*soft+.026*hard);
        base+=paint*vec3(.146,.039,.018)*lip*skyLight;
      }else if(kind<1.5){
        float peach=clamp((paint.r-paint.g)*2.75,0.,1.);
        vec3 milk=paint*(.453+.059*lift+.068*bounce+.233*wrap);
        base=mix(dye,milk,.357)+paint*(.076+.033*wrap);
        base+=paint*vec3(.124,.039,.012)*through*direct;
        base+=back*(.05+.119*velvet)+vec3(.104,.039,.007)*lip*skyLight;
        // A wide, soft reflection with a small brush of light on the
        // turned edge. Keep a warm, diffuse centre on the blush.
        float glaze=(.061*soft+.029*hard+.019*gleam)*(.93-.64*peach);
        base+=sun*glaze+blue*.025*kick*skyLight;
        base+=sun*paint*(.043*front+.067*velvet*direct)*(1.-.653*peach);
      }else if(kind<2.5){
        // Broad changes in the dye survive game scale. The real thread
        // crossing is sampled only when its footprint is wide enough.
        float bias=sin(20.*p.x+13.*p.y)*sin(32.*p.y-15.*p.x);
        float pile=(.28+.72*velvet)*(.54+.46*rough);
        vec3 thread=mix(paint,blue,.41);
        base=dye*(.849+.145*front+.055*bias*sculpt)*woven(p,fine,bias);
        base+=paint*sun*(.064*bounce+.052*warm+.034*soft);
        base+=back*(.057+.252*pile)+thread*(.094*velvet+.039*kick)*skyLight;
      }else if(kind<3.5){
        float wax=clamp(1.32-rough,0.,1.);
        vec3 gloss=mix(paint,sun,.54);
        base=dye*(.876+.118*front+.048*lift);
        base+=gloss*(.12*soft+.094*wax*hard+.073*velvet+.036*strip);
        base+=back*(.047+.153*velvet)+paint*sun*.073*bounce;
        base*=.986+.052*fine*sin(p.y*114.+2.5*sin(51.*p.x));
      }else if(kind<4.5){
        // Satin-finished armour reflects the sky above and warm ground
        // below. Keep the bright line on the bevel, darken the equator.
        // Grinding marks run along the local metal stock. Keep a wide
        // horizon on hammered faces and a cooler return at grazing angles.
        float grainLine=sin(96.*p.x+5.*p.y)*sin(37.*p.x-3.1*p.y);
        float brushed=(.926+.074*grainLine*sculpt)*(1.03-.136*rough);
        vec3 gold=mix(paint,vec3(1.),.344+.29*velvet);
        float slot=1.-smoothstep(.006,.173,abs(horizon+.086));
        vec3 panel=mix(vec3(.328,.222,.194),vec3(.864,.94,1.083),sky);
        panel+=vec3(.322,.207,.098)*smoothstep(.251,.83,-horizon);
        panel*=.939-.289*slot;
        base=(.398*dye+.718*paint*panel)*tooling(p,fine)*(.892+.11*sky);
        base+=brushed*gold*(blue*(.321*strip+.151*gleam+.201*rim)+sun*(.237*soft+.631*hard));
        base+=back*.089*lip+gold*mix(sun,blue,sky)*(.129*velvet+.061*lift)*skyLight;
      }else if(kind<5.5){
        float ring=p.x*59.+2.6*sin(8.*p.y-13.*p.x)+.83*sin(17.*p.y+8.*p.x);
        base=dye*(.932+.053*front+.061*sculpt*sin(ring));
        base+=sun*.062*soft+back*(.093+.093*velvet);
      }else if(kind<9.5){
        // Keep the pupil dark underneath the moist reflection.
        base=mix(dye,paint,.391)*.971;
        base+=blue*(.042*strip+.065*velvet)+sun*(.044*soft+.381*hard*hard);
      }else if(kind==10.){
        // Toughened plastic on the safety helmets. Keep the shell colour
        // in shadow and let the sky roll across its curved upper surface.
        float roll=smoothstep(-.3,.55,horizon);
        vec3 satin=mix(sun,blue,sky*.64);
        base=dye*(.80+.114*front+.052*roll)+paint*sun*.053*bounce;
        base+=satin*(.103*soft+.158*hard+.079*strip+.064*gleam+.154*velvet)*(.922+.078*rough);
        base+=back*(.079+.13*lip);
      }else if(kind<15.5){
        // Printed ink sits just proud of the warm face.
        base=mix(dye,paint,.73)+sun*(.03*soft+.044*hard);
        base+=blue*.017*velvet;
      }else{
        float lock=sin(33.*p.x+5.*sin(8.*p.y));
        float silk=1.-smoothstep(.046,.335,abs(horizon+.042*lock-.38));
        base=dye*(.898+.094*front+.058*lock*sculpt);
        base+=back*(.063+.151*velvet)+mix(blue,paint,.61)*(.116*silk*front+.14*soft);
        float flyaway=sin(181.*p.x+8.*lock+55.*p.y)*sin(129.*p.x+15.*p.y);
        base*=1.+.082*fine*flyaway;
        base+=sun*(.027*hard+.052*silk*rim);
      }
    }else if(kind>16.5){
      // A street is normally seen from further away than a portrait.
      // Lose the fine grain first. Broad reflections follow the orbit.
      float detail=1.-smoothstep(6.,18.,length(view));
      float wash=sin(13.7*p.x+8.3*p.y)*sin(16.3*p.y-5.1*p.x);
      if(kind<17.5){
        // Sun-warmed stucco. Irregular patches of lime and sand.
        base*=1.038+.028*wash+.037*detail*sin(79.*p.y+6.*wash)*sin(118.*p.x);
        base+=sun*.034*soft;
      }else if(kind<18.5){
        // Recessed glazing, dark inside and blue daylight on the surface.
        float cloud=smoothstep(-.38,.68,horizon+.17*wash+.3*sin(4.2*p.y));
        float band=abs(fract(.85*p.x-.69*p.y+.14*reflection.x)-.5);
        float streak=1.-smoothstep(.038,.095,band);
        base=base*mix(.72,.96,cloud)+blue*(.178*cloud+.127*velvet+.124*strip);
        base+=blue*(.077*streak*detail+.093*gleam)+sun*(.106*soft+.466*hard);
        // Office panes have a darker interior behind the reflective glass.
        // Keep their banding aligned with the facade as the camera moves.
        float interior=smoothstep(.11,.28,abs(fract(p.y*2.4)-.5));
        base*=.95+.082*interior;
      }else if(kind<19.5){
        // Rounded clay pan tiles with a staggered lap at the foot.
        float row=p.y*6.;
        float roll=sin(55.*p.x+.37*floor(row));
        float edge=abs(fract(row+.041*roll)-.5);
        float lip=smoothstep(.405,.499,edge);
        base*=1.+.038*wash+detail*(.113*roll-.206*lip);
        base+=sun*(.087*soft+.072*hard+.039*detail*max(0.,roll));
      }else if(kind<20.5){
        float rib=1.-smoothstep(.025,.104,abs(fract(6.4*p.x)-.5));
        base=base*(.945+detail*(.13*rib+.029*wash))+blue*(.047*sky+.056*strip);
        base+=sun*(.121*soft+.203*hard);
      }else if(kind<21.5){
        float row=p.y*7.5;
        vec2 joint=abs(fract(vec2(p.x*3.8+.5*mod(floor(row),2.),row))-.5);
        float mortar=smoothstep(.429,.491,max(joint.x,joint.y));
        base*=1.+.056*wash-.148*detail*mortar;
        base+=sun*(.042*soft+.054*detail*mortar);
      }else if(kind<23.5){
        float bark=step(22.5,kind);
        float f=p.x*49.+2.7*sin(6.*p.y+7.*p.x)+.85*wash;
        float grainLine=sin(f)+.37*sin(3.4*f+17.*p.y);
        base*=1.+.054*wash+detail*(.073+.039*bark)*grainLine;
        base+=sun*(.071-.047*bark)*soft;
      }else if(kind<24.5){
        // Skylight tints the exposed leaves chartreuse while a cooler
        // coloured underside keeps separated sprays legible in shade.
        base*=vec3(.891,.934,.927)+vec3(.148,.052,.014)*lift+
          .078*wash+.038*detail*sin(p.x*74.+wash)*sin(86.*p.y);
        float through=max(0.,-dot(V,keyLight.xyz));
        base+=paint*(.106*bounce+.067*warm+.061*velvet)+sun*(.036*soft+.014*hard);
        base+=paint*vec3(.36,.422,.137)*through*through*direct*(.35+.65*abs(key));
      }else if(kind<25.5){
        float fault=sin(44.*p.y+13.*p.x+1.65*wash);
        base*=.983+.084*wash+detail*(.084*fault+.062*sin(118.*p.x)*sin(87.*p.y));
        base+=blue*(.041*soft+.053*hard);
      }else if(kind<26.5){
        base*=.849+.13*sky+.057*wash;
        base+=mix(paint,sun,.58)*(.197*strip+.212*soft+.484*hard)+blue*.081*velvet;
      }else if(kind<27.5){
        float weave=sin(89.*p.x)*sin(99.*p.y);
        base*=1.+.125*detail*weave+.034*wash;
        base+=sun*.053*soft;
      }else if(kind<28.5){
        base*=.953+.106*wash+.083*detail*sin(71.*p.x+wash)*sin(66.*p.y);
      }else if(kind<29.5){
        base*=1.+.031*wash;
        base+=blue*(.102*strip+.074*velvet)+sun*(.106*soft+.308*hard);
      }else{
        base*=.934+.08*wash;
        base+=blue*(.16*sky+.12*strip+.086*velvet)+sun*(.21*soft+.37*hard);
      }
    }else if(kind<1.5){
      // Skin. Warm light travels through the cheek beyond the terminator.
      float wrap=smoothstep(-.54,.04,key)*(1.-smoothstep(.04,.68,key));
      base+=paint*(vec3(.153,.054,.014)*wrap*direct+.031)+sun*(.046*soft+.021*hard);
    }else if(kind<2.5){
      float fold=sin(20.*p.x+13.*p.y)*sin(32.*p.y-15.*p.x);
      base*=woven(p,fine,fold)*(.978+.032*fold*closeup);
      base+=mix(paint,blue,.56)*(velvet*.108+.022*soft+.033*kick);
    }else if(kind<3.5){
      float nap=sin(155.*p.x+sin(83.*p.y))*sin(171.*p.y+17.*p.x);
      base=base*(1.+.037*nap*closeup)+sun*(.131*soft+.076*hard+.03*rim);
    }else if(kind<4.5){
      // Distinct horizon, key softbox and return edge on polished metal.
      vec3 mirror=mix(vec3(.251,.258,.303),vec3(.932,1.052,1.224),sky);
      mirror+=vec3(.457,.238,.085)*smoothstep(.33,.83,-horizon);
      float horizonBand=1.-smoothstep(.0,.076+.15*rough,abs(horizon+.138));
      mirror*=1.-.26*horizonBand;
      base=(base*.346+paint*mirror*.735)*tooling(p,fine);
      base+=(paint*.56+vec3(.44))*(blue*(.259*strip+.118*gleam+.172*rim)+sun*(.154*soft+.823*hard));
    }else if(kind<5.5){
      float growth=p.x*67.+2.4*sin(p.y*8.+p.x*9.)+.71*sin(p.x*23.+p.y*16.);
      base*=1.+(.062*sin(growth)+.027*sin(3.*growth))*closeup;
      base+=sun*.061*soft;
    }else if(kind<7.5||kind>15.5){
      float plumage=kind>6.5&&kind<7.5?1.:0.;
      float lock=sin(36.*p.x+7.*p.y)+.37*sin(36.*p.y);
      float strand=sin(177.*p.x+lock*3.4+p.y*(24.+plumage*52.));
      base*=1.+closeup*.037*lock+fine*.081*strand;
      base+=mix(paint,blue,.43)*(velvet*.181+.089*soft+plumage*.09*hard);
      if(kind>15.5)base+=blue*.125*soft;
    }else if(kind<10.5){
      // Scales, wet eyes and glass. Glints move independently of the iris.
      float water=kind>8.5&&kind<9.5?1.:0.;
      if(kind<8.5){
        vec2 cell=p*vec2(19.,28.);
        cell.x+=.5*mod(floor(cell.y),2.);
        float edge=abs(fract(cell.y)-.856+1.6*pow(abs(fract(cell.x)-.5),2.));
        base+=paint*.111*closeup*(1.-smoothstep(.024,.151,edge));
      }
      if(kind>9.5){
        // A jewel has a bright exit face on the opposite side of the
        // key light and a band of colour at the change of facet.
        float cut=smoothstep(.12,.58,-key)*(.56+.44*lift);
        base+=paint*(.316*bounce+.103*gleam-.158*sky+.184*cut)+blue*.117*strip;
        base+=mix(paint,sun,.48)*(.063*rim+.14*cut*direct);
      }
      base+=blue*((.066+.095*water)*strip+.085*velvet)+sun*(.081*soft+.391*hard+.449*hard*hard*hard);
    }else if(kind<11.5){
      base+=sun*(.067*soft+.157*hard)+blue*.044*strip;
    }else if(kind<12.5){
      float fleck=sin(86.*p.x+sin(113.*p.y))*sin(135.*p.y-39.*p.x);
      base*=1.+.067*closeup*fleck;
    }else if(kind<13.5){
      base+=paint*(.123*bounce+.103*warm)+sun*(.077*soft+.087*hard);
    }else if(kind<14.5){
      base+=paint*.073+sun*.018*soft;
    }
    // A lit wick stays warm even when the cage faces away from the sun.
    // Preserve the ruby ends of the glass. The night pass lifts it further.
    if(abs(grain.z-42.)<.5)base=max(base,paint*vec3(1.23,1.056,.784)+vec3(.13,.045,0.));
    float fresnel=.039+.961*velvet*velvet*(1.-facing);
    float coat=sheet*(.24+.76*rough);
    base*=1.-.136*coat;
    base+=coat*(blue*(fresnel*(.107+.376*sky)+.099*strip)+sun*(.161*soft+.361*hard));
    return base;
  }
`;
