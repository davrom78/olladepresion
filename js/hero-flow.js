// Inicio: video vertical de la olla (3 tomas unidas) que avanza con el scroll, dibujado cuadro por cuadro en un canvas.
// - Carga el cuadro 1 al instante y el resto después de que la página terminó de cargar (4 a la vez).
// - Con conexión 2G o "ahorro de datos" se queda en el primer cuadro.
// - Muestra los 5 mecanismos del folleto según el cuadro.
(function(){
  var N = 103;
  // Cuadro donde empieza cada mecanismo (1 al 5); antes del 9 se ve el titular
  var CH = [9, 56, 67, 78, 89];
  var root = document.querySelector('.hx');
  var canvas = document.getElementById('heroCanvas');
  if(!root || !canvas) return;
  var ctx = canvas.getContext('2d');
  var bar = document.getElementById('hxBar');
  var chs = [].slice.call(root.querySelectorAll('.hx-ch'));
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var c = navigator.connection || {};
  var ahorro = !!c.saveData || /(^|-)2g$/.test(c.effectiveType || '');
  var url = function(i){ return 'assets/flow/f' + String(i + 1).padStart(3, '0') + '.webp'; };

  var imgs = new Array(N), ok = new Array(N);
  var cur = 0, running = false, lastKey = '', W = 0, H = 0, pinTotal = 0, chOn = -2;

  function size(){
    var d = Math.min(window.devicePixelRatio || 1, 2);
    var w = canvas.clientWidth, h = canvas.clientHeight;
    if(Math.round(w * d) !== W || Math.round(h * d) !== H){ W = canvas.width = Math.round(w * d); H = canvas.height = Math.round(h * d); lastKey = ''; }
    pinTotal = root.offsetHeight - window.innerHeight;
  }
  function nearest(i){
    if(ok[i]) return i;
    for(var k = 1; k < N; k++){ if(i - k >= 0 && ok[i - k]) return i - k; if(i + k < N && ok[i + k]) return i + k; }
    return -1;
  }
  function draw(){
    var i = nearest(Math.round(cur));
    if(i < 0) return;
    var key = i + '|' + W + 'x' + H;
    if(key === lastKey) return;
    lastKey = key;
    // margen de 6% por lado: la olla y la tapa siempre completas dentro del cuadro
    var im = imgs[i], s = Math.min(W / im.naturalWidth, H / im.naturalHeight) * 0.88, dw = im.naturalWidth * s, dh = im.naturalHeight * s;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, W, H);
    ctx.drawImage(im, (W - dw) / 2, (H - dh) / 2, dw, dh);
  }
  function progress(){
    if(pinTotal <= 0) return 0;
    var p = -root.getBoundingClientRect().top / pinTotal;
    return p < 0 ? 0 : p > 1 ? 1 : p;
  }
  function ui(p, f){
    if(bar) bar.style.transform = 'scaleX(' + p.toFixed(3) + ')';
    var n = 0;
    for(var k = 0; k < CH.length; k++) if(f >= CH[k]) n = k + 1;
    if(n !== chOn){
      chOn = n;
      chs.forEach(function(el){ el.classList.toggle('on', Number(el.getAttribute('data-ch')) === n); });
      root.classList.toggle('past-1', n > 0);
    }
  }
  function tick(){
    var p = progress(), tgt = p * (N - 1), d = tgt - cur;
    if(reduce || Math.abs(d) < 0.05){ cur = tgt; running = false; } else { cur += d * 0.2; }
    draw(); ui(p, cur);
    if(running) requestAnimationFrame(tick);
  }
  function go(){ if(!running){ running = true; requestAnimationFrame(tick); } }
  function load(i, cb){
    if(imgs[i]){ cb && cb(); return; }
    var im = new Image(); im.decoding = 'async'; imgs[i] = im;
    im.onload = function(){ ok[i] = true; lastKey = ''; go(); cb && cb(); };
    im.onerror = function(){ cb && cb(); };
    im.src = url(i);
  }
  function afterLoad(fn){
    if(document.readyState === 'complete') setTimeout(fn, 150);
    else window.addEventListener('load', function(){ setTimeout(fn, 150); });
  }

  size();
  cur = progress() * (N - 1);
  var first = Math.round(cur);
  load(first, function(){
    go();
    if(ahorro) return;
    afterLoad(function(){
      var order = [], seen = {}; seen[first] = 1;
      [16, 8, 4, 2, 1].forEach(function(gap){ for(var j = 0; j < N; j += gap) if(!seen[j]){ seen[j] = 1; order.push(j); } });
      var k = 0, active = 0;
      (function next(){ while(active < 4 && k < order.length){ active++; load(order[k++], function(){ active--; next(); }); } })();
    });
  });
  window.addEventListener('scroll', go, { passive: true });
  window.addEventListener('resize', function(){ size(); go(); }, { passive: true });
  if(window.ResizeObserver) new ResizeObserver(function(){ size(); go(); }).observe(canvas);
  go();
})();
