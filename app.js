// ==========================================================================
// Sunrise Dental of Eugene — Swiss Midnight (Warm & Patient-First) Script
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  // --- 0. Accessible Version Toggle (High Contrast, Large Text, Reduced Motion) ---
  const a11yToggleBtns = document.querySelectorAll('[data-a11y-toggle]');
  const a11yAnnouncer = document.getElementById('a11yAnnouncer');
  const A11Y_STORAGE_KEY = 'sunrise_accessible_mode';

  const applyAccessibleMode = (enabled, announce = false) => {
    document.documentElement.classList.toggle('accessible-mode', enabled);

    a11yToggleBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
      const stateEl = btn.querySelector('.a11y-state');
      if (stateEl) {
        stateEl.textContent = enabled ? 'ON' : 'OFF';
      }
    });

    try {
      localStorage.setItem(A11Y_STORAGE_KEY, enabled ? 'true' : 'false');
    } catch (_) {
      // Ignore storage failures in restricted contexts
    }

    if (announce && a11yAnnouncer) {
      a11yAnnouncer.textContent = enabled
        ? 'Accessible mode enabled: high contrast, larger text, and reduced motion are active.'
        : 'Accessible mode disabled: standard site theme restored.';
    }
  };

  const params = new URLSearchParams(window.location.search);
  const urlRequestedA11y = params.get('accessible') === '1';
  let savedA11y = false;
  try {
    savedA11y = localStorage.getItem(A11Y_STORAGE_KEY) === 'true';
  } catch (_) {
    savedA11y = false;
  }

  applyAccessibleMode(urlRequestedA11y || savedA11y, false);

  a11yToggleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextState = !document.documentElement.classList.contains('accessible-mode');
      applyAccessibleMode(nextState, true);
    });
  });

  // --- 1. Care Discipline Tab Switcher ---
  const protocolTabs = document.querySelectorAll('.protocol-tab');
  const protocolPanes = document.querySelectorAll('.protocol-pane');
  const heroIndexLinks = document.querySelectorAll('.index-item[data-protocol]');

  const activateProtocol = (tabId) => {
    protocolTabs.forEach((tab) => {
      const isMatch = tab.getAttribute('data-tab') === tabId;
      tab.classList.toggle('active', isMatch);
      tab.setAttribute('aria-selected', isMatch ? 'true' : 'false');
    });

    protocolPanes.forEach((pane) => {
      pane.classList.toggle('active', pane.id === `pane-${tabId}`);
    });
  };

  protocolTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activateProtocol(tab.getAttribute('data-tab'));
      tab.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
    });
  });

  heroIndexLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const targetProtocol = link.getAttribute('data-protocol');
      if (targetProtocol) {
        activateProtocol(targetProtocol);
      }
    });
  });

  // --- 2. Interactive FAQ Accordion ---
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-question');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const isCurrentlyOpen = item.classList.contains('open');

      faqItems.forEach((other) => {
        other.classList.remove('open');
        const btn = other.querySelector('.faq-question');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });

      if (!isCurrentlyOpen) {
        item.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // --- 3. Interactive Comfort Preference Toggles in Booking Card ---
  const comfortPills = document.querySelectorAll('.comfort-pill');

  comfortPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const selected = pill.classList.toggle('selected');
      pill.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });
  });

  // --- 4. Mobile Navigation Drawer & Expandable Submenus ---
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');

  const closeMobileDrawer = () => {
    if (!mobileDrawer || !mobileMenuBtn) return;
    mobileDrawer.classList.remove('open');
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('drawer-open');
  };

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('open');
      mobileMenuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      document.body.classList.toggle('drawer-open', isOpen);
    });

    mobileDrawer.querySelectorAll('.mobile-sub-toggle').forEach((toggle) => {
      toggle.addEventListener('click', () => {
        const submenu = toggle.closest('.mobile-submenu');
        if (!submenu) return;
        const isExpanded = submenu.classList.toggle('open');
        toggle.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
      });
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileDrawer);
    });
  }

  // --- 4b. Desktop Dropdown Accessibility & Click Behavior ---
  const navDropdowns = document.querySelectorAll('.nav-dropdown');

  const closeAllDropdowns = () => {
    navDropdowns.forEach((dd) => {
      dd.classList.remove('open');
      const trigger = dd.querySelector('.nav-dropdown-trigger');
      if (trigger) trigger.setAttribute('aria-expanded', 'false');
    });
  };

  navDropdowns.forEach((dd) => {
    const trigger = dd.querySelector('.nav-dropdown-trigger');
    dd.addEventListener('mouseenter', () => {
      if (trigger) trigger.setAttribute('aria-expanded', 'true');
    });
    dd.addEventListener('mouseleave', () => {
      if (!dd.classList.contains('open') && trigger) {
        trigger.setAttribute('aria-expanded', 'false');
      }
    });
    dd.querySelectorAll('.dropdown-menu a').forEach((item) => {
      item.addEventListener('click', () => {
        closeAllDropdowns();
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
      });
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllDropdowns();
      closeMobileDrawer();
    }
  });

  document.addEventListener('click', (e) => {
    if (!(e.target instanceof Element) || !e.target.closest('.nav-dropdown')) {
      closeAllDropdowns();
    }
  });

  // --- 5. Privacy-First Contact Form Handling (No Patient Database) ---
  const consultationForm = document.getElementById('consultationForm');
  const formSuccess = document.getElementById('formSuccess');
  const resetBookingBtn = document.getElementById('resetBookingBtn');

  if (consultationForm && formSuccess) {
    consultationForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('patientName').value.trim();
      const phone = document.getElementById('patientPhone').value.trim();
      const contactMethodEl = document.getElementById('contactMethod');
      const method = contactMethodEl ? contactMethodEl.value : 'Phone Call';
      const focus = document.getElementById('clinicalFocus').value;

      document.getElementById('confirmName').textContent = name || 'Neighbor';
      document.getElementById('confirmPhone').textContent = phone || 'your contact details';
      const confirmMethodEl = document.getElementById('confirmMethod');
      if (confirmMethodEl) confirmMethodEl.textContent = method;
      document.getElementById('confirmFocus').textContent = focus || 'your inquiry';

      consultationForm.classList.add('hidden');
      formSuccess.classList.add('active');
    });

    if (resetBookingBtn) {
      resetBookingBtn.addEventListener('click', () => {
        consultationForm.reset();
        consultationForm.classList.remove('hidden');
        formSuccess.classList.remove('active');
      });
    }
  }

  // --- 6. Smile Gallery Category Filter ---
  const galleryFilterBtns = document.querySelectorAll('.gallery-filter-btn');
  const galleryCards = document.querySelectorAll('.gallery-card');

  galleryFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');

      galleryFilterBtns.forEach((item) => item.classList.remove('active'));
      btn.classList.add('active');

      galleryCards.forEach((card) => {
        const category = card.getAttribute('data-category');
        const shouldShow = filter === 'all' || category === filter;
        card.classList.toggle('hidden-card', !shouldShow);
      });
    });
  });

  // --- 7. Pre-fill Booking Form Focus from Query Params or Same-Page CTAs ---
  const clinicalFocusSelect = document.getElementById('clinicalFocus');
  const urlFocus = params.get('focus');
  if (clinicalFocusSelect && urlFocus) {
    clinicalFocusSelect.value = urlFocus;
  }

  document.querySelectorAll('[data-prefill-focus]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const desiredFocus = trigger.getAttribute('data-prefill-focus');
      if (clinicalFocusSelect && desiredFocus) {
        clinicalFocusSelect.value = desiredFocus;
      }
      if (consultationForm && formSuccess) {
        consultationForm.classList.remove('hidden');
        formSuccess.classList.remove('active');
      }
    });
  });

  // --- 8. Multi-Page Active Nav + Smooth Same-Page & Cross-Page Anchor Scrolling ---
  const siteHeader = document.querySelector('.site-header');
  const navLinks = document.querySelectorAll('.desktop-nav .nav-link');
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';

  const serviceSubpages = new Set(['dental-implants.html', 'root-canals.html']);
  const aboutSubpages = new Set(['technology.html']);
  navLinks.forEach((link) => {
    const href = (link.getAttribute('href') || '').split('#')[0] || 'index.html';
    const isHomeMatch = (currentPage === '' || currentPage === 'index.html') && (href === 'index.html' || href === '');
    const isAboutSubMatch = href === 'about.html' && aboutSubpages.has(currentPage);
    const isServiceSubMatch = href === 'services.html' && serviceSubpages.has(currentPage);
    const isExactMatch = href === currentPage;
    link.classList.toggle('active', isHomeMatch || isAboutSubMatch || isServiceSubMatch || isExactMatch);
  });

  const scrollToTarget = (targetEl, instant = false) => {
    const isAccessible = document.documentElement.classList.contains('accessible-mode');
    const scrollBehavior = instant || isAccessible ? 'auto' : 'smooth';
    const headerHeight = siteHeader ? siteHeader.offsetHeight : 0;
    const targetTop = targetEl.getBoundingClientRect().top + window.scrollY - headerHeight - 16;
    window.scrollTo({ top: Math.max(0, targetTop), behavior: scrollBehavior });

    if (!isAccessible && targetEl.matches('.service-item-card, .info-card, .about-team-card, .about-subblock, .faq-block, .consultation-card')) {
      targetEl.classList.remove('anchor-highlight');
      void targetEl.offsetWidth;
      targetEl.classList.add('anchor-highlight');
      setTimeout(() => targetEl.classList.remove('anchor-highlight'), 1800);
    }
  };

  if (window.location.hash) {
    const initialTarget = document.querySelector(window.location.hash);
    if (initialTarget) {
      requestAnimationFrame(() => scrollToTarget(initialTarget, true));
    }
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const isAccessible = document.documentElement.classList.contains('accessible-mode');
      const scrollBehavior = isAccessible ? 'auto' : 'smooth';

      if (targetId === '#top') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: scrollBehavior });
        return;
      }

      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        scrollToTarget(targetEl, false);
      }
    });
  });

  // --- 9. Hero Interactive Office Tour Switcher (Click + Touch Swipe) ---
  const heroTour = document.querySelector('[data-hero-tour]');
  if (heroTour) {
    const stage = heroTour.querySelector('.hero-tour-stage');
    const slides = Array.from(heroTour.querySelectorAll('.hero-tour-slide'));
    const pills = Array.from(heroTour.querySelectorAll('.hero-tour-pill'));
    const labelEl = document.getElementById('heroTourLabel');
    const prevBtn = heroTour.querySelector('[data-tour-prev]');
    const nextBtn = heroTour.querySelector('[data-tour-next]');
    let currentIdx = 0;
    let tourTimer = null;
    let touchStartX = 0;
    let touchStartY = 0;

    const showSlide = (idx, announce = false) => {
      currentIdx = (idx + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        const isCurrent = i === currentIdx;
        slide.classList.toggle('active', isCurrent);
        slide.setAttribute('aria-hidden', isCurrent ? 'false' : 'true');
      });
      pills.forEach((pill, i) => {
        const isCurrent = i === currentIdx;
        pill.classList.toggle('active', isCurrent);
        pill.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
        pill.setAttribute('tabindex', isCurrent ? '0' : '-1');
      });
      const title = slides[currentIdx] ? (slides[currentIdx].getAttribute('data-title') || '') : '';
      if (labelEl && title) {
        labelEl.textContent = `${currentIdx + 1} / ${slides.length} • ${title}`;
      }
      if (announce && a11yAnnouncer && title) {
        a11yAnnouncer.textContent = `Photo ${currentIdx + 1} of ${slides.length}: ${title}`;
      }
    };

    const stopAutoTour = () => {
      if (tourTimer) {
        clearInterval(tourTimer);
        tourTimer = null;
      }
    };

    const startAutoTour = () => {
      const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const isAccessible = document.documentElement.classList.contains('accessible-mode');
      if (reducedMotion || isAccessible || slides.length < 2) return;
      stopAutoTour();
      tourTimer = setInterval(() => showSlide(currentIdx + 1, false), 4800);
    };

    pills.forEach((pill, i) => {
      pill.addEventListener('click', () => {
        showSlide(i, true);
        stopAutoTour();
      });

      pill.addEventListener('keydown', (e) => {
        let next = null;
        if (e.key === 'ArrowRight') next = (i + 1) % pills.length;
        else if (e.key === 'ArrowLeft') next = (i - 1 + pills.length) % pills.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = pills.length - 1;
        if (next !== null) {
          e.preventDefault();
          showSlide(next, true);
          stopAutoTour();
          pills[next].focus();
        }
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        showSlide(currentIdx - 1, true);
        stopAutoTour();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        showSlide(currentIdx + 1, true);
        stopAutoTour();
      });
    }

    if (stage) {
      stage.addEventListener('touchstart', (e) => {
        if (!e.touches || !e.touches.length) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        stopAutoTour();
      }, { passive: true });

      stage.addEventListener('touchend', (e) => {
        if (!e.changedTouches || !e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
          showSlide(dx < 0 ? currentIdx + 1 : currentIdx - 1, true);
        }
      }, { passive: true });
    }

    a11yToggleBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (document.documentElement.classList.contains('accessible-mode')) {
          stopAutoTour();
        } else {
          startAutoTour();
        }
      });
    });

    showSlide(0, false);
    heroTour.addEventListener('mouseenter', stopAutoTour);
    heroTour.addEventListener('mouseleave', startAutoTour);
    heroTour.addEventListener('focusin', stopAutoTour);
    startAutoTour();
  }
});
