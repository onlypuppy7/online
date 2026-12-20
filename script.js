const sections = Array.from(document.querySelectorAll('.content-region'));
const menuLinks = document.querySelectorAll('.main-menu a');

function showSection() {
  const section = sections.find(item => `#${item.id}` === location.hash) || sections[0];
  const menuSection = ['spinningrats', 'morespinningrats'].includes(section.id)
    ? 'spinningrat'
    : section.id;

  for (const item of sections) {
    item.hidden = item !== section;
  }

  for (const link of menuLinks) {
    if (link.hash === `#${menuSection}`) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

showSection();
window.addEventListener('hashchange', showSection);

const welcome = document.getElementById('welcome');
const music = document.getElementById('music');
const musicControls = document.getElementById('music-controls');
const musicToggle = document.getElementById('music-toggle');
const musicStatus = document.getElementById('music-status');

function updateMusicButton() {
  const playing = !music.paused;
  musicToggle.setAttribute('aria-pressed', String(playing));
  musicToggle.textContent = `Music: ${playing ? 'on' : 'off'}`;
}

async function playMusic() {
  musicStatus.textContent = '';
  try {
    await music.play();
  } catch (error) {
    if (error.name !== 'AbortError') {
      musicStatus.textContent = 'Music is unavailable. You can try again.';
    }
  }
  updateMusicButton();
}

musicControls.hidden = false;
musicToggle.addEventListener('click', () => {
  if (music.paused) {
    playMusic();
  } else {
    music.pause();
  }
});

music.addEventListener('play', updateMusicButton);
music.addEventListener('pause', updateMusicButton);
music.addEventListener('ended', updateMusicButton);

function enterSite() {
  document.getElementById('textStuff').classList.add('slide-in');
  welcome.close();
  document.querySelector('.main-menu [aria-current]').focus({ preventScroll: true });
}

if (typeof welcome.showModal === 'function') {
  document.getElementById('enter-with-music').addEventListener('click', () => {
    playMusic();
    enterSite();
  });

  document.getElementById('enter-silently').addEventListener('click', enterSite);
  welcome.addEventListener('cancel', event => {
    event.preventDefault();
    enterSite();
  });

  welcome.showModal();
}

// Keep the bouncing logo behind the page and inside the viewport.
const dvd = document.getElementById('dvd');
let x = 0;
let y = 0;
let vx = 120;
let vy = 120;
let maxX = 0;
let maxY = 0;
let previousTime = null;
let animationFrame = null;

function updateBounds() {
  maxX = Math.max(0, window.innerWidth - dvd.offsetWidth);
  maxY = Math.max(0, window.innerHeight - dvd.offsetHeight);
  x = Math.min(x, maxX);
  y = Math.min(y, maxY);
}

function animateDVD(time) {
  const elapsed = previousTime === null ? 0 : Math.min((time - previousTime) / 1000, 0.05);
  previousTime = time;
  x += vx * elapsed;
  y += vy * elapsed;

  const hitX = (x <= 0 && vx < 0) || (x >= maxX && vx > 0);
  const hitY = (y <= 0 && vy < 0) || (y >= maxY && vy > 0);

  if (hitX) {
    vx = -vx;
    x = Math.max(0, Math.min(x, maxX));
  }
  if (hitY) {
    vy = -vy;
    y = Math.max(0, Math.min(y, maxY));
  }
  if (hitX || hitY) {
    dvd.style.filter = `hue-rotate(${Math.floor(Math.random() * 360)}deg)`;
  }

  dvd.style.transform = `translate(${x}px, ${y}px)`;
  animationFrame = requestAnimationFrame(animateDVD);
}

function updateAnimation() {
  if (animationFrame !== null) {
    cancelAnimationFrame(animationFrame);
    animationFrame = null;
  }
  previousTime = null;

  if (!document.hidden && !welcome.open) {
    updateBounds();
    animationFrame = requestAnimationFrame(animateDVD);
  }
}

window.addEventListener('resize', updateBounds);
dvd.addEventListener('load', updateBounds);
document.addEventListener('visibilitychange', updateAnimation);
welcome.addEventListener('close', updateAnimation);
updateAnimation();
