import {T,view,scene,camera,draw,finish,shadows,V,PI,D,cos,sin,clamp,mix,canStep,height,dist} from './scene.js'
import {field,axis} from './field.js'
import {stadium,outline,lower} from './park.js'
import {city} from './city.js'
import {startGame,stopGame,tickGame,swing,flight} from './derby.js'
const $=id=>document.getElementById(id),show=(id,on)=>$(id).hidden=!on
const icons={
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16M15 5v16',
 help:'M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20M9 9a3 3 0 1 1 4.4 2.7Q12 12.4 12 14M12 17h.01',
 full:'M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5',
 walk:'M14 5a1.6 1.6 0 1 0 0-3.2A1.6 1.6 0 1 0 14 5M5 12l2-4 5-1 4 5 4 1M12 7l-2 7 5 3 1 5M10 14l-2 4-4 3',
 ball:'M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20M5 5q7 7 0 14m14 0q-7-7 0-14M6 10l3-1m-3 5 3 1m6-6 3 1m-3 5 3-1',
 drag:'M12 22V2M2 12h20M9 5l3-3 3 3m-6 14 3 3 3-3M5 9l-3 3 3 3m14-6 3 3-3 3',
 home:'M3 11l9-8 9 8v10H3zM9 21v-7h6v7',fly:'M2 10l20-8-8 20-3-9zM11 13 22 2'}
