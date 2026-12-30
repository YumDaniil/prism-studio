(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const preloader = document.getElementById('preloader');

  let preloaderDone = false;
  function hidePreloader() {
    if (!preloader || preloaderDone) return;
    preloaderDone = true;
    preloader.classList.add('is-hidden');
    window.setTimeout(() => {
      preloader.hidden = true;
      if (preloader.parentNode) preloader.parentNode.removeChild(preloader);
    }, 650);
  }

  // One preloader, one hide. The second timer is only a failsafe if load never fires.
  if (document.readyState === 'complete') {
    window.setTimeout(hidePreloader, reduceMotion ? 0 : 450);
  } else {
    window.addEventListener('load', () => window.setTimeout(hidePreloader, reduceMotion ? 0 : 450), { once: true });
  }
  window.setTimeout(hidePreloader, 2800);

  // Countdown to the studio opening: 1 January 2027, 12:00 MSK.
  const target = new Date('2027-01-01T12:00:00+03:00').getTime();
  const countdown = document.getElementById('countdown');
  const countdownNote = document.getElementById('countdownNote');
  const fields = {
    days: countdown?.querySelector('[data-days]'),
    hours: countdown?.querySelector('[data-hours]'),
    minutes: countdown?.querySelector('[data-minutes]'),
    seconds: countdown?.querySelector('[data-seconds]'),
  };
  const pad = (n) => String(Math.max(0, n)).padStart(2, '0');
  let countdownTimer = null;

  function tickCountdown() {
    if (!countdown || !fields.days) return;
    const diff = target - Date.now();
    if (diff <= 0) {
      countdown.classList.add('is-open');
      fields.days.textContent = '00';
      fields.hours.textContent = '00';
      fields.minutes.textContent = '00';
      fields.seconds.textContent = '00';
      if (countdownNote) countdownNote.textContent = 'Студия открыта — проекты уже доступны.';
      if (countdownTimer) window.clearInterval(countdownTimer);
      return;
    }
    const seconds = Math.floor(diff / 1000);
    fields.days.textContent = pad(Math.floor(seconds / 86400));
    fields.hours.textContent = pad(Math.floor((seconds % 86400) / 3600));
    fields.minutes.textContent = pad(Math.floor((seconds % 3600) / 60));
    fields.seconds.textContent = pad(seconds % 60);
  }
  tickCountdown();
  if (!reduceMotion) countdownTimer = window.setInterval(tickCountdown, 1000);

  // Scroll reveal, with a failsafe for browsers without IntersectionObserver.
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  function revealAll() { revealItems.forEach((el) => el.classList.add('in')); }
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealItems.forEach((el) => observer.observe(el));
    window.setTimeout(revealAll, 3800);
  } else {
    revealAll();
  }

  // Soft 3D tilt on project cards.
  if (finePointer && !reduceMotion) {
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        card.style.setProperty('--ry', `${(x - 0.5) * 5}deg`);
        card.style.setProperty('--rx', `${(0.5 - y) * 5}deg`);
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--ry', '0deg');
        card.style.setProperty('--rx', '0deg');
      });
    });
  }

  // Dust canvas: slow particles, mouse parallax, disabled for reduced motion.
  const canvas = document.getElementById('dust');
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      let width = 0, height = 0, dpr = 1, particles = [], mouseX = 0, mouseY = 0, raf = 0;
      const pointer = { x: 0, y: 0 };

      function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const count = Math.min(70, Math.max(28, Math.round(width / 24)));
        particles = Array.from({ length: count }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 2.2 + 0.6,
          a: Math.random() * 0.35 + 0.08,
          vx: (Math.random() - 0.5) * 0.12,
          vy: (Math.random() - 0.5) * 0.12,
          hue: Math.random() > 0.72 ? '215, 240, 140' : (Math.random() > 0.5 ? '165, 195, 255' : '244, 241, 232'),
        }));
      }

      function draw() {
        ctx.clearRect(0, 0, width, height);
        mouseX += (pointer.x - mouseX) * 0.025;
        mouseY += (pointer.y - mouseY) * 0.025;
        for (const p of particles) {
          p.x += p.vx + mouseX * 0.1 * (p.r * 0.3);
          p.y += p.vy + mouseY * 0.1 * (p.r * 0.3);
          if (p.x < -8) p.x = width + 8;
          if (p.x > width + 8) p.x = -8;
          if (p.y < -8) p.y = height + 8;
          if (p.y > height + 8) p.y = -8;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.hue}, ${p.a})`;
          ctx.fill();
        }
        raf = window.requestAnimationFrame(draw);
      }

      window.addEventListener('resize', resize, { passive: true });
      window.addEventListener('pointermove', (event) => {
        pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
        pointer.y = (event.clientY / window.innerHeight - 0.5) * 2;
      }, { passive: true });
      resize();
      draw();
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          window.cancelAnimationFrame(raf);
          raf = 0;
        } else if (!raf) {
          draw();
        }
      });
    }
  }

  // ── Interactive layer ─────────────────────────────────────────────
  const progressBar = document.querySelector('#scrollProgress i');
  const header = document.querySelector('.site-header');
  const pointerGlow = document.getElementById('pointerGlow');
  let scrollRaf = 0;

  function updateScrollUI() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (progressBar) progressBar.style.transform = `scaleX(${ratio})`;
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 12);
    scrollRaf = 0;
  }
  window.addEventListener('scroll', () => {
    if (!scrollRaf) scrollRaf = window.requestAnimationFrame(updateScrollUI);
  }, { passive: true });
  updateScrollUI();

  // Active section in the header navigation.
  const navLinks = Array.from(document.querySelectorAll('.site-nav a'));
  if ('IntersectionObserver' in window && navLinks.length) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => link.classList.toggle('is-active', link.getAttribute('href') === `#${entry.target.id}`));
      });
    }, { rootMargin: '-20% 0px -65% 0px', threshold: 0 });
    ['projects', 'manifesto', 'opening'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) sectionObserver.observe(el);
    });
  }

  // Cursor glow and prism parallax.
  if (finePointer && !reduceMotion) {
    let gx = window.innerWidth / 2, gy = window.innerHeight / 2, shown = false;
    window.addEventListener('pointermove', (event) => {
      gx = event.clientX; gy = event.clientY;
      if (pointerGlow) {
        pointerGlow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
        if (!shown) { shown = true; pointerGlow.classList.add('is-on'); }
      }
    }, { passive: true });
    window.addEventListener('pointerleave', () => pointerGlow?.classList.remove('is-on'));

    const stage = document.querySelector('.prism-stage');
    const heroArt = document.querySelector('.hero__art');
    if (stage && heroArt) {
      heroArt.addEventListener('pointermove', (event) => {
        const rect = heroArt.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        stage.style.transform = `translate3d(${x * 16}px, ${y * 12}px, 0)`;
      });
      heroArt.addEventListener('pointerleave', () => { stage.style.transform = 'translate3d(0, 0, 0)'; });
      stage.addEventListener('click', () => {
        stage.classList.add('is-pulsing');
        window.setTimeout(() => stage.classList.remove('is-pulsing'), 700);
      });
    }

    // Magnetic buttons.
    document.querySelectorAll('.btn, .header-cta').forEach((button) => {
      button.addEventListener('pointermove', (event) => {
        const rect = button.getBoundingClientRect();
        const x = (event.clientX - rect.left - rect.width / 2) * 0.12;
        const y = (event.clientY - rect.top - rect.height / 2) * 0.12;
        button.style.setProperty('--tx', `${x}px`);
        button.style.setProperty('--ty', `${y}px`);
      });
      button.addEventListener('pointerleave', () => {
        button.style.setProperty('--tx', '0px');
        button.style.setProperty('--ty', '0px');
      });
    });

    // Spotlight inside project cards.
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
        card.style.setProperty('--my', `${event.clientY - rect.top}px`);
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--mx', '50%');
        card.style.setProperty('--my', '50%');
      });
    });

    // Click ripple on buttons and project cards.
    document.querySelectorAll('.btn, .header-cta, .project').forEach((target) => {
      target.addEventListener('click', (event) => {
        const rect = target.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height) * 1.3;
        const ripple = document.createElement('span');
        ripple.className = 'ripple';
        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;
        ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
        ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
        target.appendChild(ripple);
        window.setTimeout(() => ripple.remove(), 700);
      });
    });
  }

  // Countdown: animate only the digits that changed.
  const countdownFields = countdown ? [
    [fields.days, 'days'], [fields.hours, 'hours'], [fields.minutes, 'minutes'], [fields.seconds, 'seconds'],
  ] : [];
  function setCountdownValue(el, value) {
    if (!el || el.textContent === value) return;
    el.textContent = value;
    el.classList.remove('is-tick');
    void el.offsetWidth;
    el.classList.add('is-tick');
  }
  // Wrap the ticker so the new animation helper is used.
  const originalTick = tickCountdown;
  // (The countdown timer calls tickCountdown; this override keeps its behaviour and adds tick animation.)
  const tickWithAnimation = () => {
    if (!countdown || !fields.days) return;
    const diff = target - Date.now();
    const values = diff <= 0 ? ['00', '00', '00', '00'] : (() => {
      const s = Math.floor(diff / 1000);
      return [pad(Math.floor(s / 86400)), pad(Math.floor((s % 86400) / 3600)), pad(Math.floor((s % 3600) / 60)), pad(s % 60)];
    })();
    countdownFields.forEach(([el], index) => setCountdownValue(el, values[index]));
    if (diff <= 0) {
      countdown.classList.add('is-open');
      if (countdownNote) countdownNote.textContent = 'Студия открыта — проекты уже доступны.';
    }
  };
  // Replace the interval callback: clear and restart with animated ticker.
  if (!reduceMotion) {
    if (countdownTimer) window.clearInterval(countdownTimer);
    tickWithAnimation();
    countdownTimer = window.setInterval(tickWithAnimation, 1000);
  }

  // Mark readiness for fallback checks and make sure the page is never invisible.
  window.__prismSiteReady = true;
})();
