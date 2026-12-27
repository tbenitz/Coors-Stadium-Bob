import {T,scene,camera,V,clamp,PI,D,cos,sin,hyp,mix} from './scene.js'
import {axis,polar,mound,fenceAt} from './field.js'
const $=id=>document.getElementById(id),show=(id,on)=>$(id).hidden=!on
let pitch,runs,longest,phase,elapsed,duration,swingTime,outcome,sound
const ball=new T.Mesh(new T.SphereGeometry(.102,18,12),new T.MeshBasicMaterial({color:'#fffbd7'}))
const halo=new T.Mesh(new T.SphereGeometry(.125,16,12),new T.MeshBasicMaterial({color:'#242334',side:T.BackSide}))
ball.add(halo);scene.add(ball)
const bat=new T.Group(),wood=new T.MeshLambertMaterial({color:'#d39356'}),handle=new T.MeshLambertMaterial({color:'#422e51'})
for(let [a,b,len,y,m] of [[.024,.019,.28,.14,handle],[.054,.024,.38,.47,wood],[.054,.054,.29,.805,wood],[.033,.033,.035,0,wood]]){
 let part=new T.Mesh(new T.CylinderGeometry(a,b,len,16),m);part.position.y=y;bat.add(part)
}
scene.add(bat)
const trailGeom=new T.BufferGeometry(),vertices=new Float32Array(180*3)
trailGeom.setAttribute('position',new T.BufferAttribute(vertices,3))
const trail=new T.Line(trailGeom,new T.LineBasicMaterial({color:'#fff0a5',transparent:true,opacity:.94}))
trail.frustumCulled=false;scene.add(trail)
function tone(freq,dur,gain,type='sine'){
 try{
 sound??=new AudioContext()
 if(sound.state==='suspended')sound.resume().catch(()=>{})
 let o=sound.createOscillator(),v=sound.createGain();o.frequency.value=freq;o.type=type
 v.gain.value=gain;v.gain.exponentialRampToValueAtTime(.0001,sound.currentTime+dur)
 o.connect(v);v.connect(sound.destination);o.start();o.stop(sound.currentTime+dur)
 }catch{}
}
function cue(title,sub){$('cue').textContent=title;$('sub').textContent=sub}
function stats(){
 $('pitch').textContent=pitch+'/10';$('runs').textContent=runs;$('best').textContent=longest?longest+' ft':'—'
}
function ready(){
 pitch++;stats();phase='ready';elapsed=0;duration=.78+Math.random()*.26;swingTime=-1
 ball.visible=false;trail.visible=false;bat.visible=true
 $('needle').style.left='0%';show('meter',true);cue('Pitch incoming','Space or tap when the pointer reaches green')
}
export function stopGame(){
 phase='off';show('derby',false);show('round',false);bat.visible=ball.visible=trail.visible=false
}
stopGame()
export function startGame(){
 pitch=runs=longest=0;show('derby',true);show('round',false);show('swing',true);tone(440,.15,.05);ready()
}
function next(){
 if(pitch<10)return ready()
 phase='done';bat.visible=ball.visible=trail.visible=false
 show('round',true);show('swing',false)
 let high=runs
 try{high=Math.max(high,+localStorage.coorsBest||0);localStorage.coorsBest=high}catch{}
 $('total').textContent=runs+' / 10 homers';$('record').textContent='Longest homer '+longest+' ft   •   Best round '+high+'/10'
}
export function flight(error){
 const quality=Math.max(0,1-Math.abs(error)/.164)
 const az=axis-error*6.25,loft=(19+quality*12+error*32)*D,speed=32+19*(1-(1-quality)**1.6)
 // Integrate drag and gravity independently of frame rate. Interpolate at the actual fence crossing.
 let x=0,z=1.03,u=speed*cos(loft),v=speed*sin(loft),dt=1/120,points=[],crossed=false,hr=false
 const fence=fenceAt(az)
 let clearance=null
 for(let j=0;j<1200;j++){
  points.push([x,z])
  const drag=.00335*hyp(u,v)
  u-=u*drag*dt;v-=(9.81+v*drag)*dt
  const nx=x+u*dt,nz=z+v*dt
  if(fence&&!crossed&&nx>=fence[0]){
   clearance=z+(nz-z)*(fence[0]-x)/(nx-x)-fence[1];hr=clearance>0;crossed=true
  }
  if(nz<=0)break
  x=nx;z=nz
 }
 return {points,az,hr,fair:!!fence,feet:Math.round(x/.3048),clearance}
}
export function swing(){
 if(phase!=='pitch'||swingTime>=0)return
 swingTime=elapsed
 let err=elapsed-duration
 if(Math.abs(err)>.155){cue('Swing and miss',err<0?'Too early':'Too late');tone(124,.13,.03);return}
 outcome=flight(err);elapsed=0;phase='flight';tone(201,.11,.24,'triangle');tone(777,.06,.12,'square')
 bat.visible=false;trail.visible=true;show('meter',false)
 cue(Math.abs(err)<.035?'Barreled!':'In play',err<-.035?'Pulled to left field':err>.035?'Driven to right field':'Straightaway center')
}
function battingView(){
 camera.fov=51;camera.updateProjectionMatrix()
 camera.position.set(...polar(-2.04),1.73)
 camera.lookAt(...polar(14),1.35)
 const t=swingTime<0?0:clamp((elapsed-swingTime)/.19,0,1)
 const a=axis-PI/2
 bat.position.set(...polar(.71,a).map((v,i)=>v+polar(-.92)[i]),1.29)
 bat.rotation.set(.98-t*1.34,0,axis-1.57+t*2.67,'ZXY')
}
export function tickGame(dt){
 elapsed+=dt
 if(phase==='done')return
 if(phase==='ready'){
  battingView()
  if(elapsed>=1.22){phase='pitch';elapsed=0;ball.visible=true;tone(160,.2,.06);cue('Time your swing','Space or tap in the green zone')}
 }
 if(phase==='pitch'){
  battingView()
  const t=elapsed/duration
  ball.position.set(...polar(18.44*(1-t)),1.77-.74*t+.93*t*(1-t))
  ball.scale.setScalar(.82)
  $('needle').style.left=clamp(70+70*(elapsed-duration)/duration,0,99)+'%'
  if(elapsed>duration+.16){phase='miss';elapsed=0;ball.visible=false;bat.visible=false;show('meter',false);if(swingTime<0)cue('Strike','No swing')}
 }else if(phase==='miss'&&elapsed>1.18)next()
 else if(phase==='flight'){
  const {points,az,hr,fair,feet}=outcome
  let f=Math.min(points.length-1,elapsed*219),i=Math.floor(f)
  const [r,z]=mix(points[i],points[Math.min(i+1,points.length-1)],f-i)
  let camR=Math.max(-2,r*.72-2),camH=1.73+z*.84+Math.min(9,r*.1)
  camera.position.set(...polar(camR,az),camH);camera.lookAt(...polar(r+4,az),z)
  ball.scale.setScalar(1+r*.014);ball.position.set(...polar(r,az),z)
  let start=Math.max(0,i-179)
  for(let k=start;k<=i;k++)vertices.set([...polar(points[k][0],az),points[k][1]],(k-start)*3)
  trailGeom.setDrawRange(0,i-start+1);trailGeom.attributes.position.needsUpdate=true
  const wall=fenceAt(az)
  if((wall&&r>=wall[0]+(hr?3:0))||f>=points.length-1||(!fair&&r>55)){
   phase='result';elapsed=0
   if(hr){runs++;longest=Math.max(longest,feet);stats();tone(659,.46,.12);tone(988,.5,.08)}
   cue(hr?'HOME RUN!':fair?'In the park':'Foul ball',feet+' ft projected carry'+(hr?'   •   +1 homer':''))
  }
 }else if(phase==='result'&&elapsed>1.68)next()
}