document.querySelectorAll('[data-icon]').forEach(el=>{
 el.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[el.dataset.icon]+'"/></svg>')
 if(el.title)el.setAttribute('aria-label',el.title)
})
field();stadium();city();finish()
const spots=[
 ['20th & Blake',-84,-84,12,45],['Gate D',-69,-69,12,45],['Main concourse',-36,-36,12,45],['Home plate',0,-.1,0,40],['Pitcher’s mound',13.2,13,0,220],
 ['Rockies dugout',14,-13.5,0,270],['Home clubhouse',14,-36,0,270],['Visitors dugout',-13.5,14,0,180],['Visitors clubhouse',-36,14,0,180],['Loading bays',14,-65,0,184],
 ['Gate C',25,-89,12,90],['Gate B',140,-90,12,90],['Gate A',160,49,12,180],['Gate E',-83,110,12,0],
 ['The Rooftop',125,12,21.6,172],['Club level',-39,-39,19.8,45],['Upper deck',-51,-51,35.8,45],['Rockpile',96,114,12,225],
 ['Left pavilion',40,133,12,271],['McGregor Square',-132,-40,12,0]
]
let entering=false,mode='home',yaw=45*D,pitch=-.04,zoom=178,elev=.496,az=39*D,x=-78,y=-85,z=12,eye=13.68,keys={},moving=false,stick=[0,0],last=performance.now(),lastPlace='',fast=false
const touch=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches
function reset(){keys={};stick=[0,0];$('stick').style.transform='';moving=false}
function change(to){
 mode=to;reset();stopGame()
 for(let id of ['brand','home','hint','shade'])show(id,mode==='home')
 for(let id of ['hud','feet','quick'])show(id,mode==='walk'||mode==='fly')
 show('touch',touch&&(mode==='walk'||mode==='fly'))
 if(mode==='game')startGame()
 if(mode!=='game'){camera.fov=mode==='home'?49:68;camera.updateProjectionMatrix()}
 if(mode==='home'){zoom=178;elev=.496;az=39*D}
 $('fly').lastChild.textContent=mode==='fly'?'Land':'Fly'
}
function go(i){
 entering=i===0;let a;[,x,y,z,a]=spots[i];yaw=a*D;pitch=i===0?.35:i===2||i===16||i===15?-.31:-.045;eye=z+1.68
 change('walk')
}
function toggleFly(){
 if(mode==='walk')change('fly')
 else if(mode==='fly'){
  let h=height(x,y,z)
  if(!Number.isFinite(h)||canStep(x,y,h)===null)return go(2)
  z=h;eye=z+1.68;change('walk')
 }
}
function step(dx,dy){
 const n=Math.ceil(Math.hypot(dx,dy)/.105)
 for(let i=0;i<n;i++){
  let X=x+dx/n,Y=y+dy/n,H=canStep(X,Y,z)
  if(H!==null){x=X;y=Y;z=H;continue}
  H=canStep(X,y,z);if(H!==null){x=X;z=H}
  H=canStep(x,Y,z);if(H!==null){y=Y;z=H}
 }
}
function walk(dt){
 let f=+!!keys.KeyW-!!keys.KeyS-stick[1],s=+!!keys.KeyD-!!keys.KeyA+stick[0]
 let d=dt*(mode==='fly'?29:6.7)*(keys.ShiftLeft||keys.ShiftRight?2:1)/Math.max(1,Math.hypot(f,s))
 if(entering&&(keys.ArrowUp||keys.ArrowDown))entering=false
 if(entering&&f>0)pitch+=(-.21-pitch)*(1-Math.exp(-dt*1.45))
 yaw+=dt*1.85*(+!!keys.ArrowLeft-!!keys.ArrowRight)
 pitch=clamp(pitch+dt*1.45*(+!!keys.ArrowUp-!!keys.ArrowDown),-1.46,1.46)
 const dx=(cos(yaw)*f+sin(yaw)*s)*d,dy=(sin(yaw)*f-cos(yaw)*s)*d
 if(mode==='fly'){x=clamp(x+dx,-540,510);y=clamp(y+dy,-510,505);z=clamp(z+d*(+!!keys.KeyE-!!keys.KeyQ+sin(pitch)*f),0,280)}
 else step(dx,dy)
 eye+=(z+1.68-eye)*(1-Math.exp(-18*dt))
 camera.position.set(x,y,eye);camera.lookAt(x+cos(yaw)*cos(pitch),y+sin(yaw)*cos(pitch),eye+sin(pitch))
 let here=spots.reduce((a,b)=>dist([x,y],b.slice(1,3))+Math.abs(z-b[3])*4<dist([x,y],a.slice(1,3))+Math.abs(z-a[3])*4?b:a)
 let place=mode==='fly'?'Free flight':dist([x,y],here.slice(1,3))<14&&Math.abs(z-here[3])<3?here[0]:
 x<-78||x>155||y< -85||y>148?'Ballpark district':z>22?'Upper deck':z>14?'Club level':z>=11.98?'Main concourse':z>1?'Lower bowl':x< -20||y< -20?'Service level':'Playing field'
 if(lastPlace!==place){$('place').innerHTML='<small>COORS FIELD</small>'+place;lastPlace=place}
}
function frame(t){
 let dt=clamp((t-last)/1000,0,.1);last=t
 if(!document.querySelector('dialog[open]')){
 if(mode==='home'){
  let focus=V(35,35,10)
  camera.position.set(focus.x-zoom*cos(az)*cos(elev),focus.y-zoom*sin(az)*cos(elev),focus.z+zoom*sin(elev))
  camera.lookAt(focus)
 }else if(mode==='game')tickGame(dt)
 else walk(dt)
 if(!__TEST__||!window.skipRender)draw(mode==='game')
 }
 if(!__TEST__||!window.noLoop)requestAnimationFrame(frame)
}
function map(){
 const p=$('diagram').getContext('2d');p.setTransform(1,0,0,1,0,0);p.clearRect(0,0,760,760);p.translate(351,439);p.scale(2.3,-2.3)
 function poly(a,c){p.fillStyle=c;p.beginPath();a.forEach(([x,y])=>p.lineTo(x,y));p.fill()}
 p.strokeStyle='#343347';p.lineWidth=6
 for(let i=-1;i<=2;i++){p.beginPath();p.moveTo(-97+120*i,-150);p.lineTo(-97+120*i,200);p.stroke();p.beginPath();p.moveTo(-200,-104+128*i);p.lineTo(200,-104+128*i);p.stroke()}
 poly(outline,'#57496c');poly([...lower.map(a=>a.slice(2)),[142,79],[86,129]],'#937ea6')
 poly([...lower,[111,68],[72,108]],'#457b60');poly([[0,0],[27,-2],[30,25],[2,27]],'#cf9961')
 function marker(a,b,s,c){p.save();p.translate(a,b);p.scale(1,-1);p.fillStyle=c;p.beginPath();p.arc(0,0,7.3,0,PI*2);p.fill();p.fillStyle='#17172a';p.font='bold 8px Arial';p.textAlign='center';p.fillText(s,0,3);p.restore()}
 spots.forEach(([,a,b],i)=>marker(a,b,i+1,'#e7dafc'))
 if(mode==='walk'||mode==='fly')marker(x,y,'•','#abff96')
 reset();$('map').showModal()
}
spots.forEach(([s],i)=>{
 let b=document.createElement('button');b.innerHTML='<b>'+String(i+1).padStart(2,'0')+'</b>'+s
 b.onclick=()=>{$('map').close();go(i)};$('locs').append(b)
})
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
$('openmap').onclick=map;$('info').onclick=()=>{reset();$('help').showModal()}
$('full').onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})}
$('quality').onclick=()=>{fast=!fast;shadows(!fast);$('quality').textContent=fast?'Shadows off':'Shadows on'}
$('walk').onclick=()=>go(0);$('overview').onclick=()=>change('home');$('leave').onclick=()=>go(3)
$('fly').onclick=toggleFly
for(let id of ['play','bat','again'])$(id).onclick=()=>change('game')
$('swing').onpointerdown=swing
addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]'))return
 if(e.code==='Space')e.preventDefault()
 keys[e.code]=true;if(e.repeat)return
 if(e.code==='Escape')change('home')
 if(e.code==='KeyM')map()
 if(e.code==='KeyF')toggleFly()
 if(e.code==='Space'&&mode==='game')swing()
})
addEventListener('keyup',e=>keys[e.code]=false);addEventListener('blur',reset)
view.onpointerdown=e=>{
 if(mode==='game')return swing()
 moving=[e.clientX,e.clientY];view.setPointerCapture(e.pointerId)
}
view.onpointermove=e=>{
 if(!moving)return
 entering=false
 let dx=e.clientX-moving[0],dy=e.clientY-moving[1];moving=[e.clientX,e.clientY]
 if(mode==='home'){az-=dx*.006;elev=clamp(elev+dy*.005,.08,1.53)}
 else{yaw-=dx*.004;pitch=clamp(pitch-dy*.004,-1.46,1.46)}
}
view.onlostpointercapture=()=>moving=false
view.onwheel=e=>{zoom=clamp(zoom*Math.exp(e.deltaY*.001),65,540)}
$('touch').onpointerdown=e=>{$('touch').setPointerCapture(e.pointerId);joystick(e)}
function joystick(e){
 if(!$('touch').hasPointerCapture(e.pointerId))return
 let r=$('touch').getBoundingClientRect(),a=e.clientX-r.x-60,b=e.clientY-r.y-60,L=Math.max(38,Math.hypot(a,b))
 stick=[a/L,b/L];$('stick').style.transform='translate('+stick[0]*38+'px,'+stick[1]*38+'px)'
}
$('touch').onpointermove=joystick;$('touch').onlostpointercapture=reset
change('home');frame(performance.now());show('load',false)
if(__TEST__)window.parkTest={flight,go,step,spots,canStep,height,tickGame,swing,change,frame,pose:()=>[x,y,z],set:(X,Y,Z,a=45,b=0)=>{change('walk');x=X;y=Y;z=Z;eye=z+1.68;yaw=a*D;pitch=b}}
