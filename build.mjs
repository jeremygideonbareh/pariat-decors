import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const versionedAssets = await Promise.all(['site.css', 'site.js', 'planning.js'].map(async file => {
  const contents = await readFile(new URL(`./assets/${file}`, import.meta.url));
  const version = createHash('sha256').update(contents).digest('hex').slice(0, 12);
  return `assets/${file}?v=${version}`;
}));
const [stylesheet, siteScript, planningScript] = versionedAssets;
const openingLogo = await readFile(new URL('./assets/media/pariat-decors-logo.svg', import.meta.url), 'utf8');

const phone = { label: '+91 98630 22551', href: 'tel:+919863022551' };
const instagram = 'https://www.instagram.com/pariatdecors/';
const images = {
  hero: { file: 'engagement-setting', width: 1496, height: 992, alt: 'Pratik and Shalini between two towers of white flowers overlooking the hills', credit: 'Pariat Decors · Instagram' },
  rings: { file: 'engagement-rings', width: 940, height: 1590, alt: 'Shalini and Pratik exchanging rings between the flower arrangements', credit: 'Pariat Decors · Instagram' },
  reception: { file: 'engagement-table', width: 1280, height: 918, alt: 'The couple’s lace-covered engagement table surrounded by white flowers', credit: 'Pariat Decors · Instagram' },
  jowai: { file: 'lamsuk-dawanmi-wedding', width: 640, height: 1136, alt: 'Welcome sign for Lamsuk and Dawanmi, framed by drapery and flowers', credit: 'Pariat Decors · Instagram' },
  engagement: { file: 'pratik-shalini-engagement', width: 900, height: 1371, alt: 'Pratik and Shalini celebrating in front of white flowers', credit: 'Pariat Decors · Instagram' },
  floral: { file: 'engagement-floral-detail', width: 900, height: 900, alt: 'Cream draping and cascading flowers framing an engagement table', credit: 'Pariat Decors · Instagram' }
};

const projects = [
  {
    slug: 'nit-meghalaya-convocation', name: 'NIT Meghalaya’s 8th Convocation',
    type: 'Institutional event', place: 'Laitumkhrah, Shillong', date: '1 October 2021',
    scope: 'Auditorium décor, furniture, lighting and sound',
    intro: 'NIT Meghalaya commissioned Pariat Decors to dress its auditorium and provide furniture, lighting and sound for its eighth convocation at the Bijni Complex. The institute held the ceremony online on 1 October 2021.',
    source: 'https://nitm.ac.in/nitmeghalaya/ckfinder/userfiles/files/Purchase%20Record%20FY%202021-22.pdf#page=3',
    sourceLabel: 'Institute purchase record',
    secondSource: 'https://nitm.ac.in/convocation2021/index.html'
  },
  {
    slug: 'lamsuk-and-dawanmi', name: 'Lamsuk & Dawanmi', type: 'Wedding décor', place: 'Jowai, Meghalaya',
    date: '22 March 2025', cover: 'jowai', scope: 'Wedding backdrop and lighting',
    intro: 'Pariat shared the backdrop and lighting for Lamsuk and Dawanmi’s March wedding in Jowai. The studio’s original reel shows the finished setting.',
    source: 'https://www.instagram.com/pariatdecors/reel/DHiTJbSpezS/',
    sourceLabel: 'Watch Pariat’s original reel'
  },
  {
    slug: 'wedding-at-the-oak', name: 'A Wedding at The Oak', type: 'Wedding décor', place: 'Shillong, Meghalaya',
    scope: 'Reception décor',
    intro: 'The Oak Banquet Hall credited Pariat Decors for G & P’s wedding décor. See the venue’s reel for footage from the reception in Shillong.',
    source: 'https://www.instagram.com/theoak_shillong_/reel/DgkTugBSHb3/',
    sourceLabel: 'Watch The Oak’s original reel'
  },
  {
    slug: 'pratik-and-shalini', name: 'Pratik & Shalini', type: 'Engagement', place: 'Shillong, Meghalaya',
    cover: 'engagement', scope: 'Engagement décor',
    intro: 'Pariat shared Pratik and Shalini’s engagement from Shillong. In the original post, the couple celebrates in front of a backdrop of white flowers.',
    source: 'https://www.instagram.com/pariatdecors/p/DfTwQQlCYl5/',
    sourceLabel: 'See Pariat’s original post',
    frames: [
      { image: 'hero', title: 'The setting', copy: 'White flowers frame the couple against the hills.' },
      { image: 'rings', title: 'The exchange', copy: 'Pratik and Shalini exchange rings in front of the floral backdrop.' },
      { image: 'reception', title: 'The table', copy: 'White blooms continue around the lace-covered table.' }
    ]
  },
  {
    slug: 'engagement-florals', name: 'An engagement in bloom', type: 'Floral décor', place: 'Engagement ceremony',
    cover: 'floral', scope: 'Floral backdrop and table styling',
    intro: 'Dusty pink roses and white blooms curve across an ivory backdrop. A second arrangement sits beside the lace-covered table.',
    source: 'https://www.instagram.com/pariatdecors/p/De42g2lS3IH/', sourceLabel: 'See Pariat’s original post'
  }
];

