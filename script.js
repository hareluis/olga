// Utilidades DOM
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

// Año en footer
$('#year').textContent = new Date().getFullYear();

// Navegación suave entre secciones
$$('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = $(btn.dataset.target);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// Audio: control personalizado
const audio = $('#audio');
const playPause = $('#playPause');
const seek = $('#seek');
const volume = $('#volume');

// Autoplay con interacción del usuario (restringido por navegadores)
const tryPlay = () => audio.play().catch(() => {});
// Intento de reproducción inmediata al cargar como refuerzo
window.addEventListener('DOMContentLoaded', () => { tryPlay(); });
// Desbloqueo con primera interacción si el navegador lo requiere
window.addEventListener('click', tryPlay, { once: true });
window.addEventListener('keydown', tryPlay, { once: true });
window.addEventListener('touchstart', tryPlay, { once: true });
// El botón ahora abre el modal y en index.html se fuerza play del audio
// $('#btnDescubre').addEventListener('click', tryPlay, { once: true });

playPause.addEventListener('click', () => {
  if (audio.paused) { audio.play(); playPause.textContent = '⏸'; }
  else { audio.pause(); playPause.textContent = '▶︎'; }
});

// Actualiza barra de progreso
audio.addEventListener('timeupdate', () => {
  const p = audio.currentTime / (audio.duration || 1);
  seek.value = Math.floor(p * 100);
});
seek.addEventListener('input', () => {
  const v = Number(seek.value) / 100;
  audio.currentTime = v * (audio.duration || 0);
});

// Volumen
volume.addEventListener('input', () => { audio.volume = Number(volume.value); });

// Canvas: corazones flotando
const canvas = $('#heartsCanvas');
const ctx = canvas.getContext('2d');
let W, H, hearts = [];

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = canvas.width = Math.floor(innerWidth * dpr);
  H = canvas.height = Math.floor(innerHeight * dpr);
  canvas.style.width = innerWidth + 'px';
  canvas.style.height = innerHeight + 'px';
}
window.addEventListener('resize', resize);
resize();

function rand(min, max) { return Math.random() * (max - min) + min; }
function heartPath(x, y, size) {
  // Dibuja un corazón con curvas
  const s = size;
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.3);
  ctx.bezierCurveTo(x, y, x - s, y, x - s, y + s * 0.3);
  ctx.bezierCurveTo(x - s, y + s, x, y + s * 1.3, x, y + s * 1.6);
  ctx.bezierCurveTo(x, y + s * 1.3, x + s, y + s, x + s, y + s * 0.3);
  ctx.bezierCurveTo(x + s, y, x, y, x, y + s * 0.3);
}

function spawnHeart() {
  hearts.push({
    x: rand(0, W),
    y: H + rand(10, 200),
    size: rand(6, 18),
    speed: rand(15, 45),
    alpha: rand(0.2, 0.8),
    rot: rand(0, Math.PI * 2),
    rotSpeed: rand(-0.01, 0.01),
    hue: rand(330, 360),
  });
}
for (let i = 0; i < 80; i++) spawnHeart();

let last = 0;
function animate(t = 0) {
  const dt = Math.min(32, t - last);
  last = t;
  ctx.clearRect(0, 0, W, H);

  hearts.forEach(h => {
    h.y -= (h.speed * dt) / 1000 * 60; // normaliza por 60fps
    h.rot += h.rotSpeed * dt;
    if (h.y < -100) {
      h.y = H + rand(10, 200);
      h.x = rand(0, W);
    }
    ctx.save();
    ctx.globalAlpha = h.alpha;
    ctx.translate(h.x, h.y);
    ctx.rotate(h.rot);
    ctx.fillStyle = `hsla(${h.hue}, 80%, 70%, 0.9)`;
    heartPath(0, 0, h.size);
    ctx.fill();
    ctx.restore();
  });

  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

// Efecto tilt para tarjetas de galería
$$('.tilt').forEach(card => {
  const strength = 10;
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 2 - 1;
    const y = ((e.clientY - r.top) / r.height) * 2 - 1;
    card.style.transform = `rotateY(${x * strength}deg) rotateX(${-y * strength}deg)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = 'rotateY(0) rotateX(0)';
  });
});

// Scroll reveal
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('reveal');
  });
}, { threshold: 0.12 });

$$('.section, .card, .event-card, .promises li').forEach(el => {
  el.classList.add('to-reveal');
  observer.observe(el);
});

// Estilos dinámicos para reveal
const style = document.createElement('style');
style.textContent = `
.to-reveal { opacity: 0; transform: translateY(12px); transition: opacity .6s ease, transform .6s ease; }
.reveal { opacity: 1; transform: translateY(0); }
`;
document.head.appendChild(style);
