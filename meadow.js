// Positions in metres. Z points down the winding path, Y points up.
window.Meadow = (() => {
  const {sin, cos, min, max, abs, floor} = Math;
  const mix = (a,b,x) => a+(b-a)*x;
  function fade(a,b,v) {
    const x=max(0,min(1,(v-a)/(b-a)));
    return x*x*(3-2*x);
  }
  // Smooth cubic position and velocity through the recorded camera beats.
  function interpolate(keys, t) {
    const n=keys.length-1;
    if (t<=keys[0][0]) return keys[0].slice(1);
    if (t>=keys[n][0]) return keys[n].slice(1);
    let i=0;
    while (keys[i+1][0]<t) i++;
    const a=keys[max(0,i-1)], b=keys[i], c=keys[i+1], d=keys[min(n,i+2)];
    const dt=c[0]-b[0], x=(t-b[0])/dt;
    return b.slice(1).map((v,k) => {
      const j=k+1;
      const l=i ? (c[j]-a[j])/(c[0]-a[0]) : 0;
      const r=i<n-1 ? (d[j]-v)/(d[0]-b[0]) : 0;
      return mix(v,c[j],x*x*(3-2*x))+dt*x*(1-x)*(l*(1-x)-r*x);
    });
  }
  // time, x, eye level, z, pan angle, sky fraction, bank
  const shots = [
    [0, -11.8, 12.7,-21.8,.83,.175,-.024],
    [.85,-10.7,10.8,-19.9,.75,.18,-.012],
    [1.85,-6.2,5.6,-12.4,.47,.214,.014],
    [2.85,-1.48,2.36,-5.25,.18,.268,.019],
    [3.65,-.27,1.47,-1.55,.073,.428,.012],
    [4.13,-.14,1.38,-.26,.009,.438,.001],
    [5.1,-.22,1.43,1.36,-.048,.358,.014],
    [6.1,-.46,1.61,2.64,.026,.253,.021],
    [7.25,-.17,1.53,3.81,.20,.304,.001],
    [8.1,.38,1.46,4.38,.24,.38,-.022],
    [9.45,.72,1.46,5.36,.022,.421,-.013],
    [10.45,.68,1.5,6.73,-.135,.396,.001],
    [11.95,.41,1.56,8.33,-.216,.314,.011],
    [13.35,.08,1.47,9.52,-.079,.392,-.011],
    [14.87,0,1.408,10,0,.474,0],
    [16.15,0,1.4,10,0,.531,0],
    [19,0,1.4,10,0,.536,0]
  ];
  function camera(t,w,h,dx=0,dy=0) {
    let [x,y,z,pan,hz,bank]=interpolate(shots,t);
    const far=1-fade(1.3,3.65,t);
    const focal=min(h*(.946-.162*far),w*(1.265-.13*far));
    // On tall displays leave more space between the horizon and foreground.
    const scale=max(1,h*(.8-.155*far)/focal);
    const bob=sin(t*1.63)*.007;
    return {
      eye:[x+dx*.043,y+dy*.019+bob,z],
      view:[cos(pan),sin(pan),hz+dy*.012,bank],
      lens:[focal/w,focal/h,scale,t],
      sky:[w/h,fade(5.25,8.6,t),fade(10.02,13.7,t),far]
    };
  }
  function plantGarden() {
    let seed=193732;
    const rand=()=>(seed=Math.imul(1664525,seed)+1013904223|0, (seed>>>0)/4294967296);
    const pick=a=>a[floor(rand()*a.length)];
    const field=[], herbs=[], stems=[];
    const bed=[0,0,1,2,3,4,5,5,6,7,8,9,10,11,12,13,14,15];
    const bunches=[10,4,14,8,0,13,5,12,1,6,2,7,15,9,11,3];
    const path=z=> .44*sin(z*1.29)-.23*sin(.42*z)+.2;
    // Each tile stores interleaved [x,y,z,diameter, species, rotation, phase, tilt].
    // Dense little groups of one colour blend into mixed beds between them.
    function flower(list,x,y,z,w,id,angle,tilt) {
      list.push(x,y,z,w,id,angle,rand()*6.283,tilt);
    }
    const hero=[];
    const place=(x,y,z,w,id,angle=0,squash=.93)=>flower(hero,x,y,z,w,id,angle,squash);
    // Carefully arrange the final bouquet so the silhouettes frame the lettering.
    place(-.35,1.125,11.58,.546,1,-.19);
    place(-.044,.964,11.63,.403,1,.32);
    place(.349,1.026,11.71,.531,1,-.065);
    place(-.606,1.015,11.56,.485,3,-.13);
    place(.484,.8,11.36,.457,14,.08);
    place(.206,.841,11.15,.427,3,-.17);
    place(-.816,1.04,11.55,.44,2,-.03);
    place(.11,1.124,12.02,.272,6,-.14);
    place(-.41,1.105,12.18,.6,14,-.18);
    place(.78,1.20,12.17,.427,7,-.22);
    place(.05,1.09,11.87,.17,13,.11);
    for (let i=0; i<25; i++) {
      place(rand()*4.2-2.1,1.06+rand()*.24,12.5+rand()*2.45,.18+rand()*.27,
            pick([7,5,11,15,5,5,10,13]),rand()-.5);
    }
    place(-.59,1.1,1.15,.48,0,-.3);
    place(.31,1.03,1.37,.403,4,.15);
    place(-.18,1.13,1.96,.29,4,-.1);
    place(.53,1.16,2.26,.36,6,-.1);
    place(-.82,1.15,3.94,.46,6,.13);
    place(.077,1.04,4.54,.47,2,-.16);
    place(.31,1.11,4.84,.4,2,.22);
    place(.86,1.02,5.5,.424,7,-.26);
    place(.41,1.1,6.93,.475,8,.34);
    place(1.32,1.112,7.15,.43,1,.14);
    place(.19,1.106,8.18,.48,0,.03);
    place(-.49,1.08,9.46,.4,3,-.12);
    place(.85,1.07,9.87,.44,1,.23);
    function closeToHero(x,z) {
      for (let i=0;i<hero.length;i+=8)
        if ((x-hero[i])**2+(z-hero[i+2])**2<.095) return true;
      return false;
    }
    const tile=(x,z,a)=>({x,z,items:new Float32Array(a)});
    // Keep the original seed order in the center. Extra rows cover wide screens.
    const rows=[];
    for(let z=-24;z<72;z+=4) rows.push(z);
    for(let z=-28;z>=-68;z-=4) rows.push(z);
    for(const Z of rows) for(let X=-60;X<72;X+=4) {
      const local=Z<20 && Z>=-12 && X>=-16 && X<16;
      const a=[],g=[],s=[];
      const density=local? 118 : 86;
      for(let k=0;k<density;k++) {
        let x=X+4*rand(), z=Z+4*rand();
        const dist=abs(x-path(z));
        if(local && abs(x)<3 && z>-3 && z<14) {
          if (z>=9.35 && z<12.6 && abs(x)<1.02) continue;
          if (dist<.38 && z<10 && rand()<.94) continue;
          if (closeToHero(x,z)) continue;
        }
        const u=x+.9*sin(z*.82)+.5*sin(x*1.47);
        const v=z+.8*cos(x*.6)+.3*sin(z*2.11);
        const patch=sin(.85*u+.42*v)+cos(.52*v-.72*u)+.42*sin(v*1.53);
        if (patch<-1.2 && rand()<.76) continue;
        let id=pick(bed);
        if (rand() < (local ? .47 : .78)) {
          const key=floor(u/2.85)+459*floor(v/3.2);
          id=bunches[floor(abs(sin(key*34.162)*1649.483))%16];
        }
        const height=.745+rand()*.453+.092*sin(.84*x+z*2.18);
        const size=(.22+rand()*.182)*([13,9,5,12,15].includes(id) ? .74 : 1);
        flower(a,x,height,z,size,id,(rand()-.5)*1.12,.71+rand()*.29);
      }
      if(local) for(let i=0;i<hero.length;i+=8) {
        if(hero[i]>=X&&hero[i]<X+4&&hero[i+2]>=Z&&hero[i+2]<Z+4)
          a.push(...hero.slice(i,i+8));
      }
      // Only the near field needs individual tufts and leaves.
      if(abs(X)<36 && Z<36 && Z>=-44) {
        for(let i=0;i<a.length;i+=8) {
          s.push(a[i],a[i+1],a[i+2],.38+rand()*.37,rand()<.73?2:3,0,a[i+6],1);
        }
        for(let i=0;i<84;i++) {
          const x=X+4*rand(), z=Z+4*rand();
          g.push(x,.52+rand()*.4,z,.55+rand()*.5,rand()<.5?0:1,0,rand()*6.28,1);
        }
      }
      if(a.length) field.push(tile(X+2,Z+2,a));
      if(g.length) herbs.push(tile(X+2,Z+2,g));
      if(s.length) stems.push(tile(X+2,Z+2,s));
    }
    return {field,herbs,stems};
  }

  const fullScreen=`#version 300 es
  out vec2 uv;
  void main() {
    vec2 p=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
    gl_Position=vec4(p*2.-1.,0.,1.);
    uv=vec2(p.x,1.-p.y);
  }`;
  const atmosphere=`
    uniform vec3 eye;
    uniform vec4 view, lens, sky;
    vec3 mist() {
      return mix(mix(vec3(1.,.754,.518),vec3(.98,.4,.248),sky.y),
                 vec3(.315,.322,.45),sky.z);
    }
    float haze(float dist) {
      return min(.997,1.-exp(-pow(dist*(.022+.01*sky.w),1.67)));
    }
    float hash(vec2 p) {
      vec3 p3=fract(vec3(p.xyx)*.1031);
      p3 += dot(p3,p3.yzx+33.33);
      return fract((p3.x+p3.y)*p3.z);
    }
    float noise(vec2 p) {
      vec2 i=floor(p),f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                 mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
    }
  `;
  const background=`#version 300 es
  precision highp float;
  in vec2 uv;
  out vec4 color;
  ${atmosphere}
  void main() {
    float time=lens.w;
    vec2 d=vec2(uv.x-.5,uv.y-view.z-(uv.x-.5)*view.w*sky.x);
    float alt=clamp(-d.y/view.z,0.,1.);
    vec3 honey=mix(mist(),vec3(.851,.594,.409),sky.w);
    vec3 peach=mix(vec3(1.,.749,.477),vec3(.79,.52,.473),smoothstep(0.,.97,alt));
    peach=mix(peach,vec3(.316,.23,.25),smoothstep(.6,1.47,alt));
    vec3 sunset=mix(vec3(1.,.339,.158),vec3(.815,.254,.353),smoothstep(0.,.67,alt));
    sunset=mix(sunset,vec3(.307,.127,.258),smoothstep(.36,1.07,alt));
    vec3 night=mix(vec3(.305,.312,.44),vec3(.069,.077,.164),pow(alt,1.35));
    vec3 c=mix(mix(peach,sunset,sky.y),night,sky.z);
    c=mix(c,honey,sky.w*.47);
    c=mix(honey,c,smoothstep(0.,.46,alt));
    c*=1.-sky.w*.43*smoothstep(.14,1.,alt);
    vec2 skyPos=vec2(uv.x*sky.x+view.y*.86,d.y);
    vec2 puff=skyPos*vec2(3.,13.)+vec2(.016*time,0.);
    float wisps=noise(puff)*.55+.3*noise(puff*2.15)+.15*noise(puff*4.5);
    c+=(wisps-.5)*mix(.106,.04,sky.z)*vec3(1.,.95,.88)*smoothstep(.0,.19,alt);
    float sun=length(vec2((uv.x-.08+view.y*1.4)*sky.x,d.y+.102-.075*sky.y));
    c+=vec3(1.,.783,.392)*(.27*exp(-sun*4.7)+.57*exp(-sun*19.))*(1.-sky.y)*smoothstep(.0,.24,alt);
    vec2 moon=vec2(mix(1.09,.80,smoothstep(9.95,14.8,time)),
                   view.z-mix(.124,.365,smoothstep(10.55,15.3,time)));
    float radius=.049*min(sky.x,.95);
    float m=length((uv-moon)*vec2(sky.x,1.))/radius;
    float rise=smoothstep(10.16,11.36,time);
    c+=vec3(.59,.654,.82)*(.62*exp(-m*.89)+.195*exp(-m*.22))*rise;
    c=mix(c,vec3(1.,.993,.947)+.034*noise(skyPos*339.),rise*(1.-smoothstep(.965,1.037,m)));
    // Sparse fixed stars behind the mobile fireflies.
    vec2 p=skyPos*58.;
    vec2 q=floor(p);
    float r=hash(q);
    float star=length(fract(p)-.15-.7*vec2(hash(q+81.4),hash(q+17.)));
    float shine=exp(-star*32.)+.25*exp(-star*9.);
    c+=shine*step(.89,r)*sky.z*(.55+.44*sin(4.*time+r*690.));

    if (d.y>0.) {
      float dist=(eye.y-.47)*lens.y*lens.z/d.y;
      vec2 point=eye.xz+dist*vec2(view.y+view.x*d.x/lens.x,view.x-view.y*d.x/lens.x);
      float meadow=.27*noise(point*.76)+.22*noise(point*4.8)+.24*noise(point*21.)+.27*noise(point*66.);
      vec3 base=mix(vec3(.015,.042,.012),vec3(.229,.325,.078),meadow);
      base*=mix(vec3(1.),vec3(.27,.3,.52),sky.z);
      float aerial=mix(.34,.84,sky.w);
      c=mix(base,honey,haze(max(0.,dist-10.*sky.w))*aerial);
      c=mix(c,honey,smoothstep(48.,92.,dist));
    }
    float vignette=dot(uv-.5,uv-.5);
    color=vec4(c*(1.-.43*vignette)+(hash(gl_FragCoord.xy)-.5)*.014,1.);
  }`;

  const vertex=`#version 300 es
  precision highp float;
  layout(location=0) in vec4 root;
  layout(location=1) in vec4 details;
  ${atmosphere}
  out vec2 tex;
  out vec2 local;
  flat out vec4 info;
  flat out float distanceZ;
  uniform float plant;
  void main() {
    float t=lens.w;
    vec2 p=vec2(gl_VertexID%2,gl_VertexID/2);
    local=p;
    vec2 q=p-.5;
    float id=details.x;
    float phase=details.z;
    vec2 at=root.xz-eye.xz;
    float dz=dot(at,view.yx), side=dot(at,vec2(view.x,-view.y));
    float y=root.y;
    float wind=(sin(t*1.73+root.x*1.4+root.z*.75)+.35*sin(t*2.51+phase))*.032;
    float width=root.w;
    float clipZ=plant==0. ? 62. : (id<1.5 ? 16. : 11.);
    float taper=1.-smoothstep(clipZ*.53,clipZ-2.9,dz);
    if (plant==0.) width*=mix(.43,1.,taper);
    else if (id<1.5) y*=mix(.86,1.,taper);
    else width*=taper;
    float angle=details.y+wind*1.9;
    float fog=haze(max(0.,dz-9.*sky.w));
    if (plant==0.) {
      // Flower discs face the viewer with a small tilt and independent sway.
      float c=cos(angle),s=sin(angle);
      vec2 size=vec2(width,width*details.w);
      vec2 rot=mat2(c,s,-s,c)*(size*q);
      side+=wind*y+rot.x;
      y-=rot.y/lens.z;
      tex=(clamp(p,.002,.998)+vec2(mod(id,4.),floor(id*.25)))*.25;
    } else {
      float longGrass=1.-step(1.5,id);
      y*=1.045*(1.-p.y);
      side+=q.x*width+wind*y*(1.+longGrass*1.85);
      dz+=longGrass*.13+.013;
      tex=(clamp(p,.002,.998)+vec2(mod(id,2.),floor(id*.5)))*.5;
    }
    distanceZ=dz;
    float projectedY=(eye.y-y)*lens.z;

    float distanceToEye=dz+max(0.,eye.y-root.y)*.14*sky.w;
    float X=side*lens.x;
    float Y=(.5-view.z)*distanceToEye-projectedY*lens.y-
            X*view.w*sky.x;
    float near=.095, far=106.;
    gl_Position=vec4(2.*X,2.*Y,distanceToEye*(far+near)/(far-near)-2.*far*near/(far-near),distanceToEye);
    if(dz<.165 || dz>clipZ || side>1.5+dz*.6/lens.x || side< -1.5-dz*.6/lens.x)
      gl_Position=vec4(2.,2.,2.,1.);
    info=vec4(id,phase,root.y,fog);
  }`;
  const fragment=`#version 300 es
  precision highp float;
  in vec2 tex, local;
  flat in vec4 info;
  flat in float distanceZ;
  out vec4 color;
  uniform sampler2D sheet;
  uniform float plant;
  ${atmosphere}
  void main() {
    vec4 sample1=texture(sheet,tex,-.38);
    float coverage=sample1.a;
    float id=info.x,phase=info.y;
    float dist=distanceZ;
    float seed=fract(phase*3.452);
    float night=smoothstep(10.34+1.02*seed,11.57+.64*seed,lens.w);
    float threshold=mix(.36,.155,smoothstep(4.,18.,dist));
    if(coverage<threshold) discard;
    vec3 rgb=sample1.rgb;
    float light=.93+.1*sin(phase)+.05*cos(2.*phase);
    vec3 c;
    if(plant>0.) {
      float grass=1.-step(1.5,id);
      float power=mix(.55,1.,smoothstep(.0,.68,1.-local.y));
      c=rgb*power*light*vec3(.799,.933,.85);
      c*=mix(vec3(1.),vec3(.277,.325,.54),night);
      c+=night*vec3(.017,.023,.039);
      c*=1.-grass*.16;
      c*=1.-.43*sky.w;
      c=mix(c,vec3(.115,.179,.046),grass*sky.w*smoothstep(8.,16.,dist));
      c+=vec3(.016,.019,.028)*night;
    } else {
      vec3 day=rgb*light*mix(vec3(1.09,1.05,1.),vec3(.976,.798,.81),sky.y);
      // Petal highlights take on an iridescent, luminous rim at dusk.
      vec3 blur=textureLod(sheet,tex,3.25).rgb;
      float peak=max(max(rgb.r,rgb.g),rgb.b);
      float depth=max(max(blur.r,blur.g),blur.b);
      float detail=clamp((peak-depth)*3.2,0.,1.);
      float sheen=smoothstep(.56,1.,peak);
      float edge=1.-textureLod(sheet,tex,2.85).a;
      float rim=.84*detail+.68*edge+.27*sheen*sheen;
      float pulse=.89+.11*sin(phase+lens.w*2.13);
      vec3 tint=mix(vec3(.97,.42,.69),vec3(.55,.81,1.),smoothstep(.31,.71,rgb.b+rgb.g*.36));
      vec3 neon=pow(rgb,vec3(1.34))*vec3(1.12,1.06,1.285);
      neon.b+=.17*rgb.r;
      neon+=pulse*rim*(tint+.61*rim)*(.18+peak*.71);
      neon+=.27*sheen*vec3(.45,.14,.24)*peak;
      if (id==1.) neon+=vec3(.22,.05,.063)*peak;
      neon*=mix(1.,.53,smoothstep(3.2,16.,dist));
      c=mix(day,neon,night);
      c*=1.-.15*sky.w;
      c*=mix(.89,1.03,smoothstep(.0,.74,1.-local.y));
    }
    float fog=info.w;
    vec3 air=mix(mist(),vec3(.852,.585,.427),sky.w);
    c=mix(c,air,fog*mix(.77,.96,sky.w));
    color=vec4(c,1.);
  }`;
  // A low-frequency pass on the full scene gives bright petals a soft halo.
  const composite=`#version 300 es
  precision highp float;
  uniform sampler2D frame;
  uniform vec4 lens, sky;
  uniform vec2 pixel;
  in vec2 uv;
  out vec4 color;
  vec3 glow(vec3 sample1) {
    float light=max(sample1.r,max(sample1.g,sample1.b));
    return sample1 * smoothstep(.41,.95,light);
  }
  void main() {
    vec2 coord=vec2(uv.x,1.-uv.y);
    vec3 c=textureLod(frame,coord,0.).rgb;
    float amount=smoothstep(10.62,12.23,lens.w);
    if(amount>0.) {
      vec3 small=glow(textureLod(frame,coord,2.32).rgb);
      vec3 large=glow(textureLod(frame,coord,4.07).rgb);
      vec3 gleam=glow(textureLod(frame,coord+pixel*vec2(1.,3.),1.93).rgb);
      c+=amount*(small*.185+large*.29+gleam*.06)*vec3(.98,.94,1.1)*(1.-c*.73);
    }
    vec2 radius=uv-.5;
    float vignette=clamp(1.-.58*dot(radius,radius),.66,1.);
    c*=mix(vignette,1.,.38);
    color=vec4(c,1.);
  }`;
  function layers(garden,cam) {
    // Reject off-camera tiles and visit nearby patches first for the depth test.
    const [x,y,z]=cam.eye, [c,s]=cam.view;
    const w=cam.lens[0];
    function visible(data,limit) {
      const active=[];
      for (const tile of data) {
        const a=tile.x-x, b=tile.z-z;
        const center=a*s+b*c;
        if (center>limit || center< -3 || abs(a*c-b*s)>4.1+(center+3)*.5/w) continue;
        tile.dist=center;
        active.push(tile);
      }
      active.sort((a,b)=>a.dist-b.dist);
      const total=active.reduce((n,tile)=>n+tile.items.length,0);
      const out=new Float32Array(total);
      let offset=0;
      for(const tile of active) {
        out.set(tile.items,offset);
        offset+=tile.items.length;
      }
      return out;
    }
    return [
      {data:visible(garden.field,62),sheet:'blooms.webp',plant:0},
      {data:visible(garden.stems,11),sheet:'foliage.webp',plant:1},
      {data:visible(garden.herbs,16),sheet:'foliage.webp',plant:1}
    ];
  }
  return {camera, plantGarden, layers, fullScreen, background, vertex, fragment, composite, fade};
})();
