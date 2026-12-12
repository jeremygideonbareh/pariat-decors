// Native scroll position is the clock. Measure stationary boxes before changing any styles.
;(() => {
  'use strict'
  const doc = document.documentElement
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const enabled = () => !doc.classList.contains('still')
  const full = () => enabled() && !reduce.matches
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
  const initial = []
  let pending = false

  // A staggered mask on each word keeps the line breaks responsive.
  function composeHeading(heading) {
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
      const amount = heading === title ? 1 : enter(ink ? .59 : .42, .98)
      const leave = full() ? smooth(cap((vh * .16 - top) / (height + vh * .14))) : 0
      set(heading, 'reveal', number(amount))
      set(heading, 'leave', number(leave))
    })
  }
  find('.inner main h1, .intro h2, .selection h2, .album-intro h2, .offer h2, .closing h2').forEach(composeHeading)
  const fan = document.querySelector('.fan')
  if(fan) at(fan,({enter})=>set(fan,'spread',full()?number(smooth(enter(.72,1))):1))

  if (hero) {
    at(hero, ({top, height}) => {
      const exit = enabled() ? cap(-top / height) : 0
      const travel = full() ? smooth(cap(exit * 1.25)) : 0
      set(hero, 'shift', number(travel * height * .24) + 'px')
      set(hero, 'part', number(travel))
      set(hero, 'dissolve', number(1 - smooth(cap(exit * 1.85))))
    })
    const panorama = document.querySelector('.panorama')
    at(panorama, ({enter, vw}) => {
      const open = full() ? smooth(enter(.76, 1)) : 1
      set(panorama, 'side', number((1 - open) * (vw < 768 ? 15 : 29)) + '%')
      set(panorama, 'arch', number((1 - open) * 48) + '%')
      set(panorama, 'zoom', number(1 + (1 - open) * .22))
      set(panorama, 'visible', number(cap(open * 4 - 3)))
    })
  }

  // The aperture and the pan have separate ranges: the image continues moving
  // gently within its frame after the edges have opened.
  const shots = find('.crop, .landscape, .changing, .portrait, .story-grid > *, .story > .print')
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
  find('.service, .next-project, .footline, .footbase, .inquiry form > label, .filters').forEach((row, i) => {
    row.classList.add('ruled')
    at(row, ({enter}) => set(row, 'rule-progress', number(smooth(enter(.32, .99)))))
    if (row.closest('form, .services.full') || row.matches('.filters')) initial.push([row, 130 + i * 64, 'row'])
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
  function paint() {
    pending = false
    const vh = innerHeight, vw = doc.clientWidth
    const y = Math.max(0, scrollY)
    const remaining = Math.max(0, doc.scrollHeight - vh - y)
    const motion = enabled()
    const boxes = tracks.map(({node}) => node.getBoundingClientRect())
    tracks.forEach(({render}, i) => {
      const {top, height} = boxes[i]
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
    if (!enabled() || scrollY > 5 || location.hash) return
    for (const [node, delay, type] of initial) {
      if (node.getBoundingClientRect().top > innerHeight * .93) continue
      const from = full() ? {
        word: {opacity:0, transform:'translateY(.65em) rotate(3deg)', clipPath:'inset(0 -22% 100% -22%)'},
        photo: {opacity:.25, clipPath:'inset(14% 29% round 48% 48% 0 0)'},
        row: {opacity:0, transform:'translateY(18px)'}
      }[type] : {opacity:0}
      introAnimations.push(node.animate([from, {}], {
        delay: full() ? delay : 0, duration: full() ? (type === 'photo' ? 1050 : 730) : 300,
        easing:'cubic-bezier(.18,.75,.22,1)',fill:'backwards'
      }))
    }
  }
  function refresh() {
    if (!full()) introAnimations.forEach(animation => animation.cancel())
    queue()
  }
  paint()
  start()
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
    find('.project, .offer, .inquiry form, .story-grid').forEach(node => observer.observe(node))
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
