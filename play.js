// Anonymous miniature students, drawn in one instanced batch.
const players=new T.InstancedMesh(new T.SphereGeometry(.5,8,6),new T.MeshStandardMaterial({roughness:.84}),1200)
players.frustumCulled=false;players.receiveShadow=true;scene.add(players)
const up=V(0,1,0),part=new T.Object3D(),shadeColor=new T.Color()
let count=0,playTime=0
function bead(p,w,h,d,c,rot){
 part.position.copy(p);part.scale.set(w,h,d)
 if(rot)part.quaternion.copy(rot);else part.quaternion.identity()
 part.updateMatrix();players.setMatrixAt(count,part.matrix);players.setColorAt(count++,shadeColor.set(c))
}
function limb(a,b,r,c){
 const v=b.clone().sub(a),len=v.length()
 bead(a.clone().lerp(b,.5),r,len+r*.64,r,c,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
}
const navy=0x16273d,blue=0x94d7ef,whiteKit=0xf4f2e7
function student(id,x,z,yaw,stride,pace=0,crouch=0,throwing=0,kick=0,team=0){
 let scale=.89+.038*(id%5),coat=sky===2?[navy,0x363945,navy,0x575d48,0x263750][id%5]:team||navy
 let trim=team?whiteKit:id%4===1?0xeeeeea:blue
 let forward=Math.cos(yaw),side=Math.sin(yaw),bob=.045*Math.abs(Math.sin(stride))*pace
 function pt(f,h,l=0){return V(x+scale*(forward*f-side*l),.235+scale*h,z+scale*(side*f+forward*l))}
 const hip=.72+bob-.35*crouch,lean=.11*pace+.34*crouch-.12*throwing
 bead(pt(0,.009),.86,.018,.52,sky===2?0x8898a5:0x596944)
 limb(pt(0,hip),pt(lean,hip+.45),sky===2?.44:.36,coat)
 limb(pt(lean,hip+.42,-.18),pt(lean,hip+.42,.18),.178,trim)
 bead(pt(lean,hip+.49),.34,.15,.34,trim)
 bead(pt(lean+.055,hip+.69),.31,.36,.31,0xdbab89)
 bead(pt(lean,hip+.77),.365,.28,.36,sky===2&&id%3?coat:0x211e21)
 if(sky===2)bead(pt(lean-.105,hip+.65),.33,.37,.36,coat)
 if(id%4===0)bead(pt(lean-.18,hip+.72),.16,.25,.14,0x272329)
 for(let s of [-1,1]){
 let swing=s*Math.sin(stride)*pace,k=s===1?kick:0
 const foot=pt(.365*swing+.55*k,.07+.23*pace*Math.max(0,-s*Math.cos(stride))+.23*k,s*.114)
 const knee=pt(.115+.21*swing+.22*crouch+.16*k,hip*.55+.11*Math.max(0,swing),s*.112)
 limb(pt(0,hip,s*.105),knee,.185,navy);limb(knee,foot,.144,navy)
 bead(foot.add(V(.054*forward,0,.054*side)),.216,.112,.192,whiteKit)
 let lift=s===1?throwing:0
 let elbow=pt(lean-.18*swing-.22*lift,hip+.16+.4*lift,s*.245)
 let hand=pt(lean+.15-.25*swing-.42*lift,hip+.10+.76*lift-.21*crouch+.16*pace,s*.19)
 limb(pt(lean,hip+.42,s*.18),elbow,.156,trim);limb(elbow,hand,.138,coat)
 bead(hand,.12,.12,.12,0x423d39)
 }
}
function snowGame(t){
 for(let j=0;j<12;j++){
 let a=11+j%3*14+2.32*Math.sin(j*7.72),b=-2+Math.floor(j/3)*5.2+1.6*Math.sin(j*3.71),cycle=4.7+j%4*.52
 let u=(t+j*1.71)%cycle/cycle*2,turn=Math.floor(u),p=u-turn
 const pos=(s,v)=>[a+8*s+Math.sin(v*2.6+j+s)*.75,b+1.48*Math.sin(j*4+s*3)+Math.cos(v*2+j+s)*1.12]
 for(let s=0;s<2;s++){
 let [x,z]=pos(s,t),active=s===turn
 let crouch=active?Math.max(0,1-Math.abs(p-.15)*6):Math.max(0,1-Math.abs(p-.77)*8)
 let arm=active?Math.max(0,1-Math.abs(p-.38)*10):0
 student(2*j+s,x,z,s*Math.PI+.29*Math.cos(j+s),t*8+j,.54*(1-crouch),crouch,arm)
 }
 let v=(p-.46)/.36
 if(v>=0&&v<1.18){
 const flight=.18*cycle,[x,z]=pos(turn,t-v*flight),[X,Z]=pos(1-turn,t+(1-v)*flight)
 let q=Math.min(v,1),h=1.65-1.36*q+8*q*(1-q)
 if(v<1)bead(V(x+(X-x)*q,h,z+(Z-z)*q),.31,.31,.31,0xffffff)
 else for(let k=0;k<8;k++)bead(V(X+Math.cos(k)*(v-1)*5,.28+Math.sin((v-1)*17)*.54,Z+Math.sin(k)*(v-1)*5),.12,.12,.12,0xffffff)
 }
 }
}
function athletics(t){
 for(let j=0;j<12;j++){
 let r=12.9+j%4*1.32,L=Math.PI*r,d=(j*12.25+t*(2.4+.13*(j%5)))%(74+2*L)
 function runner(x,z,a){student(j,30+x,6+z/.861,a,t*(9+j%5*.36)+j,1)}
 if(d<37)runner(d-18.5,-r,0)
 else if(d<37+L){let a=(d-37)/r;runner(18.5+r*Math.sin(a),-r*Math.cos(a),a)}
 else if(d<74+L)runner(55.5+L-d,r,Math.PI)
 else {let a=(d-74-L)/r;runner(-18.5-r*Math.sin(a),r*Math.cos(a),Math.PI+a)}
 }
 const bases=[[16,7],[23,-1],[33,3],[44,0],[48,10],[36,14],[25,11],[19,15]]
 let u=t/1.76,i=Math.floor(u)%8,p=u%1
 function player(j,time){let [x,z]=bases[j];return V(x+1.55*Math.sin(time*1.42+j),.44,z+1.23*Math.cos(time*1.66+j))}
 const ball=player(i,t-p*1.76).lerp(player((i+1)%8,t+(1-p)*1.76),p)
 ball.y+=Math.abs(Math.sin(Math.PI*p*2))*.43*(1-p)
 bead(ball,.46,.46,.46,whiteKit)
 for(let j=0;j<5;j++)bead(ball.clone().add(V(.186*Math.sin(j*2.4+t*8),.115,.186*Math.cos(j*2.4+t*8))),.122,.112,.122,navy)
 bases.forEach((_,j)=>{
 let v=player(j,t)
 student(j,v.x,v.z,Math.atan2(ball.z-v.z,ball.x-v.x),t*9+j,.72,0,0,i===j?Math.max(0,1-p*5):0,j%2?0xbb4432:0x2474ac)
 })
}
function play(dt){
 players.visible=time>360&&time<1140
 if(!players.visible||dialog.open)return
 count=0;playTime+=dt
 if(sky===2)snowGame(playTime);else athletics(playTime)
 players.count=count;players.instanceMatrix.needsUpdate=true;players.instanceColor.needsUpdate=true;dirty=true
}


