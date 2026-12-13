import katex from 'katex'
import {BookOpen,ArrowLeft,ArrowRight,Bookmark,Check,ChevronLeft,ChevronRight,ChevronDown,FileText,Play,Pause,RotateCcw,Maximize2,Minimize2,Search,X,Orbit,Box,ZoomIn,ZoomOut,Focus,SquarePen,CheckCircle2,Download,NotebookPen,Move3d,Shuffle,Expand,Menu,House} from 'lucide'
import {lessons} from './lessons'
import general from './general'
import projectile from './projectile'
import circular from './circular'
import {widgets} from './widgets'
const topics=['חוקי ניוטון ומערכות','זריקות','תנועה מעגלית']
const qs=[general,projectile,circular].flatMap((set,cat)=>set.map(q=>({...q,cat})))
const $=(s,base=document)=>base.querySelector(s)
const $$=(s,base=document)=>Array.from(base.querySelectorAll(s))
const main=$('main'),modal=$('dialog')
const icon=(i,size=19)=>`<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${i.map(([k,a])=>'<'+k+' '+Object.entries(a).map(([attr,v])=>attr+'="'+v+'"').join(' ')+'/>').join('')}</svg>`
const fmt=str=>str.replace(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g,(_,block,inline)=>{
 const m=katex.renderToString((block||inline).trim(),{displayMode:!!block,throwOnError:false,strict:'ignore'})
 return block?' <div class="equation" dir="ltr">'+m+'</div> ':'<bdi dir="ltr" class="formula">'+m+'</bdi>'
})
let state={read:[],done:[],stars:[],notes:{}}
try{Object.assign(state,JSON.parse(localStorage.getItem('physics-study-v1')))}catch{}
function save(){try{localStorage.setItem('physics-study-v1',JSON.stringify(state))}catch{toast('השמירה בדפדפן אינה זמינה')}}
function toggle(field,id){
 const had=state[field].includes(id)
 state[field]=had?state[field].filter(a=>a!==id):[...state[field],id]
 save();return !had
}
let toastTimer,cleanup,labPromise,current,category=-1,search='',filter='all'
function toast(str){const t=$('#toast');t.textContent=str;t.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('visible'),2300)}
const meta=q=>`בגרות ${q.id.slice(0,4)} · שאלה ${q.id.at(-1)}${q.id==='2010-2'?' · א׳–ג׳':''}`
const button=(i,label,action,cls='')=>`<button class="icon ${cls}" aria-label="${label}" title="${label}" ${action?'data-action="'+action+'"':''}>${icon(i)}</button>`
function mark(q){return `<button class="icon star" aria-label="שמירת שאלה" title="שמירת שאלה" data-star="${q.id}" aria-pressed="${state.stars.includes(q.id)}">${icon(Bookmark,20)}</button>`}
function navbar(view){
 const links=[['home','ראשי',House],['learn','סיכומי החומר',BookOpen],['practice','שאלות בגרות',NotebookPen],['saved','שמורות',Bookmark]]
 $('.top').innerHTML=`<a href="#home" class="brand"><img src="icon.svg" width="41" alt="">פיזיקה <span>י״א</span></a>
 <nav aria-label="ניווט ראשי">${links.map(([url,label,i])=>`<a href="#${url}" ${view===url?'aria-current="page"':''}>${icon(i,17)}${label}</a>`).join('')}</nav>
 <button class="btn outline sheet-btn" data-action="sheet">${icon(FileText,18)}דף הנוסחאות</button>`
}
function hero(){
 const used=state.last||'lesson/1'
 return `<section class="hero">
 <div class="copy"><div class="eyebrow"><i></i>הכנה למבחן בפיזיקה<span>·</span>כיתה י״א</div>
 <h1>מכניקה ניוטונית</h1>
 <p>חמישה נושאי לימוד, 30 שאלות בגרות עם פתרונות מלאים והדמיות תלת־ממד שאפשר לחקור.</p>
 <div class="actions"><a class="btn primary" href="#${used}">${state.last?'להמשך הלמידה':'להתחיל ללמוד'} ${icon(ArrowLeft,20)}</a><a class="btn ghost" href="#practice">${icon(NotebookPen,18)}תרגול בגרויות</a></div></div>
 <div class="arc" dir="ltr">
 <svg viewBox="0 0 600 340" role="img" aria-label="מסלול של כדור בזריקה משופעת. בשיא המהירות אופקית וכוח הכובד פונה מטה">
 <defs><marker id="end" orient="auto" markerWidth="7" markerHeight="7" refX="5" refY="3.5"><path d="M0,0 L6,3.5 0,7" fill="none" stroke="#b7d2c8" stroke-width="1.2"/></marker>
 <marker id="arrow" orient="auto" markerWidth="8" markerHeight="8" refX="6.5" refY="4"><path d="M0,0 L7,4 0,8 2,4 Z" fill="#e9fff1"/></marker>
 <marker id="gold" orient="auto" markerWidth="7" markerHeight="7" refX="6.5" refY="3.5"><path d="M0,0 L7,3.5 0,7 2,3.5 Z" fill="#ff9b67"/></marker></defs>
 <g fill="none" stroke="#b7d2c8" stroke-width="1.3"><path d="M62 285V37" marker-end="url(#end)"/><path d="M44 267H570" marker-end="url(#end)"/>
 ${Array.from({length:11},(_,i)=>`<path d="M${62+i*45} 263v8"/>`).join('')}
 ${[87,132,177,222].map(y=>`<path d="M58 ${y}h8"/>`).join('')}</g>
 <g font-family="Georgia,serif" font-size="21" font-style="italic" fill="#d6ede3"><text x="39" y="42">y</text><text x="573" y="290">x</text><text x="39" y="291">O</text>
 <path d="M62 267Q287 -93 512 267" stroke="#e4f7ef" stroke-width="2.35" stroke-linecap="round" stroke-dasharray="5 9" fill="none"/>
 <path d="M62 87H287V267" fill="none" stroke="#aed2c7" opacity=".56" stroke-dasharray="4 6"/>
 <path d="M62 267L139 144" fill="none" stroke="#e9fff1" stroke-width="2.5" marker-end="url(#arrow)"/>
 <path d="M121 267A59 59 0 0 0 93 217" fill="none" stroke="#ff9b67" stroke-width="2"/>
 <text x="90" y="146" fill="#fff" font-size="26">v₀</text><text x="126" y="237" fill="#ffb182" font-size="25">α</text>
 <g fill="#e3fbf0">${[0,.2,.33,.67,.8,.91,1].map(t=>`<circle cx="${62+450*t}" cy="${267-720*t*(1-t)}" r="${t===0||t===1?5.4:3.8}"/>`).join('')}</g>
 <g id="flight"><path id="vArrow" d="M287 87h121" stroke="#e9fff1" stroke-width="2.5" marker-end="url(#arrow)"/><text id="vx" x="421" y="94" font-size="25">vₓ</text>
 <path id="gArrow" d="M287 87v128" stroke="#ff9b67" stroke-width="2.5" marker-end="url(#gold)"/><text id="mg" x="301" y="211" fill="#ffb182" font-size="23">mg</text>
 <image id="ball" href="ball.png" x="231" y="31" width="112" height="112"/></g></g></svg>
 <button class="demo" data-action="flight" aria-label="הפעלת זריקה משופעת">${icon(Play,14)} <span>הפעלת הזריקה</span></button></div></section>`
}
let anim=0
function flight(){
 cancelAnimationFrame(anim)
 let begin=performance.now(),t=0
 const b=$('#ball'),v=$('#vArrow'),g=$('#gArrow'),vx=$('#vx'),mg=$('#mg')
 const frame=now=>{
  t=(now-begin)/3200
  const finished=t>1.15
  const u=Math.min(t,1),x=62+450*u,y=267-720*u*(1-u),a=1.6*(2*u-1),L=85
  b.setAttribute('transform',`translate(${x} ${y}) rotate(${(u-.5)*420}) scale(${.48}) translate(-287 -87)`)
  v.setAttribute('d',`M${x} ${y}l${L} ${L*a}`);g.setAttribute('d',`M${x} ${y}v${Math.min(94,313-y)}`)
  for(const [el,X,Y] of [[vx,x+L+8,y+L*a],[mg,x+10,Math.min(310,y+94)]]){el.setAttribute('x',X);el.setAttribute('y',Y)}
  vx.textContent='v'
  if(finished){renderHomeHero();return}
  anim=requestAnimationFrame(frame)
 }
 anim=requestAnimationFrame(frame)
}
function renderHomeHero(){const old=$('.hero');if(old)old.outerHTML=hero()}
function cards(){
 return `<div class="cards">${lessons.map((l,i)=>`<a class="topic tone${i}" href="#lesson/${i+1}"><div class="art"><img src="${i+1}.png" alt=""><span class="num">${state.read.includes(i+1)?icon(Check,18):'0'+(i+1)}</span></div><div class="cardinfo"><h3>${l.title}</h3><p>${l.sub}</p><div class="cardlink">${state.read.includes(i+1)?'לחזרה על הסיכום':'לסיכום'} ${icon(ArrowLeft,17)}</div></div></a>`).join('')}</div>`
}
function progress(field,n,word){
 const count=state[field].length
 return `<div class="progress"><span>${count} מתוך ${n} ${word}</span><meter min="0" max="${n}" value="${count}"></meter></div>`
}
function home(){
 main.innerHTML=hero()+`<section class="learn"><div class="sectionhd"><h2>נושאי הלימוד</h2>${progress('read',5,'הושלמו')}</div>${cards()}</section>
 <section class="practiceHome"><div class="sectionhd"><h2>תרגול בגרויות</h2><a href="#practice" class="more">לכל השאלות ${icon(ArrowLeft,18)}</a></div>
 <div class="categories">${topics.map((name,i)=>`<a href="#practice/${i}" class="category"><img src="${[2,4,5][i]}.png" alt=""><div><h3>${name}</h3><p>${qs.filter(q=>q.cat===i&&state.done.includes(q.id)).length} מתוך ${qs.filter(q=>q.cat===i).length} שאלות נפתרו</p></div>${icon(ChevronLeft,20)}</a>`).join('')}</div></section>`
}
function learn(){
 main.innerHTML=`<div class="pagehd"><h1>סיכומי החומר</h1>${progress('read',5,'הושלמו')}</div>
 <div class="guide">${lessons.map((l,i)=>`<section class="tone${i}">
 <div><a class="guideTitle" href="#lesson/${i+1}"><span class="gnum">${state.read.includes(i+1)?icon(CheckCircle2):'0'+(i+1)}</span><h2>${l.title}</h2>${icon(ArrowLeft,20)}</a>
 <div class="contents">${l.parts.map(([t],j)=>`<a href="#lesson/${i+1}/${j}">${icon(ChevronLeft,15)}${t}</a>`).join('')}</div></div>
 <a class="guidepic" href="#lesson/${i+1}" aria-label="לסיכום ${l.title}"><img src="${i+1}.png" alt=""></a></section>`).join('')}</div>`
}
function watchSections(n,j){
 const links=$$('.toc a'),sections=$$('.paper>section')
 const update=()=>{
  const cutoff=$('header').getBoundingClientRect().bottom+Math.min(150,window.innerHeight*.22)
  const index=Math.max(0,sections.findLastIndex(el=>el.getBoundingClientRect().top<=cutoff))
  links.forEach((a,i)=>i===index?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
 }
 const jump=i=>{sections[i]?.scrollIntoView({block:'start'});update()}
 links.forEach((a,i)=>a.onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return
  e.preventDefault()
  history.replaceState(null,'','#lesson/'+n+'/'+i)
  jump(i)
 })
 const resize=new ResizeObserver(update)
 resize.observe($('.paper'))
 window.addEventListener('scroll',update,{passive:true})
 update()
 if(j!==undefined)document.fonts.ready.then(()=>{if(sections[0].isConnected)jump(Number(j))})
 cleanup=()=>{window.removeEventListener('scroll',update);resize.disconnect()}
}

