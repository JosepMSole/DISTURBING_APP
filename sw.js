// v8.37: imágenes en GitHub · INSTALL + User Vault safety + USER UI · caché PWA aislada y actualización network-first de contenido dinámico.
const CACHE_PREFIX='disturbing-pwa-';
/* v8.37 · caché de IMÁGENES permanente: no se borra al actualizar la app (otro prefijo). Stale-while-revalidate:
   la imagen sale al instante desde la caché y se revisa en segundo plano por si ha cambiado. */
const MEDIA_CACHE='disturbing-media-v1',MEDIA_MAX=900;
const CACHE=CACHE_PREFIX+'v8.37.0';
const CORE=['./','./index.html','./styles.css?v=7.7.0','./app.js?v=7.7.0','./manifest.webmanifest','./data/stories.json','./data/books.json','./data/sagas.json','./data/timeline.json','./data/extras.json','./data/player.json','./data/home.json','./data/home-highlights.json','./data/avatars.json','./data/user.json','./data/micropesadillas.json','./data/games.json','./data/legal.json','./supabase-config.js','./assets/app-icon.png','./assets/qr_app.png','./assets/storm-toggle.webm','./assets/storm-toggle-f0.webp','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-180.png','./favicon.ico','https://cdnjs.cloudflare.com/ajax/libs/html5-qrcode/2.3.8/html5-qrcode.min.js','https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js','https://unpkg.com/jsqr@1.4.0/dist/jsQR.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(CORE.map(x=>c.add(x)))))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE&&k.startsWith(CACHE_PREFIX)).map(k=>caches.delete(k)))).then(trimMedia))});
function trimMedia(){return caches.open(MEDIA_CACHE).then(c=>c.keys().then(k=>k.length>MEDIA_MAX?Promise.all(k.slice(0,k.length-MEDIA_MAX).map(x=>c.delete(x))):null)).catch(()=>{})}
function mediaSWR(e){const req=e.request;const key=new Request(req.url.split('#')[0]);return caches.open(MEDIA_CACHE).then(c=>c.match(key,{ignoreVary:true}).then(hit=>{const net=fetch(req).then(r=>{if(r.ok&&r.status===200)c.put(key,r.clone()).catch(()=>{});return r}).catch(()=>hit);if(hit){e.waitUntil(net.then(()=>{},()=>{}));return hit}return net}))}
function networkFirst(req){return fetch(req,{cache:'no-store'}).then(r=>{if(r.ok||r.type==='opaque'){const c=r.clone();caches.open(CACHE).then(x=>x.put(req,c))}return r}).catch(()=>caches.match(req))}
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url);
 if(u.origin===location.origin){
   const isData=u.pathname.includes('/data/');
   const isIcon=/\/(?:assets\/app-icon\.(?:png|ico)|icons\/icon-(?:180|192|512)\.png|favicon\.ico)$/.test(u.pathname);
   const isStartLayer=/\/assets\/start_(?:title|splatter)\.png$/.test(u.pathname);
   const isStormAudio=/\/assets\/storm(?:intro)?\.mp3$/.test(u.pathname);
   const isUiSound=/\/assets\/sounds\/(?:open|openb|pages|back|tap|expand|collapse|confirm|blocked|home|risa|ruletagira|ruletaresultado)\.mp3$/.test(u.pathname);
   const isTutorialVoice=/\/assets\/tutorials\/audio\/tk_t\d+_p\d+\.mp3$/.test(u.pathname);
   const isTutorialVideo=/\/assets\/(?:videoquees(?:20|60)seg\.webm|tutorials\/tk\/tk_t\d+_p\d+\.webm)$/.test(u.pathname);
   const isPlayerAudio=/\/assets\/player\/audio\/[^/]+\.mp3$/i.test(u.pathname);
   const isRewardAudio=/\/assets\/audio\/reward\/REWARD(?:OPEN|VOICE)_\d+b?\.mp3$/.test(u.pathname);
   const isCore=e.request.mode==='navigate'||/\/(?:index\.html|app\.js|styles\.css|manifest\.webmanifest|sw\.js|favicon\.ico|desktop-demo(?:\.html)?|desktop\.css|desktop\.js|booster\.html)$/.test(u.pathname);
   if(isIcon||isStartLayer||isStormAudio||isUiSound||isTutorialVoice||isTutorialVideo||isPlayerAudio||isRewardAudio){e.respondWith(networkFirst(e.request));return;}
   if(isData||isCore){e.respondWith(networkFirst(e.request));return;}
   if(/\/assets\/.+\.(?:webp|png|jpe?g|gif|avif|svg)$/i.test(u.pathname)&&e.request.destination!=='video'){e.respondWith(mediaSWR(e));return;}
 }
 if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
   e.respondWith(caches.match(e.request).then(cached=>cached||fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r})));return;
 }
 e.respondWith(caches.match(e.request).then(cached=>cached||fetch(e.request).then(r=>{if((r.ok||r.type==='opaque')&&u.origin===location.origin){const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c))}return r})));
});