const services = [
  { id: 'planning', name: 'Event Planning', image: 'jowai',
    copy: 'Bring the venue, guest count and order of the day into one plan. Start with your date, location and what you’re celebrating.' },
  { id: 'decor', name: 'Pandal & Décor', image: 'floral', companion: 'reception',
    copy: 'Set the scene with a pandal and décor suited to the venue and the occasion. Share the setting and the atmosphere you want to create.' },
  { id: 'catering', name: 'Catering',
    copy: 'Plan food for your gathering. Tell us how many guests you expect, the service you have in mind and any dietary needs.' }
];

const featured = projects.find(project => project.slug === 'pratik-and-shalini');
const paths = { home: '', work: 'work/', services: 'services/', about: 'about/', inquiry: 'inquiry/' };
const escape = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);
const route = (root, name) => `${root}${paths[name]}index.html`;
const story = (root, project) => `${root}work/${project.slug}/index.html`;
const arrow = '<span class="arrow" aria-hidden="true">↗</span>';
const label = value => `<p class="eyebrow"><span aria-hidden="true"></span>${escape(value)}</p>`;
const inlineLink = (href, title) => `<a class="text-link" href="${escape(href)}">${escape(title)} ${arrow}</a>`;
const external = (href, title) => `<a class="text-link" href="${escape(href)}" target="_blank" rel="noopener">${escape(title)} ${arrow}</a>`;
const button = (href, title, variant = '') => `<a class="button ${variant}" href="${escape(href)}">${escape(title)} ${arrow}</a>`;
const wordmark = root => `<a class="wordmark" href="${route(root, 'home')}" aria-label="Pariat Decors home"><img src="${root}assets/media/pariat-decors-logo.svg" width="150" height="54" alt=""></a>`;
const masks = lines => lines.map(line => `<span class="line-mask"><span>${line}</span></span>`).join(' ');
const credit = key => images[key].credit;

function photo(root, key, { priority = false, motion = false } = {}) {
  const { file, width, height, alt } = images[key];
  const source = `${root}assets/media/${file}`;
  const responsive = key === 'hero'
    ? ` srcset="${source}-sm.webp 780w, ${source}.webp 1496w" sizes="100vw"`
    : '';
  return `<div class="crop${motion ? ' scroll-crop' : ''}"><img src="${source}.webp"${responsive} alt="${escape(alt)}" width="${width}" height="${height}" decoding="async"${priority ? ' fetchpriority="high"' : ' loading="lazy"'}></div>`;
}

function nav(root, active) {
  return ['work', 'services', 'about'].map(name =>
    `<a href="${route(root, name)}"${active === name ? ' aria-current="page"' : ''}>${name[0].toUpperCase() + name.slice(1)}</a>`
  ).join('');
}

function header(root, active) {
  const current = active === 'inquiry' ? ' aria-current="page"' : '';
  return `<header class="header site-width">
    ${wordmark(root)}
    <nav class="desktop-nav" aria-label="Main navigation">${nav(root, active)}</nav>
    <div class="header-actions">
      <a class="button button-outline header-enquire" href="${route(root, 'inquiry')}"${current}>Enquire ${arrow}</a>
      <details class="mobile-menu">
        <summary aria-label="Navigation menu"><span></span><span></span></summary>
        <nav aria-label="Mobile navigation">${nav(root, active)}</nav>
      </details>
    </div>
  </header>`;
}

