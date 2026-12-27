import {plane,seatRow,T,scene,V,data,PI,D,cos,sin,dist,mix,angle,box,beam,bob,slope,wall,solid,post,sign,label,barrier,surface,rect,stairs,floor,canvas,rand} from './scene.js'
const concrete='#b9ae9e',steel='#23504b',dark='#123932',brick='#a75a45',cream='#e9d7b3',purple='#58348e'
export const outline=[[-78,-60],[-53,-85],[155,-85],[155,148],[-78,148]]
const front=p=>p.slice(0,2),rear=p=>p.slice(2),at=(p,t)=>mix(front(p),rear(p),t)
export const tiers=data.tiers,lower=tiers[0].points
const mainEdge=[...lower.map(rear),[142,77],[111,100],[87,124],[72,129]]
export function railing(a,b,z,c=steel){
 beam(a,b,z+.97,.105,.1,c);beam(a,b,z+.5,.06,.09,c)
 let n=Math.ceil(dist(a,b)/2.6)
 for(let i=0;i<=n;i++)box(...mix(a,b,i/n),z+.48,.09,.09,1,c)
}
function stands(){
 bob('bowl')
 for(const {name,points:p,n,rise,base} of tiers){
 for(let k=1;k<p.length;k++){
  const a=p[k-1],b=p[k],count=Math.max(1,Math.round(dist(rear(a),rear(b))/14))
  const start=front(a),end=front(b)
  if(name!=='lower'&&name!=='rockpile'){
   beam(start,end,base-.59,.36,1.28,dark)
   beam(start,end,base-.12,.42,.14,cream)
   railing(start,end,base)
  }
  for(let j=0;j<n;j++){
   let h=base+j*rise,A=at(a,j/n),B=at(b,j/n),C=at(b,(j+1)/n),E=at(a,(j+1)/n)
   surface([A,B,C,E],h)
   let u=mix(A,E,.74),v=mix(B,C,.74),r=angle(u,v)
   let mile=name==='upper'&&j===19
   for(let l=0;l<count;l++){
    const gap=(name==='lower'&&k>=6&&k<=15)?.65:1.02
    const m=dist(u,v)/count-gap*2
    if(m<.5)continue
    let center=mix(u,v,(l+.5)/count),seats=Math.max(1,Math.floor(m/.54))
    let color=mile?'#aa71f1':name==='rockpile'?'#aeb6b6':name==='club'?'#224743':'#236059'
    box(...center,h+.38,m,.44,.135,color,r,false)
    seatRow(center[0]+sin(r)*.17,center[1]-cos(r)*.17,h+.56,r,m,seats,color,mile?'#9144de':name==='rockpile'?'#9ca7ac':'#174942')
    // The backs also define walkable aisles. Keep row edges open at their ends.
    if(m>1)barrier([center[0]-cos(r)*m/2+sin(r)*.17,center[1]-sin(r)*m/2-cos(r)*.17],[center[0]+cos(r)*m/2+sin(r)*.17,center[1]+sin(r)*m/2-cos(r)*.17],h+.1,h+.8,.04)
   }
  }
  if(name==='club'||name==='upper'){
   const back=name==='upper'?58:55,quad=[rear(a),rear(b),at(lower[k+3],back/28.8),at(lower[k+2],back/28.8)],z=base+rise*(n-1)
   floor(quad,z,concrete)
   railing(quad[2],quad[3],z)
   if(name==='upper'){
    // segmented steel canopy with cantilevered ribs
    let inner=at(lower[k+2],42/28.8),next=at(lower[k+3],42/28.8)
    floor([inner,next,quad[2],quad[3]],41.4,'#466665')
    beam(inner,next,41.24,.36,.56,steel)
    beam(quad[2],quad[3],41.12,.4,.84,dark)
    for(let j=0;j<count;j++){
     const U=mix(quad[3],quad[2],j/count),F=mix(inner,next,j/count)
     box(...U,26.7,.44,.44,29.4,steel)
     beam(U,F,41.49,.115,.19,'#6a8b88',false)
     slope(U,F,38.2,41,.21,.35,steel)
     beam(U,F,41,.33,.48,steel)
    }
    if([1,3,5,11,13,15].includes(k))bob('tower',...mix(inner,next,.5),41.38,angle(inner,next)+PI)
   }else{
    const A=at(lower[k+2],30/28.8),B=at(lower[k+3],30/28.8)
    beam(A,B,21.48,.56,3.16,'#284458')
    for(let z2 of [20,22.94])beam(A,B,z2,.76,.24,cream)
    for(let i=0;i<count*4;i++)box(...mix(A,B,i/(count*4)),21.5,.23,.83,3.1,steel,angle(A,B))
   }
  }
  if(name==='lower'){
   const A=rear(a),B=rear(b)
   for(let j=0;j<count;j++){
    let q=mix(A,B,(j+.5)/count),r=angle(A,B)
    if(k>3&&k<19){
     box(...q,15.8,.55,.55,7.6,steel)
     box(...q,14.9,2.3,.66,1.04,dark,r)
     label(String(148-Math.round((k-1+j/count)*1.84)),q[0]+sin(r)*.35,q[1]-cos(r)*.35,14.9,2.1,.88,r)
    }
   }
  }
 }
 }
 floor(outline,12,'#c6bbaa',[mainEdge])
 // Rockpile front walk, clipped between garden and north concourse
 floor([[82,123],[104,101],[117,106],[91,132]],12,'#c1b6a1')
 for(let x=91;x<=111;x+=6)box(x,245-x,16.5,.5,.5,9,steel)
 // two continuous stair towers with separate landings at club and upper walkways
 for(let flip of [0,1]){
  const xy=(x,y)=>flip?[y,x]:[x,y],edge=flip?-73.8:-80
  stairs(xy(-14,edge),xy(4,edge),12,19.8,4)
  stairs(xy(9,edge),xy(42,edge),19.8,35.8,4)
  for(const [x,X,z] of [[4,9,19.8],[42,48,35.8]]){
   floor([xy(x,edge-2),xy(X,edge-2),xy(X,-65),xy(x,-65)],z,concrete)
   for(let k of [x,X])box(...xy(k,edge-1.78),(12+z)/2,.24,.24,z-12,steel)
  }
  label('CLUB  /  UPPER DECK   →',...xy(-14,edge),15.35,5.7,.85,flip?-PI/2:PI/2,purple)
 }
 // field wayfinding
 for(let t of [-59,-48,-37]){
  const chevron=canvas(160,160,(p)=>{
   p.strokeStyle='#f7efcf';p.lineWidth=19;p.beginPath();p.moveTo(23,114);p.lineTo(80,52);p.lineTo(137,114);p.stroke()
  })
  const arrow=plane(new T.PlaneGeometry(2.4,2.4),chevron,false)
  arrow.position.set(t,t,12.045);arrow.rotation.z=-PI/4
 }
 for(let x of [-1,1]){
  const y=-34.3
  label('↓   FIELD ACCESS',y+x*2.6,y-x*2.6,14.4,3.7,.68,-PI/4,purple)
 }
 // Clear passages at 45 degrees and both baselines
 const u=Math.SQRT1_2
 stairs([-17*u,-17*u],[-10*u,-10*u],2.7,0,2.9)
 stairs([42,-17],[42,-10],2.7,0,3.1)
 stairs([-16.1,45],[-9.1,45],2.7,0,3)
 for(let i=1;i<lower.length;i++){
  let a=front(lower[i-1]),b=front(lower[i])
  if([5,16].includes(i))continue
  let l=dist(a,b),s=i===10?1-1.46/l:1,e=i===11?1.46/l:0
  let gap=i===17?.5:i===4?14/27:0
  for(let [lo,hi] of gap?[[0,gap-1.6/l],[gap+1.6/l,1]]:[[e,s]]){
   const p=mix(a,b,lo),q=mix(a,b,hi)
   wall(p,q,0,2.72,dark,.34)
   if(![1,2].includes(i))railing(p,q,2.72)
  }
 }
 // the floodlight towers on both foul-line ends
 for(let [x,y,r] of [[-32,91,-PI/2],[135,2,PI/2],[48,136,0]]){
  for(let dx of [-5,5])box(x+dx*cos(r),y+dx*sin(r),24,.58,.58,24,steel)
  bob('tower',x,y,36,r)
 }
}
function facade(){
 const gates=[['D',[-65.5,-72.5],-PI/4],['C',[25,-85],0],['B',[140,-85],0],['A',[155,49],PI/2],['E',[-78,110],-PI/2]]
 for(let i=0;i<outline.length;i++){
  const a=outline[i],b=outline[(i+1)%outline.length],r=angle(a,b)
  const lengths=i===1?[0,73,83,188,198,208]:i===4?[0,33,43,208]:[0,dist(a,b)]
  for(let segment=1;segment<lengths.length;segment++){
  const start=lengths[segment-1],span=lengths[segment]-start,n=Math.round(span/10),w=span/n
  for(let j=0;j<n;j++){
   const p=mix(a,b,(start+(j+.5)*w)/dist(a,b)),[x,y]=p,open=gates.some(([,g])=>dist(p,g)<9.5)
   const pt=(u,v)=>[x+u*cos(r)-v*sin(r),y+u*sin(r)+v*cos(r)]
   bob('modules',x,y,12,r,w/10,1,i===3?.74:1)
   for(let s of [-1,1])barrier(pt(s*w*.36,0),pt(s*w*.5,0),12,27,.5)
   if(!open){
    wall(pt(-w*.4,.46),pt(w*.4,.46),12,i===3?18.6:21.2,'#244550')
    for(let t=-3;t<=3;t++)box(...pt(t,.17),15.15,.105,.16,6.3,steel,r)
    for(let z of [14.2,16.5,18])box(...pt(0,.15),z,w*.74,.16,.13,steel,r)
    if(i!==3&&j%3===1){
     box(...pt(0,-.67),17.6,w*.99,.26,1.22,dark,r)
     label('C O L O R A D O',...pt(0,-.82),17.65,w*.93,1,r)
    }
   }
   if(i===1||i===4){
    box(x,y,28,w,.74,4.1,brick,r)
    box(x,y,30.1,w,1.22,.33,cream,r)
    for(let u of [-3.5,-1.2,1.2,3.5])box(...pt(u,-.39),27.96,1.6,.1,2.8,'#233c47',r)
   }
  }
 }
 }
 for(const [name,[x,y],r] of gates){
  const pt=(u,v)=>[x+u*cos(r)-v*sin(r),y+u*sin(r)+v*cos(r)]
  box(...pt(0,-.82),22.8,16,.49,2.75,dark,r)
  label('G A T E   '+name,...pt(0,-1.1),22.8,15.8,2.56,r)
  label('GATE   '+name,...pt(0,1),21.8,10,2,r+PI)
  for(let s of [-1,1]){
   box(...pt(s*10,0),21,3,3,18,brick,r)
   box(...pt(s*10,0),30.12,3.45,3.45,.51,cream,r)
   box(...pt(s*10,0),31.2,2.9,2.9,1.76,steel,r)
   post(...pt(s*10,0),35,.12,6.4,steel)
   box(...pt(s*10+1.08,0),37,2.15,.07,1.36,purple,r)
  }
  if(name==='D'){
   box(x,y,28.36,20,2.2,5,brick,r)
   box(x,y,31,20,2.46,.4,cream,r)
   label('C O O R S   F I E L D',...pt(0,-1.13),28.4,17.55,3.1,r,null)
   box(x,y,32.4,7,1.9,3.8,brick,r)
   const clock=canvas(384,384,p=>{
    p.translate(192,192);p.fillStyle='#faedcc';p.strokeStyle=dark;p.lineWidth=22;p.beginPath();p.arc(0,0,178,0,PI*2);p.fill();p.stroke()
    for(let i=0;i<12;i++){p.rotate(PI/6);p.fillStyle=dark;p.fillRect(-5,-159,10,28)}
    p.lineWidth=12;p.beginPath();p.moveTo(-65,-46);p.lineTo(0,0);p.lineTo(42,-116);p.stroke()
   })
   sign(...pt(0,-1.25),34,6.6,6.6,r,clock)
  }
 }
 // concourse vendors, away from the stair landings
 for(let [x,y,r,name] of [[-54,30,-PI/2,'MILE HIGH GRILL'],[-50,65,-PI/2,'WYNKOOP MARKET'],[28,-55,0,'BALLPARK DOGS'],[65,-54,0,'BLAKE STREET'],[111,-58,0,'THE SANDLOT'],[9,140,PI,'PAVILION GRILL'],[146,86,PI/2,'BULLPEN BITES'],[-51,-31,-PI/4,'HOME PLATE']]){
  let pt=(u,v)=>[x+u*cos(r)-v*sin(r),y+u*sin(r)+v*cos(r)]
  for(let [z,h,d,c] of [[12.55,1.1,4,brick],[13.16,.18,4.5,cream],[15.5,.98,4.8,steel],[16.15,.36,5,dark]])box(x,y,z,13,d,h,c,r)
  barrier(pt(-6.5,0),pt(6.5,0),12,16,2)
  box(...pt(0,-1.8),14,13,.3,2.6,brick,r)
  for(let u of [-6,-3,0,3,6])box(...pt(u,1.9),14,.17,.17,2.5,steel,r)
  label(name,...pt(0,2.42),15.52,12.5,.9,r+PI)
  for(let u of [-4,0,4])label('FRIES   $5    •    SODA   $3',...pt(u,-1.6),14.25,3.6,.7,r+PI,'#272439')
 }
}
function rooftop(){
 // Right-field bar above the first deck. Stair rises beside the north end.
 floor(rect(119,-10,150,38),21.6,concrete)
 for(let x of [120,135,148])for(let y of [-8,10,28,37])box(x,y,16.8,.45,.45,9.6,steel)
 stairs([146,60],[146,38],12,21.6,4)
 railing([119,-10],[119,38],21.6)
 for(let y=-7;y<=35;y+=6){
  for(let x of [122,129,137]){
   post(x,y,22.13,.13,1,steel);post(x,y,22.63,2.25,.13,cream)
   post(x,y,23.3,.07,1.64,dark);post(x,y,24.25,3.9,.96,y%4===1?purple:'#e7d2b1','cone')
  }
 }
 solid(145,12,21.6,4,27,1.25,brick)
 box(145,12,26,6,29,.37,steel)
 for(let y of [-1,12,25])box(145,y,24,.25,.25,4.2,steel)
 label('T H E    R O O F T O P',141.89,12,25.4,23,1.6,-PI/2,purple)
 label('ROOFTOP    ↑',146,60,15.85,5.4,.95,PI,purple)
}
export function stadium(){stands();facade();rooftop()}
