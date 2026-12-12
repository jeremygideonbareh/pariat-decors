(() => {
'use strict'
const $ = (selector, parent=document) => parent.querySelector(selector)
const all = (selector, parent=document) => [...parent.querySelectorAll(selector)]
const root = document.documentElement
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const moving = () => !root.classList.contains('still')
const fullMotion = () => moving() && !reduced.matches
const delay = ms => new Promise(done => setTimeout(done,ms))
const motion = $('#motion')
const refreshMotion = () => {
  motion.textContent = 'Motion ' + (moving()?'on':'off')
  motion.setAttribute('aria-pressed', String(moving()))
  if (!moving()) root.classList.remove('opening','unfold')
}
motion.onclick = () => {
  root.classList.toggle('still')
  refreshMotion()
  try {localStorage.setItem('pariat.motion.v2',moving()?'on':'off')} catch {}
}
function readMotion(){
  try {root.classList.toggle('still',localStorage.getItem('pariat.motion.v2')==='off')}catch{}
  refreshMotion()
}
window.addEventListener('pageshow',event=>{if(event.persisted)readMotion()})
window.addEventListener('storage',event=>{if(event.key==='pariat.motion.v2')readMotion()})
reduced.addEventListener('change',refreshMotion)
refreshMotion()

const header = $('header')
const menu = $('.menu')
function setMenu(open){
  header.classList.toggle('menu-open',open)
  menu.setAttribute('aria-expanded',String(open))
  menu.setAttribute('aria-label',open?'Close menu':'Open menu')
  $('main').inert = $('footer').inert = open
  if (open) $('#nav a').focus({preventScroll:true})
}
menu.onclick = () => setMenu(!header.classList.contains('menu-open'))
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && header.classList.contains('menu-open')){
    setMenu(false)
    menu.focus()
  }
})
matchMedia('(min-width:768px)').addEventListener('change',()=>setMenu(false))
window.addEventListener('pageshow',()=>setMenu(false))

