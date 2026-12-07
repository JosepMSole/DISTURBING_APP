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
  function boot(){
    apply();
    var view=document.getElementById('view');
    if(view&&window.MutationObserver){var t=0;new MutationObserver(function(){clearTimeout(t);t=setTimeout(function(){markRoute();enhanceView()},60)}).observe(view,{childList:true})}
  }
  apply();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
