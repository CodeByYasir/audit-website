/**
 * animations.js — All visual motion:
 *   - Hero intro + floating orbs
 *   - Scroll-triggered entrance animations
 *   - Parallax hero background
 *   - 3D card tilt
 *   - Animated counters
 *   - Ripple click effect
 *   - Magnetic button effect
 *   - Custom cursor glow
 */

import { clamp, throttle, easeOutExpo, prefersReducedMotion, isTouchDevice } from './utils.js';

// ══════════════════════════════════════════════════════════
// HERO INTRO
// ══════════════════════════════════════════════════════════
export function initHeroIntro() {
  if (prefersReducedMotion()) return;

  const items = [
    { id: 'hero-headline', delay: 0 },
    { id: 'hero-sub',      delay: 160 },
    { id: 'hero-btns',     delay: 300 },
    { id: 'hero-badges',   delay: 440 },
  ];
  items.forEach(({ id, delay }) => {
    const el = document.getElementById(id);
    if (el) setTimeout(() => el.classList.add('is-visible'), delay);
  });
}

// ══════════════════════════════════════════════════════════
// HERO FLOATING ORBS
// ══════════════════════════════════════════════════════════
export function initHeroOrbs() {
  if (prefersReducedMotion()) return;
  const hero = document.querySelector('section[aria-label="Hero"] .absolute.inset-0');
  if (!hero) return;

  const orbs = [
    { cls: 'hero-orb hero-orb-1' },
    { cls: 'hero-orb hero-orb-2' },
    { cls: 'hero-orb hero-orb-3' },
  ];
  orbs.forEach(({ cls }) => {
    const d = document.createElement('div');
    d.className = cls;
    hero.appendChild(d);
  });
}

