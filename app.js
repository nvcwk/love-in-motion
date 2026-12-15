'use strict';
const pick=s=>document.querySelector(s);
const canvas=pick('canvas'),music=pick('audio'),play=pick('#play'),sound=pick('#sound');
const stage=pick('main'),statusText=pick('output'),duration=Flowers.duration;
let painter, playing=!matchMedia('(prefers-reduced-motion: reduce)').matches, audible=false;
let time=0,mark=0,previous=-1,waves=[],idleTimer,lastTouch=-200,waiting=false;
const wake=()=>{
  stage.classList.remove('quiet');
  clearTimeout(idleTimer);
  if(playing)idleTimer=setTimeout(()=>stage.classList.add('quiet'),3200);
};
function controls(){
  play.title=playing?'Pause':'Play';
  play.setAttribute('aria-label',play.title);
  sound.setAttribute('aria-pressed',String(audible));
  sound.title=audible?'Mute music':'Turn on music';
  wake();
}
function syncMusic(){
  if(!playing||!audible||!painter||document.hidden){music.pause();return;}
  if(music.readyState)music.currentTime=time;
  music.play().catch(err=>{
    if(err.name==='AbortError')return;
    audible=false; controls(); statusText.textContent='Tap the speaker to try again.';
  });
}
music.addEventListener('loadedmetadata',()=>{if(audible)music.currentTime=time;});
function toggle(){
  playing=!playing;mark=performance.now();controls();syncMusic();
}
play.onclick=toggle;
sound.onclick=()=>{
  audible=!audible;
  statusText.textContent='';
  if(audible) playing=true;
  mark=performance.now(); controls();syncMusic();
};
pick('#again').onclick=()=>{
  time=0;mark=performance.now();playing=true;waves=[];previous=-1;
  controls();syncMusic();
};
document.addEventListener('visibilitychange',()=>{mark=performance.now();syncMusic();});
document.addEventListener('keydown',e=>{
  if(e.target.closest('button'))return;
  if(e.code==='Space'){e.preventDefault();toggle();}
  if(e.key==='m')sound.click();
  if(e.key==='r')pick('#again').click();
});
function ripple(e){
  const now=performance.now();
  if(e.type==='pointermove' && (!e.buttons || now-lastTouch<100))return;
  lastTouch=now;
  const rect=canvas.getBoundingClientRect();
  waves.push({x:(e.clientX-rect.left)*448/rect.width,y:(e.clientY-rect.top)*800/rect.height,time:now,force:e.type==='pointerdown'?1.2:.42});
  if(waves.length>5) waves.shift();
}
stage.addEventListener('pointermove',wake);
stage.addEventListener('pointerdown',wake);
canvas.addEventListener('pointerdown',ripple);
canvas.addEventListener('pointermove',ripple);
function loop(now){
  if(playing && !document.hidden) {
    time=audible&&!music.paused&&music.readyState>=2?music.currentTime:(time+Math.max(0,now-mark)*.001)%duration;
  }
  mark=now;
  const frame=Math.floor(time*Flowers.fps)%Flowers.total;
  if(previous!==frame || waves.length){
    waves=waves.filter(w=>now-w.time<1500);
    painter.draw(frame,waves,now);
    previous=frame;
  }
  requestAnimationFrame(loop);
}
async function init(){
  if(waiting)return;
  waiting=true;
  try{
    const [bytes]=await Promise.all([
      fetch('flowers.bin').then(r=>{if(!r.ok)throw Error('Missing blooms');return r.arrayBuffer();}),
      document.fonts.load('18px Petal').catch(()=>{})
    ]);
    painter=Flowers.create(canvas,new Uint8Array(bytes),(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}));
    statusText.textContent='';
    mark=performance.now(); controls();syncMusic();requestAnimationFrame(loop);
  }catch(err){
    statusText.textContent='Tap to reload the flowers';
    stage.addEventListener('click',init,{once:true});
    console.error(err);
  }finally{waiting=false;}
}
controls();init();
