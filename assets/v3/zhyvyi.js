/* Плавна поява блоків головної, активний пункт навігації, крапки стрічки. Без цього скрипту все видно одразу. */
(function(){
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var home = document.getElementById('v-home'); if(!home) return;
  if(!still && window.requestAnimationFrame){
    var els = [].slice.call(home.querySelectorAll('.zv>.kick,.zv>h2,.zv>.p,.zq,.facts,.ed,.docs,.ztile,.zall,.zslide,.steps,.zv>.pill,.ct>.pill,.ph2,.case'));
    var vis = function(){return home.classList.contains('on')};
    els = els.filter(function(el,i){
      var r = el.getBoundingClientRect();
      if(vis() && r.top < innerHeight) return false; // already on screen or above: leave visible
      el.classList.add('rv');
      if(el.classList.contains('ztile')||el.classList.contains('zslide')) el.style.transitionDelay = ((i%3)*0.1)+'s';
      return true;
    });
    var tick = false;
    var check = function(){ tick = false; if(!vis()) return; var lim = innerHeight*0.92;
      els = els.filter(function(el){ if(el.getBoundingClientRect().top < lim){ el.classList.add('in'); return false } return true }); };
    var ask = function(){ if(!tick){ tick = true; requestAnimationFrame(check) } };
    addEventListener('scroll', ask, {passive:true}); addEventListener('resize', ask); addEventListener('hashchange', function(){ setTimeout(ask, 50) });
    setTimeout(ask, 100);
  }
  // active item in the section nav
  var links = home.querySelectorAll('.zsub a[data-s]');
  if(links.length && 'IntersectionObserver' in window){
    var map = {}; links.forEach(function(a){map[a.getAttribute('data-s')]=a});
    var so = new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){links.forEach(function(a){a.classList.remove('on')});var a=map[e.target.id];a&&a.classList.add('on')}})},{rootMargin:'-45% 0px -50% 0px'});
    Object.keys(map).forEach(function(id){var s=document.getElementById(id);s&&so.observe(s)});
  }
  // dots under the «start small» rail
  var rail = home.querySelector('.zrail'), dots = home.querySelectorAll('.zdots i');
  if(rail && dots.length){rail.addEventListener('scroll',function(){var w=rail.scrollWidth-rail.clientWidth;var k=w>0?Math.round(rail.scrollLeft/w*(dots.length-1)):0;dots.forEach(function(d,j){d.classList.toggle('on',j===k)})},{passive:true})}
})();
