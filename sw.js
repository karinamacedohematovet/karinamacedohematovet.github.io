// Service worker do painel: deixa o app abrir rápido e funcionar mesmo com internet fraca.
// Os dados das consultas sempre vêm da internet (nunca ficam guardados aqui).
const VERSAO = 'agenda-v10';
const ARQUIVOS = ['admin.html', 'config.js?v=2', 'logo-simbolo.png', 'icone-192.png', 'manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // API e fontes: direto da internet
  // Primeiro tenta a internet (versão mais nova); sem conexão, usa a cópia guardada.
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const copia = r.clone(); caches.open(VERSAO).then(c => c.put(e.request, copia)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
