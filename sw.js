// Finance Drive · service worker v3.29.0
// Só para os lembretes (notificações). NÃO guarda a app em cache: a app continua a abrir como sempre.
self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('activate', function(e){ e.waitUntil(self.clients.claim()); });

self.addEventListener('push', function(e){
  var m = {};
  try{ m = e.data ? e.data.json() : {}; }catch(err){ m = { title: 'Finance Drive', body: e.data ? e.data.text() : '' }; }
  var op = {
    body: m.body || '',
    icon: '/icon.png',
    badge: '/icon.png',
    tag: m.tag || 'fd',
    renotify: true,
    data: { url: m.url || '/' },
    actions: Array.isArray(m.acoes) ? m.acoes.slice(0, 2) : []
  };
  e.waitUntil(self.registration.showNotification(m.title || 'Finance Drive', op));
});

self.addEventListener('notificationclick', function(e){
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || '/';
  if(e.action === 'folga') url = '/?acao=folga';
  else if(e.action === 'registar') url = '/?acao=registar';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(lista){
    for(var i = 0; i < lista.length; i++){
      var c = lista[i];
      if(c.url.indexOf(self.location.origin) === 0){
        c.postMessage({ fdAcao: url });
        return c.focus();
      }
    }
    return self.clients.openWindow(url);
  }));
});
