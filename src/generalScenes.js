import * as THREE from 'three'

const teal='#07685d', orange='#ee643f', steel='#a2b2ba', ivory='#e6ebea', ink='#344557', gold='#efb440'
const rope='#493f37'
const PI=Math.PI, {sin,cos}=Math
const pos=(object,...p)=>{object.position.set(...p);return object}
const vector=(arrow,p,d,show=true)=>{arrow.pos=p; arrow.delta=d; arrow.visible=show}
const format=(n,dp=2)=>String(Number(n.toFixed(dp)))
function disc(s,r,d,p,c,parent) {
  const wheel = s.cylinder(r,d,p,c,parent)
  wheel.rotation.x=PI/2
  return wheel
}
function arc(s,r,x,y,a0,a1,parent){
  const pts=Array.from({length:33},(_,i)=>{
    const a=a0+(a1-a0)*i/32
    return new THREE.Vector3(x+r*cos(a),y+r*sin(a),0)
  })
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),36,.029,6,false),
    new THREE.MeshStandardMaterial({color:rope,roughness:.9}))
  parent.add(mesh)
}
function pulley(s,x,y,r,quarter=false) {
  const g=pos(s.group(),x,y,0)
  // A grooved wheel with an axle, two flanges and a rope over the rim.
  disc(s,r-.028,.09,[0,0,0],ink,g)
  for(const k of [-1,1]){
    disc(s,r+.012,.043,[0,0,k*.072],steel,g)
    disc(s,.81*r,.03,[0,0,k*.101],ink,g)
    for(let j=0;j<6;j++){
      const a=PI*j/3
      const rib = s.box([r*.7,r*.09,.024],[r*.46*cos(a),r*.46*sin(a),k*.13],steel,g,.009)
      rib.rotation.z=a
    }
    disc(s,.28*r,.06,[0,0,k*.15],gold,g)
    disc(s,.115*r,.08,[0,0,k*.17],ink,g)
  }
  arc(s,r,x,y,0,quarter?PI/2:PI,s.root)
  return g
}
function mass(s,w,h,c) {
  const g=s.group()
  s.box([w,h,w*.83],[0,0,0],c,g,.055)
  s.box([w*.93,h*.12,w*.77],[0,h*.5,0],ink,g,.016)
  s.cylinder(w*.18,.075,[0,h*.58,0],steel,g)
  for(const side of [-1,1])s.box([.035,h*.74,.02],[side*w*.37,0,w*.41],ivory,g,.007)
  return g
}
function hand(s){
  const g=s.group(), skin='#ce926f'
  s.box([1.44,.47,.58],[-2.19,.36,0],ink,g,.14)
  s.box([.22,.5,.62],[-1.45,.33,0],teal,g,.07)
  s.rod([-1.43,.32,0],[-.81,.18,0],.19,skin,g)
  const palm=s.ball(.3,[-.74,.14,0],skin,g)
  palm.scale.set(1.27,.55,1.12)
  for(let i=0;i<4;i++){
    const z=(i-1.5)*.14
    const x=-.14-.04*Math.abs(1-i)
    s.rod([-.57,.138,z],[x,.063,z],.062,skin,g)
    s.ball(.063,[x,.063,z],skin,g)
  }
  s.rod([-.76,.12,.25],[-.44,-.06,.4],.09,skin,g)
  s.ball(.09,[-.44,-.06,.4],skin,g)
  return g
}
function atwood(id,s,variant) {
  const pressed=id==='1999-2', extra=id==='2008-3', ceiling=id==='2021-2'
  const attached=extra&&variant===1, focusPulley=(ceiling&&variant===1)||(extra&&variant===2)
  const R=1.2, Y=7.64, h=.72, bottom=h/2, start=pressed?bottom+3.5*.86:ceiling?bottom+4*.86:3.86
  const roof=9.03
  s.box([5.8,.24,1.27],[0,roof+.12,0],steel)
  s.box([1.38,.13,.69],[0,roof-.06,0],ink)
  for(const d of [-1,1])s.cylinder(.077,.07,[d*.48,roof-.15,.12],gold)
  s.rod([0,roof-.1,-.16],[0,Y,-.16],.043,rope)
  s.rod([0,Y,-.28],[0,Y,.28],.08,ink)
  const drum=pulley(s,0,Y,R)
  const a=s.rod([-R,Y,0],[-R,1,0],.029,rope)
  const b=s.rod([R,Y,0],[R,1,0],.029,rope)
  const left=mass(s,.93,h,teal),right=mass(s,extra?.93:1.07,h,orange)
  const third=attached?mass(s,.93,h,gold):null
  const arm=pressed?hand(s):null
  const l1=extra?'1':'B', l2=extra?'2':'A'
  const name1=s.label(l1,[0,0,0]),name2=s.label(l2,[0,0,0])
  const name3=attached?s.label('3',[0,0,0]):null
  const dY=ceiling?-1:1
  const axisY=pressed?3.72:ceiling?2.16:1.35
  s.arrow(extra?'y₁': 'yB',[-5.62,axisY,.1],[0,-dY*1.34,0],'axis')
  s.arrow(extra?'y₂': 'yA',[5.62,axisY,.1],[0,dY*1.34,0],'axis')
  if(!extra){
    s.box([pressed?8.15:6.2,.16,2.34],[pressed?-.975:0,-.08,0],ivory)
    s.box([pressed?8.12:6.17,.05,2.31],[pressed?-.975:0,-.17,0],steel)
  }
  if(pressed){
    // One tick per 0.5 m. The large marks are one metre apart.
    s.box([.09,4.05,.12],[-4.36,2.025,-.27],steel)
    for(let j=0;j<10;j++){
      const width=j%2===0?.33:.19
      s.box([width,.033,.03],[-4.36+width/2,.43*j,-.20],ink)
    }
  }
  const anchor=[0,0,0], unit=[0,1,0]
  const gravity1Tag=attached?s.label('m₁g',[0,0,0],'force'):null
  const gravity3=attached?s.arrow('m₃g',[0,0,0],[0,-.76,0]):null
  const weight=s.arrow(attached?'Σmg':extra?'m₁g':'mg',anchor,unit)
  const tension=s.arrow(extra?'T(b)':ceiling?'T₁':'T',anchor,unit)
  const rWeight=s.arrow(extra?'m₂g':'mg',anchor,unit)
  const rTension=s.arrow(ceiling?'T₁':extra?'T(b)':'T',anchor,unit)
  const push=s.arrow('',anchor,unit)
  const pushTag=s.label(extra?'F₁':'F',anchor,'force')
  const v=s.arrow(extra?'v₁':'vB',anchor,unit,'velocity')
  const pulleyArrows=focusPulley?[
    s.arrow(extra?'T(c)':'T₂',[0,Y,.31],[0,1.59,0]),
    ...[-R,R].map(dx=>s.arrow(extra?'T(b)':'T₁',[dx,Y,.18],[0,-.8,0]))
  ]:[]
  const labels=pressed?[]:extra?['כוח חיצוני','גוף מודבק','כוחות על הגלגלת']:['הגופים','הגלגלת']
  return {
    span:13,height:10.56,center:[0,4.25,0],view:[.2,.115,1],
    duration:pressed?6:extra?12:Math.sqrt((start-bottom)/.86),
    variants:labels,
    note:pressed?'הכוח F הוא כוח היד על B. בשנייה 4 היד עוזבת ובשנייה 5 הגוף משנה כיוון. כל שנתה קטנה מייצגת חצי מטר.':
      extra&&focusPulley?'מתיחות חוט התקרה שווה לסכום המתיחויות בשני הענפים. עקבו אחרי השינוי בתום שש השניות.':
      extra?(attached?'עד הניתוק החצים מתייחסים לגופים 1 ו־3 יחד. החץ Σmg מראה את סכום כוחות הכבידה עליהם. אחרי 6 שניות גוף 3 נופל חופשית.':'הכוח הנוסף פועל על גוף 1 בשש השניות הראשונות בלבד. הכיוונים החיוביים מסומנים לכל גוף בנפרד.'):
      focusPulley?'שני ענפי החוט מושכים את הגלגלת מטה. עצרו בזמן אפס כדי להשוות למצב שלפני השחרור.':
      'בזמן אפס הכוח F מחזיק את A במנוחה. בהפעלה משחררים אותו, ו־B מתרומם. להמחשה נבחר גובה התחלתי של 4 מטרים לגוף A.',
    update(t){
      let dy,velocity,T,F=0,reading
      if(pressed){
        const dt=Math.max(0,Math.min(2,t-2)), u=Math.max(0,t-4)
        dy=.86*(dt*dt/2+2*u-u*u)
        velocity=dt-2*u
        F=t<2?10:t<4?15:0
        T=t<2?30:t<4?33:24
        reading=`hB = ${format(3.5-dy/.86)} m   ·   vB = ${format(velocity)} m/s   ·   T = ${T} N`
      } else if(extra){
        const accel=attached?10/3:5, dt=Math.min(t,6)
        velocity=accel*dt
        dy=.0097*(accel*dt*dt/2+velocity*(t-dt))
        T=t<6?.5*(10+accel):5
        F=!attached&&t<6?5:0
        reading=`v₁ = ${format(velocity)} m/s   ·   T(b) = ${format(T)} N   ·   T(c) = ${format(2*T)} N`
      } else {
        dy=-.86*t*t; velocity=-2*t; T=t===0?20:24
        reading=`T₁ = ${T} N   ·   T₂ = ${2*T} N   ·   |v| = ${format(Math.abs(velocity))} m/s`
      }
      if(focusPulley){
        const len=.8*T/(extra?7.5:24)
        pulleyArrows[0].delta=[0,2*len,0]
        pulleyArrows[1].delta=pulleyArrows[2].delta=[0,-len,0]
      }
      const yL=(ceiling?bottom:start)-dy, yR=start+dy
      pos(left,-R,yL,0); pos(right,R,yR,0)
      drum.rotation.z=dy/R
      a.setEnds([-R,Y,0],[-R,yL+h*.6,0]); b.setEnds([R,Y,0],[R,yR+h*.6,0])
      name1.pos=[-R,yL,.42]; name2.pos=[R,yR,.5]
      if(pressed){
        const back=Math.max(0,Math.min(1,(t-4)*3))
        pos(arm,-R-back*2,yL+.43+back,0)
        arm.visible=back<1
      }
      if(attached){
        const y3=yL-h-.083-.0485*Math.max(0,t-6)**2
        pos(third,-R,y3,0)
        name3.pos=[-R-1.15,y3,.45]
        name3.visible=third.visible=y3>-.35
        weight.text=t<6?'Σmg':''
        gravity1Tag.visible=t>=6
        gravity1Tag.pos=[-R+1.18,yL-.65,.51]
        vector(gravity3,[-R,y3,.46],[0,-.76,0],t>=6&&y3>.22)
      }
      const baseL=[-R,yL,.51], baseR=[R,yR,.51]
      const factor=extra?.152:.039
      // Two parallel downward forces are separated so both tips remain legible.
      const glued=attached&&t<6
      vector(weight,F>0?[-R+.36,yL,.5]:attached&&!glued?[-R+.63,yL,.5]:baseL,[0,-factor*(extra?glued?10:5:20),0],!focusPulley)
      vector(tension,baseL,[0,T*factor,0],!focusPulley)
      vector(rWeight,baseR,[0,-factor*(extra?5:30),0],!focusPulley)
      vector(rTension,ceiling&&t===0?[R-.37,yR,.5]:baseR,[0,T*factor,0],!focusPulley)
      if(ceiling)vector(push,[R+.54,yR,.5],[0,.7,0],t===0&&!focusPulley)
      else vector(push,[-R-.55,yL,.52],[0,-(extra?.76:F*.062),0],F>0&&!focusPulley)
      pushTag.visible=push.visible
      pushTag.pos=ceiling?[R+1.17,yR+.68,.49]:[-R-1.19,yL+push.delta[1],.49]
      vector(v,[-R-2.33,yL,.49],[0,-Math.sign(velocity)*Math.min(1.15,.55+Math.abs(velocity)*(extra?.02:.25)),0],!focusPulley&&Math.abs(velocity)>.025)
      return reading
    }
  }
}


