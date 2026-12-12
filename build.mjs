import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const base = path.dirname(fileURLToPath(import.meta.url))
const flower = fs.readFileSync(path.join(base,'assets/flower.svg'),'utf8').replace(/<path /g,'<path pathLength="1" ')
const ig='https://www.instagram.com/pariatdecors/'
const album=JSON.parse(fs.readFileSync(path.join(base,'gallery.json'),'utf8'))
const getShot=id=>album.find(item=>item.id===id)
const thumb=image=>image.file.replace('.webp','-sm.webp')
const related=id=>album.filter(image=>image.event===id)
const distant=' target="_blank" rel="noopener noreferrer"'
const arrow=(angle=-45)=>`<svg class="arrow" aria-hidden="true" viewBox="0 0 26 26" style="--rotate:${angle}deg"><path d="M2 13H24M15 4L24 13L15 22" stroke="currentColor" stroke-width="1.35" fill="none"/></svg>`
const bookmark='<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path d="M5 3H19V21L12 16L5 21Z" stroke="currentColor" stroke-width="1.4"/></svg>'
const projects=[
 {id:'pratik-and-shalini',title:'Pratik & Shalini',type:'Engagement',location:'Shillong',img:'pratik-shalini-engagement.webp',alt:'Pratik and Shalini raising their joined hands against a backdrop of white flowers',link:ig+'p/DfTwQQlCYl5/',text:'Two banks of white flowers framed the hills behind Pratik and Shalini. At the signing table, small clusters of the same blooms sat against white lace.',photos:[['engagement-setting.webp','Pratik and Shalini between white flowers overlooking the hills'],['engagement-rings.webp','The exchange of rings'],['engagement-table.webp','Lace and flowers at the engagement table']]},
 {id:'lamsuk-and-dawanmi',title:'Lamsuk & Dawanmi',type:'Wedding',location:'Jowai',img:'lamsuk-dawanmi-wedding.webp',alt:'Wedding welcome sign with soft drapes and trailing greenery',link:ig+'reel/DHiTJbSpezS/',text:'On 22 March 2025, guests arriving in Jowai found the couple’s initials beneath a spray of fresh greenery. Inside, we designed the wedding backdrop and lighting.',video:'bows.jpg'},
 {id:'engagement-florals',title:'An engagement in bloom',type:'Engagement',location:'Floral décor',img:'roses.jpg',alt:'Blush roses cascading over ivory drapery',link:ig+'p/De42g2lS3IH/',text:'A sweep of pink roses curved across the drapes above the engagement table. A smaller arrangement at floor level followed the edge of the lace.',photos:[['engagement-floral-detail.webp','The full floral backdrop and table']]},
 {id:'wedding-at-the-oak',title:'A wedding at The Oak',type:'Wedding',location:'Shillong',img:'oak.jpg',alt:'G and P dancing under strings of lights at The Oak',link:'https://www.instagram.com/theoak_shillong_/reel/DgkTugBSHb3/',text:'G and P held their wedding reception at The Oak Banquet Hall in Shillong. The venue captured their first dance under the lights in a short film.',video:'oak.jpg'},
 {id:'nit-meghalaya-convocation',title:'NIT Meghalaya’s 8th Convocation',type:'Institutional',location:'Laitumkhrah',text:'For its eighth convocation on 1 October 2021, NIT Meghalaya held an online ceremony at the Bijni Complex in Shillong. We furnished and decorated the auditorium and provided lighting and sound.',link:'https://nitm.ac.in/convocation2021/index.html'}
]
function feature(id,title,type,location,text,photos=[]){
 const image=getShot(id)
 return {id:image.event,title,type,location,img:image.file,alt:image.alt,text,link:image.source,reel:image.reel,photos:photos.length?photos.map(key=>[getShot(key).file,getShot(key).alt]):null}
}
projects.splice(1,0,
 feature(29,'Tracy & Marvin','Wedding','Nohsngithiang','The welcome sign greeted guests at the entrance. Inside, strands of lights followed the folds of the canopy and formed a bright backdrop for the couple’s portraits.',[25,23,28]),
 feature(36,'Meban & Lapyn','Wedding','Pandal décor','Layers of fabric gathered into circles around the chandeliers. Rows of white chairs led the eye to the far end of the pandal.'))