// ══════════════════════════════════════════════════════════
// SCROLL-TRIGGERED ENTRANCE ANIMATIONS
// ══════════════════════════════════════════════════════════
export function initScrollAnimations() {
  if (prefersReducedMotion()) {
    document.querySelectorAll('[data-animate]').forEach(el => {
      el.classList.remove('animate-hidden', 'animate-slide-left', 'animate-slide-right', 'animate-scale-up');
    });
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('[data-animate]').forEach(el => observer.observe(el));
}

// ══════════════════════════════════════════════════════════
// PARALLAX HERO
// ══════════════════════════════════════════════════════════
export function initParallax() {
  if (prefersReducedMotion()) return;
  const bg = document.querySelector('.parallax-bg');
  if (!bg) return;

  const update = throttle(() => {
    const offset = clamp(window.scrollY * 0.38, 0, 220);
    bg.style.transform = `translateY(${offset}px)`;
  }, 16);

  window.addEventListener('scroll', update, { passive: true });
}

// ══════════════════════════════════════════════════════════
// 3D CARD TILT
// ══════════════════════════════════════════════════════════
export function initTiltCards() {
  if (prefersReducedMotion() || isTouchDevice()) return;

  document.querySelectorAll('.tilt-card').forEach(card => {
    const maxTilt = parseFloat(card.dataset.tiltMax) || 12;

    card.addEventListener('mouseenter', () => {
      card.style.transition = 'transform 0.12s ease-out, box-shadow 0.12s ease-out';
    });

    card.addEventListener('mousemove', e => {
      const rect  = card.getBoundingClientRect();
      const relX  = e.clientX - rect.left;
      const relY  = e.clientY - rect.top;
      const normX = (relX / rect.width)  - 0.5;
      const normY = (relY / rect.height) - 0.5;
      const rotY  =  clamp(normX * maxTilt * 2, -maxTilt, maxTilt);
      const rotX  = -clamp(normY * maxTilt * 2, -maxTilt, maxTilt);

      card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale3d(1.025,1.025,1.025)`;
      card.style.boxShadow = '0 20px 48px rgba(0,25,57,0.18)';
      card.style.setProperty('--mouse-x', relX + 'px');
      card.style.setProperty('--mouse-y', relY + 'px');
    });

    card.addEventListener('mouseleave', () => {
      card.style.transition = 'transform 0.5s ease-out, box-shadow 0.5s ease-out';
      card.style.transform  = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)';
      card.style.boxShadow  = '';
    });
  });
}

// ══════════════════════════════════════════════════════════
// ANIMATED COUNTERS
// ══════════════════════════════════════════════════════════
function animateCounter(el) {
  const target   = parseInt(el.dataset.target, 10) || 0;
  const suffix   = el.dataset.suffix || '';
  const duration = 1800;
  let startTime  = null;

  function step(ts) {
    if (!startTime) startTime = ts;
    const elapsed  = ts - startTime;
    const progress = easeOutExpo(Math.min(elapsed / duration, 1));
    el.textContent = Math.floor(progress * target) + suffix;
    if (elapsed < duration) requestAnimationFrame(step);
    else el.textContent = target + suffix;
  }
  requestAnimationFrame(step);
}

export function initCounters() {
  const counters = document.querySelectorAll('.counter-value');
  if (!counters.length) return;

  if (prefersReducedMotion()) {
    counters.forEach(el => {
      el.textContent = (el.dataset.target || '') + (el.dataset.suffix || '');
    });
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
}

// ══════════════════════════════════════════════════════════
// RIPPLE CLICK EFFECT
// ══════════════════════════════════════════════════════════
export function initRippleEffect() {
  if (prefersReducedMotion()) return;

  // Apply to all CTA buttons and primary action elements
  document.querySelectorAll('a[href="#contact"], button[type="submit"], .btn-ripple').forEach(el => {
    el.classList.add('btn-ripple');
    el.style.position = 'relative';
    el.style.overflow = 'hidden';

    el.addEventListener('click', function (e) {
      const rect   = this.getBoundingClientRect();
      const size   = Math.max(rect.width, rect.height) * 2;
      const x      = e.clientX - rect.left - size / 2;
      const y      = e.clientY - rect.top  - size / 2;

      const ripple = document.createElement('span');
      ripple.className = 'ripple-wave';
      ripple.style.cssText = `
        width: ${size}px; height: ${size}px;
        left: ${x}px;     top: ${y}px;
      `;
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 700);
    });
  });
}

// ══════════════════════════════════════════════════════════
// MAGNETIC BUTTON EFFECT
// ══════════════════════════════════════════════════════════
export function initMagneticButtons() {
  if (prefersReducedMotion() || isTouchDevice()) return;

  document.querySelectorAll('.btn-magnetic').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const rect    = btn.getBoundingClientRect();
      const centerX = rect.left + rect.width  / 2;
      const centerY = rect.top  + rect.height / 2;
      const dx      = (e.clientX - centerX) * 0.25;
      const dy      = (e.clientY - centerY) * 0.25;
      btn.style.transform = `translate(${dx}px, ${dy}px)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transition = 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
      btn.style.transform  = 'translate(0, 0)';
      setTimeout(() => { btn.style.transition = ''; }, 500);
    });

    btn.addEventListener('mouseenter', () => {
      btn.style.transition = 'transform 0.1s ease-out';
    });
  });
}

// ══════════════════════════════════════════════════════════
// CUSTOM CURSOR GLOW
// ══════════════════════════════════════════════════════════
export function initCursorGlow() {
  if (prefersReducedMotion() || isTouchDevice()) return;

  const glow = document.createElement('div');
  glow.className = 'cursor-glow';
  document.body.appendChild(glow);

  let targetX = 0, targetY = 0;
  let currentX = 0, currentY = 0;
  let rafId = null;

  document.addEventListener('mousemove', e => {
    targetX = e.clientX;
    targetY = e.clientY;
    glow.style.opacity = '1';
  });

  document.addEventListener('mouseleave', () => {
    glow.style.opacity = '0';
  });

  // Smooth follow with lerp
  function animate() {
    currentX += (targetX - currentX) * 0.08;
    currentY += (targetY - currentY) * 0.08;
    glow.style.transform = `translate(${currentX}px, ${currentY}px)`;
    rafId = requestAnimationFrame(animate);
  }
  animate();

  // Grow glow on hoverable elements
  const interactable = 'a, button, .tilt-card, input, select, textarea';
  document.querySelectorAll(interactable).forEach(el => {
    el.addEventListener('mouseenter', () => {
      glow.style.width  = '480px';
      glow.style.height = '480px';
      glow.style.margin = '-240px 0 0 -240px';
    });
    el.addEventListener('mouseleave', () => {
      glow.style.width  = '320px';
      glow.style.height = '320px';
      glow.style.margin = '-160px 0 0 -160px';
    });
  });
}

// ══════════════════════════════════════════════════════════
// SECTION LABEL GRADIENT (applied to .label-gradient spans)
// ══════════════════════════════════════════════════════════
export function initLabelGradients() {
  document.querySelectorAll('.section-label').forEach(el => {
    el.classList.add('label-gradient');
  });
}
