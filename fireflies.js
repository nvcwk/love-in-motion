// The light pen follows cubic strokes in a 512-unit sketch. Each segment's
// last value is the pressure at its endpoint, so the upstrokes stay fine.
window.createFireflies = function createFireflies() {
  const tau = Math.PI * 2;
  const { cos, sin, sqrt, pow } = Math;
  const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  let seed = 8231;
  function random() {
    seed = Math.imul(1664525, seed) + 1013904223 | 0;
    return (seed >>> 0) / 4294967296;
  }

  const ink = [], hearts = [], sky = [];
  function stroke(x, y, width, curves) {
    let spacing = 0, offset = random();
    for (const [a,b,c,d,e,f,end] of curves) {
      let px = x, py = y;
      for (let i = 1; i <= 100; i++) {
        const u = i / 100, s = 1 - u;
        const X = s*s*s*x + 3*u*s*(s*a + u*c) + u*u*u*e;
        const Y = s*s*s*y + 3*u*s*(s*b + u*d) + u*u*u*f;
        const r = width + (end - width) * ease(u);
        const dx = X - px, dy = Y - py, len = Math.hypot(dx, dy);
        const n = len * (.49 + .342 * r);
        spacing += n;
        while (spacing >= 1) {
          spacing--;
          const v = 1 - spacing / n;
          offset = (offset + .61803399) % 1;
          const side = (offset*2 - 1) * r + (random() - .5) * 1.55;
          const x1 = px + dx*v - dy/len * side, y1 = py + dy*v + dx/len * side;
          ink.push({
            x:x1, y:y1,
            land:16.74 + (x1-101)*.0054 + (random()-.5)*.28,
            span:.67 + random()*.68, phase:random()*tau,
            sx:(random()-.5)*465, sy:(random()-.48)*204,
            spin:(random()-.5)*94, size:1 + random()**2 * 1.03,
            glint:random() < .009
          });
        }
        px = X;
        py = Y;
      }
      x = e; y = f; width = end;
    }
  }
  function oval(x) {
    stroke(x + 39, 246, 1.2, [
      [x+45,217, x+20,225, x+8,246, 5.3],
      [x-5,268, x+1,283, x+17,277, 1.8],
      [x+28,274, x+39,256, x+35,248, 3.2],
      [x+25,242, x+31,276, x+51,251, 1.2]
    ]);
  }
  // f, o, r
  stroke(154,186,1, [
    [145,183, 130,212, 116,241, 5.9],
    [103,267, 94,289, 86,311, 5.1],
    [70,358, 128,313, 111,276, 1.5],
    [104,258, 90,290, 123,277, 1.1],
    [131,274, 134,265, 147,248, 1.15]
  ]);
  oval(137);
  stroke(188,251,1.2, [
    [198,239, 210,211, 202,214, 2.4],
    [190,218, 191,237, 215,232, 2.3],
    [220,233, 206,248, 202,258, 5.8],
    [190,285, 211,288, 228,253, 1.2]
  ]);
  // y, o, u
  function cup(x) {
    stroke(x+24,226,1.25, [
      [x+19,227, x+10,243, x+5,254, 5.7],
      [x-7,279, x+4,287, x+19,271, 1.75],
      [x+30,259, x+39,243, x+47,230, 1.1]
    ]);
  }
  cup(252);
  stroke(304,226,1.4, [
    [298,225, 286,253, 276,276, 5.3],
    [261,310, 249,324, 231,327, 2.2],
    [210,331, 212,302, 248,294, 1.4],
    [285,286, 299,271, 315,249, 1.25]
  ]);
  oval(309);
  cup(363);
  stroke(415,226,1.25, [
    [410,226, 399,249, 395,257, 5.7],
    [383,284, 403,286, 418,254, 1.1]
  ]);

  // Individual beads trace each heart. The first bead hangs at the tip.
  function heart(x, y, radius, time, phase) {
    const points = [], n = Math.round(2.2*radius);
    for (let i=0; i<n; i++) {
      const a = tau * (i / n + .5);
      points.push({
        x:radius * sin(a)**3,
        y:-radius * (13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)+2.5)/16,
        phase:random()*tau, lag:random()*.21, size:1.58 + random()*.64,
        dx:(random()-.5)*120, dy:(random()-.5)*112
      });
    }
    hearts.push({ x, y, radius, time, phase, points });
  }
  heart(115, 71, 31, 15, .5);
  heart(310, 59, 29, 15.27, 2);
  heart(66, 269, 27, 15.95, 1);
  heart(451, 266, 26, 16, 1.7);
  heart(269, 83, 20, 16.34, .8);
  heart(62, 220, 19, 17.41, 0);
  heart(174, 331, 25, 17.84, 2);
  heart(371, 332, 23, 17.93, 1);

  for (let i=0; i<610; i++) {
    sky.push({
      x:random(), y:random(), a:random()*tau, speed:.024+random()*.063,
      size:1.1+pow(random(), 3)*3.4, fade:random()
    });
  }

  // Reuse tiny soft-edged light sprites rather than applying thousands of
  // separate blurs. Warm fireflies, pale pink hearts, moonlit background.
  let sprites;
  function light(ctx, tint) {
    const tile = typeof OffscreenCanvas !== 'undefined'
      ? new OffscreenCanvas(48,48)
      : (ctx.canvas.ownerDocument || document).createElement('canvas');
    tile.width = tile.height = 48;
    const c = tile.getContext('2d');
    const glow = c.createRadialGradient(24,24,0,24,24,24);
    glow.addColorStop(0, '#fff');
    glow.addColorStop(.12, '#fff');
    glow.addColorStop(.17, tint+'ed');
    glow.addColorStop(.26, tint+'51');
    glow.addColorStop(.49, tint+'1c');
    glow.addColorStop(1, tint+'00');
    c.fillStyle = glow;
    c.fillRect(0,0,48,48);
    return tile.transferToImageBitmap ? tile.transferToImageBitmap() : tile;
  }
  return function draw(ctx, w, h, t, horizonY) {
    if (t < 10.8 || !w || !h || !horizonY) return;
    if (!sprites) sprites = ['#ffedac','#ffafdf','#d6e5ff'].map(tint => light(ctx,tint));
    const [gold, pink, silver] = sprites;
    const ratio = w/h;
    const scale = Math.min(w/507, horizonY/(ratio>1 ? 301 : 364));
    const center = Math.min(.695*horizonY, horizonY-103*scale);
    const left = w/2-250*scale, top = center-256*scale;
    const ambient = ease((t-10.8)/1.55), fade = ease((t-15.8)/2.65);
    const drift = Math.min(t-14,0);
    const unit = Math.max(.58, Math.min(1.65, scale));
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const alpha = ctx.globalAlpha;
    function dot(sprite, x, y, d, a) {
      if (a < .018) return;
      const r = d*unit*2.13;
      ctx.globalAlpha = alpha * Math.min(1,a);
      ctx.drawImage(sprite,x-r,y-r,r*2,r*2);
    }
    for (const p of sky) {
      if (p.fade < .76 && fade === 1) continue;
      const u = p.y + (t-10)*p.speed;
      const v = u - Math.floor(u);
      const y = horizonY * (1.03 - pow(v,1.48)*1.09);
      const x0 = p.x + .018*cos(t+p.a) + .009*t + drift*drift*.016;
      const x = w * (x0 - Math.floor(x0));
      const twinkle = .7+.3*sin(p.a+t*(2+p.speed*23));
      const life = ease(v*9)*ease((1-v)*8);
      const visible = p.fade < .76 ? 1-fade : 1-.53*fade;
      dot(p.a<1 ? gold:silver,x,y,p.size,twinkle*life*ambient*visible);
    }
    for (const heart of hearts) {
      if (t < heart.time-.55) continue;
      const swell = 1 + .038*sin(2*t+heart.phase);
      const x0 = w/2 + (heart.x-256)*scale + 2.8*scale*sin(t*.87+heart.phase);
      const lower = heart.y>180;
      const y0 = (lower ? top+scale*heart.y : horizonY*heart.y/364)
        + scale*(5*sin(t*1.25+heart.phase) + (lower ? 23 : 32)*(1-ease((t-16.35)/2.6)));
      for (let i=0; i<heart.points.length; i++) {
        const p = heart.points[i], k = ease((t-heart.time+.55-p.lag)/.58);
        const x = x0 + scale*(p.x*swell + p.dx*(1-k));
        const y = y0 + scale*(p.y*swell + p.dy*(1-k));
        const pulse = .75+.25*sin(p.phase+t*4.8);
        dot(pink,x,y,i===0 ? 3.6 : p.size,k*pulse);
      }
    }
    if (t>14.95) {
      for (const p of ink) {
        const u = 1+(t-p.land)/p.span;
        if (u <= 0) continue;
        const flight = 1-ease(u);
        const shine = .63+.37*sin(p.phase+t*3.65);
        const dx = flight ? flight*(p.sx + p.spin*sin(5*u)) : 0;
        const dy = flight ? flight*(p.sy + p.spin*cos(5*u)) : 0;
        const x = left + (p.x + dx + .47*sin(p.phase+t*2))*scale;
        const y = top + (p.y + dy + .43*cos(p.phase+t*2.1))*scale;
        const glow = shine*ease(u*3.3);
        const flare = p.glint ? 2*pow(shine,14) : 0;
        dot(flight>.52 ? silver:gold,x,y,p.size + flare,glow);
      }
    }
    ctx.restore();
  };
};
