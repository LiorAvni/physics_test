import * as T from 'three'
const {sin,cos,sqrt,tan,PI,atan,acos}=Math,turn=2*PI, rad=PI/180
const teal=0x07685d,red=0xf36540,steel=0x8b9fac,dark=0x344557,gray=0xe6ebea,gold=0xefa62e, white=0xfffbf5
function person(s,parent,p,scale=1){
 const g=s.group(parent);g.position.set(...p);g.scale.setScalar(scale)
 const skin=0xd79868
 s.ball(.14,[0,.42,0],skin,g)
 s.ball(.143,[.018,.466,0],dark,g).scale.y=.79
 s.box([.23,.44,.36],[0,.075,0],red,g,.087)
 for(const j of [-1,1]){
  s.rod([0,-.08,.102*j],[0,-.55,.12*j],.071,dark,g)
  s.box([.23,.11,.146],[-.038,-.575,.12*j],dark,g)
  s.rod([0,.205,.17*j],[-.083,-.081,.25*j],.056,teal,g)
  s.ball(.062,[-.083,-.09,.25*j],skin,g)
 }
 return g
}
function car(s,g,c,scale){
 const k=s.group(g); k.scale.setScalar(scale)
 s.box([.79,.31,1.56],[0,.3,0],c,k,.11)
 s.box([.68,.32,.89],[0,.51,.09],dark,k,.115)
 s.box([.65,.062,.72],[0,.663,.1],c,k)
 for(const i of [-1,1]){
  s.box([.056,.27,.066],[.329*i,.5,.155],c,k)
  s.box([.155,.074,.034],[i*.235,.33,-.775],white,k)
  s.box([.19,.078,.034],[i*.235,.33,.775],0xff7f61,k)
  for(const j of [-1,1]){
   s.cylinder(.161,.12,[i*.377,.16,.474*j],0x182632,k).rotation.z=PI/2
   s.cylinder(.082,.135,[i*.377,.16,.474*j],steel,k).rotation.z=PI/2
  }
 }
 return k
}
export default function circle(id,s,n=0){
 const rot=s.group(),things=[],tracks=[]
 let w=2,start=0,loops=2,origin,center=[0,0,0],view=[.45,.44,1],span=8,height=5.6,variants=[],note='',data='',speedDir=1
 let placeAxes=()=>{}
 const siteLabels=[]
 const track=(R,y,c=steel,dash=false,g=s.root)=>{
  const pts=Array.from({length:129},(_,i)=>[R*cos(i*turn/128),y,R*sin(i*turn/128)])
  return s.line(pts,c,dash,g)
 }
 const orbit=(p,delta,text,kind='force')=>{
  const lab=delta?s.arrow(text,p,delta,kind):s.label(text,p,kind)
  things.push({lab,p,delta});return lab
 }
 const arrow=(v,name,kind)=>orbit(origin,v,name,kind)
 const weight=(y=.95)=>arrow([0,-y,0],'mg')
 const velocity=(length=1.28)=>arrow([0,0,-length*speedDir],'v','velocity')
 // Fixed world coordinates. The compass translates to a free corner on
 // rotation or zoom so that it never implies a false radial direction.
 const axes=(x,y,z,r=.65)=>{
  const first=s.arrow('x',[x,y,z],[r,0,0],'axis')
  const up=s.arrow('y',[x,y,z],[0,r,0],'axis')
  const base=new T.Vector3()
  placeAxes=cam=>{
   if(!cam?.isOrthographicCamera)return
   const d=Math.min(cam.right,cam.top)
   base.set(-1+.24*d/cam.right,-1+.24*d/cam.top,0).unproject(cam)
   first.pos=up.pos=base.toArray()
   first.delta=[d*.18,0,0];up.delta=[0,d*.18,0]
  }
 }
 const pole=(top,base)=>{
  s.cylinder(.062,top-base,[0,(top+base)/2,0],dark)
  s.cylinder(.45,.11,[0,base,0],teal)
  s.cylinder(.107,.2,[0,top,0],steel)
 }
 const baseplate=(R,y,g=rot)=>{
  s.cylinder(R,.18,[0,y-.1,0],steel,g);s.cylinder(R-.014,.036,[0,y-.016,0],0xd0e0df,g)
  track(R*.93,y+.009,teal,false,g)
  for(let i=0;i<20;i++){
   const a=i*turn/20
   s.line([[.93*R*cos(a),y+.009,.93*R*sin(a)],[R*cos(a),y+.009,R*sin(a)]],dark,false,g)
  }
 }
 // The rotating group uses +x as the body radius and -z as its tangent.
 if(['1991-4','1997-2','2004-3','2009-3','2016-3','2024-3'].includes(id)){
  let a=39*rad,L=2,b=0,scale=1.34,top=1.22,chair=false,tube=false,hasPole=true
  if(id==='1991-4'){
   variants=['חוט באורך ℓ','חוט באורך 2ℓ'];start=PI;hasPole=false
   a=acos(.64/(n+1));L=1.6*(n+1);top=.75;scale=1.05
   height=5.2;span=7.6;view=[-.55,.41,1]
   note='דוגמה מספרית בתדירות קבועה. מחליפים את אורך החוט ובודקים אם גובה המעגל משתנה.'
   s.box([1,.1,.48],[0,top+.1,0],steel)
   s.line([[0,top,0],[0,top-L*cos(a)*scale,0]],dark,true)
   s.label('A',[0,top+.43,0]);siteLabels.push(s.label('h',[.54,top-.41,0]))
  }
  if(id==='1997-2'){
   chair=true;b=.9;L=2.35;scale=1.06;top=1.83
   variants=['הכיסא והנער יחד','הכוחות על הנער']
   note=n?'המאזניים מפעילים כוח ניצב למשטח. הרכיב האופקי שלו מאיץ את הנער פנימה.':'החבל מושך את הכיסא והנער כלפי מעלה ופנימה. הזווית וממדי המתקן נבחרו להמחשה.'
   height=5.3;span=7.25;view=[-.68,.30,1]
  }
  if(id==='2004-3'){
   b=.92;scale=1.23;speedDir=-1;variants=['נקודה A','תאוצה בגודל g'];a=(n?45:33)*rad
   view=[-.44,.32,1];height=5.35
   note='בנקודה A המהירות משיקה למעגל ופונה אל הצופה. המידות כאן לדוגמה.'
  }
  if(id==='2009-3'){
   start=PI;const samples=[[.42,18],[.45,32],[.50,45],[.60,63],[.70,70],[1,80]]
   variants=samples.map(([f],i)=>'מדידה '+(i+1)+' · '+f.toFixed(2)+' Hz')
   a=samples[n][1]*rad;w=turn*samples[n][0];L=1.49;scale=1.59;top=1.48;view=[.52,.4,1];height=5.5;span=7.6
   note='המנוע מסובב את הציר. הזוויות והתדירויות מוצגות לפי המדידות המעוגלות בטבלה.'
   s.cylinder(.43,.53,[0,-1.2,0],teal)
   for(let i=0;i<6;i++)s.cylinder(.45,.023,[0,-1.35+.06*i,0],steel)
   s.box([1.74,.12,1.38],[0,-1.55,0],gray)
  }
  if(id==='2016-3'){
   tube=true;start=PI;variants=['משקולת אחת','שתי משקולות','שלוש משקולות','ארבע משקולות','חמש משקולות']
   a=acos(.2/(n+1));L=.2;scale=11.6;top=.94
   note='הזווית θ בשאלה נמדדת מהאופק. המחזור בתצוגה הוא המחזור שנמדד. כדאי להאט לרבע מהירות.'
   s.cylinder(.09,1.71,[0,top-.87,0],steel)
   for(const y of [top,top-1.7])s.cylinder(.125,.085,[0,y,0],teal)
   s.rod([0,top-1.7,0],[0,-1.36,0],.019,dark)
   for(let i=0;i<=n;i++)s.cylinder(.225,.097,[0,-1.36+(n*.5-i)*.113,0],i?gold:red)
   s.arrow(n?'nMg':'Mg',[0,-1.36,0],[0,-.76,0]);s.arrow('P',[0,-1.36,0],[0,.76,0])
   s.label(n?'nM':'M',[.61,-1.36,0]);loops=10;view=[.52,.32,1]
  }
  if(id==='2024-3'){
   L=1;b=3;scale=.79;a=n?acos(20/45):PI/6;top=.77
   variants=['זווית של 30°','סף הקריעה'];note='הרדיוס כולל את הזרוע האופקית ואת ההיטל האופקי של החוט. התנועה מוצגת עד לסף הקריעה בלבד.'
   siteLabels.push(s.label('O',[0,top+.37,0]))
   orbit([b*scale+.22,top+.55,0],null,'A')
  }
  const R=b+L*sin(a),r=R*scale,y=top-L*cos(a)*scale
  if(id!=='2009-3')w=sqrt(10*tan(a)/R)
  if(tube)w=turn/[.40,.28,.23,.20,.18][n]
  if(hasPole&&!tube)pole(top,id==='2009-3'?-1.42:-1.56)
  if(b)s.rod([0,top,0],[b*scale,top,0],.066,dark,rot)
  s.ball(.094,[b*scale,top,0],gold,rot)
  s.rod([b*scale,top,0],chair?[r-.65*sin(a),y+.65*cos(a),0]:[r,y,0],.02,dark,rot)
  track(r,y,0x619e96,true)
  origin=[r,y,0]
  if(chair){
   const node=s.group(rot);node.position.set(...origin);node.rotation.z=a;node.scale.setScalar(1.16)
   s.box([.87,.095,.91],[0,-.65,0],teal,node)
   s.box([.10,.50,.83],[.38,-.38,0],teal,node)
   s.box([.55,.09,.59],[0,-.56,0],gray,node)
   for(const sign of [-1,1]){
    s.rod([0,.65,0],[.37,.28,.38*sign],.029,teal,node)
    s.rod([.37,.28,.38*sign],[.37,-.14,.38*sign],.023,teal,node)
    s.rod([0,.65,0],[-.36,.27,.38*sign],.029,teal,node)
    s.rod([-.36,.27,.38*sign],[-.36,-.63,.38*sign],.025,teal,node)
   }
   person(s,node,[0,0,0],.82)
   // Place the arrows on the near side of the seat so the rider stays visible.
   origin=[r,y,.49]
  }else if(tube)s.box([.42,.32,.39],origin,red,rot)
  else s.ball(.226,origin,red,rot)
  const len=chair?1.62:tube?1.42:id==='2024-3'?(n?1.8:.924):1.27
  arrow([-sin(a)*len,cos(a)*len,0],chair&&n?'N':tube?'P':'T')
  arrow([0,-Math.max(.69,cos(a)*len),0],chair&&!n?'Mg':tube?'mₐg':'mg')
  velocity(1.51)
  if(id==='2004-3')s.label('A',[r+.43,y+.14,0])
  if(tube)orbit([r+.39,y+.21,0],null,'A')
  axes(-2.95,-1.67,0)
  data=tube?'n = '+(n+1)+'    θ = '+(90-a/rad).toFixed(1)+'°    T = '+(turn/w).toFixed(2)+' s':'α = '+(a/rad).toFixed(1)+'°    R = '+R.toFixed(2)+' m    f = '+(w/turn).toFixed(3)+' Hz'
 }else if(id==='1992-4'){
  const R=n?.625:1.25,r=2.45*R/1.25
  variants=['בקצה המסילה','בחצי הרדיוס'];w=sqrt(60*(R-.25)/(2.4*R))
  baseplate(2.8,-.47)
  for(let i of [-1,1])s.box([5.4,.077,.063],[0,-.422,i*.235],dark,rot)
  s.cylinder(.117,1.12,[0,.1,0],teal,rot)
  const spring=[]
  for(let i=0;i<=176;i++)spring.push(new T.Vector3(.1+(r-.44)*i/176,.05+.112*cos(turn*i/16),.112*sin(turn*i/16)))
  s.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(spring),200,.023,8,false),[0,0,0],dark,rot)
  origin=[r,.05,0];s.box([.7,.41,.69],origin,red,rot)
  for(let i of [-1,1])for(let j of [-1,1]){
   s.cylinder(.135,.11,[r+i*.215,-.25,.235*j],dark,rot).rotation.x=PI/2
   s.cylinder(.072,.12,[r+i*.215,-.25,.235*j],steel,rot).rotation.x=PI/2
  }
  weight();arrow([0,.95,0],'N');arrow([-.93,0,0],'Fₛₚ');velocity()
  note='הקפיץ מתוח ופועל לכיוון הציר. המצב בקצה מתאר את סף היציאה מהשולחן.'
  data='r = '+R+' m    f = '+(w/turn).toFixed(3)+' Hz';axes(-3,-1.4,0);view=[.55,.56,1];loops=3
 }else if(['2000-2','2006-4','2020-3'].includes(id)){
  const multi=id==='2020-3',old=id==='2000-2',stop=!multi&&n===3,fast=!multi&&n===2
  const angle=multi||!n?0:stop?15*rad:atan(.4),R=multi?16+4*n:80
  variants=multi?Array.from({length:5},(_,j)=>'מעקב אחרי מכונית '+(j+1)):old?['כביש אופקי','כביש מוגבה ללא חיכוך']:['א · כביש אופקי','ב · כביש מוגבה','ג · מהירות גבוהה יותר','ד · מכונית במנוחה']
  const road=(r1,r2,y1,y2,c)=>{
   const geo=new T.LatheGeometry([new T.Vector2(r1,y1),new T.Vector2(r2,y2)],160)
   s.mesh(geo,[0,0,0],new T.MeshStandardMaterial({color:c,side:T.DoubleSide}),s.root).castShadow=false
  }
  const lo=multi?1.4:1.6,hi=multi?3.4:3.2,dy=(hi-lo)*tan(angle)/2
  road(lo,hi,-dy,dy,0x526575)
  for(const [r,y] of [[lo,-dy],[hi,dy]]){
   road(r,r,y-.15,y,steel);track(r,y+.005,white)
  }
  if(multi){
   s.cylinder(1.379,.14,[0,-.09,0],0x88bcb0)
   road(1.41+.4*n,1.79+.4*n,.006,.006,0x356b73)
   for(let i=1;i<5;i++)track(1.4+i*.4,.011,white,true)
   for(const r of [1.405+.4*n,1.795+.4*n])track(r,.013,gold)
   for(let i=0;i<5;i++){
    const g=s.group();const k=car(s,g,i===n?red:0xc2d6dd,.335)
    k.position.x=1.6+.4*i;k.position.y=.015
    tracks.push([g,sqrt(8/(16+4*i))])
   }
   w=tracks[n][1];loops=w/tracks[4][1]
   origin=[1.6+.4*n,.125,0];start=PI
   view=[.49,1.37,1];note='הנתיבים ממוספרים מבפנים החוצה. כל המכוניות מתחילות יחד ונוסעות במהירות המרבית שלהן. החצים שייכים למכונית הכתומה בנתיב '+(n+1)+'.'
   height=7.35;span=9.5
   data='R = '+R+' m    v = '+sqrt(8*R).toFixed(2)+' m/s    T = '+(turn/w).toFixed(2)+' s'
  }else{
   track(2.4,.015,white,true)
   const k=car(s,rot,red,.82);k.position.x=2.4;k.rotation.z=angle
   origin=[2.4-.28*sin(angle),.28*cos(angle),0];w=stop?0:fast?22/R:sqrt(.4*10/R)
   note=(old?'דוגמה עם רדיוס 80 מטר ומקדם חיכוך 0.4. ':'')+(stop?'במנוחה החיכוך פועל במעלה השיפוע.':fast?'לדוגמה, במהירות 22 מטר בשנייה נדרש חיכוך במורד השיפוע, לכיוון השפה הפנימית.':angle?'בהגבהה המתאימה הרכיב האופקי של הנורמל מכוון למרכז העיקול.':'בכביש האופקי רק החיכוך הסטטי מספק את הכוח הדרוש לפנייה.')
   data='θ = '+(angle/rad).toFixed(1)+'°    v = '+(w*R).toFixed(2)+' m/s'
   loops=.5;view=[.51,.64,1];height=6.15;span=8.45
  }
  const mg=multi?1.32:1.06
  const normal=mg*(cos(angle)+w*w*R/10*sin(angle))
  weight(mg);arrow([-normal*sin(angle),normal*cos(angle),0],'N')
  if(!angle)arrow([-.95,0,0],'fₛ')
  if(stop||fast){
   const sign=fast?-1:1
   arrow([sign*.85*cos(angle),sign*.85*sin(angle),0],'fₛ')
  }
  if(!stop)velocity(multi?1.32:1.57)
  axes(-3.35,-1.38,0)
 }else if(id==='2010-2'){
  const a=35*rad, H=2.84, r=H*tan(a)
  const geo=new T.CylinderGeometry(3,0,3/tan(a),72,1,true)
  s.mesh(geo,[0,1.5/tan(a)-2.2,0],new T.MeshPhongMaterial({transparent:true,opacity:.22,side:T.DoubleSide,color:teal,depthWrite:false}))
  track(3,3/tan(a)-2.2,teal)
  s.line([[0,-2.2,0],[0,2.52,0]],dark,true)
  const beadY=H-2.2+.14*sin(a)
  s.line([[0,-2.2,0],[3.13,-2.2,0]],steel,true)
  s.line([[0,beadY,0],[3.13,beadY,0]],steel,true)
  s.line([[3.07,-2.2,0],[3.07,beadY,0]],dark)
  s.label('H',[3.42,(beadY-2.2)/2,0])
  s.cylinder(.73,.12,[0,-2.25,0],dark)
  start=PI;w=sqrt(10)/(tan(a));view=[-.46,.32,1]
  origin=[r-.14*cos(a),beadY,0];s.ball(.14,origin,red,rot);track(origin[0],beadY,teal,true)
  arrow([-1.28*cos(a),1.28*sin(a),0],'N');weight(1.28*sin(a));velocity(1.5)
  note='דוגמה מספרית לסעיפים א׳–ג׳. הנורמל ניצב לדופן החרוט. הזווית α נמדדת מהאנך.';data='α = 35°    H = 1 m    v ≈ 3.16 m/s'
  axes(-3,-1.92,0)
 }else if(id==='2012-5'){
  const f=n?1:1.5;w=turn*f;loops=4
  variants=['90 סיבובים בדקה','60 סיבובים בדקה']
  baseplate(2.9,-.07);s.cylinder(.19,.32,[0,0,0],dark)
  origin=[2,0,0];s.cylinder(.31,.14,origin,gold,rot);s.cylinder(.23,.018,[2,.075,0],0xffcc63,rot)
  track(2,-.044,teal,true);arrow([0,1.24,0],'N');weight(1.24);arrow([-1.19*(n?.55:1),0,0],'fₛ');velocity(1.53)
  axes(-3,-1.53,0);view=[.51,.77,1];height=6.28
  note='המטבע נשאר במרחק הגבולי שחושב עבור 90 סיבובים בדקה. כל עוד אין החלקה, החיכוך הסטטי פונה פנימה.'
  data='f = '+f+' Hz    r ≈ 6.75 cm    F = '+(n?'0.0133':'0.0300')+' N'
 }else if(id==='2019-3'){
  w=n?sqrt(10/(.6*3)):2.6
  variants=['לאחר הורדת הרצפה','סף ההחלקה']
  const wall=new T.CylinderGeometry(2.62,2.62,3.75,72,1,true)
  s.mesh(wall,[0,0,0],new T.MeshStandardMaterial({color:teal,transparent:true,opacity:.155,side:T.DoubleSide,depthWrite:false}))
  for(const y of [1.88,-1.88])track(2.62,y,teal)
  for(let j=0;j<12;j++){
   let a=j*turn/12,x=2.62*cos(a),z=2.62*sin(a)
   s.rod([x,1.88,z],[x,-1.88,z],.014,steel,rot)
  }
  s.cylinder(2.59,.12,[0,-1.87,0],steel)
  s.line([[0,-1.8,0],[0,2.42,0]],teal,true)
  origin=[2.44,.45,0];person(s,rot,origin,1.35)
  weight(1.19);arrow([0,1.19,0],'fₛ');arrow([-1.64,0,0],'N');velocity(1.43)
  note='כשהרצפה מונמכת, רק הדופן נוגעת באדם. החיכוך מונע נפילה והנורמל מספק את התאוצה למרכז.'
  data='m = '+(n?70:90)+' kg    r = 3 m    ω = '+w.toFixed(2)+' rad/s';axes(-3.2,-1.58,0);height=6.6;view=[-.69,.46,1]
 }else if(id==='2022-3'){
  w=sqrt(1/(.3*.4))
  variants=['ללא משקולת נוספת','תוספת בסלסלה','תוספת שווה ל־B','תוספת גדולה מ־B']
  baseplate(2.76,.58);s.cylinder(.129,.025,[0,.6,0],dark,rot)
  for(const x of [-1.6,1.6])for(const z of [-1.63,1.63])s.rod([x,.39,z],[x*1.16,-1.67,z*1.16],.065,steel,rot)
  s.cylinder(3,.14,[0,-1.75,0],0xbac9ca)
  s.rod([0,.76,0],[0,-.22,0],.019,dark);s.rod([0,.76,0],[1.95,.76,0],.019,dark,rot)
  s.mesh(new T.CylinderGeometry(.38,.253,.38,28,1,true),[0,-.9,0],new T.MeshStandardMaterial({color:gold,side:T.DoubleSide}))
  s.cylinder(.253,.035,[0,-1.085,0],gold)
  s.mesh(new T.TorusGeometry(.38,.026,10,40),[0,-.71,0],dark).rotation.x=PI/2
  for(let i=0;i<3;i++)s.rod([0,-.22,0],[.38*cos(i*turn/3),-.71,.38*sin(i*turn/3)],.018,dark)
  if(n)s.cylinder(.208,.556,[0,-.785,0],dark)
  origin=[1.95,.79,0];s.box([.57,.4,.55],origin,teal,rot)
  if(n>1)s.box([.51,n===2?.34:.53,.51],[1.95,n===2?1.16:1.255,0],red,rot)
  siteLabels.push(s.label('A',[-.67,-.83,0]))
  s.arrow('T',[0,-.86,0],[0,.78,0]);s.arrow(n?'2mₐg':'mₐg',[0,-.86,0],[0,-.78,0])
  orbit([3.10,n>1?1.72:1.07,0],null,n>1?'B+C':'B')
  arrow([0,-1.06,0],n>1?'Σmg':'mᵦg');arrow([0,n>1?1.34:1.06,0],'N');arrow([n?-1.43:-.93,0,0],'T')
  if(n===1||n===3)orbit([1.95,.58,0],[n===1?.96:-.72,0,0],'fₛ')
  velocity(1.49);view=[.48,.32,1];center=[0,.12,0];height=5.72
  note='הסלסלה נשארת במנוחה. '+(n===1?'המתיחות גדלה, ולכן דרוש חיכוך החוצה.':n>1?'החצים העליונים מתארים את B ואת C יחד. '+(n===3?'להמחשה מסת C כפולה ממסת B. החיכוך פונה פנימה.':'המתיחות לבדה מספיקה לתאוצת שני הגופים.'):'המתיחות היא הכוח היחיד שמאיץ את B למרכז.')
  data='f = '+(w/turn).toFixed(3)+' Hz    T = '+(n?2:1)+' N    fₛ = '+(n===1||n===3?1:0)+' N';axes(-3,-1.41,0)
 }else throw Error('missing scene '+id)
 const duration=w?loops*turn/w:4
 return {duration,span,height,center,view,variants,note,update(t,cam){
  placeAxes(cam)
  const a=start+t*w*speedDir
  rot.rotation.y=a
  tracks.forEach(([g,rate])=>g.rotation.y=start+t*rate)
  const c=cos(a),q=sin(a)
  const tr=([x,y,z])=>[x*c+z*q,y,-x*q+z*c]
  const right=cam?.matrixWorld?.elements
  // Near the front or back of the orbit the radius projects almost vertically.
  // Spread coincident arrows across the visible body, leaving directions intact.
  const radialX=right?right[0]*c-right[2]*q:1
  const endOn=1-T.MathUtils.smoothstep(Math.abs(radialX),.045,.35)
  for(const item of siteLabels)item.visible=endOn<.62
  for(const {lab,p,delta} of things){
   lab.pos=tr(p)
   if(!delta){
    lab.visible=endOn<.36
    continue
   }
   lab.delta=tr(delta)
   if(!right)continue
   let dx=0
   if(delta[0]){
    dx=endOn*(id==='2022-3'?(lab.text==='T'?.24:-.24):.15)
   }else if(lab.kind==='velocity'){
    const vx=right[0]*q+right[2]*c
    dx=.165*(1-T.MathUtils.smoothstep(Math.abs(vx),.04,.26))
   }
   if(dx)lab.pos=lab.pos.map((v,i)=>v+dx*right[i])
  }
  return data
 }}
}
