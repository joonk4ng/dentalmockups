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

  // --- 5. Privacy-First Contact Form Handling (Spam Guards + Host-Agnostic Endpoint) ---
  const consultationForm = document.getElementById('consultationForm');
  const formSuccess = document.getElementById('formSuccess');
  const resetBookingBtn = document.getElementById('resetBookingBtn');
  const formStatusMsg = document.getElementById('formStatusMsg');
  const submitInquiryBtn = document.getElementById('submitInquiryBtn');
  let contactFormEndpoint = '';
  const formLoadedAt = Date.now();

  const setFormStatus = (msg) => {
    if (!formStatusMsg) return;
    formStatusMsg.textContent = msg;
    formStatusMsg.classList.toggle('active', Boolean(msg));
  };

  if (consultationForm && formSuccess) {
    consultationForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      setFormStatus('');

      // 1. Honeypot trap — bots fill hidden fields; exit silently
      const hpInput = document.getElementById('companyWebsite');
      if (hpInput && hpInput.value.trim() !== '') {
        consultationForm.classList.add('hidden');
        formSuccess.classList.add('active');
        return;
      }

      // 2. Minimum fill-time guard (>= 3 seconds after load)
      if (Date.now() - formLoadedAt < 3000) {
        setFormStatus('Please take a moment to review your details and submit again.');
        return;
      }

      // 3. Input validation & length limits
      const name = document.getElementById('patientName').value.trim().slice(0, 80);
      const phone = document.getElementById('patientPhone').value.trim().slice(0, 30);
      const emailEl = document.getElementById('patientEmail');
      const email = emailEl ? emailEl.value.trim().slice(0, 120) : '';
      const contactMethodEl = document.getElementById('contactMethod');
      const method = contactMethodEl ? contactMethodEl.value : 'Phone Call';
      const focus = document.getElementById('clinicalFocus').value;
      const messageEl = document.getElementById('patientMessage');
      const message = messageEl ? messageEl.value.trim().slice(0, 800) : '';

      if (name.length < 2) {
        setFormStatus('Please enter your name (at least 2 characters).');
        document.getElementById('patientName').focus();
        return;
      }

      const phoneDigits = phone.replace(/\D/g, '');
      if (phoneDigits.length < 7) {
        setFormStatus('Please enter a valid phone number so our front desk can reach you.');
        document.getElementById('patientPhone').focus();
        return;
      }

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (method === 'Email' && !emailValid) {
        setFormStatus('Please enter a valid email address for Email replies.');
        if (emailEl) emailEl.focus();
        return;
      }
      if (email && !emailValid) {
        setFormStatus('Please check the format of your email address.');
        if (emailEl) emailEl.focus();
        return;
      }

      const endpoint = (contactFormEndpoint || consultationForm.getAttribute('data-endpoint') || '').trim();
      if (endpoint && /^https:\/\/[a-zA-Z0-9.-]+/.test(endpoint)) {
        if (submitInquiryBtn) {
          submitInquiryBtn.disabled = true;
          submitInquiryBtn.textContent = 'Sending...';
        }
        try {
          const turnstileField = consultationForm.querySelector('input[name="cf-turnstile-response"]');
          const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify({
              name,
              phone,
              email,
              contactMethod: method,
              topic: focus,
              message,
              companyWebsite: hpInput ? hpInput.value : '',
              turnstileToken: turnstileField ? turnstileField.value : '',
              submittedAt: new Date().toISOString(),
            }),
          });
          if (!response.ok) {
            throw new Error('Submission failed');
          }
        } catch (_) {
          setFormStatus('We could not send your message online right now. Please call us directly at (458) 201-8471.');
          if (submitInquiryBtn) {
            submitInquiryBtn.disabled = false;
            submitInquiryBtn.textContent = 'Send Message →';
          }
          return;
        } finally {
          if (submitInquiryBtn) {
            submitInquiryBtn.disabled = false;
            submitInquiryBtn.textContent = 'Send Message →';
          }
        }
      }

      document.getElementById('confirmName').textContent = name || 'Neighbor';
      document.getElementById('confirmPhone').textContent = method === 'Email' && email ? email : (phone || 'your contact details');
      const confirmMethodEl = document.getElementById('confirmMethod');
      if (confirmMethodEl) confirmMethodEl.textContent = method;
      document.getElementById('confirmFocus').textContent = focus || 'your inquiry';

      consultationForm.classList.add('hidden');
      formSuccess.classList.add('active');
    });

    if (resetBookingBtn) {
      resetBookingBtn.addEventListener('click', () => {
        consultationForm.reset();
        setFormStatus('');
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

  const serviceSubpages = new Set(['dental-implants.html', 'root-canals.html', 'general-dentistry.html', 'emergency-dentistry.html', 'childrens-dentistry.html', 'crowns-and-bridges.html', 'dentures.html', 'tooth-extraction.html']);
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

  // --- 10. Static CMS Hydration (data/*.json — Strict textContent Only) ---
  const safeAssetPath = (raw) => {
    if (typeof raw !== 'string') return '';
    const cleaned = raw.trim().replace(/^\/+/, '');
    if (cleaned.includes('..')) return '';
    return /^assets\/[a-zA-Z0-9/_\-.]+\.(jpg|jpeg|png|webp)$/i.test(cleaned) ? cleaned : '';
  };

  const safeHref = (raw) => {
    if (typeof raw !== 'string') return '';
    const cleaned = raw.trim();
    if (/^(tel:[+0-9()-]+|mailto:[^\s@]+@[^\s@]+\.[^\s@]+|#[a-zA-Z0-9_-]+)$/.test(cleaned)) {
      return cleaned;
    }
    if (/^[a-z0-9-]+\.html(\?[a-zA-Z0-9_=&+%.-]+)?(#[a-zA-Z0-9_-]+)?$/.test(cleaned)) {
      return cleaned;
    }
    return '';
  };

  const fetchJsonSafe = async (path) => {
    try {
      const res = await fetch(path, { cache: 'no-cache' });
      if (!res.ok) return null;
      return await res.json();
    } catch (_) {
      return null;
    }
  };

  const createPlaceholderEl = (labelText, hintText) => {
    const wrap = document.createElement('div');
    wrap.className = 'photo-placeholder';
    const icon = document.createElement('span');
    icon.className = 'placeholder-icon';
    icon.textContent = '+';
    const lbl = document.createElement('span');
    lbl.className = 'placeholder-label';
    lbl.textContent = labelText || 'Add Photo';
    const hint = document.createElement('span');
    hint.className = 'placeholder-hint';
    hint.textContent = hintText || 'Recommended 4:3';
    wrap.append(icon, lbl, hint);
    return wrap;
  };

  const hydrateClinic = async () => {
    const clinic = await fetchJsonSafe('data/clinic.json');
    if (!clinic || typeof clinic !== 'object') return;

    if (typeof clinic.contactFormEndpoint === 'string' && clinic.contactFormEndpoint.trim()) {
      contactFormEndpoint = clinic.contactFormEndpoint.trim();
    }

    // Optional Clinic Announcement Banner (renders below top clinic bar when enabled)
    const ann = clinic.announcement;
    if (ann && ann.enabled && typeof ann.message === 'string' && ann.message.trim()) {
      const topBar = document.querySelector('.swiss-telemetry-bar');
      if (topBar && !document.querySelector('.clinic-announcement-bar')) {
        const bar = document.createElement('div');
        bar.className = 'clinic-announcement-bar';
        bar.setAttribute('role', 'status');
        const inner = document.createElement('div');
        inner.className = 'container clinic-announcement-inner';

        if (ann.label && ann.label.trim()) {
          const badge = document.createElement('span');
          badge.className = 'clinic-announcement-badge';
          badge.textContent = ann.label.trim();
          inner.appendChild(badge);
        }

        const msg = document.createElement('span');
        msg.textContent = ann.message.trim();
        inner.appendChild(msg);

        const safeUrl = safeHref(ann.linkUrl);
        if (ann.linkText && ann.linkText.trim() && safeUrl) {
          const link = document.createElement('a');
          link.className = 'clinic-announcement-link';
          link.href = safeUrl;
          link.textContent = ann.linkText.trim();
          inner.appendChild(link);
        }

        bar.appendChild(inner);
        topBar.insertAdjacentElement('afterend', bar);
      }
    }

    // Hydrate Homepage Office Hours List
    const hoursList = document.querySelector('.office-hours-list');
    if (hoursList && Array.isArray(clinic.hours) && clinic.hours.length > 0) {
      hoursList.textContent = '';
      clinic.hours.forEach((row) => {
        if (!row || !row.day || !row.time) return;
        const li = document.createElement('li');
        const daySpan = document.createElement('span');
        daySpan.textContent = String(row.day);
        const timeSpan = document.createElement('span');
        timeSpan.textContent = String(row.time);
        li.append(daySpan, timeSpan);
        hoursList.appendChild(li);
      });
    }

    const urgentEl = document.querySelector('.office-hours-urgent');
    if (urgentEl && clinic.emergencyNote) {
      urgentEl.textContent = String(clinic.emergencyNote);
    }
  };

  const hydrateTeam = async () => {
    const staffGrid = document.querySelector('#staff .staff-grid');
    const doctorBioSection = document.getElementById('our-team');
    const homeDoctorSection = document.getElementById('home-doctor');
    if (!staffGrid && !doctorBioSection && !homeDoctorSection) return;

    const data = await fetchJsonSafe('data/team.json');
    if (!data || typeof data !== 'object') return;

    // Hydrate Homepage Doctor Headshot & Summary
    if (homeDoctorSection && data.doctor) {
      const headshotSrc = safeAssetPath(data.doctor.headshot);
      const slot = homeDoctorSection.querySelector('.doctor-headshot-slot');
      if (slot && headshotSrc) {
        const placeholder = slot.querySelector('.photo-placeholder');
        if (placeholder) {
          const img = document.createElement('img');
          img.src = headshotSrc;
          img.alt = `${data.doctor.name || 'Dr. Jiyung Kang'}, ${data.doctor.credentials || 'DMD'}`;
          img.className = 'team-photo';
          img.loading = 'lazy';
          img.decoding = 'async';
          placeholder.replaceWith(img);
        }
      }
      const summaryP = homeDoctorSection.querySelector('.team-card-body p');
      if (summaryP && data.doctor.homeSummary) {
        summaryP.textContent = String(data.doctor.homeSummary);
      }
    }

    // Hydrate About Page Doctor Story Photos & Bio
    if (doctorBioSection && data.doctor) {
      const bioPs = doctorBioSection.querySelectorAll('.doctor-bio-lead');
      if (bioPs[0] && data.doctor.bioParagraph1) bioPs[0].textContent = String(data.doctor.bioParagraph1);
      if (bioPs[1] && data.doctor.bioParagraph2) bioPs[1].textContent = String(data.doctor.bioParagraph2);

      if (Array.isArray(data.doctor.storyPhotos)) {
        const cards = doctorBioSection.querySelectorAll('.doctor-photo-card');
        data.doctor.storyPhotos.forEach((item, idx) => {
          const card = cards[idx];
          if (!card || !item) return;
          const imgPath = safeAssetPath(item.photo);
          const frame = card.querySelector('.doctor-photo-frame');
          if (frame && imgPath) {
            const placeholder = frame.querySelector('.photo-placeholder');
            if (placeholder) {
              const img = document.createElement('img');
              img.src = imgPath;
              img.alt = String(item.title || 'Dr. Jiyung Kang');
              img.className = 'doctor-story-photo';
              img.loading = 'lazy';
              img.decoding = 'async';
              placeholder.replaceWith(img);
            }
          }
          const strong = card.querySelector('figcaption strong');
          const cap = card.querySelector('figcaption p');
          if (strong && item.title) strong.textContent = String(item.title);
          if (cap && item.caption) cap.textContent = String(item.caption);
        });
      }
    }

    // Hydrate Staff Cards (sorted by display order, filtered by active)
    if (staffGrid && Array.isArray(data.staff)) {
      const activeStaff = data.staff
        .filter((m) => m && m.active !== false && m.name)
        .sort((a, b) => (Number(a.order) || 99) - (Number(b.order) || 99));

      if (activeStaff.length > 0) {
        staffGrid.textContent = '';
        activeStaff.forEach((member) => {
          const article = document.createElement('article');
          article.className = 'staff-card';

          const frame = document.createElement('div');
          frame.className = 'staff-photo-frame';
          const photoSrc = safeAssetPath(member.photo);
          if (photoSrc) {
            const img = document.createElement('img');
            img.src = photoSrc;
            img.alt = `${member.name} — ${member.role || 'Sunrise Dental Team'}`;
            img.className = 'staff-photo';
            img.loading = 'lazy';
            img.decoding = 'async';
            frame.appendChild(img);
          } else {
            frame.appendChild(createPlaceholderEl(`Add ${member.name} Photo`, 'Recommended 3:2'));
          }

          if (member.badge) {
            const badge = document.createElement('span');
            badge.className = member.badgeStyle === 'after' ? 'ba-badge after' : 'ba-badge';
            badge.textContent = String(member.badge);
            frame.appendChild(badge);
          }

          const body = document.createElement('div');
          body.className = 'staff-card-body';
          const h3 = document.createElement('h3');
          h3.textContent = String(member.name);
          const role = document.createElement('span');
          role.className = 'staff-role-tag';
          role.textContent = String(member.role || '');
          const bio = document.createElement('p');
          bio.textContent = String(member.bio || '');
          body.append(h3, role, bio);

          article.append(frame, body);
          staffGrid.appendChild(article);
        });
      }
    }
  };

  const hydrateTestimonials = async () => {
    const fullGrid = document.querySelector('#testimonials .outcomes-grid');
    const homeGrid = document.querySelector('#home-testimonials .outcomes-grid');
    if (!fullGrid && !homeGrid) return;

    const data = await fetchJsonSafe('data/testimonials.json');
    if (!data || !Array.isArray(data.reviews)) return;

    const buildCard = (rev, isHome) => {
      const bq = document.createElement('blockquote');
      bq.className = rev.urgent ? 'outcome-card outcome-card-urgent' : 'outcome-card';

      const meta = document.createElement('div');
      meta.className = 'outcome-meta';
      const stars = document.createElement('span');
      stars.className = 'stars';
      stars.textContent = '★★★★★';
      const loc = document.createElement('span');
      loc.className = 'mono-loc';
      loc.textContent = String(rev.tag || 'PATIENT REVIEW');
      meta.append(stars, loc);

      const p = document.createElement('p');
      p.className = 'outcome-quote';
      const quoteText = isHome && rev.homeExcerpt ? rev.homeExcerpt : rev.quote;
      p.textContent = `"${String(quoteText || '')}"`;

      const footer = document.createElement('footer');
      footer.className = 'outcome-author';
      const authorSpan = document.createElement('span');
      authorSpan.textContent = !isHome && rev.source
        ? `— ${rev.author} • ${rev.source}`
        : `— ${rev.author}`;
      footer.appendChild(authorSpan);

      const safeUrl = safeHref(rev.linkUrl);
      if (rev.linkText && safeUrl) {
        const a = document.createElement('a');
        a.className = 'card-inline-link';
        a.href = safeUrl;
        a.textContent = `${rev.linkText} →`;
        footer.appendChild(a);
      }

      bq.append(meta, p, footer);
      return bq;
    };

    const activeReviews = data.reviews.filter((r) => r && r.active !== false && r.author && r.quote);
    if (fullGrid && activeReviews.length > 0) {
      fullGrid.textContent = '';
      activeReviews.forEach((rev) => fullGrid.appendChild(buildCard(rev, false)));
    }
    if (homeGrid) {
      const homeReviews = activeReviews.filter((r) => r.showOnHome).slice(0, 3);
      if (homeReviews.length > 0) {
        homeGrid.textContent = '';
        homeReviews.forEach((rev) => homeGrid.appendChild(buildCard(rev, true)));
      }
    }
  };

  const hydrateFaqs = async () => {
    const faqList = document.querySelector('#patient-faqs .faq-list');
    if (!faqList) return;
    const data = await fetchJsonSafe('data/faqs.json');
    if (!data || !Array.isArray(data.faqs)) return;

    const activeFaqs = data.faqs.filter((f) => f && f.active !== false && f.question && f.answer);
    if (activeFaqs.length === 0) return;

    faqList.textContent = '';
    activeFaqs.forEach((faq, idx) => {
      const item = document.createElement('div');
      item.className = idx === 0 ? 'faq-item open' : 'faq-item';

      const btn = document.createElement('button');
      btn.className = 'faq-question';
      btn.type = 'button';
      btn.setAttribute('aria-expanded', idx === 0 ? 'true' : 'false');

      const qSpan = document.createElement('span');
      qSpan.textContent = String(faq.question);
      const iconSpan = document.createElement('span');
      iconSpan.className = 'faq-icon';
      iconSpan.textContent = '+';
      btn.append(qSpan, iconSpan);

      const ansWrap = document.createElement('div');
      ansWrap.className = 'faq-answer';
      const ansP = document.createElement('p');
      ansP.textContent = String(faq.answer);
      ansWrap.appendChild(ansP);

      btn.addEventListener('click', () => {
        const isOpen = item.classList.contains('open');
        faqList.querySelectorAll('.faq-item').forEach((other) => {
          other.classList.remove('open');
          const otherBtn = other.querySelector('.faq-question');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        });
        if (!isOpen) {
          item.classList.add('open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });

      item.append(btn, ansWrap);
      faqList.appendChild(item);
    });
  };

  const hydrateGallery = async () => {
    const galleryGrid = document.querySelector('#smile-gallery .gallery-grid');
    if (!galleryGrid) return;
    const data = await fetchJsonSafe('data/gallery.json');
    if (!data || !Array.isArray(data.cases)) return;

    const activeCases = data.cases.filter((c) => c && c.active !== false && c.title);
    if (activeCases.length === 0) return;

    galleryGrid.textContent = '';
    activeCases.forEach((c) => {
      const card = document.createElement('article');
      card.className = 'gallery-card';
      card.setAttribute('data-category', String(c.category || 'restorative'));

      const frame = document.createElement('div');
      frame.className = 'ba-split-frame';

      ['before', 'after'].forEach((side) => {
        const slot = document.createElement('div');
        slot.className = 'ba-photo-slot';
        const badge = document.createElement('span');
        badge.className = side === 'after' ? 'ba-badge after' : 'ba-badge';
        badge.textContent = side.toUpperCase();
        slot.appendChild(badge);

        const imgPath = safeAssetPath(side === 'before' ? c.beforePhoto : c.afterPhoto);
        if (imgPath) {
          const img = document.createElement('img');
          img.src = imgPath;
          img.alt = `${c.title} (${side})`;
          img.className = 'ba-photo';
          img.loading = 'lazy';
          img.decoding = 'async';
          slot.appendChild(img);
        } else {
          slot.appendChild(createPlaceholderEl(`Add ${side === 'before' ? 'Before' : 'After'} Photo`, 'Recommended 4:3'));
        }
        frame.appendChild(slot);
      });

      const body = document.createElement('div');
      body.className = 'gallery-card-body';
      const topRow = document.createElement('div');
      topRow.className = 'card-top-row';
      const pill = document.createElement('span');
      pill.className = c.badgeStyle === 'gold' ? 'mono-pill gold' : 'mono-pill sky';
      pill.textContent = String(c.badge || 'SMILE CASE');
      const num = document.createElement('span');
      num.className = 'mono-loc';
      num.textContent = String(c.caseNumber || '');
      topRow.append(pill, num);

      const h3 = document.createElement('h3');
      h3.textContent = String(c.title);
      const p = document.createElement('p');
      p.textContent = String(c.summary || '');

      body.append(topRow, h3, p);
      card.append(frame, body);
      galleryGrid.appendChild(card);
    });

    // Re-bind filter buttons to freshly rendered cards
    const activeFilterBtn = document.querySelector('.gallery-filter-btn.active');
    const currentFilter = activeFilterBtn ? activeFilterBtn.getAttribute('data-filter') : 'all';
    const applyFilter = (filterVal) => {
      galleryGrid.querySelectorAll('.gallery-card').forEach((card) => {
        const cat = card.getAttribute('data-category');
        card.classList.toggle('hidden-card', !(filterVal === 'all' || cat === filterVal));
      });
    };
    applyFilter(currentFilter);
    galleryFilterBtns.forEach((btn) => {
      btn.addEventListener('click', () => applyFilter(btn.getAttribute('data-filter')));
    });
  };

  const hydrateOfficePhotos = async () => {
    const aboutGrid = document.querySelector('#office-pictures .office-photos-grid');
    const homeGrid = document.querySelector('#home-office .office-photos-grid');
    if (!aboutGrid && !homeGrid) return;

    const data = await fetchJsonSafe('data/office-photos.json');
    if (!data || !Array.isArray(data.photos)) return;

    const buildFigure = (item) => {
      const fig = document.createElement('figure');
      fig.className = 'office-photo-card';
      const frame = document.createElement('div');
      frame.className = 'office-photo-frame';
      const imgPath = safeAssetPath(item.image);
      if (imgPath) {
        const img = document.createElement('img');
        img.src = imgPath;
        img.alt = String(item.alt || item.title || 'Sunrise Dental office');
        img.className = 'office-photo';
        img.loading = 'lazy';
        img.decoding = 'async';
        frame.appendChild(img);
      } else {
        frame.appendChild(createPlaceholderEl(item.title || 'Add Office Photo', 'Recommended 16:10'));
      }
      const cap = document.createElement('figcaption');
      const strong = document.createElement('strong');
      strong.textContent = String(item.title || '');
      const span = document.createElement('span');
      span.textContent = String(item.caption || '');
      cap.append(strong, span);
      fig.append(frame, cap);
      return fig;
    };

    const activePhotos = data.photos.filter((p) => p && p.active !== false && safeAssetPath(p.image));
    if (aboutGrid && activePhotos.length > 0) {
      aboutGrid.textContent = '';
      activePhotos.forEach((p) => aboutGrid.appendChild(buildFigure(p)));
    }
    if (homeGrid) {
      const homePhotos = activePhotos.filter((p) => p.showOnHome).slice(0, 3);
      if (homePhotos.length > 0) {
        homeGrid.textContent = '';
        homePhotos.forEach((p) => homeGrid.appendChild(buildFigure(p)));
      }
    }
  };

  // --- 11. Live Eugene Office Hours Status (Pacific Time) ---
  const updateLiveClinicStatus = () => {
    const statusTag = document.querySelector('.telemetry-left .mono-tag:first-child');
    if (!statusTag) return;
    try {
      const now = new Date();
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Los_Angeles',
        weekday: 'short',
        hour: 'numeric',
        minute: 'numeric',
        hour12: false,
      }).formatToParts(now);
      const dayMap = {};
      parts.forEach((p) => { dayMap[p.type] = p.value; });
      const day = dayMap.weekday; // Sun, Mon, Tue, Wed, Thu, Fri, Sat
      const hour = parseInt(dayMap.hour, 10) % 24;
      const minute = parseInt(dayMap.minute, 10) || 0;
      const mins = hour * 60 + minute;
      const openDays = ['Tue', 'Wed', 'Thu', 'Fri'];
      const isOpenDay = openDays.includes(day);
      const isOpenNow = isOpenDay && mins >= 8 * 60 && mins < 17 * 60;

      let label = 'WELCOMING NEW PATIENTS';
      if (isOpenNow) {
        label = 'OPEN NOW · UNTIL 5:00 PM';
      } else if (isOpenDay && mins < 8 * 60) {
        label = 'OPENS TODAY AT 8:00 AM';
      } else if (day === 'Mon' || (isOpenDay && day !== 'Fri' && mins >= 17 * 60)) {
        label = 'CLOSED · OPENS TOMORROW 8:00 AM';
      } else {
        label = 'CLOSED · OPENS TUE 8:00 AM';
      }

      statusTag.textContent = '';
      const dot = document.createElement('span');
      dot.className = isOpenNow ? 'status-pulse' : 'status-pulse status-pulse--closed';
      statusTag.append(dot, document.createTextNode(' ' + label));
    } catch (_) {
      // Keep static fallback if Intl timezone is unavailable
    }
  };
  updateLiveClinicStatus();

  // --- 12. Phone Number Auto-Formatting & Copy Address Helper ---
  const phoneInput = document.getElementById('patientPhone');
  if (phoneInput) {
    phoneInput.addEventListener('input', () => {
      const raw = phoneInput.value;
      // Preserve international numbers starting with '+'
      if (raw.trim().startsWith('+')) return;
      const digits = raw.replace(/\D/g, '').slice(0, 10);
      let formatted = digits;
      if (digits.length > 6) {
        formatted = `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
      } else if (digits.length > 3) {
        formatted = `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
      } else if (digits.length > 0 && raw.includes('(')) {
        formatted = `(${digits}`;
      }
      if (phoneInput.value !== formatted) {
        phoneInput.value = formatted;
      }
    });
  }

  const copyAddressBtn = document.getElementById('copyAddressBtn');
  if (copyAddressBtn) {
    copyAddressBtn.addEventListener('click', async () => {
      const address = copyAddressBtn.getAttribute('data-address') || '2550 Willakenzie Rd #3, Eugene, OR 97401';
      try {
        await navigator.clipboard.writeText(address);
      } catch (_) {
        const tmp = document.createElement('textarea');
        tmp.value = address;
        tmp.setAttribute('readonly', '');
        tmp.style.position = 'absolute';
        tmp.style.left = '-9999px';
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        document.body.removeChild(tmp);
      }
      const original = copyAddressBtn.textContent;
      copyAddressBtn.textContent = 'Copied! ✓';
      if (a11yAnnouncer) a11yAnnouncer.textContent = 'Clinic address copied to clipboard.';
      setTimeout(() => {
        copyAddressBtn.textContent = original;
      }, 2500);
    });
  }

  // --- 13. Click-to-Reveal Clinical Surgical Photos ---
  document.querySelectorAll('[data-clinical-reveal]').forEach((slot) => {
    const btn = slot.querySelector('.clinical-reveal-btn');
    if (!btn) return;
    btn.addEventListener('click', () => {
      slot.classList.add('is-revealed');
      btn.setAttribute('aria-pressed', 'true');
      if (a11yAnnouncer) a11yAnnouncer.textContent = 'Clinical implant placement photo revealed.';
    });
  });

  hydrateClinic();
  hydrateTeam();
  hydrateOfficePhotos();
  hydrateTestimonials();
  hydrateFaqs();
  hydrateGallery();
});
