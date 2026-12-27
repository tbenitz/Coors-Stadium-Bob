import * as T from 'three'
import data from './bob.json'
export {T,data}
export const view=document.querySelector('#world'),scene=new T.Scene(),camera=new T.PerspectiveCamera(61,1,.045,2300)
const renderer=new T.WebGLRenderer({canvas:view,antialias:true,powerPreference:'high-performance'})
renderer.outputColorSpace=T.SRGBColorSpace
renderer.shadowMap.enabled=true
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.type=T.PCFShadowMap
camera.up.set(0,0,1)
export function resize(){
 camera.aspect=innerWidth/innerHeight
 camera.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.45,Math.sqrt(2200000/(innerWidth*innerHeight))))
 renderer.setSize(innerWidth,innerHeight,false)
}
resize();addEventListener('resize',resize)
scene.fog=new T.FogExp2(0xffe6c8,.00165)
const sun=new T.DirectionalLight(0xffebcc,2.05)
sun.position.set(-149,-66,185)
sun.target.position.set(37,35,0)
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-202,right:202,top:190,bottom:-190,near:.5,far:580})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.set(2048,2048)
sun.shadow.normalBias=.08;sun.shadow.bias=-.00016
const ambient=new T.HemisphereLight(0xfff9fc,0xb8bbd6,1.65);ambient.position.set(0,0,1)
scene.add(sun,sun.target,ambient)
export function shadows(enabled){dirty=true;sun.castShadow=enabled;renderer.shadowMap.needsUpdate=true}
const previous=new T.Matrix4()
let oldFov=0,dirty=true
export function draw(dynamic=false){
 camera.updateMatrix()
 if(!dynamic&&!dirty&&previous.equals(camera.matrix)&&oldFov===camera.fov)return
 dirty=false;oldFov=camera.fov;previous.copy(camera.matrix)
 sky.position.copy(camera.position)
 for(const group of seatAreas.values()){
  const near=group.center.distanceTo(camera.position)<46
  group.fine.visible=near;group.coarse.visible=!near
 }
 renderer.render(scene,camera)
}
addEventListener('resize',()=>dirty=true)
const seatAreas=new Map()
export function seatRow(x,y,h,r,m,n,c,shade){
 const id=Math.floor(x/25)+'_'+Math.floor(y/25)
 if(!seatAreas.has(id))seatAreas.set(id,{center:V(Math.floor(x/25)*25+12.5,Math.floor(y/25)*25+12.5,16),fine:[],coarse:[]})
 const area=seatAreas.get(id)
 function chair(arr,a,b,w,col){
  temp.position.set(a,b,h);temp.scale.set(w,.097,.51);temp.rotation.set(0,0,r);temp.updateMatrix()
  arr.push([temp.matrix.clone(),col])
 }
 chair(area.coarse,x,y,m,c)
 for(let s=0;s<n;s++){
  const u=(s+.5-n/2)*m/n
  chair(area.fine,x+cos(r)*u,y+sin(r)*u,m/n-.045,rand()<.38?c:shade)
 }
}
export const V=(x,y,z)=>new T.Vector3(x,y,z)
const sky=new T.Mesh(new T.SphereGeometry(1800,32,20),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 ray; void main(){ray=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 ray;
 float hash(vec2 p){return fract(sin(dot(p,vec2(41.21,67.32)))*42537.9);}
 float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),u.x),u.y);}
 void main(){vec3 d=normalize(ray);float h=max(0.,d.z);
 vec3 c=mix(vec3(1.,.822,.643),vec3(.225,.559,.85),smoothstep(-.03,.38,h));
 c=mix(c,vec3(.047,.235,.59),smoothstep(.2,1.,h));
 vec2 p=d.xy/(h+.03)*vec2(1.7,3.4);
 float n=noise(p)*.55+noise(p*2.4)*.27+noise(p*5.)*.13+noise(p*12.)*.05;
 c=mix(c,vec3(1.,.956,.894),smoothstep(.53,.79,n)*.8*smoothstep(.02,.18,h));
 c+=vec3(1.,.74,.48)*pow(max(0.,dot(d,normalize(vec3(-.84,-.42,.38)))),14.)*.6;
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}))
scene.add(sky)
export const PI=Math.PI,D=PI/180,cos=Math.cos,sin=Math.sin,hyp=Math.hypot,clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
export const mix=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f),dist=(a,b)=>hyp(b[0]-a[0],b[1]-a[1]),angle=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])
let seed=501
export function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
export function canvas(w,h,paint){
 const im=document.createElement('canvas');im.width=w;im.height=h;paint(im.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(im);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
const boxes=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,10).rotateX(PI/2),cone=new T.ConeGeometry(.5,1,9).rotateX(PI/2),rock=new T.IcosahedronGeometry(.5,0)
const batches=new Map(),temp=new T.Object3D(),white=new T.MeshLambertMaterial({side:T.DoubleSide})
function instance(geo,x,y,z,w,d,h,c,r=0,tilt=0,shadow=true){
 const key=geo.id+'_'+shadow+(geo===boxes?'_'+Math.floor(x/100)+'_'+Math.floor(y/100):'')
 if(!batches.has(key))batches.set(key,{geo,shadow,items:[]})
 temp.position.set(x,y,z);temp.scale.set(w,d,h);temp.rotation.set(0,tilt,r,'ZYX');temp.updateMatrix()
 batches.get(key).items.push([temp.matrix.clone(),c])
}
export function box(x,y,z,w,d,h,c,r=0,shadow=true){instance(boxes,x,y,z,w,d,h,c,r,0,shadow)}
export function post(x,y,z,w,h,c,shape='cyl'){instance(shape==='cone'?cone:shape==='rock'?rock:cyl,x,y,z,w,w,h,c)}
export function beam(a,b,z,d,h,c,shadow=true){let [x,y]=mix(a,b,.5);box(x,y,z,dist(a,b)+.016,d,h,c,angle(a,b),shadow)}
export function slope(a,b,z0,z1,w,h,c){
 let [x,y]=mix(a,b,.5),l=dist(a,b)
 instance(boxes,x,y,(z0+z1)/2,hyp(l,z1-z0),w,h,c,angle(a,b),-Math.atan2(z1-z0,l))
}
const library={}
export function bob(name,x=0,y=0,z=0,r=0,w=1,d=1,h=1){
 if(!library[name]){
  const [v,groups]=data[name]
  library[name]=Object.entries(groups).map(([c,idx])=>{
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx)
   const flat=g.toNonIndexed();flat.computeVertexNormals();return [flat,c]
  })
 }
 for(const [g,c] of library[name])instance(g,x,y,z,w,d,h,c,r)
}
export function finish(){
 for(const {geo,shadow,items} of batches.values()){
  const batch=new T.InstancedMesh(geo,white,items.length)
  items.forEach(([m,c],i)=>{batch.setMatrixAt(i,m);batch.setColorAt(i,new T.Color(c))})
  batch.castShadow=shadow;batch.receiveShadow=true;scene.add(batch)
 }
 for(let area of seatAreas.values())for(let key of ['coarse','fine']){
  let items=area[key],mesh=new T.InstancedMesh(boxes,white,items.length)
  items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c))})
  mesh.receiveShadow=true;scene.add(mesh);area[key]=mesh
 }
 batches.clear();renderer.shadowMap.needsUpdate=true
}
const mats=new Map()
export function plane(g,c,lit=true){
 let mat=mats.get(c)
 if(!mat){
 const opts={side:T.DoubleSide,...(c.isTexture?{map:c,transparent:true,alphaTest:.15}:{color:c})}
 mat=lit?new T.MeshLambertMaterial(opts):new T.MeshBasicMaterial(opts);mats.set(c,mat)
 }
 const m=new T.Mesh(g,mat);m.receiveShadow=lit;scene.add(m);return m
}
export function sign(x,y,z,w,h,r,tex){
 const m=plane(new T.PlaneGeometry(w,h),tex,false);m.rotation.set(PI/2,0,r,'ZXY');m.position.set(x,y,z);return m
}
const signs=new Map()
export function label(text,x,y,z,w,h,r=0,bg='#193f3d',fg='#fff3d5'){
 const key=[text,w,h,bg,fg].join('|')
 if(!signs.has(key))signs.set(key,canvas(512,Math.max(48,Math.round(512*h/w)),(p,W,H)=>{
  if(bg){p.fillStyle=bg;p.fillRect(0,0,W,H)}
  p.fillStyle=fg;p.textAlign='center';p.textBaseline='middle';p.font='bold '+H*.66+'px Arial';p.fillText(text,W*.5,H*.54,W*.91)
 }))
 return sign(x,y,z,w,h,r,signs.get(key))
}
// A grid of walkable triangles and height-limited wall segments for stacked interiors.
const cells=new Map()
function cell(x,y){
 const k=Math.floor(x/8)*2048+Math.floor(y/8)
 if(!cells.has(k))cells.set(k,{walls:[],floors:[]})
 return cells.get(k)
}
function index(ps,key,item){
 let xs=ps.map(p=>p[0]),ys=ps.map(p=>p[1])
 for(let x=Math.floor((Math.min(...xs)-.4)/8);x<=Math.floor((Math.max(...xs)+.4)/8);x++)
 for(let y=Math.floor((Math.min(...ys)-.4)/8);y<=Math.floor((Math.max(...ys)+.4)/8);y++)cell(x*8,y*8)[key].push(item)
}
export function barrier(a,b,lo,hi,r=.18){index([a,b],'walls',{a,b,lo,hi,r})}
export function wall(a,b,lo,hi,c,d=.24){beam(a,b,(lo+hi)/2,d,hi-lo,c);barrier(a,b,lo,hi,d/2)}
export function solid(x,y,z,w,d,h,c){
 box(x,y,z+h/2,w,d,h,c)
 let p=rect(x-w/2,y-d/2,x+w/2,y+d/2)
 p.forEach((a,i)=>barrier(a,p[(i+1)%4],z,z+h,.02))
}
export function rect(x,y,X,Y){return [[x,y],[X,y],[X,Y],[x,Y]]}
function tri(a,b,c,h){
 const ux=b[0]-a[0],uy=b[1]-a[1],vx=c[0]-a[0],vy=c[1]-a[1],det=ux*vy-vx*uy
 if(Math.abs(det)<1e-7)return
 index([a,b,c],'floors',{a,ux,uy,vx,vy,det,h})
}
export function surface(pts,h){for(let i=2;i<pts.length;i++)tri(pts[0],pts[i-1],pts[i],h)}
export function floor(pts,h,c,holes=[],walk=true){
 let paths=[pts,...holes].map(p=>p.map(([x,y])=>new T.Vector2(x,y)))
 let faces=T.ShapeUtils.triangulateShape(paths[0],paths.slice(1)),all=[pts,...holes].flat()
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(all.flatMap(([x,y])=>[x,y,h]),3));g.setIndex(faces.flat());g.computeVertexNormals()
 const m=plane(g,c);if(h>1)m.castShadow=true
 if(walk)for(let f of faces)tri(...f.map(i=>all[i]),h)
 return m
}
export function height(x,y,z){
 let best=-Infinity
 for(const {a,ux,uy,vx,vy,det,h} of cell(x,y).floors){
  if(h>z+.61||h<best)continue
  let dx=x-a[0],dy=y-a[1],u=(dx*vy-dy*vx)/det,v=(dy*ux-dx*uy)/det
  if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)best=h
 }
 return best
}
export function canStep(x,y,z){
 const c=cell(x,y),f=height(x,y,z)
 if(f<z-.76)return null
 for(const {a,b,lo,hi,r} of c.walls){
  if(f+.24>=hi||f+1.65<=lo)continue
  const dx=b[0]-a[0],dy=b[1]-a[1],q=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1),0,1)
  if((x-a[0]-dx*q)**2+(y-a[1]-dy*q)**2<(r+.24)**2)return null
 }
 return f
}
export function stairs(a,b,z0,z1,w,c='#c8bdac',rails=true){
 let n=Math.ceil(Math.abs(z1-z0)/.214),r=angle(a,b),ox=-sin(r)*w/2,oy=cos(r)*w/2
 for(let i=0;i<n;i++){
 const p=mix(a,b,i/n),q=mix(a,b,(i+1)/n),h=z0+(z1-z0)*(i+1)/n
 beam(p,q,h-.18,w,.36,c)
 surface([[p[0]+ox,p[1]+oy],[q[0]+ox,q[1]+oy],[q[0]-ox,q[1]-oy],[p[0]-ox,p[1]-oy]],h)
 if(rails&&i%5===0)for(let s of [-1,1])box(p[0]+s*ox,p[1]+s*oy,h+.45,.075,.075,.94,'#294943')
 }
 if(rails)for(let s of [-1,1])slope([a[0]+s*ox,a[1]+s*oy],[b[0]+s*ox,b[1]+s*oy],z0+.94,z1+.94,.085,.1,'#24473c')
}