const crumb=(url,text,name)=>`<div class="crumb"><a href="#${url}">${text}</a>${icon(ChevronLeft,15)}${name}</div>`
function lesson(n,j){
 const l=lessons[n-1]
 if(!l)return learn()
 state.last='lesson/'+n;save()
 main.innerHTML=crumb('learn','סיכומי החומר',l.title)+`<div class="readlayout"><aside><div class="toc"><h3>${l.title}</h3>${l.parts.map(([title],i)=>`<a href="#lesson/${n}/${i}">${title}</a>`).join('')}<button data-action="related">תרגול בנושא ${icon(ArrowLeft,16)}</button></div></aside>
 <div class="lesson"><div class="lessonIntro tone${n-1}"><div><small>נושא 0${n} מתוך 05</small><h1>${l.title}</h1><p>${l.lead}</p></div><img src="${n}.png" alt=""></div>
 <article class="paper">${l.parts.map(([title,body],i)=>`<section id="p${i}"><h2>${title}</h2><div class="prose">${fmt(body)}</div></section>`).join('')}
 <div class="source">מכניקה ניוטונית · עדי רוזן · כרך א׳ · עמ׳ <bdi dir="ltr">${l.pages}</bdi></div>
 <div class="actions spread"><button class="btn outline" data-read="${n}" aria-pressed="${state.read.includes(n)}">${icon(CheckCircle2)} ${state.read.includes(n)?'הנושא הושלם':'סימון כנושא שהושלם'}</button><a class="btn green" href="${n<5?'#lesson/'+(n+1):'#practice'}">${n<5?'הנושא הבא':'לתרגול'} ${icon(ArrowLeft)}</a></div></article>
 <section id="related"><h2>תרגול בנושא</h2><div class="rows">${l.qs.map(id=>row(qs.find(q=>q.id===id))).join('')}</div></section></div></div>`
 widgets()
 watchSections(n,j)
}
function row(q,grouped=false){
 return `<div class="qrow"><a href="#q/${q.id}"><span class="year">${q.id.slice(0,4)}<small>שאלה ${q.id.at(-1)}${q.id==='2010-2'?' · א–ג':''}</small></span><span class="qname"><strong>${q.title}</strong><small>${grouped?q.intro:topics[q.cat]}</small></span>${state.done.includes(q.id)?'<span class="complete">'+icon(CheckCircle2,18)+'<span>נפתרה</span></span>':''}</a>${mark(q)}<a class="jump" href="#q/${q.id}" aria-label="${meta(q)}">${icon(ChevronLeft,20)}</a></div>`
}
function list(saved){
 const favorites=qs.filter(q=>state.stars.includes(q.id))
 const empty=saved&&!favorites.length
 if(empty){category=-1;filter='all';search=''}
 main.innerHTML=`<div class="pagehd"><h1>${saved?'שאלות שמורות':'שאלות בגרות'}</h1>${saved?'':progress('done',30,'נפתרו')}</div>
 <div class="tools">
 ${saved?`<div class="filterbox"><strong>סינון לפי נושא</strong><div class="tabs" role="group" aria-label="סינון לפי נושא">${['הכול',...topics].map((t,i)=>`<button data-tab="${i-1}" aria-pressed="${category===i-1}">${t} <small>${favorites.filter(q=>!i||q.cat===i-1).length}</small></button>`).join('')}</div></div>`:''}
 <div class="filters" ${empty?'hidden':''}><label>${icon(Search,18)}<input type="search" placeholder="חיפוש לפי שנה או נושא" aria-label="חיפוש שאלות"></label><select class="status" aria-label="מצב פתרון"><option value="all">כל המצבים</option><option value="todo">נותרו לפתרון</option><option value="done">נפתרו</option></select><button class="btn outline" data-action="random" aria-label="שאלה אקראית מהתוצאות">${icon(Shuffle,18)}<span>שאלה אקראית</span></button></div></div>
 <div id="results"></div>`
 const input=$('input[type=search]');input.value=search;input.oninput=()=>{search=input.value;results(saved)}
 $('.status').value=filter;$('.status').onchange=e=>{filter=e.target.value;results(saved)}
 results(saved)
}
function results(saved){
 const subset=qs.filter(q=>(!saved||(state.stars.includes(q.id)&&(category<0||q.cat===category)))&&(filter==='all'||state.done.includes(q.id)===(filter==='done'))&&search.trim().split(/\s+/).every(word=>(meta(q)+' '+q.title+' '+q.intro+' '+topics[q.cat]+' '+q.steps.map(a=>a[0]).join(' ')).includes(word)))
 const empty=saved&&!state.stars.length
 if(!subset.length)$('#results').innerHTML=`<div class="blank"><div class="blankicon">${icon(empty?Bookmark:Search,32)}</div><h2>${empty?'עדיין אין שאלות שמורות':'לא נמצאו שאלות מתאימות'}</h2><p>${empty?'כדי לחזור לשאלה מאוחר יותר, לחצו על סמל הסימנייה שלצדה.':'נסו שנה אחרת או הסירו את הסינון.'}</p>${empty?`<a href="#practice" class="btn green">לכל השאלות ${icon(ArrowLeft,18)}</a>`:'<button class="btn outline" data-action="clear">איפוס הסינון</button>'}</div>`
 else if(saved)$('#results').innerHTML=`<div class="rows">${subset.map(q=>row(q)).join('')}</div>`
 else $('#results').innerHTML=topics.map((topic,i)=>{
  const group=subset.filter(q=>q.cat===i)
  if(!group.length)return ''
  return `<section class="qgroup" id="group${i}"><h2>${topic}<span>${group.length===1?'שאלה אחת':group.length+' שאלות'}</span></h2><div class="rows">${group.map(q=>row(q,true)).join('')}</div></section>`
 }).join('')
 $('[data-action=random]').disabled=!subset.length
}

