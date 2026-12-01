// ==========================================================================
// Sunrise Dental of Eugene — Swiss Midnight Hybrid Interactive Script
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  // --- 1. Clinical Protocol Tab Switcher ---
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

  // --- 2. Mobile Navigation Drawer ---
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('open');
      mobileMenuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // --- 3. Consultation Request Form Handling ---
  const consultationForm = document.getElementById('consultationForm');
  const formSuccess = document.getElementById('formSuccess');
  const resetBookingBtn = document.getElementById('resetBookingBtn');

  if (consultationForm && formSuccess) {
    consultationForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('patientName').value.trim();
      const phone = document.getElementById('patientPhone').value.trim();
      const day = document.getElementById('preferredDay').value;
      const focus = document.getElementById('clinicalFocus').value;

      document.getElementById('confirmName').textContent = name || 'Patient';
      document.getElementById('confirmPhone').textContent = phone || 'your phone';
      document.getElementById('confirmDay').textContent = day || 'your preferred day';
      document.getElementById('confirmFocus').textContent = focus || 'appointment';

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

  // --- 4. Smooth Anchor Scrolling with Sticky Header Offset ---
  const siteHeader = document.querySelector('.site-header');
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;

      if (targetId === '#top') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        const headerHeight = siteHeader ? siteHeader.offsetHeight : 0;
        const targetTop = targetEl.getBoundingClientRect().top + window.scrollY - headerHeight - 12;
        window.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
      }
    });
  });
});