function footer(root, active) {
  return `<footer class="footer"><div class="site-width">
    <div class="footer-main">
      ${wordmark(root)}
      <p>Event planning, pandal & décor, and catering<br>Shillong, Meghalaya</p>
      <nav aria-label="Footer navigation">${nav(root, '')}<a href="${route(root, 'inquiry')}">Inquiry</a></nav>
    </div>
    <div class="footer-end"><span>© Pariat Decors</span>${active === 'home' ? '' : '<button class="motion-control" aria-label="Motion" aria-pressed="false" hidden>Motion <strong>off</strong></button>'}<a href="#top">Back to top <span aria-hidden="true">↑</span></a></div>
  </div></footer>`;
}

function layout({ root, active, title, description, content }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#ffffff">
  <meta name="description" content="${escape(description)}">
  <title>${escape(title)}</title>
  <script>
    (() => {
      const root = document.documentElement;
      let enabled = true;
      try { enabled = localStorage.getItem('pariat.motion') !== 'off'; } catch {}
      root.dataset.motion = enabled ? 'on' : 'off';
      if (${active === 'home'} && enabled && !location.hash && (history.state?.pariatScrollY ?? 0) < 12) {
        root.dataset.opening = String(performance.now());
        requestAnimationFrame(() => setTimeout(() => { delete root.dataset.opening; }, 2210));
      }
    })();
  </script>
  <link rel="preload" href="${root}assets/fonts/cormorant-garamond-latin-500-normal.woff2" as="font" type="font/woff2" crossorigin>
  ${active === 'home' ? `<link rel="preload" href="${root}assets/media/pariat-decors-logo.svg" as="image">` : ''}
  <link rel="stylesheet" href="${root}${stylesheet}">
  <link rel="stylesheet" href="${root}assets/vendor/lenis.css">
  <script defer src="${root}assets/vendor/gsap.min.js"></script>
  <script defer src="${root}assets/vendor/ScrollTrigger.min.js"></script>
  <script defer src="${root}assets/vendor/lenis.min.js"></script>
  <script defer src="${root}${siteScript}"></script>
  ${active === 'work' || active === 'inquiry' ? `<script defer src="${root}${planningScript}"></script>` : ''}
</head>
<body id="top">
  <div class="reading-progress" aria-hidden="true"></div>
  ${active === 'home' ? `<div class="opening-mark" aria-hidden="true" hidden>
    <div class="opening-signature">${openingLogo}</div>
  </div>` : ''}
  <a class="skip-link" href="#main">Skip to content</a>
  ${header(root, active)}
  <main id="main" tabindex="-1">${content}</main>
  ${footer(root, active)}
</body>
</html>`;
}

function hero(root) {
  return `<section class="hero" aria-labelledby="home-title">
    <div class="hero-layout site-width">
      <div class="hero-copy">
        ${label('Shillong, Meghalaya · Since 1998')}
        <h1 class="hero-title" id="home-title">${masks(['Spaces made', 'for <em>celebration.</em>'])}</h1>
        <p class="hero-description">Event planning, pandal & décor, and catering.</p>
        <div class="hero-actions">
          ${button(route(root, 'work'), 'Selected work')}
          ${inlineLink(route(root, 'inquiry'), 'Plan an event')}
        </div>
      </div>
      <figure class="hero-vignette hero-vignette-left">
        ${photo(root, 'engagement')}
        <figcaption>Pratik & Shalini</figcaption>
      </figure>
      <figure class="hero-vignette hero-vignette-right">
        ${photo(root, 'jowai')}
        <figcaption>Lamsuk &amp; Dawanmi</figcaption>
      </figure>
      <button type="button" class="motion-control" aria-label="Motion" aria-pressed="false" hidden>
        <span aria-hidden="true">Motion <strong>off</strong></span>
      </button>
    </div>
    <div class="hero-scene">
      <figure class="hero-scene-detail">
        ${photo(root, 'floral')}
        <figcaption>Engagement décor</figcaption>
      </figure>
      <figure class="hero-figure">
        ${photo(root, 'hero', { priority: true })}
        <div class="hero-scene-copy">
          <a href="#featured" class="hero-scene-link">
            <span>${masks(['Explore the', '<em>featured project.</em>'])}</span>
            <span class="round-arrow" aria-hidden="true">↓</span>
          </a>
        </div>
        <figcaption>Pratik &amp; Shalini · Pariat Decors</figcaption>
      </figure>
    </div>
  </section>`;
}

function frame(root, item, index) {
  return `<figure class="feature-frame" data-feature-frame>
    <button class="frame-open" type="button" data-photo-open aria-label="Enlarge photo: ${escape(item.title)}" disabled>${photo(root, item.image)}<span aria-hidden="true">⤢</span></button>
    <figcaption>
      <span class="frame-number" aria-hidden="true">0${index + 1} / 03</span>
      <div><strong>${item.title}</strong><p>${item.copy}</p></div>
      <span class="image-credit">${credit(item.image)}</span>
    </figcaption>
  </figure>`;
}

function showcase(root) {
  return `<section class="feature" id="featured" aria-labelledby="feature-title">
    <div class="feature-stage">
      <div class="feature-grid site-width">
        <div class="feature-copy">
          ${label('Featured project')}
          <h2 id="feature-title">${masks(['Among the', '<em>white blooms.</em>'])}</h2>
          <p class="project-name">${featured.name}</p>
          <p class="feature-meta">Shillong <span aria-hidden="true">·</span> Engagement décor</p>
          ${inlineLink(story(root, featured), 'Read the story')}
          <div class="feature-strip" role="group" aria-label="Jump to a featured photograph" hidden>${featured.frames.map(item => `<button type="button" aria-label="Show ${escape(item.title.toLowerCase())}">${photo(root, item.image)}</button>`).join('')}</div>
        </div>
        <div class="feature-frames">${featured.frames.map((item, index) => frame(root, item, index)).join('')}</div>
      </div>
    </div>
  </section>`;
}

function introBridge(root) {
  return `<section class="intro-bridge" aria-label="Planning your occasion">
    <p data-bridge-copy><span>Tell us where you’re gathering</span> <span>and what kind of day you have in mind.</span> <span>We’ll help work through the setting,</span> <span>the setup and what to serve.</span></p>
    <nav class="photo-ribbon" aria-label="Explore photographed projects">${projects.filter(project => project.cover).map(project =>
      `<a href="${story(root, project)}">${photo(root, project.cover)}<span>${escape(project.name)} ${arrow}</span></a>`).join('')}</nav>
  </section>`;
}

function saveButton(project) {
  return `<button type="button" data-save-project="${project.slug}" data-name="${escape(project.name)}" aria-pressed="false" hidden>Save project</button>`;
}

function projectCard(root, project, home) {
  const category = project.type === 'Wedding décor' ? 'wedding' : project.type === 'Institutional event' ? 'institutional' : 'engagement';
  return `<article class="project-card${project.cover ? '' : ' archive-note'}" data-category="${category}" data-project="${project.slug}"><a href="${story(root, project)}">
    ${project.cover ? photo(root, project.cover, { motion: true }) : ''}
    <div class="project-meta"><span>${escape(project.type)} · ${escape(project.place.split(',')[0])}</span>${project.cover ? `<span>${credit(project.cover)}</span>` : ''}</div>
    <div class="project-title"><h3>${escape(project.name)}</h3><span class="round-arrow" aria-hidden="true">↗</span></div>
  </a>${home ? '' : saveButton(project)}</article>`;
}

function gallery(root, home = false) {
  const cards = home ? projects.filter(project => project.cover) : [...projects.filter(project => project.cover), ...projects.filter(project => !project.cover)];
  return `<section class="gallery site-width"${home ? ' data-rail' : ''} aria-labelledby="gallery-heading">
    <div class="section-header">
      <div>${label(home ? 'Selected work' : 'Portfolio')}
        <h2 id="gallery-heading"${home ? ' data-chapter-heading' : ''}>${home ? masks(['Gatherings', '<em>worth remembering.</em>']) : 'The project <em>archive.</em>'}</h2>
      </div>
      ${home ? inlineLink(route(root, 'work'), 'View all work') : '<div class="archive-views" role="group" aria-label="Project layout" hidden><button aria-pressed="true" data-view="grid">Gallery</button><button aria-pressed="false" data-view="index">Index</button></div>'}
    </div>
    ${home ? '' : `<div class="archive-tools" hidden><label>Search projects<input type="search" placeholder="Name, location or occasion" data-project-search></label>
      <label><span id="archive-type">Occasion</span><select aria-labelledby="archive-type" data-project-type><option value="">All occasions</option><option value="wedding">Weddings</option><option value="engagement">Engagements</option><option value="institutional">Institutional events</option></select></label>
      <label class="saved-filter"><input type="checkbox" data-saved-filter> Saved only</label>
      <button type="button" data-reset-search>Reset filters</button><p role="status" data-result-count></p></div>`}
    <div class="gallery-window"><div class="project-grid">${cards.map(project => projectCard(root, project, home)).join('')}</div></div>
    ${home ? '' : inlineLink(route(root, 'inquiry') + '#event-brief', 'Plan with saved projects')}
    ${home ? '<div class="rail-controls" hidden><button type="button" data-step="-1" aria-label="Previous project">←</button><span data-rail-count>1 / 3</span><button type="button" data-step="1" aria-label="Next project">→</button></div>' : ''}
  </section>`;
}

function serviceList(root, home = false) {
  return `<section class="services" aria-labelledby="services-heading"><div class="site-width">
    <div class="section-header">
      <div>${label(home ? 'Services' : 'Planning, décor and food')}<h2 id="services-heading"${home ? ' data-chapter-heading' : ''}>${home ? masks(['How we can <em>help.</em>']) : 'How we can <em>help.</em>'}</h2></div>
      ${home ? inlineLink(route(root, 'services'), 'Explore services') : ''}
    </div>
    <div class="service-list">${services.map(service => `<article class="service-row${service.image ? '' : ' service-text'}" id="${service.id}">
      ${service.image ? `<div class="service-media${service.companion ? ' has-inset' : ''}">
        <figure class="service-lead">${photo(root, service.image, { motion: true })}<figcaption class="image-credit">${credit(service.image)}</figcaption></figure>${service.companion ? `
        <figure class="service-inset">${photo(root, service.companion, { motion: true })}<figcaption class="image-credit">${credit(service.companion)}</figcaption></figure>` : ''}
      </div>` : ''}
      <div class="service-copy">
        <h3 data-service-enter aria-label="${escape(service.name)}">${service.name.split(' ').map(word => `<span class="service-word" aria-hidden="true">${escape(word)}</span>`).join(' ')}</h3>
        <p data-service-enter>${escape(service.copy)}</p>
        ${inlineLink(`${route(root, 'inquiry')}?service=${service.id}`, `Enquire about ${service.name.toLowerCase()}`)}
      </div>
    </article>`).join('')}</div>
  </div></section>`;
}

function decorEdit(root) {
  const details = [
    { image: 'floral', title: 'Florals', caption: 'Blush roses and ivory draping', project: 'engagement-florals' },
    { image: 'jowai', title: 'Signage', caption: 'A wedding welcome in Jowai', project: 'lamsuk-and-dawanmi' },
    { image: 'reception', title: 'Tables', caption: 'Lace and white blooms for Pratik & Shalini', project: featured.slug }
  ];
  return `<section class="decor-edit" aria-labelledby="edit-title"><div class="edit-layout site-width">
    <div class="edit-intro"><h2 id="edit-title">The décor <em>edit.</em></h2>
      <div class="edit-controls" role="group" aria-label="Choose a décor detail" hidden>${details.map((item, i) => `<button type="button" aria-controls="edit-plate-${i}" aria-pressed="${i === 0}">${item.title}</button>`).join('')}</div>
    </div>
    <div class="edit-deck">${details.map((item, i) => `<figure class="edit-plate" id="edit-plate-${i}" data-depth="${i}">
      ${photo(root, item.image)}<figcaption><span>${escape(item.caption)}</span>${inlineLink(story(root, projects.find(project => project.slug === item.project)), 'View project')}</figcaption>
    </figure>`).join('')}</div>
  </div></section>`;
}

function inquiryBuilder() {
  return `<section class="brief site-width" id="event-brief" hidden aria-labelledby="brief-title"><div><h2 id="brief-title">Build your <em>inquiry.</em></h2>
    <p>Choose the details you know, then copy your message for Pariat.</p></div>
    <form class="brief-form"><label><span id="occasion-label">Occasion</span><select name="occasion" aria-labelledby="occasion-label"><option value="">Select an occasion</option><option>Wedding</option><option>Engagement</option><option>Institutional event</option><option>Other celebration</option></select></label>
    <label><span id="service-label">Service</span><select name="service" aria-labelledby="service-label"><option value="">Choose a service</option>${services.map(service => `<option value="${service.id}">${escape(service.name)}</option>`).join('')}</select></label>
    <label>Venue or town<input name="place" placeholder="e.g. Shillong" maxlength="120"></label>
    <label>Approximate guests<input type="number" name="guests" min="1" step="1" placeholder="Guest count"></label>
    <label>Preferred date<input type="date" name="eventDate"></label>
    <label>Other details<input name="notes" maxlength="600" placeholder="Venue access, colours or dietary needs"></label>
    <fieldset class="brief-projects" hidden><legend>Include saved projects</legend>${projects.map(project => `<label hidden><input type="checkbox" name="inspiration" value="${project.slug}" data-name="${escape(project.name)}"> ${escape(project.name)}</label>`).join('')}</fieldset>
    <label class="brief-message">Your message<textarea name="message" rows="4" readonly></textarea></label>
    <div class="brief-actions"><button class="button" type="submit">Copy inquiry</button><button type="button" data-save-draft>Save draft on device</button><button type="button" data-forget-draft hidden>Delete saved draft</button><button type="button" data-download-brief>Download text</button></div><span role="status"></span></form></section>`;
}

function about(root, home = false) {
  return `<section class="about-chapter" aria-labelledby="about-heading">
    <div class="about site-width">
      <figure>${photo(root, 'engagement', { motion: true })}<figcaption class="image-credit">Pratik &amp; Shalini’s engagement · Pariat Decors</figcaption></figure>
      <div class="about-copy">
        ${label('Shillong · Since 1998')}
        <h2 id="about-heading" data-chapter-heading>${masks(['Rooted in', '<em>Shillong.</em>'])}</h2>
        <p>Pariat Decors has been based in Shillong since 1998. We bring event planning, pandal and décor, and catering together for people gathering to celebrate.</p>
        ${home ? inlineLink(route(root, 'about'), 'About Pariat Decors') : '<p>Tell us what you have in mind, whether you need help with one part of the day or want to talk through the whole occasion.</p>'}
      </div>
    </div>
  </section>`;
}

function contact(root, standalone = false) {
  return `<section class="contact${standalone ? ' contact-standalone' : ''}" aria-labelledby="contact-heading"><div class="site-width contact-grid">
    <div class="contact-heading">
      ${label(standalone ? 'Inquiry' : 'Get in touch')}
      <${standalone ? 'h1' : 'h2'} id="contact-heading">Let’s talk about<br><em>your occasion.</em></${standalone ? 'h1' : 'h2'}>
      <p data-inquiry-intro>Tell us what you’re celebrating, when and where it will take place, and how many guests you’re expecting.</p>
    </div>
    <div class="contact-options">
      <a class="contact-option" href="${phone.href}"><span><small>Call Pariat Decors</small><strong>${phone.label}</strong></span><span class="round-arrow" aria-hidden="true">↗</span></a>
      <a class="contact-option" href="${instagram}" target="_blank" rel="noopener"><span><small>Message on Instagram</small><strong>@pariatdecors</strong></span><span class="round-arrow" aria-hidden="true">↗</span></a>
      ${standalone ? '' : inlineLink(route(root, 'inquiry'), 'Inquiry details')}
    </div>
  </div></section>`;
}

function pageIntro(heading, eyebrow, copy, extra = '') {
  return `<section class="page-intro site-width">${label(eyebrow)}
    <h1>${heading}</h1>
    <p>${escape(copy)}</p>
    ${extra}
  </section>`;
}

function workIntro(root) {
  return `<section class="work-intro site-width" aria-labelledby="work-title">
    <div>
      ${label('Pariat Decors')}
      <h1 id="work-title" data-chapter-heading>${masks(['Selected', '<em>work.</em>'])}</h1>
      <p>Weddings, receptions and institutional occasions, with links to the original coverage.</p>
    </div>
    <figure>
      ${photo(root, 'engagement', { priority: true, motion: true })}
      <figcaption class="image-credit">Pratik & Shalini · Pariat Decors</figcaption>
    </figure>
  </section>`;
}

function storyPage(root, project) {
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  return `<article class="story">
    ${pageIntro(escape(project.name), `${project.type} · ${project.place}`, project.intro,
      `<div class="story-links">${inlineLink(route(root, 'work'), 'All work')}${external(project.source, project.sourceLabel)}${project.secondSource ? external(project.secondSource, 'Convocation programme') : ''}</div>
      <div class="project-actions">${saveButton(project)}<button type="button" data-share-project="https://jeremygideonbareh.github.io/pariat-decors/work/${project.slug}/" hidden>Copy project link</button><p role="status"></p></div>`)}
    <section class="story-visuals site-width" aria-label="Project preview images">
      ${project.frames ? project.frames.map((item, index) => frame(root, item, index)).join('') : project.cover ? `<figure class="story-cover">${photo(root, project.cover, { priority: true })}<figcaption class="image-credit">${credit(project.cover)}</figcaption></figure>` : ''}
      <dl class="story-facts"><div><dt>Setting</dt><dd>${escape(project.place)}</dd></div><div><dt>Pariat’s work</dt><dd>${escape(project.scope)}</dd></div>${project.date ? `<div><dt>Date</dt><dd>${project.date}</dd></div>` : ''}</dl>
    </section>
    <section class="story-next site-width" aria-label="Next project"><div>${label('Next project')}<h2>${escape(next.name)}</h2></div>${button(story(root, next), 'Read the story', 'button-outline')}</section>
  </article>${contact(root)}`;
}

const pages = [
  { file: 'index.html', active: 'home', title: 'Pariat Decors — Event Planning & Décor, Shillong', description: 'Explore Pariat Decors’ work and enquire about event planning, pandal and décor, or catering in Shillong.', render: root => hero(root) + introBridge(root) + showcase(root) + gallery(root, true) + serviceList(root, true) + decorEdit(root) + about(root, true) + contact(root) },
  { file: 'work/index.html', active: 'work', title: 'Selected Work — Pariat Decors', description: 'See events and project stories from Pariat Decors.', render: root => workIntro(root) + gallery(root) + contact(root) },
  { file: 'services/index.html', active: 'services', title: 'Services — Pariat Decors', description: 'Event planning, pandal and décor, and catering for celebrations in Shillong.', render: root => pageIntro('Services for <em>your occasion.</em>', 'Pariat Decors', 'Explore event planning, pandal and décor, and catering. Get in touch about the parts of your event you’d like help with.', `<nav class="section-links" aria-label="On this page">${services.map(service => inlineLink(`#${service.id}`, service.name)).join('')}</nav>`) + serviceList(root) + contact(root) },
  { file: 'about/index.html', active: 'about', title: 'About — Pariat Decors', description: 'About Pariat Decors, based in Shillong since 1998.', render: root => pageIntro('About <em>Pariat Decors.</em>', 'Our studio', 'Event planning, pandal and décor, and catering in Shillong, Meghalaya.') + about(root) + contact(root) },
  { file: 'inquiry/index.html', active: 'inquiry', title: 'Inquiry — Pariat Decors', description: 'Call Pariat Decors or message @pariatdecors about your event.', render: root => contact(root, true) + inquiryBuilder() + `<section class="inquiry-details site-width"><div>${label('Before you enquire')}<h2>What to <em>share.</em></h2></div><ul><li>The occasion and your preferred date</li><li>The venue or location you have in mind</li><li>Your approximate guest count</li><li>The services you’d like help with</li></ul></section>` },
  ...projects.map(project => ({ file: `work/${project.slug}/index.html`, active: 'work', title: `${project.name} — Pariat Decors`, description: project.intro, render: root => storyPage(root, project) }))
];

for (const page of pages) {
  const root = '../'.repeat(page.file.split('/').length - 1) || './';
  const url = new URL(page.file, import.meta.url);
  await mkdir(new URL('./', url), { recursive: true });
  const html = layout({ ...page, root, content: page.render(root) });
  await writeFile(url, html.replace(/[ \t]+$/gm, ''));
}
