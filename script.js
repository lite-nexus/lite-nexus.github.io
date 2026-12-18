document.addEventListener('DOMContentLoaded', () => {
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Hero video playback & fallback
  const heroVideo = document.getElementById('heroVideo');
  const heroSource = heroVideo ? heroVideo.querySelector('source') : null;

  if (heroSource) {
    heroSource.addEventListener('error', () => {
      heroVideo.style.display = 'none';
    });
  }

  const syncHeroVideoMotion = () => {
    if (!heroVideo || heroVideo.style.display === 'none') return;
    if (reducedMotionQuery.matches) {
      heroVideo.pause();
    } else {
      heroVideo.play().catch(() => {});
    }
  };
  syncHeroVideoMotion();
  reducedMotionQuery.addEventListener('change', syncHeroVideoMotion);

  // Navbar scroll state
  const navbar = document.getElementById('navbar');
  const handleNavScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll();

  // Mobile navigation drawer
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  const navBackdrop = document.getElementById('navBackdrop');
  const demoNotice = document.getElementById('demoNotice');

  const syncBodyScrollLock = () => {
    const noticeOpen = demoNotice && demoNotice.classList.contains('is-open');
    const menuOpen = navLinks.classList.contains('open');
    document.body.style.overflow = noticeOpen || menuOpen ? 'hidden' : '';
  };

  const setMenuOpen = (isOpen, restoreFocus = false) => {
    navToggle.classList.toggle('active', isOpen);
    navLinks.classList.toggle('open', isOpen);
    if (navBackdrop) navBackdrop.classList.toggle('open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
    syncBodyScrollLock();
    if (!isOpen && restoreFocus) navToggle.focus();
  };

  navToggle.addEventListener('click', () => {
    setMenuOpen(!navLinks.classList.contains('open'));
  });

  if (navBackdrop) {
    navBackdrop.addEventListener('click', () => setMenuOpen(false));
  }

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  // Demo LITE entry notice (once per session)
  const NOTICE_STORAGE_KEY = 'vertice_demo_notice_seen';

  const hasSeenNotice = () => {
    try {
      return sessionStorage.getItem(NOTICE_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  };

  const markNoticeSeen = () => {
    try {
      sessionStorage.setItem(NOTICE_STORAGE_KEY, '1');
    } catch {}
  };

  const openNotice = () => {
    if (!demoNotice) return;
    demoNotice.hidden = false;
    requestAnimationFrame(() => {
      demoNotice.classList.add('is-open');
      syncBodyScrollLock();
      const cta = demoNotice.querySelector('.demo-notice__cta');
      if (cta) cta.focus({ preventScroll: true });
    });
  };

  const closeNotice = () => {
    if (!demoNotice || demoNotice.hidden) return;
    markNoticeSeen();
    demoNotice.classList.remove('is-open');
    syncBodyScrollLock();

    const finishHide = () => {
      demoNotice.hidden = true;
    };

    if (reducedMotionQuery.matches) {
      finishHide();
    } else {
      window.setTimeout(finishHide, 360);
    }
  };

  if (demoNotice && !hasSeenNotice()) {
    demoNotice.querySelectorAll('[data-close-notice]').forEach(el => {
      el.addEventListener('click', closeNotice);
    });
    window.setTimeout(openNotice, 260);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (demoNotice && demoNotice.classList.contains('is-open')) {
      closeNotice();
    } else if (navLinks.classList.contains('open')) {
      setMenuOpen(false, true);
    }
  });

  // Active nav link on scroll
  const sections = document.querySelectorAll('header[id], section[id], footer[id]');
  const navAnchors = document.querySelectorAll('.navbar__links a');

  const activateLink = () => {
    let current = '';
    sections.forEach(sec => {
      const top = sec.offsetTop - 130;
      if (window.scrollY >= top) current = sec.getAttribute('id');
    });
    navAnchors.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
  };
  window.addEventListener('scroll', activateLink, { passive: true });
  activateLink();

  // Menu category filter
  const menuTabs = document.querySelectorAll('.menu__tab');
  const menuGroups = document.querySelectorAll('.menu__group');

  menuTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.category;

      menuTabs.forEach(t => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });

      menuGroups.forEach(group => {
        const show = target === 'all' || group.dataset.group === target;
        group.classList.toggle('is-hidden', !show);
        if (show) {
          group.querySelectorAll('[data-animate]').forEach(el => {
            el.classList.add('is-visible');
          });
        }
      });
    });
  });

  // Scroll reveal
  const animatedEls = document.querySelectorAll('[data-animate]');
  if (reducedMotionQuery.matches) {
    animatedEls.forEach(el => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const delay = parseInt(entry.target.dataset.delay || '0', 10);
          setTimeout(() => {
            entry.target.classList.add('is-visible');
          }, delay);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    animatedEls.forEach(el => observer.observe(el));
  }

  // Toast for social buttons
  const toast = document.getElementById('toast');
  let toastTimer = null;

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 3600);
  };

  document.querySelectorAll('.footer__social[data-social]').forEach(btn => {
    btn.addEventListener('click', () => {
      const channel = btn.dataset.social;
      showToast(`En la entrega final, este botón abre el ${channel} oficial de Vértice Café.`);
    });
  });

  // Contact form
  const form = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  let isFormCoolingDown = false;

  if (form && formStatus) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      if (isFormCoolingDown) return;

      const honeypot = form.querySelector('#website');
      if (honeypot && honeypot.value.trim() !== '') {
        form.reset();
        return;
      }

      const nameInput = form.querySelector('#name');
      const emailInput = form.querySelector('#email');
      const messageInput = form.querySelector('#message');

      const nameVal = nameInput.value.trim().slice(0, 80);
      const emailVal = emailInput.value.trim().slice(0, 120);
      const messageVal = messageInput.value.trim().slice(0, 500);

      if (!nameVal || !emailVal || !emailPattern.test(emailVal) || !messageVal) {
        formStatus.textContent = 'Completa tu nombre, un correo válido y tu mensaje.';
        formStatus.classList.add('is-error');
        if (!nameVal) nameInput.focus();
        else if (!emailVal || !emailPattern.test(emailVal)) emailInput.focus();
        else messageInput.focus();
        return;
      }

      const btn = form.querySelector('button[type="submit"]');
      const originalText = btn.textContent;
      isFormCoolingDown = true;
      btn.textContent = 'Enviado';
      btn.disabled = true;

      formStatus.classList.remove('is-error');
      formStatus.textContent = `Gracias, ${nameVal}. Recibimos tu mensaje y te responderemos pronto.`;
      form.reset();

      setTimeout(() => {
        btn.textContent = originalText;
        btn.disabled = false;
        isFormCoolingDown = false;
      }, 5000);
    });
  }
});
