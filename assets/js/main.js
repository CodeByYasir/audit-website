/**
 * main.js — Entry point. Imports and initialises all feature modules.
 */

import {
  initScrollProgress,
  initHeaderScroll,
  initMobileNav,
  initSmoothScroll,
  initActiveNav,
} from './navigation.js';

import {
  initHeroIntro,
  initHeroOrbs,
  initScrollAnimations,
  initParallax,
  initTiltCards,
  initCounters,
  initRippleEffect,
  initMagneticButtons,
  initCursorGlow,
  initLabelGradients,
} from './animations.js';

import {
  initContactForm,
  initNewsletter,
} from './forms.js';

document.addEventListener('DOMContentLoaded', () => {
  // ─── Navigation ───────────────────────────────────
  initScrollProgress();
  initHeaderScroll();
  initMobileNav();
  initSmoothScroll();
  initActiveNav();

  // ─── Animations & Motion ──────────────────────────
  initHeroIntro();
  initHeroOrbs();
  initScrollAnimations();
  initParallax();
  initTiltCards();
  initCounters();
  initRippleEffect();
  initMagneticButtons();
  initCursorGlow();
  initLabelGradients();

  // ─── Forms ────────────────────────────────────────
  initContactForm();
  initNewsletter();
});
