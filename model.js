const $=s=>document.querySelector(s),V=(...a)=>new T.Vector3(...a)
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.5,800)
const renderer=new T.WebGLRenderer({canvas:$('#world'),alpha:true,antialias:true})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false
const sun=new T.DirectionalLight(),ambient=new T.HemisphereLight()
scene.add(sun,ambient,sun.target);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-95,right:95,top:95,bottom:-95,near:2,far:400})
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.055;sun.shadow.bias=-.00018
let seed=1730
function rand(){return (seed=seed*16807%2147483647)/2147483647}
const geo={box:new T.BoxGeometry(),round:new T.SphereGeometry(.5,10,7),rod:new T.CylinderGeometry(.36,.5,1,8),disk:new T.CylinderGeometry(.5,.5,1,24)}
const batches={},groups={},obj=new T.Object3D(),roofs=[]
function put(type,x,y,z,w,h,d,col,g='fixed',angle=0){
 obj.position.set(x,y,z);obj.scale.set(w,h,d)
 if(typeof angle==='number')obj.rotation.set(0,angle,0);else obj.quaternion.copy(angle)
 obj.updateMatrix();if(local)obj.matrix.premultiply(local)
 ;(batches[g+' '+type]??=[]).push([obj.matrix.clone(),new T.Color(col)])
}
const box=(...a)=>put('box',...a),ball=(...a)=>put('round',...a)
function line(a,b,r,col,g){
 let v=b.clone().sub(a),m=a.clone().lerp(b,.5)
 put('rod',m.x,m.y,m.z,r,v.length(),r,col,g,new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()))
}
function finish(){
 for(let [key,arr] of Object.entries(batches)){
 let [g,type]=key.split(' '),m=new T.InstancedMesh(geo[type],new T.MeshStandardMaterial({roughness:.86}),arr.length)
 arr.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,c)})
 m.castShadow=!['city','base','fallen'].includes(g);m.receiveShadow=true;scene.add(m);(groups[g]??=[]).push(m)
 }
}
function paint(w,h){
 let canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 let map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return [canvas.getContext('2d'),map]
}
function plane(w,h,x,y,z,map,flat=true){
 let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:1}))
 if(flat)m.rotation.x=-Math.PI/2
 m.position.set(x,y,z);m.receiveShadow=true;scene.add(m);return m
}
const [c,track]=paint(2048,1160)
// Plan 1, east up, north left. X right, Z down. Units are illustrative.
let local=null
function place(x,y,z,sx,sy,sz){
 local=new T.Matrix4().makeScale(sx,sy,sz).setPosition(x,y,z)
}
const pitch=plane(70,46,30,.22,6,track)
pitch.material.transparent=true;pitch.material.alphaTest=.1
function drawField(snow,winter){
 c.save();c.scale(2048/106,1160/60)
 c.clearRect(0,0,106,60)
 function oval(r,color){c.beginPath();c.roundRect(25-r,30-r,56+2*r,2*r,r);c.fillStyle=color;c.fill()}
 oval(24.6,snow?'#6794b9':'#2475ad')
 c.strokeStyle='#e0eff3';c.lineWidth=.095
 for(let i=0;i<=6;i++){let r=18+i*1.08;c.beginPath();c.roundRect(25-r,30-r,56+2*r,2*r,r);c.stroke()}
 oval(17.9,snow?'#f3f6f6':winter?'#b9ac7c':'#7ba05e')
 for(let i=0;i<7;i++){c.fillStyle='#ffffff13';c.fillRect(21+i*9,15,4.5,30)}
 c.lineWidth=.15;c.strokeStyle=snow?'#b2c3ce':'#f6f5dd';c.strokeRect(21,15,64,30)
 c.strokeRect(21,22,8,16);c.strokeRect(77,22,8,16);c.strokeRect(53,15,.01,30)
 c.beginPath();c.arc(53,30,6,0,6.29);c.stroke()
 c.globalCompositeOperation="source-atop";for(let i=0;i<60000;i++){c.fillStyle=i%2?'#ffffff2a':'#37485212';c.fillRect(rand()*106,rand()*60,.14,.1)}
 c.restore();track.needsUpdate=true
}
const beige=0xe5cfaa,edge=0x394650,cream=0xf6ecd6
box(-4,-2,0,148,3.7,110,0x687683,'base')
box(-4,-.4,0,148.4,.7,110.4,0xc7b89f,'base')
box(-4,0,0,148,.23,110,0xffffff,'ground')
function road(x,z,w,d,a=0){box(x,.145,z,w,.06,d,0xffffff,'road',a)}
for(let args of [[0,52,140,6],[-67,17,5.7,70],[-72,47,11,4],[-72,-12,11,3],[68,4,4,96],[-4,39,8,25],[-8,1,5,56],[-36,11,4,75],[-36,23,59,4],[-36,-2,59,3],[-37,-25,57,3],[29,-14,76,4],[29,26,76,3],[39,48,54,3],[-36,48,58,3],[-42,-47,36,4,-.32],[11,-40,73,4],[53,-40,25,4,.11],[-62,-35,4,38,-.25]])road(...args)
for(let i=-68;i<68;i+=5)box(i,.19,52,2.6,.03,.14,cream)
place(30-7*.66,.06,6+4*.766,.66,.73,.766)
for(let x of [-25,39]){
 for(let z of [-7,-1])box(x,1.48,z,.15,2.5,.15,0xffffff)
 box(x,2.72,-4,.15,.15,6.15,0xffffff)
 for(let j=0;j<16;j++)box(x+(x<0?-1:1),1.35,-7+j*.4,.035,2.3,.035,cream)
}
local=null
function block(x,z,w,d,n,gate=false,gym=false){
 let h=n*4+.6
 
 if(gate){
 for(let s of [-1,1])box(x+s*(w+14)/4,2.6,z,(w-14)/2,5,d,beige)
 box(x,(h+5)/2,z,w,h-5,d,beige)
 }else box(x,h/2,z,w,h,d,beige)
 box(x,h,z,w+.9,.4,d+.9,cream)
 box(x,h+.3,z,w+1,.3,d+1,edge)
 box(x,h+.56,z,w+.45,.25,d+.45,0xffffff,'roof')
 box(x,h+.9,z,w*.87,.66,d*.68,edge)
 box(x,h+1.3,z,w*.9,.18,d*.72,0xffffff,'roof')
 for(let j=0;j<4;j++)box(x-w*.3+j*w*.16,h+1.7,z,1.4,.8,1.4,0x9caaa9)
 for(let side=0;side<4;side++){
 let front=side%2===0,len=front?w:d,sign=side<2?1:-1
 function panel(u,y,t,a,b,e,col,g){
 box(x+(front?u:sign*(w/2+t)),y,z+(front?sign*(d/2+t):u),front?a:e,b,front?e:a,col,g)
 }
 let count=Math.round(len/4.65),step=len/count
 for(let j=0;j<count;j++){
 let u=(j+.5)*step-len/2
 for(let f=0;f<n;f++){
 if(gate&&front&&f===0&&Math.abs(u)<7.5)continue
 if(gym&&f>0&&side===0&&u<0)continue
 let y=2.15+4*f+(gate&&f>0?.56:0),a=step*(gym?.98:.76)
 panel(u,y,.06,a+.26,2.96,.18,edge)
 panel(u,y,.17,a,2.55,.06,rand()<.5?0xaac2cd:0x879fac,rand()<.44?'lit':'glass')
 for(let k of [-1,1])panel(u+k*a*.26,y,.23,.095,2.69,.08,edge)
 panel(u,y+.82,.24,a,.1,.09,edge)
 panel(u,y-1.45,.22,a+.4,.16,.48,edge)
 if(!front||gym)continue
 if(f===0)panel(u-step/2,2.55,.32,.43,5,.65,cream)
 if(f===n-1)panel(u,y-1.24,.28,a,.12,.11,edge)
 }
 }
 if(gym)for(let y=4.5;y<h;y+=.58)panel(len*.25,y,.44,len*.49,.13,.43,edge)
 if(!gate&&!gym&&front)for(let y=4;y<h-.8;y+=4){
 panel(0,y,.8,len,.32,1.7,cream)
 for(let j=0;j<3;j++)panel(0,y+.4+j*.32,1.55,len,.075,.075,edge)
 for(let u=-len/2;u<=len/2;u+=2.2)panel(u,y+.54,1.55,.08,1.1,.08,edge)
 }
 }
}
// Numbering follows the supplied map. 14 is absent.
// Local facade coordinates: distance along the wall, height, outward offset.
const charcoal=0x27343c,limestone=0xead9ba,ivory=0xf7f1e6
function face(x,z,axis,dir){
 return (u,y,t,w,h,d,color,group='fixed')=>{
  if(axis==='x')box(x+dir*t,y,z+u,d,h,w,color,group)
  else box(x+u,y,z+dir*t,w,h,d,color,group)
 }
}
function pane(f,u,y,w,h,lamp=false){
 f(u,y,.025,w,h,.075,charcoal,'metal')
 f(u,y,.076,w-.106,h-.12,.036,0xd5e2eb,lamp?'lit':'glass')
 for(let k of [-1,1])f(u+k*w*.265,y,.103,.04,h,.04,charcoal,'metal')
 f(u,y+h*.29,.105,w,.045,.04,charcoal,'metal')
 f(u,y-h*.5,.084,w+.075,.06,.18,0x44505a,'metal')
}
function guard(f,width,y,t){
 for(let dy of [0,.42,.53])f(0,y+dy,t,width,.038,.045,charcoal,'metal')
 for(let i=-width/2;i<width/2;i+=.205)f(i,y+.26,t,.023,.52,.023,charcoal,'metal')
}
function joints(f,w,h,step){
 for(let j=-w/2+step;j<w/2-.1;j+=step)f(j,h/2,.004,.014,h,.009,0xb8a58c)
 for(let j=.85;j<h;j+=.85)f(0,j,.004,w,.012,.01,0xc5b498)
}
function cap(x,z,w,d,h){
 box(x,h,z,w+.35,.22,d+.35,ivory)
 box(x,h+.14,z,w+.47,.11,d+.47,charcoal,'metal')
 box(x,h+.23,z,w+.36,.085,d+.36,0xffffff,'roof')
}
function entrance(x,z){
 // Four-storey stone portal with open ground floor and retracted gates.
 for(let s of [-1,1]){
  box(x+s*5.89,1.66,z,6.22,3.32,11,limestone,'stone')
  box(x+s*2.81,1.73,z,.23,3.2,10.99,0xb8a58b)
  for(let dz of [-5.48,5.48])for(let k=0;k<4;k++)
   box(x+s*(2.83+k*1.99),1.62,z+dz,.31,3.24,.55,ivory,'stone')
 }
 box(x,6.96,z,18,7.44,11,limestone,'stone')
 for(let s of [-1,1]){
  let f=face(x,z+s*5.5,'z',s)
  for(let k=-4;k<=4;k++){
   if(Math.abs(k)>1){
    f(1.96*k,1.64,.013,1.68,2.86,.04,charcoal)
    pane(f,k*1.96,1.93,1.53,1.76,k===-2)
   }
   for(let j=0;j<3;j++){
    let y=4.88+2.23*j
    pane(f,1.96*k,y,j===2?1.69:1.48,1.55,(j*9+k+6)%5===0)
    if(j<2)f(1.96*k,y-.54,.11,1.48,.047,.05,charcoal)
   }
   if(k<4)f(1.96*k+.98,6.94,.005,.018,7.26,.011,0xb7a890)
  }
  for(let y of [3.96,5.92,8.14])f(0,y,.012,18,.022,.02,0xb9aa92)
  f(0,8.45,.15,17.8,.135,.36,ivory)
  guard(f,17.65,8.55,.27)
  f(0,3.34,.27,7.08,1.15,.53,0xd9bf91,'stone')
  const flank=face(x+s*9,z,'x',s)
  joints(flank,11,10.6,1.1)
  for(let y of [1.9,4.88,7.11,9.34])for(let u of [-3.55,0,3.55])pane(flank,u,y,2.15,1.6)
 }
 cap(x,z,18,11,10.62)
 box(x,11.16,z,16.2,.58,8.55,0x192733)
 box(x,11.52,z,16.9,.16,9.1,0x475056,'metal')
 box(x,11.64,z,16.9,.08,9.1,0xffffff,'roof')
 for(let j=-8;j<=8;j++)box(x+j,11.688,z,.023,.025,9,0xabb6b8)
 for(let s of [-1,1]){
  // Lower flanking walls and guard booths.
  box(x+s*8,1.45,z+6.52,1.84,2.8,1.95,limestone,'stone')
  let f=face(x+s*8,z+7.5,'z',1)
  pane(f,0,1.42,1.55,2.32)
  cap(x+s*8,z+6.52,1.88,2,2.91)
  for(let k=0;k<5;k++){
   let u=x+s*(.56+k*1.13)
   put('disk',u,.24,45.18,.49,.12,.49,0x9b9b93)
   ball(u,.54,45.18,.51,.51,.51,0xa9a9a3)
  }
  for(let k=0;k<10;k++){
   let u=x+s*(2.98+k*.35)
   for(let dx of [-.35,.35])line(V(u,.22,43.55),V(u+dx,1.43,43.55),.049,charcoal)
   box(u,.89,43.55,.056,1.45,.06,charcoal)
   box(u,1.6,43.55,.088,.08,.1,0xd5ad67)
  }
 }
 box(x,.28,43.64,3.6,.22,1.35,0x728052)
 // Uneven outline and folded pale veins of the entrance stone.
 const rockShape=new T.Shape()
 rockShape.moveTo(-1.58,0);rockShape.lineTo(-1.45,.72)
 rockShape.quadraticCurveTo(-1.38,.98,-.93,.92)
 rockShape.lineTo(-.21,1.04);rockShape.lineTo(.72,.99)
 rockShape.quadraticCurveTo(1.36,1.07,1.44,.64);rockShape.lineTo(1.57,0);rockShape.closePath()
 const [band,marble]=paint(768,256)
 band.fillStyle='#63676c';band.fillRect(0,0,768,256)
 for(let j=-35;j<304;j+=2){
  band.strokeStyle=['#aeaead','#767878','#dbd9d0','#424343','#919290'][Math.floor((Math.sin(j*34)+1)*2.49)]
  band.lineWidth=1+Math.abs(Math.sin(j*.21))*2.75;band.beginPath()
  for(let i=0;i<769;i+=2)band.lineTo(i,j+14*Math.sin(i*.022+j*.018)+8*Math.sin(i*.058+j*.033)+3*Math.sin(i*.133+j*.14)+2*Math.cos(i*.46+j))
  band.stroke()
 }
 marble.wrapS=marble.wrapT=T.RepeatWrapping;marble.repeat.set(.304,.88);marble.offset.set(.5,.04)
 const rock=new T.Mesh(new T.ExtrudeGeometry(rockShape,{depth:.42,bevelSize:.065,bevelThickness:.09,bevelSegments:3}),new T.MeshStandardMaterial({map:marble,bumpMap:marble,bumpScale:.025}))
 rock.position.set(x,.41,43.45);rock.castShadow=rock.receiveShadow=true;scene.add(rock)
 box(x,.2,43.75,13.8,.06,3.88,0xd2cdc1,'stone')
 box(x,.214,45.86,17,.03,.085,0xf2c059)
 for(let j=-6;j<=6;j++)box(x+j,.235,43.75,.016,.01,3.85,0x908f89)
 for(let k=0;k<3;k++)box(x,.233,42.75+k,13.8,.01,.018,0x908f89)


}
function classrooms(x,z,w,d,n){
 const h=n*2.36,side=x<-30?1:-1,depth=d-.5
 box(x-side*.62,h/2,z,w-1.24,h,depth,0xe0cba8,'stone')
 let inside=face(x+side*(w/2-1.24),z,'x',side)
 let back=face(x-side*w/2,z,'x',-side)
 joints(back,depth,h,depth/8)
 for(let j=0;j<n;j++){
  const y=j*2.36
  inside(0,y+1.17,.016,depth-.06,2.29,.05,0x948e82)
  for(let k=-3;k<=3;k++){
   let u=k*(depth-1)/7
   pane(back,u,y+1.28,2.01,1.48,(k+j*2)%4===0)
   if(k%3===0){
    inside(u,y+1.07,.064,1.03,2.06,.08,0x384851)
    inside(u,y+1.59,.13,.75,.59,.065,0x88a5ae,'glass')
    inside(u+.37,y+.99,.16,.076,.06,.057,ivory)
   }else pane(inside,u,y+1.29,1.9,1.32,(k+j)%3===0)
  }
  inside(0,y+.12,.685,depth,.2,1.47,ivory)
  inside(0,y+.28,1.377,depth,.21,.12,0xb1c0c2)
  if(j)guard(inside,depth,y+.375,1.39)
  inside(0,y+2.24,.22,depth,.15,.39,0x514f47)
  for(let k=-2;k<=2;k++)inside(k*depth/5,y+2.21,.65,1.32,.05,.1,ivory,'lamp')
 }
 for(let k=0;k<=7;k++)inside((k/7-.5)*depth,h/2,1.32,.25,h,.31,ivory,'stone')
 for(let s of [-1,1]){
  let end=face(x-side*.62,z+s*depth/2,'z',s)
  joints(end,w-1.24,h,1.12)
  end(-side*1.23,h/2,.014,2.4,h,.052,charcoal)
  for(let j=0;j<n;j++)pane(end,-side*1.23,j*2.36+1.22,2.25,1.97,j===1)
  end(side*2.8,h/2,.09,.42,h,.21,ivory)
  end(side*.32,h/2,.13,.095,h,.16,0x88897f,'metal')
 }
 cap(x,z,w+.19,d,h)
 box(x,h+.46,z,6.56,.41,d-1.44,0x505a60)
 for(let s of [-1,1])put('box',x+s*1.68,h+.83,z,3.46,.15,d-1,0xffffff,'roof',new T.Quaternion().setFromAxisAngle(V(0,0,1),-s*.133))
 for(let j=-3;j<=3;j++)box(x+j,h+.925-.133*(Math.abs(j)-1.68),z,.034,.055,d-1,0xa1a9aa)
 box(x,h+1.12,z,.31,.16,d-.8,0x535d63)
}
function sportsHall(x,z,w,d){
 const ink=0x172838
 box(x,2.14,z,w-1,4.28,d-1,0x384851)
 box(x,8,z,w,7.84,d,0xeadbc0,'stone')
 for(let a of ['z','x'])for(let s of [-1,1]){
  let len=a==='z'?w:d,f=face(x+(a==='x'?s*w/2:0),z+(a==='z'?s*d/2:0),a,s)
  const bays=a==='z'?9:6,step=len/bays
  for(let j=0;j<bays;j++){
   let u=(j+.5)*step-len/2
   f(u,2,-.41,step-.14,3.71,.12,0x90b0bf,j%3===0?'lit':'glass')
   for(let k of [-1,0,1])f(u+k*step*.28,2,-.29,.06,3.8,.11,ink,'metal')
   f(u,2.44,-.3,step,.29,.18,ink)
   f(u-step/2,2.14,.08,.32,4.27,.65,ivory,'stone')
  }
  f(len/2,2.14,.08,.32,4.27,.65,ivory)
  f(0,4.21,.13,len+.55,.24,.65,ivory)
  if(a==='z'&&s<0){
   joints(f,len,11.88,1.15);continue
  }
  f(0,7.43,.02,len,6.11,.12,ink,'metal')
  for(let k=0;k<bays*2;k++){
   let u=(k+.5)*step/2-len/2
   for(let j=0;j<3;j++)f(u,5.39+j*2,.12,step/2-.045,1.89,.11,j===1?0x566978:0x9fbdd2,j!==1&&k%7<4?'lit':'glass')
   f(u-step/4,7.42,.23,.069,6.09,.32,ink,'metal')
  }
  for(let j=0;j<16;j++)f(0,4.44+j*.398,.31,len+.74,j===5||j===10?.29:.095,.36,ink,'metal')
  f(0,10.59,.08,len+.48,.19,.54,0x405362,'metal')
  f(0,11.18,.025,len,1.05,.08,limestone,'stone')
 }
 cap(x,z,w+.5,d+.43,11.91)
 for(let s of [-1,1]){
  box(x+s*(w/2-.06),12.25,z,.22,.49,d,ivory)
  box(x,12.25,z+s*(d/2-.06),w,.49,.22,ivory)
  box(x,12.39,z+4.44*s,17,.35,1.15,0x46545d)
  box(x,12.61,z+4.44*s,17,.075,1.12,0x96acad,'roof')
 }
 for(let i=-10;i<=10;i++)box(x+i,12.21,z,.048,.094,d-.45,0xa9b9be)
}


