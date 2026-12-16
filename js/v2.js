// Diseño 2: aparecer al bajar, letrero de aeropuerto, pase de abordar, tarjetas apiladas, fotos con paralaje, cita y barra fija.
(function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Aparecer al bajar
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('on'); io.unobserve(e.target); } });
  }, {threshold:.12, rootMargin:'0px 0px -40px 0px'});
  document.querySelectorAll('.rv').forEach(function(el){ io.observe(el); });

  // Letrero de aeropuerto (letras que giran hasta quedar)
  var AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  var flaps = [].slice.call(document.querySelectorAll('[data-flap]'));
  flaps.forEach(function(f){
    f.textContent = '';
    f.dataset.flap.split('').forEach(function(ch){
      var i = document.createElement('i');
      if(ch === ' '){ i.className = 'sp'; } else { i.textContent = ch; i.dataset.c = ch; }
      f.appendChild(i);
    });
  });
  function runFlap(){
    flaps.forEach(function(f, row){
      [].slice.call(f.querySelectorAll('i[data-c]')).forEach(function(i, k){
        if(i._t) clearInterval(i._t);
        if(reduce){ i.textContent = i.dataset.c; return; }
        var end = Date.now() + 500 + k * 95 + row * 120;
        i._t = setInterval(function(){
          if(Date.now() >= end){ clearInterval(i._t); i.textContent = i.dataset.c; }
          else { i.textContent = AB[Math.floor(Math.random() * 26)]; }
          i.classList.remove('f'); void i.offsetWidth; i.classList.add('f');
        }, 70);
      });
    });
  }
  var box = document.querySelector('.flap-box');
  if(box){
    var shown = false;
    new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting && !shown){ shown = true; runFlap(); } else if(!e.isIntersecting){ shown = false; } });
    }, {threshold:.6}).observe(box);
  }

  // Pase de abordar: entra, cuenta y se arranca el talón
  var pass = document.getElementById('pase');
  if(pass){
    new IntersectionObserver(function(es, ob){
      es.forEach(function(e){
        if(!e.isIntersecting) return;
        ob.disconnect();
        pass.classList.add('vis');
        pass.querySelectorAll('[data-count]').forEach(function(b){
          var n = +b.dataset.count, t0 = null;
          if(reduce) return;
          function step(t){ if(!t0) t0 = t; var p = Math.min(1, (t - t0) / 1400); b.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))); if(p < 1) requestAnimationFrame(step); }
          requestAnimationFrame(step);
        });
        setTimeout(function(){ pass.classList.add('torn'); }, reduce ? 0 : 2600);
      });
    }, {threshold:.35}).observe(pass);
  }

  // Tarjetas apiladas (se achican un poco al quedar debajo) y paralaje suave en las fotos
  var cards = [].slice.call(document.querySelectorAll('.scard'));
  var pics = [].slice.call(document.querySelectorAll('.dish-fig img'));
  var ticking = false;
  function frame(){
    ticking = false;
    var vh = window.innerHeight;
    cards.forEach(function(c, k){
      var next = cards[k + 1];
      if(!next){ c.style.transform = ''; return; }
      var r = next.getBoundingClientRect(), top = c.getBoundingClientRect().top;
      var p = Math.min(1, Math.max(0, 1 - (r.top - top) / (vh * .7)));
      c.style.transform = 'scale(' + (1 - p * .06).toFixed(3) + ')';
      c.style.filter = 'brightness(' + (1 - p * .12).toFixed(3) + ')';
    });
    pics.forEach(function(im){
      var r = im.parentNode.getBoundingClientRect();
      if(r.bottom < 0 || r.top > vh) return;
      var p = (r.top + r.height / 2 - vh / 2) / vh;
      im.style.setProperty('--py', (p * -5).toFixed(2) + '%');
    });
  }
  function onScroll(){ if(!ticking){ ticking = true; requestAnimationFrame(frame); } }
  if(!reduce){ addEventListener('scroll', onScroll, {passive:true}); addEventListener('resize', onScroll, {passive:true}); frame(); }

  // Barra fija del celular
  var b = document.getElementById('barraFija');
  if(b){ var f = function(){ b.classList.toggle('ver', window.scrollY > window.innerHeight * 1.2); }; addEventListener('scroll', f, {passive:true}); f(); }
})();

// Ventana para agendar (Elfsight se carga solo al abrir)
function openCalModal(){
  document.getElementById('calModal').classList.add('open');
  document.body.style.overflow = 'hidden';
  if(!document.querySelector('script[src*="elfsightcdn"]')){
    var s = document.createElement('script'); s.src = 'https://elfsightcdn.com/platform.js'; s.async = true; document.body.appendChild(s);
  }
}
function closeCalModal(){
  document.getElementById('calModal').classList.remove('open');
  document.body.style.overflow = '';
}
document.addEventListener('keydown', function(e){ if(e.key === 'Escape') closeCalModal(); });

// Reseñas: tarjetas que pasan solas cada 5 s; se pausan al tocar o pasar el mouse
(function(){
  var rail=document.getElementById('rail'),dots=document.getElementById('railDots');
  if(!rail||!dots)return;
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cards=[].slice.call(rail.querySelectorAll('.review')),cur=0,timer=null,paused=false,visible=false,resumeT=null;
  cards.forEach(function(c,k){
    var b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Ver reseña '+(k+1)+' de '+cards.length);
    b.addEventListener('click',function(){go(k);hold()});dots.appendChild(b);
  });
  var dotBtns=[].slice.call(dots.children);
  function off(k){return cards[k].offsetLeft-cards[0].offsetLeft}
  function maxIdx(){var lim=rail.scrollWidth-rail.clientWidth-2;for(var k=0;k<cards.length;k++){if(off(k)>=lim)return k}return cards.length-1}
  function go(k){var m=maxIdx();if(k>m)k=0;if(k<0)k=m;cur=k;rail.scrollTo({left:off(k),behavior:reduce?'auto':'smooth'})}
  function mark(){
    var x=rail.scrollLeft,best=0,bd=1e9,m=maxIdx();
    cards.forEach(function(c,k){var d=Math.abs(off(k)-x);if(d<bd){bd=d;best=k}});
    if(x>=rail.scrollWidth-rail.clientWidth-2)best=m;
    cur=best;
    dotBtns.forEach(function(b,k){b.hidden=k>m;b.setAttribute('aria-current',k===best?'true':'false')});
  }
  function tick(){if(!paused&&visible&&!document.hidden)go(cur+1)}
  function hold(){paused=true;clearTimeout(resumeT);resumeT=setTimeout(function(){paused=false},8000)}
  rail.addEventListener('scroll',function(){requestAnimationFrame(mark)},{passive:true});
  rail.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')paused=true});
  rail.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')paused=false});
  rail.addEventListener('touchstart',hold,{passive:true});
  rail.addEventListener('focusin',function(){paused=true});
  rail.addEventListener('focusout',function(){paused=false});
  var pv=document.getElementById('railPrev'),nx=document.getElementById('railNext');
  if(pv)pv.addEventListener('click',function(){go(cur-1);hold()});
  if(nx)nx.addEventListener('click',function(){go(cur+1);hold()});
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){visible=es[0].isIntersecting},{threshold:.3}).observe(rail);else visible=true;
  addEventListener('resize',mark,{passive:true});
  mark();
  if(!reduce)timer=setInterval(tick,5000);
})();
