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

  var SECTION={home:'home',stories:'stories',story:'stories',sagas:'stories',saga:'stories',timeline:'stories',random:'stories',extras:'stories',extra:'stories',
    media:'stories',games:'stories',game:'stories',micro:'stories','micro-detail':'stories',unlocked:'unlocked',collection:'collection',book:'collection',
    player:'player',tutorials:'tutorials','tutorial-about':'tutorials',information:'information',legal:'information',faq:'information',age:'information','age-rating':'information',contact:'information',store:'store',user:'user',unlock:'unlock'};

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

  /* v8.10 · MASCOTA DE LA HOME (solo versión horizontal)
     Se configura en el IMPORTER (data/mascots.json). En cada inicio de la app se elige una
     mascota activa al azar, distinta de la última mostrada. Fija, pegada al margen izquierdo
     de la zona de contenido, a toda la altura y detrás de todos los elementos de la HOME. */
  var MASCOT_DEFAULT={enabled:true,opacity:100,items:[{id:'mascota-01',name:'Mascota 01',image:'assets/mascots/mascota-01.webp',active:true}]};
  var mascotMounted=false;
  function pickMascot(cfg){
    var list=((cfg&&cfg.items)||[]).filter(function(m){return m&&m.image&&m.active!==false});
    if(!list.length)return null;
    var last='';try{last=localStorage.getItem('ds_mascot_last')||''}catch(e){}
    var pool=list.length>1?list.filter(function(m){return String(m.id||m.image)!==last}):list;
    if(!pool.length)pool=list;
    var m=pool[Math.floor(Math.random()*pool.length)];
    try{localStorage.setItem('ds_mascot_last',String(m.id||m.image))}catch(e){}
    return m;
  }
  function mountMascot(cfg){
    if(mascotMounted||!cfg||cfg.enabled===false)return;
    var view=document.getElementById('view');if(!view||!view.parentNode)return;
    var m=pickMascot(cfg);if(!m)return;
    mascotMounted=true;
    var wrap=document.createElement('div');wrap.id='dsMascot';wrap.className='ds-mascot';wrap.setAttribute('aria-hidden','true');
    wrap.setAttribute('data-mascot',String(m.id||''));
    var op=Number(cfg.opacity);if(op>=10&&op<=100)wrap.style.setProperty('--ds-mascot-op',String(op/100));
    var img=new Image();img.alt='';img.decoding='async';img.draggable=false;
    img.onload=function(){root.classList.add('ds-mascot-ready')};
    img.src=String(m.image).replace(/^\.?\//,'');
    wrap.appendChild(img);
    view.parentNode.insertBefore(wrap,view);
  }
  function loadMascot(){
    var done=function(cfg){mountMascot(cfg&&typeof cfg==='object'?cfg:MASCOT_DEFAULT)};
    try{fetch('data/mascots.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).then(done,function(){done(null)})}catch(e){done(null)}
  }
  function boot(){
    apply();
    /* v8.10 · intro horizontal: si esta pantalla no usa la versión horizontal, se usa la intro vertical */
    var iv=document.getElementById('introVideo');if(iv&&iv.getAttribute('data-ds-intro-v')&&!isDesk()){iv.setAttribute('src',iv.getAttribute('data-ds-intro-v'));try{iv.load()}catch(e){}}
    loadMascot();
    var view=document.getElementById('view');
    if(view&&window.MutationObserver){var t=0;new MutationObserver(function(){clearTimeout(t);t=setTimeout(function(){markRoute();enhanceView()},60)}).observe(view,{childList:true})}
  }
  apply();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