function wheel(s,x,y,z,r,parent) {
  const side=Math.sign(z),w=pos(s.group(parent),x,y,z)
  disc(s,r,r*.49,[0,0,0],ink,w)
  disc(s,r*.71,r*.51,[0,0,0],steel,w)
  disc(s,r*.56,r*.535,[0,0,0],ivory,w)
  for(let i=0;i<5;i++){
    const a=2*PI*i/5
    disc(s,.108*r,.047,[r*.39*cos(a),r*.39*sin(a),side*r*.268],ink,w)
  }
  disc(s,.23*r,r*.68,[0,0,0],gold,w)
  return w
}
function cartOnTable(s) {
  const c=s.group(), wheels=[]
  const top=3.88, cy=top+.67, pulleyX=2.25, R=.34
  s.box([6.8,.28,2.04],[-1.28,top-.14,0],steel)
  s.box([6.8,.08,2.04],[-1.28,top-.19,0],ink,undefined,.01)
  for(const x of [-4.23,1.68]){
    for(const z of [-.75,.75]){
      s.box([.25,top-.3,.25],[x,(top-.3)/2,z],steel)
      s.box([.35,.15,.35],[x,.075,z],ink)
    }
    s.box([.18,.12,1.6],[x,1.07,0],ink)
  }
  s.box([6.06,.13,.14],[-1.28,1.07,0],steel)
  s.rod([1.85,top-.18,-.18],[pulleyX,cy-R,-.18],.085,ink)
  const drum=pulley(s,pulleyX,cy-R,R,true)
  const plumb=mass(s,.52,.5,orange)
  s.box([1.8,.43,1.24],[0,-.03,0],teal,c,.086)
  s.box([1.66,.18,1.11],[0,.2,0],ivory,c,.052)
  for(const side of [-1,1]){
    s.box([.092,.44,1.22],[side*.861,.174,0],teal,c,.026)
    s.rod([side*.56,-.445,-.615],[side*.56,-.445,.615],.065,ink,c)
    for(const z of [-.56,.56])wheels.push(wheel(s,side*.56,-.445,z,.225,c))
  }
  const l=s.rod([0,0,0],[1,0,0],.026,rope),v=s.rod([0,0,0],[1,0,0],.026,rope)
  const lc=s.label('M',[0,0,0]),lp=s.label('m',[0,0,0])
  const arr=(text,kind='force')=>s.arrow(text,[0,0,0],[0,1,0],kind)
  const M=arr('Mg'), N=arr('N'), T=arr('T'), hold=arr('F'), mg=arr('mg'), Tm=arr('T'), vel=arr('v','velocity')
  s.arrow('x',[-.1,5.84,0],[.93,0,0],'axis')
  s.arrow('y',[4.02,4.28,0],[0,-.93,0],'axis')
  return {
    span:10.6,height:6.8,center:[-.12,3.05,0],view:[.225,.16,1],duration:2,
    note:'בשנייה הראשונה התלמיד מאזן את המתיחות. אחרי השחרור הקרונית נעה ימינה והמשקולת יורדת. החצים מדגישים את כיווני הכוחות.',
    update(t){
      const u=Math.max(0,t-1), x=.5*.625*u*u, shift=6.74*x, X=-2.65+shift, Y=3.22-shift, mX=pulleyX+R
      pos(c,X,cy,0)
      pos(plumb,mX,Y,0)
      lc.pos=[X,cy,.67]; lp.pos=[mX,Y,.24]
      l.setEnds([X+.9,cy,0],[pulleyX,cy,0])
      v.setEnds([mX,Y+.29,0],[mX,cy-R,0])
      drum.rotation.z=-shift/R
      for(const wheel of wheels)wheel.rotation.z=-shift/.225
      const baseC=[X,cy,.68], baseM=[mX,Y,.26], force=t<1?.4:.375
      vector(M,baseC,[0,-1.12,0])
      vector(N,baseC,[0,1.12,0])
      vector(T,baseC,[3.41*force,0,0])
      vector(hold,baseC,[-1.364,0,0],t<1)
      vector(mg,baseM,[0,-.89,0])
      vector(Tm,baseM,[0,2.225*force,0])
      vector(vel,[X+.54,cy+.81,.5],[1.66*u,0,0],u>.07)
      return `a = ${t<1?'0':'0.625'} m/s²   ·   T = ${force.toFixed(3)} N   ·   x = ${format(x,3)} m`
    }
  }
}

