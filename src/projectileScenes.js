import * as THREE from 'three'

const green='#07685d', orange='#ee643f', slate='#a2b2ba', stone='#e6ebea', ink='#344557', gold='#efb440', white='#ffffff'
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x))
const read = x => (Math.abs(x)<.005?0:x).toFixed(2)
const gravity = 10
const down = [0,-1.05,0]
const origin = [0,0,0]
const track=(s,f,duration,color=green)=>s.line(Array.from({length:65},(_,i)=>f(duration*i/64)),color,true)
const move=(obj,pos)=>obj.position.set(...pos)
const axes=(s,x,y,z=0,sign=1,size=.88)=>{
  s.arrow('x',[x,y,z],[size,0,0],'axis')
  s.arrow('y',[x,y,z],[0,sign*size,0],'axis')
}
const pad=(s,start,end,depth=3,col='#cfddda')=>{
  const x=(start+end)/2
  s.box([end-start,.18,depth],[x,-.09,0],col,s.root,.075)
  s.box([end-start-.1,.085,depth-.1],[x,-.2,0],slate,s.root,.035)
}
function disc(s,x,z=0,r=.3,col=green,y=.008) {
  s.cylinder(r,.012,[x,y,z],col)
  s.cylinder(r*.67,.012,[x,y+.007,z],stone)
  s.cylinder(r*.32,.012,[x,y+.014,z],col)
}
function gauge(s,x,h,n,z=-.23) {
  s.rod([x,.03,z],[x,h,z],.021,slate)
  for(let i=0;i<=n;i++){
    const y=Math.max(.03,h*i/n)
    s.rod([x-.09,y,z],[x+.09,y,z],.02,i===n||!i?green:slate)
  }
}
// The figures represent point particles. The geometric floor is offset by the drawn radius.
function particle(s,r,col,velFactor=.18,weight=1.04,vertical=false) {
  const mesh=s.ball(r,origin,col)
  const weightArrow=s.arrow('mg',origin,[0,-weight,0])
  const velocityArrow=s.arrow('v',origin,[1,0,0],'velocity')
  return {mesh, weightArrow, velocityArrow, at(p,v,active=true) {
    move(mesh,p)
    const [x,y,z]=p, speed=Math.hypot(...v)
    weightArrow.pos=vertical?[x-r*.7,y,z]:p
    weightArrow.visible=active
    velocityArrow.pos=vertical?[x+r*.7,y,z]:p
    velocityArrow.delta=v.map(c=>c*velFactor)
    velocityArrow.visible=active && speed*velFactor>.20
  }}
}
function athletics(s,i) {
  const vx=74/3.6, vy=vx*Math.tan(42*Math.PI/180), H=vy*vy/(2*gravity)
  const L=vx*vy/gravity, h=H-i, duration=Math.sqrt(2*h/gravity), u=L/duration
  const k=.218, r=.16, end=L*k
  const pos=t=>[k*u*t,r+k*(h-5*t*t),0]
  pad(s,-1.45,end+1.55,3.4,'#87b39a')
  // Lanes and measuring marks at the landing sector.
  for(const z of [-1.22,-.65,.65,1.22]) s.box([end+2.95,.012,.038],[end/2+.05,.005,z],white)
  for(let n=0;n<=40;n+=2) {
    const major=n%10===0
    s.box([.028,.012,major?.47:.21],[n*k,.01,major?.89:.76],white)
    if(major) s.box([.055,.17,.065],[n*k,.095,-1.24],n%20===0?gold:green)
  }
  s.line([[0,.01,0],[0,h*k+r,0]],slate,true)
  gauge(s,-.39,h*k+r,4)
  s.label(i?'H − 1':'H',[-1.05,2.44,0])
  disc(s,end)
  s.label('L',[end-.62,.15,1.3])
  track(s,pos,duration)
  const p=particle(s,r,orange,.056)
  // The long axis is a schematic marker for the tracked sporting implement.
  s.rod([-.77,0,0],[.77,0,0],.042,ink,p.mesh)
  for(const sign of [-1,1]){
    s.rod([sign*.23,0,0],[sign*.48,0,0],.046,gold,p.mesh)
  }
  axes(s,-.85,.04,1)
  return {duration,span:12.5,height:6.7,center:[4.32,2.05,0],view:[.17,.22,1],variants:['הטלה ראשונה','הטלה שנייה'],
    note:'הנקודה מייצגת את מרכז המסה של הכידון מרגע השיא. המרחק האופקי עד הקרקע זהה בשתי ההטלות.',
    update(t){
      p.at(pos(t),[u,-gravity*t,0])
      p.mesh.rotation.z=Math.atan2(-gravity*t,u)
      return `x = ${read(u*t)} m   ·   y = ${read(h-5*t*t)} m   ·   v = ${read(Math.hypot(u,gravity*t))} m/s`
    }}
}