const sites=[
 [1,-63,12,3.8,27,2],[2,-50,35,13,22,5],
 [3,-45,11,8,20,5],[4,-45,-13,10,19,5],
 [5,-57,-37,5,17,5],[6,-42,-36,6,16,5],
 [7,-21,36,11,21,4],[8,-22,11,8,20,5],[9,-22,-13,8,19,5],
 [10,-21,-34,17,13,3],[11,-4,36,18,11,4],
 [12,11,38,8,20,3],[13,8,-24,23,14,3],[15,49,-25,23,15,3]]
for(let [id,x,z,w,d,n] of sites){
 const sy=id===11?.65:id===15||id===13?.93:.59
 local=null
 if(id===11)entrance(x,z)
 else if([3,8,9].includes(id))classrooms(x,z,w,d,n)
 else if(id===15)sportsHall(x,z,w,d)
 else{
  place(x,0,z,.65,sy,.65)
  block(0,0,w/.65,d/.65,n,false,[10,13].includes(id))
 }
 roofs.push([x,z,w,d,(n*4+1.4)*sy])
}
local=null
// Bridges and recessed hall between the two large venues
for(let [x,z,w,d,y] of [[-33,-2,23,2,6],[-33,23,23,2.6,6],[-45,-2,3,6,6],[-22,-2,3,6,6],[-22,23,3,6,6],[-45,23,3,6,6],[-12,34,10,3,5],[4,35,8,3,5],[-50,-30,15,2,4]]){
 box(x,y,z,w,1.8,d,0x566873);box(x,y+1,z,w+.4,.22,d+.4,cream,'roof')
 box(x,y-.88,z,w+.2,.22,d+.2,cream)
}
box(28.5,3,-24,18,6,11,beige);box(28.5,6.2,-24,18.2,.5,11.6,cream,'roof')
roofs.push([28.5,-24,18,11,6.4])
const [sign,signMap]=paint(1200,180)
sign.fillStyle='#ecd6a7';sign.fillRect(0,0,1200,180)
sign.fillStyle='#251e17';sign.textAlign='center';sign.font='bold 146px KaiTi,serif'
sign.fillText('常州市第一中学',600,142,1080)
plane(7.04,1.12,-4,3.34,42.08,signMap,false)
// Pond and bank
function pond(scale,y,color){
 const shape=new T.Shape()
 shape.moveTo(20,-30);shape.bezierCurveTo(29,-25,36,-27,37,-35)
 shape.bezierCurveTo(41,-47,37,-52,28,-48)
 shape.bezierCurveTo(24,-46,13,-34,20,-30)
 let lake=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshStandardMaterial({color,roughness:.36}))
 lake.rotation.x=-Math.PI/2;lake.scale.setScalar(scale);lake.position.set(29*(1-scale),y,38*(1-scale));lake.receiveShadow=true;scene.add(lake)
}
pond(1.065,.21,0xd9ceaa);pond(1,.25,0x509ab6)
for(let i=0;i<18;i++)box(26+rand()*9,.27,32+rand()*10,.5+rand()*1.5,.012,.056,0x9bcada)
// Western hard courts, two rows and three smaller courts
box(53,.21,37,26,.07,21,0xaa5341)
for(let z of [30.8,38.1,44.6])for(let x of z>43?[44.5,53,61.5]:[46.6,59.4]){
 let w=z>43?7:11.8,d=z>43?4.3:6.6
 box(x,.26,z,w,.04,d,0xd57854)
 for(let s of [-1,1]){
 box(x,.3,z+s*d/2,w,.04,.09,cream);box(x+s*w/2,.3,z,.09,.04,d,cream)
 box(x+s*w*.44,1.2,z,.08,2,.08,edge);box(x+s*w*.44,2.2,z,.1,.6,1,cream)
 }
 box(x,.3,z,.08,.04,d,cream)
 let ring=new T.Mesh(new T.RingGeometry(.78,.88,32),new T.MeshBasicMaterial({color:cream}))
 ring.rotation.x=-Math.PI/2;ring.position.set(x,.33,z);scene.add(ring)
}
for(let x=-65;x<=66;x+=3){
 if(x>-10&&x<3)continue
 box(x,1,49,.3,2,.3,cream)
 for(let k=0;k<6;k++)box(x+k*.5,.96,49,.074,1.8,.07,edge)
 box(x+1.5,1.78,49,3,.09,.09,edge)
}
for(let x of [-11,65])for(let z=-10;z<=24;z+=10){
 box(x,3,z,.14,6,.14,edge);box(x,6,z,.6,.7,.6,0xffffff,'lamp')
}
function tree(x,z,H){
 let base=V(x,0,z)
 line(base,V(x,H*.66,z),H*.038,0x655245)
 line(V(x,H*.64,z),V(x,H,z),H*.019,0x524436)
 for(let k=0;k<5;k++)line(V(x,H*.09,z),V(x+.34*Math.sin(k*2.4),.15,z+.34*Math.cos(k*2.4)),.14,0x66503e)
 for(let j=0;j<18;j++){
 let a=j*2.4,r=H*(.17-j*.006)*(.65+rand()*.55),v=H*(.23+j*.04)
 let u=V(x,v,z),tip=V(x+Math.cos(a)*r,v+H*.11,z+Math.sin(a)*r)
 line(u,tip,.104,0x655748)
 for(let s of [-1,1]){
 let joint=u.clone().lerp(tip,.64),fork=tip.clone().add(V(.49*Math.cos(a+s),.32+r*.19,.49*Math.sin(a+s)))
 line(joint,fork,.058,0x6b5341)
 line(fork,fork.clone().add(V(.32*Math.cos(a+s*2),.34,.34*Math.sin(a+s*2))),.032,0x42392f)
 ball(fork.x,fork.y,fork.z,.46+r*.41,.56+r*.18,.54+r*.47,new T.Color().setScalar(.72+.26*Math.sin(j*35)), 'leaf')
 }
 line(u.clone().add(V(0,.08,0)),tip.clone().add(V(0,.08,0)),.12,0xf7fbff,'snow')
 line(tip,tip.clone().add(V(.38*Math.cos(a+1),.88,.55*Math.sin(a+1))),.078,edge)
 ball(tip.x,tip.y,tip.z,r*1.17,H*.142,r*1.16,new T.Color().setScalar(.55+.43*rand()),'leaf')
 }
 for(let j=0;j<9;j++)ball(x+rand()*4-2,.26,z+rand()*4-2,.34,.04,.21,0xbd6429,'fallen')
}
for(let z=-10;z<26;z+=3.6){tree(-12,z,10+rand()*4);tree(-5.8,z,11+rand()*4)}
for(let x of [-56,-39,-32,-16])for(let z=-21;z<46;z+=4.6){
 if(Math.abs(z-23)<3||Math.abs(z+2)<2||x===-56&&z>22)continue
 tree(x,z,5+rand()*4)
}
for(let i=0;i<20;i++)tree(-1+i*3.3,-16,4+rand()*3)
for(let z=-11;z<25;z+=4)tree(65.8,z,5+rand()*3)
for(let i=0;i<12;i++)tree(16+i*2,27,3+rand()*2)
for(let i=0;i<75;i++){
 let x=-59+rand()*121,z=-47-rand()*6
 if(x<-22)continue
 tree(x,z,5+rand()*4)
}
for(let j=0;j<240;j++){
 let x=j<110?-31+rand()*2:16+rand()*7,z=j<110?rand()*64-20:42+rand()*5
 if(Math.abs(z-23)<3||Math.abs(z+2)<3)continue
 ball(x,.85,z,2,1.9,2,0x456346)
 ball(x,1.42,z,1.94,1.03,1.98,0xffffff,'snow')
}
// Flagpole, campus figures and the north storefront.
line(V(4,0,-14),V(4,10,-14),.14,cream)
box(5.3,9,-14,2.6,1.5,.09,0xd93225)
// The north side is the left edge in the supplied plans. Exact storefront is illustrative.
local=null
const shop={x:-74,z:20}
function bakery({x,z}){
 box(x,2.1,z,5.4,4,8.6,0xcaa784,'stone')
 cap(x,z,5.56,8.8,4.1)
 for(let s of [-1,1])box(x+s*2.74,4.46,z,.14,.32,8.98,ivory)
 box(x-1.4,4.67,z-2,1.3,.67,1.6,0x9b9c94)
 const shopfront=face(x+2.7,z,'x',1)
 shopfront(0,1.61,.036,8.29,2.96,.18,0x463a31)
 for(let u of [-3,-1.17,.72,2.76]){
  shopfront(u,1.75,.151,1.7,2.27,.08,0xffdda1,'shoplight')
  shopfront(u,1.87,.201,.052,2.55,.055,0x583928)
 }
 shopfront(-1,1.04,.27,5.74,1.34,.45,0x975439)
 shopfront(-1,1.77,.36,5.83,.11,.76,0xffdf9f)
 for(let u of [-3,-1.4,.2])put('disk',x+3.13,1.88,z+u,.77,.08,.77,0x3b3936)
 shopfront(0,3.63,.13,8.77,.87,.4,0x923924)
 shopfront(0,3.04,.69,8.8,.1,1.44,0xb75532)
 shopfront(0,2.92,1.37,8.8,.25,.08,0x983c27)
 for(let s of [-1,1]){
  box(x,3.58,z+s*4.33,5.44,.93,.16,0x923924)
  pane(face(x,z+s*4.3,'z',s),0,1.93,3.5,1.8,true)
 }
 const [ink,board]=paint(768,168)
 ink.fillStyle='#963f28';ink.fillRect(0,0,768,168)
 ink.fillStyle='#fff0c3';ink.font='bold 130px KaiTi,serif';ink.textAlign='center';ink.fillText('鸡 蛋 饼',384,128)
 plane(4.3,.92,x,3.58,z+4.43,board,false)
 const name=plane(4.15,.86,x+3.06,3.64,z,board,false)
 name.rotation.y=Math.PI/2

}
bakery(shop)
box(-73.72,.137,19,8.38,.075,52,0xd5c9b5,'stone')
for(let z=-6;z<=44;z+=2)box(-73.72,.179,z,8.35,.01,.017,0x958f82)
for(let z of [3,11,29,38]){
 box(-73,.26,z,3,.22,3,0x8b8a7b)
 tree(-73,z,6.6)
}
for(let z of [14,26]){
 box(-70.55,1.87,z,.12,3.5,.12,charcoal)
 box(-70.55,3.58,z,.42,.55,.42,ivory,'lamp')
}

