import {FilesetResolver,PoseLandmarker} from './lib/vision.js';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
const $=s=>document.querySelector(s),ui=$('#ui'),hud=$('#hud'),cam=$('#cam'),V3=()=>new T.Vector3;
const R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.setSize(innerWidth,innerHeight);
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;document.body.prepend(R.domElement);
const S=new T.Scene,C=new T.PerspectiveCamera(60,innerWidth/innerHeight,.1,100);C.position.set(0,1.8,4.2);
S.background=new T.Color(0x24154f);S.fog=new T.Fog(0x24154f,8,30);S.add(new T.HemisphereLight(0x9fd8ff,0x301040,1.3));
const sun=new T.DirectionalLight(0xffc27a,2.5);sun.position.set(3,6,3);sun.castShadow=true;S.add(sun);
const mat=(c,e=0)=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:e,metalness:.6,roughness:.3});
const mesh=(g,m,p=S)=>{const o=new T.Mesh(g,m);o.castShadow=true;p.add(o);return o},ball=(r,m,p)=>mesh(new T.SphereGeometry(r,24,18),m,p),rod=(a,b,m,p)=>mesh(new T.CylinderGeometry(a,b,1,16),m,p);
const floor=mesh(new T.PlaneGeometry(60,60),mat(0x152060));floor.rotation.x=-Math.PI/2;floor.position.y=-.01;floor.receiveShadow=true;
S.add(new T.GridHelper(60,60,0x1fd6c1,0x39307a));
mesh(new T.CircleGeometry(6,48),new T.MeshBasicMaterial({color:0xff8a50,fog:false})).position.set(0,4,-40);
for(let i=0;i<24;i++){const h=1+Math.random()*4;mesh(new T.BoxGeometry(.6,h,.6),mat(i%2?0x1fd6c1:0xff3d6e,.4)).position.set(i%2?-4:4,h/2,-i*1.2)}
const P=[...Array(33)].map(V3),skin=mat(0x1fd6c1,.15),cols=[0x2aa8ff,0xff3d6e];
const B=[[11,13,.09],[13,15,.07],[12,14,.09],[14,16,.07],[11,12,.1],[23,24,.11],[23,25,.12],[25,27,.09],[24,26,.12],[26,28,.09]].map(([a,b,r])=>[a,b,rod(r,r*.75,skin)]);
const J=[11,12,13,14,23,24,25,26,27,28].map(i=>[i,ball(.1,skin)]),head=ball(.2,mat(0xffb000,.2)),torso=rod(.27,.18,skin);
const visor=mesh(new T.BoxGeometry(.28,.07,.1),mat(0x1fd6c1,2),head);visor.position.z=-.17;
const hands=cols.map(c=>ball(.14,mat(c,.6))),sabers=cols.map(c=>rod(.035,.035,mat(c,2.5)));
[...B.map(x=>x[2]),...J.map(x=>x[1]),head,torso].forEach(o=>o.visible=false);
S.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;
const cv=document.createElement('canvas');cv.width=cv.height=256;const x=cv.getContext('2d');x.fillStyle='#8080ff';x.fillRect(0,0,256,256);x.fillStyle='#d080e0';x.fillRect(0,0,5,256);x.fillStyle='#80d0e0';x.fillRect(0,0,256,5);
const nm=new T.CanvasTexture(cv);nm.wrapS=nm.wrapT=T.RepeatWrapping;nm.repeat.set(40,40);floor.material.normalMap=nm;floor.material.metalness=.8;floor.material.roughness=.22;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.02;
const comp=new EffectComposer(R,new T.WebGLRenderTarget(1,1,{samples:4,type:T.HalfFloatType}));comp.setSize(innerWidth,innerHeight);comp.addPass(new RenderPass(S,C));const bloom=new UnrealBloomPass(new T.Vector2(innerWidth,innerHeight),.45,.5,.9);comp.addPass(bloom);comp.addPass(new OutputPass());bloom.enabled=localStorage.hq!='0';
let man,got,bones={},rest=[];const H=[V3(),V3()],D=[V3(),V3()],qa=new T.Quaternion,qw=new T.Quaternion,qp=new T.Quaternion,ja=V3(),jb=V3(),dir=V3();
async function loadMan(){const g=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(`./lib/${localStorage.ch||'Male_Adult_01'}.high.glb`);
man&&S.remove(man);man=g.scene;bones={};rest=[];man.traverse(o=>{if(o.isBone){bones[o.name.replace(/^Bip01_?/,'')]=o;rest.push([o,o.quaternion.clone()])}if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false}});S.add(man)}
function aim(n,c,v){const o=bones[n],ch=bones[c];if(!o||!ch)return;man.updateMatrixWorld(true);o.getWorldPosition(ja);ch.getWorldPosition(jb);
qa.setFromUnitVectors(jb.sub(ja).normalize(),dir.copy(v).normalize());o.getWorldQuaternion(qw);o.parent.getWorldQuaternion(qp);o.quaternion.copy(qp.invert().multiply(qa).multiply(qw))}
function face(n,v){man.traverse(o=>{for(const k in o.morphTargetDictionary||{})if(k.includes(n))o.morphTargetInfluences[o.morphTargetDictionary[k]]=v})}
const vec=(x,y,z)=>new T.Vector3(x,y,z),sub=(a,b)=>V3().subVectors(P[a],P[b]);
function pose(now){if(!man)return;rest.forEach(([o,q])=>o.quaternion.copy(q));man.rotation.y=cur?Math.PI:0;
if(cur&&got){const hip=V3().addVectors(P[23],P[24]).multiplyScalar(.5),sh=V3().addVectors(P[11],P[12]).multiplyScalar(.5),k=T.MathUtils.clamp(sh.distanceTo(hip)/.5,.8,1.4);
man.scale.setScalar(k);man.position.set(hip.x,hip.y-.95*k,hip.z);aim('Spine','Neck',sh.clone().sub(hip));const hd=P[0].clone().sub(sh);hd.z=0;aim('Neck','Head',hd);
for(const[S_,a,b,c,l,m,n]of[['L',11,13,15,23,25,27],['R',12,14,16,24,26,28]]){aim(S_+'_UpperArm',S_+'_Forearm',sub(b,a));aim(S_+'_Forearm',S_+'_Hand',sub(c,b));aim(S_+'_Thigh',S_+'_Calf',sub(m,l));aim(S_+'_Calf',S_+'_Foot',sub(n,m))}}
else{man.scale.setScalar(1);man.position.set(0,0,0);for(const[S_,x]of[['L',1],['R',-1]]){aim(S_+'_UpperArm',S_+'_Forearm',vec(.22*x,-1,0));aim(S_+'_Forearm',S_+'_Hand',vec(.1*x,-1,.18))}
if(bones.Spine1)bones.Spine1.rotateZ(Math.sin(now/900)*.015)}
man.updateMatrixWorld(true);['L','R'].forEach((n,k)=>{bones[n+'_Hand']?.getWorldPosition(H[k]);bones[n+'_Forearm']?.getWorldPosition(ja);D[k].subVectors(H[k],ja).normalize()});
face('EyeBlink',now%3500<140?1:0);face('MouthSmile',cur?Math.min(combo/8,1):.25)}
const foe=new T.Group;S.add(foe);const fm=mat(0x8a1538,.2);
rod(.45,.25,fm,foe).position.y=1.4;ball(.28,fm,foe).position.y=2.2;for(const x of[-.65,.65])ball(.22,mat(0xffb000,.3),foe).position.set(x,1.6,.2);
const up=new T.Vector3(0,1,0),d=V3(),v=V3(),m1=V3(),m2=V3(),prev=[V3(),V3()],sp=[0,0];
function bone(o,a,b){d.subVectors(b,a);const l=d.length()||.001;o.position.copy(a).addScaledVector(d,.5);o.scale.y=l;o.quaternion.setFromUnitVectors(up,d.normalize())}
const G={box:{n:'🥊 بوکس',d:'با دستِ هم‌رنگ، محکم به هدف مشت بزن',g:'#d7264f,#6b1050',v:2.5,every:.9},
saber:{n:'⚔️ شمشیر نوری',d:'مکعب‌ها را با شمشیر هم‌رنگ ببُر',g:'#2a6cff,#7a2ad8',v:7,every:.8},
goal:{n:'🧤 دروازه‌بان',d:'توپ‌ها را با دست، پا یا سر بگیر',g:'#0f9d76,#0a4f63',v:8,every:1.1},
kick:{n:'⚽ شوت‌زن',d:'به توپ‌ها لگد بزن؛ کل بدن دیده شود',g:'#d98200,#8a2f10',v:6,every:1.2},
dodge:{n:'🧱 جاخالی',d:'از دیوارها کنار برو یا بنشین',g:'#8b2fc9,#3b1470',v:6,every:2}};
let lm,cur=null,list=[],fx=[],score,combo,end,wait,cal,seen,last,poseT=0,prevT=0,ac;
function beep(f){ac??=new AudioContext;const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(.2,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.15);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.15)}
async function init(){cam.srcObject=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:640,height:480}});await cam.play();
const f=await FilesetResolver.forVisionTasks('./lib/wasm'),make=delegate=>PoseLandmarker.createFromOptions(f,{baseOptions:{modelAssetPath:'./lib/pose.task',delegate},runningMode:'VIDEO'});
lm=await make('GPU').catch(()=>make('CPU'))}
function clear(){[...list,...fx].forEach(o=>S.remove(o));list=[];fx=[];foe.visible=false}
function menu(msg){clear();cur=null;hud.textContent='';ui.style.display='';C.position.set(0,.45,3.5);
const ch=localStorage.ch||'Male_Adult_01',hq=localStorage.hq!='0';
ui.innerHTML=`<header><h1>آرنای حرکت</h1><p>${msg||'گوشی را تکیه بده، عقب برو و بازی کن'}</p></header><section><nav><button data-ch="Male_Adult_01" class="${ch[0]=='M'?'on':''}">مرد</button><button data-ch="Female_Adult_01" class="${ch[0]=='F'?'on':''}">زن</button><button data-hq class="${hq?'on':''}">گرافیک ${hq?'عالی':'روان'}</button></nav><div>`+Object.entries(G).map(([k,g])=>{const[i,...n]=g.n.split(' ');return`<button class="c" data-k="${k}" style="--g:linear-gradient(150deg,${g.g})"><b>${i}</b>${n.join(' ')}<small>${g.d}</small><em>رکورد ${localStorage[k]||0}</em></button>`}).join('')+'</div></section>'}
ui.onclick=async e=>{const t=e.target.closest('button');if(!t)return;const{k,ch}=t.dataset;
if(ch){localStorage.ch=ch;await loadMan();return menu()}
if('hq'in t.dataset){localStorage.hq=localStorage.hq=='0'?'1':'0';bloom.enabled=localStorage.hq=='1';return menu()}
ui.style.display='none';hud.textContent='در حال آماده‌سازی…';
try{lm||await init()}catch(x){return menu('دوربین یا موتور حرکت اجرا نشد: '+x.message)}
clear();cur={k,...G[k]};got=false;score=combo=wait=0;cal=null};
hud.onclick=()=>menu();
function kill(o){S.remove(o);list.splice(list.indexOf(o),1)}
function add(){score+=(10+ ++combo)*(combo>9?2:1);beep(500+combo*20)}
function burst(o){for(let i=0;i<14;i++){const q=mesh(new T.BoxGeometry(.07,.07,.07),o.material);q.position.copy(o.position);q.u=V3().randomDirection().multiplyScalar(3);q.life=.6;fx.push(q)}}
function spawn(){const c=cur.k,r=Math.random,s=r()<.5?0:1;let o;
if(c=='dodge'){const w=r()*3|0;o=mesh(new T.BoxGeometry(w<2?1.6:6,w<2?4:1,.3),mat(0xff3d6e,.5));o.material.transparent=true;o.material.opacity=.65;o.position.set(cal.x+[-.9,.9,0][w],w<2?2:cal.hy+.25,-18)}
else{o=mesh(c=='saber'?new T.BoxGeometry(.38,.38,.38):new T.IcosahedronGeometry(.2,c=='box'?0:2),mat(c=='goal'||c=='kick'?0xffffff:cols[s],.5));
const y=c=='kick'?cal.fy+.2+r()*.5:c=='goal'?cal.fy+.3+r()*(cal.hy-cal.fy):cal.sy-.2+r()*.5;
o.position.set(cal.x+(s?1:-1)*(.2+r()*.6),y,c=='box'?-3:-16)}
o.k=s;list.push(o)}
function touch(o){const p=o.position,near=(q,r)=>Math.hypot(q.x-p.x,q.y-p.y)<r;
if(cur.k=='saber'){const w=H[o.k];d.copy(D[o.k]);return[.2,.55,.9].some(s=>near(v.copy(w).addScaledVector(d,s),.33))}
if(cur.k=='box')return near(H[o.k],.35)&&sp[o.k]>1.2;
return(cur.k=='kick'?[27,28,31,32]:[0,15,16,27,28]).some(i=>near(P[i],.38))}
function play(dt,now){
if(!cal){if(!seen){hud.textContent='✕  عقب‌تر بایست تا بدنت دیده شود';return}
cal={x:(P[11].x+P[12].x)/2,sy:(P[11].y+P[12].y)/2,hy:P[0].y,fy:(P[27].y+P[28].y)/2};end=now+63000;C.position.set(cal.x,cal.sy+.4,4.2)}
const left=(end-now)/1000;
if(left<=0){localStorage[cur.k]=Math.max(score,localStorage[cur.k]||0);return menu('امتیاز این دور: '+score)}
if(left>60){hud.textContent='آماده… '+Math.ceil(left-60);return}
hud.textContent=`✕   امتیاز ${score}   کمبو ${combo}${combo>9?' 🔥×۲':''}   ⏱ ${Math.ceil(left)}`;
if(!seen)return;
foe.visible=cur.k=='box';foe.position.set(cal.x+Math.sin(now/500)*.3,cal.sy-1.6,-3.5);
if((wait-=dt)<0){wait=cur.every;spawn()}
for(const o of[...list]){const p=o.position;p.z+=cur.v*(1+(60-(end-now)/1000)/90)*dt;
if(cur.k=='dodge'){const g=o.geometry.parameters;
if(!o.bad&&Math.abs(p.z)<.2&&[0,11,12].some(i=>Math.abs(P[i].x-p.x)<g.width/2&&Math.abs(P[i].y-p.y)<g.height/2)){o.bad=1;combo=0;beep(110)}
if(p.z>1.2){o.bad||add();kill(o)}}
else{o.rotation.x+=dt;o.rotation.y+=dt*2;if(Math.abs(p.z)<.7&&touch(o)){add();burst(o);kill(o)}else if(p.z>1.2){combo=0;kill(o)}}}}
function frame(now){const dt=Math.min((now-prevT)/1000,.05);prevT=now;
if(lm&&cam.currentTime!==last){last=cam.currentTime;const l=lm.detectForVideo(cam,now).landmarks[0];seen=!!l&&l[11].visibility>.5&&l[12].visibility>.5;
if(l){got=true;const h=3.2,w=h*cam.videoWidth/cam.videoHeight;l.forEach((q,i)=>P[i].lerp(v.set((.5-q.x)*w,(1-q.y)*h,Math.max(-1,Math.min(1,q.z*.8))),.6));
const t=(now-poseT)/1000;poseT=now;prev.forEach((q,k)=>{sp[k]=q.distanceTo(P[15+k])/t;q.copy(P[15+k])})}}
pose(now);hands.forEach((o,k)=>{o.position.copy(H[k]);o.visible=cur?.k=='box';sabers[k].visible=cur?.k=='saber';bone(sabers[k],H[k],v.copy(H[k]).add(D[k]))});
for(const q of[...fx]){q.position.addScaledVector(q.u,dt);q.u.y-=8*dt;if((q.life-=dt)<0){S.remove(q);fx.splice(fx.indexOf(q),1)}}
if(cur)play(dt,now);comp.render();requestAnimationFrame(frame)}
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
comp.addPass(new ShaderPass({uniforms:{tDiffuse:{value:null}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D tDiffuse;varying vec2 v;void main(){vec2 d=v-.5,o=d*dot(d,d)*.012;vec3 c=vec3(texture2D(tDiffuse,v+o).r,texture2D(tDiffuse,v).g,texture2D(tDiffuse,v-o).b);c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.15);gl_FragColor=vec4(((c-.5)*1.06+.5)*(1.-dot(d,d)*.6),1.);}'}));
S.children.forEach(o=>{if(o.type=='GridHelper'||/Circle|Box/.test(o.geometry?.type))o.visible=false});foe.scale.setScalar(0);
for(const[c,x]of[[0x1fd6c1,-2.5],[0xff3d6e,2.5]]){const l=new T.PointLight(c,25,14);l.position.set(x,2.6,-1.2);S.add(l)}
const sky1='kloofendal_48d_partly_cloudy_puresky',TH={menu:['venice_sunset','metal_plate'],box:['studio_small_09','wood_floor_deck'],saber:['moonless_golf','metal_plate'],goal:[sky1,'aerial_grass_rock'],kick:['venice_sunset','aerial_grass_rock'],dodge:['satara_night','asphalt_02'],fruit:['venice_sunset','wood_floor_deck'],run:[sky1,'asphalt_02'],fly:[sky1,'snow_02']};
const TL=new T.TextureLoader,cache={},load=(L,u)=>cache[u]??=new Promise(r=>L.load(u,r,undefined,()=>r(null)));
const props=new T.Group;S.add(props);let theme,tunnel=[];
const bar=(w,h,d,c,x,y,z)=>mesh(new T.BoxGeometry(w,h,d),mat(c,.8),props).position.set(x,y,z);
function build(k){props.clear();tunnel=[];
if(k=='box'){for(const x of[-2.4,2.4]){for(const z of[-4,1])bar(.14,1.6,.14,0xffffff,x,.8,z);for(const y of[.5,.9,1.3])bar(.04,.04,5,0xff2244,x,y,-1.5)}for(const y of[.5,.9,1.3])bar(4.8,.04,.04,0x2aa8ff,0,y,-4)}
if(k=='goal'||k=='kick'){for(const x of[-2.5,2.5]){bar(.12,2.4,.12,0xffffff,x,1.2,-8);bar(1.2,.5,.2,0xfff2cc,x*3,6,-12)}bar(5.1,.12,.12,0xffffff,0,2.4,-8)}
if(k=='saber'||k=='dodge')for(let i=0;i<12;i++){const o=mesh(new T.TorusGeometry(3.2,.03,8,64),mat(i%2?0x1fd6c1:0xff3d6e,2),props);o.position.set(0,1.4,-i*3);tunnel.push(o)}}
async function setTheme(k){theme=k;build(k);crowd.visible=['box','goal','kick'].includes(k);const[h,t]=TH[k];
const e=await load(new RGBELoader,`./env/${h}.hdr`);if(e&&theme==k){e.mapping=T.EquirectangularReflectionMapping;S.background=S.environment=e;S.backgroundBlurriness=.025;S.fog=null}
for(const[m,s]of[['map','diff'],['normalMap','nor_gl'],['roughnessMap','rough']]){const x=await load(TL,`./tex/${t}_${s}.jpg`);if(x&&theme==k){x.wrapS=x.wrapT=T.RepeatWrapping;x.repeat.set(24,24);x.anisotropy=8;const f=floor.material;if(m=='map'){x.colorSpace=T.SRGBColorSpace;f.color.set(0xffffff);f.roughness=1;f.metalness=t=='metal_plate'?.8:0}f[m]=x;f.needsUpdate=true}}}
const crowd=new T.InstancedMesh(new T.CapsuleGeometry(.17,.4,3,8),new T.MeshStandardMaterial({roughness:.8}),360),seat=[],M=new T.Matrix4,tint=new T.Color;
for(let i=0;i<360;i++){const row=i/60|0;seat.push([(i%60-30)*.42,.6+row*.55,-13-row*.9,Math.random()*9]);crowd.setColorAt(i,tint.setHSL(Math.random(),.6,.45))}
for(let r=0;r<6;r++)mesh(new T.BoxGeometry(27,.14,.9),mat(0x20203c),crowd).position.set(0,.2+r*.55,-13-r*.9);S.add(crowd);
let rival,rb={},rr=[];
new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('./lib/Male_Adult_01.high.glb').then(g=>{rival=g.scene;rival.traverse(o=>{if(o.isBone){rb[o.name.replace(/^Bip01_?/,'')]=o;rr.push([o,o.quaternion.clone()])}if(o.isMesh){o.castShadow=true;o.frustumCulled=false}});for(const n of['L','R'])if(rb[n+'_Hand'])ball(.11,mat(0xff2244,.3),rb[n+'_Hand']);S.add(rival)});
function guard(now){if(!rival)return;rival.visible=cur?.k=='box';if(!rival.visible)return;rr.forEach(([o,q])=>o.quaternion.copy(q));rival.position.set((cal?cal.x:0)+Math.sin(now/500)*.35,0,-3);
const m=man,b=bones;man=rival;bones=rb;for(const[n,s]of[['L',1],['R',-1]]){const jab=Math.max(0,Math.sin(now/300+s*1.6))**6;aim(n+'_UpperArm',n+'_Forearm',vec(.25*s,jab*.8-.9,.5+jab));aim(n+'_Forearm',n+'_Hand',vec(-.2*s,1-jab,.5+jab))}man=m;bones=b}
Object.assign(G,{fruit:{n:'🍉 میوه‌برشی',d:'میوه‌ها را با دست بزن، نه بمب را',g:'#e0405a,#7a1a5a',v:0,every:.7},run:{n:'🏃 دونده',d:'از مانع زرد بپر و زیر مانع قرمز بنشین',g:'#ff7a00,#a3123a',v:7,every:1.8},fly:{n:'🦅 پرواز',d:'دست‌ها را باز کن، کج شو و از حلقه‌ها رد شو',g:'#1a9fe0,#1b2f8f',v:8,every:1.7}});
let shake=0,excite=0,jt=-1e4,st=-1e4,tNow=0,waves=[];
const spawn0=spawn;spawn=()=>{const k=cur.k,r=Math.random;let o;
if(k=='fruit'){const bomb=r()<.15;o=ball(bomb?.17:.2,mat(bomb?0x111111:[0xff2244,0x55dd22,0xffaa00][r()*3|0],bomb?0:.25));o.bomb=bomb;o.position.set(cal.x+(r()-.5)*1.4,cal.sy-1.6,0);o.u=vec((r()-.5)*.6,5+r(),0)}
else if(k=='run'){const hi=r()<.5;o=mesh(new T.BoxGeometry(3,.16,.16),mat(hi?0xff2244:0xffb000,1.5));o.hi=hi;o.position.set(cal.x,hi?cal.hy-.2:cal.fy+.3,-18)}
else if(k=='fly'){o=mesh(new T.TorusGeometry(.65,.07,12,48),mat(0xffd34d,2));o.position.set(cal.x+(r()-.5)*2.4,cal.sy+(r()-.5),-20)}
else return spawn0();list.push(o)};
const touch0=touch;touch=o=>{const k=cur.k,p=o.position;
if(k=='fruit'){const hit=H.some(h=>Math.hypot(h.x-p.x,h.y-p.y)<.32);if(hit&&o.bomb){combo=0;score=Math.max(0,score-50);shake=1;beep(70);burst(o);kill(o);return false}return hit}
if(k=='run'||k=='fly'){if(o.done||p.z<-.15)return false;o.done=1;const ok=k=='run'?tNow-(o.hi?st:jt)<550:Math.hypot(p.x-cal.x,p.y-cal.sy)<.6;if(!ok){combo=0;shake=.7;beep(100)}return ok}
return touch0(o)};
const add0=add;add=()=>{add0();shake=Math.max(shake,.3);excite=1.5;navigator.vibrate?.(30)};
const burst0=burst;burst=o=>{burst0(o);const w=mesh(new T.TorusGeometry(.2,.02,8,40),new T.MeshBasicMaterial({color:0xffffff,transparent:true}));w.position.copy(o.position);waves.push(w)};
const play0=play;play=(dt,now)=>{if(theme!==cur.k)setTheme(cur.k);tNow=now;play0(dt,now);if(!cur||!cal)return;
const k=cur.k,sy=(P[11].y+P[12].y)/2,tilt=P[15].y-P[16].y,lift=(P[15].y+P[16].y)/2-sy;
if(sy-cal.sy>.12)jt=now;if(cal.hy-P[0].y>.25)st=now;
for(const o of[...list]){if(k=='fruit'){o.u.y-=6*dt;o.position.addScaledVector(o.u,dt);if(o.position.y<cal.sy-1.8)kill(o)}if(k=='run'||k=='fly')o.rotation.set(0,0,0);if(k=='fly'){o.position.x-=tilt*2*dt;o.position.y-=lift*1.2*dt}}
if(man)man.rotation.z=k=='fly'?T.MathUtils.clamp(tilt*.6,-.6,.6):0;
shake=Math.max(0,shake-dt*2);C.position.set(cal.x+(Math.random()-.5)*shake*.1,cal.sy+.4+(Math.random()-.5)*shake*.1,4.2)};
function tone(f,len,type,vol){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(type=='sine')o.frequency.exponentialRampToValueAtTime(40,t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+len)}
addEventListener('click',()=>{ac??=new AudioContext;ac.resume()});let step=0;
setInterval(()=>{if(!cur||!ac)return;const s=step++%8;if(s%2==0)tone(150,.18,'sine',.35);if(s%4==2)tone(900,.05,'square',.04);tone([110,110,131,110,147,110,131,98][s],.14,'sawtooth',.04)},230);
const frame0=frame;let t0=0;frame=now=>{const dt=Math.min((now-t0)/1000,.05);t0=now;excite=Math.max(0,excite-dt);
if(crowd.visible){seat.forEach(([x,y,z,q],i)=>crowd.setMatrixAt(i,M.makeTranslation(x,y+Math.abs(Math.sin(now/160+q))*excite*.2,z)));crowd.instanceMatrix.needsUpdate=true}
for(const o of tunnel){o.position.z+=dt*5;if(o.position.z>4)o.position.z-=36}
for(const w of[...waves]){w.scale.multiplyScalar(1+dt*8);if((w.material.opacity-=dt*3)<=0){S.remove(w);waves.splice(waves.indexOf(w),1)}}
guard(now);frame0(now)};
const menu0=menu;menu=m=>{menu0(m);if(man)man.rotation.z=0;setTheme('menu')};
import {Reflector} from 'three/addons/objects/Reflector.js';
G.magic={n:'🔥 جادوگر',d:'دست‌ها را نزدیک و بعد باز کن تا آتش بزنی؛ دو دست بالا: صاعقه',g:'#ff5a1f,#3a0d6b',v:2.4,every:1.4};TH.magic=['the_sky_is_on_fire','snow_02'];
const gc=document.createElement('canvas');gc.width=gc.height=64;const g2=gc.getContext('2d'),rg=g2.createRadialGradient(32,32,0,32,32,32);rg.addColorStop(0,'#fff');rg.addColorStop(.3,'#fff9');rg.addColorStop(1,'#fff0');g2.fillStyle=rg;g2.fillRect(0,0,64,64);
const glowTex=new T.CanvasTexture(gc),gm=c=>new T.SpriteMaterial({map:glowTex,color:c,blending:T.AdditiveBlending,depthWrite:false}),fire=gm(0xff6a00),blue=gm(0x88ccff),purple=gm(0x9b30ff),zap=mat(0xaaddff,4);
const sprite=(m,s,p=S)=>{const o=new T.Sprite(m);o.scale.setScalar(s);p.add(o);return o};
const orb=sprite(fire,.1),fl=new T.PointLight(0xff6a00,0,10);S.add(fl);orb.visible=false;
let charge=0,shots=[],ult=0,flash=0;
function spark(m,size,pos,u,life){const q=sprite(m,size);q.position.copy(pos);q.u=u;q.life=life;fx.push(q)}
function bolt(p){let a=vec(p.x,p.y+7,p.z);for(let i=1;i<8;i++){const b=vec(p.x+(i<7?Math.random()-.5:0),p.y+7-i,p.z),q=rod(.035,.035,zap);bone(q,a,b);q.u=vec(0,0,0);q.life=.25;fx.push(q);a=b}}
const spawn1=spawn;spawn=()=>{if(cur.k!='magic')return spawn1();const r=Math.random,o=mesh(new T.IcosahedronGeometry(.34,1),new T.MeshStandardMaterial({color:0x1a0828,roughness:.25,metalness:.8,flatShading:true}));
for(const x of[-.12,.12])sprite(blue,.17,o).position.set(x,.06,.35);sprite(purple,1.3,o).position.z=-.3;o.position.set(cal.x+(r()-.5)*2.2,cal.sy+(r()-.4)*.9,-15);list.push(o)};
const touch1=touch;touch=o=>cur.k=='magic'?false:touch1(o);
const play1=play;play=(dt,now)=>{play1(dt,now);if(!cur||!cal||cur.k!='magic')return;
const gap=H[0].distanceTo(H[1]),mid=H[0].clone().add(H[1]).multiplyScalar(.5);list.forEach(o=>o.rotation.set(0,0,0));
if(gap<.42)charge=Math.min(charge+dt,1);else if(charge>.25&&gap>.75){const s=sprite(fire,.6+charge*.6);s.position.copy(mid);s.power=charge;shots.push(s);charge=0;beep(180)}
orb.visible=charge>0;orb.position.copy(mid);orb.scale.setScalar(.2+charge*.7+Math.random()*.07);
if(now>ult&&list.length&&P[15].y>P[0].y&&P[16].y>P[0].y){ult=now+8000;flash=1.5;for(const o of[...list]){bolt(o.position);add();burst(o);kill(o)}}
for(const s of[...shots]){let t,best=1e9;for(const o of list){const q=o.position.distanceToSquared(s.position);if(q<best){best=q;t=o}}
s.position.add((t?t.position.clone():vec(s.position.x,s.position.y,-30)).sub(s.position).normalize().multiplyScalar(11*dt));
spark(fire,.4,s.position,vec(Math.random()-.5,1+Math.random(),Math.random()-.5),.25);
const hit=t&&s.position.distanceTo(t.position)<.45+s.power*.35;
if(hit){spark(fire,2.2,t.position,vec(0,0,0),.18);add();burst(t);kill(t)}
if(hit||s.position.z<-20){S.remove(s);shots.splice(shots.indexOf(s),1)}}
fl.position.copy(shots[0]?.position||mid);fl.intensity=shots.length?35:charge*22};
const menu1=menu;menu=m=>{shots.forEach(s=>S.remove(s));shots=[];charge=0;orb.visible=false;fl.intensity=0;menu1(m)};
const ao=mesh(new T.PlaneGeometry(1.4,1.4),new T.MeshBasicMaterial({map:glowTex,color:0,transparent:true,opacity:.7,depthWrite:false}));ao.rotation.x=-Math.PI/2;ao.castShadow=false;
const shaftMat=new T.MeshBasicMaterial({color:0x99bbff,transparent:true,opacity:.055,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
const shafts=[-2.4,0,2.4].map(x=>{const o=new T.Mesh(new T.ConeGeometry(1.1,7,32,1,true),shaftMat);o.position.set(x,3.5,-5);S.add(o);return o});
const blade=new T.ConeGeometry(.012,.17,3);blade.translate(0,.085,0);
const grass=new T.InstancedMesh(blade,new T.MeshStandardMaterial({color:0x4faa33,roughness:.9}),7000),dm=new T.Object3D;
for(let i=0;i<7000;i++){dm.position.set((Math.random()-.5)*14,0,3-Math.random()*16);dm.rotation.set((Math.random()-.5)*.5,Math.random()*3,(Math.random()-.5)*.5);dm.scale.setScalar(.6+Math.random()*.8);dm.updateMatrix();grass.setMatrixAt(i,dm.matrix);grass.setColorAt(i,tint.setHSL(.25+Math.random()*.09,.6,.3+Math.random()*.25))}
grass.material.color.set(0xffffff);grass.receiveShadow=true;S.add(grass);
const mirror=new Reflector(new T.PlaneGeometry(14,20),{textureWidth:512,textureHeight:1024,color:0x777777});mirror.material.transparent=true;mirror.material.fragmentShader=mirror.material.fragmentShader.replace('color ), 1.0 )','color ), 0.28 )');mirror.rotation.x=-Math.PI/2;mirror.position.set(0,.008,-6);S.add(mirror);
const trails=cols.map(c=>{const g=new T.BufferGeometry,n=14,col=[],idx=[],k=new T.Color(c);for(let i=0;i<n;i++){const f=(1-i/(n-1))*.8;col.push(k.r*f,k.g*f,k.b*f,k.r*f,k.g*f,k.b*f);if(i<n-1){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}}
g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*6),3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);
const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false}));m.frustumCulled=false;S.add(m);return m});
const frame1=frame;frame=now=>{const t=theme;mirror.visible=bloom.enabled&&/box|saber|dodge|menu/.test(t);grass.visible=/goal|kick|tennis/.test(t);
shafts.forEach((o,i)=>{o.visible=/box|saber|dodge|magic/.test(t);o.rotation.z=Math.sin(now/1400+i*2)*.22});
if(man)ao.position.set(man.position.x,.02,man.position.z);R.toneMappingExposure=1+flash;flash*=.85;
trails.forEach((m,k)=>{m.visible=/saber|box|fruit/.test(cur?.k);const a=m.geometry.attributes.position,tip=H[k].clone().addScaledVector(D[k],cur?.k=='saber'?1:.22);a.array.copyWithin(6,0);a.array.set([...H[k],...tip]);a.needsUpdate=true});
frame1(now)};
G.tennis={n:'🎾 تنیس',d:'راکت در دست راست است؛ ضربه‌ی محکم یعنی اسمش',g:'#3aa655,#0b4a3a',v:0,every:99};TH.tennis=['venice_sunset','aerial_grass_rock'];
Object.assign(sun.shadow.camera,{left:-4,right:4,top:5,bottom:-3});sun.shadow.camera.updateProjectionMatrix();
const load5=loadMan;loadMan=async()=>{await load5();man.traverse(o=>{if(o.material?.map)o.material.map.anisotropy=8})};
const ball5=mesh(new T.SphereGeometry(.11,24,18),mat(0xd4ff3a,.7)),vel=V3();ball5.visible=false;let rally=0,swing=-1e4,rx=0;
function racket(c){const g=new T.Group;S.add(g);mesh(new T.TorusGeometry(.19,.022,12,40),mat(c,.5),g).position.y=.42;mesh(new T.CircleGeometry(.18,32),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.2,side:T.DoubleSide}),g).position.y=.42;mesh(new T.CylinderGeometry(.024,.03,.26,12),mat(0x222222),g).position.y=.11;g.visible=false;return g}
const mine=racket(0xff3d6e),theirs=racket(0x2aa8ff);
function launch(to,speed){const t=Math.abs(to.z-ball5.position.z)/speed;vel.copy(to).sub(ball5.position).divideScalar(t);vel.y+=2.5*t}
function serve(){ball5.visible=true;swing=tNow;ball5.position.set(rx,1.5,-9);launch(vec(cal.x+(Math.random()-.5)*1.4,cal.sy+(Math.random()-.5)*.4,0),6+Math.min(rally,12)*.3)}
const nc=document.createElement('canvas');nc.width=nc.height=32;const n2=nc.getContext('2d');n2.strokeStyle='#ddd';n2.lineWidth=3;n2.strokeRect(0,0,32,32);
const netTex=new T.CanvasTexture(nc);netTex.wrapS=netTex.wrapT=T.RepeatWrapping;netTex.repeat.set(56,9);
const build5=build;build=k=>{for(const q of Object.values(cache))q.then(x=>x?.dispose());build5(k);if(k!='tennis')return;
for(const x of[-2.6,2.6]){bar(.06,.012,11,0xffffff,x,.012,-4.5);bar(.08,1,.08,0x222222,x*1.08,.5,-4.5)}for(const z of[1,-4.5,-10])bar(5.2,.012,.06,0xffffff,0,.012,z);
bar(5.6,.06,.05,0xffffff,0,.95,-4.5);mesh(new T.PlaneGeometry(5.6,.9),new T.MeshBasicMaterial({map:netTex,transparent:true,side:T.DoubleSide}),props).position.set(0,.48,-4.5)};
const guard5=guard;guard=now=>{guard5(now);theirs.visible=mine.visible=cur?.k=='tennis';if(!mine.visible){ball5.visible=false;return}
mine.position.copy(H[1]);mine.quaternion.setFromUnitVectors(up,D[1]);if(!rival){theirs.visible=false;return}
rival.visible=true;rr.forEach(([o,q])=>o.quaternion.copy(q));if(vel.z<0)rx+=(ball5.position.x-rx)*.1;rival.position.set(rx,0,-9.4);
const w=Math.max(0,1-(now-swing)/350),m=man,b=bones;man=rival;bones=rb;
aim('R_UpperArm','R_Forearm',vec(w*.6-.6,w*.7-.6,.2+w));aim('R_Forearm','R_Hand',vec(w-.2,w*.4,1));aim('L_UpperArm','L_Forearm',vec(.3,-1,.1));aim('L_Forearm','L_Hand',vec(.1,-1,.4));man=m;bones=b;
rival.updateMatrixWorld(true);rb.R_Hand?.getWorldPosition(theirs.position);theirs.quaternion.setFromUnitVectors(up,vec(w*.5-.3,.8,.5).normalize())};
const spawn5=spawn;spawn=()=>{if(cur.k!='tennis')return spawn5();if(!ball5.visible)serve()};
const play5=play;play=(dt,now)=>{play5(dt,now);if(!cur||!cal||cur.k!='tennis'||!ball5.visible)return;
const p=ball5.position;vel.y-=5*dt;p.addScaledVector(vel,dt);if(p.y<.11&&vel.y<0)vel.y*=-.75;
const hit=H[1].clone().addScaledVector(D[1],.3);
if(vel.z>0&&p.z>-.7&&p.z<.6&&Math.hypot(p.x-hit.x,p.y-hit.y)<.55){const smash=sp[1]>2.5;rally++;add();if(smash){score+=20;flash=.5}burst(ball5);beep(900);launch(vec(cal.x+(Math.random()-.5)*3,1.1,-9),smash?13:9)}
else if(vel.z<0&&p.z<-8.9){if(Math.random()<(vel.z<-12?.35:.08)){score+=50;add();rally=0;ball5.visible=false;wait=1}else serve()}
else if(p.z>1.8){combo=0;rally=0;ball5.visible=false;wait=1;beep(100)}};
const pop=document.createElement('div');pop.style.cssText='position:fixed;top:24%;width:100%;text-align:center;font-size:52px;font-weight:900;color:#ffd34d;text-shadow:0 0 24px #ff5a1f;pointer-events:none';document.body.append(pop);
const conf=[0xff3d6e,0x1fd6c1,0xffd34d,0x7a5cff].map(c=>new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));
const add5=add;add=()=>{add5();if(combo%5)return;pop.textContent=['عالی!','معرکه!','فوق‌العاده!','افسانه‌ای!'][Math.min(combo/5-1,3)];
pop.animate([{transform:'scale(.3)',opacity:0},{transform:'scale(1.2)',opacity:1,offset:.25},{transform:'scale(1)',opacity:0}],{duration:900,fill:'forwards'});
for(let i=0;i<50;i++){const q=mesh(new T.PlaneGeometry(.06,.1),conf[i%4]);q.position.set(cal.x+(Math.random()-.5)*2,cal.sy+1.5,-1);q.u=vec(Math.random()*2-1,1+Math.random()*2,Math.random()-.5);q.life=1.1;fx.push(q)}};
const dg=new T.BufferGeometry().setFromPoints([...Array(500)].map(()=>vec(Math.random()*14-7,Math.random()*6,2-Math.random()*16)));
const dust=new T.Points(dg,new T.PointsMaterial({map:glowTex,size:.07,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));S.add(dust);
let slow=0,t5=0;const frame5=frame;frame=now=>{const dt=Math.min((now-t5)/1000,.1);t5=now;if(theme=='tennis')crowd.visible=true;
const snow=/magic|fly/.test(theme),a=dg.attributes.position.array;dust.material.color.set(snow?0xffffff:0xffa050);
for(let i=1;i<a.length;i+=3){a[i]+=(snow?-.5:.2)*dt;if(a[i]<0)a[i]+=6;if(a[i]>6)a[i]-=6}dg.attributes.position.needsUpdate=true;
slow=dt>.045?slow+dt:Math.max(0,slow-dt);if(cur&&slow>4){slow=-1e9;S.remove(mirror);R.setPixelRatio(1);comp.setPixelRatio(1)}
frame5(now)};
menu();loadMan().catch(x=>menu('مدل بارگذاری نشد: '+x.message));requestAnimationFrame(frame);
