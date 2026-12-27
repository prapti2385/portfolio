/* ==========================================================================
   Prapti Khandelwal — Portfolio interactions
   Smooth scroll: Lenis · Motion: GSAP + ScrollTrigger · No build step
   ========================================================================== */
(function () {
  'use strict';

  const docEl = document.documentElement;
  const body = document.body;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined';
  const hasScrollTrigger = hasGSAP && typeof window.ScrollTrigger !== 'undefined';

  if (hasScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  const header = document.getElementById('site-header');
  const loader = document.querySelector('.loader');
  const lenisApi = window.Lenis || null;
  const smooth = !reduce && typeof lenisApi === 'function';
  let lenis = null;
  let introDone = false;
  let fallbackTimer = null;

  /* ------------------------------------------------------------------------
     Smooth scroll
     ------------------------------------------------------------------------ */
  function initLenis() {
    if (!smooth || !hasGSAP) return;
    lenis = new lenisApi({
      duration: 1.05,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.6
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  function updateHeader() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  }
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  /* ------------------------------------------------------------------------
     Loader + hero intro
     ------------------------------------------------------------------------ */
  function revealPage() {
    if (introDone) { return; }
    introDone = true;
    if (fallbackTimer) window.clearTimeout(fallbackTimer);
    body.classList.remove('is-loading');
    if (loader) {
      loader.classList.add('is-done');
      window.setTimeout(function () { loader.style.display = 'none'; }, 1050);
    }
    if (lenis) lenis.start();
    if (hasScrollTrigger) {
      window.setTimeout(function () { ScrollTrigger.refresh(); }, 1100);
    }
  }

  function playIntro() {
    const countEl = document.querySelector('.loader__count');
    const counter = { value: 0 };

    body.classList.add('is-loading');
    window.scrollTo(0, 0);
    gsap.set('.loader__bar i', { scaleX: 0 });

    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      onComplete: function () {
        if (lenis) lenis.start();
        if (hasScrollTrigger) ScrollTrigger.refresh();
      }
    });

    tl.to(counter, {
      value: 100,
      duration: 1.05,
      ease: 'power2.inOut',
      onUpdate: function () {
        if (countEl) countEl.textContent = String(Math.round(counter.value)).padStart(2, '0');
      }
    }, 0)
      .to('.loader__bar i', { scaleX: 1, duration: 1.05, ease: 'power2.inOut' }, 0)
      .to('.loader__mark', { yPercent: -115, duration: 0.6, ease: 'power2.in' }, 0.84)
      .to('.loader__note', { opacity: 0, y: -16, duration: 0.45 }, 0.84)
      .add(revealPage, 0.98)
      .from('.hero__meta-item', { y: 20, opacity: 0, duration: 0.75, stagger: 0.08 }, 0.96)
      .from('.hero__line-inner', { yPercent: 116, rotate: 2.5, duration: 1.3, stagger: 0.13, ease: 'power4.out' }, 1.02)
      .from('.hero__lede', { y: 28, opacity: 0, duration: 0.85 }, 1.22)
      .from('.hero__actions', { y: 28, opacity: 0, duration: 0.85 }, 1.3)
      .from('.hero__scroll', { opacity: 0, y: 16, duration: 0.8 }, 1.38)
      .from('.hero__orb', { scale: 0, rotate: -120, duration: 1, ease: 'back.out(1.6)' }, 1.5);

    if (lenis) lenis.stop();
    // Safety net: never leave the page covered if a ticker is paused by the browser.
    fallbackTimer = window.setTimeout(function () {
      gsap.set('.loader', { opacity: 0, delay: 0.6 });
      revealPage();
      if (lenis) lenis.start();
    }, 3600);
  }

  /* ------------------------------------------------------------------------
     Scroll-triggered motion
     ------------------------------------------------------------------------ */
  function setupScrollAnimations() {
    if (!hasScrollTrigger || reduce) return;

    gsap.utils.toArray('[data-reveal]').forEach(function (el) {
      gsap.from(el, {
        y: 42,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true }
      });
    });

    const cards = gsap.utils.toArray('.project-card');
    const mm = gsap.matchMedia();

    // Stacked cards: each card eases back as the next one slides over it.
    mm.add('(min-width: 981px)', function () {
      cards.forEach(function (card, i) {
        const next = cards[i + 1];
        if (!next) return;
        gsap.to(card, {
          scale: 0.93,
          y: -10,
          ease: 'none',
          scrollTrigger: {
            trigger: next,
            start: 'top bottom',
            end: 'top 92px',
            scrub: 0.6
          }
        });
      });

      gsap.utils.toArray('.js-tilt').forEach(function (visual) {
        const panel = visual.closest('.project-card, .feature-panel');
        if (!panel) return;
        const tilt = parseFloat(visual.dataset.tilt || '1.7');
        gsap.fromTo(visual,
          { y: 34, rotate: tilt },
          {
            y: 0, rotate: 0, ease: 'none',
            scrollTrigger: { trigger: panel, start: 'top 95%', end: 'top 15%', scrub: 0.8 }
          }
        );
      });

      gsap.to('.hero__orb', {
        yPercent: 190,
        rotate: 200,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
      });
      gsap.to('.hero__grid', {
        yPercent: 10,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
      });
    });

    mm.add('(max-width: 980px)', function () {
      cards.forEach(function (card) {
        gsap.from(card, {
          y: 50,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: { trigger: card, start: 'top 90%', once: true }
        });
      });
    });

    // Count-up stats
    gsap.utils.toArray('[data-count]').forEach(function (el) {
      const target = parseFloat(el.dataset.count);
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      if (Number.isNaN(target)) return;
      const counter = { value: 0 };
      ScrollTrigger.create({
        trigger: el,
        start: 'top 88%',
        once: true,
        onEnter: function () {
          gsap.to(counter, {
            value: target,
            duration: 1.9,
            ease: 'power3.out',
            onUpdate: function () { el.textContent = counter.value.toFixed(decimals); }
          });
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Navigation, mobile menu, active link
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  let menuOpen = false;

  function setMenu(open, returnFocus) {
    if (!menuToggle || !mobileMenu) return;
    menuOpen = open;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    body.classList.toggle('menu-open', open);
    if (open) {
      if (lenis) lenis.stop();
      const first = mobileMenu.querySelector('a');
      if (first) window.setTimeout(function () { first.focus({ preventScroll: true }); }, 350);
    } else {
      if (lenis && introDone) lenis.start();
      if (returnFocus) menuToggle.focus({ preventScroll: true });
    }
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', function () { setMenu(!menuOpen, false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuOpen) setMenu(false, true);
      if (e.key === 'Tab' && menuOpen) {
        const links = Array.from(mobileMenu.querySelectorAll('a')).concat(menuToggle);
        const first = links[0];
        const last = links[links.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  function scrollToTarget(target) {
    if (!target) return;
    const y = target.id === 'top' ? 0 : target.getBoundingClientRect().top + window.scrollY - 64;
    if (lenis) {
      lenis.scrollTo(target.id === 'top' ? 0 : target, { offset: target.id === 'top' ? 0 : -64, duration: 1.25, force: true });
    } else {
      window.scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' });
    }
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      const id = link.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (menuOpen) setMenu(false, false);
      scrollToTarget(target);
      if (history.replaceState) history.replaceState(null, '', id);
    });
  });

  const navLinks = Array.from(document.querySelectorAll('[data-nav]'));
  const sections = Array.from(document.querySelectorAll('[data-section]'));
  function updateActiveNav() {
    if (!navLinks.length || !sections.length) return;
    const line = window.scrollY + window.innerHeight * 0.45;
    let current = '';
    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top + window.scrollY <= line) current = section.dataset.section;
    });
    navLinks.forEach(function (link) {
      const on = link.dataset.nav === current;
      link.classList.toggle('is-active', on);
      if (on) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();

  /* ------------------------------------------------------------------------
     Custom cursor
     ------------------------------------------------------------------------ */
  if (hasGSAP && finePointer && !reduce) {
    const cursor = document.querySelector('.cursor');
    const dot = cursor && cursor.querySelector('.cursor__dot');
    const ring = cursor && cursor.querySelector('.cursor__ring');
    if (cursor && dot && ring) {
      docEl.classList.add('has-cursor');
      gsap.set([dot, ring], { xPercent: -50, yPercent: -50, x: -100, y: -100, opacity: 0 });
      const dotX = gsap.quickTo(dot, 'x', { duration: 0.1, ease: 'power3' });
      const dotY = gsap.quickTo(dot, 'y', { duration: 0.1, ease: 'power3' });
      const ringX = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3' });
      const ringY = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3' });

      window.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        gsap.to([dot, ring], { opacity: 1, duration: 0.2, overwrite: 'auto' });
        dotX(e.clientX); dotY(e.clientY);
        ringX(e.clientX); ringY(e.clientY);
      }, { passive: true });
      document.addEventListener('mouseleave', function () {
        gsap.to([dot, ring], { opacity: 0, duration: 0.2, overwrite: 'auto' });
      });
      document.querySelectorAll('a, button, .skill-row, .project-card, .feature-panel, .profile-card').forEach(function (el) {
        el.addEventListener('mouseenter', function () { cursor.classList.add('is-hover'); });
        el.addEventListener('mouseleave', function () { cursor.classList.remove('is-hover'); });
      });
    }
  }

  /* ------------------------------------------------------------------------
     Magnetic buttons
     ------------------------------------------------------------------------ */
  if (hasGSAP && finePointer && !reduce) {
    document.querySelectorAll('[data-magnetic]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) * 0.2;
        const y = (e.clientY - (r.top + r.height / 2)) * 0.3;
        gsap.to(el, { x: x, y: y, duration: 0.45, ease: 'power3.out', overwrite: 'auto' });
      });
      el.addEventListener('pointerleave', function () {
        gsap.to(el, { x: 0, y: 0, duration: 0.85, ease: 'elastic.out(1, 0.35)', overwrite: 'auto' });
      });
    });

    const profileCard = document.querySelector('.profile-card');
    if (profileCard) {
      profileCard.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        const r = profileCard.getBoundingClientRect();
        const px = (e.clientX - (r.left + r.width / 2)) / r.width;
        const py = (e.clientY - (r.top + r.height / 2)) / r.height;
        gsap.to(profileCard, { rotationY: px * 5, rotationX: -py * 5, transformPerspective: 1000, duration: 0.6, ease: 'power2.out', overwrite: 'auto' });
      });
      profileCard.addEventListener('pointerleave', function () {
        gsap.to(profileCard, { rotationY: 0, rotationX: 0, duration: 0.9, ease: 'power3.out', overwrite: 'auto' });
      });
    }
  }

  /* ------------------------------------------------------------------------
     Copy email
     ------------------------------------------------------------------------ */
  const copyBtn = document.getElementById('copy-email');
  const toast = document.querySelector('.toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.classList.remove('is-visible'); }, 2400);
  }

  function legacyCopy(text) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    area.remove();
    return ok;
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      const email = copyBtn.dataset.email || '';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(function () {
          showToast('Email copied to clipboard');
        }).catch(function () {
          showToast(legacyCopy(email) ? 'Email copied to clipboard' : 'Could not copy. Email: ' + email);
        });
      } else {
        showToast(legacyCopy(email) ? 'Email copied to clipboard' : 'Could not copy. Email: ' + email);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  function boot() {
    setupScrollAnimations();

    if (!hasGSAP || reduce || !loader) {
      if (hasGSAP && !reduce) initLenis();
      revealPage();
      if (lenis) lenis.start();
    } else {
      initLenis();
      playIntro();
    }

    if (document.fonts && document.fonts.ready && hasScrollTrigger) {
      document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
    }
    window.addEventListener('load', function () {
      if (hasScrollTrigger) ScrollTrigger.refresh();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