function labMarkup(){
 return `<section class="lab panel"><div class="labtop"><h2>${icon(Box,22)}הדמיה בתלת־ממד</h2>${button(Maximize2,'הגדלת ההדמיה','expand')}</div>
 <div class="labtools"><select class="variant" aria-label="בחירת מצב הדמיה" hidden></select><div class="zoom">${button(ZoomIn,'התקרבות','','plus')}${button(ZoomOut,'התרחקות','','minus')}${button(Focus,'איפוס זווית המבט','','resetView')}</div></div>
 <div class="viewport" tabindex="0" role="application" aria-label="הדמיה אינטראקטיבית. גרירה או מקשי החצים לסיבוב">טוענים הדמיה…</div>
 <div class="readout" dir="auto"></div>
 <div class="player" dir="ltr"><button class="play" aria-label="הפעלה">${icon(Play,17)}${icon(Pause,17)}</button>${button(RotateCcw,'חזרה להתחלה','','restart')}<input class="scrub" aria-label="זמן בהדמיה" min="0" max="10000" type="range" value="0"><output class="time"></output><select class="speed" aria-label="קצב הפעלה"><option value=".1">0.1×</option><option value=".25">0.25×</option><option value=".5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option></select></div>
 <div class="layers">${[['force','כוחות'],['velocity','מהירות'],['acceleration','תאוצה'],['axis','צירים'],['object','סימונים']].map(([key,text])=>`<button data-kind="${key}" aria-pressed="true"><i></i>${text}</button>`).join('')}</div>
 <p class="labnote"></p><small class="labhelp">גררו כדי לסובב את המבט. החצים מציינים כיוונים ואינם בקנה מידה.</small></section>`
}
function question(q){
 current=q
 if(!q)return list(false)
 const i=qs.indexOf(q)
 state.last='q/'+q.id;save()
 const l=lessons.findIndex(l=>l.qs.includes(q.id))
 main.innerHTML=crumb('practice','שאלות בגרות',topics[q.cat])+`<div class="qtitle"><div><small>${meta(q)}</small><h1>${q.title}</h1></div><div class="actions">${mark(q)}<button class="btn outline" data-done="${q.id}" aria-pressed="${state.done.includes(q.id)}">${icon(CheckCircle2)} ${state.done.includes(q.id)?'השאלה נפתרה':'סימון כנפתרה'}</button></div></div>
 <div class="workspace"><div class="qcontent">
 <section class="panel statement"><div class="labtop"><h2>${icon(FileText,21)}השאלה המקורית</h2><div>עמ׳ ${q.pages[0]} בחוברת ${button(Expand,'הגדלת השאלה','zoomQ')}</div></div>
 <button class="scan" data-action="zoomQ"><img src="q/${q.id}.png" alt="${meta(q)}. ${q.intro} לחיצה להגדלה"></button>
 ${q.statement?`<div class="prose variant-explanation"><p>בהדמיה ובפתרון שני הגופים מיוצגים בכדורים א׳ ו־ב׳. הנתונים ותנאי התנועה זהים לשאלה.</p><details><summary>נוסח הניסוי בשני כדורים</summary>${fmt(q.statement)}</details></div>`:''}</section>
 <details class="panel scratch"><summary>${icon(SquarePen)}טיוטה אישית ${icon(ChevronDown)}</summary><textarea dir="auto" rows="6" placeholder="הנתונים, המשוואות והפתרון שלך…" aria-label="טיוטה אישית"></textarea><small>הטיוטה נשמרת בדפדפן זה בלבד.</small></details>
 </div>${labMarkup()}</div>
 <section class="answer panel"><div class="answerTop"><div><h2>פתרון מלא</h2><p>${q.steps.length} שלבים עם הסברים והצבה בנוסחאות</p></div><button class="btn green" data-action="all">הצגת כל הפתרון ${icon(ChevronDown,17)}</button></div>
 ${q.steps.map(([heading,body])=>`<details class="step"><summary>${heading}${icon(ChevronDown)}</summary><div class="prose">${fmt(body)}</div></details>`).join('')}
 <div class="refbar"><button data-action="sheet">${icon(FileText,17)}דף הנוסחאות</button><a href="#lesson/${l+1}">${icon(BookOpen,17)}סיכום בנושא</a></div></section>
 <div class="nextprev">${i>0?`<a href="#q/${qs[i-1].id}">${icon(ArrowRight)}השאלה הקודמת</a>`:'<span></span>'}<a href="#practice">כל השאלות</a>${i<29?`<a href="#q/${qs[i+1].id}">השאלה הבאה ${icon(ArrowLeft)}</a>`:'<span></span>'}</div>`
 for(const detail of $$('.step'))detail.ontoggle=()=>{
  if(!detail.isConnected)return;const show=$$('.step').some(el=>!el.open)
  $('[data-action=all]').innerHTML=(show?'הצגת כל הפתרון':'הסתרת הפתרון')+icon(ChevronDown,17)
 }
 const notes=$('textarea');notes.value=state.notes[q.id]||'';notes.oninput=()=>{state.notes[q.id]=notes.value;save()}
 const host=$('.lab')
 if(!labPromise)labPromise=new Promise((ok,bad)=>{let sc=document.createElement('script');sc.src='lab.js';sc.onload=ok;sc.onerror=bad;document.head.append(sc)})
 labPromise.then(()=>{if(host.isConnected)cleanup=window.physicsLab.mount(host,q.id,q.cat)}).catch(e=>{console.error(e);if(host.isConnected)$('.viewport').textContent='ההדמיה דורשת תמיכה ב־WebGL 2. נסו לרענן או להפעיל האצת חומרה בדפדפן.'})
}
function openDialog(title,html,kind=''){
 modal.className=kind;modal.innerHTML=`<div class="modalbar"><h2>${title}</h2>${button(X,'סגירה','close')}</div>${html}`
 if(!modal.open)modal.showModal()
}
function sheet(page=current?.cat===2?3:2){
 openDialog('דף הנוסחאות הרשמי',`<div class="opts"><select id="pageno" aria-label="עמוד בדף הנוסחאות">${Array.from({length:9},(_,i)=>`<option ${page===i+1?'selected':''} value="${i+1}">עמוד ${i+1}${i===1?' · קינמטיקה ודינמיקה':i===2?' · תנועה מעגלית':''}</option>`).join('')}</select>${button(ZoomIn,'הגדלה','zoomImage')} <a href="formulas.pdf" target="_blank" rel="noopener">${icon(Download,17)} PDF</a></div><div class="imgscroll"><img alt="עמוד ${page} בדף הנוסחאות" src="sheet${page}.png"></div>`,'viewer')
 $('#pageno').onchange=e=>sheet(+e.target.value)
}
function expand(){
 const lab=$('.lab');if(!lab)return
 const big=lab.classList.toggle('expanded');document.body.classList.toggle('freeze',big)
 const b=$('[data-action=expand]');b.innerHTML=icon(big?Minimize2:Maximize2);b.title=big?'חזרה לשאלה':'הגדלת ההדמיה';b.setAttribute('aria-label',b.title)
}
const actions={
 flight,sheet:()=>sheet(),expand,close:()=>modal.close(),related:()=>$('#related').scrollIntoView(),
 zoomQ:()=>openDialog(meta(current),`<div class="opts">${button(ZoomIn,'הגדלה','zoomImage')} לחיצה על הדף לשינוי הגודל</div><div class="imgscroll"><img src="q/${current.id}.png" alt="${current.intro}"></div>`,'viewer wide'),
 zoomImage:()=>{const large=$('.imgscroll').classList.toggle('large'),z=$('[data-action=zoomImage]');z.innerHTML=icon(large?ZoomOut:ZoomIn);z.title=large?'הקטנה':'הגדלה';z.setAttribute('aria-label',z.title)},
 random:()=>{const rows=$$('#results .qrow a:first-child');if(rows.length)location.hash=rows[Math.floor(Math.random()*rows.length)].hash},
 clear:()=>{filter='all';category=-1;search='';list(location.hash.startsWith('#saved'))},
 all:()=>{const steps=$$('.step'),open=steps.some(s=>!s.open);steps.forEach(s=>s.open=open);$('[data-action=all]').innerHTML=(open?'הסתרת הפתרון':'הצגת כל הפתרון')+icon(ChevronDown,17)},
 sources:()=>openDialog('מקורות והערות',`<div class="prose"><h3>חומר הלימוד</h3>הסיכומים מבוססים על מכניקה ניוטונית מאת עדי רוזן, כרך א׳, ועל פרקי המכניקה ומאגר התרגול באתר mikud-11. מספור העמודים בסיכומים מתייחס למספר המודפס בספר.<h3>תרגול בגרויות</h3>התרגול מבוסס על חוברת שאלות הבגרות במכניקה 2026. בשאלה 1 משנת 2004 מוצגים העמוד המקורי וגם עיבוד לשני כדורים לצורך ההדמיה והפתרון. משנת 2010 נכללו רק סעיפים א׳–ג׳. לשנת 2016 נבחרה שאלה 3 בשאלון מכניקה וחשמל בעמ׳ 66.<h3>הנחות לפתרון</h3>ליד פני כדור הארץ משתמשים בקירוב של 10 מטר לשנייה בריבוע, אלא אם השאלה נותנת ערך אחר. הפתרונות נכתבו ללמידה ועשויים להיות שונים בעיגול מתשובות החוברת. ההדמיות מציגות את המודל הפיזיקלי בקנה מידה להמחשה.<h3>התקדמות אישית</h3>הסימניות, הטיוטות וסימוני ההשלמה נשמרים רק בדפדפן הזה.</div>`)
}
document.addEventListener('click',e=>{
 if(e.target.closest('.skip')){e.preventDefault();main.focus();return}
 if(e.target.closest('a[href]')?.hash===location.hash && !e.defaultPrevented){e.preventDefault();window.scrollTo(0,0);return}
 if(e.target.matches('.imgscroll img'))return actions.zoomImage()
 const b=e.target.closest('button')
 if(!b)return
 const {action,done,read,tab,star}=b.dataset
 if(action)actions[action]?.()
 if(tab!==undefined){
  category=+tab
  $$('.tabs button').forEach(t=>t.setAttribute('aria-pressed',t===b))
  results(true)
 }
 if(star){
  const added=toggle('stars',star);b.setAttribute('aria-pressed',added)
  if(location.hash.startsWith('#saved'))list(true)
  toast(added?'השאלה נוספה לשמורות':'השאלה הוסרה מהשמורות')
 }
 if(done){const checked=toggle('done',done);b.innerHTML=icon(CheckCircle2)+(checked?'השאלה נפתרה':'סימון כנפתרה');b.setAttribute('aria-pressed',checked);toast(checked?'השאלה סומנה כנפתרה':'סימון הפתרון הוסר')}
 if(read){const checked=toggle('read',+read);b.setAttribute('aria-pressed',checked);b.innerHTML=icon(CheckCircle2)+(checked?'הנושא הושלם':'סימון כנושא שהושלם');toast(checked?'הנושא הושלם':'סימון ההשלמה הוסר')}
})
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.open&&$('.expanded'))expand()})
function route(){
 if(location.hash==='#main'){main.focus();return}
 if(modal.open)modal.close()
 cleanup?.();cleanup=null;current=null;document.body.classList.remove('freeze')
 cancelAnimationFrame(anim)
 const [view,id,part]=location.hash.slice(1).split('/')
 navbar(view==='q'?'practice':view==='lesson'?'learn':view||'home')
 window.scrollTo(0,0)
 if(view==='learn')learn()
 else if(view==='lesson')lesson(+id,part)
 else if(view==='practice'||view==='saved'){category=-1;search='';filter='all';list(view==='saved');if(view==='practice'&&id!==undefined)$('#group'+Number(id))?.scrollIntoView()}
 else if(view==='q')question(qs.find(q=>q.id===id))
 else home()
 document.title=($('h1')?.textContent||'מכניקה ניוטונית')+' · פיזיקה י״א'
 main.focus({preventScroll:true})
}
window.addEventListener('hashchange',route);route()

