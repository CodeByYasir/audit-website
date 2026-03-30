/**
 * utils.js — Pure utility functions shared across all modules.
 * No DOM access. No side effects. Import-safe.
 */

/**
 * Clamp a value between min and max.
 * @param {number} v
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export function clamp(v, min, max) {
  return Math.min(Math.max(v, min), max);
}

/**
 * Throttle: call fn at most once per interval ms.
 * @param {Function} fn
 * @param {number} interval  milliseconds
 * @returns {Function}
 */
export function throttle(fn, interval) {
  let last = 0;
  return function (...args) {
    const now = Date.now();
    if (now - last >= interval) {
      last = now;
      fn.apply(this, args);
    }
  };
}

/**
 * Debounce: delay fn until delay ms after the last call.
 * @param {Function} fn
 * @param {number} delay  milliseconds
 * @returns {Function}
 */
export function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

/**
 * Get current scroll position as a 0-100 percentage.
 * @returns {number}
 */
export function getScrollPercent() {
  const el = document.documentElement;
  return (window.scrollY / (el.scrollHeight - el.clientHeight)) * 100;
}

/**
 * Get the computed height of the fixed header element.
 * @returns {number}  pixels
 */
export function getHeaderHeight() {
  const h = document.getElementById('main-header');
  return h ? h.getBoundingClientRect().height : 72;
}

/**
 * Ease-out exponential curve. Fast start, slow end.
 * @param {number} t  0 → 1
 * @returns {number}
 */
export function easeOutExpo(t) {
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

/**
 * Detect user's prefers-reduced-motion OS setting.
 * @returns {boolean}
 */
export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Detect if the primary input is touch (no hover capability).
 * @returns {boolean}
 */
export function isTouchDevice() {
  return window.matchMedia('(hover: none)').matches;
}

/**
 * Show a toast notification at the bottom-right of the screen.
 * @param {string} message
 * @param {'success'|'error'|'info'} type
 * @param {number} duration  ms before auto-dismiss (default 4000)
 */
export function showToast(message, type = 'success', duration = 4000) {
  // Remove any existing toast
  const existing = document.getElementById('app-toast');
  if (existing) existing.remove();

  const icons = { success: 'check_circle', error: 'error', info: 'info' };
  const toast = document.createElement('div');
  toast.id = 'app-toast';
  toast.className = `toast toast-${type}`;
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  toast.innerHTML = `<span class="material-symbols-outlined icon-fill text-base">${icons[type]}</span><span>${message}</span>`;
  document.body.appendChild(toast);

  // Trigger entrance animation
  requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add('is-visible')));

  // Auto-dismiss
  setTimeout(() => {
    toast.classList.remove('is-visible');
    setTimeout(() => toast.remove(), 400);
  }, duration);
}
