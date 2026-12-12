(() => {
  'use strict'
  const $ = (selector, node = document) => node.querySelector(selector)
  const all = (selector, node = document) => Array.from(node.querySelectorAll(selector))
  const full = () => !document.documentElement.classList.contains('still') && !matchMedia('(prefers-reduced-motion: reduce)').matches
  const ease = 'cubic-bezier(.19,.78,.21,1)'
  const animate = (node, frames, duration, delay = 0) => {
    if (full()) node.animate(frames, {duration, delay, easing:ease, fill:'backwards'})
  }
  // Animate cards between the previous and current layout without changing DOM order.
  function reorder(nodes, update){
    const before = nodes.map(item => item.getBoundingClientRect())
    update()
    if(!full()) return
    const after = nodes.map(item => item.getBoundingClientRect())
    nodes.forEach((item,i)=>{
      const a = before[i], b = after[i]
      if (!b.width || b.top > innerHeight + 40 || b.bottom < 0) return
      const dx = a.x-b.x+(a.width-b.width)/2, dy = a.y-b.y+(a.height-b.height)/2
      const start = a.width && Math.abs(dy)<innerHeight ?
        {transform:'translate('+dx+'px,'+dy+'px) scale('+a.width/b.width+','+a.height/b.height+')',opacity:.6} :
        {transform:'translateY(34px)',opacity:0}
      animate(item,[start,{transform:'none',opacity:1}],640,Math.min(i,6)*24)
    })
  }

  const cards=all('.archive .project')
  if (cards.length){
    const panel=$('.filters')
    let previous=[]
    for (const name of ['click','input']){
      panel.addEventListener(name,e=>{
        if (name==='click' && !e.target.closest('button')) return
        previous=cards.map(card=>card.getBoundingClientRect())
      },true)
      panel.addEventListener(name,e=>{
        if (name==='click' && !e.target.closest('button')) return
        if (!full())return
        const after=cards.map(card=>card.getBoundingClientRect())
        cards.forEach((card,i)=>{
          const from=previous[i],to=after[i]
          if(!to.width || to.top>innerHeight) return
          const dx=from.width?from.left-to.left:0
          const dy=from.width?from.top-to.top:35
          const distance=Math.min(180,Math.max(-180,dy))
          animate(card,[{opacity:.1,transform:'translate('+dx*.3+'px,'+distance+'px)'},{opacity:1,transform:'none'}],550,i*27)
        })
      })
    }
  }
  const viewer=$('.viewer')
  if (!viewer) return
  const base=$('.home')?'':'../'
  const album=JSON.parse($('#album-data').textContent)
  const tiles=all('.tile')
  const params=new URLSearchParams(location.search)
  const filter=$('#by-event')
  const photo=$('.inspect img'), inspect=$('.inspect')
  const rail=$('.thumbnails'), autoplay=$('.autoplay')
  const modulo=(x,n)=>(x%n+n)%n
  const path=(item,small=false)=>base+'assets/'+(small?item.file.replace('.webp','-sm.webp'):item.file)
  let collection=album, index=0, interval=0
  let lastFocus, generation=0
  function playback(play){
    clearInterval(interval)
    interval=play && collection.length>1 ? setInterval(()=>show(index+1,1),4100):0
    autoplay.textContent=interval?'Pause slideshow':'Play slideshow'
    autoplay.setAttribute('aria-pressed',String(!!interval))
  }
  function zoom(active){
    inspect.setAttribute('aria-pressed',String(active))
    inspect.setAttribute('aria-label',active?'Zoom out':'Zoom image')
    if(!active) photo.style.transformOrigin='50% 50%'
  }
  function locate(e){
    const box=photo.getBoundingClientRect()
    if (box.width && box.height) photo.style.transformOrigin=(e.clientX-box.left)/box.width*100+'% '+(e.clientY-box.top)/box.height*100+'%'
  }
  inspect.addEventListener('click',e=>{
    if(suppressClick) return
    playback(false)
    if(e.detail) locate(e)
    zoom(inspect.getAttribute('aria-pressed')!=='true')
  })
  inspect.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse' && inspect.getAttribute('aria-pressed')==='true'){
      const rect=inspect.getBoundingClientRect()
      photo.style.transformOrigin=(e.clientX-rect.left)/rect.width*100+'% '+(e.clientY-rect.top)/rect.height*100+'%'
    }
  })
  function address(open){
    if(!tiles.length)return
    const url=new URL(location.href)
    if(open) url.searchParams.set('photo',collection[index].id)
    else url.searchParams.delete('photo')
    try{history.replaceState(history.state,'',url.href)}catch{}
  }
  function show(next, direction){
    index=modulo(next,collection.length)
    const item=collection[index]
    zoom(false)
    const ticket=++generation
    photo.src=path(item,true)
    photo.alt=item.alt
    const original=new Image()
    original.onload=()=>{if(ticket===generation)photo.src=original.src}
    original.src=path(item)
    $('.position').textContent=String(index+1).padStart(2,'0')+' / '+collection.length
    const eventLink=$('.event-name')
    eventLink.href=base+'work/'+item.event+'/index.html'
    eventLink.textContent=item.title+' ↗'
    const source=$('.source')
    source.href=item.source
    source.textContent=(item.reel?'Reel by ':'Photo by ')+'@'+item.author+' ↗'
    const thumbs=all('button',rail)
    thumbs.forEach((button,i)=>button.setAttribute('aria-current',String(i===index)))
    const active=thumbs[index]
    rail.scrollTo({left:active.offsetLeft-rail.clientWidth/2+active.clientWidth/2,behavior:full()?'smooth':'instant'})
    animate(inspect,[{opacity:.28,transform:'translateX('+direction*36+'px) scale(.97)'},{opacity:1,transform:'none'}],480)
    address(true)
  }
  function open(id,play=false){
    const pos=collection.findIndex(item=>item.id===id)
    if(pos<0)return
    lastFocus=document.activeElement
    rail.replaceChildren()
    collection.forEach((item,i)=>{
      const button=document.createElement('button')
      button.setAttribute('aria-label','Show '+item.alt)
      const thumb=new Image()
      thumb.src=path(item,true)
      thumb.alt=''
      button.append(thumb)
      button.onclick=()=>{playback(false);show(i,Math.sign(i-index))}
      rail.append(button)
    })
    const single=collection.length===1
    for(const control of [$('.back'),$('.forward'),rail,autoplay])control.hidden=single
    viewer.showModal()
    show(pos,0)
    playback(play)
  }
  function move(dir){
    playback(false)
    if(collection.length>1)show(index+dir,dir)
  }
  $('.back').onclick=()=>move(-1)
  $('.forward').onclick=()=>move(1)
  autoplay.onclick=()=>playback(!interval)
  $('.close',viewer).onclick=()=>viewer.close()
  viewer.onclose=()=>{
    playback(false)
    zoom(false)
    address(false)
    lastFocus?.focus({preventScroll:true})
  }
  viewer.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault()
      move(e.key==='ArrowLeft'?-1:1)
    }
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)playback(false)})
  window.addEventListener('pagehide',()=>playback(false))
  let suppressClick=false
  function swipe(area,fn){
    let touch
    area.addEventListener('touchstart',e=>{
      suppressClick=false
      touch=e.touches.length===1?e.touches[0]:null
    },{passive:true})
    area.addEventListener('touchend',e=>{
      if(!touch)return
      const point=e.changedTouches[0],dx=touch.clientX-point.clientX
      if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(touch.clientY-point.clientY)*1.4){
        fn(Math.sign(dx))
        suppressClick=true
        setTimeout(()=>suppressClick=false,320)
      }
      touch=null
    },{passive:true})
  }
  swipe(inspect,move)
  if(tiles.length){
    const grid=$('.mosaic')
    const playButton=$('.play-all')
    function select(){
      collection=album.filter(item=>!filter.value||item.event===filter.value)
      tiles.forEach(tile=>{tile.hidden=!!filter.value && tile.dataset.event!==filter.value})
      const count=collection.length
      grid.classList.toggle('few',count<4)
      $('.count').textContent=count+' '+(count===1?'image':'images')
      playButton.disabled=count<2
      const url=new URL(location.href)
      if(filter.value)url.searchParams.set('event',filter.value)
      else url.searchParams.delete('event')
      try{history.replaceState(history.state,'',url.href)}catch{}
    }
    if(album.some(item=>item.event===params.get('event')))filter.value=params.get('event')
    select()
    filter.onchange=()=>reorder(tiles,select)
    playButton.onclick=()=>open(collection[0].id,true)
    const modes=all('.density button')
    modes.forEach((button,i)=>button.onclick=()=>reorder(tiles,()=>{
      modes.forEach(other=>other.setAttribute('aria-pressed',String(button===other)))
      grid.classList.toggle('tight',i===1)
    }))
    tiles.forEach(tile=>tile.onclick=()=>open(Number(tile.dataset.item)))
    if(params.has('photo')) open(Number(params.get('photo')))
    if('IntersectionObserver' in window){
      const reveal=new IntersectionObserver(entries=>{
        entries.forEach(({target,isIntersecting})=>{
          if(isIntersecting) animate($('span',target),[
            {clipPath:'inset(17% 8% 0 8%)',opacity:.24,transform:'translateY(34px)'},
            {clipPath:'inset(0)',opacity:1,transform:'none'}
          ],820,Number(target.dataset.item)%4*50)
        })
      },{threshold:.12})
      tiles.forEach(tile=>reveal.observe(tile))
    }
  }
  const fan=$('.fan')
  if(fan){
    let page=0
    const slots=all('button',fan)
    function turn(direction){
      page=modulo(page+direction,Math.ceil(album.length/slots.length))
      slots.forEach((btn,i)=>{
        const item=album[(page*slots.length+i)%album.length]
        const img=$('img',btn)
        img.src=path(item,true)
        img.alt=item.alt
        animate(img,[{opacity:0,transform:'translateY(10%) rotate('+direction*5+'deg)'},{opacity:1,transform:'none'}],650,60*i)
      })
    }
    slots.forEach((btn,i)=>btn.onclick=()=>{if(!suppressClick)open(album[(page*slots.length+i)%album.length].id)})
    all('.fan-nav button').forEach((btn,i)=>btn.onclick=()=>turn(i===0?-1:1))
    swipe(fan,turn)
  }
})()
