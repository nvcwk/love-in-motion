// The final motes settle into a small pixel portrait. All coordinates are in
// the kitten's logical pixel grid, independent of viewport and device scale.
window.createCat = (image, blooms) => {
  const N = image.naturalWidth || image.width;
  const { sin, cos, min, max, floor, PI } = Math;
  const { fade } = Meadow;
  const start = 18.27;
  function surface(n) {
    const c = document.createElement('canvas');
    c.width = c.height = n;
    return c;
  }
  const sprite = surface(N);
  const pen = sprite.getContext('2d');
  pen.drawImage(image, 0, 0, N, N);
  const pixels = pen.getImageData(0, 0, N, N);
  const rgba = pixels.data;
  const mask = new Uint8ClampedArray(rgba.length);
  const sparks = [], rim = [];
  let seed = 24881;
  function random() {
    seed = Math.imul(1664525, seed) + 1013904223 | 0;
    return (seed >>> 0) / 4294967296;
  }

  // One arrival time per pixel, shared by the travelling light and the
  // resulting portrait. A few longer paths come down from the lettering.
  const arrival = new Float32Array(N*N);
  for (let i=0; i<N*N; ++i) {
    const a = rgba[i*4+3];
    if(a<32) continue;
    const x=i%N, y=floor(i/N);
    const phase=random()*2*PI;
    const land=.54+.77*(1-y/N)+.11*sin(x*.14)+random()*.28;
    arrival[i]=land;
    mask[i*4+3]=a;
    if(a>132 && (x*17+y*7)%4===0 &&
       [i-1,i+1,i-N,i+N].some(j=>(rgba[4*j+3]||0)<108)) {
      rim.push({x:x+.5,y:y+.5,phase});
    }
    if(random()>.146) continue;
    const side=random()<.5?-1:1;
    const radius=17+random()*56;
    sparks.push({
      x, y, land, phase, duration:.37+random()*.45,
      dx:side*radius, dy:(random()-.67)*105,
      arc:side*(7+random()*19), size:.28+random()**3*.72
    });
  }
  const flickers=Array.from({length:42},()=>({
    angle:random()*2*PI, dist:random()*13, time:random()*7, size:.26+random()*.58
  }));
  const tile = surface(48), brush = tile.getContext('2d');
  const gleam = brush.createRadialGradient(24,24,0,24,24,24);
  gleam.addColorStop(0,'#ffffff');
  gleam.addColorStop(.14,'#fffbd9');
  gleam.addColorStop(.25,'#ffe9acbd');
  gleam.addColorStop(.45,'#ffb4904d');
  gleam.addColorStop(1,'#ff7fa500');
  brush.fillStyle=gleam;
  brush.fillRect(0,0,48,48);
  let lastFrame=-1;
  function reveal(age) {
    const frame=min(120,floor(age*60));
    if(frame===lastFrame) return;
    lastFrame=frame;
    for(let i=0;i<arrival.length;i++) {
      if(!mask[i*4+3]) {
        rgba[i*4+3]=0;
        continue;
      }
      const progress=age-arrival[i];
      rgba[i*4+3]=mask[i*4+3]*fade(-.1,.11,progress);
    }
    pen.putImageData(pixels,0,0);
  }

  return function draw(ctx,w,h,t,horizonY) {
    const age=t-start;
    if(age<=0) return;
    reveal(age);
    const size=min(w*.625,h*.368);
    const unit=size/N;
    const ox=w*.5-size*.475, oy=horizonY+(h-horizonY)*.402-size*.5;
    const opacity=fade(.18,1.28,age);
    ctx.save();
    ctx.translate(ox,oy);
    ctx.scale(unit,unit);
    // A pool of soft shade at the feet and a warm rim of light around the ears.
    ctx.globalAlpha=opacity;
    const pool=ctx.createRadialGradient(55,96,0,55,96,40);
    pool.addColorStop(0,'#180d1afa');
    pool.addColorStop(1,'#10081b00');
    ctx.save();
    ctx.translate(0,60);
    ctx.scale(1,.405);
    ctx.fillStyle=pool;
    ctx.fillRect(10,53,90,84);
    ctx.restore();
    ctx.globalAlpha=1;
    ctx.imageSmoothingEnabled=false;
    ctx.shadowColor='#ff9fbeb3';
    ctx.shadowBlur=max(6,size*.041);
    ctx.shadowOffsetY=-unit;
    ctx.drawImage(sprite,0,0);
    ctx.shadowBlur=ctx.shadowOffsetY=0;
    ctx.imageSmoothingEnabled=true;
    ctx.globalCompositeOperation='lighter';
    function mote(x,y,r,a) {
      if(a<.008) return;
      ctx.globalAlpha=min(1,a);
      ctx.drawImage(tile,x-r,y-r,2*r,2*r);
    }
    function glint(x,y,s,a) {
      mote(x,y,s*3,a*.52);
      ctx.globalAlpha=a;
      ctx.fillStyle='#fff9e1';
      ctx.fillRect(x-.22,y-s,.44,s*2);
      ctx.fillRect(x-s*.74,y-.22,s*1.48,.44);
    }
    if (age<2.1) for(const p of sparks) {
      const remaining=p.land-age;
      if(remaining>p.duration || remaining<-.26) continue;
      const path=fade(0,p.duration,remaining);
      const arc=sin(PI*path);
      const x=p.x+.5+path*p.dx+p.arc*arc;
      const y=p.y+.5+path*p.dy+arc*10*sin(p.phase);
      const light=fade(-.26,.035,remaining)*(1-path)*(.69+.3*cos(p.phase+t*8));
      mote(x,y,p.size*(4.8-2*path),light);
    }
    // Match the pinpoints of light around the heart outlines.
    for(const p of rim) {
      const strength=fade(.02,.35,age-arrival[floor(p.y)*N+floor(p.x)]);
      const flash=.5+.5*sin(t*2.12+p.phase);
      mote(p.x,p.y,1.94+.7*flash,strength*(.27+.6*flash**3));
    }
    // Reflected firelight gives each eye a small, intermittent catchlight.
    if (age>1.45) {
      const glow=fade(1.45,1.94,age);
      const twinkle=.5+.5*cos(age*2.73+.21);
      glint(27.05,22.75,.59+.86*twinkle**5,glow*(.65+.3*twinkle));
      glint(39.45,30.9,.55+.78*twinkle**6,glow*(.62+.34*twinkle));
    }
    for(const p of flickers) {
      const a=p.angle+.09*sin(t+p.time);
      const x=51+(43+p.dist)*cos(a)+3*cos(t*.77+p.time);
      const y=57+(43+p.dist)*sin(a)-3*sin(t*1.06+p.time);
      const flash=.5+.5*cos(t*2.35+p.time*4);
      mote(x,y,p.size*(4+2*flash),opacity*flash);
    }
    // A few foreground petals nestle the curled tail between the roses.
    if (blooms && opacity>0) {
      ctx.globalCompositeOperation='source-over';
      ctx.globalAlpha=opacity;
      const rose=(x,y,width,kind,tilt)=>{
        ctx.save();
        ctx.translate(x,y);
        ctx.rotate(tilt+.028*sin(t*1.73+kind));
        ctx.drawImage(blooms,(kind%4)*320,Math.floor(kind/4)*320,320,320,
                      -width/2,-width/2,width,width);
        ctx.restore();
      };
      rose(13,96,40,14,-.23);
      rose(91,102,43,3,.31);
    }
    ctx.restore();
  };
};
