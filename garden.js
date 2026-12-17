(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const root=$('garden'), world=$('world'), ink=$('lights'), title=$('verse');
  const play=$('play'), sound=$('sound'), again=$('again');
  const audio=root.querySelector('audio');
  const ctx=ink.getContext('2d');
  const lights=window.createFireflies();
  let kitten;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const {camera,fade}=Meadow;
  let running=!motion.matches, music=false, ready=false, fallback=false;
  let w,h,render,previous=0,shown=0,elapsed=0,frameId=0,timer=0;
  let px=0,py=0,x=0,y=0;
  let stars=[], panes=[];
  let quality=1,slow=0;
  function indicator() {
    play.title=running?'Pause':'Play';
    play.setAttribute('aria-label',play.title);
    sound.title=music?'Mute music':'Turn on music';
    sound.setAttribute('aria-pressed',String(music));
    if(!running) root.classList.remove('quiet');
  }
  function reveal() {
    clearTimeout(timer);
    root.classList.remove('quiet');
    if (running) timer=setTimeout(()=>{if(running) root.classList.add('quiet');},3100);
  }
  function syncAudio() {
    if(!music||!running||document.hidden||elapsed>=20.13) {
      audio.pause();
      return;
    }
    audio.currentTime=elapsed;
    audio.play().catch(e=>{
      if(e.name==='AbortError') return;
      music=false;
      indicator();
    });
  }
  function schedule() {
    if(ready && running && !document.hidden && !frameId) frameId=requestAnimationFrame(tick);
  }
  function toggle() {
    if(!ready) return;
    running=!running;
    previous=0;
    syncAudio();
    indicator();
    reveal();
    schedule();
  }
  function replay() {
    if(!ready) return;
    elapsed=0;
    shown=0;
    previous=0;
    stars=[];
    px=py=x=y=0;
    running=true;
    syncAudio();
    indicator();
    reveal();
    draw();
    schedule();
  }
  function toggleMusic() {
    music=!music;
    if(music && elapsed>=20.13) return replay();
    if(music && !running && ready) return toggle();
    syncAudio();
    indicator();
    reveal();
  }
  function resize() {
    w=Math.max(1,root.clientWidth);
    h=Math.max(1,root.clientHeight);
    const dpr=Math.min(2.5,devicePixelRatio || 1);
    const size=Math.min(dpr,Math.sqrt(1450000/(w*h)))*quality;
    const ratio=Math.min(dpr,Math.sqrt(2100000/(w*h)));
    world.width=Math.round(w*size);
    world.height=Math.round(h*size);
    ink.width=Math.round(w*ratio);
    ink.height=Math.round(h*ratio);
    ctx.setTransform(ink.width/w,0,0,ink.height/h,0,0);
    if(ready) draw();
  }
  function useStills() {
    if(fallback) return;
    fallback=true;
    world.hidden=true;
    $("poster").hidden=false;
    panes=['dawn.webp','garden.webp','sunset.webp','night.webp'].map((url,i)=>{
      const image=new Image();
      image.alt='';
      image.src=url;
      $('stills').appendChild(image);
      return image;
    });
    render=cam=>{
      const t=cam.lens[3];
      const fades=[1,fade(1.1,4.25,t),fade(5.5,8.7,t),fade(10.05,12.94,t)];
      for(let i=0;i<panes.length;i++) {
        const zoom=1+.085*fade(i*3,i*3+5.8,t);
        panes[i].style.opacity=fades[i];
        panes[i].style.transform='scale('+zoom+')';
      }
    };
  }
  // Extra points of light follow a fingertip without altering the choreography.
  function spark(e) {
    if(!ready||!running||e.target.closest('nav')) return;
    const down=e.type==='pointerdown';
    if(!down && e.buttons===0 && e.pointerType!=='touch') return;
    px=e.clientX/w-.5;
    py=e.clientY/h-.5;
    for(let i=0;i<(down?18:4);i++) {
      const a=Math.random()*Math.PI*2, v=Math.random()*41+6;
      stars.push({x:e.clientX,y:e.clientY,vx:v*Math.cos(a),vy:v*Math.sin(a)-36,
                  start:elapsed,life:.5+Math.random()*.92,r:.6+Math.random()*1.35});
    }
    if(stars.length>120) stars.splice(0,stars.length-120);
  }
  function draw() {
    const cam=camera(elapsed,w,h,x,y);
    try {render(cam);}
    catch(e) {
      console.warn('Switching to rendered garden scenes.',e);
      useStills();
      render(cam);
    }
    title.style.opacity=String(1-fade(4.22,5.28,elapsed));
    ctx.clearRect(0,0,w,h);
    lights(ctx,w,h,elapsed,cam.view[2]*h);
    if(kitten) kitten(ctx,w,h,elapsed,cam.view[2]*h);
    if(!stars.length) return;
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    ctx.shadowBlur=7;
    ctx.shadowColor='#f7b070';
    ctx.fillStyle='#fff3c4';
    stars=stars.filter(s=>elapsed-s.start<s.life);
    for(const s of stars) {
      const a=elapsed-s.start;
      ctx.globalAlpha=Math.max(0,1-a/s.life);
      ctx.beginPath();
      ctx.arc(s.x+a*s.vx,s.y+a*s.vy+10*a*a,s.r,0,2*Math.PI);
      ctx.fill();
    }
    ctx.restore();
  }
  function tick(now) {
    frameId=0;
    if(!running||document.hidden) return;
    const dt=previous? Math.min(.18,Math.max(0,(now-previous)/1000)):0;
    previous=now;
    elapsed+=dt;
    if(music && !audio.paused && !audio.seeking && !audio.ended && audio.readyState>=2 &&
       Math.abs(audio.currentTime-elapsed)>.19) elapsed=audio.currentTime;
    const smoothing=1-Math.exp(-dt*6);
    x+=(px-x)*smoothing;
    y+=(py-y)*smoothing;
    if(!fallback && dt>.051 && quality>.71) {
      if(++slow>=15) {quality*=.82;slow=0;resize();}
    } else if(dt<.036) slow=Math.max(0,slow-1);
    // Let the final words linger, with a gentler idle frame rate.
    if(now-shown>=(elapsed>20 && !stars.length ? 40:14)) {
      shown=now;
      draw();
    }
    schedule();
  }
  play.addEventListener('click',toggle);
  again.addEventListener('click',replay);
  sound.addEventListener('click',toggleMusic);
  root.addEventListener('pointerdown',e=>{reveal();spark(e);});
  root.addEventListener('pointermove',e=>{if(e.pointerType==='mouse') reveal();spark(e);});
  for (const type of ['pointerup','pointerleave','pointercancel'])
    root.addEventListener(type,()=>{px=py=0;});
  addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.repeat) return;
    if(e.code==='Space' && !e.target.closest('button')) {
      e.preventDefault();
      toggle();
    }
    if(e.key.toLowerCase()==='r') replay();
    if(e.key.toLowerCase()==='m') toggleMusic();
  });
  document.addEventListener('visibilitychange',()=>{
    previous=0;
    if(document.hidden) {
      cancelAnimationFrame(frameId);
      frameId=0;
      audio.pause();
    } else {
      syncAudio();
      if(ready) draw();
      schedule();
    }
  });
  world.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    useStills();
    if(ready) draw();
  });
  addEventListener('resize',resize);
  if (motion.addEventListener) motion.addEventListener('change',e=>{
    if(e.matches && running) toggle();
  });
  function fetchImage(url) {
    return new Promise((resolve,reject)=>{
      const image=new Image();
      image.onload=()=>resolve([url,image]);
      image.onerror=reject;
      image.src=url;
    });
  }
  async function start() {
    resize();
    indicator();
    // The closing portrait loads independently so it never delays the opening.
    const blooms=fetchImage('blooms.webp');
    Promise.all([fetchImage('kitten.png'), blooms.catch(()=>[])])
      .then(([[,image],[,roses]])=>{
        kitten=window.createCat(image,roses);
        if(ready && !running) draw();
      })
      .catch(error=>console.warn('The closing portrait could not be loaded.',error));
    try {
      const images=await Promise.all([blooms,fetchImage('foliage.webp')]);
      if(!fallback) render=createGarden(world,Object.fromEntries(images));
    } catch(e) {
      useStills();
    }
    ready=true;
    play.disabled=again.disabled=false;
    draw();
    if(!fallback) $('poster').hidden=true;
    if(music) syncAudio();
    reveal();
    schedule();
  }
  start();
})();
