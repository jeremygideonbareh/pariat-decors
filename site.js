(() => {
'use strict'
const $ = (selector, parent=document) => parent.querySelector(selector)
const all = (selector, parent=document) => [...parent.querySelectorAll(selector)]
const root = document.documentElement
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const moving = () => !root.classList.contains('still')
const fullMotion = () => moving() && !root.classList.contains('gentle')
const delay = ms => new Promise(done => setTimeout(done,ms))
const motion = $('#motion')
const enableMotion = $('#enable-motion')
const refreshMotion = () => {
  root.classList.toggle('gentle',reduced.matches&&!root.classList.contains('explicit-motion'))
  motion.textContent = 'Motion ' + (!moving()?'off':fullMotion()?'on':'reduced')
  motion.setAttribute('aria-pressed', String(moving()))
  enableMotion.hidden=fullMotion()
  if (!moving()) root.classList.remove('opening','unfold')
  window.dispatchEvent(new Event('pariat:motion'))
}
enableMotion.onclick=()=>{
  root.classList.remove('still')
  root.classList.add('explicit-motion')
  try {localStorage.setItem('pariat.motion.v2','full')} catch {}
  refreshMotion()
  openPassage()
}
motion.onclick = () => {
  root.classList.toggle('still')
  root.classList.toggle('explicit-motion',moving()&&reduced.matches)
  refreshMotion()
  try {localStorage.setItem('pariat.motion.v2',moving()?(reduced.matches?'full':'on'):'off')} catch {}
}
function readMotion(){
  try {
    const value=localStorage.getItem('pariat.motion.v2')
    root.classList.toggle('still',value==='off')
    root.classList.toggle('explicit-motion',value==='full')
  }catch{}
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
// A single fixed opening works even when the browser restores a deep scroll position.
const passage = $('.passage')
let sequence = 0
function finishPassage(){
  sequence++
  clearTimeout(window.openingGuard)
  root.classList.remove('opening','unfold','quick','at-top')
  if (passage.parentElement !== document.body) document.body.prepend(passage)
  window.dispatchEvent(new Event('pariat:entered'))
}
async function openPassage(short=false){
  clearTimeout(window.openingGuard)
  if(!moving())return finishPassage()
  const run = ++sequence
  // Back navigation can restore a modal in the browser's top layer.
  const restoredDialog = $('dialog[open]')
  if(restoredDialog) restoredDialog.append(passage)
  else if(passage.parentElement !== document.body) document.body.prepend(passage)
  root.classList.remove('unfold','at-top')
  root.classList.toggle('quick',short)
  if(short){
    root.classList.remove('opening')
    void passage.offsetWidth
  }
  root.classList.add('opening')
  window.openingGuard=setTimeout(finishPassage,3800)
  const cover=hero?$('.frame.active img'):$('main img:not([loading="lazy"])')
  const hold = !fullMotion() ? 390 : short ? 470 : hero ? 1110 : 760
  const prepared = short ? Promise.resolve() : Promise.all([
    document.fonts.ready,
    cover?.decode?.().catch(()=>{})
  ])
  await Promise.all([delay(hold),Promise.race([prepared,delay(1600)])])
  if(run!==sequence || !moving())return
  root.classList.toggle('at-top',scrollY<12)
  root.classList.replace('opening','unfold')
  window.dispatchEvent(new Event('pariat:reveal'))
  await delay(!fullMotion()?330:short?840:hero?1830:1380)
  if(run===sequence)finishPassage()
}
openPassage()
window.addEventListener('pariat:explore',()=>openPassage(true))
window.addEventListener('pageshow', e=>{if(e.persisted)openPassage(true)})
window.addEventListener('pagehide',()=>{
  sequence++
  clearTimeout(window.openingGuard)
  root.classList.remove('opening','unfold','quick','at-top')
})
const sectionLink = hash => hash && hash!=='#main' && document.getElementById(hash.slice(1))
window.addEventListener('hashchange',()=>{if(sectionLink(location.hash)||!location.hash)openPassage(true)})
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]')
  if(a && a.hash===location.hash && sectionLink(a.hash) &&
    !e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.shiftKey)openPassage(true)
})
document.addEventListener('keydown', e=>{
  if((e.key==='Escape'||e.key==='Tab') && root.matches('.opening,.unfold'))finishPassage()
})
passage.addEventListener('click',finishPassage)
motion.addEventListener('click',()=>{if(!moving())finishPassage()})
if (hero) {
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
    if(!fullMotion()){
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
const dialog=$('dialog:not(.viewer)')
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
})()
