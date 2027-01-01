/* RISEE · menú, barra de contacto en celular, formulario y demostraciones. Sin librerías. */
(function () {
  'use strict';
  var d = document;
  var $ = function (s) { return d.querySelector(s); };
  var quieto = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  var hayIO = 'IntersectionObserver' in window;

  /* ---------- año del pie ---------- */
  d.querySelectorAll('.anio').forEach(function (e) { e.textContent = new Date().getFullYear(); });

  /* ---------- menú en celular ---------- */
  var boton = $('.menu'), nav = $('#nav');
  function menu(abrir) {
    nav.classList.toggle('abierto', abrir);
    boton.setAttribute('aria-expanded', abrir);
    boton.textContent = abrir ? 'Cerrar' : 'Menú';
  }
  if (boton && nav) {
    boton.addEventListener('click', function () { menu(!nav.classList.contains('abierto')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('abierto')) { menu(false); boton.focus(); }
    });
  }

  /* ---------- barra fija de contacto (celular) ----------
     Aparece cuando los botones de la portada ya quedaron arriba y se esconde al llegar al formulario. */
  var barra = $('.barra'), inicio = $('.btns'), fin = $('#contacto');
  if (barra && inicio && fin && hayIO) {
    var enInicio = true, enFin = false;
    var ojo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.target === inicio) enInicio = e.isIntersecting || e.boundingClientRect.top > 0;
        else enFin = e.isIntersecting || e.boundingClientRect.top < 0;
      });
      barra.classList.toggle('ver', !enInicio && !enFin);
    });
    ojo.observe(inicio); ojo.observe(fin);
  }

  /* ---------- corre una animación solo mientras se ve en pantalla ---------- */
  function mientrasSeVea(el, arrancar, parar, cuanto) {
    if (!hayIO) { arrancar(); return; }
    new IntersectionObserver(function (es) {
      if (es[es.length - 1].isIntersecting) arrancar(); else parar();
    }, { threshold: cuanto || .15 }).observe(el);
  }

  /* ---------- demostración del alcoholímetro: rostro, soplido, resultado ---------- */
  d.querySelectorAll('.sim').forEach(function (svg) {
    if (quieto) return;                       // se queda en la vista fija del HTML
    var guion = [[1, 1500], [2, 1900], [3, 2800], [1, 1500], [2, 1900], [4, 4200]];
    var i = 0, reloj = null;
    function paso() {
      svg.setAttribute('data-e', guion[i][0]);
      reloj = setTimeout(paso, guion[i][1]);
      i = (i + 1) % guion.length;
    }
    mientrasSeVea(svg, function () { if (!reloj) paso(); }, function () { clearTimeout(reloj); reloj = null; });
  });

  /* ---------- rack animado ----------
     data-guion trae "paso:duración"; data-lista, el id de la lista que se ilumina al mismo ritmo. */
  d.querySelectorAll('.anim').forEach(function (caja) {
    var svg = caja.querySelector('svg'), pausa = caja.querySelector('.pausa');
    var guion = caja.dataset.guion.split(',').map(function (p) { p = p.split(':'); return { n: p[0], ms: +p[1] }; });
    var lista = d.getElementById(caja.dataset.lista);
    var puntos = [].slice.call(svg.querySelectorAll('.r-ok circle'));
    var i = 0, reloj = null, prueba = null, visible = false, corriendo = !quieto;

    function avance(k) {                       // k puntos probados de 24
      puntos.forEach(function (c, n) { c.classList.toggle('si', n < k); });
      svg.querySelector('.r-num').textContent = 'A' + ('0' + Math.max(k, 1)).slice(-2);
      svg.querySelector('.r-cta').textContent = k + ' de ' + puntos.length;
      svg.querySelector('.r-b1').style.transform = 'scaleX(' + k / puntos.length + ')';
      svg.classList.toggle('probando', k < puntos.length);
      svg.querySelector('.r-x3').textContent = k === puntos.length ? 'PASS' : '···';
    }
    function mostrar(n) {
      clearInterval(prueba);
      i = n;
      var paso = guion[n].n, k = 0;
      svg.setAttribute('data-p', paso);
      caja.querySelectorAll('[data-n]').forEach(function (e) {
        if (e.tagName === 'P') e.classList.toggle('ver', e.dataset.n === paso);
        else e.setAttribute('aria-pressed', e.dataset.n === paso);
      });
      if (lista) [].forEach.call(lista.children, function (li, q) { li.classList.toggle('activa', q === n); });
      if ((paso === '3' || paso === 'c') && !quieto) {
        avance(0);
        prueba = setInterval(function () { avance(++k); if (k === puntos.length) clearInterval(prueba); }, 110);
      } else avance(puntos.length);
    }
    function seguir() {
      clearTimeout(reloj);
      if (!corriendo || !visible) return;
      reloj = setTimeout(function () { mostrar((i + 1) % guion.length); seguir(); }, guion[i].ms);
    }
    function rotulo() { pausa.textContent = corriendo ? 'Pausar' : 'Reproducir'; }

    caja.classList.add('lista');
    if (lista) lista.classList.add('sigue');
    rotulo();
    if (quieto) mostrar(2);
    pausa.addEventListener('click', function () {
      corriendo = !corriendo; rotulo();
      if (corriendo) { mostrar((i + 1) % guion.length); seguir(); } else clearTimeout(reloj);
    });
    caja.querySelectorAll('button[data-n]').forEach(function (b, n) {
      b.addEventListener('click', function () { corriendo = false; rotulo(); clearTimeout(reloj); mostrar(n); });
    });
    var empezo = false;
    mientrasSeVea(svg, function () {
      visible = true;
      if (!empezo && corriendo) { empezo = true; mostrar(0); }
      seguir();
    }, function () { visible = false; clearTimeout(reloj); }, .35);
  });

  /* ---------- demostración del inventario criptográfico ---------- */
  var inv = $('#inventario');
  if (inv) {
    var filas = [].slice.call(inv.querySelectorAll('.activo'));
    var pintar = function (k) {
      var c = { vul: 0, mig: 0, ok: 0 };
      filas.forEach(function (f, n) { f.classList.toggle('ya', n < k); if (n < k) c[f.dataset.s]++; });
      $('#nAvance').textContent = k + ' de ' + filas.length;
      $('#nVul').textContent = c.vul; $('#nMig').textContent = c.mig; $('#nOk').textContent = c.ok;
    };
    if (!quieto) {
      var k = 0, t = null;
      var avanza = function () {
        k = k >= filas.length ? 0 : k + 1; pintar(k);
        t = setTimeout(avanza, k === filas.length ? 5000 : 850);
      };
      mientrasSeVea(inv, function () { if (!t) avanza(); }, function () { clearTimeout(t); t = null; });
    }
  }

  /* ---------- formulario: se envía a Formspree sin salir de la página ---------- */
  var form = $('#cotizar');
  if (form) {
    var msj = form.querySelector('.msj'), enviar = form.querySelector('button[type=submit]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      msj.className = 'msj'; msj.textContent = '';
      enviar.disabled = true;
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (r) {
          if (!r.ok) throw new Error(r.status);
          form.reset();
          msj.className = 'msj si';
          msj.textContent = 'Solicitud enviada. Le respondemos en menos de 24 horas.';
        })
        .catch(function () {
          msj.className = 'msj no';
          msj.textContent = 'No se pudo enviar. Escríbanos por WhatsApp al +502 5504-0391 o a cx@risee.net.';
        })
        .then(function () { enviar.disabled = false; });
    });
  }
})();