function quadcopter(s) {
  const drone=s.group()
  const rotors=[]
  s.box([1.16,.32,.67],[0,.06,0],green,drone,.145)
  s.box([.78,.25,.59],[0,.22,0],stone,drone,.11)
  s.ball(.092,[.553,.1,.18],gold,drone)
  const lens=s.cylinder(.135,.16,[.29,-.105,.32],ink,drone)
  lens.rotation.x=Math.PI/2
  s.ball(.075,[.29,-.105,.411],'#8cd1db',drone)
  for(const sign of [-1,1]) {
    s.box([.37,.07,.07],[sign*.49,-.32,0],ink,drone)
    for(const side of [-1,1]) {
      const x=sign*.96,z=side*.61
      s.rod([sign*.32,.07,.17*side],[x,.15,z],.063,ink,drone)
      s.cylinder(.11,.16,[x,.185,z],slate,drone)
      s.cylinder(.078,.085,[x,.303,z],ink,drone)
      const rotor=s.group(drone)
      rotor.position.set(x,.288,z)
      s.box([.94,.024,.102],origin,ink,rotor,.01)
      s.box([.102,.024,.94],origin,ink,rotor,.01)
      rotors.push(rotor)
      s.rod([sign*.26,-.07,side*.145],[sign*.49,-.32,0],.034,slate,drone)
    }
  }
  return {drone,rotors}
}
function droneDrop(s,i) {
  const angle=i?Math.PI/6:0
  const u=3*Math.cos(angle),w=-3*Math.sin(angle)
  const flight=(w+Math.sqrt(w*w+120))/10
  const count=i?1:3, duration=flight+(count-1)*.5
  const k=.82, r=.133, h=6*k+r, {drone,rotors}=quadcopter(s)
  const pos=(t,n)=>[u*k*t,h+k*(w*(t-.5*n)-5*(t-.5*n)**2),0]
  const colors=[orange,gold,green]
  const balls=colors.slice(0,count).map((col,n)=>{
    const b=s.ball(r,origin,col)
    disc(s,pos(flight+n*.5,n)[0],0,.27,col)
    return b
  })
  const force=s.arrow('mg',origin,down)
  const velocity=s.arrow('v',origin,[1,0,0],'velocity')
  pad(s,-1.82,6.94,2.85)
  axes(s,-1.18,.03,.8)
  gauge(s,-.7,h,6,-.58)
  s.label('6 m',[-1.32,h*.53,-.6])
  drone.rotation.z=-angle
  if(i) track(s,t=>pos(t,0),flight)
  return {duration,span:12.1,height:8.25,center:[i?1.9:2.76,2.84,0],view:[.13,.125,1],
    variants:['שלושה כדורים','הנמכה ב־30°'],
    note:i?'להמחשה נבחרה זווית של 30° מתחת לאופק. המהירות ההתחלתית נשארת 3 מ׳ לשנייה.':'החצים עוקבים אחרי הכדור ששהה באוויר הכי הרבה זמן ועדיין לא נחת. עצרו כעבור שנייה והשוו את המרווחים האנכיים.',
    update(t){
      move(drone,[k*u*t,h+.57+k*w*t,0])
      rotors.forEach((p,j)=>p.rotation.y=(j%2?1:-1)*t*44+j)
      let lead=count-1
      for(let j=balls.length-1;j>=0;j--){
        balls[j].visible=t>=.5*j
        const end=flight+.5*j
        move(balls[j],pos(clamp(t,j*.5,end),j))
        if(t<end-.00001 && balls[j].visible)lead=j
      }
      const tau=t-.5*lead, p=pos(t,lead)
      force.pos=[p[0]-.10,p[1],0]
      velocity.pos=[p[0]+.10,p[1],0]
      // Preserve the velocity direction while keeping the tip in the frame.
      const factor=Math.min(.34,1.38/Math.hypot(u,w-10*tau))
      velocity.delta=[factor*u,factor*(w-10*tau),0]
      return `x = ${read(u*t)} m   ·   y = ${read(6+w*tau-5*tau*tau)} m   ·   v = ${read(Math.hypot(u,w-10*tau))} m/s`
    }}
}
function experiment(s,i) {
  const heights=[25,10,20,30,40,50]
  const h=heights[i],u=15,duration=Math.sqrt(h/5),distance=duration*u
  const k=Math.min(7.42/distance,4.79/h),r=.155,H=h*k
  pad(s,-2.27,8.54,2.82,'#d9e3e4')
  const pos=t=>[u*t*k,r+k*(h-5*t*t),0]
  track(s,pos,duration)
  s.box([.9,.14,1.13],[-.86,.07,0],ink)
  for(const z of [-.27,.27]) {
    s.cylinder(.063,H,[-.86,H/2,z],slate)
    s.cylinder(.082,.16,[-.86,.22,z],green)
  }
  s.box([1.37,.155,1],[-.642,H-.078,0],green)
  s.box([.4,.2,.78],[-.86,H-.22,0],slate)
  s.box([.21,.21,.17],[-.86,H-.22,.43],gold)
  gauge(s,-1.56,H,h/5)
  s.label(`${h} m`,[-2.21,H/2,0])
  disc(s,distance*k)
  const stride=h===10?2:5
  for(let j=0;j<=8.3/k;j+=stride) s.box([.026,.025,.24],[j*k,.009,1.19],slate)
  axes(s,.1,.035,1.04)
  const p=particle(s,r,orange,.069)
  return {duration,span:12.3,height:7.47,center:[3.15,2.12,0],view:[.18,.17,1],
    variants:heights.map(h=>`${h} מ׳`),note:'המודל משתמש במהירות שחושבה מקו המגמה. הטווח התאורטי עשוי לסטות מעט מהמדידות. קנה המידה מותאם לכל גובה.',
    update(t) {
      p.at(pos(t),[u,-10*t,0])
      return `x = ${read(u*t)} m   ·   y = ${read(h-5*t*t)} m   ·   x² = ${read((u*t)**2)} m²`
    }}
}
function tower(s,h,w=2.35) {
  const depth=1.85,x=-w/2
  s.box([w-.14,h-.04,depth],[x,h/2-.03,0],'#d8dfdc',s.root,.046)
  s.box([w,.13,depth+.14],[x,h-.065,0],ink)
  s.box([w-.32,.2,depth-.15],[x,.1,0],slate)
  const floors=Math.max(3,Math.floor(h/.93)), pitch=(h-.24)/floors
  for(let row=0;row<floors;row++){
    const y=.12+pitch*(row+.5)
    for (let j=0;j<3;j++){
      const cx=x+w*(j-1)*.27
      s.box([w*.187,pitch*.52,.064],[cx,y,depth/2],row===0&&j===1?green:'#829ea6')
      s.box([w*.2,.044,.104],[cx,y-pitch*.28,depth/2+.015],white)
    }
    for(let j=-1;j<=1;j+=2)s.box([.047,pitch*.5,.46],[-.066,y,j*.38],'#829ea6')
  }
  s.box([.51,.25,.73],[x-.55,h+.125,-.27],slate)
  s.rod([x-.55,h+.2,-.27],[x-.55,h+.64,-.27],.026,ink)
  s.ball(.05,[x-.55,h+.64,-.27],orange)
}
function rooftop(s,i) {
  const k=.102,r=.197,duration=4,acc=i?20:0
  const pos=t=>[k*.5*acc*Math.max(t-3,0)**2,k*(40+10*t-5*t*t)+r,0]
  pad(s,-3.4,4.04)
  tower(s,40*k,2.69)
  axes(s,2.54,.03,.51)
  track(s,pos,duration)
  const p=particle(s,r,orange,.058,1,true)
  const extra=s.arrow('F',origin,[2,0,0])
  s.line([[0,pos(3)[1],0],[1.66,pos(3)[1],0]],slate,true)
  s.label('C',[1.88,pos(3)[1],0])
  s.label('B',[.97,pos(1)[1],0])
  return {duration,span:9.6,height:8.43,center:[.27,1.96,0],view:[.22,.13,1],
    variants:['זריקה אנכית','כוח אופקי מ־C'],
    note:i?'להמחשה מ־C נבחר כוח קבוע ימינה שגודלו פעמיים המשקל. נעקוב אחרי הגובה וזמן הפגיעה.':'הנקודה B היא השיא. גם ברגע שבו המהירות אפס, הכבידה ממשיכה לפעול.',
    update(t) {
      const xy=pos(t),vx=acc*Math.max(t-3,0),vy=10-10*t
      p.at(xy,[vx,vy,0])
      extra.pos=xy
      extra.visible=!!i&&t>=3
      if(extra.visible)p.velocityArrow.pos=xy
      return `y = ${read(40+10*t-5*t*t)} m   ·   vᵧ = ${read(vy)} m/s   ·   vₓ = ${read(vx)} m/s`
    }}
}

