/**
 * navigation.js — All navigation behaviour:
 *   - Header scroll state (shadow + opacity)
 *   - Scroll progress bar
 *   - Mobile drawer (open / close / focus-trap / keyboard)
 *   - Smooth scroll with fixed-header offset
 *   - Active nav link highlighting on scroll
 */

import { throttle, getScrollPercent, getHeaderHeight, clamp } from './utils.js';

// ─── Scroll Progress Bar ─────────────────────────────────────────
export function initScrollProgress() {
  const bar = document.getElementById('scroll-progress');
  if (!bar) return;

  const update = throttle(() => {
    bar.style.width = clamp(getScrollPercent(), 0, 100) + '%';
  }, 50);

  window.addEventListener('scroll', update, { passive: true });
}

// ─── Header Shadow on Scroll ──────────────────────────────────────
export function initHeaderScroll() {
  const header = document.getElementById('main-header');
  if (!header) return;

  const update = throttle(() => {
    header.classList.toggle('header-scrolled', window.scrollY > 20);
  }, 80);

  window.addEventListener('scroll', update, { passive: true });
}

// ─── Mobile Navigation Drawer ─────────────────────────────────────
export function initMobileNav() {
  const btn     = document.getElementById('mobile-menu-btn');
  const drawer  = document.getElementById('mobile-nav-drawer');
  const overlay = document.getElementById('mobile-nav-overlay');
  const closeBtn= document.getElementById('mobile-nav-close');
  if (!btn || !drawer) return;

  const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function openNav() {
    drawer.classList.add('is-open');
    overlay.classList.add('is-open');
    btn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    const first = drawer.querySelector(FOCUSABLE);
    if (first) setTimeout(() => first.focus(), 60);
  }

  function closeNav() {
    drawer.classList.remove('is-open');
    overlay.classList.remove('is-open');
    btn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    btn.focus();
  }

  btn.addEventListener('click', openNav);
  overlay.addEventListener('click', closeNav);
  if (closeBtn) closeBtn.addEventListener('click', closeNav);

  // Close when a drawer link is tapped
  drawer.querySelectorAll('a[href]').forEach(a =>
    a.addEventListener('click', () => setTimeout(closeNav, 80))
  );

  // Keyboard: Escape + Tab focus-trap
  document.addEventListener('keydown', e => {
    if (!drawer.classList.contains('is-open')) return;
    if (e.key === 'Escape') { closeNav(); return; }
    if (e.key === 'Tab') {
      const focusables = [...drawer.querySelectorAll(FOCUSABLE)];
      const first = focusables[0];
      const last  = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    }
  });
}

// ─── Smooth Scroll with Header Offset ────────────────────────────
export function scrollToSection(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - getHeaderHeight() - 16;
  window.scrollTo({ top, behavior: 'smooth' });
}

export function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href').slice(1);
      if (!id) return;
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      scrollToSection(id);
    });
  });
}

// ─── Active Nav Link on Scroll ────────────────────────────────────
export function initActiveNav() {
  const navLinks = [...document.querySelectorAll('.nav-link')];
  if (!navLinks.length) return;

  const sections = navLinks
    .map(a => ({ link: a, section: document.getElementById(a.getAttribute('href').replace('#', '')) }))
    .filter(x => x.section);

  const update = throttle(() => {
    const scrollY = window.scrollY + getHeaderHeight() + 60;
    let active = null;
    sections.forEach(s => { if (s.section.offsetTop <= scrollY) active = s; });
    navLinks.forEach(l => l.classList.remove('is-active'));
    if (active) active.link.classList.add('is-active');
  }, 100);

  window.addEventListener('scroll', update, { passive: true });
  update();
}
