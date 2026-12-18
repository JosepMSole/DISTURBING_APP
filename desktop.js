/* Disturbing Stories · Capa DESKTOP (demo horizontal)
   Activa la clase html.ds-desk en pantallas anchas y apaisadas.
   Forzar: ?desktop=1  ·  Desactivar: ?desktop=0                         */
(function(){
  var root=document.documentElement;
  var mq=window.matchMedia('(min-width:1100px) and (orientation:landscape)');
  var force=/[?&]desktop=(1|0)\b/.exec(location.search);
  function isDesk(){return force?force[1]==='1':mq.matches}
  function apply(){root.classList.toggle('ds-desk',isDesk());markRoute()}
  if(mq.addEventListener)mq.addEventListener('change',apply);else if(mq.addListener)mq.addListener(apply);

  var SECTION={home:'home',stories:'stories',story:'stories',sagas:'stories',saga:'stories',page:'stories',timeline:'stories',random:'stories',extras:'stories',extra:'stories',
    media:'stories',games:'stories',game:'stories',micro:'stories','micro-detail':'stories',unlocked:'unlocked',collection:'collection',book:'collection',
    player:'player',tutorials:'tutorials','tutorial-about':'tutorials',information:'information',legal:'information',faq:'information',age:'information','age-rating':'information',contact:'information',author:'information',blog:'information',store:'store',user:'user',unlock:'unlock'};

  function routeName(){var h=(location.hash||'#/home').replace(/^#\/?/,'');return (h.split(/[/?]/)[0]||'home').toLowerCase()}
  function markRoute(){
    var r=routeName();root.setAttribute('data-ds-route',r);
    var sec=SECTION[r]||r;root.setAttribute('data-ds-section',sec);
    var items=document.querySelectorAll('#drawer [data-drawer-route]');
    for(var i=0;i<items.length;i++){var b=items[i];if(b.classList.contains('drawer-brand'))continue;b.classList.toggle('ds-active',b.getAttribute('data-drawer-route')===sec)}
    var u=document.getElementById('userMenuBtn');if(u)u.classList.toggle('ds-active',sec==='user');
    var s=document.getElementById('scanBtn');if(s)s.classList.toggle('ds-active',sec==='unlock');
  }
  window.addEventListener('hashchange',markRoute);

  /* En escritorio la playlist del Player se muestra abierta como columna lateral */
  function enhanceView(){
    if(!root.classList.contains('ds-desk'))return;
    var panel=document.getElementById('playerPlaylistPanel'),toggle=document.getElementById('playerPlaylistToggle');
    if(panel&&toggle&&panel.classList.contains('hidden')&&!panel.dataset.dsOpened){panel.dataset.dsOpened='1';var y=window.scrollY;try{toggle.click()}catch(e){}requestAnimationFrame(function(){window.scrollTo(0,y)});setTimeout(function(){window.scrollTo(0,y)},120)}
  }

  /* v8.33 · MASCOTAS (solo versión horizontal) · data/mascots.json (IMPORTER)
     - HOME: una mascota al azar por cada inicio de la app (distinta de la del inicio anterior).
     - STORE, +INFO y DESBLOQUEAR STORY: otra mascota al azar cada vez que se entra (nunca la misma seguida).
     - TUTORIALES: siempre MASCOTA_00 (solo aparece ahí y no entra en el sorteo).
     Solo en la página principal de cada sección: en sus subapartados no se muestra.
     Fija, pegada al margen izquierdo de la zona de contenido, a toda la altura y detrás de todo. */
  var MASCOT_DEFAULT={enabled:true,opacity:100,infoImage:'assets/mascots/mascota-00.webp',items:[{id:'mascota-01',name:'Mascota 01',image:'assets/mascots/mascota-01.webp',active:true}]};
  var MASCOT_ROUTES={home:'home',store:'random',unlock:'random',information:'random',tutorials:'info'};
  var mascotCfg=null,mascotWrap=null,mascotImg=null,mascotHome=null,mascotShown='',mascotRouteKey='',mascotToken=0;
  function mascotPool(){return ((mascotCfg&&mascotCfg.items)||[]).filter(function(m){return m&&m.image&&m.active!==false})}
  function mascotKey(m){return String(m.id||m.image)}
  function pickMascot(avoid){
    var list=mascotPool();if(!list.length)return null;
    var pool=list.filter(function(m){return avoid.indexOf(mascotKey(m))<0});if(!pool.length)pool=list.filter(function(m){return mascotKey(m)!==avoid[0]});if(!pool.length)pool=list;
    return pool[Math.floor(Math.random()*pool.length)];
  }
  function mascotFullHash(){return (location.hash||'#/home').replace(/^#\/?/,'').split('?')[0].replace(/\/+$/,'')}
  function mascotTarget(){
    var h=mascotFullHash()||'home',r=h.split('/')[0].toLowerCase(),kind=MASCOT_ROUTES[r];
    if(!kind||h.indexOf('/')>=0)return null;             /* subapartado → sin mascota */
    if(kind==='info'){var img=(mascotCfg&&mascotCfg.infoImage)||MASCOT_DEFAULT.infoImage;return img?{key:'info',image:img,route:r}:null}
    if(kind==='home'){if(!mascotHome){var last='';try{last=localStorage.getItem('ds_mascot_last')||''}catch(e){}mascotHome=pickMascot([last]);if(mascotHome)try{localStorage.setItem('ds_mascot_last',mascotKey(mascotHome))}catch(e){}}return mascotHome?{key:mascotKey(mascotHome),image:mascotHome.image,route:r}:null}
    var m=pickMascot([mascotShown,mascotHome?mascotKey(mascotHome):'']);return m?{key:mascotKey(m),image:m.image,route:r}:null;
  }
  function syncMascot(){
    if(!mascotWrap)return;
    var h=mascotFullHash()||'home';if(h===mascotRouteKey)return;mascotRouteKey=h;
    var t=mascotTarget(),tok=++mascotToken;
    root.classList.remove('ds-mascot-on');
    if(!t){mascotWrap.removeAttribute('data-mascot-route');return}
    var src=String(t.image).replace(/^\.?\//,'');
    var show=function(){if(tok!==mascotToken)return;mascotShown=t.key;mascotWrap.setAttribute('data-mascot',t.key);mascotWrap.setAttribute('data-mascot-route',t.route);root.classList.add('ds-mascot-on','ds-mascot-ready')};
    var swap=function(){if(tok!==mascotToken)return;if(mascotImg.getAttribute('src')===src&&mascotImg.complete&&mascotImg.naturalWidth){show();return}
      var pre=new Image();pre.onload=function(){if(tok!==mascotToken)return;mascotImg.src=src;show()};pre.onerror=function(){};pre.src=src};
    if(mascotImg.getAttribute('src')&&mascotImg.getAttribute('src')!==src)setTimeout(swap,260);else swap();
  }
  function mountMascot(cfg){
    mascotCfg=cfg;if(mascotWrap||cfg.enabled===false)return;
    var view=document.getElementById('view');if(!view||!view.parentNode)return;
    mascotWrap=document.createElement('div');mascotWrap.id='dsMascot';mascotWrap.className='ds-mascot';mascotWrap.setAttribute('aria-hidden','true');
    var op=Number(cfg.opacity);if(op>=10&&op<=100)mascotWrap.style.setProperty('--ds-mascot-op',String(op/100));
    mascotImg=new Image();mascotImg.alt='';mascotImg.decoding='async';mascotImg.draggable=false;
    mascotWrap.appendChild(mascotImg);view.parentNode.insertBefore(mascotWrap,view);
    window.addEventListener('hashchange',syncMascot);syncMascot();
  }
  function loadMascot(){
    var done=function(cfg){cfg=cfg&&typeof cfg==='object'?cfg:MASCOT_DEFAULT;if(!cfg.infoImage)cfg.infoImage=MASCOT_DEFAULT.infoImage;mountMascot(cfg)};
    try{fetch('data/mascots.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).then(done,function(){done(null)})}catch(e){done(null)}
  }
  function boot(){
    apply();
    /* v8.33 · intro horizontal: si esta pantalla no usa la versión horizontal, se usa la intro vertical */
    var iv=document.getElementById('introVideo');if(iv&&iv.getAttribute('data-ds-intro-v')&&!isDesk()){iv.setAttribute('src',iv.getAttribute('data-ds-intro-v'));try{iv.load()}catch(e){}}
    loadMascot();
    var view=document.getElementById('view');
    if(view&&window.MutationObserver){var t=0;new MutationObserver(function(){clearTimeout(t);t=setTimeout(function(){markRoute();enhanceView()},60)}).observe(view,{childList:true})}
  }
  apply();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();

/* v8.33 · la barra de filtros de TODAS LAS STORIES solo tiene fondo cuando queda fija arriba */
(function(){let raf=0;const chk=()=>{raf=0;const z=document.getElementById('storyFilterZone');if(!z||!document.documentElement.classList.contains('ds-desk'))return;const top=parseFloat(getComputedStyle(z).top)||0;z.classList.toggle('is-stuck',z.getBoundingClientRect().top<=top+1&&scrollY>0)};addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(chk)},{passive:true});addEventListener('hashchange',()=>setTimeout(chk,300))})();

/* v8.33 · HOME horizontal: CONTINUAR LEYENDO y ÚLTIMA ENTRADA DEL BLOG ocupan exactamente el ancho de la fila de Stories de encima */
(function(){const fit=()=>{if(!document.documentElement.classList.contains('ds-desk'))return;const t=document.querySelector('#view.home-view .home-previous>.section-title');const boxes=[...document.querySelectorAll('#view.home-view>.home-continue,#view.home-view>.home-blog-latest')];if(!t||!boxes.length)return;const tr=t.getBoundingClientRect();if(tr.width<200)return;for(const b of boxes){b.style.removeProperty('margin-left');b.style.removeProperty('width');const br=b.getBoundingClientRect(),ml=parseFloat(getComputedStyle(b).marginLeft)||0;b.style.setProperty('margin-left',Math.round(ml+tr.left-br.left)+'px','important');b.style.setProperty('width',Math.round(tr.width)+'px','important');b.style.setProperty('max-width','none','important');b.style.setProperty('justify-self','start','important')}};let t=0;const q=()=>{clearTimeout(t);t=setTimeout(fit,60)};addEventListener('resize',q);const hook=()=>{const v=document.getElementById('view');if(v)try{new MutationObserver(()=>{q();setTimeout(fit,400);setTimeout(fit,1200)}).observe(v,{childList:true})}catch{}fit();setTimeout(fit,800)};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hook,{once:true});else hook();addEventListener('hashchange',q)})();
