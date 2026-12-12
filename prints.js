// Moving photographs share the page's animation clock and never consume wheel events.
function createPrints({full,queue,cap,set,number,smooth}){
  const canHover=matchMedia('(hover:hover) and (pointer:fine)')
  class Spring {
    constructor(stiffness=170,damping=20){
      this.k=stiffness
      this.c=damping
      this.clear()
    }
    clear(){ this.target=this.value=this.velocity=0 }
    step(dt){
      while(dt>1e-9){
        const h=Math.min(dt,1/240)
        this.velocity+=(this.k*(this.target-this.value)-this.c*this.velocity)*h
        this.value+=this.velocity*h
        dt-=h
      }
      if(Math.abs(this.velocity)<.002 && Math.abs(this.target-this.value)<.002){
        this.value=this.target
        this.velocity=0
        return false
      }
      return true
    }
  }
  const moving=new Set(), models=new Map()
  const visibility=new IntersectionObserver(entries=>{
    for(const entry of entries)if(!entry.isIntersecting)models.get(entry.target).reset()
  },{rootMargin:'48px'})
  for(const root of document.querySelectorAll('.project>a:first-child,.tile,.event-strip a')){
    const face=root.querySelector('.crop,span')||root
    root.classList.add('pp')
    face.classList.add('pp-face')
    const x=new Spring(),y=new Spring(),light=new Spring(),pressure=new Spring(320,32)
    const springs=[x,y,light,pressure]
    const draw=()=>{
      set(face,'pp-x',number(x.value))
      set(face,'pp-y',number(y.value))
      set(face,'pp-light',number(light.value))
      set(face,'pp-press',number(pressure.value))
    }
    const model={
      reset(){
        if(!springs.some(s=>s.value||s.target||s.velocity))return
        springs.forEach(s=>s.clear())
        draw()
        moving.delete(model)
      },
      update(dt){
        const active=springs.map(s=>s.step(dt)).some(Boolean)
        draw()
        if(!active)moving.delete(model)
      }
    }
    models.set(root,model)
    visibility.observe(root)
    const wake=()=>{moving.add(model);queue()}
    const leave=()=>{springs.forEach(s=>s.target=0);wake()}
    root.addEventListener('pointermove',event=>{
      if(!full()||event.pointerType!=='mouse'||!canHover.matches||root.closest('.index'))return
      const rect=face.getBoundingClientRect()
      x.target=cap((event.clientX-rect.left)/rect.width)*2-1
      y.target=cap((event.clientY-rect.top)/rect.height)*2-1
      light.target=1
      wake()
    })
    root.addEventListener('pointerdown',e=>{
      if(full()&&e.button===0){pressure.target=1;wake()}
    })
    root.addEventListener('pointerup',()=>{pressure.target=0;wake()})
    root.addEventListener('pointerleave',leave)
    root.addEventListener('pointercancel',leave)
    root.addEventListener('blur',leave)
  }
  function reset(){models.forEach(model=>model.reset())}
  window.addEventListener('blur',reset)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();else queue()})
  const stage=document.querySelector('.selection')
  const reel=stage && createEventReel(stage)
  function createEventReel(stage){
    const pin=stage.querySelector('.ev-pin')
    const track=stage.querySelector('.folio')
    const cards=[...track.children], last=cards.length-1
    const [prev,next]=stage.querySelectorAll('.ev-controls button')
    const count=stage.querySelector('.ev-index')
    const roomy=matchMedia('screen and (min-height:560px) and (min-width:320px)')
    let enabled=false,selected=-1,drag=null,suppress=false,destination=null,previous=''
    function mode(){
      const active=full()&&roomy.matches
      if(enabled===active)return
      enabled=active
      stage.classList.toggle('ev-running',enabled)
      selected=-1
      previous=''
      destination=drag=null
      track.classList.remove('ev-held')
      if(!enabled) {
        stage.style.removeProperty('--ev-progress')
        track.style.removeProperty('transform')
        cards.forEach(c=>{
          c.classList.remove('ev-edge')
          for(const k of ['ev-off','ev-away','ev-label'])c.style.removeProperty('--'+k)
        })
      }
      queue()
    }
    mode()
    roomy.addEventListener('change',mode)

    // The end prints sit against the page margin. In the middle the leading
    // print crosses the optical centre and the two neighbours tip away.
    function measure(){
      if(!enabled)return
      const rect=stage.getBoundingClientRect()
      const length=rect.height-pin.offsetHeight
      const step=cards[1].offsetLeft-cards[0].offsetLeft
      const travel=Math.max(1,last*step+cards[0].offsetWidth-track.clientWidth)
      return {top:rect.top,length,travel,start:rect.top+scrollY,step,
        width:cards[0].offsetWidth,margin:track.offsetLeft,screen:rect.width}
    }
    const clampIndex=i=>Math.min(last,Math.max(0,i))
    function go(i,instant=false){
      const bounds=measure()
      if(!bounds)return
      destination=clampIndex(i)
      const top=bounds.start+(destination/last)*bounds.length
      window.scrollTo({top,behavior:instant?'instant':'smooth'})
      queue()
    }
    function render(bounds,offset){
      if(!bounds)return
      const {top,length,travel,width,step,margin,screen}=bounds
      const progress=cap((-top-(drag?0:offset))/Math.max(1,length))
      // Linger briefly at each photograph without snapping the page scroll.
      const linear=progress*last
      const fraction=linear%1
      const current=linear+.78*(smooth(fraction)-fraction)
      const shift=current/last*travel
      if(destination!==null&&Math.abs(current-destination)<.006)destination=null
      const state=[number(shift),width,step,margin,screen].join('/')
      if(state===previous)return
      previous=state
      const nearest=Math.round(current)
      if(nearest!==selected){
        selected=nearest
        count.textContent=String(selected+1).padStart(2,'0')
      }
      const ends=[current<.01,current>last-.01]
      ;[prev,next].forEach((button,i)=>{
        if(button.getAttribute('aria-disabled')!==String(ends[i]))button.setAttribute('aria-disabled',ends[i])
      })
      set(stage,'ev-progress',number(progress))
      track.style.transform='translate3d('+number(-shift)+'px,0,0)'
      cards.forEach((card,i)=>{
        const d=Math.max(-1,Math.min(1,i-current))
        const left=margin+step*i-shift
        const edge=Math.min(left,screen-left-width)
        const label=smooth(cap(1+edge/(width*.16)))
        set(card,'ev-label',number(label))
        card.classList.toggle('ev-edge',label<.15)
        set(card,'ev-off',number(d))
        set(card,'ev-away',number(smooth(Math.abs(d))))
      })
    }
    function advance(dir){
      const base=destination??selected
      if(base+dir>=0 && base+dir<=last)go(base+dir)
    }
    prev.onclick=()=>advance(-1)
    next.onclick=()=>advance(1)
    stage.addEventListener('keydown',e=>{
      if(!enabled||e.altKey||e.ctrlKey||e.metaKey)return
      const i=cards.indexOf(e.target.closest('.project'))
      const base=i<0?selected:i
      const target={ArrowLeft:base-1,ArrowRight:base+1,Home:0,End:last}[e.key]
      if(target===undefined)return
      e.preventDefault()
      const dest=clampIndex(target)
      if(i>=0)cards[dest].querySelector('a').focus({preventScroll:true})
      go(dest)
    })
    track.addEventListener('focusin',e=>{
      if(!enabled || !e.target.matches(':focus-visible'))return
      const index=cards.indexOf(e.target.closest('.project'))
      if(index>=0 && (index!==selected || Math.abs(stage.getBoundingClientRect().top)>innerHeight*.32))go(index,true)
    })
    // Only an intentional horizontal drag takes control. Vertical pans and
    // pinch zoom stay with the browser, including over the photographs.
    track.addEventListener('dragstart',e=>{if(enabled)e.preventDefault()})
    track.addEventListener('pointerdown',e=>{
      suppress=false
      if(!enabled||!e.isPrimary||e.button!==0||e.target.closest('button'))return
      const box=measure()
      if(box.top>innerHeight*.32||box.top+box.length < -innerHeight*.32)return
      destination=null
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,box,origin:cap(-box.top/box.length),held:false,samples:[]}
    })
    track.addEventListener('pointermove',e=>{
      if(!drag||e.pointerId!==drag.id)return
      const dx=e.clientX-drag.x
      if(!drag.held){
        if(Math.abs(e.clientY-drag.y)>Math.max(7,Math.abs(dx))){drag=null;return}
        if(Math.abs(dx)<7)return
        track.setPointerCapture(e.pointerId)
        track.classList.add('ev-held')
        drag.held=suppress=true
      }
      const {box,origin,samples}=drag
      samples.push([e.timeStamp,dx])
      while(samples.length>2 && e.timeStamp-samples[0][0]>100)samples.shift()
      window.scrollTo({top:box.start+cap(origin-dx/box.travel)*box.length,behavior:'instant'})
    })
    function release(e){
      if(!drag||e.pointerId!==drag.id)return
      const {held,samples,box}=drag
      drag=null
      if(!held)return
      track.classList.remove('ev-held')
      const [t0,x0]=samples[0], [t1,x1]=samples.at(-1)
      const speed=t1>t0&&e.timeStamp-t1<60 ? (x1-x0)*1000/(t1-t0) : 0
      const current=(scrollY-box.start)/box.length
      if(e.type==='pointerup')go(Math.round((current-speed*.16/box.travel)*last))
      setTimeout(()=>{suppress=false},250)
    }
    window.addEventListener('pointerup',release)
    window.addEventListener('pointercancel',release)
    window.addEventListener('blur',()=>{
      drag=destination=null
      track.classList.remove('ev-held')
    })
    window.addEventListener('wheel',()=>{destination=null},{passive:true})
    track.addEventListener('click',e=>{
      if(suppress && e.detail){e.preventDefault();e.stopPropagation()}
    },true)
    return {measure,render,mode,held:()=>drag?.held}
  }
  return {
    refresh(){if(!full())reset();reel?.mode()},
    measure:()=>reel?.measure(),
    direct:()=>reel?.held(),
    paint(bounds,offset,elapsed){
      reel?.render(bounds,offset)
      if(!full()||document.hidden)return
      const dt=Math.min(.05,Math.max(0,elapsed/1000))
      for(const model of moving)model.update(dt)
      if(moving.size)queue()
    }
  }
}
