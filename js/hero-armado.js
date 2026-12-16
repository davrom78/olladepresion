// Inicio: la olla oficial (piezas recortadas del video de Royal Prestige, sin cambiarlas) se desarma al bajar,
// se nombran los 5 mecanismos del folleto y al final hay zoom a la perilla indicadora de presión.
// Las piezas están en un "mundo" de 1080x1920 (las coordenadas del cuadro original) y una cámara lo encuadra.
(function(){
  var root = document.querySelector('.hx');
  var world = document.getElementById('hxWorld');
  if(!root || !world) return;
  var bar = document.getElementById('hxBar');
  var view = root.querySelector('.hx-view');
  var chs = [].slice.call(root.querySelectorAll('.hx-ch'));
  var dots = {}; [].forEach.call(root.querySelectorAll('.hx-dot'), function(d){ dots[d.getAttribute('data-dot')] = d; });
  var pz = {}; [].forEach.call(world.querySelectorAll('.pz'), function(im){ pz[im.getAttribute('data-n')] = im; });
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Cuánto baja cada pieza para quedar armada (px del cuadro), cuándo empieza a moverse y si se esconde armada
  var PIECES = {
    perilla:  { dy: 895, delay: 0.00 },
    cubierta: { dy: 845, delay: 0.06 },
    anillos:  { dy: 575, delay: 0.12, hide: true },
    tapa:     { dy: 575, delay: 0.18 },
    tapitas:  { dy: 575, delay: 0.24, hide: true },
    empaque:  { dy: 235, delay: 0.30, hide: true },
    pieza:    { dy: 235, delay: 0.34, hide: true },
    olla:     { dy: 0,   delay: 0 }
  };
  // Encuadres de la cámara (x0, y0, x1, y1 en px del cuadro)
  var BOX_ARMADA = [456, 1132, 1070, 1694];
  var BOX_ABIERTA = [450, 180, 1070, 1690];
  var BOX_PERILLA = [604, 262, 884, 522];

  var lerp = function(a, b, t){ return a + (b - a) * t; };
  var clamp = function(v){ return v < 0 ? 0 : v > 1 ? 1 : v; };
  var ease = function(t){ return t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2; };
  var seg = function(p, a, b){ return clamp((p - a) / (b - a)); };

  var W = 0, H = 0, movil = false, pinTotal = 0, running = false, last = -1, chOn = -2;

  function size(){
    W = window.innerWidth; H = window.innerHeight;
    movil = W <= 760;
    pinTotal = root.offsetHeight - H;
    last = -1;
  }
  // Zona de la pantalla donde se dibuja la olla
  function viewRect(open){
    if(movil){
      var top = 72;
      var shortH = H * 0.34;
      var tallH = H - top - (H < 700 ? 170 : 200);
      return { x: 0, y: top, w: W, h: lerp(shortH, tallH, open) };
    }
    var x = W * 0.46;
    return { x: x, y: 70, w: W - x - W * 0.03, h: H - 110 };
  }
  function fit(box, r){
    var bw = box[2] - box[0], bh = box[3] - box[1];
    var s = Math.min(r.w / bw, r.h / bh);
    return { s: s, x: r.x + (r.w - bw * s) / 2 - box[0] * s, y: r.y + (r.h - bh * s) / 2 - box[1] * s };
  }
  function mixBox(a, b, t){ return [lerp(a[0],b[0],t), lerp(a[1],b[1],t), lerp(a[2],b[2],t), lerp(a[3],b[3],t)]; }

  function progress(){
    if(pinTotal <= 0) return 0;
    return clamp(-root.getBoundingClientRect().top / pinTotal);
  }

  function render(p){
    // 0.06–0.36 se desarma · 0.36–0.80 mecanismos 1 a 4 · 0.80–0.94 zoom a la perilla (5)
    var t = seg(p, 0.06, 0.36);
    var open = ease(seg(p, 0.04, 0.16));
    var zoom = ease(seg(p, 0.80, 0.94));
    var box = mixBox(mixBox(BOX_ARMADA, BOX_ABIERTA, ease(t)), BOX_PERILLA, zoom);
    var cam = fit(box, viewRect(open));
    world.style.transform = 'translate(' + cam.x.toFixed(1) + 'px,' + cam.y.toFixed(1) + 'px) scale(' + cam.s.toFixed(4) + ')';
    world.style.setProperty('--inv', (1 / cam.s).toFixed(3));

    for(var n in PIECES){
      var c = PIECES[n], im = pz[n]; if(!im) continue;
      var k = ease(clamp((t - c.delay) / (1 - c.delay)));
      im.style.transform = 'translateY(' + (c.dy * (1 - k)).toFixed(1) + 'px)';
      if(c.hide) im.style.opacity = clamp((k - 0.25) / 0.35).toFixed(2);
    }

    var n2 = p < 0.07 ? -1 : p < 0.36 ? 0 : p < 0.47 ? 1 : p < 0.58 ? 2 : p < 0.69 ? 3 : p < 0.80 ? 4 : 5;
    if(n2 !== chOn){
      chOn = n2;
      chs.forEach(function(el){ el.classList.toggle('on', Number(el.getAttribute('data-ch')) === n2); });
      for(var d in dots) dots[d].classList.toggle('on', Number(d) === n2);
      if(pz.tapa) pz.tapa.classList.toggle('glow', n2 === 3 || n2 === 4);
      root.classList.toggle('past-1', n2 >= 0);
    }
    if(bar) bar.style.transform = 'scaleX(' + p.toFixed(3) + ')';
  }

  var cur = 0;
  function tick(){
    var target = progress();
    var d = target - cur;
    if(reduce || Math.abs(d) < 0.0008){ cur = target; running = false; } else { cur += d * 0.2; }
    if(cur !== last){ render(cur); last = cur; }
    if(running) requestAnimationFrame(tick);
  }
  function go(){ if(!running){ running = true; requestAnimationFrame(tick); } }

  function start(){
    size(); cur = progress(); render(cur); last = cur;
    document.documentElement.classList.add('js-ready');
    window.addEventListener('scroll', go, { passive: true });
    window.addEventListener('resize', function(){ size(); go(); }, { passive: true });
  }
  // Espera a que las piezas carguen (son livianas) para no mostrar la olla a medias
  var imgs = [].slice.call(world.querySelectorAll('img')), left = imgs.length;
  var done = function(){ if(--left === 0) start(); };
  imgs.forEach(function(im){ if(im.complete) done(); else { im.addEventListener('load', done); im.addEventListener('error', done); } });
})();