const hero = $('.hero')
if (hero) {
  const landscape = $('.panorama')
  let last = -1
  function revealLandscape(){
    const progress = Math.max(0,Math.min(1,(innerHeight-landscape.getBoundingClientRect().top)/(innerHeight*.75)))
    const open = fullMotion()?progress*progress*(3-2*progress):1
    if(open===last)return
    last=open
    const narrow=innerWidth<768
    landscape.style.setProperty('--side',(1-open)*(narrow?14:26)+'%')
    landscape.style.setProperty('--arch',(1-open)*46+'%')
    landscape.style.setProperty('--zoom',1+(1-open)*.18)
    landscape.style.setProperty('--visible',Math.max(0,open*4-3))
  }
  revealLandscape()
  motion.addEventListener('click',revealLandscape)
  const first = $('.frame img')
  const signature = $('.signature')
  if(root.classList.contains('opening')){
    function placeBloom(){
      const box = $('.hero-copy').getBoundingClientRect()
      signature.style.setProperty('--offset', (hero.clientHeight/2-box.top-signature.offsetHeight/2)+'px')
    }
    placeBloom()
    document.fonts.ready.then(placeBloom)
    const ready = Promise.all([first.decode().catch(()=>{}),document.fonts.ready,delay(1150)])
    Promise.race([ready,delay(2600)]).then(()=>{
      if(!root.classList.contains('opening')) return
      root.classList.replace('opening','unfold')
      setTimeout(()=>root.classList.remove('unfold'),3250)
    })
    const skip = () => root.classList.remove('opening','unfold')
    for(const event of ['pointerdown','keydown','wheel','touchstart']){
      window.addEventListener(event,skip,{once:true,passive:true})
    }
  }
  let scheduled=false
  function parallax(){
    if(scheduled) return
    scheduled=true
    requestAnimationFrame(()=>{
      scheduled=false
      const y=scrollY
      revealLandscape()
      if (y<=hero.clientHeight+120) hero.style.setProperty('--shift', (fullMotion()?y*.23:0)+'px')
    })
  }
  window.addEventListener('scroll',parallax,{passive:true})
  window.addEventListener('resize',parallax)
  reduced.addEventListener('change',parallax)
  motion.addEventListener('click',parallax)
  const frames=all('.frame')
  let current=0
  let wipe
  function changeScene(step){
    wipe?.cancel()
    frames.forEach(f=>f.classList.remove('leaving'))
    const old=frames[current]
    old.classList.replace('active','leaving')
    old.setAttribute('aria-hidden','true')
    current=(current+step+frames.length)%frames.length
    const next=frames[current]
    next.classList.add('active')
    next.setAttribute('aria-hidden','false')
    $('.counter span').textContent=String(current+1).padStart(2,'0')
    $('.counter').style.setProperty('--count', current*100+'%')
    $('#announcement').textContent=$('img',next).alt
    if(!moving()){old.classList.remove('leaving');return}
    if(reduced.matches){
      wipe=next.animate([{opacity:0},{opacity:1}],{duration:320})
      wipe.onfinish=()=>old.classList.remove('leaving')
      return
    }
    wipe=next.animate([
      {clipPath:step>0?'inset(0 0 0 100%)':'inset(0 100% 0 0)'},
      {clipPath:'inset(0 0 0 0)'}
    ],{duration:1100,easing:'cubic-bezier(.72,0,.18,1)'})
    wipe.onfinish=()=>old.classList.remove('leaving')
    $('img',next).animate([{transform:'scale(1.13)'},{transform:'scale(1.015)'}],{duration:1800,easing:'cubic-bezier(.2,.68,.18,1)'})
  }
  $('.next',hero).onclick=()=>changeScene(1)
  $('.prev',hero).onclick=()=>changeScene(-1)
  hero.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft') changeScene(e.key==='ArrowLeft'?-1:1)
  })
  swipe(hero,changeScene)
  setupSound()
}
function swipe(node,handler){
  let start
  node.addEventListener('touchstart',event=>{start=event.touches.length===1?event.touches[0]:null},{passive:true})
  node.addEventListener('touchend',event=>{
    if(!start)return
    const end=event.changedTouches[0],dx=start.clientX-end.clientX
    if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(start.clientY-end.clientY)*1.5) handler(Math.sign(dx))
    start=null
  },{passive:true})
}

// A short, slow score of overlapping notes. The audio context starts on demand.
function setupSound(){
  const button=$('.sound')
  const Audio=window.AudioContext||window.webkitAudioContext
  if(!Audio){button.hidden=true;return}
  let ctx,master,timer,stopTimer,measure=0,playing=false
  const phrases=[[50,57,64,66,73],[45,57,61,64,71],[47,54,62,66,69],[43,55,59,62,69],[50,57,62,66,76],[45,52,61,64,71],[40,52,59,62,66],[43,50,57,62,69]]
  function play(){
    const t=ctx.currentTime+.04
    phrases[measure++%phrases.length].forEach((note,i)=>{
      const at=t+[0,.14,.83,1.57,3.21][i]
      const osc=ctx.createOscillator(),env=ctx.createGain()
      osc.frequency.value=440*2**((note-69)/12)
      env.gain.setValueAtTime(.0001,at)
      env.gain.exponentialRampToValueAtTime(i<2?.12:.057,at+(i<2?1.5:.24))
      env.gain.exponentialRampToValueAtTime(.0001,at+8.8)
      osc.connect(env).connect(master)
      osc.start(at)
      osc.stop(at+9)
    })
  }
  function toggle(on){
    if(!ctx){
      ctx=new Audio()
      master=ctx.createGain()
      master.gain.value=0
      master.connect(ctx.destination)
    }
    clearTimeout(stopTimer)
    clearInterval(timer)
    playing=on
    if(on){
      ctx.resume()
      play()
      timer=setInterval(play,5300)
    } else stopTimer=setTimeout(()=>ctx.suspend(),650)
    master.gain.setTargetAtTime(on?.48:0,ctx.currentTime,.1)
    button.setAttribute('aria-pressed',String(on))
    button.lastChild.nodeValue=on?'Sound on':'Sound off'
  }
  button.onclick=()=>toggle(!playing)
  window.addEventListener('pagehide',()=>{if(playing)toggle(false)})
}

