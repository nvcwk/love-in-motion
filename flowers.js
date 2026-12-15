/* Reconstruct the flowers as a field of live type and coloured particles.
   Coordinates are expressed in a 448 × 800 portrait plane. */
(function (root) {
  'use strict';
  const total = 1735, fps = 30, TAU = Math.PI * 2;
  const alphabet = '0123456789ABCDEFGHIJKLMNOPRSTUVWXYZabceghkmnopqstuvwxy2345689';
  const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
  function noise(x) {
    x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
    x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
    return (x ^ (x >>> 16)) >>> 0;
  }

  // A lattice has a brush, a pitch and an origin, then a run-length list of colours.
  // A zero red byte marks empty cells. Zero length closes the current lattice.
  function parse(bytes) {
    const frames = [];
    let offset = 0;
    const word = () => bytes[offset++] | (bytes[offset++] << 8);
    while (offset < bytes.length) {
      const mode = bytes[offset++], step = word()/64, x0 = word()/64, y0 = word()/64;
      const cols = word(), begin = offset;
      if (!cols || step < 1 || mode > 4) throw Error('Invalid particle data');
      while (offset+2 < bytes.length && (bytes[offset] || bytes[offset+1] || bytes[offset+2])) offset += 3;
      if (offset + 3 > bytes.length) throw Error('Incomplete particle data');
      frames.push({mode, step, x0, y0, cols, begin, end:offset});
      offset += 3;
    }
    if (frames.length !== total) throw Error('Incomplete animation');
    return frames;
  }

  function dotDiameter(n) {
    if (n<344) return 1.17;
    if (n<404) return 1.04;
    if (n<481) return 1.16;
    if (n<950) return 1.04;
    if (n<1109) return .75;
    if (n<1279) return .8;
    if (n<1341) return .74;
    if (n<1413) return .84;
    return 1.13;
  }

  function typeSize(n,p) {
    if (n<305 || n>=1673) return 2.34*p;
    if (n<791) return Math.min(18,p*1.85);
    if (n<878) return 17.6;
    if (n<950) return 15.4;
    if (n<1109) return 12.1;
    if (n<1279) return 14.6;
    if (n<1479) return 19;
    if (n<1599) return 18;
    return 17.2;
  }

  function beetle(makeCanvas) {
    const stamp = makeCanvas(64,64), c = stamp.getContext('2d');
    c.lineCap = 'round'; c.lineWidth = 2; c.strokeStyle = '#7d9e49';
    for(const dir of [-1,1]) {
      for(let k=0;k<3;k++) {
        c.beginPath(); c.moveTo(32+dir*11,22+k*10);
        c.lineTo(32+dir*21,19+k*12); c.lineTo(32+dir*24,14+k*16); c.stroke();
      }
      c.beginPath(); c.moveTo(32+dir*3,14); c.lineTo(32+dir*10,4); c.stroke();
    }
    c.fillStyle='#83991b'; c.beginPath(); c.arc(32,18,9,0,TAU); c.fill();
    const fill = c.createRadialGradient(25,26,1,32,34,22);
    fill.addColorStop(0,'#ffffcd'); fill.addColorStop(.32,'#d8ff49');
    fill.addColorStop(.65,'#9ac408'); fill.addColorStop(1,'#344100');
    c.fillStyle=fill; c.beginPath(); c.ellipse(32,34,17,22,0,0,TAU); c.fill();
    c.strokeStyle='#596410'; c.lineWidth=1.2; c.beginPath(); c.moveTo(32,14); c.lineTo(32,56); c.stroke();
    return stamp;
  }

  function create(canvas, bytes, makeCanvas, letters=alphabet) {
    const frames=parse(bytes), c=canvas.getContext('2d',{alpha:false});
    const insect=beetle(makeCanvas);
    const code=new Map();
    function ink(r,g,b) {
      const key=(r<<16)|(g<<8)|b;
      let s=code.get(key);
      if (!s) {
        s='#'+(0x1000000+key).toString(16).slice(1);
        if(code.size>24000)code.clear();
        code.set(key,s);
      }
      return s;
    }
    function draw(frame, waves=[], now=0, style=-1, seed=0) {
      const n=(frame%total+total)%total, f=frames[n];
      const {step:p,cols,x0,y0}=f;
      const mode=style===-1?f.mode:style;
      const size=style===0?1.85*p:typeSize(n,p);
      const diameter=style===1?.9:dotDiameter(n);
      c.setTransform(canvas.width/448,0,0,canvas.height/800,0,0);
      c.fillStyle='#000'; c.fillRect(0,0,448,800);
      c.textAlign='center'; c.textBaseline='middle';
      c.font=size+'px "Petal", "DejaVu Sans Mono", monospace';
      const epoch=Math.floor(n/2), salt=Math.imul(epoch,73244475)^seed;
      let cell=0;
      for(let k=f.begin;k<f.end;k+=3) {
        const r=bytes[k],g=bytes[k+1],b=bytes[k+2];
        if(!r) { cell+=g+(b<<8); continue; }
        let x=x0+(cell%cols)*p, y=y0+Math.floor(cell/cols)*p;
        let shimmer=0;
        for(const wave of waves) {
          const age=(now-wave.time)/1000, dx=x-wave.x, dy=y-wave.y;
          if(age<0 || age>1.5)continue;
          const d=Math.sqrt(dx*dx+dy*dy)+.01;
          const u=(d-age*285)/37, env=Math.exp(-u*u*.5)*(1-age/1.5)*wave.force;
          const push=env*20*Math.cos(u*1.4)/d;
          x+=dx*push; y+=dy*push; shimmer+=env;
        }
        const gain=(mode===0?1.105:1)+Math.min(.85,shimmer);
        c.fillStyle=gain>1.002?ink(Math.min(255,r*gain|0),Math.min(255,g*gain|0),Math.min(255,b*gain|0)):ink(r,g,b);
        if(mode===0) {
          const h=noise(cell+9281 ^ salt);
          const ch=letters[h % letters.length];
          c.fillText(ch,x,y);
          if (size>p*1.5) c.fillText(ch,x+size*.020,y+.13);
        } else if(mode===1) {
          c.beginPath(); c.arc(x,y,p*diameter*.5,0,TAU); c.fill();
        } else if(mode===4) {
          const side=clamp(p*1.12,8,16);
          c.globalAlpha=clamp(Math.max(r,g,b)/139,.13,1);
          c.drawImage(insect,x-side/2,y-side/2,side,side);
          c.globalAlpha=1;
        } else {
          c.fillRect(x-p*.5,y-p*.5,p+.45,p+.45);
        }
        cell++;
      }
    }
    return {draw, frames};
  }
  root.Flowers={create,parse,total,fps,duration:total/fps};
})(typeof module!=='undefined' ? module.exports : window);
