(() => {
  'use strict';

  const menu = document.querySelector('.mobile-menu');
  const menuToggle = menu.querySelector('summary');
  const listeners = new AbortController();
  const { signal } = listeners;

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menuToggle.focus();
    }
  }, { signal });

  document.addEventListener('click', event => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  }, { signal });

  const narrow = window.matchMedia('(max-width: 700px)');
  narrow.addEventListener('change', () => { menu.open = false; }, { signal });

  const inquiry = document.querySelector('[data-inquiry-intro]');
  const inquiryText = {
    planning: 'For event planning, share your occasion, preferred date, location and approximate guest count.',
    decor: 'For pandal and décor, tell us about the venue, the occasion and the setting you have in mind.',
    catering: 'For catering, share your date, location, guest count and any dietary requirements.'
  };
  const requestedService = new URLSearchParams(window.location.search).get('service');
  if (inquiry && Object.hasOwn(inquiryText, requestedService)) {
    inquiry.textContent = inquiryText[requestedService];
  }

  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);
  gsap.ticker.lagSmoothing(0);
  const media = gsap.matchMedia();
  const root = document.documentElement;
  const systemReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const motionControl = document.querySelector('.motion-control');
  const navigation = performance.getEntriesByType('navigation')[0]?.type;
  const savedScroll = history.state?.pariatScrollY;
  const restoreScroll = (navigation === 'reload' || navigation === 'back_forward') && Number.isFinite(savedScroll);
  if (restoreScroll) history.scrollRestoration = 'manual';
  let heroEntered = false;

  function updateMotionControl() {
    if (!motionControl) return;
    motionControl.hidden = false;
    motionControl.setAttribute('aria-pressed', String(root.dataset.motion === 'on'));
    motionControl.querySelector('strong').textContent = root.dataset.motion;
  }

  function setMotion(enabled) {
    const state = enabled ? 'on' : 'off';
    if (root.dataset.motion === state) return;
    root.dataset.motion = state;
    if (!enabled) delete root.dataset.opening;
    updateMotionControl();
    gsap.matchMediaRefresh();
  }

  updateMotionControl();
  motionControl?.addEventListener('click', () => {
    const enabled = root.dataset.motion !== 'on';
    const preference = enabled ? 'on' : 'off';
    root.dataset.motionPreference = preference;
    try { localStorage.setItem('pariat.motion', preference); } catch {}
    const url = new URL(location.href);
    if (url.searchParams.has('motion')) {
      url.searchParams.delete('motion');
      history.replaceState(history.state, '', url);
    }
    setMotion(enabled);
  }, { signal });

  systemReducedMotion.addEventListener('change', event => {
    if (!root.dataset.motionPreference) setMotion(!event.matches);
  }, { signal });

  function animateHeroScroll(hero, conditions) {
    const scene = hero.querySelector('.hero-scene');
    const figure = scene.querySelector('.hero-figure');
    const inset = conditions.phone ? 0 : conditions.desktop ? 29 : 12;

    // The window widens while the photograph pulls back inside it.
    // Only the painted crop changes, so the document and pin positions stay stable.
    const expansion = gsap.timeline({
      defaults: { duration: 1, ease: 'none' },
      scrollTrigger: {
        id: 'hero-expansion',
        trigger: scene,
        start: 'clamp(top 72%)',
        end: conditions.desktop ? () => '+=' + Math.round(window.innerHeight * 0.96) : 'top 8%',
        scrub: true,
        invalidateOnRefresh: true
      }
    });

    if (inset) {
      expansion.fromTo(figure, { clipPath: `inset(0% ${inset}% 0% ${inset}%)` },
        { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power1.out' }, 0);
    }

    expansion
      .fromTo(figure.querySelector('img'), { scale: conditions.phone ? 1.11 : 1.23, yPercent: 1.5 },
        { scale: 1.015, yPercent: 0 }, 0)
      .fromTo('.hero-scene-copy', { x: () => scene.clientWidth * inset / 100, y: conditions.phone ? 24 : 65, opacity: 0.6 },
        { x: 0, y: 0, opacity: 1 }, 0);

    if (!conditions.phone) {
      expansion.to('.hero-scene-detail', { y: -82, x: 18, autoAlpha: 0, duration: 0.78 }, 0.05);
    }

    gsap.timeline({
      defaults: { ease: 'power1.out' },
      scrollTrigger: { trigger: hero.querySelector('.hero-layout'), start: 'clamp(top 94%)', end: 'bottom 24%', scrub: true }
    })
      .to('.hero-vignette-left', { x: conditions.phone ? -34 : -150, y: conditions.phone ? -22 : -108, opacity: 0.45 }, 0)
      .to('.hero-vignette-right', { x: conditions.phone ? 30 : 155, y: conditions.phone ? 36 : 72, opacity: 0.45 }, 0);

    if (conditions.desktop) {
      gsap.to(figure, {
        yPercent: -5,
        ease: 'none',
        scrollTrigger: {
          id: 'hero-hold',
          trigger: scene,
          start: 'top top',
          end: () => '+=' + Math.round(window.innerHeight * 0.34),
          pin: true,
          scrub: true,
          invalidateOnRefresh: true
        }
      });
    }
  }

  function animateFeature(feature) {
    const stage = feature.querySelector('.feature-stage');
    const frames = [...feature.querySelectorAll('[data-feature-frame]')];
    const crops = frames.map(frame => frame.querySelector('.crop'));
    const photos = crops.map(crop => crop.querySelector('img'));
    const captions = frames.map(frame => frame.querySelector('figcaption'));
    feature.classList.add('is-pinned');
    gsap.set([...crops.slice(1), ...captions.slice(1)], { autoAlpha: 0 });

    const timeline = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        id: 'featured-project',
        trigger: stage,
        start: 'top top',
        end: () => '+=' + window.innerHeight,
        pin: true,
        scrub: true,
        invalidateOnRefresh: true
      }
    });

    // Crossfade the pictures and change the caption as the incoming image takes over.
    // Swapping the caption on the same timeline keeps two lines from printing over each other.
    timeline
      .addLabel('room', 0)
      .addLabel('detail', 0.5)
      .addLabel('celebration', 1)
      .fromTo(photos[0], { scale: 1.045, yPercent: 1 }, { scale: 1.095, yPercent: -1, duration: 0.38 }, 'room')
      .fromTo(photos[1], { scale: 1.09, yPercent: 1.5 }, { scale: 1.04, yPercent: -1.5, duration: 0.44 }, 0.28)
      .fromTo(photos[2], { scale: 1.045, yPercent: 1 }, { scale: 1.10, yPercent: -1, duration: 0.34 }, 0.66)
      .to(crops[0], { autoAlpha: 0, duration: 0.11 }, 0.27)
      .to(crops[1], { autoAlpha: 1, duration: 0.11 }, 0.27)
      .set(captions[0], { autoAlpha: 0 }, 0.325)
      .set(captions[1], { autoAlpha: 1 }, 0.325)
      .to(crops[1], { autoAlpha: 0, duration: 0.11 }, 0.65)
      .to(crops[2], { autoAlpha: 1, duration: 0.11 }, 0.65)
      .set(captions[1], { autoAlpha: 0 }, 0.705)
      .set(captions[2], { autoAlpha: 1 }, 0.705);

    return () => feature.classList.remove('is-pinned');
  }

  media.add({
    all: 'all',
    desktop: '(min-width: 1024px) and (min-height: 620px) and (hover: hover) and (pointer: fine)',
    touch: '(pointer: coarse)',
    phone: '(max-width: 700px)'
  }, ({ conditions }) => {
    if (root.dataset.motion !== 'on') return;
    const compact = conditions.phone || conditions.touch;
    document.documentElement.classList.add('has-motion');
    document.documentElement.classList.toggle('is-compact', compact);
    const lenis = conditions.desktop && window.Lenis
      ? new window.Lenis({ autoRaf: false, smoothWheel: true, lerp: 0.135, stopInertiaOnNavigate: true, respectReducedMotion: false })
      : null;
    const scrollTick = time => lenis.raf(time * 1000);
    if (lenis) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(scrollTick);
    }

    const hero = document.querySelector('.hero');
    const feature = document.querySelector('.feature');

    if (hero) {
      if (!heroEntered && (!restoreScroll || savedScroll < 12) && window.scrollY < hero.offsetHeight * 0.4 && location.hash === '') {
        const entrance = gsap.timeline({ defaults: { ease: 'power3.out' } });
        const revealAt = root.dataset.opening
          ? Math.max(0, 0.95 - (performance.now() - Number(root.dataset.opening)) / 1000)
          : 0;

        entrance
          .from('.hero-title .line-mask > span', { y: 30, opacity: 0.35, duration: 0.7, stagger: 0.08 }, revealAt)
          .from('.hero-description', { y: 14, opacity: 0.6, duration: 0.45 }, revealAt + 0.28)
          .from('.hero-actions', { y: 9, opacity: 0.45, duration: 0.4 }, revealAt + 0.48)
          .fromTo('.hero-vignette .crop', { clipPath: 'inset(8% 7% 8% 7%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.75, stagger: 0.13, clearProps: 'clipPath' }, revealAt);
      }
      heroEntered = true;
      animateHeroScroll(hero, conditions);
    }

    const unpin = feature && conditions.desktop ? animateFeature(feature) : null;
    if (feature && conditions.desktop) {
      gsap.timeline({
        defaults: { duration: 1, ease: 'none' },
        scrollTrigger: {
          trigger: feature,
          start: 'top 83%',
          end: 'top 12%',
          scrub: true,
          invalidateOnRefresh: true
        }
      })
        .fromTo('.feature-frames', { y: -68, clipPath: 'inset(7% 14% 6% 14%)' },
          { y: 0, clipPath: 'inset(0% 0% 0% 0%)' }, 0)
        .from('.feature-copy .line-mask > span', { y: 32, opacity: 0.45, stagger: 0.1, duration: 0.75 }, 0.09);
    }

    const travel = compact ? 17 : 34;
    gsap.utils.toArray('.scroll-crop').forEach(crop => {
      gsap.fromTo(crop.querySelector('img'), { y: -travel }, {
        y: travel,
        ease: 'none',
        scrollTrigger: { trigger: crop, start: 'top bottom', end: 'bottom top', scrub: true }
      });

      gsap.fromTo(crop, { clipPath: compact ? 'inset(2% 3% 8% 3%)' : 'inset(5% 9% 13% 9%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)',
        ease: 'none',
        scrollTrigger: { trigger: crop, start: 'clamp(top 96%)', end: 'clamp(top 54%)', scrub: true }
      });
    });

    const rows = gsap.utils.toArray('.service-row');
    rows.forEach((row, index) => {
      gsap.from(row.querySelectorAll('[data-service-enter]'), {
        y: 18,
        opacity: 0.25,
        duration: 0.52,
        stagger: 0.085,
        ease: 'power2.out',
        scrollTrigger: { trigger: row.querySelector('.service-copy'), start: 'top 88%', once: true }
      });

      const inset = row.querySelector('.service-inset');
      if (inset) {
        gsap.fromTo(inset, { y: compact ? 21 : 65 }, {
          y: compact ? -12 : -36,
          ease: 'none',
          scrollTrigger: { trigger: row, start: 'top bottom', end: 'bottom 16%', scrub: true }
        });
      }

      const nextRow = rows[index + 1];
      if (nextRow) {
        gsap.timeline({
          defaults: { ease: 'none', duration: 1 },
          scrollTrigger: { trigger: nextRow, start: 'top bottom', end: 'top 55%', scrub: true }
        })
          .to(row.querySelector('.service-media'), {
            y: compact ? -12 : -32, scale: compact ? 0.97 : 0.94, '--outgoing-shade': 0.36
          }, 0)
          .fromTo(nextRow, { '--chapter-reveal': '8%' }, { '--chapter-reveal': '0%' }, 0);
      }
    });

    const bridge = document.querySelector('[data-bridge-copy]');
    if (bridge) {
      gsap.from(bridge, {
        y: compact ? 24 : 54,
        opacity: 0.42,
        ease: 'none',
        scrollTrigger: { trigger: bridge, start: 'top 93%', end: 'top 51%', scrub: true }
      });
    }

    gsap.utils.toArray('[data-chapter-heading]').forEach(heading => {
      gsap.from(heading.querySelectorAll('.line-mask > span'), {
        y: compact ? 22 : 43,
        opacity: 0.45,
        stagger: 0.09,
        ease: 'none',
        scrollTrigger: { trigger: heading, start: 'top 96%', end: 'top 60%', scrub: true }
      });
    });

    const aboutChapter = document.querySelector('.about-chapter');
    if (aboutChapter) {
      gsap.fromTo(aboutChapter, { clipPath: 'inset(11% 0% 0% 0%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)',
        ease: 'none',
        scrollTrigger: { trigger: aboutChapter, start: 'top 90%', end: 'top 45%', scrub: true }
      });
    }

    return () => {
      if (lenis) {
        gsap.ticker.remove(scrollTick);
        lenis.destroy();
      }
      unpin?.();
      document.documentElement.classList.remove('has-motion', 'is-compact');
    };
  });

  // Restore after the pins have reserved their space, before the next paint.
  if (restoreScroll) {
    ScrollTrigger.refresh();
    window.scrollTo(0, savedScroll);
    ScrollTrigger.update();
  }

  const criticalPhotos = [...document.querySelectorAll('.hero-figure img, .feature img')];
  Promise.allSettled([document.fonts.ready, ...criticalPhotos.map(photo => photo.decode())])
    .then(() => {
      if (!signal.aborted) ScrollTrigger.refresh();
    });

  window.addEventListener('pageshow', event => {
    if (event.persisted) ScrollTrigger.refresh();
  }, { signal });

  window.addEventListener('pagehide', event => {
    if (!event.persisted) {
      history.replaceState({ ...history.state, pariatScrollY: window.scrollY }, '');
      media.revert();
      listeners.abort();
    }
  }, { signal });
})();
