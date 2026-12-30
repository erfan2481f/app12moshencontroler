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
function pose(now){if(!man)return;rest.forEach(([o,q])=>o.quaternion.copy(q));man.rotation.y=cur?.k=='duel'?Math.PI/2:cur?Math.PI:0;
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
async function init(){cam.srcObject=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:lq>1?960:640},height:{ideal:lq>1?720:480}}});await cam.play();
const f=await FilesetResolver.forVisionTasks('./lib/wasm'),make=delegate=>PoseLandmarker.createFromOptions(f,{baseOptions:{modelAssetPath:lq?'./lib/full.task':'./lib/pose.task',delegate},runningMode:'VIDEO',numPoses:+(localStorage.n??1)});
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
if(!o.bad&&Math.abs(p.z)<.2&&[0,11,12].some(i=>Math.abs(P[i].x-p.x)<g.width/2&&Math.abs(P[i].y-p.y)<g.height/2)){o.bad=1;miss();beep(110)}
if(p.z>1.2){o.bad||add();kill(o)}}
else{o.rotation.x+=dt;o.rotation.y+=dt*2;if(Math.abs(p.z)<.7&&touch(o)){add();burst(o);kill(o)}else if(p.z>1.2){miss();kill(o)}}}}
function frame(now){const dt=Math.min((now-prevT)/1000,.05);prevT=now;
if(lm&&cam.currentTime-(last??-1)>(lq?0:.06)){last=cam.currentTime;const r9=lm.detectForVideo(cam,now),o9=[...r9.landmarks],l=pick(r9.landmarks);world(r9,o9,l);seen=!!l&&l[11].visibility>.5&&l[12].visibility>.5;
if(l){got=true;const h=3.2,w=h*cam.videoWidth/cam.videoHeight;l.forEach((q,i)=>{v.set((.5-q.x)*w,(1-q.y)*h,Math.max(-1,Math.min(1,q.z*.8)));if((q.visibility??1)>.3)euro(i,P[i],v,now)});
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
if(k=='box'||k=='duel'){for(const x of[-2.4,2.4]){for(const z of[-4,1])bar(.14,1.6,.14,0xffffff,x,.8,z);for(const y of[.5,.9,1.3])bar(.04,.04,5,0xff2244,x,y,-1.5)}for(const y of[.5,.9,1.3])bar(4.8,.04,.04,0x2aa8ff,0,y,-4)}
if(k=='goal'||k=='kick'){for(const x of[-2.5,2.5]){bar(.12,2.4,.12,0xffffff,x,1.2,-8);bar(1.2,.5,.2,0xfff2cc,x*3,6,-12)}bar(5.1,.12,.12,0xffffff,0,2.4,-8)}
if(k=='saber'||k=='dodge')for(let i=0;i<12;i++){const o=mesh(new T.TorusGeometry(3.2,.03,8,64),mat(i%2?0x1fd6c1:0xff3d6e,2),props);o.position.set(0,1.4,-i*3);tunnel.push(o)}}
async function setTheme(k){theme=k;build(k);crowd.visible=['box','goal','kick','duel','water'].includes(k);const[h,t]=TH[k];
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
else if(k=='fly'){o=mesh(new T.TorusGeometry(.65,.07,12,48),mat(0xffd34d,2));o.position.set(cal.x+(r()-.5)*2.4,cal.sy+(r()-.5)*.4,-20)}
else return spawn0();list.push(o)};
const touch0=touch;touch=o=>{const k=cur.k,p=o.position;
if(k=='fruit'){const hit=H.some((h,k)=>sp[k]>1.2&&Math.hypot(h.x-p.x,h.y-p.y)<.4);if(hit&&o.bomb){miss();score=Math.max(0,score-50);shake=1;beep(70);burst(o);kill(o);return false}return hit}
if(k=='run'||k=='fly'){if(o.done||p.z<-.15)return false;o.done=1;const ok=k=='run'?tNow-(o.hi?st:jt)<550:Math.hypot(p.x-cal.x,p.y-cal.sy)<.6;if(!ok){miss();shake=.7;beep(100)}return ok}
return touch0(o)};
const add0=add;add=()=>{add0();shake=Math.max(shake,.3);excite=1.5;navigator.vibrate?.(30)};
const burst0=burst;burst=o=>{burst0(o);const w=mesh(new T.TorusGeometry(.2,.02,8,40),new T.MeshBasicMaterial({color:0xffffff,transparent:true}));w.position.copy(o.position);waves.push(w)};
const play0=play;play=(dt,now)=>{if(theme!==cur.k)setTheme(cur.k);tNow=now;play0(dt,now);if(!cur||!cal)return;
const k=cur.k,sy=(P[11].y+P[12].y)/2,tilt=P[15].y-P[16].y,lift=(P[15].y+P[16].y)/2-sy;
if(sy-cal.sy>.12)jt=now;if(cal.hy-P[0].y>.25)st=now;
for(const o of[...list]){if(k=='fruit'){o.u.y-=6*dt;o.position.addScaledVector(o.u,dt);if(o.position.y<cal.sy-1.8){o.bomb||miss();kill(o)}}if(k=='run'||k=='fly')o.rotation.set(0,0,0);if(k=='fly'){o.position.x-=tilt*2*dt;o.position.y=T.MathUtils.clamp(o.position.y-lift*dt,cal.sy-.4,cal.sy+.4)}}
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
if(gap<.55)charge=Math.min(charge+dt*4,1);else if(charge>.15&&gap>.65){const s=sprite(fire,.6+charge*.6);s.position.copy(mid);s.power=charge;shots.push(s);charge=0;beep(180)}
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
const frame1=frame;frame=now=>{const t=theme;mirror.visible=bloom.enabled&&/box|saber|dodge|menu/.test(t);grass.visible=/goal|kick|tennis|bow/.test(t);
shafts.forEach((o,i)=>{o.visible=/box|saber|dodge|magic/.test(t);o.rotation.z=Math.sin(now/1400+i*2)*.22});
if(man)ao.position.set(man.position.x,.02,man.position.z);R.toneMappingExposure=[.42,.55,.72][+(localStorage.b??1)]*(1+flash*.4);flash*=.85;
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
else if(p.z>1.8){miss();rally=0;ball5.visible=false;wait=1;beep(100)}};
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
slow=dt>.045?slow+dt:Math.max(0,slow-dt);if(slow>1e9){slow=-1e9;S.remove(mirror);R.setPixelRatio(1);comp.setPixelRatio(1)}
frame5(now)};
let lq=1,ema=.03,bad=0,t6=0,lives=3,level=1,got6=0,born=0,still=0,hold=0,lastMiss=0,py=0,hp=100,atk=null,next=0,ko=-1e4,cool=[0,0],wind=0,done=0,fx6=0,kx=0;
const Qn=['خودکار','کم','متوسط','عالی'],S6=k=>+(localStorage[k]??(k=='q'?0:1)),lvMode=()=>localStorage.m=='1',SKY=['venice_sunset','moonless_golf','satara_night','studio_small_09',sky1],TICK={},bv=V3(),last6=[V3(),V3()];
function setQ(q){lq=q;const r=Math.min(devicePixelRatio,[.8,1.1,1.5][q]);R.setPixelRatio(r);comp.setPixelRatio(r);bloom.enabled=q>1;sun.castShadow=q>0;[grass,crowd,dust].forEach(o=>q?S.add(o):S.remove(o))}
function apply(){const q=S6('q'),n=navigator;setQ(q?q-1:n.deviceMemory<=3||n.hardwareConcurrency<=4?0:n.deviceMemory>=8?2:1)}
S.children.forEach(o=>{if(o.isHemisphereLight)o.intensity=.5;if(o.isPointLight&&o!=fl)o.intensity=7});sun.intensity=1.2;bloom.strength=.22;bloom.threshold=.95;apply();
function say(t){pop.textContent=t;pop.animate([{opacity:0},{opacity:1,offset:.2},{opacity:0}],{duration:1100,fill:'forwards'})}
function miss(){combo=0;if(tNow-lastMiss<700)return;lastMiss=tNow;lives--;shake=1;beep(90);navigator.vibrate?.(150);document.body.animate([{filter:'sepia(1) hue-rotate(-50deg) saturate(4)'},{filter:'none'}],350)}
const a6=add;add=()=>{a6();got6++};
const VIEWS=[[.4,4.2,0],[1,6,-.08],[2.1,4.6,-.36],null],view=()=>+(localStorage['c'+cur.k]??(cur.k=='box'?3:2));
const cb=document.createElement('button');cb.textContent='🎥';cb.style.cssText='position:fixed;top:34px;left:10px;font-size:28px;background:#0008;border:0;border-radius:14px;padding:8px;display:none';document.body.append(cb);
cb.onclick=()=>{if(cur)localStorage['c'+cur.k]=(view()+1)%4};
function look(){const v=VIEWS[view()];if(man)man.visible=!!v;if(v){C.position.set(cal.x,cal.sy+v[0],v[1]);C.rotation.x=v[2]}else{C.position.set(P[0].x,P[0].y+.12,.4);C.rotation.x=-.05;hands.forEach(h=>h.visible=true)}C.position.x+=(Math.random()-.5)*shake*.08}
for(const[k,d]of[['box','مشت بزن؛ وقتی حریف دستش را عقب برد، گارد بگیر یا جاخالی بده'],['goal','بازیکن شوت می‌زند؛ با دست و پا توپ را بگیر'],['kick','صبر کن و با پا به توپ لگد بزن؛ از دروازه‌بان رد کن']])Object.assign(G[k],{v:0,every:1e9,d});
Object.assign(G.saber,{v:9.5,every:.55});Object.assign(G.dodge,{v:9,every:1.2});
const p6=play;play=(dt,now)=>{tNow=now;if(now<hold)return;const sy=(P[11].y+P[12].y)/2,vy=(sy-py)/Math.max(dt,.001);py=sy;
if(!cal){still=seen&&Math.abs(vy)<.3?still+dt:0;if(still<1){hud.textContent='✕ عقب برو و یک لحظه بی‌حرکت بایست';return}born=0}
p6(dt,now);if(!cur||!cal)return;look();if((end-now)/1000>60.01)return;end=now+60000;born+=dt;
if(Math.abs(sy-cal.sy)<.1){const a=Math.min(1,dt*.5);cal.sy+=(sy-cal.sy)*a;cal.hy+=(P[0].y-cal.hy)*a;cal.x+=((P[11].x+P[12].x)/2-cal.x)*a*.3}
if(vy>.55&&sy-cal.sy>.04)jt=now;
const f=lvMode()?1+(level-1)*.18:1+born/90,need=5+level*2;cur.v=G[cur.k].v*f;cur.every=G[cur.k].every/Math.sqrt(f);TICK[cur.k]?.(dt,now,f);if(!cur)return;
if(lvMode()&&got6>=need){level++;got6=0;lives=3;say('مرحله '+level);TH[cur.k]=[SKY[level%SKY.length],TH[cur.k][1]];theme=''}
hud.textContent=`✕ ${score} ${'❤️'.repeat(Math.max(lives,0))}${lvMode()?` مرحله ${level} (${got6}/${need})`:''}${cur.k=='box'?' | حریف '+Math.max(hp,0)+'٪':''}`;
if(lives<=0){localStorage[cur.k]=Math.max(score,localStorage[cur.k]||0);menu(`باختی! امتیاز: ${score}`)}};
const s6=spawn;spawn=()=>{if(!TICK[cur.k])s6()};
TICK.box=(dt,now,f)=>{if(now-ko<2000)return;
[0,1].forEach(k=>{if(sp[k]>1.7&&H[k].y>cal.sy-.35&&now>cool[k]){cool[k]=now+350;if(Math.random()<Math.min(.5,.12*f)){beep(260);say('دفاع کرد');return}
const hi=H[k].y>cal.hy-.25;hp-=hi?9:6;add();beep(140);spark(fire,.8,vec(cal.x,hi?1.6:1.25,-.95),vec(0,0,0),.12)}});
if(hp<=0){ko=now;hp=100;score+=200;atk=null;say('ناک‌اوت!')}
if(!atk&&now>next){atk={t:now,k:Math.random()<.5};beep(520)}
if(atk&&now-atk.t>850/f){if(H.every(h=>h.distanceTo(P[0])<.5))say('گارد!');else if(Math.abs(P[0].x-cal.x)>.22||cal.hy-P[0].y>.2)say('جاخالی!');else miss();atk=null;next=now+900+Math.random()*1500/f}};
const fb=mesh(new T.IcosahedronGeometry(.19,1),new T.MeshStandardMaterial({color:0xffffff,flatShading:true,roughness:.4}));fb.visible=false;
TICK.goal=(dt,now,f)=>{const p=fb.position;if(!wind){wind=now+1500;done=0;fx6=cal.x+Math.random()-.5;p.set(fx6,.19,-6.4);bv.set(0,0,0);fb.visible=true;return}
if(now<wind)return;if(!bv.z&&!done){const t=1.1/Math.sqrt(f),x=cal.x+(Math.random()-.5)*2,y=cal.fy+.2+Math.random()*(cal.hy-cal.fy);bv.set((x-p.x)/t,(y-p.y)/t+2*t,6.4/t);beep(120)}
bv.y-=4*dt;p.addScaledVector(bv,dt);fb.rotation.x+=dt*10;
if(!done&&p.z>-.35){if([H[0],H[1],P[0],P[27],P[28],...on().flatMap(e=>[...e.H,e.P[0]])].some(q=>Math.hypot(q.x-p.x,q.y-p.y)<.42)){done=1;add();say('مهار شد!');bv.set(bv.x,3,-7)}else if(p.z>.5){done=1;miss();say('گل خوردی!')}}
if(p.z>2.5||(done&&p.z<-6)){wind=0;fb.visible=false}};
TICK.kick=(dt,now,f)=>{const p=fb.position;if(!bv.z){if(!wind){p.set(cal.x+.15,cal.fy+.08,-.45);fb.visible=true;done=0;wind=now+900}
[27,28].forEach((i,k)=>{const m=P[i].clone().sub(last6[k]).divideScalar(dt),s=m.length();last6[k].copy(P[i]);if(now>wind&&!bv.z&&s>1.3&&s<14){bv.set(T.MathUtils.clamp(m.x*1.6,-3.2,3.2),3+T.MathUtils.clamp(m.y,0,1.4),-11);beep(120)}});kx=Math.sin(now/600*f)*1.6;return}
bv.y-=4*dt;p.addScaledVector(bv,dt);fb.rotation.x-=dt*14;kx+=T.MathUtils.clamp(p.x-kx,-dt*1.2*f,dt*1.2*f);
if(!done&&p.z<=-7.8){done=1;if(Math.abs(p.x)<2.5&&p.y<2.4&&!(Math.abs(p.x-kx)<.6&&p.y<2)){add();score+=50;say('گـــل!')}else{miss();say('گرفت!')}bv.set(bv.x*.3,0,3)}
if(done&&p.z>-6){bv.set(0,0,0);wind=0}};
const g6=guard;guard=now=>{g6(now);const k=cur?.k;if(!TICK[k])fb.visible=false;if(!rival)return;rival.rotation.set(0,0,0);if(!TICK[k])return;
const arm=(s,a,b)=>[vec(a[0]*s,a[1],a[2]),vec(b[0]*s,b[1],b[2])];let Ra=arm(-1,[.25,-.9,.45],[-.25,.9,.45]),La=arm(1,[.25,-.9,.45],[-.25,.9,.45]),x=cal?cal.x:0,z=-1.15,leg=0;
if(k=='box'){x+=Math.sin(now/600)*.2;if(atk){const a=now-atk.t>550?[[0,-.05,1],[0,.1,1]]:[[.6,-.5,-.5],[0,.7,.5]];atk.k?Ra=arm(-1,...a):La=arm(1,...a)}}
else{Ra=arm(-1,[1,.1,.2],[.7,.7,.2]);La=arm(1,[1,.1,.2],[.7,.7,.2]);if(k=='goal'){x=fx6;z=now<wind?-7.6+(1-(wind-now)/1500):-6.6;leg=now>wind-150&&now<wind+350}else if(k=='water'){x=wx;z=-5;Ra=arm(-1,[.2,-.4,1],[0,0,1]);La=arm(1,[-.1,-.5,.9],[-.5,.2,.7])}else{x=kx;z=-7.8}}
rival.visible=true;rr.forEach(([o,q])=>o.quaternion.copy(q));rival.position.set(x,0,z);const m=man,b=bones;man=rival;bones=rb;
aim('R_UpperArm','R_Forearm',Ra[0]);aim('R_Forearm','R_Hand',Ra[1]);aim('L_UpperArm','L_Forearm',La[0]);aim('L_Forearm','L_Hand',La[1]);if(leg){aim('R_Thigh','R_Calf',vec(0,-.4,1));aim('R_Calf','R_Foot',vec(0,-.3,1))}man=m;bones=b;
if(k=='box'&&now-ko<2000)rival.rotation.x=-Math.min(1.45,(now-ko)/300);if(k=='kick'&&bv.z<0)rival.rotation.z=T.MathUtils.clamp((kx-fb.position.x)*.5,-.8,.8)};
const m6=menu;menu=t=>{m6(t);fb.visible=false;cb.style.display='none';C.rotation.x=0;if(man)man.visible=true;const nav=ui.querySelector('nav');nav.querySelector('[data-hq]')?.remove();nav.style.flexWrap='wrap';
nav.insertAdjacentHTML('beforeend',`<button data-s="m" class="on">${lvMode()?'مرحله‌ای':'رکوردی'}</button><button data-s="q">گرافیک: ${Qn[S6('q')]}</button><button data-s="b">نور: ${['کم','متوسط','زیاد'][S6('b')]}</button>`)};
const TIP={box:'🥊',saber:'⚔️',goal:'🧤',kick:'⚽',dodge:'🧱',fruit:'🍉',run:'🏃',fly:'🦅',magic:'🔥',tennis:'🎾'};
function tut(k){if(localStorage['t'+k])return;localStorage['t'+k]=1;hold=performance.now()+6000;const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:30px;background:#070b24e6;font-size:22px';
d.innerHTML=`<div style="font-size:96px">${TIP[k]}</div><p>${G[k].d}</p>`;d.firstChild.animate([{transform:'translate(-60px,20px)'},{transform:'translate(60px,-20px) scale(1.3)'}],{duration:700,direction:'alternate',iterations:1/0});document.body.append(d);setTimeout(()=>d.remove(),6000)}
const c6=ui.onclick;ui.onclick=e=>{const d=e.target.closest('button')?.dataset;if(!d)return;const s=d.s;if(s){localStorage[s]=s=='m'?(lvMode()?0:1):(S6(s)+1)%(s=='q'?4:3);apply();return menu()}
if(d.k){lives=3;level=1;got6=0;hp=100;atk=null;wind=0;still=0;bv.set(0,0,0);cb.style.display='';tut(d.k)}return c6(e)};
let f6=frame;frame=now=>{const d=Math.min((now-t6)/1000,.2);t6=now;ema+=(d-ema)*.05;bad=cur&&ema>.045?bad+d:0;if(bad>3&&lq&&!S6('q')){setQ(lq-1);bad=0}f6(now)};
G.water={n:'💦 آب‌پاش',d:'از آب جاخالی بده؛ بنشین یا کنار برو',g:'#0ea5e9,#1e3a8a',v:0,every:1e9};G.duel={n:'🥋 دوئل دونفره',d:'روبه‌روی هم و نیم‌رخ به دوربین بایستید؛ مشت بزن و گارد بگیر',g:'#b91c1c,#1d4ed8',v:0,every:1e9};
G.magic.d='دست‌ها نزدیک و بعد باز: آتش | ضربه‌ی سریع: تیر | دو دست بالا: صاعقه | یک دست بالا: یخ | دست‌ها ضربدر: سپر';G.saber.d='مکعب‌ها را با شمشیر هم‌رنگ محکم ببُر؛ به بمب قرمز نزن';
TH.water=['venice_sunset','wood_floor_deck'];TH.duel=['studio_small_09','wood_floor_deck'];TIP.water='💦';TIP.duel='🥋';
const extras=[],pts=[0,0,0],nP=()=>+(localStorage.n??1),on=()=>extras.filter(e=>e.on&&e.man);
function pick(all){all.sort((a,b)=>b[11].x-a[11].x);const h=3.2,w=h*cam.videoWidth/cam.videoHeight,t=performance.now();
extras.forEach((e,i)=>{const l=all[i+1];e.on=!!l&&i+1<nP();if(!e.on)return;l.forEach((q,j)=>{v.set((.5-q.x)*w,(1-q.y)*h,Math.max(-1,Math.min(1,q.z*.8)));e.P[j].lerp(v,Math.min(.95,.3+e.P[j].distanceTo(v)*4))});const s=(t-e.t)/1000;e.t=t;e.prev.forEach((p,k)=>{e.sp[k]=p.distanceTo(e.P[15+k])/s;p.copy(e.P[15+k])})});return all[0]}
async function ensure(){while(extras.length<nP()-1){const i=extras.length,e={P:[...Array(33)].map(V3),H:[V3(),V3()],prev:[V3(),V3()],sp:[0,0],rest:[],bones:{},gl:[],t:0};extras.push(e);
const g=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(`./lib/${i?'Male':'Female'}_Adult_01.high.glb`);g.scene.traverse(o=>{if(o.isBone){e.bones[o.name.replace(/^Bip01_?/,'')]=o;e.rest.push([o,o.quaternion.clone()])}if(o.isMesh){o.castShadow=true;o.frustumCulled=false}});
for(const s of['L','R'])if(e.bones[s+'_Hand'])e.gl.push(ball(.11,mat(0x2aa8ff,.4),e.bones[s+'_Hand']));e.man=g.scene;e.man.visible=false;S.add(e.man)}}
const g7=guard;guard=now=>{g7(now);const duel=cur?.k=='duel';if(duel&&rival)rival.visible=false;extras.forEach(e=>{if(!e.man)return;e.man.visible=!!(cur&&e.on);e.gl.forEach(x=>x.visible=duel);if(!e.man.visible)return;
const Q=e.P,mid=(a,b)=>V3().addVectors(Q[a],Q[b]).multiplyScalar(.5),to=(a,b)=>V3().subVectors(Q[b],Q[a]),hip=mid(23,24),sh=mid(11,12),k=T.MathUtils.clamp(sh.distanceTo(hip)/.5,.8,1.4),m=man,b=bones;man=e.man;bones=e.bones;e.rest.forEach(([o,q])=>o.quaternion.copy(q));
man.rotation.y=duel?-Math.PI/2:Math.PI;man.scale.setScalar(k);man.position.set(hip.x,hip.y-.95*k,hip.z);aim('Spine','Neck',sh.sub(hip));
for(const[s,a,c,h,l,n,f]of[['L',11,13,15,23,25,27],['R',12,14,16,24,26,28]]){aim(s+'_UpperArm',s+'_Forearm',to(a,c));aim(s+'_Forearm',s+'_Hand',to(c,h));aim(s+'_Thigh',s+'_Calf',to(l,n));aim(s+'_Calf',s+'_Foot',to(n,f))}
man.updateMatrixWorld(true);['L','R'].forEach((s,i)=>bones[s+'_Hand']?.getWorldPosition(e.H[i]));man=m;bones=b})};
let hd=[100,100],cd=[0,0,0,0],wx=0,wt=0,wet=1,sweep=0,ice=0,iceCd=0,shield=0,shCd=0,zap7=[0,0];
TICK.duel=(dt,now)=>{const e=on()[0];if(!e)return;[{P,H,sp},e].forEach((a,i,F)=>{const t=F[1-i];a.H.forEach((h,k)=>{const j=i*2+k;if(now<cd[j]||a.sp[k]<1.4)return;const head=t.P[0],near=q=>Math.hypot(h.x-q.x,h.y-q.y)<.3,high=near(head);
if(!high&&!near(V3().addVectors(t.P[11],t.P[12]).multiplyScalar(.5)))return;cd[j]=now+450;const block=t.H.some(g=>g.distanceTo(head)<.3);hd[1-i]-=block?1:high?10:6;spark(fire,block?.5:1.2,h,V3(),.15);beep(block?300:130);if(!block)shake=.6})});
if(hd[0]<=0||hd[1]<=0)menu(`🏆 برنده: بازیکن ${hd[1]<=0?'۱':'۲'}`)};
const drops=[],tg=V3(),gun=new T.Group;S.add(gun);gun.visible=false;mesh(new T.BoxGeometry(.16,.18,.5),mat(0xffb000,.3),gun);ball(.14,mat(0x2aa8ff,.6),gun).position.set(0,.17,-.05);const nz=mesh(new T.CylinderGeometry(.04,.05,.25,16),mat(0xff3d6e,.3),gun);nz.position.z=.35;nz.rotation.x=1.57;
TICK.water=(dt,now,f)=>{wx=cal.x+Math.sin(now/1100);gun.visible=true;gun.position.set(wx,1.25,-4.45);
if(now>wt+1900/f){if(!wet)add();wt=now;wet=0;sweep=(Math.random()-.5)*1.8*f;tg.set(cal.x+(Math.random()-.5)*.5,[cal.hy,cal.sy,cal.sy-.5][Math.random()*3|0],0)}
if(now-wt<750){tg.x+=sweep*dt;const s=sprite(blue,.16);s.position.set(wx,1.25,-4.2);s.u=tg.clone().sub(s.position).multiplyScalar(1.4*f);drops.push(s)}};
const s7=spawn;spawn=()=>{const n=list.length;s7();const o=list[n];if(!o)return;const r=Math.random(),k=cur.k;
if(k=='magic'){if(r<.25){o.scale.setScalar(.65);o.boost=2.2}else if(r<.45){o.scale.setScalar(1.7);o.hp=3;o.material.color.set(0x7a0d12);o.material.emissive.set(0x550000)}else if(r<.65)o.zig=r*9}
if(k=='saber'&&r<.18){o.bomb=1;o.geometry=new T.IcosahedronGeometry(.25,0);o.material=mat(0xff0000,.8)}
if(k=='dodge'){if(r<.25){o.geometry=new T.BoxGeometry(4,.2,.3);o.position.set(cal.x,cal.fy+.25,-18);o.low=1}else if(r<.45)o.mv=1}
if(k=='run'){if(r<.25){o.geometry=new T.BoxGeometry(1.5,3,.2);o.side=r<.125?-1:1;o.position.set(cal.x+o.side*.75,1.6,-18)}else if(r<.5){o.geometry=new T.TorusGeometry(.2,.06,12,32);o.material=mat(0xffd34d,1.5);o.coin=1;o.position.set(cal.x+(r-.375)*8,cal.sy,-18)}}
const e=on();if(e.length&&Math.random()>1/(e.length+1))o.position.x+=e[Math.random()*e.length|0].P[11].x-P[11].x};
const t7=touch;touch=o=>{if(o.coin)return false;const p=o.position;
if(o.side){if(o.done||p.z<-.15)return false;o.done=1;const ok=((P[11].x+P[12].x)/2-cal.x)*o.side<-.2;if(!ok){miss();say('برو کنار!')}return ok}
if(cur.k=='saber'&&o.bomb){if([...H,...on().flatMap(e=>e.H)].some(h=>Math.hypot(h.x-p.x,h.y-p.y)<.35)){miss();say('بمب!');burst(o);kill(o)}return false}
if(/saber|fruit/.test(cur.k)&&!o.bomb){const i=on().findIndex(e=>e.H.some((h,k)=>(cur.k=='fruit'||k==o.k)&&e.sp[k]>1&&Math.hypot(h.x-p.x,h.y-p.y)<.45));if(i>=0){pts[i+1]++;return true}}
const r=t7(o)&&(cur.k!='saber'||sp[o.k]>.9);if(r)pts[0]++;return r};
const k7=kill;kill=o=>{if(o.hp>1&&o.position.z<.9){o.hp--;o.scale.multiplyScalar(.8);return}k7(o)};
const b7=burst;burst=o=>{b7(o);if(cur?.k=='fruit')for(const s of[-1,1]){const h=mesh(new T.SphereGeometry(.2,20,14,0,Math.PI),o.material);h.position.copy(o.position);h.u=V3().set(s*1.6,2,0);h.life=.8;fx.push(h)}};
const dome=mesh(new T.SphereGeometry(.95,32,24),new T.MeshBasicMaterial({color:0x66ccff,transparent:true,opacity:.18,depthWrite:false,blending:T.AdditiveBlending}));dome.visible=false;dome.castShadow=false;
const p7=play;play=(dt,now)=>{p7(dt,now);if(!cur||!cal)return;const k=cur.k,others=on();
for(const s of[...drops]){const p=s.position;p.addScaledVector(s.u,dt);if(!wet&&p.z>-.15&&p.z<.2&&[P,...others.map(e=>e.P)].some(Q=>[0,11,12].some(i=>Math.hypot(Q[i].x-p.x,Q[i].y-p.y)<.22))){wet=1;miss();say('خیس شدی!')}if(p.z>.6){S.remove(s);drops.splice(drops.indexOf(s),1)}}
if(k=='magic'){const high=i=>P[i].y>P[0].y+.05;
if(now>iceCd&&high(15)!=high(16)&&P[high(15)?16:15].y<cal.sy-.2){ice=now+2500;iceCd=now+9000;say('❄️ یخ!')}
if(now>shCd&&H[0].x>H[1].x+.15&&H[0].y>cal.sy-.5&&H[1].y>cal.sy-.5){shield=now+3000;shCd=now+8000;say('🛡️ سپر!')}
[0,1].forEach(i=>{if(sp[i]>2.4&&now>zap7[i]){zap7[i]=now+450;const s=sprite(fire,.45);s.position.copy(H[i]);s.power=0;shots.push(s)}})}
dome.visible=k=='magic'&&now<shield;dome.position.set(cal.x,cal.sy,0);
for(const o of[...list]){const p=o.position;
if(k=='magic'){if(now<ice)p.z-=cur.v*dt*.85;else{p.z+=(o.boost||0)*dt;if(o.zig)p.x+=Math.sin(now/250+o.zig)*dt*1.5}if(now<shield&&p.z>-1){o.hp=0;add();burst(o);kill(o)}}
if(o.mv)p.x+=Math.sin(now/300)*dt*1.6;
if(o.low&&!o.done&&p.z>-.1){o.done=1;if(now-jt>700){o.bad=1;miss();say('بپر!')}}
if(o.coin){if(Math.abs(p.z)<.4&&[...H,P[0],P[11],P[12]].some(q=>Math.hypot(q.x-p.x,q.y-p.y)<.35)){add();score+=15;burst(o);k7(o)}else if(p.z>.4)k7(o)}
if(k=='dodge'&&!o.bad&&!o.low&&Math.abs(p.z)<.2){const g=o.geometry.parameters;if(others.some(e=>[0,11,12].some(i=>Math.abs(e.P[i].x-p.x)<g.width/2&&Math.abs(e.P[i].y-p.y)<g.height/2))){o.bad=1;miss()}}}
if(others.length||k=='duel'){const xs=[P[11].x,P[12].x,...others.flatMap(e=>[e.P[11].x,e.P[12].x])];if(man)man.visible=true;C.position.set((Math.min(...xs)+Math.max(...xs))/2,cal.sy+.3,k=='duel'?4.6:5.6);C.rotation.x=-.05}
if(k=='duel'){hands.forEach(h=>h.visible=true);hud.textContent=others.length?`✕ بازیکن ۱: ${hd[0]} ⚔️ بازیکن ۲: ${hd[1]}`:'✕ بازیکن دوم دیده نمی‌شود'}else if(others.length)hud.textContent+=` | نفرات ${pts.slice(0,others.length+1).join(' / ')}`};
const m7=menu;menu=t=>{m7(t);gun.visible=dome.visible=false;drops.forEach(s=>S.remove(s));drops.length=0;extras.forEach(e=>{if(e.man)e.man.visible=false});ui.querySelector('nav').insertAdjacentHTML('beforeend',`<button data-s="n">${['۱','۲','۳'][nP()-1]} نفره</button>`)};
const c7=ui.onclick;ui.onclick=async e=>{const d=e.target.closest('button')?.dataset;if(!d)return;if(d.s=='n'){localStorage.n=nP()%3+1;return menu()}
if(d.k){if(d.k=='duel')localStorage.n=2;pts.fill(0);hd=[100,100];wet=1;wt=shield=ice=0;await ensure();await lm?.setOptions({numPoses:nP()})}return c7(e)};
addEventListener('resize',()=>{C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix();R.setSize(innerWidth,innerHeight);comp.setSize(innerWidth,innerHeight)});
Object.assign(G,{drive:{n:'🚗 جاده هراز',d:'دست‌ها را مثل فرمان بگیر و کج کن',g:'#2563eb,#0f172a',v:0,every:1e9},drum:{n:'🥁 طبل‌زن',d:'وقتی گوی رنگی به طبل رسید، محکم بزن',g:'#d946ef,#4c1d95',v:0,every:1e9},wall:{n:'🤸 دیوار ژست',d:'قبل از رسیدن دیوار، ژست بازیکن روبه‌رو را بگیر',g:'#f59e0b,#b45309',v:0,every:1e9},bow:{n:'🏹 کمان‌دار',d:'دست‌ها را باز کن، با حرکت‌شان نشانه بگیر و یک ثانیه نگه دار',g:'#65a30d,#14532d',v:0,every:1e9}});
Object.assign(TH,{drive:[sky1,'aerial_grass_rock'],drum:['moonless_golf','metal_plate'],wall:['studio_small_09','wood_floor_deck'],bow:['venice_sunset','aerial_grass_rock']});Object.assign(TIP,{drive:'🚗',drum:'🥁',wall:'🤸',bow:'🏹'});
const sets={drive:new T.Group,drum:new T.Group,wall:new T.Group,bow:new T.Group};for(const k in sets){S.add(sets[k]);sets[k].visible=false}
const box8=(w,h,d,m,x,y,z,p)=>{const o=mesh(new T.BoxGeometry(w,h,d),m,p);o.position.set(x,y,z);return o};
const dark=mat(0x111318),chrome=mat(0xdddddd),glass=mat(0x0b1b33),red=mat(0xff2222,1.5),white=mat(0xffffff,.3),gold=mat(0xffd34d,1);
function car(c){const g=new T.Group,paint=mat(c,.05);box8(1.15,.32,2.2,paint,0,.46,0,g);box8(.98,.3,1.05,glass,0,.76,.05,g);box8(1,.07,.9,paint,0,.94,.05,g);box8(1.18,.08,.1,chrome,0,.34,1.14,g);
for(const x of[-.42,.42])box8(.22,.12,.04,red,x,.5,1.11,g);box8(.4,.12,.03,white,0,.46,1.12,g);for(const x of[-.58,.58])for(const z of[-.72,.72]){const w=mesh(new T.CylinderGeometry(.24,.24,.18,24),dark,g);w.rotation.z=Math.PI/2;w.position.set(x,.26,z)}return g}
box8(6.6,.04,70,mat(0x2a2d33),0,0,-30,sets.drive);for(const x of[-3.2,3.2])box8(.12,.05,70,gold,x,.01,-30,sets.drive);
const dashes=[],trees=[];for(let i=0;i<24;i++)for(const x of[-1.1,1.1])dashes.push(box8(.1,.05,1.2,white,x,.02,4-i*3,sets.drive));
for(let i=0;i<32;i++){const t=new T.Group;mesh(new T.ConeGeometry(.7,2,12),mat(0x1f6b33),t).position.y=1.6;box8(.18,.8,.18,mat(0x5b3a1e),0,.4,0,t);t.position.set((i%2?1:-1)*(4.3+Math.random()*3),0,4-i*2.25);trees.push(t);sets.drive.add(t)}
mesh(new T.ConeGeometry(22,17,48),mat(0x4a5a78),sets.drive).position.set(6,8,-62);mesh(new T.ConeGeometry(7.8,6,48),mat(0xffffff,.25),sets.drive).position.set(6,13.6,-62);
const mine8=car(0x1e50c8);sets.drive.add(mine8);let traffic=[],next8=0,cx=0;
TICK.drive=(dt,now,f)=>{const v8=13*f,a=Math.atan2(P[16].y-P[15].y,P[16].x-P[15].x);cx=T.MathUtils.clamp(cx-a*6*dt,-2.5,2.5);mine8.position.x=cx;mine8.rotation.y=a*.35;
for(const o of[...dashes,...trees]){o.position.z+=v8*dt;if(o.position.z>6)o.position.z-=72}
if(now>next8){next8=now+1150/f;const coin=Math.random()<.3,o=coin?mesh(new T.TorusGeometry(.3,.08,12,32),gold):car([0xc0392b,0xf1f1f1,0x27ae60,0xf39c12][Math.random()*4|0]);o.coin=coin;o.position.set([-2.1,0,2.1][Math.random()*3|0],coin?.6:0,-45);sets.drive.add(o);traffic.push(o)}
for(const o of[...traffic]){const p=o.position;p.z+=v8*(o.coin?1:.65)*dt;
if(!o.done&&Math.abs(p.x-cx)<(o.coin?.8:1.05)&&Math.abs(p.z)<(o.coin?.8:1.9)){o.done=1;if(o.coin){add();score+=15;o.visible=false}else{miss();say('تصادف!')}}
if(p.z>5){if(!o.done&&!o.coin)add();sets.drive.remove(o);traffic.splice(traffic.indexOf(o),1)}}};
const pads=[[-.75,.35],[-.36,-.35],[.36,-.35],[.75,.35]],pc=[0xff3d6e,0xffd34d,0x1fd6c1,0x2aa8ff],drums=pads.map((p,i)=>{const o=mesh(new T.CylinderGeometry(.24,.19,.14,32),mat(pc[i],.5),sets.drum);o.rotation.x=1.2;return o});let notes=[],beat=0,mi=0;
TICK.drum=(dt,now,f)=>{drums.forEach((o,i)=>{o.position.set(cal.x+pads[i][0],cal.sy+pads[i][1],-.1);o.scale.lerp(V3().setScalar(1),.15)});
if(now>beat){beat=now+750/f;const i=Math.random()*4|0,o=ball(.14,mat(pc[i],1),sets.drum);o.i=i;o.z0=-10;o.position.z=-10;notes.push(o)}
for(const o of[...notes]){const d=drums[o.i].position,z=o.z0+=6*f*dt;o.position.set(d.x,d.y,z);
if(Math.abs(z)<.9&&[0,1].some(k=>sp[k]>.7&&Math.hypot(H[k].x-d.x,H[k].y-d.y)<.33)){add();tone([150,220,300,400][o.i],.2,'sine',.5);drums[o.i].scale.setScalar(1.5);burst(o)}else if(z>1){if(++mi%3==0)miss();else combo=0}else continue;
sets.drum.remove(o);notes.splice(notes.indexOf(o),1)}};
const pane=mesh(new T.PlaneGeometry(5,3),new T.MeshStandardMaterial({color:0xff7a1a,transparent:true,opacity:.42,side:T.DoubleSide}),sets.wall);for(const[w,h,x,y]of[[5,.14,0,1.5],[.14,3,-2.5,0],[.14,3,2.5,0]])box8(w,h,.14,gold,x,y,0,pane);
const POSE=[[1,0,1,0],[.4,1,0,1],[1,0,0,1],[.7,-.7,.7,-.7],[1,0,0,-1],[1,.1,.1,1]];let wz=-16,pa=0,pb=2,chk=0;
const sim=(a,b,x,y)=>{const i=P[b].x-P[a].x,j=P[b].y-P[a].y;return(i*x+j*y)/(Math.hypot(i,j)*Math.hypot(x,y)||1)>.68};
TICK.wall=(dt,now,f)=>{wz+=3.3*f*dt;pane.position.set(cal.x,1.5,wz);
if(!chk&&wz>-.2){chk=1;const A=POSE[pa],B=POSE[pb];if(sim(11,13,-A[0],A[1])&&sim(13,15,-A[2],A[3])&&sim(12,14,B[0],B[1])&&sim(14,16,B[2],B[3])){add();score+=20;say('عالی!')}else{miss();say('نشد!')}}
if(wz>2.5){wz=-16;chk=0;pa=Math.random()*POSE.length|0;pb=Math.random()*POSE.length|0}};
const aimRing=mesh(new T.TorusGeometry(.18,.025,8,32),red,sets.bow),dart=mesh(new T.CylinderGeometry(.025,.025,.8,10),chrome,sets.bow);dart.visible=false;let draw=0,shot=null;
const targets=[-1,0,1].map((x,i)=>{const g=new T.Group;[[.75,white],[.55,red],[.35,white],[.17,gold]].forEach(([r,m],j)=>mesh(new T.CircleGeometry(r,40),m,g).position.z=j*.012);box8(.1,1.2,.1,dark,0,-1.3,0,g);g.x0=x*2;g.position.set(x*2,1.8,-11-i*.3);sets.bow.add(g);return g});
TICK.bow=(dt,now,f)=>{targets.forEach((g,i)=>g.position.x=cal.x+g.x0+Math.sin(now/900*f+i*2)*.7);
if(shot){shot.t+=dt*2.6;dart.position.lerpVectors(shot.from,shot.to,Math.min(shot.t,1));if(shot.t>=1){const gap=g=>Math.hypot(g.position.x-shot.to.x,g.position.y-shot.to.y),hit=targets.find(g=>gap(g)<.75);
if(hit){const bull=gap(hit)<.2;add();score+=bull?50:10;burst({position:shot.to,material:gold});say(bull?'وسط هدف!':'خورد!')}else miss();shot=null;dart.visible=false}return}
const mid=H[0].clone().add(H[1]).multiplyScalar(.5),to=V3().set(cal.x+(mid.x-cal.x)*4,1.8+(mid.y-cal.sy)*3,-11);aimRing.position.copy(to);
draw=H[0].distanceTo(H[1])>.6?draw+dt:0;aimRing.scale.setScalar(2.2-Math.min(draw,1)*1.3);
if(draw>=1){draw=0;shot={t:0,from:mid,to};dart.visible=true;dart.quaternion.setFromUnitVectors(up,to.clone().sub(mid).normalize());beep(700)}};
const g8=guard;guard=now=>{g8(now);const k=cur?.k;for(const s in sets)sets[s].visible=s==k;if(!sets[k]||!rival)return;rival.visible=k=='wall';if(k!='wall'||!cal)return;
const A=POSE[pa],B=POSE[pb],m=man,b=bones;rival.rotation.set(0,0,0);rr.forEach(([o,q])=>o.quaternion.copy(q));rival.position.set(cal.x,0,wz+.35);man=rival;bones=rb;
aim('R_UpperArm','R_Forearm',vec(-A[0],A[1],.05));aim('R_Forearm','R_Hand',vec(-A[2],A[3],.05));aim('L_UpperArm','L_Forearm',vec(B[0],B[1],.05));aim('L_Forearm','L_Hand',vec(B[2],B[3],.05));man=m;bones=b};
const p8=play;play=(dt,now)=>{p8(dt,now);if(cur?.k=='drive'&&cal){if(man)man.visible=false;hands.forEach(h=>h.visible=false);C.position.set(cx*.5,2.3,4.8);C.rotation.x=-.28}};
const m8=menu;menu=t=>{m8(t);for(const s in sets)sets[s].visible=false};
const c8=ui.onclick;ui.onclick=e=>{if(e.target.closest('button')?.dataset.k){traffic.forEach(o=>sets.drive.remove(o));notes.forEach(o=>sets.drum.remove(o));traffic=[];notes=[];cx=0;wz=-16;chk=0;shot=null;draw=0;dart.visible=false}return c8(e)};
import {HandLandmarker} from './lib/vision.js';
const WL=[...Array(33)].map(V3),VIS=Array(33).fill(0),FIL=new Map,fing=[{t:0},{t:0}],crop9=document.createElement('canvas');crop9.width=crop9.height=224;const cg9=crop9.getContext('2d');let raw9,hl,hc=0,k9=1;
if(lq)FilesetResolver.forVisionTasks('./lib/wasm').then(f=>HandLandmarker.createFromOptions(f,{baseOptions:{modelAssetPath:'./lib/hand.task',delegate:'GPU'},numHands:1})).then(x=>hl=x).catch(()=>{});
function euro(key,out,x,t,mc=1.5,beta=3,lead=.03){let s=FIL.get(key);if(!s||t-s.t>500){FIL.set(key,{x:x.clone(),d:V3(),t});out.copy(x);return}
const dt=Math.max((t-s.t)/1000,.001),a=c=>1/(1+1/(6.283*c*dt));s.t=t;s.d.lerp(x.clone().sub(s.x).divideScalar(dt),a(1));s.x.lerp(x,a(mc+beta*s.d.length()));out.copy(s.x).addScaledVector(s.d,lead)}
function world(r,all,l){if(!l)return;raw9=l;const w=r.worldLandmarks[all.indexOf(l)],t=performance.now();if(!w)return;w.forEach((q,i)=>{VIS[i]=l[i].visibility??1;if(VIS[i]>.4)euro(100+i,WL[i],v.set(-q.x,-q.y,q.z),t,1.2)});hands9()}
function hands9(){const every=lq>1?1:3,n=hc++;if(!hl||!lq||n%every)return;const s=(n/every)&1,a=raw9[15+s],b=raw9[13+s];if((a.visibility??0)<.6)return;
try{const w=cam.videoWidth,h=cam.videoHeight,size=Math.max(Math.hypot((a.x-b.x)*w,(a.y-b.y)*h)*1.3,h*.1);cg9.clearRect(0,0,224,224);cg9.drawImage(cam,(a.x+(a.x-b.x)*.35)*w-size/2,(a.y+(a.y-b.y)*.35)*h-size/2,size,size,0,0,224,224);
const p=hl.detect(crop9).worldLandmarks[0];if(p)fing[s]={p:p.map(q=>V3().set(-q.x,-q.y,q.z)),t:performance.now()}}catch{hl=0}}
const M1=new T.Matrix4,M2=new T.Matrix4;
function basis(m,r,f){const x=r.clone().normalize(),z=f.clone().addScaledVector(x,-f.dot(x)).normalize();return m.makeBasis(x,z.clone().cross(x),z)}
function turn(o,q){o.parent.getWorldQuaternion(qp);o.getWorldQuaternion(qw);o.quaternion.copy(qp.invert().multiply(q).multiply(qw));o.updateWorldMatrix(false,true)}
function twist(o,a,b,axis,want){a.getWorldPosition(ja);b.getWorldPosition(jb);turn(o,qa.setFromUnitVectors(ja.sub(jb).projectOnPlane(axis).normalize(),want.clone().projectOnPlane(axis).normalize()))}
const pose0=pose;
function retarget(now){rest.forEach(([o,q])=>o.quaternion.copy(q));
const k=cur.k,mir=k=='mirror',duel=k=='duel',z=mir?-1:1,at=i=>V3().set(WL[i].x,WL[i].y,WL[i].z*z),to=(a,b)=>at(b).sub(at(a)),mid=(fn,a,b)=>fn(a).add(fn(b)).multiplyScalar(.5),p=i=>P[i].clone(),see=i=>VIS[i]>.5,down=vec(0,-1,0);
const sh=mid(p,11,12),hips=see(23)&&see(24),hp9=hips?mid(p,23,24):sh.clone().add(vec(0,-.5*k9,0));
k9+=(T.MathUtils.clamp(hips?sh.distanceTo(hp9)/.5:P[11].distanceTo(P[12])/.38,.8,1.4)-k9)*.08;
const yaw=(a,b)=>{if(duel)return 0;const d=mir?to(b,a):to(a,b);return T.MathUtils.clamp(Math.atan2(mir?d.z:-d.z,mir?-d.x:d.x),-1.3,1.3)},sy9=yaw(11,12),hy9=hips?yaw(23,24):sy9*.6;
man.rotation.y=(duel?Math.PI/2:mir?0:Math.PI)+hy9;man.scale.setScalar(k9);man.position.set(hp9.x,hp9.y-.95*k9,0);
const spine=mid(at,11,12).sub(mid(at,23,24));if(!hips)spine.normalize().add(up);aim('Spine','Neck',spine);
if(bones.Spine1)turn(bones.Spine1,qa.setFromAxisAngle(up,sy9-hy9));
if(see(7)&&see(8))aim('Neck','Head',mid(at,7,8).sub(mid(at,11,12)));
if(bones.Head&&see(0)&&see(7)&&see(8)){const t=man.rotation.y,a=basis(M1,mir?to(8,7):to(7,8),at(0).sub(mid(at,7,8))),b=basis(M2,vec(-Math.cos(t),0,Math.sin(t)),vec(Math.sin(t),-.35,Math.cos(t)));turn(bones.Head,qa.setFromRotationMatrix(a.multiply(b.transpose())))}
[[11,13,15,23,25,27,17,19,31],[12,14,16,24,26,28,18,20,32]].forEach(([a,b,c,d,e,f,g,h,i],side)=>{const s=(side==0)!=mir?'L':'R';
aim(s+'_UpperArm',s+'_Forearm',see(b)?to(a,b):down);aim(s+'_Forearm',s+'_Hand',see(c)?to(b,c):down);
const fr=performance.now()-fing[side].t<600&&fing[side].p,fd=(x,y)=>{const u=fr[y].clone().sub(fr[x]);u.z*=z;return u},dirH=fr?fd(0,9):see(c)?mid(at,g,h).sub(at(c)):down;
aim(s+'_Hand',s+'_Finger2',dirH);const F1=bones[s+'_Finger1'],F4=bones[s+'_Finger4'];if(F1&&F4&&see(c))twist(bones[s+'_Hand'],F1,F4,dirH.clone().normalize(),fr?fd(17,5):to(g,h));
if(fr)for(let j=0;j<5;j++){const x=1+j*4,n=s+'_Finger'+j;aim(n,n+'1',fd(x,x+1));aim(n+'1',n+'2',fd(x+1,x+2))}
aim(s+'_Thigh',s+'_Calf',see(e)?to(d,e):down);aim(s+'_Calf',s+'_Foot',see(f)?to(e,f):down);if(see(i))aim(s+'_Foot',s+'_Toe0',to(f,i))});
man.updateMatrixWorld(true);['L','R'].forEach((n,j)=>{bones[n+'_Hand']?.getWorldPosition(H[j]);bones[n+'_Forearm']?.getWorldPosition(ja);D[j].subVectors(H[j],ja).normalize()});
face('EyeBlink',now%3500<140?1:0);face('MouthSmile',Math.min(combo/8,1))}
pose=now=>{if(!man||!cur||!got)return pose0(now);try{retarget(now)}catch(e){console.error(e);pose=pose0}};
G.mirror={n:'🪞 آینه',d:'هر حرکتی بزنی کاراکتر همان را می‌زند؛ برای تمرین و تست',g:'#475569,#0f172a',v:0,every:1e9};TICK.mirror=()=>{};TH.mirror=TH.menu;TIP.mirror='🪞';
const g9=guard;guard=now=>{g9(now);if(cur?.k=='mirror'&&rival)rival.visible=false};
const p9=play;play=(dt,now)=>{p9(dt,now);if(cur?.k=='mirror'&&cal&&man){man.visible=true;hands.forEach(x=>x.visible=false);C.position.set(man.position.x,cal.sy-.3,3.2);C.rotation.x=-.03;hud.textContent='✕ آینه: هر حرکتی بزن'}};
const m9=menu;menu=t=>{m9(t);const c=ui.querySelector('[data-k=mirror]');c?.parentNode.prepend(c)};
menu();loadMan().catch(x=>menu('مدل بارگذاری نشد: '+x.message));requestAnimationFrame(frame);
