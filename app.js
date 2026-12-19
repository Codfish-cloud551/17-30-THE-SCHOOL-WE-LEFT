const canvas=$('#world'),range=$('input'),dialog=$('dialog'),clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
let season=3,sky=2,time=1040,angle=.26,tilt=.76,zoom=1,target=V(-4,3,0),W,H,aspect,special=false,storm=0,toast,dirty=true
const anchors=[],ray=new T.Raycaster(),floor=new T.Plane(V(0,1,0),-.27)
function say(str){clearTimeout(toast);$('#msg').textContent=str;$('#msg').style.opacity=1;toast=setTimeout(()=>$('#msg').style.opacity=0,4700)}
function button(parent,name,fn){
 let b=document.createElement('button');b.textContent=name;b.onclick=fn;$(parent).append(b);return b
}
function clock(t){return [Math.floor(t/60),t%60].map(n=>String(n).padStart(2,'0')).join(':')}
;['春','夏','秋','冬'].forEach((n,j)=>button('#season',n,()=>{season=j;update()}))
;['晴','阴','下雪'].forEach((n,j)=>button('#sky',n,()=>{sky=j;update()}))
for(let t of [0,420,840,1050,1290]){
 button('#hours',clock(t),()=>{time=t;update()}).style.left=t/14.39+'%'
}
range.oninput=()=>{time=+range.value;update()}
const flakes=new Float32Array(3800*3),surface=new Float32Array(3800)
for(let i=0;i<surface.length;i++){
 let x=flakes[i*3]=rand()*148-78,z=flakes[i*3+2]=rand()*110-55
 surface[i]=0
 for(let [cx,cz,w,d,h] of roofs)if(Math.abs(x-cx)<w/2&&Math.abs(z-cz)<d/2)surface[i]=h+1.5
 if(Math.abs(x-shop.x)<3.5&&Math.abs(z-shop.z)<4.6)surface[i]=4.8
 flakes[i*3+1]=surface[i]+rand()*(48-surface[i])
}
const snowGeo=new T.BufferGeometry()
snowGeo.setAttribute('position',new T.BufferAttribute(flakes,3))
const [dot,flakeMap]=paint(32,32);dot.fillStyle='white';dot.beginPath();dot.arc(16,16,14,0,7);dot.fill()
const snowfall=new T.Points(snowGeo,new T.PointsMaterial({map:flakeMap,size:1.8,transparent:true,opacity:.86,depthWrite:false}));scene.add(snowfall)
function effect(g,color,visible=true,glow=0){
 for(let m of groups[g]){
 m.visible=visible;m.material.color.set(color);m.material.emissive.set(0xffaa52);m.material.emissiveIntensity=glow
 }
}
let previous='',day
function update(){
 range.value=time;$('output').textContent=clock(time);$('i').style.left=time/14.39+'%'
 for(let [id,n] of [['season',season],['sky',sky]])[...$('#'+id).children].forEach((b,j)=>b.classList.toggle('active',j===n))
 const hour=time/60,a=(hour-6)*Math.PI/12,snow=sky===2,winter=season===3
 day=clamp((Math.sin(a)+.22)*2,0,1)
 let dusk=(1-Math.abs(day-.54)*2)*.72
 dusk=Math.max(0,dusk)
 const mix=(c,b,t)=>new T.Color(c).lerp(new T.Color(b),t)
 let bg=mix(0x101f38,[0xbadbe9,0xbfcbd0,0xb1c7d8][sky],day).lerp(new T.Color(sky===0?0xffc396:0xc5cce2),dusk)
 document.body.style.background='linear-gradient('+bg.getStyle()+','+mix(0x293858,sky===0?0xfff2d9:0xeef2f5,day).getStyle()+')'
 document.body.classList.toggle('dark',day<.35)
 scene.fog=new T.FogExp2(bg,snow?.00128:.00072)
 sun.position.set(-Math.cos(a)*120,Math.max(.22,Math.sin(a))*124,55)
 sun.color.set(sky===0?0xfff4d9:0xfffaff).lerp(new T.Color(0xffad70),dusk)
 sun.intensity=day*[2.25,.72,1.08][sky]+.17
 ambient.color.set(snow?0xd5e7ff:0xe0efff);ambient.groundColor.set(0xb7a995)
 ambient.intensity=.42+day*(sky===0?1.42:1.74)
 if(day<.35){ambient.color.set(0x86b4ff);sun.color.set(0x83abff)}
 effect('ground',snow?0xf3f7ff:[0x99b27a,0x749862,0xb8a471,0xa99f82][season])
 effect('road',snow?0xb7c7d6:0x777e82)
 effect('roof',snow?0xffffff:0x566571)
 effect('leaf',[0xa7ca66,0x49814b,0xd77b29,0][season],!winter)
 effect('fallen',0xffffff,season===2&&!snow)
 effect('snow',0xffffff,snow)
 effect('lit',0x738b9a,true,1.22*(1-day)**1.3+dusk*.58)
 effect('glass',day>.5?0x809eae:0x30405a)
 effect('lamp',0xffffef,true,2*(1-day))

 if(previous!==''+sky+season){drawField(snow,winter);previous=''+sky+season}
 snowfall.visible=snow
 let event=snow&&winter&&Math.abs(time-1050)<=6
 if(event&&!special)say('今天没有晚自习。')
 if(!event&&special)$('#msg').style.opacity=0
 special=event
 $('#guide').textContent=snow?'拖动旋转 · 滚轮或双指缩放 · 点雪地扔雪球':'拖动旋转 · 滚轮或双指缩放 · 点白标探索'
 renderer.shadowMap.needsUpdate=true;dirty=true;camera();mixAudio()
}
function camera(){
 document.body.classList.toggle("closeup",zoom>1.24);aspect=W/H
 let span=Math.max(145,184/aspect)/zoom
 if(aspect<.85)span=185/aspect/zoom
 Object.assign(cam,{left:-span*aspect/2,right:span*aspect/2,top:span/2,bottom:-span/2})
 cam.position.copy(target).add(V(Math.sin(angle)*Math.cos(tilt),Math.sin(tilt),Math.cos(angle)*Math.cos(tilt)).multiplyScalar(255))
 cam.lookAt(target);cam.updateProjectionMatrix();cam.updateMatrixWorld()
 let occupied=[]
 for(let [b,pos,key] of anchors){
 let p=pos.clone().project(cam),x=(p.x+1)*W/2,y=(1-p.y)*H/2
 if(key==='weather'&&!(season===3&&sky===2)||x<28||x>W-28||y<60||y>H-(W<=760?160:105)){b.hidden=true;continue}
 for(let [u,v] of occupied)if(Math.abs(x-u)<71&&Math.abs(y-v)<38)y=v-40
 occupied.push([x,y]);b.hidden=false;b.style.left=x+'px';b.style.top=y+'px'
 }
 dirty=true
}
function resize(){
 W=innerWidth;snowfall.material.size=W<600?1:2;H=innerHeight;renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(W,H,false);camera()
}
function reset(){angle=.26;tilt=.76;zoom=1;target.set(-4,3,0);camera()}
$('#home').onclick=reset;addEventListener('resize',resize)
let audioCtx,wind,insects,enabled=false
const crowd=new Audio('far.mp3');crowd.loop=true
function noise(hz){
 let ac=audioCtx,src=ac.createBufferSource(),buf=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),arr=buf.getChannelData(0)
 for(let j=0;j<arr.length;j++)arr[j]=Math.random()*2-1
 let filter=ac.createBiquadFilter(),gain=ac.createGain()
 src.buffer=buf;src.loop=true;filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=hz>2000?16:.75
 src.connect(filter).connect(gain).connect(ac.destination);gain.gain.value=0;src.start();return gain.gain
}
const music=new Audio('ditto.mp3')
music.loop=true
music.volume=.32
function mixAudio(){
 if(enabled&&!$('#frame video')){
  if(music.paused)music.play().catch(()=>{})
 }else music.pause()
 if(!audioCtx)return
 const t=audioCtx.currentTime,on=enabled&&!dialog.open
 wind.setTargetAtTime(on?(sky===2?.085:.032)*(.6+.4*day):0,t,.1)
 insects.setTargetAtTime(on&&season===1&&sky===0?.045*day:0,t,.2)
 crowd.volume=on&&sky===2&&time>380&&time<1140?(special?.15:.045):0
 if(crowd.volume)crowd.play().catch(()=>{});else crowd.pause()
}
$('#sound').onclick=()=>{
 enabled=!enabled;$('#sound').textContent='声音 '+(enabled?'开':'关')
 if(!audioCtx){audioCtx=new AudioContext();wind=noise(460);insects=noise(4700)}
 audioCtx.resume();mixAudio()
}
function openMemory(key,index=0){
 $('video')?.pause();let [file,title]=memories[key][index],video=file.endsWith('.mp4'),m=document.createElement(video?'video':'img')
 m.src=''+file
 $('#frame').replaceChildren(m);$('#caption').textContent=title;$('#choices').replaceChildren()
 if(!dialog.open)dialog.showModal();mixAudio()
 if(video){m.playsInline=true;m.controls=true;m.muted=!enabled;m.play().catch(()=>{})}
 memories[key].forEach((entry,j)=>{if(j!==index)button('#choices',entry[1],()=>openMemory(key,j))})
 if(key==='gate')button('#choices','去学校北边买鸡蛋饼',pancake)
}
function pancake(){
 if(!dialog.open)dialog.showModal();mixAudio()
 $('#frame').innerHTML='<img src="pancake.svg" alt="装在纸袋里的鸡蛋饼">'
 $('#caption').textContent='拿好，趁热吃。';$('#choices').replaceChildren()
 button('#choices','咬一口',()=>{$('#frame img').style.clipPath='polygon(0 0,55% 0,56% 31%,62% 36%,69% 34%,74% 29%,78% 19%,100% 19%,100% 100%,0 100%)';$('#caption').textContent='咔嚓。';$('#choices').replaceChildren();button('#choices','带走',()=>dialog.close())})
}
$('#close').onclick=()=>dialog.close()
dialog.onclose=()=>{$('video')?.pause();$('#frame').replaceChildren();mixAudio()}
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
for(let [title,key,x,y,z] of [['校门','gate',-4,12,39],['教室','classroom',-45,14,11],['操场','field',46,3,3],['水杉路','trees',-9,14,-4],['19:23','weather',49,14,-25]]){
 anchors.push([button('#marks',title,()=>openMemory(key)),V(x,y,z),key])
}
const pointers=new Map()
let start,dist
function hit(x,y){
 ray.setFromCamera({x:2*x/W-1,y:1-2*y/H},cam)
 return ray.ray.intersectPlane(floor,V())
}
function magnify(s,x,y){
 let q=hit(x,y);zoom=clamp(zoom*s,.8,9);camera()
 if(q){target.add(q.sub(hit(x,y)));target.x=clamp(target.x,-74,60);target.z=clamp(target.z,-45,45);camera()}
}
canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.0012),e.clientX,e.clientY)}
const distance=()=>{let [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);start=pointers.size===1?e:null
 if(pointers.size===2)dist=distance()
}
canvas.onpointermove=e=>{
 let old=pointers.get(e.pointerId);if(!old)return
 pointers.set(e.pointerId,e)
 if(pointers.size===2){
 let [a,b]=[...pointers.values()],d=distance();magnify(d/(dist||1),(a.x+b.x)/2,(a.y+b.y)/2);dist=d;return
 }
 if(start&&Math.hypot(e.x-start.x,e.y-start.y)<5)return
 start=null;angle-=(e.x-old.x)*.007;tilt=clamp(tilt+(e.y-old.y)*.005,.28,1.34);camera()
}
canvas.onpointercancel=e=>{pointers.delete(e.pointerId);start=null}
canvas.onpointerup=e=>{
 pointers.delete(e.pointerId);if(!start)return;start=null
 const q=hit(e.x,e.y)
 if(!q)return
 const shopHit=ray.ray.intersectBox(new T.Box3(V(shop.x-2.8,.1,shop.z-4.5),V(shop.x+4.1,4.9,shop.z+4.5)),V())
 const picked=ray.intersectObjects(groups.fixed,false)[0]
 if(shopHit&&(!picked||shopHit.distanceTo(cam.position)<=picked.point.distanceTo(cam.position)+1))return pancake()
 if(picked&&picked.point.y>2){
 let {x,z}=picked.point
 const site=sites.find(([,cx,cz,w,d])=>Math.abs(x-cx)<w/2+.6&&Math.abs(z-cz)<d/2+.6)
 if(site){
 if(site[0]===11)return openMemory('gate')
 if([3,8,9].includes(site[0]))return openMemory('classroom')
 return
 }
 }
 if(q.x>-14&&q.x<-4&&q.z>-14&&q.z<26)return openMemory('trees')
 if(Math.hypot(Math.max(0,Math.abs(q.x-30)-18.5)/16.3,(q.z-6)/18.9)<=1){
 if(sky===2)throwBall(q);else openMemory('field')
 }
}
const shots=[],white=new T.MeshBasicMaterial({color:0xffffff}),ice=new T.MeshStandardMaterial({color:0x8eacbf})
function throwBall(q){
 const m=new T.Mesh(geo.round,white);scene.add(m)
 shots.push({q,m,t:0,from:q.clone().add(cam.position.clone().sub(target).normalize().multiplyScalar(18)).add(V(0,-5,0))})
}
let last=0
function animate(ms){
 requestAnimationFrame(animate)
 if(ms-last<16||document.hidden)return
 let dt=Math.min(.07,(ms-last)/1000);last=ms;play(dt)
 if(sky===2){
 storm+=((special?1:0)-storm)*dt*.9
 const n=Math.floor((960+2600*storm)*(W<600?.46:1))
 snowGeo.setDrawRange(0,n)
 for(let i=0;i<n;i++){
 let k=i*3+1;flakes[k]-=dt*(3+i%6)
 if(flakes[k]<surface[i])flakes[k]=48
 }
 snowGeo.attributes.position.needsUpdate=true;dirty=true
 }
 for(let s of [...shots]){
 s.t+=dt;let p=Math.min(s.t/.57,1)
 s.m.position.lerpVectors(s.from,s.q,p);s.m.position.y+=9*Math.sin(p*Math.PI)
 s.m.scale.setScalar(2.5-p)
 if(p===1){
 if(!s.burst){
 s.burst=[];s.m.material=ice
 for(let i=0;i<16;i++){let m=new T.Mesh(geo.round,white);scene.add(m);s.burst.push(m)}
 if(enabled){let t=audioCtx.currentTime;wind.setValueAtTime(.7,t);wind.setTargetAtTime(.08,t,.075)}
 }
 let a=Math.min(1,(s.t-.57)*1.7)
 s.m.scale.set(3,.09,3).multiplyScalar(Math.min(1,(6-s.t)/2))
 s.burst.forEach((m,i)=>{m.position.copy(s.q).add(V(Math.cos(i*2.4)*5*a,Math.sin(a*Math.PI)*(1+i%4),Math.sin(i*2.4)*5*a));m.scale.setScalar(.85*(1-a))})
 if(s.t>6){scene.remove(s.m,...s.burst);shots.splice(shots.indexOf(s),1)}
 }
 dirty=true
 }
 if(dirty){renderer.render(scene,cam);dirty=false}
}
resize();update();requestAnimationFrame(animate)




