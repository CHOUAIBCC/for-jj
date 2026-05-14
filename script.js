/**
 * ═══════════════════════════════════════════════════════════
 *  FROM CHOUAIB — TO JANA | Interactive Script V2.0
 * ═══════════════════════════════════════════════════════════
 *  Mobile-First · Gyroscope · Haptics · Love Game
 * ═══════════════════════════════════════════════════════════
 */

(() => {
  'use strict';

  /* ─── Device Detection ────────────────────────────────── */
  const isMobile = /Android|iPhone|iPad|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
                   || ('ontouchstart' in window);

  /* ─── Haptic Feedback Helper ──────────────────────────── */
  function haptic(pattern) {
    if (navigator.vibrate) {
      navigator.vibrate(pattern || 15);
    }
  }

  /* ─── 11:11 Magical Time — Client-Side Checker ────────── */
  const magicalBanner = document.getElementById('magical-banner');
  let isMagicalActive = false;

  function checkMagicalTime() {
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();

    // Trigger at exactly 11:11 (24h format)
    const isMagical = (hours === 11 && minutes === 11);

    if (isMagical && !isMagicalActive) {
      isMagicalActive = true;
      document.body.classList.add('magical-time');
      magicalBanner.style.display = '';
      magicalBanner.style.opacity = '0';
      magicalBanner.style.transform = 'translateY(-100%)';
      // Animate in
      requestAnimationFrame(() => {
        magicalBanner.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
        magicalBanner.style.opacity = '1';
        magicalBanner.style.transform = 'translateY(0)';
      });
    } else if (!isMagical && isMagicalActive) {
      isMagicalActive = false;
      magicalBanner.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
      magicalBanner.style.opacity = '0';
      magicalBanner.style.transform = 'translateY(-100%)';
      setTimeout(() => {
        magicalBanner.style.display = 'none';
        document.body.classList.remove('magical-time');
      }, 800);
    }
  }

  // Check immediately and then every 15 seconds
  checkMagicalTime();
  setInterval(checkMagicalTime, 15000);

  /* ─── Lenis Smooth Scroll ─────────────────────────────── */
  const lenis = new Lenis({
    duration: 1.4,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    touchMultiplier: isMobile ? 1.5 : 2,
  });

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  // Sync Lenis with GSAP ScrollTrigger
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  /* ─── Preloader ───────────────────────────────────────── */
  const preloader = document.getElementById('preloader');

  window.addEventListener('load', () => {
    setTimeout(() => {
      preloader.classList.add('is-hidden');
      initHeroAnimations();
    }, 3200);
  });

  /* ─── Custom Cursor (Desktop Only) ────────────────────── */
  const cursorDot = document.getElementById('cursor');
  const cursorRing = document.getElementById('cursor-ring');

  if (!isMobile) {
    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    function animateCursor() {
      gsap.set(cursorDot, { x: mouseX - 4, y: mouseY - 4 });
      ringX += (mouseX - 20 - ringX) * 0.15;
      ringY += (mouseY - 20 - ringY) * 0.15;
      gsap.set(cursorRing, { x: ringX, y: ringY });
      requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Cursor hover states
    const interactiveEls = document.querySelectorAll('a, button, [role="button"], .bento__card');
    interactiveEls.forEach((el) => {
      el.addEventListener('mouseenter', () => cursorRing.classList.add('is-hovering'));
      el.addEventListener('mouseleave', () => cursorRing.classList.remove('is-hovering'));
    });

    // Cat paw cursor on "Jana" name hover
    const janaNames = document.querySelectorAll('.jana-name');
    janaNames.forEach((el) => {
      el.addEventListener('mouseenter', () => {
        cursorRing.classList.add('is-paw');
        cursorRing.classList.remove('is-hovering');
      });
      el.addEventListener('mouseleave', () => {
        cursorRing.classList.remove('is-paw');
      });
    });
  }

  /* ─── Gyroscope Parallax (Mobile) ─────────────────────── */
  if (isMobile && window.DeviceOrientationEvent) {
    // Create the parallax layer behind the body::before gradient
    const parallaxLayer = document.createElement('div');
    parallaxLayer.classList.add('gyro-parallax-layer');
    // Copy body::before visual into this layer
    parallaxLayer.style.background = 'radial-gradient(ellipse at 50% 50%, rgba(62, 31, 26, 0.35) 0%, transparent 65%)';
    document.body.prepend(parallaxLayer);

    let gyroReady = false;

    function handleOrientation(e) {
      if (!gyroReady) gyroReady = true;

      // Beta: front-to-back tilt (-180 to 180), Gamma: left-to-right tilt (-90 to 90)
      const beta = e.beta || 0;
      const gamma = e.gamma || 0;

      // Map to subtle offset (max ~20px movement)
      const moveX = -(gamma / 90) * 20;
      const moveY = -(beta / 180) * 20;

      parallaxLayer.style.transform = `translate3d(${moveX}px, ${moveY}px, 0)`;
    }

    // iOS 13+ requires permission
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      // We'll request on first user tap
      document.addEventListener('touchstart', function requestGyro() {
        DeviceOrientationEvent.requestPermission()
          .then((state) => {
            if (state === 'granted') {
              window.addEventListener('deviceorientation', handleOrientation);
            }
          })
          .catch(() => {});
        document.removeEventListener('touchstart', requestGyro);
      }, { once: true });
    } else {
      window.addEventListener('deviceorientation', handleOrientation);
    }
  }

  /* ─── Mobile Touch Interactions ───────────────────────── */
  if (isMobile) {
    // Cat card tap animation
    const catCard = document.getElementById('card-cat');
    if (catCard) {
      catCard.addEventListener('touchstart', (e) => {
        catCard.classList.add('is-touched');
        haptic(10);
      }, { passive: true });

      catCard.addEventListener('touchend', () => {
        setTimeout(() => catCard.classList.remove('is-touched'), 600);
      }, { passive: true });
    }

    // Replace hover-based tilt with tap-based subtle pulse on glass cards
    const tiltCards = document.querySelectorAll('.glass-card');
    tiltCards.forEach((card) => {
      card.addEventListener('touchstart', () => {
        card.style.transform = 'scale(0.98)';
        card.style.transition = 'transform 0.15s ease';
        haptic(8);
      }, { passive: true });

      card.addEventListener('touchend', () => {
        card.style.transform = 'scale(1)';
        card.style.transition = 'transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)';
      }, { passive: true });
    });
  }

  /* ─── Hero Animations (GSAP) ──────────────────────────── */
  function initHeroAnimations() {
    const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    heroTl
      .to('#hero-title', {
        opacity: 1,
        y: 0,
        duration: 1.2,
      })
      .from('#hero-title', {
        y: 60,
        duration: 1.2,
      }, '<')
      .to('#hero-subtitle', {
        opacity: 1,
        y: 0,
        duration: 1,
      }, '-=0.6')
      .from('#hero-subtitle', {
        y: 40,
        duration: 1,
      }, '<')
      .to('#hero-author', {
        opacity: 1,
        y: 0,
        duration: 0.8,
      }, '-=0.4')
      .from('#hero-author', {
        y: 30,
        duration: 0.8,
      }, '<')
      .to('#scroll-indicator', {
        opacity: 1,
        duration: 0.8,
      }, '-=0.3');
  }

  /* ─── Bento Cards — ScrollTrigger Reveal ──────────────── */
  gsap.registerPlugin(ScrollTrigger);

  // Cat card
  ScrollTrigger.create({
    trigger: '#card-cat',
    start: 'top 80%',
    onEnter: () => {
      document.getElementById('card-cat').classList.add('is-visible');
      gsap.from('#card-cat', {
        x: -80,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
      });
    },
    once: true,
  });

  // Chocolate card
  ScrollTrigger.create({
    trigger: '#card-chocolate',
    start: 'top 80%',
    onEnter: () => {
      gsap.from('#card-chocolate', {
        x: 80,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
      });
    },
    once: true,
  });

  // Core card
  ScrollTrigger.create({
    trigger: '#card-core',
    start: 'top 80%',
    onEnter: () => {
      gsap.from('#card-core', {
        y: 60,
        opacity: 0,
        duration: 1.2,
        ease: 'power3.out',
      });
    },
    once: true,
  });

  /* ─── Chocolate Card Flip (Touch + Click) ─────────────── */
  const chocolateCard = document.getElementById('card-chocolate');
  const flipInner = document.getElementById('flip-inner');

  chocolateCard.addEventListener('click', () => {
    flipInner.classList.toggle('is-flipped');
    haptic(25);
  });

  chocolateCard.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      flipInner.classList.toggle('is-flipped');
      haptic(25);
    }
  });

  /* ─── 3D Tilt Effect on Cards (Desktop Only) ──────────── */
  if (!isMobile) {
    const tiltCards = document.querySelectorAll('.glass-card');

    tiltCards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -6;
        const rotateY = ((x - centerX) / centerX) * 6;

        card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(800px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
        card.style.transition = 'transform 0.5s ease';
      });

      card.addEventListener('mouseenter', () => {
        card.style.transition = 'none';
      });
    });
  }

  /* ─── Timeline Cards — ScrollTrigger ──────────────────── */
  const timelineCards = document.querySelectorAll('.timeline__card');

  timelineCards.forEach((card, i) => {
    const isLeft = card.classList.contains('timeline__card--left');

    gsap.from(card, {
      scrollTrigger: {
        trigger: card,
        start: 'top 85%',
        toggleActions: 'play none none none',
      },
      x: isLeft ? -100 : 100,
      opacity: 0,
      duration: 1,
      delay: i * 0.1,
      ease: 'power3.out',
      onComplete: () => {
        card.style.opacity = '1';
      },
    });
  });

  /* ─── Closing Section Animations ──────────────────────── */
  const closingTl = gsap.timeline({
    scrollTrigger: {
      trigger: '#closing',
      start: 'top 60%',
      toggleActions: 'play none none none',
    },
    defaults: { ease: 'power3.out' },
  });

  closingTl
    .to('.closing__pretext', { opacity: 1, y: 0, duration: 0.8 })
    .from('.closing__pretext', { y: 30, duration: 0.8 }, '<')
    .to('.closing__title', { opacity: 1, y: 0, duration: 1 }, '-=0.3')
    .from('.closing__title', { y: 50, duration: 1 }, '<')
    .to('.closing__subtitle', { opacity: 1, y: 0, duration: 0.8 }, '-=0.4')
    .from('.closing__subtitle', { y: 30, duration: 0.8 }, '<')
    .to('.closing__heart', { opacity: 1, duration: 0.6 }, '-=0.2')
    .add(() => {
      document.querySelector('.closing__heart').classList.add('is-visible');
    })
    .to('.closing__signature', { opacity: 1, y: 0, duration: 0.8 }, '-=0.2')
    .from('.closing__signature', { y: 20, duration: 0.8 }, '<');

  /* ─── Konami Code of Love: "chouaib" ──────────────────── */
  const secretCode = ['c', 'h', 'o', 'u', 'a', 'i', 'b'];
  let codeIndex = 0;
  const loveModal = document.getElementById('love-modal');
  const modalClose = document.getElementById('modal-close');

  document.addEventListener('keydown', (e) => {
    // Skip if modal is open or user is typing in an input
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    if (e.key.toLowerCase() === secretCode[codeIndex]) {
      codeIndex++;
      if (codeIndex === secretCode.length) {
        openLoveModal();
        codeIndex = 0;
      }
    } else {
      codeIndex = 0;
      // Check if the pressed key matches the start of the sequence
      if (e.key.toLowerCase() === secretCode[0]) {
        codeIndex = 1;
      }
    }
  });

  function openLoveModal() {
    loveModal.classList.add('is-active');
    lenis.stop();
    document.body.style.overflow = 'hidden';
  }

  function closeLoveModal() {
    loveModal.classList.remove('is-active');
    lenis.start();
    document.body.style.overflow = '';
  }

  modalClose.addEventListener('click', closeLoveModal);

  loveModal.querySelector('.love-modal__overlay').addEventListener('click', closeLoveModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && loveModal.classList.contains('is-active')) {
      closeLoveModal();
    }
  });

  /* ─── Section Header Animations ───────────────────────── */
  document.querySelectorAll('.section-header').forEach((header) => {
    gsap.from(header.querySelector('.section-header__tag'), {
      scrollTrigger: {
        trigger: header,
        start: 'top 80%',
      },
      opacity: 0,
      y: 20,
      duration: 0.8,
      ease: 'power3.out',
    });

    gsap.from(header.querySelector('.section-header__title'), {
      scrollTrigger: {
        trigger: header,
        start: 'top 80%',
      },
      opacity: 0,
      y: 40,
      duration: 1,
      delay: 0.15,
      ease: 'power3.out',
    });
  });

  /* ═══════════════════════════════════════════════════════════
     THE "DO YOU LOVE ME?" GAME — V2.0
     ═══════════════════════════════════════════════════════════ */

  const btnYes = document.getElementById('btn-yes');
  const btnNo = document.getElementById('btn-no');
  const btnNoText = document.getElementById('btn-no-text');
  const gameButtons = document.getElementById('love-game-buttons');
  const gameVictory = document.getElementById('love-game-victory');
  const confettiCanvas = document.getElementById('confetti-canvas');

  // Dynamic "No" button responses
  const noResponses = [
    'Are you sure?',
    'Think again!',
    'What about the cats?!',
    "You're breaking my heart!",
    'Okay this is illegal',
    'Please Jana!',
    'I will cry...',
    'Last chance!',
  ];
  let noClickCount = 0;
  let yesScale = 1;

  // Game section reveal animation
  ScrollTrigger.create({
    trigger: '#love-game',
    start: 'top 70%',
    onEnter: () => {
      gsap.to('.love-game__tag', { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' });
      gsap.from('.love-game__tag', { y: 20, duration: 0.8, ease: 'power3.out' });
      gsap.to('.love-game__title', { opacity: 1, y: 0, duration: 1, delay: 0.2, ease: 'power3.out' });
      gsap.from('.love-game__title', { y: 40, duration: 1, delay: 0.2, ease: 'power3.out' });
      gsap.to('.love-game__question', { opacity: 1, y: 0, duration: 0.8, delay: 0.5, ease: 'power3.out' });
      gsap.from('.love-game__question', { y: 30, duration: 0.8, delay: 0.5, ease: 'power3.out' });
    },
    once: true,
  });

  /* ─── "No" Button Logic ───────────────────────────────── */
  btnNo.addEventListener('click', (e) => {
    e.preventDefault();
    haptic(30);

    noClickCount++;

    // Change the "No" button text
    if (noClickCount <= noResponses.length) {
      btnNoText.textContent = noResponses[noClickCount - 1];
    } else {
      btnNoText.textContent = '...';
    }

    // Make "Yes" button grow bigger
    yesScale += 0.35;
    const newFontSize = 1.1 + (noClickCount * 0.3);
    const newPadding = 1 + (noClickCount * 0.4);

    btnYes.style.transform = `scale(${yesScale})`;
    btnYes.style.fontSize = `${Math.min(newFontSize, 4)}rem`;
    btnYes.style.padding = `${Math.min(newPadding, 4)}rem ${Math.min(newPadding * 2, 6)}rem`;

    // Make the glow visible as it grows
    const glow = btnYes.querySelector('.love-game__btn-glow');
    if (glow) {
      glow.style.opacity = Math.min(0.3 + (noClickCount * 0.1), 0.8);
    }

    // Move the "No" button to a random position within the container
    const containerRect = gameButtons.getBoundingClientRect();
    const btnRect = btnNo.getBoundingClientRect();

    const maxX = (containerRect.width / 2) - (btnRect.width / 2);
    const maxY = 60;

    const randomX = (Math.random() - 0.5) * maxX * 1.5;
    const randomY = (Math.random() - 0.5) * maxY;

    btnNo.style.transform = `translate(${randomX}px, ${randomY}px)`;

    // Shrink "No" button slightly
    const noScale = Math.max(1 - (noClickCount * 0.08), 0.5);
    btnNo.style.transform = `translate(${randomX}px, ${randomY}px) scale(${noScale})`;
    btnNo.style.opacity = Math.max(1 - (noClickCount * 0.1), 0.3);

    // If clicked too many times, make "No" nearly invisible
    if (noClickCount >= noResponses.length) {
      btnNo.style.opacity = '0.15';
      btnNo.style.pointerEvents = 'none';
      btnNo.style.transform = `translate(${randomX}px, ${randomY}px) scale(0.3)`;
    }
  });

  /* ─── "Yes" Button Logic ──────────────────────────────── */
  btnYes.addEventListener('click', (e) => {
    e.preventDefault();
    triggerVictory();
  });

  function triggerVictory() {
    // Haptic celebration pattern
    haptic([100, 50, 100, 50, 300]);

    // Hide buttons, show victory text
    gameButtons.style.display = 'none';
    document.getElementById('love-game-question').style.display = 'none';

    // Transform the title
    const title = document.getElementById('love-game-title');
    title.innerHTML = '<span style="color: var(--color-gold-light);">💛</span>';

    gameVictory.classList.add('is-active');

    // Launch confetti & hearts
    launchCelebration();

    // Repeat haptics a few times
    setTimeout(() => haptic([100, 50, 100, 50, 300]), 1500);
    setTimeout(() => haptic([100, 50, 100, 50, 300]), 3000);
  }

  /* ═══════════════════════════════════════════════════════════
     CONFETTI & HEARTS CELEBRATION ENGINE
     ═══════════════════════════════════════════════════════════ */

  function launchCelebration() {
    const canvas = confettiCanvas;
    canvas.classList.add('is-active');
    const ctx = canvas.getContext('2d');

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    const heartEmoji = ['❤️', '💖', '💕', '💗', '💛', '🧡', '✨'];
    const colors = ['#D4A574', '#E8C9A0', '#C97B7B', '#F5F0EB', '#FF6B8A', '#FFB347', '#FF69B4'];

    // Create confetti pieces
    for (let i = 0; i < 120; i++) {
      particles.push({
        type: 'confetti',
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * canvas.height * 0.5,
        w: Math.random() * 10 + 5,
        h: Math.random() * 6 + 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        vx: (Math.random() - 0.5) * 4,
        vy: Math.random() * 3 + 2,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 10,
        opacity: 1,
        gravity: 0.04 + Math.random() * 0.03,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.03 + Math.random() * 0.05,
      });
    }

    // Create falling heart emojis
    for (let i = 0; i < 30; i++) {
      particles.push({
        type: 'heart',
        emoji: heartEmoji[Math.floor(Math.random() * heartEmoji.length)],
        x: Math.random() * canvas.width,
        y: -40 - Math.random() * canvas.height,
        size: 18 + Math.random() * 24,
        vx: (Math.random() - 0.5) * 2,
        vy: Math.random() * 2.5 + 1.5,
        rotation: (Math.random() - 0.5) * 30,
        rotationSpeed: (Math.random() - 0.5) * 2,
        opacity: 0.8 + Math.random() * 0.2,
        gravity: 0.02 + Math.random() * 0.02,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.02 + Math.random() * 0.03,
      });
    }

    let frameCount = 0;
    const maxFrames = 400; // ~6.5 seconds at 60fps

    function animateCelebration() {
      frameCount++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      let activeParticles = 0;

      particles.forEach((p) => {
        if (p.opacity <= 0) return;
        activeParticles++;

        // Physics
        p.vy += p.gravity;
        p.x += p.vx + Math.sin(p.wobble) * 0.8;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;
        p.wobble += p.wobbleSpeed;

        // Fade out as it falls past screen
        if (p.y > canvas.height * 0.85) {
          p.opacity -= 0.015;
        }

        // Wind resistance
        p.vx *= 0.999;

        ctx.save();
        ctx.globalAlpha = Math.max(p.opacity, 0);
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);

        if (p.type === 'confetti') {
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        } else if (p.type === 'heart') {
          ctx.font = `${p.size}px serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(p.emoji, 0, 0);
        }

        ctx.restore();
      });

      // Continue or stop
      if (frameCount < maxFrames && activeParticles > 0) {
        requestAnimationFrame(animateCelebration);
      } else {
        // Fade out canvas
        canvas.style.transition = 'opacity 1s ease';
        canvas.style.opacity = '0';
        setTimeout(() => {
          canvas.classList.remove('is-active');
          canvas.style.opacity = '';
          canvas.style.transition = '';
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }, 1000);
      }
    }

    // Also add a burst of particles from center
    setTimeout(() => {
      for (let i = 0; i < 40; i++) {
        const angle = (Math.PI * 2 * i) / 40;
        const speed = 3 + Math.random() * 5;
        particles.push({
          type: 'confetti',
          x: canvas.width / 2,
          y: canvas.height / 2,
          w: Math.random() * 8 + 4,
          h: Math.random() * 5 + 2,
          color: colors[Math.floor(Math.random() * colors.length)],
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 3,
          rotation: Math.random() * 360,
          rotationSpeed: (Math.random() - 0.5) * 15,
          opacity: 1,
          gravity: 0.06,
          wobble: Math.random() * Math.PI * 2,
          wobbleSpeed: 0.04,
        });
      }
    }, 300);

    animateCelebration();
  }

  /* ─── Handle Window Resize for Canvas ─────────────────── */
  window.addEventListener('resize', () => {
    if (confettiCanvas.classList.contains('is-active')) {
      confettiCanvas.width = window.innerWidth;
      confettiCanvas.height = window.innerHeight;
    }
  });

})();
