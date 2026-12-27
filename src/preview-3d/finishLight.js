// Surface detail in object space. The reflected studio sky is intentionally
// broad so it reads on hand-sized metal, even with a low sun or a small phone.
// UVs come from each part's *local* mesh. No screen-space noise or texture IO.
export const finishVertex=`
  varying mediump vec3 grain;
  void unpackPaint(){
    if(colour.a<.5){
      paint=colour.rgb;
      grain=vec3(position.x+.547*position.z,position.y-.379*position.z,floor(.5+255.*colour.a));
    }else{
      vec3 code=floor(colour.rgb*.5+.0625);
      paint=colour.rgb-2.*code;
      grain=vec3((code.xy-512.)/144.,code.z);
    }
  }
`;
export const finishFragment=`
  varying mediump vec3 grain;
  vec3 portraitLight(vec3 N,vec3 V,float key,float spec,float facing,float rim){
    float kind=grain.z;
    float front=smoothstep(-.49,.95,key);
    float lift=max(0.,N.y), bounce=max(0.,-N.y);
    float velvet=(1.-facing)*(1.-facing);
    float soft=pow(spec,13.);
    float hard=soft*soft*soft*soft;
    float kick=smoothstep(.27,1.,dot(N,vec3(.61,.48,-.63)));
    vec3 reflection=reflect(-V,N);
    float horizon=reflection.y+.12*reflection.x;
    float sky=smoothstep(-.21,.32,horizon);
    float strip=1.-smoothstep(.018,.17,abs(horizon-.34-.08*reflection.z));
    float gleam=1.-smoothstep(.04,.21,abs(reflection.x+.54*reflection.y-.52));
    float warm=max(0.,.33-key*key*2.);
    vec3 sun=vec3(1.,.909,.73);
    vec3 blue=vec3(.68,.842,1.);
    vec3 base=paint*(vec3(.517,.556,.658)+blue*.121*lift+vec3(.528,.46,.342)*front+
      vec3(.186,.092,.047)*bounce+.084*max(0.,key));
    base+=blue*kick*(.103+.176*velvet)+sun*.057*rim;
    // Fade fine patterning beyond arm's length. Orthographic galleries
    // have a unit view vector. Distant crowds only need the broad shading.
    float closeup=1.-smoothstep(3.5,10.4,length(view));
    vec2 p=grain.xy;
    if(kind<1.5){
      // Skin. Warm light travels through the cheek beyond the terminator.
      base+=paint*(vec3(.129,.054,.018)*warm+.046)+sun*(.056*soft+.021*hard);
    }else if(kind<2.5){
      float weave=sin(221.*p.x+27.*p.y)*sin(206.*p.y-24.*p.x);
      base*=1.+.027*weave*closeup;
      base+=blue*(velvet*.087+.027*soft);
    }else if(kind<3.5){
      float nap=sin(155.*p.x+sin(83.*p.y))*sin(171.*p.y+17.*p.x);
      base=base*(1.+.037*nap*closeup)+sun*(.131*soft+.076*hard+.03*rim);
    }else if(kind<4.5){
      // Distinct horizon, key softbox and return edge on polished metal.
      vec3 mirror=mix(vec3(.317,.279,.314),vec3(.923,1.06,1.24),sky);
      mirror+=vec3(.457,.238,.085)*smoothstep(.33,.83,-horizon);
      base=base*.409+paint*mirror*.681;
      base+=(paint*.48+vec3(.52))*(blue*(.278*strip+.103*gleam+.128*rim)+sun*(.182*soft+.673*hard));
    }else if(kind<5.5){
      float growth=p.x*67.+2.4*sin(p.y*8.+p.x*9.)+.71*sin(p.x*23.+p.y*16.);
      base*=1.+(.062*sin(growth)+.027*sin(3.*growth))*closeup;
      base+=sun*.061*soft;
    }else if(kind<7.5||kind>15.5){
      float plumage=kind>6.5&&kind<7.5?1.:0.;
      float lock=sin(36.*p.x+7.*p.y)+.37*sin(36.*p.y);
      float strand=sin(177.*p.x+lock*3.4+p.y*(24.+plumage*52.));
      base*=1.+closeup*(.032*lock+.044*strand);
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
      if(kind>9.5)base+=paint*(.32*bounce+.098*gleam-.18*sky)+blue*.069*strip;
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
    return base;
  }
`;
