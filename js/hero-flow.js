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
  var url = function(i){ return 'assets/flow/f' + String(i + 1).padStart(3, '0') + '.webp?v=cuadro1'; };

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
    var x = (W - dw) / 2, y = (H - dh) / 2;
    ctx.drawImage(im, x, y, dw, dh);
    // Algunas tomas de la tapa traen una sombra gris a la izquierda que termina en una línea recta.
    // Se suaviza solo ese fondo hacia blanco (la olla no se toca) para que no parezca un corte.
    var c = band(im);
    if(c){
      var sx = dw / im.naturalWidth, bl = x + c * sx, fw = Math.max(bl, W * 0.12);
      ctx.drawImage(im, c + 2, 0, 1, im.naturalHeight, bl - fw, y, fw + 2 * sx, dh);
      var g = ctx.createLinearGradient(bl - fw, 0, bl + 2 * sx, 0);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.fillRect(bl - fw, y, fw + 2 * sx, dh);
    }
    // La sombra de abajo llega al borde de la foto: se alarga y se desvanece para que no se vea una línea.
    var yb = Math.floor(y + dh) - 2, fh = Math.max(H - yb, 1);
    ctx.drawImage(canvas, 0, yb, W, 1, 0, yb, W, fh);
    var g2 = ctx.createLinearGradient(0, yb, 0, Math.min(H, yb + H * 0.05));
    g2.addColorStop(0, 'rgba(255,255,255,0)'); g2.addColorStop(1, 'rgba(255,255,255,1)');
    ctx.fillStyle = g2; ctx.fillRect(0, yb, W, fh);
  }
  var probe = document.createElement('canvas'), pctx = probe.getContext('2d', { willReadFrequently: true });
  function band(im){
    if(im._band !== undefined) return im._band;
    im._band = null;
    try{
      var nw = im.naturalWidth, nh = im.naturalHeight;
      probe.width = nw; probe.height = 1;
      pctx.drawImage(im, 0, Math.round(nh * 0.5), nw, 1, 0, 0, nw, 1);
      var d = pctx.getImageData(0, 0, nw, 1).data, v = function(k){ return (d[k*4] + d[k*4+1] + d[k*4+2]) / 3; };
      for(var k = 3; k < nw * 0.4; k++){
        if(v(k) < 251){
          var flat = true;
          for(var j = k; j < k + 12; j++) if(v(j) < 225 || v(j) > 252) { flat = false; break; }
          if(flat && v(k - 3) >= 253) im._band = k;
          break;
        }
      }
    }catch(e){}
    return im._band;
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
    var im = new Image(); im.crossOrigin = 'anonymous'; im.decoding = 'async'; imgs[i] = im;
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
  // Solo para revisar: con ?pasos en la dirección, las teclas 1 a 5 llevan a cada mecanismo.
  if(/[?&]pasos/.test(location.search)) window.addEventListener('keydown', function(e){
    var n = Number(e.key); if(!(n >= 1 && n <= 5)) return;
    var f = [30, 61, 72, 83, 98][n - 1], top = root.getBoundingClientRect().top + window.pageYOffset;
    window.scrollTo(0, Math.round(top + f / (N - 1) * pinTotal));
  });
  window.addEventListener('scroll', go, { passive: true });
  window.addEventListener('resize', function(){ size(); go(); }, { passive: true });
  if(window.ResizeObserver) new ResizeObserver(function(){ size(); go(); }).observe(canvas);
  go();
})();
