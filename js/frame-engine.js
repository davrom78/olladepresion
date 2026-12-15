// Inicio: la olla gira con el scroll (cuadros webp en un canvas).
// - Carga el cuadro 1 al instante y el resto después de que la página terminó de cargar.
// - En celular baja uno de cada 2 cuadros (la mitad de datos). Con conexión 2G o "ahorro de datos" no baja más.
// - Movimiento suave (se acerca al cuadro pedido poco a poco). Con "reducir movimiento" salta directo.
// - Muestra 3 capítulos y una barra de avance mientras se baja.
(function(){
  var FRAME_COUNT = 241;
  var root = document.querySelector('.hx');
  var canvas = document.getElementById('heroCanvas');
  if(!root || !canvas) return;
  var ctx = canvas.getContext('2d');
  var bar = document.getElementById('hxBar');
  var chapters = [].slice.call(root.querySelectorAll('.hx-ch'));
  var mm = function(q){ return window.matchMedia && matchMedia(q).matches; };
  var movil = mm('(max-width: 760px), (pointer: coarse)');
  var reduce = mm('(prefers-reduced-motion: reduce)');
  var c = navigator.connection || {};
  var ahorro = !!c.saveData || /(^|-)2g$/.test(c.effectiveType || '');
  var STEP = Number(canvas.getAttribute('data-step')) || (movil ? 2 : 1);
  var path = function(i){ return 'assets/frames/frame_' + String(i + 1).padStart(4, '0') + '.webp'; };

  var imgs = new Array(FRAME_COUNT), ok = new Array(FRAME_COUNT);
  var cur = 0, tgt = 0, running = false, lastKey = '', W = 0, H = 0, pinTotal = 0, chOn = -1;

  function size(){
    var d = Math.min(window.devicePixelRatio || 1, 2);
    var w = canvas.clientWidth, h = canvas.clientHeight;
    if(Math.round(w * d) !== W || Math.round(h * d) !== H){ W = canvas.width = Math.round(w * d); H = canvas.height = Math.round(h * d); lastKey = ''; }
    pinTotal = root.offsetHeight - window.innerHeight;
  }
  function nearest(i){
    if(ok[i]) return i;
    for(var k = 1; k < FRAME_COUNT; k++){ if(i - k >= 0 && ok[i - k]) return i - k; if(i + k < FRAME_COUNT && ok[i + k]) return i + k; }
    return -1;
  }
  function draw(){
    var i = nearest(Math.round(cur));
    if(i < 0) return;
    var key = i + '|' + W + 'x' + H;
    if(key === lastKey) return;
    lastKey = key;
    var im = imgs[i], s = Math.max(W / im.naturalWidth, H / im.naturalHeight), dw = im.naturalWidth * s, dh = im.naturalHeight * s;
    ctx.drawImage(im, (W - dw) / 2, (H - dh) / 2, dw, dh);
  }
  function progress(){
    if(pinTotal <= 0) return 0;
    return Math.min(1, Math.max(0, -root.getBoundingClientRect().top / pinTotal));
  }
  function ui(p){
    if(bar) bar.style.transform = 'scaleX(' + p.toFixed(3) + ')';
    root.classList.toggle('past-1', p > 0.12);
    // capítulos: 0.18–0.42, 0.42–0.66, 0.66–0.92
    var n = p < 0.18 ? -1 : p < 0.42 ? 0 : p < 0.66 ? 1 : p < 0.92 ? 2 : -1;
    if(n !== chOn){ chapters.forEach(function(el, k){ el.classList.toggle('on', k === n); }); chOn = n; }
  }
  function tick(){
    var p = progress();
    tgt = p * (FRAME_COUNT - 1);
    var d = tgt - cur;
    if(reduce || Math.abs(d) < 0.3){ cur = tgt; running = false; } else { cur += d * 0.18; }
    draw(); ui(p);
    if(running) requestAnimationFrame(tick);
  }
  function go(){ if(!running){ running = true; requestAnimationFrame(tick); } }
  function load(i, cb){
    if(imgs[i]){ cb && cb(); return; }
    var im = new Image(); im.decoding = 'async'; imgs[i] = im;
    im.onload = function(){ ok[i] = true; lastKey = ''; go(); cb && cb(); };
    im.onerror = function(){ cb && cb(); };
    im.src = path(i);
  }
  function afterLoad(fn){
    if(document.readyState === 'complete') setTimeout(fn, 150);
    else window.addEventListener('load', function(){ setTimeout(fn, 150); });
  }

  size();
  cur = tgt = progress() * (FRAME_COUNT - 1);
  var first = Math.min(FRAME_COUNT - 1, Math.round(cur / STEP) * STEP);
  load(first, function(){
    go();
    if(ahorro) return;
    afterLoad(function(){
      // primero cuadros salteados (para que gire completo rápido) y luego los del medio, 4 a la vez
      var order = [], seen = {};
      seen[first] = 1;
      [32, 16, 8, 4, 2, 1].forEach(function(gap){
        if(gap < STEP) return;
        for(var j = 0; j < FRAME_COUNT; j += gap){ if(j % STEP === 0 && !seen[j]){ seen[j] = 1; order.push(j); } }
      });
      var k = 0, active = 0;
      (function next(){ while(active < 4 && k < order.length){ active++; load(order[k++], function(){ active--; next(); }); } })();
    });
  });

  window.addEventListener('scroll', go, { passive: true });
  window.addEventListener('resize', function(){ size(); go(); }, { passive: true });
  if(window.ResizeObserver) new ResizeObserver(function(){ size(); go(); }).observe(root);
  go();
})();
