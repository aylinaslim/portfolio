(function () {
  window.addEventListener('pageshow', function (event) {
    if (event.persisted) {
      document.querySelectorAll('.hero__word').forEach(function (el) {
        el.style.animation = 'none';
        el.offsetHeight;
        el.style.animation = '';
      });
    }
  });

  const hamburgerBtn = document.getElementById('hamburger-btn');
  const mobileNav = document.getElementById('mobile-nav');
  const mobileNavClose = document.getElementById('mobile-nav-close');
  const mobileLinks = document.querySelectorAll('.mobile-nav__link');
  const desktopLinks = document.querySelectorAll('.site-nav__link');
  const hamburgerLabel = hamburgerBtn ? hamburgerBtn.querySelector('.hamburger-btn__label') : null;

  function openMobileNav() {
    if (!mobileNav || !hamburgerBtn) return;
    mobileNav.classList.add('is-open');
    mobileNav.setAttribute('aria-hidden', 'false');
    hamburgerBtn.classList.add('is-active');
    hamburgerBtn.setAttribute('aria-expanded', 'true');
    hamburgerBtn.setAttribute('aria-label', 'Close navigation menu');
    if (hamburgerLabel) hamburgerLabel.textContent = 'CLOSE';
    document.body.style.overflow = 'hidden';
    if (mobileNavClose) {
      mobileNavClose.focus();
    }
  }

  function closeMobileNav() {
    if (!mobileNav || !hamburgerBtn) return;
    mobileNav.classList.remove('is-open');
    mobileNav.setAttribute('aria-hidden', 'true');
    hamburgerBtn.classList.remove('is-active');
    hamburgerBtn.setAttribute('aria-expanded', 'false');
    hamburgerBtn.setAttribute('aria-label', 'Toggle navigation menu');
    if (hamburgerLabel) hamburgerLabel.textContent = 'MENU';
    document.body.style.overflow = '';
  }

  function setActiveNav(targetHref) {
    if (!targetHref) return;

    mobileLinks.forEach(function (link) {
      const href = link.getAttribute('href') || link.getAttribute('data-nav-target');
      if (href === targetHref) {
        link.classList.add('site-nav__link--active');
        link.setAttribute('aria-current', 'page');
      } else {
        link.classList.remove('site-nav__link--active');
        link.removeAttribute('aria-current');
      }
    });

    desktopLinks.forEach(function (link) {
      const href = link.getAttribute('href');
      if (href === targetHref) {
        link.classList.add('site-nav__link--active');
        link.setAttribute('aria-current', 'page');
      } else {
        link.classList.remove('site-nav__link--active');
        link.removeAttribute('aria-current');
      }
    });
  }

  if (hamburgerBtn) {
    hamburgerBtn.addEventListener('click', function () {
      const isOpen = mobileNav && mobileNav.classList.contains('is-open');
      if (isOpen) {
        closeMobileNav();
      } else {
        openMobileNav();
      }
    });
  }

  if (mobileNavClose) {
    mobileNavClose.addEventListener('click', function () {
      closeMobileNav();
      if (hamburgerBtn) hamburgerBtn.focus();
    });
  }

  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && mobileNav && mobileNav.classList.contains('is-open')) {
      closeMobileNav();
      if (hamburgerBtn) hamburgerBtn.focus();
    }
  });

  mobileLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      const targetHref = this.getAttribute('href') || this.getAttribute('data-nav-target');
      if (targetHref) {
        setActiveNav(targetHref);
      }
      setTimeout(function () {
        closeMobileNav();
      }, 140);
    });
  });

  desktopLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      const targetHref = this.getAttribute('href');
      if (targetHref) {
        setActiveNav(targetHref);
      }
    });
  });

  if ('IntersectionObserver' in window) {
    const sectionIds = ['work', 'lab', 'specs', 'contact'];
    const sectionElements = sectionIds
      .map(function (id) { return document.getElementById(id); })
      .filter(Boolean);

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          setActiveNav('#' + entry.target.id);
        }
      });
    }, {
      root: null,
      rootMargin: '-20% 0px -55% 0px',
      threshold: 0
    });

    sectionElements.forEach(function (section) {
      observer.observe(section);
    });
  }
})();