function ramp(s,returns,variant) {
  const mu=[.10,.15,.20,.25,.30][variant]||.10
  const phi=returns?Math.asin(.25):-Math.atan(3.44/9.4)
  const a=[2.5,2,1.6,1.1,.6][variant]||2.5
  const length=8.25, depth=2.06, drop=Math.abs(sin(phi))*length
  const slab=s.group()
  slab.rotation.z=phi
  const tri = new THREE.Shape()
  const half=length/2, edge=half*cos(phi)
  tri.moveTo(-edge,-drop/2)
  tri.lineTo(edge,-drop/2)
  tri.lineTo(returns?edge:-edge,drop/2)
  tri.closePath()
  const wedge=new THREE.Mesh(new THREE.ExtrudeGeometry(tri,{depth:depth-.19,bevelEnabled:false}),
    new THREE.MeshStandardMaterial({color:'#c6d3d8',roughness:.72}))
  wedge.position.z=-(depth-.19)/2
  wedge.castShadow=wedge.receiveShadow=true
  s.root.add(wedge)
  s.box([length+.06,.13,depth],[0,.015,0],ink,slab,.032)
  s.box([length+.05,.055,depth+.02],[0,.102,0],steel,slab,.015)
  s.box([length+.7,.16,depth+.45],[0,-drop/2-.08,0],ivory)
  const body=s.group(slab)
  s.box([.96,.67,.88],[0,0,0],teal,body,.06)
  s.box([.96,.088,.92],[0,-.29,0],orange,body,.022)
  s.box([.37,.025,.36],[0,.34,0],ink,body,.015)
  for(let j=-12;j<=12;j++) {
    const major=(j+12)%3===0
    s.box([.018,.009,major?.31:.16],[j*.275,.134,major?.85:.925],major?ivory:ink,slab,0)
  }
  const tangent=(n)=>[cos(phi)*n,sin(phi)*n,0], normal=(n)=>[-sin(phi)*n,cos(phi)*n,0]
  const axis=returns?[-4.03,2.24,.1]:[2.74,2.24,.1]
  s.arrow('x',axis,tangent(.85),'axis')
  s.arrow('y',axis,normal(.85),'axis')
  const n=s.arrow('N',[0,0,0],normal(1.33))
  const g=s.arrow('mg',[0,0,0],[0,-1.4,0])
  const f=s.arrow('fₖ',[0,0,0],tangent(-1))
  const v=s.arrow('v',[0,0,0],tangent(1),'velocity')
  const cornerX=returns?-edge:edge
  const arcPts=Array.from({length:14},(_,i)=>[cornerX+(returns?1:-1)*1.05*cos(i*phi/13),-drop/2+1.05*Math.abs(sin(i*phi/13)),.961])
  s.line(arcPts,ink)
  const angleLabel=s.label('α',[cornerX+(returns?1:-1)*1.39,-drop/2+1.39*Math.abs(sin(phi/2)),.96])
  return {
    span:11.33,height:6.9,center:[0,.35,0],view:[.165,.22,1],
    duration:returns?6:Math.sqrt(8/a),
    variants:returns?[]:[.10,.15,.20,.25,.30].map(m=>'μ = '+m.toFixed(2)),
    note:returns?'אחרי שתי שניות הגוף מחליף כיוון. שימו לב להיפוך כיוון החיכוך.':
      'בחרו מדידה מהטבלה. לצורך ההשוואה הגוף מתחיל ממנוחה ועובר ארבעה מטרים בכל הרצה. החצים מציינים כיוונים.',
    update(t){
      const up=t<2, turns=returns&&Math.abs(t-2)<.001
      const x=returns?(up?8*t-2*t*t:8-.5*(t-2)**2):a*t*t/2
      const velocity=returns?(up?8-4*t:2-t):a*t
      const delta=returns?x*.825-3.3:x*1.65-3.3
      const height=.4645
      pos(body,delta,height,0)
      const X=delta*cos(phi)-height*sin(phi), Y=delta*sin(phi)+height*cos(phi)
      const p=[X,Y,.455]
      n.pos=g.pos=p
      angleLabel.visible=Math.abs(X-angleLabel.pos[0])>.36
      vector(f,p,tangent(returns?(up?-1:1):-(.58+mu*1.82)),!turns)
      const speed=Math.abs(velocity)
      vector(v,[X-.75*sin(phi),Y+.75*cos(phi),.455],tangent(Math.sign(velocity)*(.43+.13*speed)),speed>.05)
      if(turns)return `x = 8 m   ·   v = 0 m/s   ·   a: −4 → −1 m/s²`
      if(returns)return `x = ${format(x)} m   ·   v = ${format(velocity)} m/s   ·   a = ${up?'−4':'−1'} m/s²`
      return `μ = ${mu.toFixed(2)}   ·   a = ${a.toFixed(1)} m/s²   ·   v = ${format(velocity)} m/s`
    }
  }
}


