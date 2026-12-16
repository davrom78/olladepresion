// Menú del celular y fondo de fotos que cambia según la sección (estilo drcompany.online)
(function(){
  var b = document.getElementById('navMenu'), d = document.getElementById('navDrop');
  if(b && d){
    b.addEventListener('click', function(){ var abrir = d.hidden; d.hidden = !abrir; b.setAttribute('aria-expanded', String(abrir)); });
    d.addEventListener('click', function(e){ if(e.target.closest('a')){ d.hidden = true; b.setAttribute('aria-expanded', 'false'); } });
  }
  var box = document.getElementById('fondo');
  if(!box) return;
  var imgs = [].slice.call(box.querySelectorAll('img'));
  var marcas = [].slice.call(document.querySelectorAll('[data-fondo]'));
  var act = -1, pend = false;
  function fija(){
    pend = false;
    var linea = innerHeight * 0.55, k = 0;
    marcas.forEach(function(m){ if(m.getBoundingClientRect().top < linea) k = Number(m.getAttribute('data-fondo')) || 0; });
    if(k !== act){ act = k; imgs.forEach(function(im, i){ im.classList.toggle('on', i === k); }); }
  }
  function pide(){ if(!pend){ pend = true; requestAnimationFrame(fija); } }
  addEventListener('scroll', pide, {passive:true});
  addEventListener('resize', pide, {passive:true});
  fija();
})();
