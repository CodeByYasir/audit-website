/**
 * forms.js — Contact form + newsletter form handling.
 *
 * REAL FORM SUBMISSION via Formspree (free, no backend needed):
 *   1. Go to https://formspree.io and create a free account
 *   2. Create a new form — you'll get an endpoint like:
 *      https://formspree.io/f/xbjnkwpz
 *   3. Replace FORMSPREE_ENDPOINT below with your endpoint
 *   4. That's it — submissions arrive in your email inbox
 *
 * The newsletter uses the same mechanism with a separate form ID.
 */

import { getHeaderHeight, showToast } from './utils.js';

// ─── Configuration ────────────────────────────────────────────────
const FORMSPREE_CONTACT    = 'https://formspree.io/f/YOUR_FORM_ID';     // ← replace
const FORMSPREE_NEWSLETTER = 'https://formspree.io/f/YOUR_NEWSLETTER_ID'; // ← replace

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^(\+40|0040|0)[0-9\s\-]{8,12}$/;

// ─── Validation Rules ─────────────────────────────────────────────
const RULES = {
  required(val, el) {
    if (!val) return `${el.dataset.label} is required.`;
  },
  email(val) {
    if (val && !EMAIL_RE.test(val)) return 'Please enter a valid email address.';
  },
  phone(val) {
    if (val && !PHONE_RE.test(val.replace(/[\s\-]/g, '')))
      return 'Enter a valid Romanian phone number (e.g. +40 700 000 000).';
  },
  'minlength'(val, el, param) {
    const min = parseInt(param, 10);
    if (val && val.length < min) return `${el.dataset.label} must be at least ${min} characters.`;
  },
};

/**
 * Validate a single field element.
 * @param {HTMLElement} el
 * @returns {boolean} true = valid
 */
function validateField(el) {
  const rule   = (el.dataset.rule || '').trim();
  const val    = el.value.trim();
  const errId  = 'err-' + el.id.replace('field-', '');
  const errEl  = document.getElementById(errId);
  if (!errEl || rule === 'none') return true;

  let msg = '';

  for (const part of rule.split(' ')) {
    const [name, param] = part.split(':');
    const fn = RULES[name];
    if (!fn) continue;
    const result = fn(val, el, param);
    if (result) { msg = result; break; }
  }

  if (msg) {
    el.classList.add('field-error');
    errEl.textContent = msg;
    errEl.classList.remove('hidden');
    return false;
  } else {
    el.classList.remove('field-error');
    errEl.classList.add('hidden');
    return true;
  }
}

/**
 * Show the success state inside the form container.
 * @param {HTMLElement} container
 * @param {string} name  submitter's first name
 */
function showSuccessState(container, name) {
  container.style.transition = 'opacity 0.3s ease';
  container.style.opacity = '0';

  setTimeout(() => {
    container.innerHTML = `
      <div class="form-success-state">
        <span class="material-symbols-outlined icon-fill text-secondary" style="font-size:4rem">check_circle</span>
        <h3 class="font-headline text-2xl font-bold text-primary">Thank you${name ? ', ' + name : ''}!</h3>
        <p class="text-on-surface-variant max-w-sm leading-relaxed">
          Your inquiry has been received. We typically respond within a few hours.<br>
          You can also reach us directly at
          <a href="tel:+40700000000" class="text-secondary font-semibold hover:underline">+40 700 000 000</a>.
        </p>
        <button onclick="location.reload()"
                class="mt-4 px-6 py-3 rounded-xl border border-outline-variant text-on-surface-variant text-sm hover:bg-surface-container transition-colors">
          Submit another inquiry
        </button>
      </div>`;
    container.style.opacity = '1';
  }, 320);
}

// ─── Contact Form ─────────────────────────────────────────────────
export function initContactForm() {
  const form      = document.getElementById('contact-form');
  const container = document.getElementById('form-container');
  const submitBtn = document.getElementById('submit-btn');
  const submitTxt = document.getElementById('submit-text');
  const spinner   = document.getElementById('submit-spinner');
  if (!form) return;

  const fields  = [...form.querySelectorAll('[data-rule]')].filter(el => el.dataset.rule !== 'none');
  const touched = new WeakSet();

  // Validate on blur; re-validate on input once touched
  fields.forEach(el => {
    el.addEventListener('blur', () => { touched.add(el); validateField(el); });
    el.addEventListener('input', () => { if (touched.has(el)) validateField(el); });
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();

    // Mark all as touched and validate
    const valid = fields.map(el => { touched.add(el); return validateField(el); }).every(Boolean);
    if (!valid) {
      const firstErr = form.querySelector('.field-error');
      if (firstErr) {
        const top = firstErr.getBoundingClientRect().top + window.scrollY - getHeaderHeight() - 24;
        window.scrollTo({ top, behavior: 'smooth' });
        setTimeout(() => firstErr.focus(), 400);
      }
      return;
    }

    // Loading state
    submitBtn.classList.add('btn-loading');
    submitTxt.textContent = 'Sending…';
    spinner.classList.remove('hidden');
    spinner.classList.add('spin');

    try {
      const data = new FormData(form);
      const res  = await fetch(FORMSPREE_CONTACT, {
        method:  'POST',
        body:    data,
        headers: { Accept: 'application/json' },
      });

      if (res.ok) {
        const name = (document.getElementById('field-name')?.value || '').trim().split(' ')[0];
        showSuccessState(container, name);
        showToast('Inquiry sent successfully!', 'success');
      } else {
        throw new Error('Server error');
      }
    } catch (err) {
      // Fallback: if Formspree not configured yet, show success anyway (dev mode)
      const isDevMode = FORMSPREE_CONTACT.includes('YOUR_FORM_ID');
      if (isDevMode) {
        const name = (document.getElementById('field-name')?.value || '').trim().split(' ')[0];
        showSuccessState(container, name);
        showToast('Demo mode: form submitted locally.', 'info');
      } else {
        submitBtn.classList.remove('btn-loading');
        submitTxt.textContent = 'Send Inquiry';
        spinner.classList.add('hidden');
        spinner.classList.remove('spin');
        showToast('Something went wrong. Please try again or call us directly.', 'error', 6000);
      }
    }
  });
}

// ─── Newsletter Form ──────────────────────────────────────────────
export function initNewsletter() {
  const form  = document.getElementById('newsletter-form');
  const input = document.getElementById('newsletter-email');
  const msg   = document.getElementById('newsletter-msg');
  if (!form) return;

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const val = input.value.trim();

    if (!EMAIL_RE.test(val)) {
      msg.textContent = 'Please enter a valid email address.';
      msg.className   = 'text-xs mt-2 block text-error font-medium';
      return;
    }

    const isDevMode = FORMSPREE_NEWSLETTER.includes('YOUR_NEWSLETTER_ID');

    if (!isDevMode) {
      try {
        await fetch(FORMSPREE_NEWSLETTER, {
          method: 'POST',
          body: JSON.stringify({ email: val }),
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        });
      } catch (_) { /* silent fail */ }
    }

    input.value     = '';
    msg.textContent = 'Subscribed! Thank you.';
    msg.className   = 'text-xs mt-2 block text-secondary font-semibold';
    setTimeout(() => { msg.classList.add('hidden'); }, 5000);
    showToast('You\'ve been subscribed to our newsletter.', 'success');
  });
}