function football(s,i){
  const alpha=55*Math.PI/180,speed=i?13:11.5
  const u=speed*Math.cos(alpha),v=speed*Math.sin(alpha),duration=11/u,k=.733,r=.174
  const pos=t=>[k*u*t,r+k*(v*t-5*t*t),0]
  const gx=11*k,gw=7.32*k/2,gh=2.44*k+r
  pad(s,-1.6,gx+2.04,6.85,'#8bbda3')
  for(let n=0;n<5;n++)s.box([1.14,.012,6.77],[-.92+n*2.28,.002,0],'#7cb394',s.root,0)
  for(const x of [gx,gx-5.5*k])s.box([.065,.018,6.765],[x,.011,0],white,s.root,0)
  s.cylinder(.135,.018,[0,.012,0],white)
  for(const z of [-gw,gw]){
    s.rod([gx,0,z],[gx,gh,z],.053,white)
    s.rod([gx,gh,z],[gx+1.22,.04,z],.032,stone)
    s.rod([gx,0,z],[gx+1.22,0,z],.036,white)
    for(let j=1;j<7;j++){
      s.line([[gx,gh*j/7,z],[gx+1.22*(1-j/7),gh*j/7,z]],stone)
      s.line([[gx+1.22*j/7,0,z],[gx+1.22*j/7,gh*(1-j/7),z]],stone)
    }
  }
  s.rod([gx,gh,-gw],[gx,gh,gw],.052,white)
  s.rod([gx+1.22,0,-gw],[gx+1.22,0,gw],.038,white)
  for(let j=1;j<19;j++) {
    const z=gw*(j/9-1)
    s.line([[gx,gh,z],[gx+1.22,0,z]],slate)
  }
  for(let j=1;j<8;j++) {
    const a=j/8
    s.line([[gx+1.22*a,gh*(1-a),-gw],[gx+1.22*a,gh*(1-a),gw]],slate)
  }
  const p=particle(s,r,white,.12)
  // The twelve pentagonal panels sit at the vertices of a regular icosahedron.
  const t=(1+Math.sqrt(5))/2
  for(const a of [-1,1])for(const b of [-t,t])for(const vec of [[0,a,b],[a,b,0],[b,0,a]]) {
    const normal=new THREE.Vector3(...vec).normalize()
    const patch=s.mesh(new THREE.CircleGeometry(.43*r,5),normal.clone().multiplyScalar(r*1.002).toArray(),ink,p.mesh)
    patch.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),normal)
  }
  track(s,pos,duration,ink)
  axes(s,-1.15,1.03,-.13,1,.67)
  s.label('2.44 m',[gx+.37,gh+.36,gw])
  return {duration,span:13.24,height:7.83,center:[4.31,1.92,0],view:[-.54,.245,1],variants:['הבעיטה הנתונה','בעיטה מהירה יותר'],
    note:i?'להשוואה בלבד נבחרה מהירות 13 מ׳ לשנייה. שימו לב לגובה הכדור כשהוא חולף בקו השער.':'הכדור נחשב נקודתי. התנועה מסתיימת במישור קו השער. קו המשקוף נמדד ביחס לגובה מרכז הכדור בתחילת הבעיטה.',
    update(t){
      p.at(pos(t),[u,v-10*t,0])
      p.mesh.rotation.z=-6*t
      return `v₀ = ${speed} m/s   ·   x = ${read(u*t)} m   ·   y = ${read(v*t-5*t*t)} m`
    }}
}
// A skater holding the toy at the origin of its vertical coordinate system.
function skater(s) {
  const model=s.group(), skin='#c88d6e'
  for(const side of [-1,1]){
    const z=side*.152,x=-.77+side*.24
    s.rod([-.84,.98,z],[x+.16,.62,z],.112,ink,model)
    s.ball(.116,[x+.16,.62,z],ink,model)
    s.rod([x+.16,.62,z],[x,.244,z],.087,ink,model)
    s.box([.43,.193,.19],[x+.066,.212,z],green,model,.08)
    s.box([.42,.05,.186],[x+.055,.128,z],stone,model)
    for(const dx of [-.11,.045,.2]){
      const wheel=s.cylinder(.075,.105,[x+dx,.078,z],ink,model)
      wheel.rotation.x=Math.PI/2
      const axle=s.cylinder(.028,.111,[x+dx,.078,z],gold,model)
      axle.rotation.x=Math.PI/2
    }
  }
  s.box([.416,.576,.522],[-.826,1.19,0],green,model,.14).rotation.z=-.13
  s.cylinder(.102,.206,[-.79,1.502,0],skin,model)
  s.ball(.223,[-.745,1.736,0],skin,model)
  const helmet=s.ball(.256,[-.784,1.852,0],gold,model)
  helmet.scale.y=.647
  s.box([.194,.041,.339],[-.567,1.84,0],gold,model,.016)
  for(const side of [-1,1]){
    const z=side*.245
    s.ball(.026,[-.577,1.736,z*.56],ink,model)
    s.rod([-.803,1.356,z],[-.563,1.135,z],.082,green,model)
    s.rod([-.577,1.135,z],[-.182,1.304,z*.47],.063,skin,model)
    s.ball(.079,[-.175,1.309,z*.47],skin,model)
  }
  const y=1.31
  s.cylinder(.185,.067,[0,y-.033,0],ink,model)
  for(const [dy,rad] of [[0,.151],[.175,.229],[.35,.303]]){
    const ring=s.mesh(new THREE.TorusGeometry(rad,.021,8,32),[0,y+dy,0],green,model)
    ring.rotation.x=Math.PI/2
  }
  for(let n=0;n<9;n++){
    const a=n*Math.PI*2/9, x=Math.cos(a),z=Math.sin(a)
    s.rod([x*.151,y,z*.151],[x*.303,y+.35,z*.303],.012,slate,model)
  }
  return model
}
function basket(s,i) {
  const duration=1.4,k=1.42,r=.148,y=1.31+r,u=i===1?0:3
  const pos=t=>[u*t*k,y+k*(7*t-5*t*t),0]
  pad(s,-3.14,7.42,2.76)
  s.box([10.22,.021,.067],[2.14,.01,1.01],white)
  s.box([10.22,.021,.067],[2.14,.01,-1.01],white)
  const person=skater(s)
  const p=particle(s,r,orange,.19,1,i===1)
  track(s,pos,duration)
  s.line([[-2.74,y,0],[6.75,y,0]],slate,true)
  axes(s,-2.79,y,.4,1,.76)
  s.label('y = 0',[6.99,y+.22,.12])
  return {duration,span:11.24,height:7.1,center:[2.09,2.61,0],view:[.16,.14,1],
    variants:['גלישה קבועה','מנוחה','עצירה בשיא'],
    note:i===2?'יוסי עוצר כעבור 0.7 שניות. הכדור שומר על מהירותו האופקית גם כשהסלסילה נעצרת.':'הקו המקווקו האופקי מסמן את גובה תחתית הסלסילה. הכדור בתנועה חופשית מרגע העזיבה ועד שובו לגובה ההתחלה.',
    update(t){
      const x=u*(i===2?Math.min(t,.7):t)
      person.position.x=x*k
      p.at(pos(t),[u,7-10*t,0])
      return `y = ${read(7*t-5*t*t)} m   ·   Δx = ${read(u*t-x)} m`
    }}
}
function balls(s,i) {
  const duration=.3,u=20,v=i?20:0,k=i?.78:1.25,r=.184
  const h=1.8*k
  const pos=t=>[k*u*t,r+h+k*(v*t-5*t*t),0]
  pad(s,-1.74,6*k+1.44,2.55)
  for(const x of [0,6*k]){
    s.cylinder(.279,.12,[x,.06,-.513],ink)
    s.cylinder(.061,h,[x,h/2,-.513],slate)
    s.box([.39,.083,.25],[x,h-.042,-.506],green)
  }
  axes(s,-1.23,.05,.8)
  const a=particle(s,r,green,i?.051:.071,.88),b=particle(s,r,orange,.055,.88,true)
  track(s,pos,duration,green)
  s.line([[k*6,h+r,0],pos(duration)],orange,true)
  const level=s.rod([0,h+r,0],[6*k,h+r,0],.009,slate)
  const A=s.label('א',[0,h+r+.52,0]),B=s.label('ב',[6*k,h+r+.52,0])
  return {duration,span:i?9.9:11.54,height:i?8.08:5.64,center:[k*3,i?3.26:1.6,0],view:[.18,.18,1],
    variants:['שחרור בו־זמני','רכיב התחלתי מעלה'],note:'בניסוי המעבדתי שני הכדורים מתחילים באותו גובה. הקו המחבר ביניהם מראה אם הם נשארים באותו גובה.',
    update(t){
      const p=pos(t),q=[6*k,p[1],0],far=q[0]-p[0]>.81
      a.at(p,[u,v-10*t,0]);b.at(q,[0,v-10*t,0],far)
      const rise=i?-.63:.52
      A.pos=[p[0]-.49,p[1]+rise,0];B.pos=[q[0]+.48,q[1]+rise,0]
      level.setEnds(p,q)
      return `x₁ = ${read(u*t)} m   ·   y₁ = y₂ = ${read(1.8+v*t-5*t*t)} m`
    }}
}
function planet(s){
  const r=.158,k=.3,duration=4,H=5.63
  const pos=(t,u)=>[k*u*t,H-k*t*t,0]
  pad(s,-1.18,8.47,2.43)
  const z=-.29
  s.box([8.04,H+.17,.10],[3.68,H/2,z-.07],stone)
  for(let n=0;n<=26;n+=2)s.line([[k*n,H,z],[k*n,H-18*k,z]],'#bfcccf')
  for(let n=0;n<=18;n+=2)s.line([[0,H-k*n,z],[26*k,H-k*n,z]],'#bfcccf')
  axes(s,-1.36,H+.47,0,-1,.71)
  const data=[{u:0,col:ink,name:'ב'},{u:3,col:green,name:'א'},{u:6,col:orange,name:'ג'}]
  const probes=data.map(({u,col,name},index)=>{
    const ghost=[1,2,3,4].map(t=>s.ball(.081,pos(t,u),col))
    const mesh=s.ball(r,origin,col)
    const lbl=s.label(name,origin)
    return {mesh,ghost,lbl,index,u}
  })
  const g=s.arrow('mg',origin,[0,-1,0]),v=s.arrow('v',origin,[1,0,0],'velocity')
  return {duration,span:10.4,height:8.69,center:[3.55,2.59,0],view:[.165,.09,1],variants:[],
    note:'כמו בתרשים המקורי, הכיוון החיובי של y הוא מטה. הכדורים משאירים עקבות אחת לשנייה. חצי הכוח והמהירות מתייחסים לגוף א.',
    update(t){
      for(const {mesh,ghost,lbl,index,u} of probes) {
        const p=pos(t,u)
        move(mesh,p)
        ghost.forEach((o,j)=>o.visible=t>=j+1)
        lbl.pos=[p[0]+(index-1)*.43,p[1]+.54,0]
        lbl.visible=t>.5
      }
      g.pos=v.pos=pos(t,3)
      v.delta=[.79,-2*t*.79/3,0]
      return `y = ${read(t*t)} m   ·   x₁ = ${read(3*t)} m   ·   x₂ = 0 m   ·   x₃ = ${read(6*t)} m`
    }}
}
function push(s,i) {
  const k=.838,r=.182,duration=1,u=i===2?0:5,a=i?2:0
  const pos=t=>[k*(u*t+a*t*t/2),r+k*(5-5*t*t),0]
  pad(s,-3.55,6.41,3.25)
  tower(s,k*5,2.65)
  axes(s,-.42,.03,1.24)
  disc(s,k*(u+a/2))
  track(s,pos,duration)
  const p=particle(s,r,orange,.137,1.24,i===2)
  const f=i?s.arrow('F',origin,[1.07,0,0]):null
  return {duration,span:11.86,height:7.21,center:[1.23,1.93,0],view:[.25,.16,1],
    variants:['כבידה בלבד','תוספת כוח ימינה','ממנוחה עם כוח ימינה'],
    note:i?'פועל כוח אופקי קבוע של 0.2 ניוטון. אורכי חצי הכוחות מוגדלים לצורך קריאה ואינם בקנה מידה משותף.':'הכדור נזרק אופקית. לאחר העזיבה אין כוח אופקי, ולכן רכיב המהירות האופקי נשמר.',
    update(t) {
      const p0=pos(t)
      p.at(p0,[u+a*t,-10*t,0])
      if(f)f.pos=p0
      if(i===1)p.velocityArrow.pos=[p0[0],p0[1]-.15,0]
      return `x = ${read(u*t+a*t*t/2)} m   ·   y = ${read(5-5*t*t)} m   ·   v = ${read(Math.hypot(u+a*t,10*t))} m/s`
    }}
}
export default function projectileScenes(id,s,variant=0) {
  const scenes={'2025-1':athletics,'2023-3':droneDrop,'2021-3':experiment,'2019-1':rooftop,'2017-1':football,
    '2005-1':basket,'2004-1':balls,'1993-1':planet,'1990-1':push}
  return scenes[id](s,variant)
}