function car(s,variant) {
  const hill=variant===2, left=variant===1
  const alpha=25*PI/180, slope=hill?alpha:0
  const road=s.group()
  road.rotation.z=slope
  const car=s.group(road)
  const wheels=[], dashes=[]
  s.box([18,.17,3.95],[0,-.085,0],steel,road)
  for(const z of [-1.74,1.74])s.box([18,.016,.07],[0,.009,z],ivory,road,0)
  for(let j=0;j<12;j++){
    const mark=s.box([.86,.015,.126],[0,.009,1.34],ivory,road,0)
    dashes.push(mark)
  }
  // Sectional view of the car with the near wall and side windows removed.
  s.box([4.89,.56,1.94],[0,.84,0],teal,car,.13)
  s.box([4.56,.148,1.89],[-.04,1.14,0],ink,car,.05)
  s.box([5.12,.14,1.97],[0,.655,0],ink,car,.052)
  for(const side of [-1,1]){
    for(const z of [-.94,.94]){
      s.rod([2.24*side,1.1,z],[1.75*side,3.43,z],.09,ink,car)
      wheels.push(wheel(s,1.54*side,.54,z,.54,car))
    }
    s.box([.16,.135,1.52],[2.41*side,1,0],side===1?gold:orange,car)
    s.box([.09,.095,.21],[2.425*side,1,.68],ivory,car)
  }
  s.box([3.8,.17,2.15],[0,3.49,0],teal,car,.084)
  s.box([.62,.09,.47],[0,3.36,0],steel,car,.032)
  s.rod([0,3.38,-.14],[0,3.31,.14],.085,gold,car)
  const meter=pos(s.group(car),0,3.31,0)
  meter.rotation.z=-alpha
  s.rod([0,0,0],[0,-1.54,0],.027,ink,meter)
  s.cylinder(.128,.719,[0,-.738,0],ivory,meter)
  for(const y of [-.37,-1.105])s.cylinder(.142,.07,[0,y,0],steel,meter)
  for(let j=0;j<8;j++)s.box([j%2===0?.14:.083,.017,.012],[0,-.478-.072*j,.129],ink,meter,0)
  const ring=hill?-.80:-.925
  s.cylinder(.139,.055,[0,ring,0],orange,meter)
  s.ball(.199,[0,-1.54,0],gold,meter)
  s.line([[0,3.31,0],[0,1.38,0]],ink,true,car)
  const sign=-1
  s.line(Array.from({length:15},(_,i)=>[sign*1.1*sin(alpha*i/14),3.31-1.1*cos(alpha*i/14),.02]),ink,false,car)
  const world=(x,y,z)=>[x*cos(slope)-y*sin(slope),x*sin(slope)+y*cos(slope),z]
  s.label('α',world(sign*.23,2.46,.03))
  const P=world(sign*1.54*sin(alpha),3.31-1.54*cos(alpha),.17)
  s.arrow('mg',P,[0,-1.14,0])
  s.arrow('T',P,[hill?0:1.14*Math.tan(alpha),1.14,0])
  s.arrow('x',[-4.01,3.46,0],[.82,0,0],'axis')
  s.arrow('y',[-4.01,3.46,0],[0,.82,0],'axis')
  const v=s.arrow('v',world(.3,4.04,.26),[1,0,0],'velocity')
  if(!hill)s.arrow('a',[2.22,2.78,.07],[1.15,0,0],'acceleration')
  const accel=hill?0:10*Math.tan(alpha), speed0=hill?6:left?-15:1
  return {
    span:10.15,height:6.74,center:[0,1.98,0],view:[.198,.118,1],duration:3,
    variants:['האצה ימינה','נסיעה שמאלה','עלייה במהירות קבועה'],
    note:'המצלמה עוקבת אחרי המכונית. הכוחות והתאוצה מתוארים ביחס לכביש. להמחשה נבחרו זווית של 25° ומהירויות התחלתיות לדוגמה.',
    update(t){
      const velocity=speed0+accel*t, d=(speed0*t+.5*accel*t*t)/.64
      for(const wheel of wheels)wheel.rotation.z=-d/.54
      dashes.forEach((m,i)=>{m.position.x=((i*1.5-d)%18+18)%18-9})
      v.delta=world(Math.sign(velocity)*(.55+.1*Math.abs(velocity)),0,0)
      return `v = ${format(velocity)} m/s   ·   a = ${format(accel)} m/s²   ·   T / mg = ${format(hill?1:1/cos(alpha),3)}`
    }
  }
}

export default function generalScenes(id,s,variant=0) {
  switch(id){
    case '1998-3': return car(s,variant)
    case '2002-2': return cartOnTable(s)
    case '2003-2': return ramp(s,true,variant)
    case '2015-2': return ramp(s,false,variant)
    case '1999-2':
    case '2008-3':
    case '2021-2': return atwood(id,s,variant)
    default: throw new Error('Unknown dynamics question '+id)
  }
}