// Soft ambient occlusion below the plinth, plus fine standing seams.
const [shade,shadeMap]=paint(800,700)
shade.shadowBlur=27;shade.shadowColor='#142438aa';shade.fillRect(115,112,570,475)
const shadow=plane(203,157,-3,-4.2,2,shadeMap)
shadow.material=new T.MeshBasicMaterial({map:shadeMap,transparent:true,depthWrite:false,opacity:.78})
for(let [x,z,w,d,h] of roofs){
 if(w===8||x===49||x===-4)continue
 for(let k=-w*.43;k<w*.43;k+=1.6)box(x+k,h+.65,z,.055,.05,d*.67,0xdbe2e4)
 for(let k=-w*.46;k<w*.46;k+=4.6)box(x+k,h-.66,z+d*.43,.12,.45,.35,edge)
}
// Dense evergreen boughs among the deciduous trees.
for(let [x,z,H] of [[-60,40,7],[-54,6,7],[-30,18,8],[-14,28,9],[6,29,6],[16,38,6],[23,46,5],[39,30,5],[-50,-39,7],[-15,-22,7]]){
 line(V(x,0,z),V(x,H,z),.53,0x56443a)
 for(let k=0;k<48;k++){
 let a=k*2.4,r=H*(.22-k*.004),v=H*(.19+k*.016)
 let px=x+Math.cos(a)*r*.75,pz=z+Math.sin(a)*r*.75
 ball(px,v,pz,r*1.64,1.1,r*1.64,k%3?0x264b3f:0x36604c)
 ball(px,v+.39,pz,r*1.52,.63,r*1.52,0xf8fbff,'snow')
 for(let j=-1;j<=1;j++){
 let dx=Math.cos(a+j*.37)*r*.86,dz=Math.sin(a+j*.37)*r*.86
 line(V(px,v,pz),V(px+dx,v-.49,pz+dz),.49,0x234b3b)
 line(V(px,v+.24,pz),V(px+dx,v-.34,pz+dz),.33,0xeaf2ff,'snow')
 }
 }
}

