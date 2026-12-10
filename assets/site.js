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
  const media = gsap.matchMedia();
  let heroEntered = false;

  function animateFeature(feature) {
    const stage = feature.querySelector('.feature-stage');
    const frames = [...feature.querySelectorAll('[data-feature-frame]')];
    const photos = frames.map(frame => frame.querySelector('img'));
    feature.classList.add('is-pinned');
    gsap.set(frames.slice(1), { autoAlpha: 0 });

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

    // Each figure owns its photo and caption, so both share the same visibility.
    // The transition windows sit between the three labeled reading positions.
    timeline
      .addLabel('room', 0)
      .addLabel('detail', 0.5)
      .addLabel('celebration', 1)
      .fromTo(photos[0], { scale: 1.045, yPercent: 1 }, { scale: 1.095, yPercent: -1, duration: 0.38 }, 'room')
      .fromTo(photos[1], { scale: 1.09, yPercent: 1.5 }, { scale: 1.04, yPercent: -1.5, duration: 0.44 }, 0.28)
      .fromTo(photos[2], { scale: 1.045, yPercent: 1 }, { scale: 1.10, yPercent: -1, duration: 0.34 }, 0.66)
      .to(frames[0], { autoAlpha: 0, duration: 0.11 }, 0.27)
      .to(frames[1], { autoAlpha: 1, duration: 0.11 }, 0.27)
      .to(frames[1], { autoAlpha: 0, duration: 0.11 }, 0.65)
      .to(frames[2], { autoAlpha: 1, duration: 0.11 }, 0.65);

    return () => feature.classList.remove('is-pinned');
  }

  media.add({
    motion: '(prefers-reduced-motion: no-preference)',
    desktop: '(min-width: 1024px) and (min-height: 620px) and (hover: hover) and (pointer: fine)',
    touch: '(pointer: coarse)',
    phone: '(max-width: 700px)'
  }, ({ conditions }) => {
    if (!conditions.motion) return;
    const compact = conditions.phone || conditions.touch;
    document.documentElement.classList.add('has-motion');
    document.documentElement.classList.toggle('is-compact', compact);
    const hero = document.querySelector('.hero');
    const feature = document.querySelector('.feature');

    if (hero) {
      if (!heroEntered && window.scrollY < hero.offsetHeight * 0.4 && location.hash === '') {
        const opening = document.querySelector('.opening-mark');
        const logo = opening.querySelector('img');
        const entrance = gsap.timeline({ defaults: { ease: 'power3.out' } });
        const showOpening = window.scrollY < 12 && logo.complete && logo.naturalWidth > 0;
        const revealAt = showOpening ? 0.46 : 0;

        if (showOpening) {
          opening.hidden = false;
          entrance
            .from(logo, { y: 9, autoAlpha: 0, clipPath: 'inset(0% 100% 0% 0%)', duration: 0.36 }, 0)
            .from('.opening-signature > span', { scaleX: 0, transformOrigin: 'left center', duration: 0.36 }, 0.04)
            .to(opening, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.56, ease: 'power3.inOut',
              onComplete: () => { opening.hidden = true; } }, revealAt);
        }

        entrance
          .from('.hero-title .line-mask > span', { y: 30, opacity: 0.35, duration: 0.7, stagger: 0.08 }, revealAt)
          .from('.hero-description', { y: 14, opacity: 0.6, duration: 0.45 }, revealAt + 0.28)
          .from('.hero-actions', { y: 9, opacity: 0.45, duration: 0.4 }, revealAt + 0.48)
          .fromTo('.hero-figure .crop', { clipPath: compact ? 'inset(4% 4% 4% 4%)' : 'inset(6% 11% 6% 11%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.02, clearProps: 'clipPath' }, revealAt);
      }
      heroEntered = true;

      gsap.to('.hero-figure img', {
        scale: compact ? 1.065 : 1.14,
        yPercent: compact ? -1.4 : -3.4,
        ease: 'none',
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom 40%',
          scrub: true,
          invalidateOnRefresh: true
        }
      });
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
        .fromTo('.feature-frames', { clipPath: 'inset(3% 12% 2% 12%)' },
          { clipPath: 'inset(0% 0% 0% 0%)' }, 0)
        .from('.feature-copy .line-mask > span', { y: 32, opacity: 0.45, stagger: 0.1, duration: 0.75 }, 0.09);
    }

    const travel = compact ? 17 : 34;
    gsap.utils.toArray('.scroll-crop').forEach(crop => {
      gsap.fromTo(crop.querySelector('img'), { y: -travel }, {
        y: travel,
        ease: 'none',
        scrollTrigger: { trigger: crop, start: 'top bottom', end: 'bottom top', scrub: true }
      });

      if (!compact) {
        gsap.fromTo(crop, { clipPath: 'inset(0% 0% 16% 0%)' }, {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.78,
          ease: 'power3.out',
          clearProps: 'clipPath',
          scrollTrigger: { trigger: crop, start: 'top 91%', once: true }
        });
      }
    });

    gsap.utils.toArray('.service-row').forEach(row => {
      gsap.from(row.querySelectorAll('[data-service-enter]'), {
        y: 18,
        opacity: 0.25,
        duration: 0.52,
        stagger: 0.085,
        ease: 'power2.out',
        scrollTrigger: { trigger: row.querySelector('.service-copy'), start: 'top 88%', once: true }
      });
    });

    const about = document.querySelector('[data-about-enter]');
    if (about) {
      gsap.from(about.querySelectorAll('.line-mask > span'), {
        y: 26,
        opacity: 0.28,
        duration: 0.58,
        stagger: 0.065,
        ease: 'power2.out',
        scrollTrigger: { trigger: about, start: 'top 86%', once: true }
      });
    }

    return () => {
      unpin?.();
      const opening = document.querySelector('.opening-mark');
      if (opening) opening.hidden = true;
      document.documentElement.classList.remove('has-motion', 'is-compact');
    };
  });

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
      media.revert();
      listeners.abort();
    }
  }, { signal });
})();
