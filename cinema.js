;(() => {
  'use strict'
  if(!window.gsap || !window.ScrollTrigger)return
  gsap.registerPlugin(ScrollTrigger)
  const root=document.documentElement
  const one=(s,el=document)=>el.querySelector(s)
  const all=(s,el=document)=>Array.from(el.querySelectorAll(s))
  const enabled=()=>!root.matches('.gentle,.still')
  const media=matchMedia('(min-height:650px) and (min-width:768px), (min-height:700px) and (max-width:767px)')
  const hero=one('.hero')
  const stage=one('.overture')
  for(const img of all('.passage-prints img')){
    const ready=()=>{if(img.naturalWidth)img.parentNode.classList.add('developed')}
    if(img.complete)ready()
    else if(img.decode)img.decode().then(ready,ready)
    else img.addEventListener('load',ready,{once:true})
  }
  const serviceStage=one('.service-story')
  const gs=gsap
  let context, smooth, refresh, observer, intro, play, serviceChange
  const tick=seconds=>smooth?.raf(seconds*1000)
  const motionStart=()=>{if(root.matches('.at-top')&&intro)intro.restart()}
  function scene(id,trigger,start,end,scrub=true){
    return gs.timeline({defaults:{ease:'none'},scrollTrigger:{
      id,trigger,start,end,scrub,invalidateOnRefresh:true
    }})
  }
  function opening(){
    const parts=all('.hero-copy h1 > *')
    const letters=parts.flatMap(part=>{
      if(!part.children.length){
        const glyphs=[...part.textContent].map(char=>{
          const letter=document.createElement('b')
          letter.textContent=char
          return letter
        })
        part.replaceChildren(...glyphs)
      }
      return [...part.children]
    })
    intro=gs.timeline({paused:true,defaults:{ease:'power4.out'}})
      .from(letters,{yPercent:94,rotation:9,opacity:0,duration:1.14,stagger:{each:.047,from:'center'},immediateRender:false},.25)
      .from('.hero .signature .flower',{rotation:-24,scale:.44,duration:1.23,immediateRender:false},.32)
      .from('.hero .scroll .arrow',{y:-29,opacity:0,duration:.78,immediateRender:false},.92)
    if(root.matches('.unfold.at-top'))intro.play()

    // As the name leaves, ceremony prints enter in two pairs. The portrait
    // travels up through them and opens out to the edges of the screen.
    const prints=all('.air-print')
    const link=one('.hero-event')
    link.hidden=false
    const thin=()=>innerWidth<768
    const air=one('.passage-prints')
    const length=()=>'+='+Math.max(1,stage.offsetHeight-hero.offsetHeight)
    const reveal=scene('garden-to-engagement',stage,'top top',length)
    gs.set(air,{visibility:'visible'})
    gs.set(link,{autoAlpha:0})
    reveal
      .to('.hero-base',{autoAlpha:0,y:48,duration:.14},0)
      .to('.hero-copy .signature',{yPercent:-140,rotation:-18,autoAlpha:0,duration:.21},0)
      .to(parts[0],{x:()=>-innerWidth*.52,yPercent:-42,rotation:-9,duration:.36,ease:'power1.inOut'},0)
      .to(parts[1],{x:()=>innerWidth*.52,yPercent:38,rotation:9,duration:.36,ease:'power1.inOut'},0)
      .to('.hero-copy h1',{opacity:0,duration:.17},.115)
      .to('.hero-copy p',{yPercent:300,autoAlpha:0,duration:.2},0)
      .to('.scenery',{scale:1.45,duration:.86},0)
      .to('.scenery',{opacity:.14,duration:.38},.07)
    prints.forEach((print,i)=>{
      const sign=i%2===0?-1:1, near=i>=2
      const time=[.065,.11,.19,.24][i]
      const dx=()=>sign*innerWidth*(thin()?(near?.33:.25):(near?.39:.25))
      reveal.fromTo(print,{
        x:()=>dx()*.5,y:()=>innerHeight*.76,rotation:sign*(near?23:19),scale:.38
      },{
        x:dx,y:()=>innerHeight*(near?.18:-.19),rotation:sign*(near?8:-7),scale:near?1:.91,
        duration:.32,ease:'power2.out'
      },time)
      .to(print,{
        x:()=>sign*innerWidth*.89,y:()=>innerHeight*(near?.18:-.8),
        rotation:sign*(near?31:-24),scale:1.46,duration:.33,ease:'power2.in'
      },near?.54:.445)
    })
    const frame=one('.centre-print')
    const cut=()=>thin()?'inset(27% 22% 27% 22% round 1px)':'inset(17% 34% 17% 34% round 1px)'
    reveal.fromTo(frame,{yPercent:96,rotation:-10,clipPath:cut},
      {yPercent:0,rotation:0,clipPath:cut,duration:.26,ease:'power2.out'},.325)
      .to(frame,{clipPath:'inset(0% 0% 0% 0% round 0px)',duration:.32,ease:'power2.inOut'},.58)
      .fromTo('.centre-print img',{scale:()=>thin() ? .62 : .76,yPercent:()=>thin()?7:0},
        {scale:1,yPercent:0,duration:.34,ease:'power2.inOut'},.57)
      .to(link,{autoAlpha:1,duration:.1},.83)
      .from('.hero-event > *',{y:55,opacity:0,duration:.135,stagger:.035,ease:'power2.out'},.83)
    ScrollTrigger.create({trigger:stage,start:'top bottom',end:'bottom top',
      onToggle:s=>hero.classList.toggle('in-frame',s.isActive)})
    hero.classList.add('in-frame')
    scene('portrait-departure',stage,'bottom bottom','bottom top')
      .to('.passage-prints',{yPercent:21,scale:1.11,duration:1},0)
      .to(link,{yPercent:-80,duration:1},0)
    scene('studio',one('.intro'),'top 94%','bottom 12%')
      .from('.intro h2',{xPercent:-9,rotation:-3,duration:.44,ease:'power2.out'},0)
      .from('.intro .line-link',{x:100,duration:.4,ease:'power3.out'},.2)
      .to('.intro h2',{xPercent:8,yPercent:-30,rotation:2,duration:.32},.68)
  }

  function serviceShow(){
    const rows=all('.service'), pictures=all('.changing img')
    const trigger=one('.services')
    let current=rows.findIndex(row=>one('button',row).ariaExpanded==='true')
    let previous=-1
    function display(index,auto){
      if(!auto&&index===current)return
      if(auto && rows.some(row=>row.matches(':focus-within')&&one('a',row)===document.activeElement))return
      const old=current
      current=index
      if(auto)rows.forEach((row,i)=>one('button',row).setAttribute('aria-expanded',String(i===index)))
      if(old===index)return
      gs.killTweensOf(pictures)
      pictures.forEach((img,i)=>{
        img.classList.toggle('active',i===index)
        img.classList.toggle('retiring',i===old)
      })
      if(old>=0)gs.set(pictures[old],{clipPath:'inset(0% 0% 0% 0%)'})
      gs.fromTo(pictures[index],{
        clipPath:old<index?'inset(100% 0% 0% 0%)':'inset(0% 0% 100% 0%)'
      },{clipPath:'inset(0% 0% 0% 0%)',duration:.77,ease:'power3.inOut',onComplete:()=>{
        pictures.forEach(img=>img.classList.remove('retiring'))
      }})
    }
    serviceChange=e=>{
      const button=e.target.closest('.service button')
      if(button?.ariaExpanded==='true')display(rows.indexOf(button.closest('.service')),false)
    }
    trigger.addEventListener('click',serviceChange)
    if(!media.matches){
      scene('service-photo',trigger,'top bottom','bottom top')
        .fromTo('.changing img',{yPercent:-6},{yPercent:6,duration:1})
      return
    }
    serviceStage.classList.add('run')
    const tl=scene('service-details',serviceStage,'top top',()=>'+='+Math.max(1,serviceStage.offsetHeight-trigger.offsetHeight))
    rows.forEach((row,i)=>{
      tl.fromTo(row,{'--track':0},{'--track':1,duration:1},i)
      tl.fromTo(pictures[i],{yPercent:-3},{yPercent:3,duration:1.23},Math.max(0,i-.1))
    })
    const page=()=>{
      const step=Math.min(2,Math.floor(tl.time()+.025))
      if(previous!==step){
        if(previous>=0||step>0)display(step,true)
        previous=step
      }
    }
    tl.eventCallback('onUpdate',page)
    page()
  }

  function sections(){
    if(hero)opening()
    if(serviceStage)serviceShow()
    const fan=one('.fan')
    if(fan){
      const photos=all('button',fan)
      const fanIn=scene('print-fan',fan,'top 99%','bottom 5%')
      photos.forEach((photo,i)=>{
        const slot=i-2
        const phone=()=>innerWidth<768
        fanIn.fromTo(photo,{x:0,y:0,xPercent:-slot*27,yPercent:92+(i%2)*30,rotation:-slot*15,opacity:0},
          {xPercent:()=>slot*(phone()?51:81),yPercent:()=>slot*slot*(phone()?6:3),rotation:()=>slot*(phone()?8:6),
            opacity:1,duration:.35,ease:'power2.out'},Math.abs(slot)*.05)
        fanIn.to(photo,{xPercent:()=>slot*(phone()?90:130),yPercent:-38-(i%2)*21,rotation:slot*16,duration:.27,ease:'power1.in'},.73)
      })
    }
    const inner=one('.inner main h1')
    if(inner&&!inner.closest('.service-story.run')){
      scene('headline',inner,'top 24%','bottom top')
        .to(inner,{scale:.8,xPercent:-10,rotation:-3,transformOrigin:'left bottom',duration:1},0)
        .to(all('.word',inner),{yPercent:-80,stagger:.09,duration:.62},.17)
    }
    const wall=one('.wall,.archive')
    if(wall){
      const bar=one('.gallery-bar,.filters')
      scene('collection-tools',wall,'top top',()=>'+='+Math.max(100,inner.offsetHeight*1.8))
        .fromTo(bar,{'--rule-strength':0},{'--rule-strength':1})
      scene('prints-to-contact',wall,'bottom bottom','bottom 12%')
        .to(one('.mosaic,.collection',wall),{scale:.92,transformOrigin:'center bottom'})
    }
    for(const panel of all('.about,.story,.inquiry')){
      const media=one('.landscape,.portrait,.print',panel)
      const spread=scene('page-content',panel,'top top','bottom top')
      spread.to(one('div',panel),{yPercent:-18,rotation:-2,duration:1},0)
      if(media)spread.to(media,{xPercent:8,yPercent:12,rotation:6,duration:1},0)
    }
    const footer=one('footer')
    scene('curtain-call',footer,'top bottom','clamp(bottom bottom)')
      .fromTo(footer,{clipPath:'inset(0% 10% 0% 10% round 42% 42% 0% 0%)'},
        {clipPath:'inset(0% 0% 0% 0% round 0% 0% 0% 0%)',duration:.75,ease:'power2.out'},0)
      .from('.flourish',{yPercent:110,scale:.3,duration:.53,ease:'power2.out'},0)
      .from('.wordmark',{xPercent:-70,scale:.55,rotation:-8,duration:.45,ease:'power2.out'},.55)
      .from('.footline nav a',{y:32,opacity:0,duration:.22,stagger:.04},.6)
  }
  function setup(){
    if(context || !enabled())return
    document.body.classList.add('film')
    if(window.Lenis){
      smooth=new Lenis({
        lerp:.12,autoRaf:false,smoothWheel:true,syncTouch:false,
        prevent:node=>node.closest?.('dialog,textarea,select,[data-lenis-prevent]')||!!one('.menu-open,dialog[open]')
      })
      smooth.on('scroll',ScrollTrigger.update)
      gs.ticker.add(tick)
    }
    context=gs.context(sections)
    play=()=>{
      clearTimeout(refresh)
      refresh=setTimeout(()=>{
        if(!context)return
        smooth?.resize()
        ScrollTrigger.refresh()
      },140)
    }
    document.fonts.ready.then(play)
    observer=new ResizeObserver(play)
    observer.observe(document.body)
    if(one('.mosaic'))observer.observe(one('.mosaic'))
    window.addEventListener('load',play)
    window.addEventListener('pariat:reveal',motionStart)
    ScrollTrigger.refresh()
  }
  function stop(){
    if(!context)return
    clearTimeout(refresh)
    observer.disconnect()
    window.removeEventListener('load',play)
    window.removeEventListener('pariat:reveal',motionStart)
    if(serviceStage){
      one('.services').removeEventListener('click',serviceChange)
      serviceStage.classList.remove('run')
      const images=all('.changing img')
      gs.killTweensOf(images)
      images.forEach(el=>{el.style.removeProperty('clip-path');el.classList.remove('retiring')})
    }
    context.revert()
    context=intro=null
    gs.ticker.remove(tick)
    smooth?.destroy()
    smooth=null
    document.body.classList.remove('film')
    if(hero)one('.hero-event').hidden=true
  }
  function update(){if(enabled())setup();else stop()}
  const explore=one('.hero .scroll')
  explore?.addEventListener('click',event=>{
    if(!smooth||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey||event.defaultPrevented)return
    event.preventDefault()
    if(location.hash!==explore.hash)history.pushState(null,'',explore.hash)
    window.dispatchEvent(new Event('pariat:explore'))
    smooth.scrollTo(one('#featured'),{duration:3.85,easing:t=>t*t*(3-2*t)})
  })
  media.addEventListener('change',()=>{stop();update()})
  window.addEventListener('pariat:motion',update)
  window.addEventListener('pagehide',stop)
  window.addEventListener('pageshow',e=>{if(e.persisted)update()})
  update()
})()
