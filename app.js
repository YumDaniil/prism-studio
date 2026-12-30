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

  // Mark readiness for fallback checks and make sure the page is never invisible.
  window.__prismSiteReady = true;
})();
