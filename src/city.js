import {T,scene,plane,PI,cos,sin,rand,box,beam,post,barrier,solid,label,sign,floor,rect,canvas,stairs} from './scene.js'
import {outline} from './park.js'
const steel='#334742',sidewalk='#c7bcae',road='#595961'
const skins=[]
function skin(i){
 if(!skins[i])skins[i]=canvas(384,256,(p,w,h)=>{
  p.fillStyle=['#aa644e','#80473b','#b7906b','#636975','#ac836b','#928376','#71818c','#344651'][i];p.fillRect(0,0,w,h)
  for(let x=0;x<w;x+=64)for(let y=0;y<h;y+=64){
   p.fillStyle='#402f2b44';p.fillRect(x+8,y+11,49,50)
   p.fillStyle=i<6?'#d6b598':'#a2aeb7';p.fillRect(x+10,y+9,44,47)
   p.fillStyle=rand()<.1?'#cca977':rand()<.4?'#304456':'#485d69';p.fillRect(x+12,y+11,40,43)
   p.fillStyle='#23333c';p.fillRect(x+12,y+11,40,6);p.fillRect(x+31,y+11,2,43);p.fillRect(x+12,y+26,40,2)
   p.fillStyle='#f8ddbb';p.fillRect(x+8,y+55,48,3)
  }
  if(i>5){
   p.fillStyle=i===6?'#66839a':'#415969';p.fillRect(0,0,w,h)
   for(let y=0;y<h;y+=32)for(let x=0;x<w;x+=32){
    p.fillStyle=rand()<.8?'#bbd9ec44':'#26394844';p.fillRect(x+2,y+6,29,24)
   }
  }
 })
 skins[i].wrapS=skins[i].wrapT=T.RepeatWrapping
 return skins[i]
}
const clusters=Array.from({length:8},()=>({p:[],uv:[],idx:[]}))
function building(x,y,w,d,h,i,near=true){
 solid(x,y,12,w,d,h,'#827c74')
 const corners=rect(x-w/2-.03,y-d/2-.03,x+w/2+.03,y+d/2+.03)
 const {p,uv,idx}=clusters[i]
 for(let j=0;j<4;j++){
  let a=corners[j],b=corners[(j+1)%4],k=p.length/3,u=(j%2?d:w)/21,v=h/15
  p.push(...a,12,...b,12,...b,h+12,...a,h+12);uv.push(0,0,u,0,u,v,0,v)
  idx.push(k,k+1,k+2,k,k+2,k+3)
 }
 box(x,y,h+12.2,w+.68,d+.68,.48,i>5?'#475763':'#b8ab97')
 if(!near)return
 box(x+1,y+1,h+13.4,w*.33,d*.26,2.17,'#817d77')
 for(let s of [-1,1]){
  box(x,y+s*(d/2+.06),14,w-.65,.27,4,'#243948')
  box(x,y+s*(d/2+.5),16,w,1.2,.48,'#564046')
  box(x+s*(w/2+.06),y,14,.24,d-.55,4,'#263a43')
  for(let j=1;j<w/3;j++)box(x-w/2+j*3,y+s*(d/2+.25),14,.24,.22,3.9,'#aca18e')
 }
}
function tree(x,y){
 const h=5+rand()*3
 post(x,y,12+h*.42,.35,h*.85,'#634a3d')
 for(let j=0;j<4;j++)post(x+cos(j*2)*1.1,y+sin(j*2)*1.1,11.5+h+rand()*1.8,3+rand()*2,4.7,['#798542','#718548','#5b7d41','#466e39'][j],'rock')
}
function car(x,y,r){
 let c=['#dfcfb8','#9a4435','#315666','#41434f','#597c7c'][Math.floor(rand()*5)]
 box(x,y,12.68,4.4,1.9,.89,c,r)
 box(x,y,13.29,2.55,1.77,.72,'#2c424f',r)
 box(x,y,13.7,2.52,1.8,.12,c,r)
 for(let u of [-1.38,1.38])for(let v of [-.92,.92])box(x+u*cos(r)-v*sin(r),y+u*sin(r)+v*cos(r),12.4,.78,.24,.75,'#27262c',r)
 barrier([x-2*cos(r),y-2*sin(r)],[x+2*cos(r),y+2*sin(r)],12,13.75,.94)
}
function backdrop(){
 for(let layer=0;layer<3;layer++){
  let xyz=[],col=[],faces=[]
  let r=830+layer*145
  for(let j=0;j<=450;j++){
   let a=j*PI*2/450
   let h=58+layer*41+34*sin(a*9+layer)+20*cos(a*19)+rand()*35+30*sin(a*4)
   if(sin(a)<-.5)h*=.49
   let x=cos(a)*r,y=sin(a)*r
   for(let [z,c] of [[-18,'#4e6172'],[h*.82,'#697990'],[h,h>132?'#f5e1d4':'#77859a']]){
    xyz.push(x,y,z);col.push(...new T.Color(c).toArray())
   }
   if(j)for(let k of [j*3,j*3+1])faces.push(k-3,k,k+1,k-3,k+1,k-2)
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(faces)
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false})
  scene.add(new T.Mesh(g,mat))
 }
 for(let i=0;i<88;i++){
  let x=-260-rand()*390,y=-610+rand()*770
  building(x,y,15+rand()*34,20+rand()*32,35+rand()*137,rand()<.5?6:7,false)
 }
}
export function city(){
 floor(rect(-610,-560,560,560),12,road,[outline])
 floor([[-88,-94],[165,-94],[165,157],[-88,157]],12.04,sidewalk,[outline],false)
 for(let i=-3;i<=3;i++)for(let j=-3;j<=1;j++){
  let x=-37+i*120,y=-40+j*128
  if((i===0||i===1)&&j>=0)continue
  box(x,y,11.97,102,110,.19,sidewalk)
  if(i>=2&&j>=0){
   for(let u=-4;u<=4;u++)for(let v=-5;v<=5;v++){
    box(x+u*10,y+v*8,12.08,6,.11,.035,'#e4deca',0,false)
    if(rand()>.7)car(x+u*10,y+v*8+2,0)
   }
   continue
  }
  if(i===-1&&j===0){
   building(-179,-43,42,87,43,6);building(-129,-76,34,25,38,4);building(-132,-7,35,30,36,7)
   label('M c G R E G O R    S Q U A R E',-157.94,-42,22,29,3,PI/2)
   box(-131,-42,12.13,39,31,.13,'#789352')
   continue
  }
  for(let u of [-1,0,1])for(let v of [-1,1]){
   const h=8+Math.floor(rand()*5)*3.7,px=x+u*29,py=y+v*26
   building(px,py,26+rand()*2,39+rand()*7,h,Math.floor(rand()*6))
   if(j===-1&&v===1&&Math.abs(i)<2)label(['TAVERN','BLAKE ST.','BALLPARK PUB'][u+1],px,-118.2,15,16,1.55,PI,'#51392e')
  }
  for(let s of [-1,1])for(let k=-2;k<=2;k++){
   tree(x+k*19,y+s*51)
   if(rand()<.6)car(x+k*19,y+s*58,0)
  }
 }
 for(let i=-3;i<=3;i++){
  let x=-97+i*120
  for(let y=-465;y<156;y+=9)if(y<-95||i<=0||i>=2)box(x,y,12.025,.15,4,.024,'#e1cd8e',0,false)
  for(let j=-2;j<=2;j++){
   let y=-104+j*128
   if(j>0&&j<2&&i===1)continue
   if(j<=0||j===2||i<0||i>=2){
    for(let n=-3;n<=3;n++)for(let s of [-1,1]){
     box(x+2*n,y+s*11,12.05,1.1,3,.02,'#e5ded2',0,false)
     box(x+s*11,y+n*2,12.05,3,1.1,.02,'#e5ded2',0,false)
    }
   }
   if(j<=0||j===2||i<0||i>1)for(let n=2;n<=12;n++)box(x+8.6*n,y,12.04,4,.14,.022,'#dfc887',0,false)
   if(j===0||i===0){
    post(x+10,y+11,15.4,.16,6.8,steel)
    label(j===0?'BLAKE ST':'20th ST',x+10,y+10.85,15.2,3,.68)
    label((20+i)+'th ST',x+10.12,y+11,16,3,.67,PI/2)
   }
  }
 }
 for(let n=0;n<11;n++){
  tree(-83,-49+18*n);tree(-43+18*n,-90)
  for(let [x,y] of [[-85,-43+n*18],[-38+n*18,-92]]){
   post(x,y,15,.14,6,steel);post(x,y,18.3,.66,.88,'#fff0bd')
   box(x+.62,y,16.6,1.26,.07,2.4,purpleColor)
   label('CR',x+.62,y-.06,16.6,1.2,1.3,0,null)
  }
 }
 // Wynkoop promenade, rail corridor and elevated approach on 20th
 for(let i=0;i<7;i++){
  let y=180+i*7
  for(let d of [-.76,.76])box(0,y+d,12.15,1100,.14,.23,'#555053')
  for(let x=-480;x<500;x+=1.3)box(x,y,12.084,.25,2.8,.15,'#735747',0,false)
 }
 for(let x=-400;x<400;x+=17){
  box(x,213,14.16,16,3.15,3.7,rand()<.5?'#924935':'#ac814d')
  box(x,213,16.1,16.3,3.2,.26,'#6c6260')
 }
 stairs([-97,64],[-97,165],12,22,16,'#68686c',false)
 floor(rect(-105,165,-89,470),22,'#626267')
 for(let y=175;y<470;y+=22)box(-97,y,16.8,13,1.7,10,'#938478')
 // Warehouse blocks across the tracks and the industrial skyline
 for(let i=-8;i<=8;i++)for(let j=0;j<4;j++){
  const x=i*64+20,y=261+j*76
  if(Math.abs(x+97)<33)continue
  const h=7+rand()*20
  building(x,y,44+rand()*15,40+rand()*19,h,Math.floor(rand()*6),false)
  box(x-3,y+4,13+h,18,9,2,'#a69d91')
  if(j===0)for(let k=-1;k<=1;k++)tree(x+k*17,228)
 }
 for(let i=0;i<2;i++)for(let j=-4;j<=3;j++)building(390+i*79,j*79,59,56,8+rand()*32,Math.floor(rand()*8),false)
 floor(rect(-1250,-1250,1250,1250),-2,'#7c856d',[],false)
 backdrop()
 clusters.forEach(({p,uv,idx},i)=>{
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();plane(g,skin(i))
 })
}
const purpleColor='#65449a'
