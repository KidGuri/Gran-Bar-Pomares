/* ═══════════════════════════════════════════
   GRAN BAR POMARES — Interactions
═══════════════════════════════════════════ */

'use strict';

// ─── Custom Cursor ────────────────────────────────────────
(function initCursor() {
  const cursor    = document.getElementById('cursor');
  const cursorDot = document.getElementById('cursorDot');
  if (!cursor || !cursorDot) return;

  let mouseX = 0, mouseY = 0;
  let curX = 0, curY = 0;
  let visible = false;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (!visible) {
      curX = mouseX; curY = mouseY;
      cursor.classList.add('visible');
      cursorDot.classList.add('visible');
      visible = true;
    }
    cursorDot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
  });

  document.addEventListener('mouseleave', () => {
    cursor.classList.remove('visible');
    cursorDot.classList.remove('visible');
    visible = false;
  });

  document.addEventListener('mousedown', () => cursor.classList.add('clicking'));
  document.addEventListener('mouseup',   () => cursor.classList.remove('clicking'));

  // Hover effect on interactive elements
  const hoverTargets = 'a, button, .dish-card, .review-card, .btn, .tag, .platform-badge, .nav-cta, .hour-row, .contact-item';
  document.querySelectorAll(hoverTargets).forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('hovered'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('hovered'));
  });

  // Smooth cursor follow with lerp
  function lerp(a, b, t) { return a + (b - a) * t; }
  function animateCursor() {
    curX = lerp(curX, mouseX, 0.1);
    curY = lerp(curY, mouseY, 0.1);
    cursor.style.transform = `translate(${curX}px, ${curY}px) translate(-50%, -50%)`;
    requestAnimationFrame(animateCursor);
  }
  animateCursor();
})();

// ─── Nav scroll effect ────────────────────────────────────
(function initNav() {
  const nav = document.getElementById('nav');
  if (!nav) return;
  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

// ─── Scroll Reveal ────────────────────────────────────────
(function initReveal() {
  const els = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
  if (!els.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const delay = parseInt(el.dataset.delay || 0, 10);
      setTimeout(() => el.classList.add('in-view'), delay);
      observer.unobserve(el);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  els.forEach(el => observer.observe(el));
})();

// ─── Count-up animation ───────────────────────────────────
(function initCountUp() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseFloat(el.dataset.count);
      const isDecimal = target % 1 !== 0;
      const duration = 1800;
      const start = performance.now();

      function update(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // easeOutExpo
        const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
        const current = eased * target;
        el.textContent = isDecimal ? current.toFixed(1) : Math.floor(current);
        if (progress < 1) requestAnimationFrame(update);
        else el.textContent = isDecimal ? target.toFixed(1) : target;
      }
      requestAnimationFrame(update);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
})();

// ─── Particles ────────────────────────────────────────────
(function initParticles() {
  const container = document.getElementById('particles');
  if (!container) return;

  // Mediterranean palette particles: blues, teals, soft sand
  const particleColors = ['#5BAADC', '#2A82C4', '#1260A8', '#3A7855', '#C8A040', '#E07055'];
  const count = 28;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const color = particleColors[Math.floor(Math.random() * particleColors.length)];
    const size = 2 + Math.random() * 3;
    p.style.cssText = `
      left: ${Math.random() * 100}%;
      top: ${30 + Math.random() * 55}%;
      --duration: ${5 + Math.random() * 8}s;
      --delay: ${Math.random() * 10}s;
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      opacity: ${0.15 + Math.random() * 0.35};
    `;
    container.appendChild(p);
  }
})();

// ─── Dish card tilt effect ────────────────────────────────
(function initTilt() {
  const cards = document.querySelectorAll('.dish-card:not(.dish-card-cta), .review-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width  - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;
      card.style.transform = `
        translateY(-8px)
        rotateX(${-y * 6}deg)
        rotateY(${x * 6}deg)
      `;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

// ─── Reviews infinite carousel ───────────────────────────
(function initCarousel() {
  const track = document.getElementById('carouselTrack');
  if (!track) return;

  // Duplicate all cards for seamless loop
  const cards = Array.from(track.children);
  cards.forEach(card => {
    const clone = card.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    track.appendChild(clone);
  });
  // Start animation only after duplication so translateX(-50%) lands correctly
  track.style.animationPlayState = 'running';

  // Drag-to-scroll
  const viewport = track.parentElement;
  let isDragging = false, startX = 0, scrollLeft = 0, animOffset = 0;

  // Get current CSS translateX to offset drag from animation position
  function getCurrentTranslate() {
    const style = window.getComputedStyle(track);
    const matrix = new DOMMatrix(style.transform);
    return matrix.m41;
  }

  viewport.addEventListener('mousedown', (e) => {
    isDragging = true;
    track.style.animationPlayState = 'paused';
    animOffset = getCurrentTranslate();
    startX = e.pageX;
    scrollLeft = animOffset;
    viewport.style.cursor = 'grabbing';
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const dx = e.pageX - startX;
    track.style.transform = `translateX(${scrollLeft + dx}px)`;
  });

  window.addEventListener('mouseup', () => {
    if (!isDragging) return;
    isDragging = false;
    viewport.style.cursor = 'grab';
    // Resume animation from current position
    track.style.animationPlayState = 'running';
    track.style.transform = '';
  });
})();

// ─── Menu category filter ─────────────────────────────────
(function initMenuFilter() {
  const tabs = document.querySelectorAll('.menu-tab');
  const cats = document.querySelectorAll('.menu-category');
  if (!tabs.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const selected = tab.dataset.cat;
      cats.forEach(cat => {
        if (selected === 'all' || cat.dataset.cat === selected) {
          cat.classList.remove('hidden');
          // Re-trigger reveal animation
          cat.classList.remove('in-view');
          requestAnimationFrame(() => {
            setTimeout(() => cat.classList.add('in-view'), 40);
          });
        } else {
          cat.classList.add('hidden');
        }
      });
    });
  });
})();

// ─── Smooth anchor scroll ─────────────────────────────────
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const navH = document.getElementById('nav')?.offsetHeight ?? 72;
      const top = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

// ─── Parallax Hero Glow ───────────────────────────────────
(function initParallax() {
  const glow = document.querySelector('.hero-bg-glow');
  if (!glow) return;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    glow.style.transform = `translateX(-50%) translateY(${y * 0.3}px)`;
  }, { passive: true });
})();
