'use strict';

const stage = document.querySelector('main');
const film = document.querySelector('video');
const play = document.querySelector('#play');
const sound = document.querySelector('#sound');
const again = document.querySelector('#again');
const notice = document.querySelector('#notice');
const light = document.querySelector('#light');
const ctx = light.getContext('2d');
const still = new Image();
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

// Continue the colours at the edges into the extra space on wide or tall screens.
// Sample a small canvas a few times per second, leaving the central film untouched.
let tick, dimTimer, resumeOnReturn = false;
function illuminate() {
  if (!ctx) return;
  const source = film.readyState >= 2 && film.videoWidth ? film : still;
  if (source === still && !still.naturalWidth) return;
  const w = light.width, h = light.height;
  const vw = Math.round(w * film.clientWidth / light.clientWidth);
  const vh = Math.round(h * film.clientHeight / light.clientHeight);
  const x = (w - vw) / 2, y = (h - vh) / 2;
  const sx = [0, 0, 504], sy = [0, 0, 584];
  const sw = [8, 512, 8], sh = [8, 592, 8];
  const dx = [0, x, x + vw], dy = [0, y, y + vh];
  const dw = [x, vw, x], dh = [y, vh, y];
  for (let row = 0; row < 3; ++row) {
    for (let col = 0; col < 3; ++col) {
      ctx.drawImage(source, sx[col], sy[row], sw[col], sh[row],
                    dx[col], dy[row], dw[col], dh[row]);
    }
  }
}
function resize() {
  const scale = 168 / Math.max(light.clientWidth, light.clientHeight, 1);
  light.width = Math.max(1, Math.round(light.clientWidth * scale));
  light.height = Math.max(1, Math.round(light.clientHeight * scale));
  illuminate();
}
function wake() {
  clearTimeout(dimTimer);
  stage.classList.remove('quiet');
  if (!film.paused) dimTimer = setTimeout(() => stage.classList.add('quiet'), 3200);
}
function controls() {
  play.title = film.paused ? 'Play' : 'Pause';
  play.setAttribute('aria-label', play.title);
  sound.title = film.muted ? 'Turn on music' : 'Mute music';
  sound.setAttribute('aria-pressed', String(!film.muted));
  wake();
}
function error() {
  notice.textContent = 'Couldn’t load the bouquet. Tap replay to retry.';
  controls();
}
async function start() {
  notice.textContent = '';
  if (film.error) film.load();
  try {
    await film.play();
  } catch (e) {
    if (e.name === 'AbortError') return;
    if (film.error) return error();
    film.muted = true;
    notice.textContent = 'Tap play to begin';
    controls();
  }
}
function toggle() {
  if (film.paused) start();
  else film.pause();
}

play.onclick = toggle;
again.onclick = () => {
  film.currentTime = 0;
  start();
};
sound.onclick = () => {
  film.muted = !film.muted;
  if (!film.muted) start();
};
stage.addEventListener('click', e => {
  if (!e.target.closest('nav')) toggle();
});
stage.addEventListener('pointermove', wake);
stage.addEventListener('pointerdown', wake);
film.addEventListener('play', controls);
film.addEventListener('playing', () => {
  notice.textContent = '';
  clearInterval(tick);
  illuminate();
  tick = setInterval(illuminate, 100);
});
film.addEventListener('pause', () => {
  clearInterval(tick);
  illuminate();
  controls();
});
film.addEventListener('seeked', illuminate);
film.addEventListener('volumechange', controls);
film.addEventListener('error', error);
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  if (e.code === 'Space' && !e.target.closest('button')) {
    e.preventDefault();
    toggle();
  }
  if (e.key.toLowerCase() === 'm') sound.click();
  if (e.key.toLowerCase() === 'r') again.click();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    resumeOnReturn = !film.paused;
    film.pause();
  } else if (resumeOnReturn) {
    resumeOnReturn = false;
    start();
  }
});
window.addEventListener('resize', resize);
still.onload = resize;
still.src = film.poster;
resize();
film.muted = true;
if (film.error) error();
else if (!reduced.matches && !document.hidden) start();
else resumeOnReturn = !reduced.matches;
