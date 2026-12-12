// Native scroll position is the clock. Measure stationary boxes before changing any styles.
;(() => {
  'use strict'
  const doc = document.documentElement
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const enabled = () => !doc.classList.contains('still')
  const full = () => enabled() && !doc.classList.contains('gentle')
  const find = selector => [...document.querySelectorAll(selector)]
  const cap = p => Math.max(0, Math.min(1, p))
  const smooth = p => p * p * (3 - 2 * p)
  const number = x => Math.round(x * 1000) / 1000
  const set = (node, key, value) => {
    if (node.style.getPropertyValue('--' + key) !== String(value)) node.style.setProperty('--' + key, value)
  }
  const tracks = []
  const at = (node, render) => tracks.push({ node, render })
  const hero = document.querySelector('.hero')
  const title = document.querySelector('.inner main h1')
  const galleryBar = document.querySelector('.gallery-bar')
  const mosaic = document.querySelector('.mosaic')
  const initial = []
  let pending = false
  const media = matchMedia('(hover:hover) and (pointer:fine)')
  const prints = window.createPrints?.({full,queue,cap,set,number,smooth})

  // A staggered mask on each word keeps the line breaks responsive.
  function composeHeading(heading) {
    if(!heading.hasAttribute('aria-label'))heading.setAttribute('aria-label',heading.innerText.replace(/\s+/g,' ').trim())
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT)
    const nodes = []
    while (walker.nextNode()) nodes.push(walker.currentNode)
    const words = []
    for (const text of nodes) {
      const fragment = document.createDocumentFragment()
      for (const part of text.data.split(/(\s+)/)) {
        if (!part.trim()) fragment.append(part)
        else {
          const word = document.createElement('span')
          word.className = 'word'
          word.setAttribute('aria-hidden','true')
          word.textContent = part
          fragment.append(word)
          words.push(word)
        }
      }
      text.replaceWith(fragment)
    }
    const ink = heading.closest('.intro')
    words.forEach((word, i) => {
      const delay = i / Math.max(1, words.length - 1)
      set(word, 'stagger', number(delay))
      if (heading === title) initial.push([word, delay * 240, 'word'])
    })
    at(heading, ({top, height, enter, vh}) => {
      const amount = heading === title ? 1 : enter(ink ? .62 : .39, .98)
      const leave = full() && !heading.closest('.ev-running') ? smooth(cap((vh * .16 - top) / (height + vh * .14))) : 0
      set(heading, 'reveal', number(amount))
      set(heading, 'leave', number(leave))
    })
  }
  find('.inner main h1, .intro h2, .selection h2, .album-intro h2, .offer h2, .closing h2').forEach(composeHeading)
  const fan = document.querySelector('.fan')
  if(fan) at(fan,({enter,top,height,vh})=>{
    set(fan,'spread',full()?number(smooth(enter(.7,1))):1)
    set(fan,'fold',full()?number(smooth(cap(-top / (height + vh*.08)))):0)
  })

  // A smaller version of the entrance seal opens locally at each chapter.
  // Its progress is independent of the text below it, including on the return trip.
  const seal=document.querySelector('.seal')
  const chapterNodes=find('main > section, .hero, .services, .panorama, .story-grid, .event-strip, .next-project, .closing')
  chapterNodes.forEach(node=>{
    node.classList.add('chapter')
    const decorate=node.matches('.intro, .selection, .services:not(.full), .album-intro, .panorama, .story-grid, .event-strip, .next-project')
    if(decorate){
      const mark=document.createElement('div')
      mark.className='seam'
      mark.setAttribute('aria-hidden','true')
      for(const detail of seal.querySelectorAll('.branch,.flower'))mark.append(detail.cloneNode(true))
      node.append(mark)
    }
    at(node,({enter,top,height,vh})=>{
      const incoming=smooth(enter(.52,1))
      const outgoing=smooth(cap((vh*.38-top-height)/(vh*.38)))
      set(node,'in',number(incoming))
      set(node,'out',full()?number(outgoing):0)
      if(decorate) {
        const panorama=node.matches('.panorama')
        const draw=panorama ? enter(.25,.91) : enter(.33,1.02)
        const exit=panorama ? enter(.20,.63) : enter(.31,.53)
        set(node,'trace',number(smooth(draw)*(1-smooth(exit))))
        set(node,'seal-fade',number(1-smooth(exit)))
      }
    })
  })

  // Cards travel at different depths, leaving the pointer and focus targets intact.
  find('.project, .story-grid > :not(.seam), .event-strip > a, .tile').forEach((node,i)=>{
    const tile=node.matches('.tile')
    const strip=node.closest('.event-strip')

    const picture=tile ? node.querySelector('span') : node
    if(tile && i<6)initial.push([picture,110+i*64,'photo'])
    node.classList.add('print-motion')
    set(node,'direction',i%2 ? 1 : -1)
    at(node,({top,height,vh,vw,enter})=>{
      const index=node.closest('.index')
      const count=strip ? (vw<768?3:6) : (vw<768 ? (tile?2:1) : 3)
      const delay=(i%count)*(strip ? .035 : .043)
      const progress=node.matches(':focus-within')?1:smooth(enter(strip ? .38 : tile ? .48 : .5,1-delay))
      const passed=smooth(cap((vh*.29-top-height)/(vh*.29)))
      set(node,'drift',full()&&!index?number(1-progress):0)
      set(node,'pass',full()&&!index?number(passed):0)
      if(tile||strip){
        const pan=cap((vh-top)/(vh+height))-.5
        set(node,'image-travel',full()?number(pan*10)+'%':'0%')
        set(node,'light',number(progress))
      }
    })
  })

  // Draw each text block as it actually reaches the viewport.
  find('.about p, .story p:not(.status), .inquiry > div > p, .about small, .story small, .archive > .line-link, .story > div > .line-link, .inquiry > div > .line-link, .about .line-link, .fan-nav, .next-project small, .archive .browse, .footbase > *').forEach((node,i)=>{
    node.classList.add('phrase')
    if(node.closest('.about,.story,.inquiry'))initial.push([node,230+i*65,'row'])
    at(node,({enter})=>{
      const p=node.matches(':focus-within')?1:smooth(enter(.31,.99))
      set(node,'read',number(p))
    })
  })

  if (hero) {
    at(hero, ({top, height}) => {
      const exit = enabled() ? cap(-top / height) : 0
      const travel = full() ? smooth(cap(exit * 1.25)) : 0
      set(hero, 'shift', number(travel * height * .24) + 'px')
      set(hero, 'part', number(travel))
      set(hero, 'dissolve', number(1 - smooth(cap(exit * 1.85))))
    })
    const panorama = document.querySelector('.panorama')
    const portraitStage=panorama.parentElement
    portraitStage.classList.add('triptych')
    // Enter as three separate prints. The details part, then the central
    // arch opens to reveal the original full-width setting.
    at(portraitStage, ({enter, top, height, vh}) => {
      const active=full() && height>vh*1.18
      const p=active?cap(-top/Math.max(1,height-vh)):1
      const arrival=active?smooth(enter(.72,.9)):1
      const part=smooth(cap((p-.035)/.69))
      const open=smooth(cap((p-.08)/.82))
      set(panorama,'arrival',number(arrival))
      set(panorama,'parting',number(part))
      set(panorama,'open',number(open))
      set(panorama,'visible',number(smooth(cap((p-.62)/.34))))
    })
  }

  // The aperture and the pan have separate ranges: the image continues moving
  // gently within its frame after the edges have opened.
  const shots = find('.crop, .landscape, .changing, .portrait, .story-grid > :not(.seam), .story > .print')
  shots.forEach((frame, i) => {
    frame.classList.add('aperture')
    if (!hero) initial.push([frame, 100 + i * 85, 'photo'])
    at(frame, ({top, height, vh, enter, vw}) => {
      const index = !!frame.closest('.index')
      const focus = frame.matches(':focus-visible') || frame.parentElement.matches(':focus-visible')
      const advance = index || focus ? 1 : enter(.54, .99 - (vw > 767 && frame.matches('.crop') ? (i % 3) * .045 : 0))
      const open = smooth(advance)
      const gap = full() ? 1 - open : 0
      const drift = full() && !index ? cap((vh - top) / (vh + height)) : .5
      set(frame,'cut',number(gap * (i % 2 ? 24 : 17)) + '%')
      set(frame,'corner',number(gap * 48) + '%')
      set(frame,'pan',number((drift - .5) * 9) + '%')
      set(frame,'magnify',full() && !index ? number(1.11 + gap * .18 - drift * .015) : 1)
      set(frame,'exposure',number(.4 + .6 * open))
    })
  })

  // Only rules and labels move around the enquiry controls, never the input targets.
  find('.service, .next-project, .footline, .footbase, .inquiry form > label, .filters, .gallery-bar, .inquiry fieldset').forEach((row, i) => {
    row.classList.add('ruled')
    at(row, ({enter}) => set(row, 'rule-progress', number(smooth(enter(.32, .99)))))
    if (row.closest('form, .services.full') || row.matches('.filters,.gallery-bar')) initial.push([row, 130 + i * 64, 'row'])
  })
  find('.intro > small, .intro .line-link, .selection > .line-link, .caption, .next-project > a, .closing .pill, .footline > *, .form-buttons, .about figcaption, .actions').forEach(node => {
    node.classList.add('lift')
    at(node, ({enter}) => {
      const p = node.matches(':focus-within') ? 1 : smooth(enter(.29, .99))
      set(node,'lift',number(p))
    })
  })
  const flower = document.querySelector('.flourish')
  at(flower, ({enter}) => {
    const p = enter(.54, 1)
    set(flower, 'draw', number(cap(p * 1.48)))
    set(flower, 'grow', number(smooth(cap((p - .16) / .84))))
  })

  // Track the leading edge of the content itself, never its section padding.
  // At the foot of short pages, use the available scroll distance as the end.
  let previousTime=0,follow=scrollY
  function paint(time=performance.now()) {
    pending = false
    const vh = innerHeight, vw = doc.clientWidth
    const y = Math.max(0, scrollY)
    const elapsed=Math.max(1,time-previousTime)
    previousTime=time
    // Ease only the artwork. Native wheel, touch and keyboard scroll are untouched.
    if(!full() || doc.classList.contains('lenis') || prints?.direct() || elapsed>210 || Math.abs(y-follow)>vh*.6 || Math.abs(y-follow)<.45)follow=y
    else follow += (y-follow)*(1-Math.exp(-elapsed/72))
    const offset=y-follow
    if(offset)queue()
    const remaining = Math.max(0, doc.scrollHeight - vh - follow)
    const motion = full()
    const reelBounds=prints?.measure()
    const boxes = tracks.map(({node}) => node.getBoundingClientRect())
    if (galleryBar && mosaic) {
      const rect = mosaic.getBoundingClientRect()
      const travel = Math.max(1, rect.height + galleryBar.offsetHeight - vh)
      set(galleryBar,'position',motion ? number(cap((galleryBar.offsetHeight - rect.top - offset)/travel)) : 0)
    }
    prints?.paint(reelBounds,offset,elapsed)
    tracks.forEach(({render}, i) => {
      const {height} = boxes[i],top=boxes[i].top+offset
      if (!height) return
      function enter(span, start) {
        if (!motion || remaining < 1) return 1
        const limit = vh * start
        const distance = Math.min(vh * span, Math.max(1, limit - top + remaining - 18))
        return cap((limit - top) / distance)
      }
      render({top, height, vh, vw, enter})
    })
  }
  function queue() {
    if (pending) return
    pending = true
    requestAnimationFrame(paint)
  }
  const introAnimations = []
  function start() {
    if (!full() || scrollY > 5 || (location.hash && location.hash!=='#top')) return
    introAnimations.splice(0).forEach(animation=>animation.cancel())
    for (const [node, delay, type] of initial) {
      if (node.getBoundingClientRect().top > innerHeight * .93) continue
      if(!node.offsetWidth) continue
      const from = full() ? {
        word: {opacity:0, transform:'translateY(.65em) rotate(3deg)', clipPath:'inset(0 -22% 100% -22%)'},
        photo: {opacity:.25, clipPath:'inset(14% 29% round 48% 48% 0 0)'},
        row: {opacity:0, transform:'translateY(18px)'}
      }[type] : {opacity:0}
      introAnimations.push(node.animate([from, {}], {
        delay: full() ? delay+175 : 0, duration: full() ? (type === 'photo' ? 1100 : 780) : 300,
        easing:'cubic-bezier(.18,.75,.22,1)',fill:'backwards'
      }))
    }
  }
  function refresh() {
    prints?.refresh()
    if (!full()) introAnimations.forEach(animation => animation.cancel())
    queue()
  }
  paint()
  if(!doc.classList.contains('opening'))start()
  addEventListener('pariat:reveal',start)
  addEventListener('scroll', queue, {passive:true})
  addEventListener('resize', queue)
  addEventListener('pageshow', queue)
  addEventListener('load', queue)
  document.addEventListener('focusin',queue)
  document.addEventListener('focusout',queue)
  document.fonts.ready.then(queue)
  reduce.addEventListener('change', refresh)
  new MutationObserver(refresh).observe(doc, {attributes:true,attributeFilter:['class']})
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(queue)
    observer.observe(document.body)
    find('.project, .offer, .inquiry form, .story-grid, .mosaic, .tile').forEach(node => observer.observe(node))
  }
  const stage=document.querySelector('.hero')
  if(stage){
    stage.addEventListener('pointermove',event=>{
      if(!full() || !media.matches || event.pointerType!=='mouse')return
      set(stage,'look-x',number(event.clientX/innerWidth-.5))
      set(stage,'look-y',number(event.clientY/innerHeight-.5))
    })
    stage.addEventListener('pointerleave',()=>{
      set(stage,'look-x',0)
      set(stage,'look-y',0)
    })
  }
  // Follow the pointer inside a project without replacing the system cursor.
  for (const frame of find('.crop')) {
    frame.addEventListener('pointermove', event => {
      if (!full() || event.pointerType !== 'mouse' || frame.closest('.index')) return
      const rect = frame.getBoundingClientRect()
      set(frame,'px',number(cap((event.clientX - rect.left) / rect.width) * 74 + 13) + '%')
      set(frame,'py',number(cap((event.clientY - rect.top) / rect.height) * 74 + 13) + '%')
    })
  }
})()
