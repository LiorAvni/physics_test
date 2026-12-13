// Synchronous, local teaching diagrams. Redraw only the active lesson on resizing.
const green='#07685d', ink='#123c36', orange='#bc431d', muted='#546965', grid='#dfe8e5'
const style=`
.studyViz{direction:rtl;display:block;box-sizing:border-box;max-width:100%;margin:1.2em 0 1.3em;padding:clamp(12px,3vw,23px);border:1px solid #d4e4df;border-radius:17px;background:#f9fcfb;color:${ink};font:inherit;font-size:16px;line-height:1.5;font-variant-numeric:tabular-nums;container-type:inline-size}
.studyViz *{box-sizing:border-box}
.studyViz .svHead,.studyViz .svLine,.studyViz .svTools{display:flex;align-items:center;justify-content:space-between;gap:6px 12px;flex-wrap:wrap}
.studyViz .svHeading{font-size:18px;font-weight:750;letter-spacing:-.02em}
.studyViz .svHead output{font:inherit;font-weight:750;color:${green};direction:ltr}
.studyViz .svLead{font-size:15px;margin:.23em 0 .8em;color:#46625a}
.studyViz .svStage{background:white;border:1px solid #e0ebe7;border-radius:11px;overflow:hidden;position:relative}
.studyViz .svStage svg{display:block;max-width:none;width:100%;height:auto;direction:ltr;overflow:visible}
.studyViz .svTrace svg{cursor:crosshair;touch-action:pan-y}
.studyViz .svStage text{font-family:inherit;letter-spacing:normal}
.studyViz input[type=range]{appearance:none;-webkit-appearance:none;cursor:pointer;margin:0;display:block;direction:ltr;width:100%;padding:0;height:38px;background:none;border:0;accent-color:${green};border-radius:0}
.studyViz input[type=range]::-webkit-slider-runnable-track{height:5px;background:linear-gradient(to right,${green} var(--svpct),#d1e3de var(--svpct));border-radius:6px}
.studyViz input[type=range]::-moz-range-track{height:5px;background:linear-gradient(to right,${green} var(--svpct),#d1e3de var(--svpct));border-radius:6px}
.studyViz input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:20px;height:20px;background:${green};border:3px solid white;border-radius:50%;box-shadow:0 0 0 1px #aacac1,0 1px 4px #173a3340;margin-top:-7.5px}
.studyViz input[type=range]::-moz-range-thumb{width:15px;height:15px;background:${green};border:3px solid white;border-radius:50%;box-shadow:0 0 0 1px #aacac1}
.studyViz button:focus-visible,.studyViz input:focus-visible{outline:2px solid #07584d;outline-offset:3px}
.studyViz .svTools{font-size:14px;margin-top:11px;justify-content:flex-start;gap:6px}
.studyViz .svTools button{background:white;color:${green};font:inherit;font-weight:650;line-height:1.35;border-radius:9px;border:1px solid #bad5cc;cursor:pointer;min-height:35px;padding:5px 11px}
.studyViz .svTools button:is(:hover,:focus-visible){background:#e5f3ee;border-color:#6ca799}
.studyViz .svTools button[aria-pressed=true]{background:${green};border-color:${green};color:white}
.studyViz .svLine{border-top:1px solid #dae8e3;padding:9px 0 0;margin-top:9px;font-size:15px}
.studyViz .svLine bdi{font-size:16px;font-weight:650;white-space:nowrap}
.studyViz .svLine i{font-style:normal;color:${orange}}
.studyViz .svLine>span{font-weight:500}
.studyViz .svText{font-size:15px;line-height:1.55;margin-top:11px;color:#365b51}
.studyViz .svState{font-size:15px;color:${green};font-weight:750}
.studyViz .svState[data-kinetic=true]{color:${orange}}
.studyViz .svPull{margin:0 9px 11px}
.studyViz .svMarks{display:flex;justify-content:space-between;direction:ltr;font-size:13px;font-weight:600;color:${muted}}
.studyViz .svMarks bdi{font-weight:650}
.studyViz .svMarks span{direction:rtl;color:${green}}
@container(max-width:380px){
.studyViz .svHead{gap:4px}
.studyViz .svHeading{font-size:16px}
.studyViz .svLine{font-size:14px;padding-top:7px;margin-top:7px;gap:4px}
.studyViz .svLine bdi{font-size:14px}
.studyViz .svTools button{font-size:13px;padding-inline:8px}
.studyViz .svLead,.studyViz .svText{font-size:14px}
}
@media print{.studyViz .svTools,.studyViz input[type=range]{display:none}.studyViz{break-inside:avoid}}
`
const fmt=n=>String(+n.toFixed(2)).replace('-','−')
const tx=(x,y,txt,c=muted,anchor='middle',size=12,weight=480)=>`<text x="${x}" y="${y}" fill="${c}" font-weight="${weight}" text-anchor="${anchor}" font-size="${size}">${txt}</text>`
const path=(d,c,sw=1,dash='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="${dash||'none'}"/>`
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" />`
const line=(a,b,x,y)=>`M${a} ${b}L${x} ${y}`
const jump=(n,txt)=>`<button type="button" aria-pressed="false" data-jump="${n}">${txt}</button>`
function strap(node,html){
  node.innerHTML=`<div class="studyViz">${html}</div>`
  const q=sel=>node.querySelector(sel)
  const controls=q('input')
  const stage=q('.svStage')
  const svg=q('svg')
  const presets=[...node.querySelectorAll('[data-jump]')]
  function draw(fn){
    const refresh=()=>{
      const v=controls.valueAsNumber
      const w=stage.clientWidth
      if(w<80)return
      controls.style.setProperty('--svpct',(v/Number(controls.max))*100+'%')
      for(const btn of presets)btn.setAttribute('aria-pressed',String(Number(btn.dataset.jump)===v))
      fn(v,w)
    }
    controls.addEventListener('input',refresh)
    for(const btn of presets)btn.onclick=()=>{controls.value=btn.dataset.jump; refresh()}
    refresh()
    const observer=new ResizeObserver(refresh)
    observer.observe(stage)
    return observer
  }
  return {q,controls,stage,svg,draw}
}

function motionGraph(node){
  const {q,svg,controls,draw}=strap(node,`
    <div class="svHead"><label class="svHeading" for="svTime">תנועה אחת, שלושה גרפים</label><output for="svTime"></output></div>
    <div class="svLead">גררו את סמן הזמן. המשיק הכתום בגרף המקום מראה כיצד השיפוע משתנה.</div>
    <div class="svStage svTrace">
      <svg role="img" aria-label="גרפי מקום, מהירות ותאוצה לפי זמן. המקום עולה עד תשעה מטרים ויורד בחזרה. המהירות יורדת משש למינוס שש מטרים לשנייה והתאוצה קבועה ושלילית."></svg>
      <div class="svSlide"><input id="svTime" type="range" min="0" max="6" step="0.1" value="4.5" aria-label="זמן בשניות" aria-describedby="svAreas"/></div>
    </div>
    <div class="svTools">${jump(0,'התחלה')}${jump(3,'שינוי כיוון')}${jump(6,'חזרה לנקודת המוצא')}</div>
    <div id="svAreas">
      <div class="svLine"><span>העתק · שטח עם סימן</span><bdi dir="ltr" data-net></bdi></div>
      <div class="svLine"><span>דרך · סכום גדלי השטחים</span><bdi dir="ltr" data-dist></bdi></div>
      <div class="svLine"><span>שינוי במהירות · שטח בגרף התאוצה</span><bdi dir="ltr" data-change></bdi></div>
    </div>
    <div class="svText"></div>`)
  const x=t=>6*t-t*t, v=t=>6-2*t
  let x0=0,x6=0,active=null
  const move=e=>{
    if(active!==e.pointerId)return
    const u=(e.clientX-svg.getBoundingClientRect().left-x0)/(x6-x0)
    controls.value=String(Math.max(0,Math.min(6,Math.round(60*u)/10)))
    controls.dispatchEvent(new Event('input'))
  }
  svg.onpointerdown=e=>{
    if(e.button!==0)return
    svg.setPointerCapture(e.pointerId); active=e.pointerId; move(e)
  }
  svg.onpointermove=move
  svg.onpointerup=svg.onpointercancel=svg.onlostpointercapture=()=>{active=null}
  return draw((t,w)=>{
    const narrow=w<390
    const right=narrow?39:45
    x0=narrow?28:38; x6=w-right
    const X=u=>x0+(x6-x0)*u/6
    const H=342
    const yX=p=>98-6.6*p, yV=p=>181-5.2*p, yA=p=>265-21*p
    const rows=[
      ['מקום',`x = ${fmt(x(t))} m`,28,98,yX,[0,3,6,9],x(t)],
      ['מהירות',`v = ${fmt(v(t))} m/s`,145,216,yV,[-6,0,6],v(t)],
      ['תאוצה','a = −2 m/s²',260,313,yA,[-2,0],-2]
    ]
    svg.setAttribute('viewBox',`0 0 ${w} ${H}`)
    q('.svSlide').style.margin=`-5px ${right-10}px 0 ${x0-10}px`
    let chart=`<defs>
      <pattern id="svNeg" patternUnits="userSpaceOnUse" width="6" height="6">
        <rect width="6" height="6" fill="#ffede5"/><path d="M-1 1L1 -1M0 6L6 0M5 7L7 5" stroke="#edb49f" stroke-width="1"/>
      </pattern></defs>`
    const pos=Math.min(t,3)
    for(const [i,[name,value,top,bottom,Y,ticks,reading]] of rows.entries()){
      chart+=tx(x6,top-9,name,ink,'end',14,680)+tx(x0,top-9,value,green,'start',14,660)
      for(let n=0;n<=6;n++)chart+=path(line(X(n),top,X(n),bottom),grid,1,n===3?'':'3 4')
      if(i===1){
        chart+=`<path d="M${x0} ${Y(0)}V${Y(6)}L${X(pos)} ${Y(v(pos))}V${Y(0)}Z" fill="#bce7d9"/>`
        if(t>3)chart+=`<path d="M${X(3)} ${Y(0)}L${X(t)} ${Y(v(t))}V${Y(0)}Z" fill="url(#svNeg)"/>`
      }
      if(i===2)chart+=`<rect x="${x0}" y="${Y(0)}" width="${X(t)-x0}" height="${Y(-2)-Y(0)}" fill="url(#svNeg)"/>`
      for(const tick of ticks){
        chart+=tx(x0-6,Y(tick)+4,fmt(tick),muted,'end')+
          path(line(x0,Y(tick),x6,Y(tick)),tick===0?'#839d94':grid,tick===0?1.2:.8)
      }
      chart+=path(line(x0,top,x0,bottom),'#839d94')
      if(i===0){
        // The quadratic Bézier control point y=18 fixes the vertex at (3,9).
        chart+=path(`M${x0} ${Y(0)}Q${X(3)} ${Y(18)} ${x6} ${Y(0)}`,green,2.5)
        const l=Math.max(0,t-.8),r=Math.min(6,t+.8)
        const tangent=u=>Y(x(t)+v(t)*(u-t))
        chart+=path(line(X(l),tangent(l),X(r),tangent(r)),orange,2.3)
      }
      if(i===1)chart+=path(line(x0,Y(6),x6,Y(-6)),green,2.5)
      if(i===2)chart+=path(line(x0,Y(-2),x6,Y(-2)),green,2.5)
      chart+=path(line(X(t),top,X(t),bottom),ink,1.35,'3 3')
      chart+=dot(X(t),Y(reading),6.1,'white')+dot(X(t),Y(reading),4.4,green)
      if(i===1 && t>1.22)chart+=tx(X(.61),Y(1.4),'+',green,'middle',16,750)
      if(i===1 && t>5.1)chart+=tx(X(t-.42),Y(-1.7)+4,'−',orange,'middle',16,750)
      if(i===2 && t>.9)chart+=tx(X(t/2),Y(-1)+5,'−',orange,'middle',16,750)
    }
    for(let j=0;j<=6;j++)chart+=tx(X(j),332,String(j))
    chart+=tx(x6+14,332,'t (s)',ink,'start',12,620)
    svg.innerHTML=chart
    q('output').textContent=`t = ${fmt(t)} s`
    const up=x(pos), down=up-x(t)
    q('[data-net]').innerHTML=`${fmt(up)} <i>− ${fmt(down)}</i> = ${fmt(x(t))} m`
    q('[data-dist]').textContent=`${fmt(up)} + ${fmt(down)} = ${fmt(up+down)} m`
    q('[data-change]').textContent=`−2 × ${fmt(t)} = ${fmt(-2*t)} m/s`
    q('.svText').textContent=t===0?'בתחילת התנועה הגוף בראשית הציר. מהירותו 6 מטרים לשנייה בכיוון החיובי.':
      t<3?'המהירות חיובית והתאוצה שלילית. הגוף מתקדם בכיוון החיובי ומאט. עד עכשיו הדרך שווה להעתק.':
      t===3?'כאן המשיק אופקי והמהירות אפס. התאוצה עדיין שלילית, ולכן הגוף עומד לשנות כיוון.':
      t===6?'שני השטחים בגרף המהירות שווים בגודלם ומנוגדים בסימנם. הגוף חזר לנקודת המוצא אחרי שעבר 18 מטרים.':
      'הגוף נע כעת בכיוון השלילי ומגביר מהירות. השטח המקווקו בגרף המהירות מקטין את ההעתק, אך נוסף לדרך.'
    controls.setAttribute('aria-valuetext',`${fmt(t)} שניות. מקום ${fmt(x(t))} מטרים. מהירות ${fmt(v(t))} מטרים לשנייה.`)
  })
}


function arrow(x,y,dx,dy,c){
  const length=Math.hypot(dx,dy)
  if(!length)return ''
  const h=Math.min(length*.66,9), angle=Math.atan2(dy,dx)*180/Math.PI
  return `<g transform="translate(${x} ${y}) rotate(${angle})">
    ${path(line(0,0,length-h*.65,0),c,2.9)}
    <path d="M${length} 0l-${h} -${h*.5}v${h}z" fill="${c}"/>
  </g>`
}
function forceDiagram(node){
  const {q,svg,controls,draw}=strap(node,`
    <div class="svHead"><label for="svForce" class="svHeading">משיכה על משטח מחוספס</label><output for="svForce"></output></div>
    <div class="svLead">מושכים תיבה של 2 ק״ג ימינה. בכל שינוי של הכוח מתחילים מחדש ממנוחה.</div>
    <div class="svStage">
      <svg role="img"></svg>
      <div class="svPull">
        <input id="svForce" type="range" min="0" max="20" step="1" value="8" aria-label="כוח המשיכה ימינה בניוטון" aria-describedby="svFriction"/>
        <div class="svMarks"><bdi>0 N</bdi><span>סף ההחלקה · <bdi dir="ltr">10 N</bdi></span><bdi>20 N</bdi></div>
      </div>
    </div>
    <div class="svTools">${jump(0,'בלי משיכה')}${jump(10,'על הסף')}${jump(11,'מעבר לסף')}</div>
    <div id="svFriction">
      <div class="svLine"><span class="svState"></span><bdi dir="ltr" data-f></bdi></div>
      <div class="svLine"><span>שקול אופקי</span><bdi dir="ltr" data-sum></bdi></div>
      <div class="svLine"><span>תאוצה</span><bdi dir="ltr" data-a></bdi></div>
      <div class="svText"></div>
    </div>`)
  return draw((force,w)=>{
    const slide=force>10, f=slide?6:force, fName=slide?'fₖ':'fₛ', net=force-f
    const X=w/2,Y=110, k=Math.min(4.2,(X-23)/20), n=20*k
    const labelAt=(length,sign)=>X+sign*Math.min(X-42,Math.max(69,length-2))
    svg.setAttribute('viewBox',`0 0 ${w} 221`)
    svg.setAttribute('aria-label',`תרשים כוחות על תיבה. נורמל של 20 ניוטון מעלה וכוח כבידה של 20 ניוטון מטה. ${force?'כוח של '+force+' ניוטון ימינה וחיכוך של '+f+' ניוטון שמאלה.':'אין כוחות אופקיים.'}`)
    let graph=`<defs><pattern id="svSurface" patternUnits="userSpaceOnUse" width="8" height="8"><path d="M-1 1L1 -1M0 8L8 0M7 9L9 7" stroke="#bfcec9" stroke-width="1"/></pattern></defs>
      <rect x="12" y="136" width="${w-24}" height="9" fill="url(#svSurface)"/>
      ${path(line(12,136,w-12,136),'#79968c',1.7)}
      <rect x="${X-37}" y="84" height="51" width="74" rx="5" fill="#e7f2ed" stroke="#83b1a3" stroke-width="1.5"/>
      ${path(line(X-32,90,X+32,90),'#d5e9e1',3)}
      ${arrow(X,Y,0,-n,ink)}${arrow(X,Y,0,n,ink)}
      ${tx(X,Y-n-9,'N = 20 N',ink,'middle',14,650)}
      ${tx(X,Y+n+18,'mg = 20 N',ink,'middle',14,650)}
      ${arrow(X,Y,force*k,0,green)}${arrow(X,Y,-f*k,0,orange)}
      ${dot(X,Y,2.3,ink)}`
    if(force)graph+=tx(labelAt(force*k,1),Y-11,`F = ${force} N`,green,'middle',14,720)+
      tx(labelAt(f*k,-1),Y-11,`${fName} = ${f} N`,orange,'middle',14,720)
    const ax=24
    graph+=path('M24 27V55H54M19.5 33L24 26L28.5 33M48 50.5L55 55L48 59.5',muted,1.5)+tx(ax,18,'y')+tx(65,59,'x')
    svg.innerHTML=graph
    q('output').textContent=`F = ${force} N`
    q('.svState').dataset.kinetic=String(slide)
    q('.svState').textContent=slide?'חיכוך קינטי':force===10?'על סף החלקה':force?'חיכוך סטטי':'מנוחה'
    q('[data-f]').textContent=slide?'fₖ = 0.3 × 20 = 6 N':`fₛ = ${f} N`
    q('[data-sum]').textContent=`ΣFₓ = ${force} − ${f} = ${net} N`
    q('[data-a]').textContent=`a = ${net} / 2 = ${fmt(net/2)} m/s²`
    q('.svText').innerHTML=`הנורמל של המשטח מאזן את כוח הכבידה של כדור הארץ. מקדמי החיכוך הם <bdi dir="ltr">μₛ = 0.5</bdi> ו־<bdi dir="ltr">μₖ = 0.3</bdi>. לכן גבול החיכוך הסטטי הוא <bdi dir="ltr">0.5 × 20 = 10 N</bdi>. `+
      (slide?'התיבה מחליקה ימינה. המשטח מפעיל עליה חיכוך קינטי של 6 ניוטון שמאלה.':
       force===10?'החיכוך הסטטי הגיע לערכו המרבי. התיבה יכולה להישאר במנוחה עד שנגדיל את הכוח.':
       force?'החיכוך הסטטי שמפעיל המשטח שמאלה מאזן את המשיכה והתיבה נשארת במנוחה.':'כאן אין נטייה להחלקה, ולכן כוח החיכוך אפס.')
    controls.setAttribute('aria-valuetext',`${force} ניוטון. ${q('.svState').textContent}. כוח החיכוך ${f} ניוטון. התאוצה ${fmt(net/2)} מטרים לשנייה בריבוע.`)
  })
}

let observers=[]
export function widgets(){
  for(const observer of observers)observer.disconnect()
  observers=[]
  const graph=document.getElementById('graph'), fbd=document.getElementById('fbd')
  if(!graph&&!fbd)return
  if(!document.getElementById('studyVizCSS')){
    const tag=document.createElement('style')
    tag.id='studyVizCSS';tag.textContent=style
    document.head.append(tag)
  }
  if(graph)observers.push(motionGraph(graph))
  if(fbd)observers.push(forceDiagram(fbd))
}

