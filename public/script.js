/* ==========================================================================
   The Thirty Twoth Dental Studio — Shared Vanilla JavaScript
   Handles: 1.35s studio loader, sticky header, accessible mobile drawer,
   scroll reveals, gentle ambient parallax, service filters, and WhatsApp
   appointment form (no backend required).
   ========================================================================== */

(function () {
  'use strict';

  var WA_NUMBER = '918178963986';
  var CLINIC_NAME = 'The Thirty Twoth Dental Studio';
  var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.documentElement.classList.add('js-ready');

  /* ------------------------------------------------------------------------
     1. 1-2 Second Welcoming Studio Loader
     Plays gently on initial landing (~1.3s), dismisses smoothly on click
     or reduced motion, and never blocks navigation.
     ------------------------------------------------------------------------ */
  function initLoader() {
    var loader = document.getElementById('page-loader');
    if (!loader) return;

    if (prefersReducedMotion) {
      loader.classList.add('is-hidden');
      loader.setAttribute('aria-hidden', 'true');
      return;
    }

    var hideLoader = function () {
      if (loader.classList.contains('is-hidden')) return;
      loader.classList.add('is-hidden');
      loader.setAttribute('aria-hidden', 'true');
    };

    var timer = window.setTimeout(hideLoader, 1300);

    loader.addEventListener('click', function () {
      window.clearTimeout(timer);
      hideLoader();
    });

    // Safety fallback if window load fires very late
    window.setTimeout(hideLoader, 2000);
  }

  /* ------------------------------------------------------------------------
     2. Sticky Header Shadow on Scroll
     ------------------------------------------------------------------------ */
  function initHeaderScroll() {
    var header = document.querySelector('.site-header');
    if (!header) return;

    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ------------------------------------------------------------------------
     3. Accessible Mobile Hamburger Menu
     ------------------------------------------------------------------------ */
  function initMobileNav() {
    var toggle = document.getElementById('menu-toggle');
    var drawer = document.getElementById('mobile-drawer');
    if (!toggle || !drawer) return;

    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      drawer.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', String(!open));
      document.body.classList.toggle('nav-open', open);
    };

    toggle.addEventListener('click', function () {
      var expanded = toggle.getAttribute('aria-expanded') === 'true';
      setOpen(!expanded);
    });

    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 768 && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Scroll Reveal (IntersectionObserver with instant reduced-motion fallback)
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    var targets = document.querySelectorAll('[data-reveal]');
    if (!targets.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      targets.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    targets.forEach(function (el, index) {
      var delay = Math.min((index % 4) * 65, 220);
      el.style.transitionDelay = delay + 'ms';
      observer.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     5. Subtle Ambient Mouse Parallax on Desktop Floating Accents
     ------------------------------------------------------------------------ */
  function initParallax() {
    if (prefersReducedMotion || !window.matchMedia('(pointer: fine)').matches) return;
    var items = document.querySelectorAll('[data-parallax]');
    if (!items.length) return;

    var rafId = 0;
    var targetX = 0;
    var targetY = 0;

    window.addEventListener(
      'mousemove',
      function (event) {
        targetX = (event.clientX / window.innerWidth - 0.5) * 2;
        targetY = (event.clientY / window.innerHeight - 0.5) * 2;

        if (!rafId) {
          rafId = window.requestAnimationFrame(function () {
            items.forEach(function (el) {
              var depth = parseFloat(el.getAttribute('data-parallax')) || 12;
              el.style.transform =
                'translate3d(' + (targetX * depth).toFixed(1) + 'px, ' + (targetY * depth).toFixed(1) + 'px, 0)';
            });
            rafId = 0;
          });
        }
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     6. Services Page Interactive Category Filter
     ------------------------------------------------------------------------ */
  function initServiceFilters() {
    var buttons = document.querySelectorAll('[data-filter]');
    var cards = document.querySelectorAll('[data-category]');
    if (!buttons.length || !cards.length) return;

    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        var filter = button.getAttribute('data-filter');

        buttons.forEach(function (btn) {
          btn.setAttribute('aria-pressed', String(btn === button));
        });

        cards.forEach(function (card) {
          var cats = (card.getAttribute('data-category') || '').split(/\s+/);
          var match = filter === 'all' || cats.indexOf(filter) !== -1;
          card.classList.toggle('is-hidden', !match);
          if (match) {
            card.classList.add('is-visible');
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Contact Page WhatsApp Appointment Request Form
     Validates fields client-side and opens wa.me with prefilled message.
     ------------------------------------------------------------------------ */
  function initAppointmentForm() {
    var form = document.getElementById('appointment-form');
    if (!form) return;

    var dateInput = document.getElementById('preferred-date');
    if (dateInput) {
      var today = new Date();
      var pad = function (n) { return String(n).padStart(2, '0'); };
      dateInput.min = today.getFullYear() + '-' + pad(today.getMonth() + 1) + '-' + pad(today.getDate());
    }

    // Preselect service from URL query param (?service=...)
    var params = new URLSearchParams(window.location.search);
    var requestedService = params.get('service');
    var serviceSelect = document.getElementById('service');
    if (requestedService && serviceSelect) {
      Array.prototype.forEach.call(serviceSelect.options, function (option) {
        if (option.value.toLowerCase() === requestedService.toLowerCase()) {
          option.selected = true;
        }
      });
    }

    var feedback = document.getElementById('form-feedback');
    var feedbackLink = document.getElementById('form-wa-link');
    var copyBtn = document.getElementById('copy-message-btn');
    var lastMessage = '';

    var setError = function (fieldId, errorId, message) {
      var field = document.getElementById(fieldId);
      var error = document.getElementById(errorId);
      if (field) {
        field.setAttribute('aria-invalid', message ? 'true' : 'false');
      }
      if (error) {
        error.textContent = message || '';
      }
      return !message;
    };

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var nameVal = (document.getElementById('full-name').value || '').trim();
      var phoneVal = (document.getElementById('phone').value || '').trim();
      var dateVal = (document.getElementById('preferred-date').value || '').trim();
      var serviceVal = (document.getElementById('service').value || '').trim();
      var notesVal = (document.getElementById('message').value || '').trim();

      var cleanDigits = phoneVal.replace(/\D/g, '');
      var valid = true;

      valid = setError('full-name', 'err-name', nameVal.length < 2 ? 'Please enter your name.' : '') && valid;
      valid =
        setError(
          'phone',
          'err-phone',
          cleanDigits.length < 10 ? 'Please enter a valid 10-digit phone number.' : ''
        ) && valid;
      valid =
        setError(
          'service',
          'err-service',
          !serviceVal ? 'Please select a service or general enquiry.' : ''
        ) && valid;

      if (!valid) {
        var firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var formattedDate = 'Flexible / earliest available';
      if (dateVal) {
        var parts = dateVal.split('-');
        if (parts.length === 3) {
          formattedDate = parts[2] + '/' + parts[1] + '/' + parts[0];
        } else {
          formattedDate = dateVal;
        }
      }

      var lines = [
        'Hello ' + CLINIC_NAME + ',',
        'I would like to request an appointment.',
        '',
        'Name: ' + nameVal,
        'Phone: ' + phoneVal,
        'Preferred date: ' + formattedDate,
        'Service: ' + serviceVal
      ];

      if (notesVal) {
        lines.push('Message: ' + notesVal);
      }

      lines.push('');
      lines.push('Please let me know a convenient slot. Thank you!');

      lastMessage = lines.join('\n');
      var waUrl = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(lastMessage);

      if (feedback && feedbackLink) {
        feedbackLink.setAttribute('href', waUrl);
        feedback.classList.add('is-visible');
      }

      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        if (!lastMessage || !navigator.clipboard) return;
        navigator.clipboard.writeText(lastMessage).then(function () {
          var original = copyBtn.textContent;
          copyBtn.textContent = 'Message copied';
          window.setTimeout(function () {
            copyBtn.textContent = original;
          }, 1800);
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     8. Gallery Lightbox Modal (Accessible click-to-zoom, Esc to close)
     ------------------------------------------------------------------------ */
  function initLightbox() {
    var lightbox = document.getElementById('lightbox');
    var img = document.getElementById('lightbox-img');
    var caption = document.getElementById('lightbox-caption');
    var closeBtn = document.getElementById('lightbox-close');
    var triggers = document.querySelectorAll('[data-lightbox]');
    if (!lightbox || !img || !triggers.length) return;

    var lastFocused = null;

    var close = function () {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('nav-open');
      if (lastFocused) lastFocused.focus();
    };

    triggers.forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        lastFocused = trigger;
        img.setAttribute('src', trigger.getAttribute('data-lightbox') || '');
        img.setAttribute('alt', trigger.querySelector('img') ? trigger.querySelector('img').getAttribute('alt') || '' : '');
        if (caption) caption.textContent = trigger.getAttribute('data-caption') || '';
        lightbox.classList.add('is-open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.classList.add('nav-open');
        if (closeBtn) closeBtn.focus();
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', close);

    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) close();
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && lightbox.classList.contains('is-open')) {
        close();
      }
    });
  }

  /* ------------------------------------------------------------------------
     9. Current Year Helper
     ------------------------------------------------------------------------ */
  function initYear() {
    document.querySelectorAll('[data-year]').forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  initLoader();
  initHeaderScroll();
  initMobileNav();
  initScrollReveal();
  initParallax();
  initServiceFilters();
  initAppointmentForm();
  initLightbox();
  initYear();
})();
