import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import general from './generalScenes'
import projectile from './projectileScenes'
import circular from './circularScenes'

const vec=p=>new T.Vector3(...p)
const color={object:'#153951',axis:'#536877',force:'#bc361f',velocity:'#026eab',acceleration:'#7355b9'}
function factory(scene){
 const root=new T.Group(), labels=[], cache=new Map()
 scene.add(root)
 const group=(parent=root)=>{const node=new T.Group();parent.add(node);return node}
 const mesh=(geo,pos,c,parent=root)=>{
  if(!cache.has(c))cache.set(c,c?.isMaterial ? c : new T.MeshStandardMaterial({color:c,roughness:.52,metalness:.09}))
  const m=new T.Mesh(geo,cache.get(c)); m.position.set(...pos);m.castShadow=m.receiveShadow=true;parent.add(m);return m
 }
 const box=([a,b,c],p,m,parent,r=.04)=>mesh(r>0?new RoundedBoxGeometry(a,b,c,2,Math.min(r,a*.4,b*.4,c*.4)):new T.BoxGeometry(a,b,c),p,m,parent)
 const ball=(r,p,c,parent)=>mesh(new T.SphereGeometry(r,40,26),p,c,parent)
 const cylinder=(r,h,p,c,parent)=>mesh(new T.CylinderGeometry(r,r,h,48),p,c,parent)
 const rod=(a,b,r,c,parent)=>{
  const m=cylinder(r,1,a,c,parent)
  m.setEnds=(u,v)=>{
   const d=vec(v).sub(vec(u));m.position.copy(vec(u)).addScaledVector(d,.5)
   m.scale.y=Math.max(1e-7,d.length());m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m
  }
  return m.setEnds(a,b)
 }
 function line(pts,c,dashed=false,parent=root){
  const geo=new T.BufferGeometry().setFromPoints(pts.map(vec))
  const gap=Math.max(.0001,geo.computeBoundingSphere()||geo.boundingSphere.radius*.04)
  const ln=new T.Line(geo,dashed?new T.LineDashedMaterial({color:c,dashSize:gap*1.6,gapSize:gap}):new T.LineBasicMaterial({color:c}))
  ln.computeLineDistances();parent.add(ln);return ln
 }
 const label=(text,pos,kind='object')=>{const o={text,pos,kind,visible:true};labels.push(o);return o}
 const arrow=(text,pos,delta,kind='force')=>Object.assign(label(text,pos,kind),{delta})
 return {root,mesh,box,ball,group,cylinder,rod,line,label,arrow,labels}
}
function overlay(ctx,cam,labels,flags,W,H){
 const project=p=>{let v=vec(p).project(cam);return [(v.x+1)*W/2,(1-v.y)*H/2]}
 const names=[],used=[],size=W<480?12:14
 ctx.clearRect(0,0,W,H)
 ctx.direction='ltr';ctx.lineCap='round';ctx.lineJoin='round';ctx.textAlign='center';ctx.textBaseline='middle'
 for(const {pos,delta,visible,text,kind} of labels){
  if(!visible||flags[kind]===false)continue
  let [x,y]=project(pos),nx=0,ny=0
  const c=color[kind]||color.object,axis=kind==='axis'
  if(delta){
   const [u,v]=project(pos.map((p,i)=>p+delta[i]))
   let r=Math.hypot(u-x,v-y)
   if(r<.5&&Math.hypot(...delta)<.00001)continue
   nx=(u-x)/Math.max(1,r);ny=(v-y)/Math.max(1,r)
   const draw=(col,width)=>{
    ctx.lineWidth=width;ctx.strokeStyle=col;ctx.fillStyle=col
    if(r<6){
     ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.stroke()
     if(vec(delta).dot(cam.position.clone().sub(cam.userData.target))>0){ctx.beginPath();ctx.arc(x,y,1.5,0,Math.PI*2);ctx.fill()}
     else {ctx.beginPath();ctx.moveTo(x-3,y-3);ctx.lineTo(x+3,y+3);ctx.moveTo(x-3,y+3);ctx.lineTo(x+3,y-3);ctx.stroke()}
     return
    }
    const h=Math.min(r*.41,axis?6:9)
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u-h*.6*nx,v-h*.6*ny);ctx.stroke()
    ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(u-h*nx+h*.43*ny,v-h*ny-h*.43*nx)
    ctx.lineTo(u-h*nx-h*.43*ny,v-h*ny+h*.43*nx);ctx.closePath()
    ctx.lineWidth=width*.7;ctx.stroke();ctx.fill()
   }
   draw('rgba(255,255,255,.94)',axis?3.3:5);draw(c,axis?1.4:2.65)
   x=u;y=v
  }
  if(text)names.push({x,y,nx,ny,c,text:String(text),kind,axis})
 }
 for(let {x,y,nx,ny,c,text,kind,axis} of names){
  ctx.font=(axis?'italic 500 ':'bold ')+(axis?size-1:size)+'px Arial, sans-serif'
  const w=Math.min(W-6,ctx.measureText(text).width+10),h=size+6
  let cx=x,cy=y
  for(let i=0;i<13;i++){
   cx=Math.max(w/2+2,Math.min(W-w/2-2,x+nx*(w/2+4)+(i>6?(i%2?-w:w):0)))
   cy=Math.max(h/2+2,Math.min(H-h/2-2,y+ny*(h/2+3)+(i%2?1:-1)*Math.ceil(i%7/2)*h))
   if(!used.some(([a,b,j])=>Math.abs(cx-a)<(w+j)*.5+1&&Math.abs(cy-b)<h))break
  }
  used.push([cx,cy,w]);ctx.fillStyle='rgba(255,255,255,.91)'
  ctx.beginPath();ctx.roundRect(cx-w/2,cy-h/2,w,h,5);ctx.fill()
  ctx.fillStyle=c;ctx.fillText(text,cx,cy+.5,W-12)
 }
}
function mount(host,id,category){
 const stage=host.querySelector('.viewport'), $=s=>host.querySelector(s)
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 const canvas=renderer.domElement, hud=document.createElement('canvas'),ctx=hud.getContext('2d')
 stage.replaceChildren(canvas,hud)
 const cam=new T.OrthographicCamera(), scene=new T.Scene()
 const sky=new T.HemisphereLight(0xfffaf5,0xc1d6e0,1.78),sun=new T.DirectionalLight(0xfff7e1,2.08),rim=new T.DirectionalLight(0xe6f3ff,1.42)
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.00035
 scene.add(sky,sun,sun.target,rim,rim.target)
 let s,model,zoom,az,el,t,last,anchor,playing=false,raf=0,speed=1,flags={},W,H
 const clean=()=>{
  if(!s)return
  s.root.traverse(o=>{o.geometry?.dispose();if(o.material)for(const m of [o.material].flat()){m.map?.dispose();m.dispose()}})
  scene.remove(s.root)
 }
 function init(n=0){
  clean();s=factory(scene)
  model=[general,projectile,circular][category](id,s,n)
  const span=Math.max(model.span,model.height),target=cam.userData.target=vec(model.center||[0,0,0])
  rim.position.set(.4,.65,-1).multiplyScalar(span).add(target);rim.target.position.copy(target)
  sun.position.set(-.62,1.4,.8).multiplyScalar(span).add(target);sun.target.position.copy(target)
  sun.shadow.normalBias=.0018*span
  Object.assign(sun.shadow.camera,{top:span,bottom:-span,left:-span,right:span,near:span*.01,far:4*span})
  sun.shadow.camera.updateProjectionMatrix()
  $('.labnote').textContent=model.note||''
  const select=$('.variant')
  select.replaceChildren(...(model.variants||[]).map((title,i)=>new Option(title,i,false,i===n)))
  select.hidden=select.options.length<2;select.onchange=()=>init(Number(select.value))
  for(const b of host.querySelectorAll('[data-kind]'))b.hidden=!s.labels.some(l=>l.kind===b.dataset.kind)
  playing=false;t=0;setView(model.view||[.3,.32,1]);refresh()
 }
 function setView(v){
  zoom=1;az=Math.atan2(v[0],v[2]);el=Math.atan2(v[1],Math.hypot(v[0],v[2]));draw()
 }
 function draw(){
  if(!W||!model)return
  const ratio=W/H,h=Math.max(model.height,model.span/ratio)*.56/zoom
  const span=Math.max(model.span,model.height)
  Object.assign(cam,{left:-h*ratio,right:h*ratio,top:h,bottom:-h,near:.001*span,far:span*12})
  cam.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(4*span).add(cam.userData.target)
  cam.lookAt(cam.userData.target);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  const val=model.update(t,cam)
  $('.readout').textContent=val||''
  $('.time').textContent=t.toFixed(2)+' s'
  $('.scrub').value=String(Math.round(t/model.duration*10000))
  $('.scrub').style.setProperty('--played',100*t/model.duration+'%')
  renderer.render(scene,cam);overlay(ctx,cam,s.labels,flags,W,H)
 }
 function layout(){
  W=stage.clientWidth;H=stage.clientHeight
  const dpr=Math.min(2,window.devicePixelRatio||1)
  renderer.setPixelRatio(dpr);renderer.setSize(W,H,false);hud.width=dpr*W;hud.height=dpr*H;ctx.setTransform(dpr,0,0,dpr,0,0);draw()
 }
 function tick(now){
  if(!playing)return
  t=Math.min(model.duration,t+Math.min(.1,(now-last)*.001)*speed);last=now;draw()
  if(t>=model.duration){playing=false;refresh()}else raf=requestAnimationFrame(tick)
 }
 function refresh(){
  cancelAnimationFrame(raf)
  const b=$('.play');b.classList.toggle('on',playing);b.setAttribute('aria-label',playing?'השהיה':'הפעלה')
  if(playing){last=performance.now();raf=requestAnimationFrame(tick)}
 }
 $('.play').onclick=()=>{if(t>=model.duration)t=0;playing=!playing;refresh()}
 $('.restart').onclick=()=>{playing=false;t=0;draw();refresh()}
 $('.scrub').oninput=e=>{playing=false;t=model.duration*Number(e.target.value)/10000;draw();refresh()}
 $('.speed').onchange=e=>{speed=Number(e.target.value)}
 $('.resetView').onclick=()=>setView(model.view||[.3,.32,1])
 $('.plus').onclick=()=>{zoom=Math.min(3,zoom*1.18);draw()}
 $('.minus').onclick=()=>{zoom=Math.max(.46,zoom/1.18);draw()}
 for(const b of host.querySelectorAll('[data-kind]')){
  b.onclick=()=>{const kind=b.dataset.kind;flags[kind]=flags[kind]===false;b.setAttribute('aria-pressed',String(flags[kind]));draw()}
 }
 stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);anchor=[e.clientX,e.clientY,az,el]}
 stage.onpointermove=e=>{if(!anchor)return;az=anchor[2]-(e.clientX-anchor[0])*.009;el=Math.max(-1.53,Math.min(1.53,anchor[3]+(e.clientY-anchor[1])*.009));draw()}
 stage.onlostpointercapture=stage.onpointerup=()=>{anchor=null}
 stage.onkeydown=e=>{
  const d={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key]
  if(d){e.preventDefault();az+=d[0]*.12;el=Math.max(-1.53,Math.min(1.53,el+d[1]*.12));draw()}
 }
 const resize=new ResizeObserver(layout)
 const pause=()=>{if(document.hidden){playing=false;refresh()}}
 document.addEventListener('visibilitychange',pause)
 init();layout();resize.observe(stage)
 return ()=>{cancelAnimationFrame(raf);resize.disconnect();document.removeEventListener('visibilitychange',pause);clean();sun.shadow.dispose();renderer.dispose();renderer.forceContextLoss()}
}
window.physicsLab={mount}
