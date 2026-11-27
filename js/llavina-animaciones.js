/* ==========================================================================
   Motor Llavina · Animaciones (Lenis 1.1.13 + GSAP 3.12.5 + ScrollTrigger)

   Todo se engancha a CLASES CSS, que en Elementor se asignan en
   Avanzado > Clases CSS. Funciona igual con el marcado que genera Elementor
   (si la clase está en el widget, el JS busca dentro el h1/h2/p o la imagen).

   ESTRUCTURA
   · ll-loader            Cortina de entrada con el monograma.
   · ll-header            Encabezado fijo: transparente arriba y azul al pasar de 120 px de scroll.
   · ll-flotante          Botón "¿Hablamos?": aparece tras el hero, se oculta en el footer.
   · ll-magnetic          El botón se deja "atraer" por el cursor.

   HERO
   · ll-hero              Telón: se oscurece y se queda atrás mientras la intro sube por encima.
                          Su <video> de fondo se pausa cuando el hero queda tapado.
                          El texto del lugar sale de data-lugar o del alt de la imagen.
   · ll-hero-intro        Entrada escalonada de sus hijos tras la cortina.

   TEXTO
   · ll-split             Titular que sube línea a línea desde una máscara.
   · ll-text-scrub        Párrafo que se "tiñe" palabra a palabra al hacer scroll.
   · ll-anim-tag          Etiqueta roja que se despliega de izquierda a derecha.
   · ll-anim-pop          Aparece creciendo con un pequeño rebote.
   · ll-carrusel          Carrusel de testimonios (hijos .ll-testimonio). Crea flechas y puntos.

   BLOQUES
   · ll-anim-up           Aparece subiendo.
   · ll-anim-stagger      Sus hijos directos aparecen uno detrás de otro.
   · ll-anim-stagger-x    Igual, entrando desde la derecha.
   · ll-anim-reveal       Imagen/tarjeta revelada con máscara de abajo arriba y zoom interior.
   · ll-anim-reveal-x     Igual, de izquierda a derecha.
   · ll-anim-lines        Las líneas (bordes) de sus hijos se dibujan una a una.
   · ll-hito              Línea de tiempo: cada fila es sticky y aparecen de una en una.
   · ll-expand            Imagen que se expande hasta ocupar todo el ancho.
   · ll-parallax          Parallax de la imagen que contiene.
   · ll-zoom-out          La imagen se aleja (escala 1,25 → 1) durante el scroll.
   · ll-speed-lento / ll-speed-rapido   El bloque se mueve más lento / rápido que el scroll.
   · ll-drift             Decoración que se desplaza en diagonal con el scroll.
   · ll-counter           Cuenta hasta el número escrito en el propio texto (admite "150.000").
   · ll-linea-roja        Línea que se dibuja al entrar en pantalla.

   En WordPress: encolar lenis, gsap y ScrollTrigger y después este archivo,
   en el footer y con dependencia ['lenis', 'gsap', 'gsap-scrolltrigger'].
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var loader = document.querySelector('.ll-loader');
  var header = document.querySelector('.ll-header');
  var altoHeaderScroll = function () { return parseInt(getComputedStyle(root).getPropertyValue('--alto-header-scroll'), 10) || 0; };

  if (!window.gsap || !window.ScrollTrigger) { if (loader) loader.remove(); return; }
  // La experiencia empieza siempre arriba (cortina + hero); evita restaurar el scroll al recargar
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (!location.hash) window.scrollTo(0, 0);
  gsap.registerPlugin(ScrollTrigger);
  if (reduce) root.classList.add('ll-reduce');

  /* Elemento de texto real dentro de un widget (Elementor pone la clase en el envoltorio) */
  var textoDe = function (el) { return el.matches('h1,h2,h3,h4,p,blockquote') ? el : (el.querySelector('h1,h2,h3,h4,p,blockquote') || el); };

  /* Parte un texto en palabras conservando <em>, <strong> y <br> */
  function partir(el) {
    if (el.__llPartido) return el.__llPartido;
    var palabras = [];
    (function recorrer(nodo) {
      Array.prototype.slice.call(nodo.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (trozo) {
            if (!trozo) return;
            if (/^\s+$/.test(trozo)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'll-w';
            var i = document.createElement('span'); i.className = 'll-w__in'; i.textContent = trozo;
            w.appendChild(i); frag.appendChild(w); palabras.push(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') recorrer(n);
      });
    })(el);
    el.__llPartido = palabras;
    return palabras;
  }
  /* Índice de línea de cada palabra (según su posición vertical) */
  function lineas(palabras) {
    var tops = [], idx = [];
    palabras.forEach(function (w) {
      var t = Math.round(w.offsetTop);
      var l = tops.indexOf(t); if (l === -1) { tops.push(t); l = tops.length - 1; }
      idx.push(l);
    });
    return idx;
  }

  /* ---------- Lenis: scroll suave sincronizado con ScrollTrigger ---------- */
  var lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ duration: 1.2, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); } });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  /* Enlaces a anclas con Lenis, compensando el header */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href');
    if (id === '#') { e.preventDefault(); return; }
    var destino = id === '#top' ? 0 : document.querySelector(id);
    if (destino === null) return;
    e.preventDefault();
    var y = destino === 0 ? 0 : destino.getBoundingClientRect().top + window.scrollY;
    var offset = -altoHeaderScroll();
    if (lenis) lenis.scrollTo(destino, { offset: offset, duration: 1.6 });
    else window.scrollTo({ top: y + offset, behavior: reduce ? 'auto' : 'smooth' });
  });

  /* ---------- Header: transparente arriba; azul al pasar de 120 px ---------- */
  if (header) {
    var UMBRAL = 120;
    ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: function (self) { header.classList.toggle('is-scrolled', self.scroll() > UMBRAL); }
    });
    header.classList.toggle('is-scrolled', window.scrollY > UMBRAL);
  }
  /* ---------- Botón flotante ---------- */
  var flot = document.querySelector('.ll-flotante');
  if (flot) {
    gsap.set(flot, { autoAlpha: 0, y: 24, scale: .9 });
    var heroEl = document.querySelector('.ll-hero'), footerEl = document.querySelector('.ll-footer'), visible = false;
    ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: function (self) {
        var y = self.scroll();
        var v = (!heroEl || y > heroEl.offsetHeight * .8) && (!footerEl || y + window.innerHeight < footerEl.offsetTop);
        if (v === visible) return;
        visible = v;
        gsap.to(flot, { autoAlpha: v ? 1 : 0, y: v ? 0 : 24, scale: v ? 1 : .9, duration: .5, ease: v ? 'back.out(1.8)' : 'power2.in', overwrite: true });
      }
    });
  }

  /* ---------- Vídeo del hero: se pausa cuando el hero queda tapado ---------- */
  var hero = document.querySelector('.ll-hero');
  var video = hero ? hero.querySelector('video') : null;
  if (video) {
    video.muted = true;
    var reproducir = function () { var p = video.play(); if (p && p.catch) p.catch(function () {}); };
    reproducir();
    if (reduce) { video.pause(); video.removeAttribute('autoplay'); }
  }

  if (reduce) { if (loader) loader.remove(); return; }

  /* ---------- Cortina de entrada + intro del hero ---------- */
  var intro = gsap.timeline({ defaults: { ease: 'expo.out' }, paused: true });
  if (hero) {
    var h1 = hero.querySelector('.ll-split');
    var palabrasH1 = h1 ? partir(textoDe(h1)) : [];
    var lH1 = lineas(palabrasH1);
    intro.fromTo('.ll-hero__media', { scale: 1.2 }, { scale: 1, duration: 2.4, ease: 'expo.out' }, 0);
    $('.ll-anim-tag', hero).forEach(function (t) { intro.fromTo(t, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'expo.inOut' }, .2); });
    intro.from(palabrasH1.map(function (w) { return w.firstChild; }), { yPercent: 115, duration: 1.4, stagger: function (i) { return lH1[i] * .14 + i * .02; } }, .45);
    $('.ll-hero-intro', hero).forEach(function (g) { intro.from(g.children, { y: 30, autoAlpha: 0, duration: 1.2, stagger: .12 }, .9); });
    intro.from('.ll-scroll', { autoAlpha: 0, y: 20, duration: 1 }, 1.2);
  }
  if (loader) {
    if (lenis) lenis.stop();
    var marca = loader.querySelector('.ll-loader__marca');
    gsap.timeline({ onComplete: function () { loader.remove(); if (lenis) lenis.start(); } })
      .from(marca, { y: 30, autoAlpha: 0, duration: .8, ease: 'power3.out' })
      .to(loader.querySelector('.ll-loader__linea'), { scaleX: 1, duration: .9, ease: 'power2.inOut' }, .2)
      .to(marca, { y: -30, autoAlpha: 0, duration: .5, ease: 'power2.in' }, 1.05)
      .to(loader, { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, 1.2)
      .call(function () { intro.play(); }, null, 1.45);
  } else intro.play();

  /* Hero "telón": mientras la intro sube por encima, el hero se oscurece y retrocede */
  if (hero) {
    var tlTelon = gsap.timeline({ scrollTrigger: {
      trigger: hero, start: 'top top', end: 'bottom top', scrub: true,
      onLeave: function () { gsap.set(hero, { visibility: 'hidden' }); if (video) video.pause(); },
      onEnterBack: function () { gsap.set(hero, { visibility: 'visible' }); if (video) reproducir(); }
    } });
    tlTelon.to('.ll-hero__dim', { opacity: .65, ease: 'none' }, 0)
      .to(hero.querySelector('.ll-hero__content'), { yPercent: -40, ease: 'none' }, 0)
      .to('.ll-hero__media', { yPercent: -15, ease: 'none' }, 0);
    gsap.to('.ll-scroll span', { y: 10, opacity: 0, duration: 1.4, ease: 'power2.in', repeat: -1, repeatDelay: .3 });
  }

  /* ---------- Titulares línea a línea ---------- */
  $('.ll-split').forEach(function (el) {
    if (el.closest('.ll-hero')) return;
    var t = textoDe(el), ps = partir(t), ls = lineas(ps);
    gsap.from(ps.map(function (w) { return w.firstChild; }), {
      yPercent: 115, rotate: 4, duration: 1.3, ease: 'expo.out',
      stagger: function (i) { return ls[i] * .12 + i * .015; },
      scrollTrigger: { trigger: t, start: 'top 88%', once: true }
    });
  });

  /* ---------- Párrafos que se tiñen palabra a palabra ---------- */
  $('.ll-text-scrub').forEach(function (el) {
    var ps = partir(textoDe(el));
    gsap.fromTo(ps, { opacity: .12 }, { opacity: 1, ease: 'none', stagger: .1, scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true } });
  });

  /* ---------- Etiquetas rojas ---------- */
  $('.ll-anim-tag').forEach(function (el) {
    if (el.closest('.ll-hero')) return;
    gsap.fromTo(el, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });
  $('.ll-anim-pop').forEach(function (el) {
    gsap.from(el, { scale: 0, rotate: -25, duration: 1.2, ease: 'elastic.out(1, .5)', scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
  });

  /* ---------- Bloques ---------- */
  $('.ll-anim-up').forEach(function (el) {
    gsap.from(el, { y: 50, autoAlpha: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });
  $('.ll-anim-stagger').forEach(function (el) {
    gsap.from(el.children, { y: 60, autoAlpha: 0, duration: 1.3, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
  });
  $('.ll-anim-stagger-x').forEach(function (el) {
    gsap.from(el.children, { x: 80, autoAlpha: 0, duration: 1.3, ease: 'expo.out', stagger: .09, scrollTrigger: { trigger: el, start: 'top 80%', once: true } });
  });
  var revelar = function (el, desde) {
    var interior = el.querySelector('img');
    var tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
    tl.fromTo(el, { clipPath: desde }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut' }, 0);
    if (interior && !el.classList.contains('ll-parallax')) tl.from(interior, { scale: 1.3, duration: 2, ease: 'expo.out' }, .2);
    if (!interior) tl.from(el.children, { y: 40, autoAlpha: 0, duration: 1.2, ease: 'expo.out', stagger: .08 }, .7);
    return tl;
  };
  $('.ll-anim-reveal').forEach(function (el, i) { revelar(el, 'inset(100% 0% 0% 0%)').delay((i % 3) * .12); });
  $('.ll-anim-reveal-x').forEach(function (el) { revelar(el, 'inset(0% 100% 0% 0%)'); });
  $('.ll-anim-lines').forEach(function (el) {
    var hijos = Array.prototype.slice.call(el.children);
    var tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 80%', once: true } });
    hijos.forEach(function (h, i) {
      tl.fromTo(h, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'expo.inOut' }, i * .14)
        .from(h.firstElementChild, { x: -30, autoAlpha: 0, duration: 1, ease: 'expo.out' }, i * .14 + .45)
        .from(h.lastElementChild, { autoAlpha: 0, duration: .8, ease: 'power2.out' }, i * .14 + .6); // la flecha tiene transición CSS propia: solo opacidad
    });
  });

  /* ---------- Línea de tiempo: los hitos aparecen de uno en uno ----------
     Cada fila (.ll-hito) es sticky en el centro de la pantalla. Mientras la siguiente
     sube, la anterior se aleja y se desvanece; al llegar, la nueva se ilumina. */
  var hitos = $('.ll-hito');
  // El título fijo se retira justo antes de que las filas dejen de estar fijas y suban,
  // para que no se superponga con ellas al final de la línea de tiempo
  var cabeceraHist = document.querySelector('.ll-historia__head');
  var listaHitos = document.querySelector('.ll-hitos');
  if (cabeceraHist && listaHitos && hitos.length) {
    var ultimo = hitos[hitos.length - 1];
    var finFijo = function () { return 236 + (hitos.length - 1) * 12 + ultimo.offsetHeight; }; // mismo "top" que se asigna abajo
    gsap.to(cabeceraHist, {
      autoAlpha: 0, y: -40, ease: 'none',
      scrollTrigger: {
        trigger: listaHitos, scrub: true, invalidateOnRefresh: true,
        start: function () { return 'bottom ' + (finFijo() + 220) + 'px'; },
        end: function () { return 'bottom ' + finFijo() + 'px'; }
      }
    });
  }
  hitos.forEach(function (fila, i) {
    var anyo = fila.querySelector('.ll-hito__anyo');
    var foto = fila.querySelector('.ll-hito__foto');
    var txt = fila.querySelectorAll('.ll-hito__txt > *');
    // Entrada al subir a su sitio
    var tl = gsap.timeline({ scrollTrigger: { trigger: fila, start: 'top 88%', end: 'top 55%', scrub: .6 } });
    tl.from(anyo, { yPercent: 70, autoAlpha: 0, ease: 'power2.out' }, 0)
      .from(fila.querySelector('.ll-hito__punto'), { scale: 0, ease: 'back.out(3)' }, .1)
      .from(txt, { y: 40, autoAlpha: 0, stagger: .08, ease: 'power2.out' }, .1);
    if (foto) tl.fromTo(foto, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.inOut' }, 0)
      .from(foto.querySelector('img'), { scale: 1.35, ease: 'power2.out' }, 0);
    // Activo mientras ocupa el centro
    var sig = hitos[i + 1];
    ScrollTrigger.create({ trigger: fila, start: 'top 60%', endTrigger: sig || fila, end: sig ? 'top 60%' : 'bottom top', toggleClass: 'is-activo' });
    // Apilado: cada fila se fija un poco más abajo que la anterior, así asoman sus bordes
    var tope = 236 + i * 12;
    fila.style.top = tope + 'px';
    // Mientras sube la siguiente, esta se encoge un poco y su contenido se atenúa
    if (sig) {
      var hasta = 'top ' + (tope + 12) + 'px';
      gsap.to(fila, { scale: .96, ease: 'none', scrollTrigger: { trigger: sig, start: 'top bottom', end: hasta, scrub: true } });
      gsap.to(fila.children, { opacity: .18, ease: 'none', scrollTrigger: { trigger: sig, start: 'top 70%', end: hasta, scrub: true } });
    }
  });
  /* ---------- Imagen que se expande ---------- */
  $('.ll-expand').forEach(function (el) {
    var img = el.querySelector('img');
    var tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top bottom', end: 'center center', scrub: true } });
    tl.fromTo(el, { clipPath: 'inset(8% 22% 8% 22% round 4px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none' }, 0);
    if (img) tl.fromTo(img, { scale: 1.3 }, { scale: 1, ease: 'none' }, 0);
  });

  /* ---------- Parallax, zoom y velocidades ---------- */
  $('.ll-parallax').forEach(function (el, i) {
    var img = el.querySelector('img');
    if (!img) return;
    var rango = [14, 22, 10][i % 3];
    gsap.set(img, { height: (100 + rango * 2) + '%', maxWidth: 'none', yPercent: 0, top: 0, position: 'relative' });
    gsap.fromTo(img, { y: function () { return -el.offsetHeight * rango / 100 * 2; } }, { y: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
  });
  $('.ll-zoom-out').forEach(function (el) {
    var img = el.querySelector('img') || el;
    gsap.fromTo(img, { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  $('.ll-speed-lento, .ll-speed-rapido').forEach(function (el) {
    var d = el.classList.contains('ll-speed-rapido') ? -90 : 40;
    gsap.fromTo(el, { y: -d / 2 }, { y: d / 2, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  $('.ll-drift').forEach(function (el) {
    gsap.fromTo(el, { x: 60, y: -40, rotate: -4 }, { x: -60, y: 40, rotate: 4, ease: 'none', scrollTrigger: { trigger: el.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* ---------- Contadores ---------- */
  var formatear = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  $('.ll-counter').forEach(function (el) {
    var fin = parseInt(el.textContent.replace(/\D/g, ''), 10);
    if (isNaN(fin)) return;
    var obj = { v: 0 };
    el.textContent = '0';
    gsap.to(obj, { v: fin, duration: 2.4, ease: 'expo.out', onUpdate: function () { el.textContent = formatear(Math.round(obj.v)); }, scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });

  /* ---------- Línea roja ---------- */
  $('.ll-linea-roja').forEach(function (el) {
    gsap.fromTo(el, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 90%', end: 'bottom 60%', scrub: true } });
  });

  /* ---------- Mapa: el pin cae con rebote y late ---------- */
  var pin = document.querySelector('.ll-pin');
  if (pin) {
    gsap.from(pin.querySelector('.ll-pin__punto'), { y: -120, autoAlpha: 0, duration: 1.1, ease: 'bounce.out', scrollTrigger: { trigger: pin.parentNode, start: 'top 60%', once: true } });
    gsap.from(pin.querySelector('.ll-pin__tip'), { y: 20, autoAlpha: 0, duration: .8, ease: 'back.out(2)', delay: .9, scrollTrigger: { trigger: pin.parentNode, start: 'top 60%', once: true } });
  }
  $('.ll-pin__pulso').forEach(function (el, i) {
    gsap.fromTo(el, { scale: .6, opacity: 1 }, { scale: 1.15, opacity: .35, duration: 2.4, ease: 'power1.out', repeat: -1, delay: i * .4 });
  });

  /* ---------- Botones magnéticos ---------- */
  if (window.matchMedia('(hover: hover)').matches) {
    $('.ll-magnetic').forEach(function (el) {
      var xTo = gsap.quickTo(el, 'x', { duration: .6, ease: 'power3.out' });
      var yTo = gsap.quickTo(el, 'y', { duration: .6, ease: 'power3.out' });
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * .3);
        yTo((e.clientY - r.top - r.height / 2) * .4);
      });
      el.addEventListener('mouseleave', function () {
        gsap.to(el, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, .35)', overwrite: 'auto' });
      });
    });
  }

  window.addEventListener('load', function () {
    var arriba = function () { window.scrollTo(0, 0); if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); };
    if (!location.hash) { arriba(); setTimeout(arriba, 0); }
    ScrollTrigger.refresh();
  });
})();

/* ==========================================================================
   Centros: filtro + selección en el mapa (va dentro del widget HTML del bloque)
   ========================================================================== */
(function () {
  'use strict';
  var bloque = document.querySelector('.ll-centros');
  if (!bloque) return;
  var pin = bloque.querySelector('.ll-pin');
  var centros = Array.prototype.slice.call(bloque.querySelectorAll('.ll-centro'));
  var botones = Array.prototype.slice.call(bloque.querySelectorAll('[data-filtro]'));
  if (!pin || !centros.length) return;

  function activar(c) {
    if (c.classList.contains('is-activo') && pin.dataset.x === c.dataset.x) return;
    centros.forEach(function (o) { o.classList.toggle('is-activo', o === c); });
    var tip = bloque.querySelector('.ll-pin__tip');
    var dato = function (sel) { var n = c.querySelector(sel); return n ? n.textContent : ''; };
    // La ficha del mapa copia los datos del centro del listado: no hay que introducirlos dos veces
    bloque.querySelector('.ll-pin__marca').textContent = dato('.ll-centro__marca');
    bloque.querySelector('.ll-pin__nombre').textContent = dato('.ll-centro__nombre');
    bloque.querySelector('.ll-pin__dir').textContent = dato('.ll-centro__dir');
    bloque.querySelector('.ll-pin__serv').textContent = dato('.ll-centro__serv');
    bloque.querySelector('.ll-pin__link').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(dato('.ll-centro__dir'));
    var x = +c.dataset.x, y = +c.dataset.y;
    pin.classList.toggle('is-abajo', y < 300);   // cerca del borde superior, la ficha se abre hacia abajo
    pin.dataset.x = c.dataset.x;
    if (window.gsap) {
      gsap.to(pin, { left: x, top: y, duration: .8, ease: 'expo.out', overwrite: true });
      gsap.fromTo(pin.querySelector('.ll-pin__punto'), { y: -14 }, { y: 0, duration: .7, ease: 'bounce.out' });
      gsap.fromTo(tip, { y: 10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .5, ease: 'back.out(2)', delay: .15 });
    } else { pin.style.left = x + 'px'; pin.style.top = y + 'px'; }
  }
  pin.dataset.x = centros[0].dataset.x;
  centros.forEach(function (c) {
    c.addEventListener('mouseenter', function () { activar(c); });
    c.addEventListener('focus', function () { activar(c); });
    c.addEventListener('click', function () { activar(c); });
  });
  botones.forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.dataset.filtro;
      botones.forEach(function (o) { var on = o === b; o.classList.toggle('is-activo', on); o.setAttribute('aria-pressed', on); });
      var visibles = centros.filter(function (c) { var ok = f === 'todos' || c.dataset.marca === f; c.hidden = !ok; return ok; });
      if (window.gsap) gsap.fromTo(visibles, { x: 40, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: .6, ease: 'expo.out', stagger: .06 });
      if (visibles.length && !visibles.some(function (c) { return c.classList.contains('is-activo'); })) activar(visibles[0]);
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    });
  });
})();

/* ==========================================================================
   Carrusel de testimonios (.ll-carrusel > .ll-testimonio)
   Crea flechas y puntos, cambia solo cada 8 s y se pausa al pasar el ratón.
   La transición: la cita sale hacia arriba y la nueva entra palabra a palabra.
   ========================================================================== */
(function () {
  'use strict';
  Array.prototype.slice.call(document.querySelectorAll('.ll-carrusel')).forEach(function (car) {
    var items = Array.prototype.slice.call(car.querySelectorAll('.ll-testimonio'));
    if (items.length < 2) return;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var g = window.gsap && !reduce ? window.gsap : null;
    var actual = Math.max(0, items.findIndex(function (t) { return t.classList.contains('is-activo'); }));
    var INTERVALO = 8000, timer = null, enCurso = false;

    // Navegación
    var nav = document.createElement('div');
    nav.className = 'll-carrusel__nav';
    nav.innerHTML = '<button type="button" class="ll-carrusel__flecha" aria-label="Testimonio anterior">←</button><div class="ll-carrusel__dots"></div><button type="button" class="ll-carrusel__flecha" aria-label="Testimonio siguiente">→</button>';
    car.parentNode.insertBefore(nav, car.nextSibling);
    var dotsBox = nav.querySelector('.ll-carrusel__dots');
    var dots = items.map(function (_, i) {
      var d = document.createElement('button');
      d.type = 'button'; d.className = 'll-carrusel__dot'; d.setAttribute('aria-label', 'Testimonio ' + (i + 1));
      d.addEventListener('click', function () { ir(i); reiniciar(); });
      dotsBox.appendChild(d);
      return d;
    });
    var flechas = nav.querySelectorAll('.ll-carrusel__flecha');
    flechas[0].addEventListener('click', function () { ir((actual - 1 + items.length) % items.length); reiniciar(); });
    flechas[1].addEventListener('click', function () { ir((actual + 1) % items.length); reiniciar(); });

    var marcar = function () {
      items.forEach(function (t, i) { t.classList.toggle('is-activo', i === actual); t.setAttribute('aria-hidden', i === actual ? 'false' : 'true'); });
      dots.forEach(function (d, i) { d.classList.toggle('is-activo', i === actual); });
    };
    // Palabras de la cita (para la entrada)
    var palabras = function (t) {
      var q = t.querySelector('.ll-cita');
      if (!q.__llW) {
        q.innerHTML = q.textContent.trim().split(/\s+/).map(function (w) { return '<span class="ll-w"><span class="ll-w__in">' + w + '</span></span>'; }).join(' ');
        q.__llW = q.querySelectorAll('.ll-w__in');
      }
      return q.__llW;
    };

    function ir(n) {
      if (n === actual || enCurso) return;
      var prev = items[actual], next = items[n];
      actual = n;
      if (!g) { marcar(); return; }
      enCurso = true;
      g.timeline({ onComplete: function () { enCurso = false; } })
        .to(prev, { autoAlpha: 0, y: -24, duration: .5, ease: 'power2.in' })
        .call(marcar)
        .set(next, { autoAlpha: 1, y: 0 })
        .from(palabras(next), { yPercent: 110, duration: 1, ease: 'expo.out', stagger: .012 })
        .from(next.querySelector('.ll-autor'), { y: 20, autoAlpha: 0, duration: .8, ease: 'expo.out' }, '-=.8');
    }
    function reiniciar() { clearInterval(timer); timer = setInterval(function () { ir((actual + 1) % items.length); }, INTERVALO); }

    if (g) items.forEach(function (t, i) { if (i !== actual) g.set(t, { autoAlpha: 0 }); });
    marcar();
    reiniciar();
    car.addEventListener('mouseenter', function () { clearInterval(timer); });
    car.addEventListener('mouseleave', reiniciar);
  });
})();
