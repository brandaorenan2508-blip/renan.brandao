/* =========================================================================
   RENAN BRANDÃO — v2 · motion
   Conteúdo visível por padrão; o JS liga a coreografia. Entradas e saídas
   presas ao scroll (scrub / reverse), hovers autorais, reduced-motion total.
   ========================================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  var still = /[?&]still=1/.test(location.search);
  var reduce = still || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- menu fullscreen ---------- */
  var menu = $('#menu'), menuBtn = $('#menubtn'), menuTxt = menuBtn && $('.menubtn__txt', menuBtn), lastFocus = null;
  function focusables() { return menu.querySelectorAll('a[href], button:not([disabled])'); }
  function openMenu() {
    lastFocus = document.activeElement;
    menu.hidden = false;
    menuBtn.setAttribute('aria-expanded', 'true');
    if (menuTxt) menuTxt.textContent = 'Fechar';
    document.body.style.overflow = 'hidden';
    if (window.lenisInstance) window.lenisInstance.stop();
    if (hasGSAP && !reduce) {
      gsap.fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.6, ease: 'power3.inOut' });
      gsap.fromTo($$('.menu__nav li, .menu__side > *', menu), { yPercent: 50, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.5, stagger: 0.05, delay: 0.22, ease: 'power3.out' });
    }
    var f = focusables(); if (f.length) f[0].focus();
  }
  function closeMenu() {
    menuBtn.setAttribute('aria-expanded', 'false');
    if (menuTxt) menuTxt.textContent = 'Menu';
    document.body.style.overflow = '';
    if (window.lenisInstance) window.lenisInstance.start();
    var done = function () { menu.hidden = true; if (lastFocus) lastFocus.focus(); };
    if (hasGSAP && !reduce) gsap.to(menu, { clipPath: 'inset(0 0 100% 0)', duration: 0.45, ease: 'power3.inOut', onComplete: done });
    else done();
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { menuBtn.getAttribute('aria-expanded') === 'true' ? closeMenu() : openMenu(); });
  if (menu) {
    menu.addEventListener('click', function (e) { if (e.target.closest('a[href^="#"]')) closeMenu(); });
    document.addEventListener('keydown', function (e) {
      if (menu.hidden) return;
      if (e.key === 'Escape') { closeMenu(); return; }
      if (e.key !== 'Tab') return;
      var f = focusables(), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /* ---------- header: preso + some ao descer, volta ao subir ---------- */
  var hdr = $('#hdr'), lastY = window.scrollY;
  function onScrollHdr() {
    var y = window.scrollY;
    hdr.classList.toggle('is-stuck', y > 40);
    if (!reduce && menu.hidden) hdr.classList.toggle('is-hidden', y > lastY && y > 480);
    lastY = y;
  }
  onScrollHdr();
  window.addEventListener('scroll', onScrollHdr, { passive: true });

  /* ---------- spotlight de cursor ---------- */
  if (fine) {
    document.addEventListener('pointermove', function (e) {
      var el = e.target.closest('[data-spot]');
      if (!el) return;
      var r = el.getBoundingClientRect();
      el.style.setProperty('--sx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      el.style.setProperty('--sy', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    }, { passive: true });
  }

  /* ---------- FAQ: acordeão exclusivo ---------- */
  var acc = $('[data-acc]');
  if (acc) {
    $$('.acc__p', acc).forEach(function (p) { p.style.height = '0px'; });
    var slide = function (panel, open) {
      var target = open ? panel.firstElementChild.offsetHeight : 0;
      if (hasGSAP && !reduce) {
        gsap.to(panel, { height: target, duration: open ? 0.4 : 0.3, ease: 'power3.inOut',
          onComplete: function () { if (open) panel.style.height = 'auto'; if (window.ScrollTrigger) ScrollTrigger.refresh(); } });
      } else panel.style.height = open ? 'auto' : '0px';
    };
    acc.addEventListener('click', function (e) {
      var btn = e.target.closest('button'); if (!btn) return;
      var item = btn.closest('.acc__item'), wasOpen = item.classList.contains('is-open');
      $$('.acc__item.is-open', acc).forEach(function (i) {
        i.classList.remove('is-open');
        $('button', i).setAttribute('aria-expanded', 'false');
        var p = $('.acc__p', i); p.style.height = p.firstElementChild.offsetHeight + 'px'; slide(p, false);
      });
      if (!wasOpen) { item.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); slide($('.acc__p', item), true); }
    });
  }

  /* =========================================================================
     Daqui para baixo: só com GSAP.
     ========================================================================= */
  if (!hasGSAP) return;
  gsap.registerPlugin(ScrollTrigger);
  if (!still && !reduce) root.classList.add('anim');

  /* ---------- Lenis ---------- */
  if (typeof window.Lenis !== 'undefined' && !reduce) {
    var lenis = new Lenis({ duration: 1.1, smoothWheel: true, wheelMultiplier: 0.9 });
    window.lenisInstance = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    root.classList.add('lenis');
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]'); if (!a) return;
      var id = a.getAttribute('href'); if (id.length < 2) return;
      var t = document.querySelector(id); if (!t) return;
      e.preventDefault();
      lenis.scrollTo(t, { offset: -40, duration: 1.2 });
    });
  }

  // nav do header: item ativo conforme a seção
  $$('.hdr__nav a').forEach(function (a) {
    var sec = $(a.getAttribute('href')); if (!sec) return;
    ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%',
      onToggle: function (s) { a.classList.toggle('is-on', s.isActive); } });
  });

  // tema claro: header acompanha a seção de projetos
  var lightSec = $('[data-light]');
  if (lightSec) {
    ScrollTrigger.create({ trigger: lightSec, start: 'top 40px', end: 'bottom 40px',
      onToggle: function (s) { root.toggleAttribute('data-light-active', s.isActive); } });
  }

  // monograma do interstício e do hero: traço que se desenha
  function prepDraw(paths) {
    paths.forEach(function (p) { var L = p.getTotalLength(); gsap.set(p, { strokeDasharray: L, strokeDashoffset: reduce ? 0 : L }); });
  }

  if (reduce) { ScrollTrigger.refresh(); return; }

  var mm = gsap.matchMedia();

  /* ---------- 1. HERO: entrada ---------- */
  var heroRb = $('[data-hero-rb]');
  var heroPaths = heroRb ? $$('path', heroRb) : [];
  prepDraw(heroPaths);
  var mobileHero = window.matchMedia('(max-width: 767px)').matches;
  if (!mobileHero) gsap.set('.hero__h .ln > span', { translate: 'none', y: 0, yPercent: 105 });

  var tl = gsap.timeline({ defaults: { ease: 'expo.out' }, delay: 0.1 });
  tl.to(heroPaths, { strokeDashoffset: 0, duration: 2.2, stagger: 0.08, ease: 'power2.inOut' }, 0)
    .fromTo('.hero__glow', { opacity: 0, scale: 0.8 }, { opacity: 0.9, scale: 1, duration: 2 }, 0)
    .add(mobileHero
      ? gsap.fromTo('.hero__h', { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out' })
      : gsap.to('.hero__h .ln > span', { yPercent: 0, duration: 1.2, stagger: 0.09, ease: 'expo.out' }), 0.15)
    .to('.hero__rule', { scaleX: 1, duration: 1, ease: 'expo.inOut' }, 0.75)
    .fromTo('.hero__sub', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1 }, 0.7)
    .fromTo('.hero__cta', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1 }, 0.82)
    .fromTo('.hero__meta div', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.07 }, 0.95);

  /* HERO: saída presa ao scroll — texto sobe em camadas, monograma cresce e se dissolve */
  var heroExit = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
  gsap.fromTo('.hero__h', { yPercent: 0, opacity: 1 }, { yPercent: -28, opacity: 0.15, ease: 'none', immediateRender: false, scrollTrigger: heroExit });
  gsap.to('.hero__foot', { y: -60, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '60% top', scrub: true } });
  gsap.to('.hero__meta', { opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: '10% top', end: '45% top', scrub: true } });
  if (heroRb) gsap.to(heroRb, { scale: 1.25, rotate: -4, opacity: 0, yPercent: 10, ease: 'none', scrollTrigger: heroExit });
  gsap.to('.hero__glow', { yPercent: 30, opacity: 0.2, ease: 'none', scrollTrigger: heroExit });

  /* ---------- 2. REVEALS: entram ao descer, recolhem ao subir ---------- */
  $$('[data-rv-h]').forEach(function (el) {
    gsap.fromTo(el, { opacity: 0, y: 48, clipPath: 'inset(0 0 100% 0)' },
      { opacity: 1, y: 0, clipPath: 'inset(0 0 -15% 0)', duration: 1.1, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 86%', toggleActions: 'play none none reverse' } });
    // saída: o título cede espaço quando sobe para fora da tela
    gsap.to(el, { y: -14, opacity: 0.35, ease: 'none', immediateRender: false,
      scrollTrigger: { trigger: el, start: 'top 10%', end: 'top -25%', scrub: true } });
  });
  $$('[data-rv]').forEach(function (el) {
    gsap.fromTo(el, { opacity: 0, y: 24 },
      { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 90%', toggleActions: 'play none none reverse' } });
  });

  /* ---------- 3. SELEÇÃO: prévia que segue o cursor ---------- */
  var peek = $('[data-peek]'), ledger = $('[data-ledger]');
  if (peek && ledger && fine) {
    var peekImg = $('img', peek);
    var px = gsap.quickTo(peek, 'x', { duration: 0.55, ease: 'power3.out' });
    var py = gsap.quickTo(peek, 'y', { duration: 0.55, ease: 'power3.out' });
    var pw = peek.offsetWidth || 360, ph = peek.offsetHeight || 225;
    ledger.addEventListener('pointermove', function (e) {
      pw = peek.offsetWidth; ph = peek.offsetHeight;
      px(e.clientX - pw * 0.5 - 220); py(e.clientY - ph * 0.5);
    });
    $$('a[data-preview]', ledger).forEach(function (a) {
      a.addEventListener('pointerenter', function () {
        var src = a.getAttribute('data-preview');
        if (peekImg.getAttribute('src') !== src) {
          gsap.fromTo(peekImg, { scale: 1.15, opacity: 0.4 }, { scale: 1, opacity: 1, duration: 0.6, ease: 'expo.out' });
          peekImg.setAttribute('src', src);
        }
        gsap.to(peek, { opacity: 1, scale: 1, rotate: -2, duration: 0.5, ease: 'expo.out' });
      });
      a.addEventListener('pointerleave', function () {
        gsap.to(peek, { opacity: 0, scale: 0.85, rotate: 0, duration: 0.4, ease: 'power3.out' });
      });
    });
  }
  // linhas do ledger entram em cascata
  if (ledger) {
    gsap.fromTo($$('li', ledger), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: 'expo.out',
      scrollTrigger: { trigger: ledger, start: 'top 85%', toggleActions: 'play none none reverse' } });
  }

  /* ---------- 4. GAP: linha de cota (280 → 112px, nunca zero) ---------- */
  mm.add('(min-width: 768px)', function () {
    var cota = $('[data-cota]'), gapSec = $('[data-gap]');
    if (!cota || !gapSec) return;
    gsap.fromTo(cota, { '--gap-h': '280px' }, { '--gap-h': '112px', ease: 'none',
      scrollTrigger: { trigger: gapSec, start: 'top 70%', end: 'bottom 45%', scrub: 0.6 } });
  });
  mm.add('(max-width: 767px)', function () {
    var cota = $('[data-cota]'), gapSec = $('[data-gap]');
    if (!cota || !gapSec) return;
    gsap.fromTo(cota, { '--gap-h': '180px' }, { '--gap-h': '72px', ease: 'none',
      scrollTrigger: { trigger: cota, start: 'top 85%', end: 'bottom 40%', scrub: 0.6 } });
  });

  /* ---------- 5. SINTOMAS: cada item acende ao cruzar o centro e apaga ao sair ---------- */
  $$('[data-sint] li').forEach(function (li) {
    var tlS = gsap.timeline({ scrollTrigger: { trigger: li, start: 'top 92%', end: 'bottom 8%', scrub: true } });
    tlS.fromTo(li, { opacity: 0.18, x: 40 }, { opacity: 1, x: 0, ease: 'power2.out', duration: 0.35 })
       .to(li, { opacity: 1, duration: 0.35 })
       .to(li, { opacity: 0.3, ease: 'power1.in', duration: 0.3 });
  });

  /* ---------- 6. ANTES/DEPOIS: painel abre de cima, linhas em cascata ---------- */
  var ba = $('[data-ba]');
  if (ba) {
    var tlB = gsap.timeline({ scrollTrigger: { trigger: ba, start: 'top 85%', toggleActions: 'play none none reverse' } });
    tlB.fromTo(ba, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1, ease: 'expo.inOut' })
       .fromTo($$('.ba__rows > div', ba), { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.6, stagger: 0.08, ease: 'expo.out' }, 0.45);
  }

  /* ---------- 7. INTERSTÍCIO RB: desenho + cortina para o claro ---------- */
  var inter = $('[data-inter]');
  if (inter) {
    var iPaths = $$('path', inter);
    prepDraw(iPaths);
    gsap.to(iPaths, { strokeDashoffset: 0, ease: 'none', stagger: 0.05,
      scrollTrigger: { trigger: inter, start: 'top 80%', end: 'center 45%', scrub: 0.5 } });
    gsap.fromTo($('.inter__rb', inter), { scale: 0.86 }, { scale: 1.08, ease: 'none',
      scrollTrigger: { trigger: inter, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo($('[data-wipe]', inter), { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', ease: 'none',
      scrollTrigger: { trigger: inter, start: 'bottom 98%', end: 'bottom 30%', scrub: true } });
    gsap.fromTo($('.inter__rb', inter), { color: 'rgba(241,243,239,0.6)' }, { color: 'rgba(12,16,15,0.3)', ease: 'none',
      scrollTrigger: { trigger: inter, start: 'bottom 80%', end: 'bottom 45%', scrub: true } });
    gsap.to($('.inter__glow', inter), { opacity: 0, ease: 'none',
      scrollTrigger: { trigger: inter, start: 'bottom 95%', end: 'bottom 45%', scrub: true } });
  }

  /* ---------- 8. PROJETOS: a imagem é a protagonista ---------- */
  // frames largos: abrem de dentro para fora (clip) e a tela "assenta" (scale) — ida e volta no scroll
  $$('[data-frame]').forEach(function (fr) {
    var img = $('.frame__view img', fr);
    var fromRight = fr.getAttribute('data-from') === 'right';
    gsap.fromTo(fr,
      { clipPath: fromRight ? 'inset(6% 0% 6% 22% round 6px)' : 'inset(10% 12% 10% 12% round 6px)' },
      { clipPath: 'inset(0% 0% 0% 0% round 6px)', ease: 'none',
        scrollTrigger: { trigger: fr, start: 'top 95%', end: 'top 30%', scrub: 0.6 } });
    gsap.fromTo(img, { scale: 1.22, yPercent: -4 }, { scale: 1, yPercent: 0, ease: 'none',
      scrollTrigger: { trigger: fr, start: 'top bottom', end: 'bottom 40%', scrub: 0.6 } });
    // saída: a tela recua levemente ao deixar a viewport
    gsap.to(fr, { scale: 0.95, opacity: 0.75, ease: 'none', immediateRender: false,
      scrollTrigger: { trigger: fr, start: 'bottom 30%', end: 'bottom top', scrub: true } });
  });

  // página de captura: a página inteira rola dentro da moldura enquanto você rola o site
  $$('[data-tall]').forEach(function (tall) {
    var tFrame = $('[data-tall-frame]', tall), tImg = $('[data-tall-img]', tall), tBar = $('[data-tall-bar]', tall);
    if (!tFrame || !tImg) return;
    var vp = $('.frame__view', tFrame);
    var pan = function () { return -(tImg.offsetHeight - vp.offsetHeight); };
    gsap.fromTo(tFrame, { clipPath: 'inset(8% 8% 8% 8% round 6px)' }, { clipPath: 'inset(0% 0% 0% 0% round 6px)', ease: 'none',
      scrollTrigger: { trigger: tFrame, start: 'top 95%', end: 'top 40%', scrub: 0.6 } });
    mm.add('(min-width: 768px)', function () {
      gsap.fromTo(tImg, { y: 0 }, { y: pan, ease: 'none',
        scrollTrigger: { trigger: tFrame, start: 'top ' + (72 + 48) + 'px', end: function () { return '+=' + Math.round(-pan() * 0.75); },
          pin: true, pinSpacing: true, scrub: 0.8, invalidateOnRefresh: true,
          onUpdate: function (s) { if (tBar) gsap.set(tBar, { scaleX: s.progress }); } } });
    });
    mm.add('(max-width: 767px)', function () {
      gsap.fromTo(tImg, { y: 0 }, { y: pan, ease: 'none',
        scrollTrigger: { trigger: tFrame, start: 'top 75%', end: 'bottom 15%', scrub: 0.8, invalidateOnRefresh: true,
          onUpdate: function (s) { if (tBar) gsap.set(tBar, { scaleX: s.progress }); } } });
    });
    // a página carrega depois (lazy): recalcula o percurso quando a imagem chega
    if (!tImg.complete) tImg.addEventListener('load', function () { ScrollTrigger.refresh(); }, { once: true });
  });

  /* ---------- 9. CRITÉRIOS: linhas desenham da esquerda em sequência ---------- */
  var crit = $('[data-crit]');
  if (crit) {
    gsap.fromTo($$('li', crit), { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 1, stagger: 0.09, ease: 'expo.out',
      scrollTrigger: { trigger: crit, start: 'top 82%', toggleActions: 'play none none reverse' } });
  }

  /* ---------- 10. SOLUÇÕES: painéis com leve paralaxe cruzada ---------- */
  mm.add('(min-width: 768px)', function () {
    var panels = $$('.sol__pair .panel');
    if (panels[1]) gsap.fromTo(panels[1], { y: 70 }, { y: 0, ease: 'none',
      scrollTrigger: { trigger: '.sol__pair', start: 'top bottom', end: 'bottom 50%', scrub: true } });
  });

  /* ---------- 11. MÉTODO: trilho + numeral grande ---------- */
  var met = $('[data-met]');
  if (met) {
    var steps = $$('.met__steps li', met), stepsWrap = $('.met__steps', met);
    var big = $('[data-met-big]', met), bigName = $('[data-met-name]', met);
    ScrollTrigger.create({ trigger: stepsWrap, start: 'top 60%', end: 'bottom 70%', scrub: 0.5,
      onUpdate: function (s) { stepsWrap.style.setProperty('--met-p', s.progress.toFixed(3)); } });
    steps.forEach(function (li, i) {
      ScrollTrigger.create({ trigger: li, start: 'top 62%', end: 'bottom 62%',
        onToggle: function (s) {
          if (!s.isActive) return;
          steps.forEach(function (x, j) { x.classList.toggle('is-on', j <= i); });
          var n = li.getAttribute('data-step'), name = $('h3', li).textContent;
          if (!big || big.textContent === n) return;
          var dir = parseInt(n, 10) > parseInt(big.textContent, 10) ? 1 : -1;
          gsap.to(big, { yPercent: -100 * dir, duration: 0.28, ease: 'power3.in', onComplete: function () {
            big.textContent = n; bigName.textContent = name;
            gsap.fromTo(big, { yPercent: 100 * dir }, { yPercent: 0, duration: 0.5, ease: 'expo.out' });
          } });
        } });
    });
  }

  /* ---------- 12. SOBRE: retrato com cortina + paralaxe interna; frase acende palavra a palavra ---------- */
  var photo = $('[data-photo]');
  if (photo) {
    var pImg = $('img', photo);
    gsap.fromTo($('.sobre__img', photo), { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.4, ease: 'expo.inOut',
      scrollTrigger: { trigger: photo, start: 'top 80%', toggleActions: 'play none none reverse' } });
    gsap.fromTo(pImg, { yPercent: -10 }, { yPercent: 0, ease: 'none',
      scrollTrigger: { trigger: photo, start: 'top bottom', end: 'bottom top', scrub: true } });
  }
  var words = $('[data-words]');
  if (words) {
    words.innerHTML = words.textContent.trim().split(/\s+/).map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');
    gsap.to($$('.w', words), { opacity: 1, stagger: 0.1, ease: 'none',
      scrollTrigger: { trigger: words, start: 'top 85%', end: 'bottom 45%', scrub: true } });
  }

  /* ---------- 13. CTA FINAL: monograma gira devagar, mira se fecha ---------- */
  var fimRb = $('[data-fim-rb]');
  if (fimRb) gsap.fromTo(fimRb, { scale: 0.8, rotate: -6 }, { scale: 1.05, rotate: 0, ease: 'none',
    scrollTrigger: { trigger: '.fim', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  gsap.fromTo('.fim__c--tl', { x: -40, y: -40, opacity: 0 }, { x: 0, y: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.fim__in', start: 'top 90%', end: 'top 40%', scrub: true } });
  gsap.fromTo('.fim__c--tr', { x: 40, y: -40, opacity: 0 }, { x: 0, y: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.fim__in', start: 'top 90%', end: 'top 40%', scrub: true } });
  gsap.fromTo('.fim__c--bl', { x: -40, y: 40, opacity: 0 }, { x: 0, y: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.fim__in', start: 'top 90%', end: 'top 40%', scrub: true } });
  gsap.fromTo('.fim__c--br', { x: 40, y: 40, opacity: 0 }, { x: 0, y: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.fim__in', start: 'top 90%', end: 'top 40%', scrub: true } });

  /* ---------- 14. botões magnéticos ---------- */
  if (fine) {
    $$('[data-magnet]').forEach(function (b) {
      var bx = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3.out' });
      var by = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3.out' });
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        bx((e.clientX - r.left - r.width / 2) * 0.18); by((e.clientY - r.top - r.height / 2) * 0.28);
      });
      b.addEventListener('pointerleave', function () { bx(0); by(0); });
    });
  }

  /* ---------- 15. CTA fixo mobile: entre o hero e o fecho ---------- */
  var mbar = $('.mbar'), fim = $('#contato'), heroSec = $('#hero');
  if (mbar && fim && heroSec) {
    var syncBar = function () {
      var y = window.scrollY, vh = window.innerHeight;
      var pastHero = y > heroSec.offsetHeight * 0.7;
      var beforeFim = fim.getBoundingClientRect().top > vh * 0.9;
      mbar.classList.toggle('is-on', pastHero && beforeFim);
    };
    window.addEventListener('scroll', syncBar, { passive: true });
    syncBar();
  }

  ScrollTrigger.refresh();
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