finish()
groups.shoplight[0].material.emissive.set(0xf49f45);groups.shoplight[0].material.emissiveIntensity=.52
const [curtain,glassMap]=paint(128,128)
let grad=curtain.createLinearGradient(0,0,0,128)
grad.addColorStop(0,'#8599a4');grad.addColorStop(.45,'#f8fafb');grad.addColorStop(1,'#b5c0c7')
curtain.fillStyle=grad;curtain.fillRect(0,0,128,128)
for(let j=0;j<128;j++)if(j<29||j>107){
 curtain.fillStyle='rgba(210,225,231,'+(.33+.31*Math.sin(j*1.1))+')';curtain.fillRect(j,0,1,128)
}
for(let g of ['lit','glass']){
 let mat=groups[g][0].material;mat.map=glassMap;mat.emissiveMap=glassMap
}
const foliage=new T.SphereGeometry(.5,7,4),verts=foliage.attributes.position
for(let j=0;j<verts.count;j++){
 let x=verts.getX(j),y=verts.getY(j),z=verts.getZ(j),r=1+.34*Math.sin(36*x+55*y+12*z)
 verts.setXYZ(j,x*r,y*r,z*r)
}
foliage.computeVertexNormals()
groups.leaf[0].geometry=foliage


// Fine aggregate texture, stone panel joints and brushed metal.
const [grain,stoneMap]=paint(512,512)
grain.fillStyle='#f7f5f2';grain.fillRect(0,0,512,512)
for(let i=0;i<90000;i++){
 grain.fillStyle=i%2?'#72532a14':'#ffffff70'
 grain.fillRect(rand()*512,rand()*512,1.5,1.3)
}
for(const mesh of groups.stone){
 Object.assign(mesh.material,{map:stoneMap,bumpMap:stoneMap,bumpScale:.018,roughness:.82})
}
for(const mesh of groups.metal)Object.assign(mesh.material,{roughness:.44,metalness:.17})
for(const name of ['glass','lit'])groups[name][0].material.roughness=.26





