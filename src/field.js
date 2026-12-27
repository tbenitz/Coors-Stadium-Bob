import {T,scene,plane,PI,D,sin,cos,hyp,rand,mix,angle,dist,box,post,beam,bob,solid,wall,barrier,sign,label,floor,rect,canvas,stairs} from './scene.js'
const green='#143e38',gold='#ffca42',sand='#c88d65',steel='#244743',purple='#4e3284'
export const axis=40*D,polar=(r,a=axis)=>[r*cos(a),r*sin(a)],mound=polar(18.44)
// Fence shared by the ground mesh, outfield wall and ball flight integrator.
export const fence=[[9.22,105.36],[10,107.6],[50.63,107.6],[69.65,107.6],[74.2,105.8],[81.31,96.9],[102,72.5],[110,64],[110,2],[106.27,-9.30]]
// Right center is a straight cut to the scoreboard. Leave room for the bullpens.

export const wallHeight=i=>i>=7?4.95:i>=5?5.1:2.5
export function fenceAt(a){
 let u=cos(a),v=sin(a)
 for(let i=0;i<fence.length-1;i++){
  let [x,y]=fence[i],[X,Y]=fence[i+1],dx=X-x,dy=Y-y
  let k=(x*v-y*u)/(u*dy-v*dx)
  if(k>=-1e-6&&k<=1.000001)return [hyp(x+dx*k,y+dy*k),wallHeight(i)]
 }
 return null
}
function turf(){
 const pts=[[-17,-18],[-17,32],[-15,59],[-8.9,94],[-4,106],...fence,[107,-12],[90,-12],[56,-17],[0,-17]]
 const tex=canvas(2048,2048,(p,w,h)=>{
  p.fillStyle='#619852';p.fillRect(0,0,w,h)
  p.save();p.scale(w/144,-h/144);p.translate(22,-118)
  const path=points=>{p.beginPath();points.forEach(([x,y])=>p.lineTo(x,y));p.closePath()}
  const disk=(x,y,r,c)=>{p.fillStyle=c;p.beginPath();p.arc(x,y,r,0,PI*2);p.fill()}
  const line=(x,y,X,Y,c,d)=>{p.strokeStyle=c;p.lineWidth=d;p.beginPath();p.moveTo(x,y);p.lineTo(X,Y);p.stroke()}
  p.save();p.rotate(axis)
  for(let r=0;r<2;r++){
   for(let j=-28;j<29;j++)if(j%2===0){p.fillStyle=r?'rgba(205,237,122,.092)':'rgba(14,64,42,.15)';p.fillRect(j*5.5,-160,5.5,320)}
   p.rotate(PI/2)
  }
  p.restore();path(pts);p.lineWidth=9;p.strokeStyle='#af7050';p.stroke()
  p.save();p.rotate(-5*D)
  const b=27.432
  p.beginPath();p.moveTo(0,0);p.lineTo(39.1,0);p.arc(13.04,13.04,29.2,-.463,PI/2+.463);p.lineTo(0,0);p.fillStyle=sand;p.fill()
  p.fillStyle='#568a42';p.fillRect(1.4,1.4,b-2.8,b-2.8)
  for(let x=2;x<b-3;x+=4){p.fillStyle='#63964c';p.fillRect(x,1.4,2,b-2.8)}
  for(let [x,y] of [[0,0],[0,b],[b,0],[b,b]])disk(x,y,x+y?2.8:4.45,sand)
  for(let [x,y] of [[0,0],[b,0],[0,b],[b,b]]){p.fillStyle='#fffef6';p.fillRect(x-.24,y-.24,.48,.48)}
  for(let i=0;i<2;i++){
   line(0,0,107,0,'#fffef1',.145);line(14,-1,27.43,-1,'#fffef1',.1);p.scale(-1,1);p.rotate(PI/2)
  }
  p.restore()
  p.rotate(axis);p.strokeStyle='#fffef1';p.lineWidth=.09
  for(let s of [-1,1]){p.strokeRect(-.91,.86*s-.6,1.82,1.2);disk(-1.1,s*11,1.62,'#523e70')}
  p.restore()
  const pixels=p.getImageData(0,0,w,h)
  for(let i=0;i<pixels.data.length;i+=4){
   let n=rand()*12-6
   for(let j=0;j<3;j++)pixels.data[i+j]+=n
  }
  p.putImageData(pixels,0,0)
 })
 const g=new T.PlaneGeometry(144,144),grass=plane(g,tex)
 grass.position.set(50,46,.014)
 floor(rect(-78,-85,155,148),0,'#948b7c')
 for(let [x,y] of [polar(27.432,-5*D),polar(27.432,85*D),polar(38.794)])box(x,y,.075,.46,.46,.14,'#fffdf1',-5*D)
 floor([[.23,-.22],[.23,.22],[0,.22],[-.23,0],[0,-.22]].map(([x,y])=>[x*cos(axis)-y*sin(axis),y*cos(axis)+x*sin(axis)]),.04,'#fffefa',[],false)
 const moundMesh=new T.Mesh(new T.CylinderGeometry(1.06,2.76,.25,40).rotateX(PI/2),new T.MeshLambertMaterial({color:sand}));moundMesh.position.set(...mound,.144);scene.add(moundMesh)
 box(...mound,.279,.62,.16,.03,'#f8eddf',axis-PI/2)
 bob('machine',...mound,.29,axis-PI/2)
 barrier(mound,[mound[0]+.02,mound[1]],0,2.4,.44)
}
function outfield(){
 for(let i=0;i<fence.length-1;i++){
  const a=fence[i],b=fence[i+1],h=wallHeight(i),r=angle(a,b),l=dist(a,b)
  const pt=(s,d)=>{let [x,y]=mix(a,b,s);return [x+d*sin(r),y-d*cos(r)]}
  wall(a,b,0,h,green,.45);beam(a,b,h,.49,.12,gold)
  for(let j=0;j<l;j+=2)box(...pt(j/l,.23),h*.5,.035,.05,h-.12,'#092e2b',r,false)
  if(i===7){
   label('   DEN   0  0  0  0  0  0  0  0  0       •       R   H   E     ',...pt(.31,.264),2.35,22,2.8,r,'#152e2c','#f8d392')
  }else if(l>15&&i!==2)label(({1:'COLORADO',5:'COORS FIELD',6:'DENVER'})[i]||'5280',...pt(.48,.27),h/2,Math.min(l*.56,16),1.6,r,i===5?purple:'#255349')
  for(let [index,t,value] of [[1,.077,347],[2,.06,390],[4,.15,424],[5,.04,415],[7,.53,375],[8,.78,350]]){
   if(i===index)label(String(value),...pt(t,.31),1.56,3.7,1.31,r,green,'#ffdd68')
  }
 }
 for(let [x,y] of [fence[0],fence.at(-1)]){
  post(x,y,12,.27,24,gold)
  for(let k=3;k<21;k+=.6)box(x+(x>50?0:.52),y+(x>50?.52:0),k,x>50?.07:1.15,x>50?1.15:.07,.08,gold)
 }
 // Retaining walls under the outfield concourse
 for(const [a,b] of [[[142,29],[142,77]],[[142,77],[111,100]],[[111,100],[87,124]],[[87,124],[72,129]],[[72,129],[9,129]]]){
  beam(a,b,6,1,11.95,'#6d6055')
  beam(a,b,11.58,1.14,.58,green)
 }
 // Rock garden and fountains
 floor([[85,96],[109,65],[133,77],[105,104]],5.2,'#436954')
 for(let i=0;i<150;i++){
  let t=rand(),x=88+t*22+rand()*13,y=99-t*28+rand()*6
  post(x,y,5+rand(),1.5+rand()*4,2+rand()*4,rand()>.5?'#99745b':'#b88d6a','rock')
  if(i%6===0){
   const h=3+rand()*8
   post(x,y,6.5,.38,4,'#543b2f')
   for(let j=0;j<3;j++)post(x,y,7+h*(.22+j*.21),h*(.48-j*.09),h*.62,['#204b39','#2a5c3b','#396b41'][j],'cone')
  }
 }
 for(let i=0;i<7;i++)post(92+2.8*i,88-i*3.32,8,.28,6,'#b5dfdf','cone')
 // Two parallel bullpen lanes
 floor(rect(110.3,29,140,66),5,'#63914b')
 for(let x of [115,124,133]){
  beam([x,32],[x,62],5.02,2.4,.04,'#c1845d')
  post(x,57,5.1,3.1,.24,sand)
 }
 for(let x of [111,119,129,139])beam([x,29],[x,65],6,.26,2,green)
 stairs([143,52],[134,65],12,5,3)
}
function board(){
 const x=38,y=131
 for(let u of [-20,-10,0,10,20])box(x+u,y,21,.9,1.2,18,green)
 box(x,y,29,48,1.9,19.7,green)
 box(x,y,19.2,49,2.5,.73,'#294843')
 const panel=canvas(1536,550,(p,w,h)=>{
  const g=p.createLinearGradient(0,0,w,h);g.addColorStop(0,'#34205e');g.addColorStop(1,'#8759c7');p.fillStyle=g;p.fillRect(0,0,w,h)
  for(let i=0;i<3;i++){
   p.fillStyle=['#ab87dd','#644698','#3b2867'][i];p.beginPath();p.moveTo(0,h)
   for(let j=0;j<23;j++)p.lineTo(j*72,120+rand()*180+100*i)
   p.lineTo(w,h);p.fill()
  }
  p.fillStyle='#fff';p.textAlign='center';p.font='bold 54px Arial';p.fillText('C O L O R A D O',w/2,136)
  p.font='bold 232px Georgia,serif';p.fillText('ROCKIES',w/2,355,1350)
  p.font='bold 38px Arial';p.fillText('D E N V E R     •     5 , 2 8 0   F T',w/2,477)
 })
 sign(x,y-1,29.2,45.6,17.3,0,panel)
 const peaks=[[-24,38],[-14,43],[-10,41],[-3,46],[3,42],[8,44],[15,41],[17,42],[24,38]]
 for(let i=1;i<peaks.length;i++){
  const [a,z]=peaks[i-1],[b,h]=peaks[i]
  for(let j=a;j<b;j+=.5){
   const H=z+(h-z)*(j-a)/(b-a)
   box(x+j,y,(H+37)/2,.56,1.6,H-37,green);box(x+j,y,H,.56,1.7,.35,steel)
  }
 }
 label('C O O R S   F I E L D',x,y-1.05,39.8,33,3.3,0,null)
 for(let i=0;i<11;i++){
  post(-7+7*i,145,18,.14,12,steel)
  box(-5.6+7*i,145,23,2.8,.08,1.51,i%2?purple:'#eee4cb')
 }
}
function clubhouse(flip){
 const xy=(x,y)=>flip?[y,x]:[x,y],r=flip?PI/2:PI
 const sl=(a,b,z,h,c,d)=>wall(xy(...a),xy(...b),z,h,c,d)
 const blk=(x,y,z,w,d,h,c)=>box(...xy(x,y),z,flip?d:w,flip?w:d,h,c)
 const text=(s,x,y,z,w,h,back=false)=>label(s,...xy(x,y),z,w,h,r+(back?PI:0),purple)
 const club=flip?'VISITORS':'COLORADO ROCKIES'
 // Dugout, open to field at both ends
 for(let x of [1,27])sl([x,-17],[x,-11],0,2.7,green)
 for(let [a,b] of [[0,12],[16,flip?32:28]])sl([a,-17],[b,-17],0,2.7,green)
 blk(14,-14,2.57,26.5,6.6,.24,green)
 blk(14,-14,.045,26,6,.07,'#a29280')
 text(club,14,-10.64,2.47,20,.52)
 for(let x of [1.5,7,21,26.5])blk(x,-11,1.25,.13,.13,2.5,green)
 sl([5,-11],[23,-11],0,.83,green,.16)
 for(let x of [6,22]){
  blk(x,-15.25,.52,9,.64,.14,'#c38757')
  blk(x,-15.57,.92,9,.12,.79,'#ad774b')
  for(let u of [-4,-1,2,4])blk(x+u,-15.3,.25,.14,.58,.5,steel)
 }
 text('CLUBHOUSE    ↓',14,-16.84,2.29,5,.53)
 // Tunnel and club level
 const wallColor='#aba899'
 for(let x of [12,16])sl([x,-17],[x,-33],0,2.48,wallColor)
 blk(14,-25,2.51,4.2,16,.15,wallColor)
 for(let y of [-19,-23,-27,-31])blk(14,y,2.39,2,.22,.06,'#fff8d8')
 for(let [a,b] of [[2,12],[16,26]])sl([a,-33],[b,-33],0,4,wallColor)
 for(let x of [2,26])sl([x,-33],[x,-52],0,4,wallColor)
 for(let [a,b] of [[2,12],[16,26]])sl([a,-52],[b,-52],0,4,wallColor)
 blk(14,-42.5,4.1,24.3,19.3,.26,'#cac6b7')
 blk(14,-42.5,.064,24,19,.1,'#43405b')
 for(let x of [3,25])for(let j=0;j<12;j++){
  let y=-34.55-j*1.42,s=x===3?1:-1
  blk(x,y,1.39,1.4,1.39,2.78,'#714331')
  blk(x+s*.69,y,1.38,.08,1.18,2.2,'#341f23')
  blk(x+s*.81,y,1.47,.14,.78,1.03,j%3?purple:'#e6dec8')
  blk(x+s*.88,y,.37,.7,1.35,.34,'#a17357')
  label(String(j+10+(s===1?0:12)),...xy(x+s*.89,y),1.55,.56,.36,flip?(s===1?PI:0):(s===1?PI/2:-PI/2),null,j%3?'#fff':'#362841')
 }
 for(let x of [8,20]){
  blk(x,-42,.52,1.2,11,.18,'#b17e57')
  for(let y of [-37,-42,-47])blk(x,y,.26,1, .2,.5,steel)
  barrier(xy(x,-47.5),xy(x,-36.5),0,.59,.6)
  for(let y of [-36,-42,-48])blk(x,y,3.92,4,.47,.07,'#fff9de')
 }
 text(club,14,-51.75,3.16,14,1.27)
 text('DUGOUT   /   FIELD',14,-33.21,3.16,10,.95,true)
 // Shared lower-level corridor and loading bays
 for(let x of [12,16])sl([x,-52],[x,-60],0,4,wallColor)
 blk(14,-56,4,4,8,.2,wallColor)
 for(let [a,b] of [[-60,12],[16,35]])sl([a,-60],[b,-60],0,6,wallColor)
 sl([35,-60],[35,-72],0,6,wallColor)
 sl([-72,-72],[35,-72],0,6,wallColor)
 blk(-18.5,-66,6.1,107,12,.22,'#777370')
 for(let x=-48;x<35;x+=10){
  blk(x,-66,5.91,4,.55,.09,'#f7edca')
  blk(x,-71.75,2.18,6,.25,4.32,'#595f63')
  for(let j=0;j<12;j++)blk(x,-71.55,j*.34,6,.12,.047,'#222b35')
  text('DOCK  '+(x+58)/10,x,-71.5,4.86,5,.72)
  if(x%20<0)for(let u=0;u<3;u++)blk(x+u*1.6,-70,.79,1.56,1.53,1.58,'#ab8458')
 }
 text(club+'    ↑',14,-60.2,4.8,12,1.16,true)
}
export function field(){turf();outfield();board();clubhouse(false);clubhouse(true)}
