// Router hash + registrasi service worker.
import { renderToday, renderRoadmap, renderProgress, renderMoves, renderSettings, toast } from './views.js';
import { isPlaying } from './player.js';

const ROUTES = { today: renderToday, roadmap: renderRoadmap, progress: renderProgress, moves: renderMoves, settings: renderSettings };

function route() {
  if (isPlaying()) return;
  const key = (location.hash || '#today').slice(1);
  const fn = ROUTES[key] || renderToday;
  fn();
  document.querySelectorAll('#tabs a').forEach((a) => a.classList.toggle('on', a.dataset.tab === (ROUTES[key] ? key : 'today')));
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
window.addEventListener('gerak:toast', (e) => toast(e.detail));
route();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const hadCtrl = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
    // PWA iPhone jarang reload dari nol: cek update tiap app dibuka lagi dari background.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') reg.update().catch(() => {});
    });
  }).catch(() => {});
  // Versi baru aktif → muat ulang sekali biar langsung pakai file baru (kecuali lagi latihan).
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadCtrl || reloaded || isPlaying()) return;
    reloaded = true;
    location.reload();
  });
}