projects.splice(4,0,feature(31,'Ezra & Dawn','Wedding','Church & home','A white runner marked the centre of the church. Small arrangements of flowers and greenery traced the aisle from the entrance to the altar. The celebration continued at the bride’s home.'))
projects.splice(-1,0,feature(39,'A church wedding','Wedding','Ceremony','The twin towers and tall windows of the church rise above the steps. Watch the ceremony in the film Pariat shared for @corriheheh and @joeljames.'))
const oak=projects.find(p=>p.id==='wedding-at-the-oak')
Object.assign(oak,{title:'Garry & Phinda',img:getShot(35).file,alt:getShot(35).alt,link:getShot(35).source,video:null,reel:true,photos:[37,38].map(i=>[getShot(i).file,getShot(i).alt]),text:'At The Oak Banquet Hall, strands of lights stretched above the dance floor. Garry and Phinda stepped into a low cloud of mist for their first dance.'})
const eventFor=shot=>projects.find(event=>event.id===shot.event)
const services=[
 ['planning','Event Planning','From the first guest’s arrival to the last toast, we plan the timing and layout around your venue and guest list.','engagement-rings.webp','Pratik and Shalini exchanging rings'],
 ['decor','Pandal & Décor','We design the pandal, lighting and floral arrangements to suit the setting, from a garden aisle to a banquet hall.','roses.jpg','A cascade of pink and white flowers'],
 ['catering','Catering','Tell us who’s coming and how you’d like to serve the meal. We’ll help you plan the menu, portions and dietary options.','dinner.webp','An imagined outdoor dinner beneath paper lanterns']
]
let root=''
const link=(url,label,extra='')=>`<a class="line-link" href="${url}" ${extra}>${label}${arrow()}</a>`
const sizes={'bows.jpg':[360,640],'oak.jpg':[360,640],'engagement-setting.webp':[1496,992],'engagement-rings.webp':[940,1590],'engagement-table.webp':[1280,918],'engagement-floral-detail.webp':[900,900]}
for(const image of album){sizes[image.file]=sizes[thumb(image)]=[image.w,image.h]}
const photo=(src,alt,opts='loading="lazy"')=>`<img src="${root}assets/${src}" alt="${alt}" ${sizes[src]?`width="${sizes[src][0]}" height="${sizes[src][1]}"`:''} ${opts}>`
const save=p=>`<button data-save="${p.id}" aria-label="Save ${p.title}" title="Save project" aria-pressed="false">${bookmark}<span>Save project</span></button>`
function page(slug,title,desc,content){
 root='../'.repeat(slug.split('/').filter(Boolean).length)
 const links=['work','gallery','services','about'].map(x=>`<a ${slug.startsWith(x)?'aria-current="page"':''} href="${root+x}/index.html">${x==='work'?'Events':x[0].toUpperCase()+x.slice(1)}</a>`).join('')
 const home=!slug, inquiry=slug==='inquiry'
 const html=`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#17271f">
<style>html.opening{background:#14271f}.passage{display:none}</style>
<title>${home?'Pariat Decors | Event Planning & Décor in Shillong':title+' | Pariat Decors'}</title>
<meta name="description" content="${desc}">
<link rel="icon" href="${root}assets/monogram.svg">
${home?'<link rel="preload" as="image" href="assets/garden.webp" fetchpriority="high">':''}
<script>
const el=document.documentElement
el.classList.add('js')
try{
 if(localStorage.getItem('pariat.motion.v2')==='off') el.classList.add('still')
 if(localStorage.getItem('pariat.motion.v2')==='full') el.classList.add('explicit-motion')
}catch{}
el.classList.toggle('gentle',matchMedia('(prefers-reduced-motion:reduce)').matches&&!el.classList.contains('explicit-motion'))
if(!el.classList.contains('still')){
 el.classList.add('opening')
 window.openingGuard=setTimeout(()=>el.classList.remove('opening'),4000)
}
</script>
<link href="${root}vendor/lenis.css" rel="stylesheet">
<link href="${root}style.css?v=6" rel="stylesheet">
<link href="${root}gallery.css?v=6" rel="stylesheet">
<link href="${root}motion.css?v=6" rel="stylesheet">
<link href="${root}prints.css?v=6" rel="stylesheet">
<link href="${root}cinema.css?v=6" rel="stylesheet">
<script src="${root}vendor/gsap.min.js" defer></script>
<script src="${root}vendor/ScrollTrigger.min.js" defer></script>
<script src="${root}vendor/lenis.min.js" defer></script>
<script src="${root}site.js?v=6" defer></script>
<script src="${root}prints.js?v=6" defer></script>
<script src="${root}scroll.js?v=6" defer></script>
<script src="${root}gallery.js?v=6" defer></script>
<script src="${root}cinema.js?v=6" defer></script>
</head>
<body id="top" class="${home?'home':'inner'}">
<div class="passage" aria-hidden="true">
  <div class="curtain"><i></i><i></i><i></i><i></i><i></i><i></i></div>
  <div class="seal">
    <svg viewBox="0 0 150 164" fill="none" class="seal-ring">
      <ellipse pathLength="1" cx="75" cy="82" rx="63" ry="78"/>
      <ellipse pathLength="1" cx="75" cy="82" rx="59" ry="74"/>
      <path d="M75 15l2 6-2 6-2-6zM75 137l2 6-2 6-2-6z" fill="currentColor"/>
    </svg>
    ${branch}${flower}${branch}
    <strong>Pariat <em>Decors</em></strong>
  </div>
</div>
<a href="#main" class="skip">Skip to content</a>
<button id="enable-motion" hidden>Enable full motion</button>
<header>
<a class="brand" href="${root}index.html" aria-label="Pariat Decors home">${photo('monogram.svg','','')}</a>
<nav aria-label="Main" id="nav">${links}</nav>
<a class="enquire pill" href="${root}inquiry/index.html" ${inquiry?'aria-current="page"':''}>Enquire ${arrow()}</a>
<button class="menu" aria-label="Open menu" aria-controls="nav" aria-expanded="false"><i></i><i></i></button>
</header>
<main id="main" tabindex="-1">${content()}</main>
${home||slug==='gallery'?viewer():''}
<footer>
<div class="closing${inquiry?' contact':''}">
<div class="flourish">${branch}${flower}${branch}</div>
${inquiry?'<h2>Reach the <em>studio.</em></h2>':`<h2>Tell us about <em>your day.</em></h2><a href="${root}inquiry/index.html" class="pill">Enquire ${arrow()}</a>`}
</div>
<div class="footline"><a class="wordmark" href="${root}index.html">${photo('pariat-decors-logo.svg','Pariat Decors')}</a>
<div><a href="tel:+919863022551">+91 98630 22551</a><a href="${ig}"${distant}>@pariatdecors ${arrow()}</a></div>
<nav aria-label="Footer">${links}<a href="${root}inquiry/index.html">Enquire</a></nav></div>
<div class="footbase"><span>© Pariat Decors</span><button id="motion">Motion on</button><a href="#top">Back to top ${arrow(-90)}</a></div>
</footer>
</body></html>`
 fs.mkdirSync(path.join(base,slug),{recursive:true})
 fs.writeFileSync(path.join(base,slug,'index.html'),html)
}
const branch=`<svg class="branch" viewBox="0 0 320 84" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
<path pathLength="1" d="M0 63C61 1 94 69 155 48S243 19 317 53M23 44Q62 26 94 49M133 53Q163 44 184 19M213 33Q245 24 259 10M170 44C198 37 212 64 254 51M57 36Q87 14 120 36"/>
<path pathLength="1" d="M40 38Q48 14 67 13Q56 32 40 38ZM60 36Q71 41 82 61Q65 57 60 36ZM83 28Q97 16 106 20Q95 29 83 28ZM103 50Q133 67 146 56Q122 54 103 50ZM155 43Q153 25 161 16Q166 31 155 43ZM181 23Q182 11 202 5Q197 18 181 23ZM212 33Q212 14 227 7Q226 24 212 33ZM203 48Q209 66 232 70Q226 53 203 48ZM237 54Q257 60 275 42Q258 43 237 54ZM247 36Q266 19 291 31Q263 31 247 36Z"/>
<path pathLength="1" d="M16 50Q36 42 53 58Q32 61 16 50ZM125 53Q133 33 120 21Q113 39 125 53ZM174 42Q192 38 203 63Q186 55 174 42ZM94 49Q113 42 107 36T94 49ZM278 41Q298 42 285 62Q286 49 278 41Z"/>
</svg>`
function hero(){
 return `<div class="overture"><section class="hero" aria-label="Pariat Decors">
<div class="scenery">
${[['garden.webp','Garden ceremony concept with flowing drapery and a white flower arch'],['engagement-table.webp','Pratik and Shalini’s engagement table in Shillong'],['dinner.webp','Woodland dinner concept with lanterns and flowers']].map(([src,alt],i)=>`<div class="frame ${i?'':'active'}" aria-hidden="${!!i}">${photo(src,alt,i?'fetchpriority="low"':'fetchpriority="high"')}</div>`).join('')}
</div>
<div class="hero-copy">
<div class="signature">${flower}</div>
<h1 aria-label="Pariat Decors"><span aria-hidden="true">Pariat</span> <em aria-hidden="true">Decors</em></h1>
<p>Event planning & décor <i></i> Shillong, India</p>
</div>
<div class="hero-base">
<button class="sound" aria-pressed="false"><span aria-hidden="true">${[5,11,17,8,14,19,11,5].map((h,i)=>`<i style="height:${h}px;animation-delay:-${i*.21}s"></i>`).join('')}</span>Sound off</button>
<a class="scroll" href="#featured">Scroll to explore ${arrow(90)}</a>
<div class="controls"><div class="counter" aria-hidden="true"><span>01</span><i></i>03</div>
<button class="round prev" aria-label="Previous photograph">${arrow(180)}</button>
<button class="round next" aria-label="Next photograph">${arrow(0)}</button></div>
<span class="sr" id="announcement" aria-live="polite"></span>
</div>
<div class="passage-prints" aria-hidden="true">
${[4,7,8,16].map(id=>`<div class="air-print">${photo(thumb(getShot(id)),'','decoding="sync"')}</div>`).join('')}
<div class="centre-print">${photo(getShot(15).file,'','decoding="sync"')}</div>
</div>
<a class="hero-event" href="work/pratik-and-shalini/index.html" hidden><small>Engagement &nbsp; / &nbsp; Shillong</small><span>Pratik &amp; <em>Shalini</em> ${arrow()}</span></a>
</section></div>`
}
function card(p,i,archive=false){
 const shots=related(p.id)
 const cover=album.find(s=>s.file===p.img)
 return `<article class="project ${!p.img?'note':''}" data-type="${p.type}" data-id="${p.id}">
<a href="${root}work/${p.id}/index.html">
<div class="crop" style="view-transition-name:photo-${p.id}">${p.img?photo(cover?thumb(cover):p.img,p.alt,archive&&i<3?'':'loading="lazy"'):'<div class="print" aria-hidden="true"><small>NIT Meghalaya</small><b>VIII</b><small>Convocation 2021</small></div>'}${shots.length>1?photo(thumb(shots.find(s=>s.file!==p.img&&s.id!==1)),'','class="alternate" loading="lazy"'):''}<span class="view">${arrow()}</span></div>
<div class="caption"><small>${p.type} / ${p.location}</small><h3>${p.title}</h3></div></a>${save(p)}${archive&&shots.length?`<a class="browse" href="${root}gallery/index.html?event=${p.id}">View ${shots.length} ${shots.length===1?'image':'images'} ${arrow()}</a>`:''}</article>`
}
function serviceList(full){
 return `<div class="service-story"><section class="services ${full?'full':''}">
<div class="changing">${services.map(([id,name,txt,img,alt],i)=>photo(img,alt,`class="${i?'':'active'}" data-service="${id}"`)).join('')}</div>
<div class="offer">${full?'<h1>Our <em>services</em></h1>':'<h2>Our <em>services</em></h2>'}
${services.map(([id,name,txt],i)=>`<div class="service" id="${id}"><button aria-expanded="${!i}" aria-controls="${id}-text">${name}<i></i></button><div id="${id}-text"><div><p>${txt}</p>${link(root+'inquiry/index.html?service='+id,'Enquire')}</div></div></div>`).join('')}
</div></section></div>`
}
page('','Home','Wedding and event planning, pandal, décor and catering in Shillong, Meghalaya. Explore the work of Pariat Decors, established in 1998.',()=>hero()+`
<section id="featured" class="intro">
<small>Shillong, Meghalaya &nbsp; / &nbsp; Est. 1998</small>
<h2>From the arch at the end of the aisle to the flowers on your table, we design the spaces where you <em>celebrate.</em></h2>
${link('about/index.html','About the studio')}</section>
<section class="selection" id="events" aria-labelledby="events-title">
<div class="ev-pin">
<div class="ev-heading"><h2 id="events-title">Selected <em>events</em></h2>
${link('work/index.html','All events')}</div>
<div class="folio" id="event-prints">${[projects[0],{...projects[1],img:getShot(27).file,alt:getShot(27).alt},projects[2],projects[4],oak].map((p,i)=>card(p,i)).join('')}</div>
<div class="ev-controls">
<button class="round" aria-controls="event-prints" aria-label="Previous event">${arrow(180)}</button>
<span class="ev-index" aria-live="polite" aria-atomic="true">01</span><div class="ev-rule"></div><span>05</span>
<button class="round" aria-controls="event-prints" aria-label="Next event">${arrow(0)}</button>
</div>
</div></section>`+serviceList(false)+`
<section class="album-intro" id="photos">
<h2>Photo <em>gallery</em></h2>
<div class="fan">${[0,1,2,3,4].map(i=>`<button data-slot="${i}" style="--slot:${i-2};z-index:${3-Math.abs(i-2)}">${photo(thumb(album[i]),album[i].alt)}</button>`).join('')}</div>
<div class="fan-nav"><button class="round" aria-label="Previous set of images">${arrow(180)}</button>${link('gallery/index.html','Full gallery')}<button class="round" aria-label="Next set of images">${arrow(0)}</button></div>
</section>
<div class="portrait-stage">
<a class="panorama" href="work/pratik-and-shalini/index.html">
  <picture><source media="(max-width: 520px)" srcset="assets/engagement-setting-sm.webp">
  ${photo('engagement-setting.webp','Pratik and Shalini with the hills of Shillong behind them')}</picture>
  <div class="wing wing-left" aria-hidden="true">${photo(getShot(2).file,'','loading="lazy"')}</div>
  <div class="wing wing-right" aria-hidden="true">${photo(getShot(4).file,'','loading="lazy"')}</div>
  <span>Pratik & Shalini ${arrow()}</span>
</a></div>`)
page('services','Services','Explore planning, pandal and décor, and catering for your event in Meghalaya.',()=>serviceList(true))
page('about','About','Meet the Shillong event studio behind Pariat Decors, established in 1998.',()=>`
<section class="about"><div><small>Meghalaya, India</small><h1>In Shillong<br><em>since 1998.</em></h1>
<p>Our work often begins with a place. A clearing among the pines in Jowai. A terrace looking out over the hills of Shillong. A hall ready for a wedding dinner.</p><p>At Pariat Decors, we bring the plans for the day, the pandal, the flowers and the food together. Some families come to us for a single backdrop. Others ask us to plan the whole celebration.</p>${link(root+'services/index.html','Our services')}</div>
<figure><div class="landscape">${photo('engagement-setting.webp','The engagement of Pratik and Shalini in the hills of Shillong','')}</div><figcaption>Pratik & Shalini, Shillong</figcaption></figure></section>`)
function viewer(){
 return `<dialog class="viewer" aria-label="Photo gallery">
 <div class="viewer-head"><span class="position" aria-live="polite"></span><a class="event-name"></a><button class="close round" aria-label="Close gallery">×</button></div>
 <div class="stage"><button class="round back" aria-label="Previous image">${arrow(180)}</button><button class="inspect" aria-label="Zoom image" aria-pressed="false"><img alt=""></button><button class="round forward" aria-label="Next image">${arrow(0)}</button></div>
 <div class="credits"><a class="source"${distant}></a><button class="autoplay">Play slideshow</button></div>
 <div class="thumbnails" aria-label="Choose image"></div>
 </dialog><script type="application/json" id="album-data">${JSON.stringify(album.map(image=>({...image, title:eventFor(image).title})))}</script>`
}
page('gallery','Photo gallery','Explore photographs, ceremony details and films from Pariat Decors and collaborating photographers.',()=>`
<section class="wall">
<h1>Photo <em>gallery</em></h1>
<div class="gallery-bar">
<select id="by-event" aria-label="Filter photos by event"><option value="">All events</option>${projects.filter(p=>related(p.id).length).map(p=>`<option value="${p.id}">${p.title}</option>`).join('')}</select>
<span class="count" aria-live="polite"></span>
<div class="density"><button aria-pressed="true">Editorial</button><button aria-pressed="false">Grid</button></div>
<button class="play-all">Slideshow <svg width="12" height="14" viewBox="0 0 12 14" aria-hidden="true"><path d="M1 1L11 7L1 13Z" stroke="currentColor" fill="none"/></svg></button>
</div>
<div class="mosaic">${album.map((item,i)=>`<button class="tile" data-item="${item.id}" data-event="${item.event}" aria-label="Enlarge ${item.alt}"><span>${photo(thumb(item),item.alt,i<4?'':'loading="lazy"')}<i>${arrow()}</i></span><small>${eventFor(item).title}</small></button>`).join('')}</div>
</section>`)
page('work','Events','Browse weddings, engagements and institutional events in Shillong and Jowai. Save your favourite projects for an enquiry.',()=>`
<section class="archive">
<h1>Our <em>events</em></h1>
<div class="filters">
<input type="search" placeholder="Search projects" aria-label="Search projects">
<select aria-label="Occasion"><option value="">All occasions</option><option>Wedding</option><option>Engagement</option><option>Institutional</option></select>
<label><input type="checkbox" id="saved"> Saved only</label>
<button class="reset">Reset filters</button>
<div class="layouts"><button aria-pressed="true">Grid</button><button aria-pressed="false">Index</button></div>
</div>
<p class="empty" role="status" hidden>No matching projects. Try another search or reset the filters.</p>
<div class="collection">${projects.map((p,i)=>card(p,i,true)).join('')}</div>
${link(root+'inquiry/index.html','Plan with saved projects')}</section>`)
projects.forEach((p,i)=>page('work/'+p.id,p.title,p.text,()=>{
 const next=projects[(i+1)%projects.length]
 const filmed=p.video===p.img&&!!p.img
 const pictures=related(p.id)
 return `<section class="story"><div><a class="return" href="../index.html">${arrow(180)} All events</a>
<small>${p.type} / ${p.location}</small><h1>${p.title}</h1><p>${p.text}</p>
${link(p.link,p.video||p.reel?'Watch the reel':p.img?'Original Instagram post':'Convocation programme',distant)}
${pictures.length?link(root+'gallery/index.html?event='+p.id,'Event gallery'):''}
${!p.img?link('https://nitm.ac.in/nitmeghalaya/ckfinder/userfiles/files/Purchase%20Record%20FY%202021-22.pdf#page=3','Purchase record',distant):''}
<div class="actions">${save(p)}<button id="copy">Copy project link</button></div><p class="status" role="status"></p></div>
${!p.img?'<div class="print" aria-hidden="true"><small>NIT Meghalaya</small><b>VIII</b><small>Convocation 2021</small></div>':filmed?`<a class="portrait" href="${p.link}"${distant}>${photo(p.img,p.alt,'')}</a>`:`<button class="portrait zoom" style="view-transition-name:photo-${p.id}">${photo(p.img,p.alt,'')}</button>`}</section>
${p.photos||!filmed&&p.video?`<div class="story-grid">${p.video?`<a href="${p.link}"${distant}>${photo(p.video,'Play the wedding reel on Instagram')}</a>`:p.photos.map(([src,alt])=>`<button class="zoom">${photo(src,alt)}</button>`).join('')}</div>`:''}
${pictures.length>1?`<div class="event-strip">${pictures.slice(0,6).map(shot=>`<a href="${root}gallery/index.html?event=${p.id}&photo=${shot.id}">${photo(thumb(shot),shot.alt)}</a>`).join('')}</div>`:''}
<div class="next-project"><small>Next event</small><a href="../${next.id}/index.html">${next.title} ${arrow()}</a></div>
<dialog aria-label="Enlarged photo"><button class="close round" aria-label="Close image">×</button><img alt=""><button class="prev round" aria-label="Previous photograph">${arrow(180)}</button><button class="next round" aria-label="Next photograph">${arrow(0)}</button></dialog>`
}))
page('inquiry','Enquire','Prepare an event enquiry for Pariat Decors. Call the studio or send your brief on Instagram.',()=>`
<section class="inquiry">
<div><h1>Tell us about<br><em>your day.</em></h1>
<p>Share what you know so far. Call the studio or copy your message and send it to us on Instagram.</p>
${link('tel:+919863022551','+91 98630 22551')}${link(ig,'@pariatdecors',distant)}</div>
<form>
<label>Occasion<select name="occasion"><option value="">Select an occasion</option><option>Wedding</option><option>Engagement</option><option>Institutional event</option><option>Other celebration</option></select></label>
<label>Service<select name="service"><option value="">Choose a service</option>${services.map(([id,name])=>`<option value="${id}">${name}</option>`).join('')}</select></label>
<label>Venue or town<input name="place" placeholder="e.g. Shillong" maxlength="120"></label>
<label>Approximate guests<input type="number" min="1" name="guests" placeholder="Guest count"></label>
<label>Preferred date<input name="eventDate" type="date"></label>
<label>Other details<input name="notes" maxlength="600" placeholder="Colours, dietary needs…"></label>
<fieldset hidden><legend>Include saved projects</legend>${projects.map(p=>`<label><input type="checkbox" name="inspiration" value="${p.id}" checked> ${p.title}</label>`).join('')}</fieldset>
<label class="message">Your message<textarea rows="6" name="message" readonly></textarea></label>
<div class="form-buttons"><button class="pill" type="submit">Copy enquiry</button>${link(ig,'Open Instagram',distant)}</div>
<div class="form-buttons"><button type="button" id="save-draft">Save draft on device</button><button type="button" id="forget" hidden>Delete saved draft</button><button type="button" id="download">Download text</button></div>
<p class="status" role="status"></p></form></section>`)