const serviceRows=all('.service')
function openService(row){
  const selected=$('button',row)
  const expand=selected.getAttribute('aria-expanded')!=='true'
  serviceRows.forEach(item=> $('button',item).setAttribute('aria-expanded',String(item===row && expand)))
  if(expand) all('[data-service]').forEach(image=>image.classList.toggle('active',image.dataset.service===row.id))
}
serviceRows.forEach(row=>{
  $('button',row).onclick=()=>openService(row)
  if(location.hash==='#'+row.id && $('button',row).getAttribute('aria-expanded')==='false') openService(row)
})
const savedKey='pariat.saved-projects.v1',draftKey='pariat.inquiry-draft.v1'
const read=key=>{try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
let saved=new Set(Array.isArray(read(savedKey))?read(savedKey):[])
const filters=$('.filters')
function filter(){
  if(!filters) return
  const term=$('[type=search]',filters).value.trim().toLowerCase()
  const type=$('select',filters).value
  let count=0
  all('.project').forEach(card=>{
    const keep=(!type||type===card.dataset.type) && (!$('#saved').checked || saved.has($('[data-save]',card).dataset.save)) && $('.caption',card).textContent.toLowerCase().includes(term)
    card.hidden=!keep
    if(keep) count++
  })
  $('.empty').hidden=!!count
}
function sync(){
  all('[data-save]').forEach(btn=>{
    const checked=saved.has(btn.dataset.save)
    btn.setAttribute('aria-pressed',String(checked))
    btn.title=checked?'Remove from saved projects':'Save project'
    $('span',btn).textContent=checked?'Saved':'Save project'
  })
  filter()
}
sync()
all('[data-save]').forEach(btn=>btn.onclick=()=>{
  const id=btn.dataset.save
  saved.has(id)?saved.delete(id):saved.add(id)
  try{localStorage.setItem(savedKey,JSON.stringify([...saved]))}catch{
    alert('This browser cannot save projects. Allow site storage to keep your choices.')
    saved.has(id)?saved.delete(id):saved.add(id)
  }
  sync()
  if(fullMotion()) $('svg',btn).animate([{scale:'1'},{scale:'1.28'},{scale:'1'}],{duration:320})
})
if(filters){
  filters.addEventListener('input',filter)
  $('.reset').onclick=()=>{
    $('input',filters).value=$('select',filters).value=''
    $('#saved').checked=false
    filter()
  }
  const modes=all('.layouts button')
  modes.forEach((btn,i)=>btn.onclick=()=>{
    modes.forEach(other=>other.setAttribute('aria-pressed',String(other===btn)))
    $('.collection').classList.toggle('index',!!i)
    if(fullMotion()) $('.collection').animate([{opacity:.35,translate:'0 12px'},{opacity:1,translate:'none'}],{duration:480})
  })
}

async function copy(text,success){
  try{await navigator.clipboard.writeText(text);$('.status').textContent=success}
  catch{
    const field=document.createElement('textarea')
    field.value=text
    field.readOnly=true
    field.setAttribute('aria-label','Select and copy')
    $('.status').replaceChildren('Select and copy this text ',field)
    field.select()
  }
}
if($('#copy')) $('#copy').onclick=()=>copy(location.protocol==='file:'?'https://jeremygideonbareh.github.io/pariat-decors/work/'+$('[data-save]').dataset.save+'/':location.href,'Project link copied.')
const dialog=$('dialog')
if(dialog){
  const images=all('.zoom img')
  let i=0
  function show(step){
    i=(i+step+images.length)%images.length
    const img=$('img',dialog)
    img.src=images[i].src
    img.alt=images[i].alt
    if(fullMotion()) img.animate([{opacity:.3,scale:'.98'},{opacity:1,scale:'1'}],{duration:440})
  }
  images.forEach((img,index)=>img.parentElement.onclick=()=>{
    i=index
    show(0)
    dialog.showModal()
  })
  $('.close',dialog).onclick=()=>dialog.close()
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
  $('.prev',dialog).onclick=()=>show(-1)
  $('.next',dialog).onclick=()=>show(1)
  if(images.length<2){$('.prev',dialog).hidden=$('.next',dialog).hidden=true}
  else{
    dialog.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft')show(e.key==='ArrowRight'?1:-1)}
    swipe(dialog,show)
  }
}
const form=$('form')
let updateSaved
if(form){
  const f=form.elements,status=$('.status'),forget=$('#forget')
  const names=['occasion','service','place','guests','eventDate','notes']
  const refs=all('[name=inspiration]')
  const draft=read(draftKey)
  function compose(){
    const parts=['Hello Pariat Decors, I’d like to enquire about '+(f.occasion.value?'a'+(/^[aeiou]/i.test(f.occasion.value)?'n ':' ')+f.occasion.value.toLowerCase():'an event')+'.']
    if(f.service.value)parts.push('I’m interested in '+f.service.selectedOptions[0].textContent.toLowerCase()+'.')
    if(f.eventDate.value)parts.push('Preferred date: '+new Date(f.eventDate.value+'T00:00:00').toLocaleDateString('en-IN',{dateStyle:'long'}))
    if(f.place.value.trim())parts.push('Venue: '+f.place.value.trim())
    if(f.guests.value)parts.push('Estimated guests: '+f.guests.value)
    if(f.notes.value.trim())parts.push(f.notes.value.trim())
    const chosen=refs.filter(input=>saved.has(input.value)&&input.checked).map(input=>input.parentElement.textContent.trim())
    if(chosen.length)parts.push('I liked these projects: '+chosen.join(', ')+'.')
    parts.push('Could you share your availability and an estimate?')
    f.message.value=parts.join('\n')
    status.textContent=''
  }
  updateSaved=()=>{
    refs.forEach(input=>input.parentElement.hidden=!saved.has(input.value))
    $('fieldset').hidden=refs.every(input=>input.parentElement.hidden)
    compose()
  }
  if(draft){
    names.forEach(name=>{if(typeof draft[name]==='string')f[name].value=draft[name]})
    refs.forEach(input=>input.checked=!draft.excluded?.includes(input.value))
    forget.hidden=false
  }
  const service=new URLSearchParams(location.search).get('service')
  if(['decor','planning','catering'].includes(service))f.service.value=service
  updateSaved()
  if(draft) status.textContent='Draft restored from this device.'
  form.oninput=compose
  form.onsubmit=e=>{e.preventDefault();copy(f.message.value,'Enquiry copied. Paste it into a message to @pariatdecors.')}
  $('#save-draft').onclick=()=>{
    if(!form.reportValidity())return
    const values=Object.fromEntries(names.map(name=>[name,f[name].value]))
    values.excluded=refs.filter(input=>saved.has(input.value)&&!input.checked).map(input=>input.value)
    try{localStorage.setItem(draftKey,JSON.stringify(values));forget.hidden=false;status.textContent='Draft saved on this device.'}
    catch{status.textContent='Storage is unavailable. Download the text to save a copy.'}
  }
  forget.onclick=()=>{
    try{localStorage.removeItem(draftKey);forget.hidden=true;status.textContent='Saved draft deleted.'}catch{status.textContent='Storage is unavailable.'}
  }
  $('#download').onclick=()=>{
    if(!form.reportValidity())return
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([f.message.value],{type:'text/plain;charset=utf-8'}))
    a.download='Pariat-Decors-enquiry.txt'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1500)
  }
}
function reloadSaved(){
  const items=read(savedKey)
  saved=new Set(Array.isArray(items)?items:[])
  sync()
  updateSaved?.()
}
window.addEventListener('pageshow',e=>{if(e.persisted) reloadSaved()})
window.addEventListener('storage',e=>{if(!e.key||e.key===savedKey)reloadSaved()})

if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting) continue
      target.classList.add('seen')
      observer.unobserve(target)
    }
  },{rootMargin:'0px 0px -4% 0px'})
  all('[data-rise]').forEach(item=>{
    if(item.getBoundingClientRect().bottom<0)item.classList.add('seen')
    else observer.observe(item)
  })
  root.classList.add('ready')
}
})()
