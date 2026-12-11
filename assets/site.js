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


  const motionOn = () => document.documentElement.dataset.motion === 'on';
  const strip = document.querySelector('.feature-strip');
  if (strip) {
    strip.hidden = false;
    const frames = [...document.querySelectorAll('.feature-frame')];
    [...strip.children].forEach((button, index) => button.addEventListener('click', () => {
      const trigger = window.ScrollTrigger?.getById('featured-project');
      if (trigger) {
        window.scrollTo({top: trigger.start + 1 + (trigger.end - trigger.start - 2) * index / (frames.length - 1), behavior: 'instant'});
      } else frames[index].scrollIntoView({block: 'center', behavior: motionOn() ? 'smooth' : 'instant'});
    }));
  }
  const edit = document.querySelector('.decor-edit');
  if (edit) {
    const plates = [...edit.querySelectorAll('.edit-plate')];
    const controls = edit.querySelector('.edit-controls');
    const picks = [...controls.querySelectorAll('button')];
    const deck = edit.querySelector('.edit-deck');
    let current = 0;
    let touchStart;
    function selectPlate(index) {
      current = index;
      plates.forEach((plate, i) => {
        plate.dataset.depth = (i - index + plates.length) % plates.length;
        plate.inert = i !== index;
        picks[i].setAttribute('aria-pressed', String(i === index));
      });
    }
    picks.forEach((button, i) => button.addEventListener('click', () => selectPlate(i)));
    function turn(direction) {
      selectPlate((current + direction + plates.length) % plates.length);
    }
    controls.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      turn(event.key === 'ArrowRight' ? 1 : -1);
      picks[current].focus();
    });
    deck.addEventListener('pointerdown', event => {
      if (event.pointerType !== 'mouse' && !event.target.closest('a')) {
        touchStart = {x: event.clientX, y: event.clientY};
      }
    });
    deck.addEventListener('pointerup', event => {
      if (!touchStart) return;
      const dx = event.clientX - touchStart.x;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(event.clientY - touchStart.y) * 1.3) turn(dx < 0 ? 1 : -1);
      touchStart = null;
    });
    deck.addEventListener('pointercancel', () => { touchStart = null; });
    deck.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || !motionOn()) return;
      const rect = deck.getBoundingClientRect();
      deck.style.setProperty('--look-x', (0.5 - (event.clientX - rect.left) / rect.width) * 6 + '%');
      deck.style.setProperty('--look-y', (0.5 - (event.clientY - rect.top) / rect.height) * 6 + '%');
    });
    deck.addEventListener('pointerleave', () => {
      deck.style.removeProperty('--look-x'); deck.style.removeProperty('--look-y');
    });
    edit.classList.add('edit-ready');
    controls.hidden = false;
    selectPlate(0);
  }

  const views = document.querySelector('.archive-views');
  if (views) {
    views.hidden = false;
    const gallery = views.closest('.gallery');
    const cards = [...gallery.querySelectorAll('.project-card')];
    views.querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      cards.forEach(card => card.getAnimations().forEach(animation => animation.cancel()));
      const before = cards.map(card => card.getBoundingClientRect());
      gallery.classList.toggle('archive-index', button.dataset.view === 'index');
      views.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      if (motionOn()) cards.forEach((card, i) => {
        const after = card.getBoundingClientRect();
        card.animate([
          { transform: `translate(${before[i].left - after.left}px, ${before[i].top - after.top}px)`, opacity: .45 },
          { transform: 'none', opacity: 1 }
        ], { duration: 460, easing: 'cubic-bezier(.2,.8,.25,1)' });
      });
      window.ScrollTrigger?.refresh();
    }));
  }

  const brief = document.querySelector('.brief');
  if (brief) {
    brief.hidden = false;
    const form = brief.querySelector('form');
    const { occasion, service, place, guests, message } = form.elements;
    if (Object.hasOwn(inquiryText, requestedService)) service.value = requestedService;
    function updateBrief() {
      const occasions = {Wedding: 'a wedding', Engagement: 'an engagement', 'Institutional event': 'an institutional event', 'Other celebration': 'a celebration'};
      const parts = ['Hello Pariat Decors, I’m planning ' + (occasions[occasion.value] || 'an event')];
      if (place.value.trim()) parts.push('in ' + place.value.trim());
      if (guests.value && guests.validity.valid) parts.push('for around ' + guests.value + ' guests');
      const day = form.elements.eventDate.value;
      if (day) parts.push('on ' + new Intl.DateTimeFormat('en-IN', {dateStyle: 'long'}).format(new Date(day + 'T12:00:00')));
      const topic = service.value ? service.selectedOptions[0].text.toLowerCase() : 'your services';
      const saved = [...form.querySelectorAll('[name=inspiration]:checked')].map(input => input.dataset.name);
      const details = form.elements.notes.value.trim();
      message.value = [parts.join(' ') + '. Could we discuss ' + topic + '?',
        saved.length ? 'Projects I liked: ' + saved.join(', ') + '.' : '', details].filter(Boolean).join('\n\n');
      form.querySelector('[role="status"]').textContent = '';
    }
    updateBrief();
    form.addEventListener('input', updateBrief);
    form.addEventListener('change', event => {
      if (motionOn() && event.target.matches('select')) message.animate([{ backgroundColor: '#f5d9d9' }, { backgroundColor: '#f7f5f0' }], 480);
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const status = form.querySelector('[role="status"]');
      try {
        await navigator.clipboard.writeText(message.value);
        status.textContent = 'Message copied.';
      } catch {
        message.focus();
        message.select();
        status.textContent = 'Your message is selected. Use Copy to share it.';
      }
    });
  }

  // A native dialog keeps keyboard focus and returns it to the photo on close.
  const photoButtons = [...document.querySelectorAll('[data-photo-open]')];
  if (photoButtons.length && typeof HTMLDialogElement !== 'undefined') {
    const viewer = document.createElement('dialog');
    viewer.className = 'viewer';
    viewer.setAttribute('aria-label', 'Event photographs');
    viewer.setAttribute('data-lenis-prevent', '');
    viewer.innerHTML = '<button type="button" class="viewer-close" aria-label="Close photo">×</button><button type="button" class="viewer-canvas" aria-label="Zoom photo" aria-pressed="false"><img alt=""></button><div class="viewer-footer"><button type="button" data-step="-1" aria-label="Previous photo">←</button><p class="viewer-caption" aria-live="polite"></p><button type="button" data-step="1" aria-label="Next photo">→</button></div>';
    document.body.append(viewer);
    let selected = 0;
    const canvas = viewer.querySelector('.viewer-canvas');
    function aim(event) {
      const rect = canvas.getBoundingClientRect();
      canvas.style.setProperty('--aim', event.detail === 0 && event.type === 'click' ? '50% 50%' :
        `${(event.clientX - rect.left) / rect.width * 100}% ${(event.clientY - rect.top) / rect.height * 100}%`);
    }
    canvas.addEventListener('click', event => {
      aim(event);
      canvas.setAttribute('aria-pressed', String(canvas.getAttribute('aria-pressed') !== 'true'));
    });
    canvas.addEventListener('pointermove', event => {
      if (canvas.getAttribute('aria-pressed') === 'true') aim(event);
    });
    function showPhoto(index) {
      selected = (index + photoButtons.length) % photoButtons.length;
      const source = photoButtons[selected].querySelector('img');
      const full = viewer.querySelector('img');
      canvas.setAttribute('aria-pressed', 'false');
      full.src = source.src;
      full.alt = source.alt;
      const title = photoButtons[selected].closest('figure').querySelector('strong').textContent;
      viewer.querySelector('.viewer-caption').textContent = title + ' · ' + (selected + 1) + ' / ' + photoButtons.length;
      if (motionOn()) {
        canvas.getAnimations().forEach(animation => animation.cancel());
        canvas.animate([{ clipPath: 'inset(40% 14% 40% 14%)' }, { clipPath: 'inset(0%)' }],
          { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' });
      }
    }
    photoButtons.forEach((button, index) => {
      button.disabled = false;
      button.addEventListener('click', () => { showPhoto(index); viewer.showModal(); });
    });
    viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
    viewer.querySelectorAll('[data-step]').forEach(button => button.addEventListener('click', () => showPhoto(selected + Number(button.dataset.step))));
    viewer.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      showPhoto(selected + (event.key === 'ArrowRight' ? 1 : -1));
    });
  }

  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);
  gsap.ticker.lagSmoothing(0);
  const media = gsap.matchMedia();
  const root = document.documentElement;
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
    try {
      if (enabled) localStorage.removeItem('pariat.motion');
      else localStorage.setItem('pariat.motion', 'off');
    } catch {}
    setMotion(enabled);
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
    frames.forEach((frame, i) => { frame.inert = i !== 0; });
    gsap.set([...crops.slice(1), ...captions.slice(1)], { autoAlpha: 0 });

    const timeline = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        id: 'featured-project',
        onUpdate: self => {
          const active = self.progress < 0.325 ? 0 : self.progress < 0.705 ? 1 : 2;
            strip.style.setProperty('--film-progress', self.progress);
          frames.forEach((frame, i) => { frame.inert = i !== active; });
        },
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

    return () => {
      feature.classList.remove('is-pinned');
      strip.style.removeProperty('--film-progress');
      frames.forEach(frame => { frame.inert = false; });
    };
  }


  function animateGallery(section, desktop, lenis) {
    const viewport = section.querySelector('.gallery-window');
    const cards = [...section.querySelectorAll('.project-card')];
    const controls = section.querySelector('.rail-controls');
    const buttons = [...controls.querySelectorAll('button')];
    const events = new AbortController();
    const options = { signal: events.signal };
    let trigger;
    let current = 0;
    section.classList.add('rail-ready');
    controls.hidden = false;
    const distance = () => viewport.scrollWidth - viewport.clientWidth;
    const offset = index => cards[index].offsetLeft - cards[0].offsetLeft;
    function sync() {
      const x = viewport.scrollLeft;
      const closest = cards.reduce((nearest, _, i) => Math.abs(x - offset(i)) < Math.abs(x - offset(nearest)) ? i : nearest, 0);
      cards.forEach((card, i) => {
        const position = Math.max(-1, Math.min(1, (offset(i) - x) / viewport.clientWidth));
        card.style.setProperty('--turn', (position * -14).toFixed(2) + 'deg');
      });
      current = closest;
      controls.querySelector('[data-rail-count]').textContent = (current + 1) + ' / ' + cards.length;
      buttons[0].disabled = current === 0;
      buttons[1].disabled = current === cards.length - 1;
    }
    function go(index, instant) {
      const x = Math.min(distance(), offset(Math.max(0, Math.min(index, cards.length - 1))));
      if (trigger) {
        const y = trigger.start + x / distance() * (trigger.end - trigger.start);
        if (lenis) lenis.scrollTo(y, {immediate: instant, duration: 0.55, force: true});
        else window.scrollTo({top: y, behavior: instant ? 'instant' : 'smooth'});
      } else viewport.scrollTo({left: x, behavior: instant ? 'instant' : 'smooth'});
    }
    if (desktop && section.offsetHeight <= innerHeight) {
      section.classList.add('rail-pinned');
      trigger = ScrollTrigger.create({
        id: 'project-gallery', trigger: section, start: 'center center', end: () => '+=' + distance(),
        pin: true, invalidateOnRefresh: true,
        onUpdate: self => { viewport.scrollLeft = distance() * self.progress; sync(); }
      });
    }
    buttons.forEach(button => button.addEventListener('click', () => go(current + Number(button.dataset.step), false), options));
    cards.forEach((card, i) => card.addEventListener('focusin', event => {
      if (event.target.matches(':focus-visible')) go(i, true);
    }, options));
    viewport.addEventListener('scroll', sync, options);
    sync();
    return () => {
      events.abort();
      section.classList.remove('rail-ready', 'rail-pinned');
      cards.forEach(card => card.style.removeProperty('--turn'));
      controls.hidden = true;
      viewport.scrollLeft = 0;
    };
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
          ? Math.max(0, 1.53 - (performance.now() - Number(root.dataset.opening)) / 1000)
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

    const gallery = document.querySelector('[data-rail]');
    const resetGallery = gallery ? animateGallery(gallery, conditions.desktop, lenis) : null;
    const ribbon = document.querySelector('.photo-ribbon');
    if (ribbon) {
      const track = gsap.timeline({defaults: {ease: 'none', duration: 1},
        scrollTrigger: {id: 'photo-ribbon', trigger: ribbon, start: 'top bottom', end: 'bottom top', scrub: true}});
      track.fromTo(ribbon, {xPercent: compact ? 6 : 11}, {xPercent: compact ? -6 : -11}, 0);
      [...ribbon.children].forEach((link, index) => {
        const direction = index % 2 ? -1 : 1;
        track.fromTo(link, {y: direction * (compact ? 18 : 45), rotation: direction * 6},
          {y: -direction * (compact ? 18 : 45), rotation: -direction * 3}, 0);
      });
    }
    gsap.fromTo('.reading-progress', {scaleX: 0}, {scaleX: 1, ease: 'none',
      scrollTrigger: {id: 'reading-progress', start: 0, end: 'max', scrub: true}});

    if (edit) {
      gsap.fromTo(edit.querySelector('.edit-deck'), {
        rotationX: 27, rotationZ: compact ? -6 : -12, y: compact ? 54 : 112, scale: .86
      }, {rotationX: 0, rotationZ: 0, y: 0, scale: 1, ease: 'none',
        scrollTrigger: {id: 'decor-deck', trigger: edit, start: 'top 95%', end: 'center 56%', scrub: true}});
    }
    const interiorTitle = document.querySelector('.page-intro h1, .work-intro h1, .contact-standalone h1');
    if (interiorTitle) gsap.from(interiorTitle, {clipPath: 'inset(0 0 88% 0)', y: 32, duration: .72, ease: 'power3.out', clearProps: 'clipPath,transform'});
    if (feature && !conditions.desktop) {
      feature.querySelectorAll('.feature-frame').forEach(frame => {
        gsap.fromTo(frame.querySelector('.frame-open'), {y: 44, clipPath: 'inset(9% 4% 0% 4%)'}, {
          y: 0, clipPath: 'inset(0%)', ease: 'none',
          scrollTrigger: {trigger: frame, start: 'top 95%', end: 'top 42%', scrub: true}
        });
      });
    }
    const contact = document.querySelector('.contact:not(.contact-standalone)');
    if (contact) {
      gsap.fromTo(contact, {'--curtain': '0%'}, {'--curtain': '101%', ease: 'power1.inOut',
        scrollTrigger: {id: 'contact-curtain', trigger: contact, start: 'top 97%', end: 'clamp(top 64%)', scrub: true}});
      gsap.from(contact.querySelectorAll('.contact-heading, .contact-option'), {
        y: compact ? 32 : 72, opacity: 0.45, stagger: 0.16, ease: 'none',
        scrollTrigger: {id: 'contact-rise', trigger: contact, start: 'top 94%', end: 'top 35%', scrub: true}
      });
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
      const slide = gsap.timeline({ defaults: {ease: 'none'}, scrollTrigger: {
        id: 'service-unfold-' + row.id, trigger: row, start: 'top 92%', end: 'top 38%', scrub: true
      }});
      slide.fromTo(row, {'--service-rule': 0}, {'--service-rule': 1}, 0)
        .from(row.querySelectorAll('.service-word'), {
          rotationX: -68, x: index % 2 ? 35 : -35, y: 15, stagger: .11, transformOrigin: '50% 100%'
        }, 0);
      gsap.from(row.querySelectorAll('[data-service-enter]'), {
        y: 18,
        opacity: 0.25,
        duration: 0.52,
        stagger: 0.085,
        ease: 'power2.out',
        scrollTrigger: { trigger: row.querySelector('.service-copy'), start: 'top 88%', once: true }
      });

      const inset = row.querySelector('.service-inset');
      const lead = row.querySelector('.service-lead');
      if (lead) gsap.fromTo(lead, {xPercent: index % 2 ? 9 : -9, rotation: index % 2 ? 4 : -4}, {
        xPercent: 0, rotation: 0, ease: 'power1.out',
        scrollTrigger: {trigger: row, start: 'top 94%', end: 'center 52%', scrub: true}
      });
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
      gsap.from(bridge.children, {
        stagger: .2, color: "#999596",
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
      gsap.fromTo(aboutChapter.querySelector('.about img'), {filter: 'grayscale(1)'}, {filter: 'grayscale(0)', ease: 'none',
        scrollTrigger: {id: 'studio-color', trigger: aboutChapter, start: 'top 72%', end: 'center 45%', scrub: true}});
      gsap.fromTo(aboutChapter.querySelector('.about-copy'), { y: compact ? 34 : 80 }, {
        y: compact ? -12 : -32, ease: 'none',
        scrollTrigger: { id: 'studio-rise', trigger: aboutChapter, start: 'top 92%', end: 'bottom 42%', scrub: true }
      });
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
      resetGallery?.();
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
