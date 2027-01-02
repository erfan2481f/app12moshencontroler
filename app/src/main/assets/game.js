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
async function loadMan(){const g=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(`./lib/${localStorage.ch||'Male_Adult_01'}.mid.glb`);
man&&S.remove(man);man=g.scene;bones={};rest=[];man.traverse(o=>{if(o.isBone){bones[o.name.replace(/^Bip01_?/,'')]=o;rest.push([o,o.quaternion.clone()])}if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false}});S.add(man)}
function aim(n,c,v){const o=bones[n],ch=bones[c];if(!o||!ch)return;o.getWorldPosition(ja);ch.getWorldPosition(jb);
qa.setFromUnitVectors(jb.sub(ja).normalize(),dir.copy(v).normalize());o.getWorldQuaternion(qw);o.parent.getWorldQuaternion(qp);o.quaternion.copy(qp.invert().multiply(qa).multiply(qw))}
function face(n,v){man.traverse(o=>{for(const k in o.morphTargetDictionary||{})if(k.includes(n))o.morphTargetInfluences[o.morphTargetDictionary[k]]=v})}
const vec=(x,y,z)=>new T.Vector3(x,y,z),sub=(a,b)=>V3().subVectors(P[a],P[b]);
function pose(now){if(!man)return;rest.forEach(([o,q])=>o.quaternion.copy(q));man.rotation.y=cur?.k=='duel'?Math.PI/2:cur?Math.PI:0;
if(cur&&got&&cal){const hip=V3().addVectors(P[23],P[24]).multiplyScalar(.5),sh=V3().addVectors(P[11],P[12]).multiplyScalar(.5),k=T.MathUtils.clamp(sh.distanceTo(hip)/.5,.8,1.4);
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
async function init(){cam.srcObject=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:640,height:480,frameRate:{ideal:60}}});await cam.play();
const f=await FilesetResolver.forVisionTasks('./lib/wasm'),make=delegate=>PoseLandmarker.createFromOptions(f,{baseOptions:{modelAssetPath:S6('q')==3?'./lib/full.task':'./lib/pose.task',delegate},runningMode:'VIDEO',numPoses:+(localStorage.n??1)});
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
hud.style.pointerEvents='none';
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
if(!cal){if(!seen){hud.textContent='عقب‌تر بایست تا بدنت دیده شود';return}
cal={x:(P[11].x+P[12].x)/2,sy:(P[11].y+P[12].y)/2,hy:P[0].y,fy:.12};end=now+63000;C.position.set(cal.x,cal.sy+.4,4.2)}
const left=(end-now)/1000;
if(left<=0){localStorage[cur.k]=Math.max(score,localStorage[cur.k]||0);return menu('امتیاز این دور: '+score)}
if(left>60){hud.textContent='آماده… '+Math.ceil(left-60);return}
hud.textContent=`امتیاز ${score}   کمبو ${combo}${combo>9?' 🔥×۲':''}   ⏱ ${Math.ceil(left)}`;
if(!seen)return;
foe.visible=cur.k=='box';foe.position.set(cal.x+Math.sin(now/500)*.3,cal.sy-1.6,-3.5);
if((wait-=dt)<0){wait=cur.every;spawn()}
for(const o of[...list]){const p=o.position;p.z+=cur.v*(1+(60-(end-now)/1000)/90)*dt;
if(cur.k=='dodge'){const g=o.geometry.parameters;
if(!o.bad&&Math.abs(p.z)<.2&&[0,11,12].some(i=>Math.abs(P[i].x-p.x)<g.width/2&&Math.abs(P[i].y-p.y)<g.height/2)){o.bad=1;miss();beep(110)}
if(p.z>1.2){o.bad||add();kill(o)}}
else{o.rotation.x+=dt;o.rotation.y+=dt*2;if(Math.abs(p.z)<.7&&touch(o)){add();cur.k=='saber'?slice13(o):burst(o);kill(o)}else if(p.z>1.2){miss();kill(o)}}}}
function frame(now){const dt=Math.min((now-prevT)/1000,.05);prevT=now;
let r9;if(lm&&(r9=grabPose(now))){const o9=[...r9.landmarks],raw=pick(r9.landmarks);world(r9,o9,raw);const l=norm(raw,N0);seen=!!l&&l[11].visibility>.5&&l[12].visibility>.5;
if(l){got=true;const h=3.2,w=h*cam.videoWidth/cam.videoHeight;l.forEach((q,i)=>{v.set((.5-q.x)*w,(1-q.y)*h,Math.max(-1,Math.min(1,q.z*.8)));if((q.visibility??1)>.3)euro(i,P[i],v,now)});
const t=(now-poseT)/1000;poseT=now;prev.forEach((q,k)=>{sp[k]=q.distanceTo(P[15+k])/t;q.copy(P[15+k])})}}
pose(now);hands.forEach((o,k)=>{o.position.copy(H[k]);o.visible=cur?.k=='box';sabers[k].visible=cur?.k=='saber';bone(sabers[k],H[k],v.copy(H[k]).add(D[k]))});
for(const q of[...fx]){q.position.addScaledVector(q.u,dt);q.u.y-=8*dt;if((q.life-=dt)<0){S.remove(q);fx.splice(fx.indexOf(q),1)}}
if(cur)play(dt,now);paint10();requestAnimationFrame(frame)}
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
new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('./lib/Male_Adult_01.mid.glb').then(g=>{rival=g.scene;rival.traverse(o=>{if(o.isBone){rb[o.name.replace(/^Bip01_?/,'')]=o;rr.push([o,o.quaternion.clone()])}if(o.isMesh){o.castShadow=true;o.frustumCulled=false}});for(const n of['L','R'])if(rb[n+'_Hand'])ball(.11,mat(0xff2244,.3),rb[n+'_Hand']);S.add(rival)});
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
const add0=add;add=()=>{add0();shake=Math.max(shake,.3);excite=1.5;localStorage.vb!='0'&&navigator.vibrate?.(30)};
const burst0=burst;burst=o=>{burst0(o);const w=mesh(new T.TorusGeometry(.2,.02,8,40),new T.MeshBasicMaterial({color:0xffffff,transparent:true}));w.position.copy(o.position);waves.push(w)};
const play0=play;play=(dt,now)=>{if(theme!==cur.k)setTheme(cur.k);tNow=now;play0(dt,now);if(!cur||!cal)return;
const k=cur.k,sy=(P[11].y+P[12].y)/2,tilt=P[15].y-P[16].y,lift=(P[15].y+P[16].y)/2-sy;
if(sy-cal.sy>.12)jt=now;if(cal.hy-P[0].y>.25)st=now;
for(const o of[...list]){if(k=='fruit'){o.u.y-=6*dt;o.position.addScaledVector(o.u,dt);if(o.position.y<cal.sy-1.8){o.bomb||miss();kill(o)}}if(k=='run'||k=='fly')o.rotation.set(0,0,0);if(k=='fly'){o.position.x-=tilt*2*dt;o.position.y=T.MathUtils.clamp(o.position.y-lift*dt,cal.sy-.4,cal.sy+.4)}}
if(man)man.rotation.z=k=='fly'?T.MathUtils.clamp(tilt*.6,-.6,.6):0;
shake=Math.max(0,shake-dt*2);C.position.set(cal.x+(Math.random()-.5)*shake*.1,cal.sy+.4+(Math.random()-.5)*shake*.1,4.2)};
function tone(f,len,type,vol){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(type=='sine')o.frequency.exponentialRampToValueAtTime(40,t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+len)}
addEventListener('click',()=>{ac??=new AudioContext;ac.resume()});let step=0;
setInterval(()=>{if(!cur||!ac||localStorage.mu=='0')return;const s=step++%8;if(s%2==0)tone(150,.18,'sine',.35);if(s%4==2)tone(900,.05,'square',.04);tone([110,110,131,110,147,110,131,98][s],.14,'sawtooth',.04)},230);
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
if(gap<.55)charge=Math.min(charge+dt*1.5,1);else if(charge>.35&&gap>.8&&use(20)){const s=sprite(fire,.6+charge*.6);s.position.copy(mid);s.power=charge;shots.push(s);charge=0;beep(180)}
orb.visible=charge>0;orb.position.copy(mid);orb.scale.setScalar(.2+charge*.7+Math.random()*.07);
if(list.length&&raised(now)&&use(40)){flash=1.5;for(const o of[...list]){bolt(o.position);add();burst(o);kill(o)}}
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
grip();if(!rival){theirs.visible=false;return}
rival.visible=true;rr.forEach(([o,q])=>o.quaternion.copy(q));if(vel.z<0)rx+=(ball5.position.x-rx)*.1;rival.position.set(rx,0,-9.4);
const w=Math.max(0,1-(now-swing)/350),m=man,b=bones;man=rival;bones=rb;
aim('R_UpperArm','R_Forearm',vec(w*.6-.6,w*.7-.6,.2+w));aim('R_Forearm','R_Hand',vec(w-.2,w*.4,1));aim('L_UpperArm','L_Forearm',vec(.3,-1,.1));aim('L_Forearm','L_Hand',vec(.1,-1,.4));man=m;bones=b;
rival.updateMatrixWorld(true);rb.R_Hand?.getWorldPosition(theirs.position);theirs.quaternion.setFromUnitVectors(up,vec(w*.5-.3,.8,.5).normalize())};
const spawn5=spawn;spawn=()=>{if(cur.k!='tennis')return spawn5();if(!ball5.visible)serve()};
const play5=play;play=(dt,now)=>{play5(dt,now);if(!cur||!cal||cur.k!='tennis'||!ball5.visible)return;
const p=ball5.position;vel.y-=5*dt;p.addScaledVector(vel,dt);if(p.y<.11&&vel.y<0)vel.y*=-.75;
const hit=rk.clone();
if(vel.z>0&&p.z>-.7&&p.z<.6&&Math.hypot(p.x-hit.x,p.y-hit.y)<.55){const smash=sp[1]>2.5;rally++;add();if(smash){score+=20;flash=.5}burst(ball5);beep(900);launch(vec(cal.x+T.MathUtils.clamp(vel13[1].x*40,-2.5,2.5)+Math.random()-.5,1.1,-9),smash?13:9)}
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
function setQ(q){lq=q;const r=Math.min(devicePixelRatio,[.7,1,1.4][q]);R.setPixelRatio(r);comp.setPixelRatio(r);bloom.enabled=q>1;sun.castShadow=q>1;sun.shadow.mapSize.setScalar(q>1?2048:1024);sun.shadow.map?.dispose();sun.shadow.map=null;[grass,crowd,dust].forEach(o=>q?S.add(o):S.remove(o))}
function apply(){const q=S6('q'),n=navigator;setQ(q?q-1:1)}
S.children.forEach(o=>{if(o.isHemisphereLight)o.intensity=.5;if(o.isPointLight&&o!=fl)o.intensity=7});sun.intensity=1.2;bloom.strength=.22;bloom.threshold=.95;apply();
function say(t){pop.textContent=t;pop.animate([{opacity:0},{opacity:1,offset:.2},{opacity:0}],{duration:1100,fill:'forwards'})}
function miss(){combo=0;if(tNow-lastMiss<700)return;lastMiss=tNow;lives--;shake=1;beep(90);localStorage.vb!='0'&&navigator.vibrate?.(150);document.body.animate([{filter:'sepia(1) hue-rotate(-50deg) saturate(4)'},{filter:'none'}],350)}
const a6=add;add=()=>{a6();got6++};
const VIEWS=[[.4,4.2,0],[1,6,-.08],[2.1,4.6,-.36],null],view=()=>+(localStorage['c'+cur.k]??(localStorage.dv??3));
const cb=document.createElement('button');cb.textContent='🎥';cb.style.cssText='position:fixed;top:34px;left:10px;font-size:28px;background:#0008;border:0;border-radius:14px;padding:8px;display:none';document.body.append(cb);
cb.onclick=()=>{if(cur)localStorage['c'+cur.k]=(view()+1)%4};
function look(){const v=VIEWS[view()];if(man)man.visible=!!v;if(v){C.position.set(cal.x,cal.sy+v[0],v[1]);C.rotation.x=v[2]}else{C.position.set(P[0].x,P[0].y+.12,.4);C.rotation.x=-.05;hands.forEach(h=>h.visible=true)}C.position.x+=(Math.random()-.5)*shake*.08}
for(const[k,d]of[['box','مشت بزن؛ وقتی حریف دستش را عقب برد، گارد بگیر یا جاخالی بده'],['goal','بازیکن شوت می‌زند؛ با دست و پا توپ را بگیر'],['kick','صبر کن و با پا به توپ لگد بزن؛ از دروازه‌بان رد کن']])Object.assign(G[k],{v:0,every:1e9,d});
Object.assign(G.saber,{v:9.5,every:.55});Object.assign(G.dodge,{v:9,every:1.2});
const p6=play;play=(dt,now)=>{tNow=now;if(now<hold)return;const sy=(P[11].y+P[12].y)/2,vy=(sy-py)/Math.max(dt,.001);py=sy;
if(!cal){if(!ready(dt))return;born=0}
p6(dt,now);if(!cur||!cal)return;look();if((end-now)/1000>60.01)return;end=now+60000;born+=dt;
if(Math.abs(sy-cal.sy)<.1){const a=Math.min(1,dt*.5);cal.sy+=(sy-cal.sy)*a;cal.hy+=(P[0].y-cal.hy)*a;cal.x+=((P[11].x+P[12].x)/2-cal.x)*a*.3}
if(vy>.55&&sy-cal.sy>.04)jt=now;
const f=lvMode()?.6+(level-1)*.15:Math.min(2,.55+born/110),need=5+level*2;cur.v=G[cur.k].v*f;cur.every=G[cur.k].every/Math.sqrt(f);TICK[cur.k]?.(dt,now,f);if(!cur)return;
if(lvMode()&&got6>=need){level++;got6=0;lives=4;say('مرحله '+level);TH[cur.k]=[SKY[level%SKY.length],TH[cur.k][1]];theme=''}
hud.textContent=`${score} ${'❤️'.repeat(Math.max(lives,0))}${lvMode()?` مرحله ${level} (${got6}/${need})`:''}${cur.k=='box'?' | حریف '+Math.max(hp,0)+'٪':''}`;
if(lives<=0){localStorage[cur.k]=Math.max(score,localStorage[cur.k]||0);menu(`باختی! امتیاز: ${score}`)}};
const s6=spawn;spawn=()=>{if(!TICK[cur.k])s6()};
TICK.box=(dt,now,f)=>{if(now-ko<2000)return;
[0,1].forEach(k=>{if(sp[k]>1.7&&H[k].y>cal.sy-.35&&now>cool[k]){cool[k]=now+350;if(Math.random()<Math.min(.5,.12*f)){beep(260);say('دفاع کرد');return}
const hi=H[k].y>cal.hy-.25;hp-=hi?9:6;add();beep(140);spark(fire,.8,vec(cal.x,hi?1.6:1.25,-.95),vec(0,0,0),.12)}});
if(hp<=0){ko=now;hp=100;score+=200;atk=null;say('ناک‌اوت!')}
if(!atk&&now>next){atk={t:now,k:Math.random()<.5,type:Math.random()*3|0,d:900/f};beep(520)}
if(atk&&now-atk.t>850/f){if(H.every(h=>h.distanceTo(P[0])<.5))say('گارد!');else if(Math.abs(P[0].x-cal.x)>.22||cal.hy-P[0].y>.2)say('جاخالی!');else miss();atk=null;next=now+900+Math.random()*1500/f}};
const fb=mesh(new T.IcosahedronGeometry(.19,1),new T.MeshStandardMaterial({color:0xffffff,flatShading:true,roughness:.4}));fb.visible=false;
TICK.goal=(dt,now,f)=>{const p=fb.position;if(!wind){wind=now+1500;done=0;fx6=cal.x+Math.random()-.5;p.set(fx6,.19,-6.4);bv.set(0,0,0);fb.visible=true;return}
if(now<wind)return;if(!bv.z&&!done){const t=1.1/Math.sqrt(f),x=cal.x+(Math.random()-.5)*2,y=cal.fy+.2+Math.random()*(cal.hy-cal.fy);bv.set((x-p.x)/t,(y-p.y)/t+2*t,6.4/t);beep(120)}
bv.y-=4*dt;p.addScaledVector(bv,dt);fb.rotation.x+=dt*10;
if(!done&&p.z>-.35){if([H[0],H[1],P[0],P[27],P[28],...on().flatMap(e=>[...e.H,e.P[0]])].some(q=>Math.hypot(q.x-p.x,q.y-p.y)<.42)){done=1;add();say('مهار شد!');bv.set(bv.x+(vel13[0].x+vel13[1].x)*20,3+(vel13[0].y+vel13[1].y)*15,-7)}else if(p.z>.5){done=1;miss();say('گل خوردی!')}}
if(p.z>2.5||(done&&p.z<-6)){wind=0;fb.visible=false}};
TICK.kick=(dt,now,f)=>{const p=fb.position;if(!bv.z){if(!wind){p.set(cal.x+.15,cal.fy+.08,-.45);fb.visible=true;done=0;wind=now+900}
[27,28].forEach((i,k)=>{const m=P[i].clone().sub(last6[k]).divideScalar(dt),s=m.length();last6[k].copy(P[i]);if(now>wind&&!bv.z&&s>1.3&&s<14){bv.set(T.MathUtils.clamp(m.x*1.6,-3.2,3.2),3+T.MathUtils.clamp(m.y,0,1.4),-11);beep(120)}});kx=Math.sin(now/600*f)*1.6;return}
bv.y-=4*dt;p.addScaledVector(bv,dt);fb.rotation.x-=dt*14;kx+=T.MathUtils.clamp(p.x-kx,-dt*1.2*f,dt*1.2*f);
if(!done&&p.z<=-7.8){done=1;if(Math.abs(p.x)<2.5&&p.y<2.4&&!(Math.abs(p.x-kx)<.6&&p.y<2)){add();score+=50;say('گـــل!')}else{miss();say('گرفت!')}bv.set(bv.x*.3,0,3)}
if(done&&p.z>-6){bv.set(0,0,0);wind=0}};
const g6=guard;guard=now=>{g6(now);const k=cur?.k;if(!TICK[k])fb.visible=false;if(!rival)return;rival.rotation.set(0,0,0);if(!TICK[k])return;
const arm=(s,a,b)=>[vec(a[0]*s,a[1],a[2]),vec(b[0]*s,b[1],b[2])];let Ra=arm(-1,[.25,-.9,.45],[-.25,.9,.45]),La=arm(1,[.25,-.9,.45],[-.25,.9,.45]),x=cal?cal.x:0,z=-.85,leg=0;
if(k=='box'){x+=Math.sin(now/600)*.2;if(atk){const a=now-atk.t>550?[[0,-.05,1],[0,.1,1]]:[[.6,-.5,-.5],[0,.7,.5]];atk.k?Ra=arm(-1,...a):La=arm(1,...a)}}
else{Ra=arm(-1,[1,.1,.2],[.7,.7,.2]);La=arm(1,[1,.1,.2],[.7,.7,.2]);if(k=='goal'){x=fx6;z=now<wind?-7.6+(1-(wind-now)/1500):-6.6;leg=now>wind-150&&now<wind+350}else if(k=='water'){x=wx;z=-3.3;Ra=arm(-1,[.2,-.4,1],[0,0,1]);La=arm(1,[-.1,-.5,.9],[-.5,.2,.7])}else{x=kx;z=-7.8}}
rival.visible=true;rr.forEach(([o,q])=>o.quaternion.copy(q));rival.position.set(x,0,z);const m=man,b=bones;man=rival;bones=rb;
aim('R_UpperArm','R_Forearm',Ra[0]);aim('R_Forearm','R_Hand',Ra[1]);aim('L_UpperArm','L_Forearm',La[0]);aim('L_Forearm','L_Hand',La[1]);if(leg){aim('R_Thigh','R_Calf',vec(0,-.4,1));aim('R_Calf','R_Foot',vec(0,-.3,1))}man=m;bones=b;
if(k=='box'&&now-ko<2000)rival.rotation.x=-Math.min(1.45,(now-ko)/300);if(k=='kick'&&bv.z<0)rival.rotation.z=T.MathUtils.clamp((kx-fb.position.x)*.5,-.8,.8)};
const m6=menu;menu=t=>{m6(t);fb.visible=false;cb.style.display='none';C.rotation.x=0;if(man)man.visible=true;const nav=ui.querySelector('nav');nav.querySelector('[data-hq]')?.remove();nav.style.flexWrap='wrap';
nav.insertAdjacentHTML('beforeend',`<button data-s="m" class="on">${lvMode()?'مرحله‌ای':'رکوردی'}</button><button data-s="q">گرافیک: ${Qn[S6('q')]}</button><button data-s="b">نور: ${['کم','متوسط','زیاد'][S6('b')]}</button>`)};
const TIP={box:'🥊',saber:'⚔️',goal:'🧤',kick:'⚽',dodge:'🧱',fruit:'🍉',run:'🏃',fly:'🦅',magic:'🔥',tennis:'🎾'};
function tut(k){if(localStorage['t'+k])return;localStorage['t'+k]=1;hold=performance.now()+6000;const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:30px;background:#070b24e6;font-size:22px';
d.innerHTML=`<div style="font-size:96px">${TIP[k]}</div><p>${G[k].d}</p>`;d.firstChild.animate([{transform:'translate(-60px,20px)'},{transform:'translate(60px,-20px) scale(1.3)'}],{duration:700,direction:'alternate',iterations:1/0});document.body.append(d);setTimeout(()=>d.remove(),6000)}
const c6=ui.onclick;ui.onclick=e=>{const d=e.target.closest('button')?.dataset;if(!d)return;const s=d.s;if(s){localStorage[s]=s=='m'?(lvMode()?0:1):(S6(s)+1)%(s=='q'?4:3);apply();return menu()}
if(d.k){lives=4;level=1;got6=0;hp=100;atk=null;wind=0;still=0;bv.set(0,0,0);cb.style.display='';tut(d.k)}return c6(e)};
let f6=frame;frame=now=>{const d=Math.min((now-t6)/1000,.2);t6=now;ema+=(d-ema)*.05;bad=cur&&ema>.045?bad+d:0;if(bad>3&&lq&&!S6('q')){setQ(lq-1);bad=0}f6(now)};
G.water={n:'💦 آب‌پاش',d:'از آب جاخالی بده؛ بنشین یا کنار برو',g:'#0ea5e9,#1e3a8a',v:0,every:1e9};G.duel={n:'🥋 دوئل دونفره',d:'روبه‌روی هم و نیم‌رخ به دوربین بایستید؛ مشت بزن و گارد بگیر',g:'#b91c1c,#1d4ed8',v:0,every:1e9};
G.magic.d='دست‌ها نزدیک و بعد باز: آتش | ضربه‌ی سریع: تیر | دو دست بالا: صاعقه | یک دست بالا: یخ | دست‌ها ضربدر: سپر';G.saber.d='مکعب‌ها را با شمشیر هم‌رنگ محکم ببُر؛ به بمب قرمز نزن';
TH.water=['venice_sunset','wood_floor_deck'];TH.duel=['studio_small_09','wood_floor_deck'];TIP.water='💦';TIP.duel='🥋';
const extras=[],pts=[0,0,0],nP=()=>+(localStorage.n??1),on=()=>extras.filter(e=>e.on&&e.man);
function pick(all){all.sort((a,b)=>b[11].x-a[11].x);const h=3.2,w=h*cam.videoWidth/cam.videoHeight,t=performance.now();
extras.forEach((e,i)=>{const l=all[i+1];e.on=!!l&&i+1<nP();if(!e.on)return;(e.raw=l,norm(l,e)).forEach((q,j)=>{v.set((.5-q.x)*w,(1-q.y)*h,Math.max(-1,Math.min(1,q.z*.8)));e.P[j].lerp(v,Math.min(.95,.3+e.P[j].distanceTo(v)*4))});const s=(t-e.t)/1000;e.t=t;e.prev.forEach((p,k)=>{e.sp[k]=p.distanceTo(e.P[15+k])/s;p.copy(e.P[15+k])})});return all[0]}
async function ensure(){while(extras.length<nP()-1){const i=extras.length,e={P:[...Array(33)].map(V3),H:[V3(),V3()],prev:[V3(),V3()],sp:[0,0],rest:[],bones:{},gl:[],t:0};extras.push(e);
const g=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(`./lib/${i?'Male':'Female'}_Adult_01.mid.glb`);g.scene.traverse(o=>{if(o.isBone){e.bones[o.name.replace(/^Bip01_?/,'')]=o;e.rest.push([o,o.quaternion.clone()])}if(o.isMesh){o.castShadow=true;o.frustumCulled=false}});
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
for(const s of[...drops]){const p=s.position;p.addScaledVector(s.u,dt);if(!wet&&p.z>-.15&&p.z<.2&&[P,...others.map(e=>e.P)].some(Q=>[Q[0],Q[11].clone().lerp(Q[12],.5)].some(q=>Math.hypot(q.x-p.x,q.y-p.y)<.2))){wet=1;miss();say('خیس شدی!')}if(p.z>.6){S.remove(s);drops.splice(drops.indexOf(s),1)}}
if(k=='magic'){const high=i=>P[i].y>P[0].y+.05;
if(held(0,high(15)!=high(16)&&P[high(15)?16:15].y<cal.sy-.2)&&use(30)){ice=now+2500;iceCd=now+9000;say('❄️ یخ!')}
if(held(1,H[0].x>H[1].x+.12&&H[0].y>cal.sy-.5&&H[1].y>cal.sy-.5)&&use(25)){shield=now+3000;shCd=now+8000;say('🛡️ سپر!')}
[0,1].forEach(i=>{if(thrust(WL,i,'m'+i)>1.3&&now>zap7[i]&&use(8)){zap7[i]=now+450;const s=sprite(fire,.45);s.position.copy(H[i]);s.power=0;shots.push(s)}})}
dome.visible=k=='magic'&&now<shield;dome.position.set(cal.x,cal.sy,0);
for(const o of[...list]){const p=o.position;
if(k=='magic'){if(now<ice)p.z-=cur.v*dt*.85;else{p.z+=(o.boost||0)*dt;if(o.zig)p.x+=Math.sin(now/250+o.zig)*dt*1.5}if(now<shield&&p.z>-1){o.hp=0;add();burst(o);kill(o)}}
if(o.mv)p.x+=Math.sin(now/300)*dt*1.6;
if(o.low&&!o.done&&p.z>-.1){o.done=1;if(now-jt>700){o.bad=1;miss();say('بپر!')}}
if(o.coin){if(Math.abs(p.z)<.4&&[...H,P[0],P[11],P[12]].some(q=>Math.hypot(q.x-p.x,q.y-p.y)<.35)){add();score+=15;burst(o);k7(o)}else if(p.z>.4)k7(o)}
if(k=='dodge'&&!o.bad&&!o.low&&Math.abs(p.z)<.2){const g=o.geometry.parameters;if(others.some(e=>[0,11,12].some(i=>Math.abs(e.P[i].x-p.x)<g.width/2&&Math.abs(e.P[i].y-p.y)<g.height/2))){o.bad=1;miss()}}}
if(others.length||k=='duel'){const xs=[P[11].x,P[12].x,...others.flatMap(e=>[e.P[11].x,e.P[12].x])];if(man)man.visible=true;C.position.set((Math.min(...xs)+Math.max(...xs))/2,cal.sy+.3,k=='duel'?4.6:5.6);C.rotation.x=-.05}
if(k=='duel'){hands.forEach(h=>h.visible=true);hud.textContent=others.length?`بازیکن ۱: ${hd[0]} ⚔️ بازیکن ۲: ${hd[1]}`:'بازیکن دوم دیده نمی‌شود'}else if(others.length)hud.textContent+=` | نفرات ${pts.slice(0,others.length+1).join(' / ')}`};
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
const pads=[[-.3,.2],[-.3,-.22],[.3,-.22],[.3,.2]],pc=[0xff3d6e,0xffd34d,0x1fd6c1,0x2aa8ff],drums=pads.map((p,i)=>{const o=mesh(new T.CylinderGeometry(.24,.19,.14,32),mat(pc[i],.5),sets.drum);o.rotation.x=1.2;return o});let notes=[],beat=0,mi=0;
TICK.drum=(dt,now,f)=>{drums.forEach((o,i)=>{o.position.set(cal.x+pads[i][0],cal.sy+pads[i][1],-.1);o.scale.lerp(V3().setScalar(1),.15)});
if(now>beat){beat=now+750/f;const i=Math.random()*4|0,o=ball(.14,mat(pc[i],1),sets.drum);o.i=i;o.z0=-4;o.position.z=-4;notes.push(o)}
for(const o of[...notes]){const d=drums[o.i].position,z=o.z0+=3*f*dt;o.position.set(d.x,d.y,z);
if(Math.abs(z)<.9&&[0,1].some(k=>sp[k]>.7&&Math.hypot(H[k].x-d.x,H[k].y-d.y)<.33)){add();tone([150,220,300,400][o.i],.2,'sine',.5);drums[o.i].scale.setScalar(1.5);burst(o)}else if(z>1){if(++mi%3==0)miss();else combo=0}else continue;
sets.drum.remove(o);notes.splice(notes.indexOf(o),1)}};
const pane=mesh(new T.PlaneGeometry(5,3),new T.MeshStandardMaterial({color:0xff7a1a,transparent:true,opacity:.42,side:T.DoubleSide}),sets.wall);for(const[w,h,x,y]of[[5,.14,0,1.5],[.14,3,-2.5,0],[.14,3,2.5,0]])box8(w,h,.14,gold,x,y,0,pane);
const POSE=[[1,0,1,0],[.4,1,0,1],[1,0,0,1],[.7,-.7,.7,-.7],[1,0,0,-1],[1,.1,.1,1],[0,1,0,1],[0,-1,0,-1],[.7,.7,.7,.7],[1,0,-1,0],[.7,-.7,-.8,-.6],[1,0,-.6,.8],[.7,.7,0,1],[0,-1,1,0],[.7,-.7,1,0]];let wz=-16,pa=0,pb=2,chk=0;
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
if(S6('q')==3)FilesetResolver.forVisionTasks('./lib/wasm').then(f=>HandLandmarker.createFromOptions(f,{baseOptions:{modelAssetPath:'./lib/hand.task',delegate:'GPU'},numHands:1})).then(x=>hl=x).catch(()=>{});
function euro(key,out,x,t,mc=1.2,beta=10,lead=0){let s=FIL.get(key);if(!s||t-s.t>500){FIL.set(key,{x:x.clone(),d:V3(),t});out.copy(x);return}
const dt=Math.max((t-s.t)/1000,.001),a=c=>1/(1+1/(6.283*c*dt));s.t=t;s.d.lerp(x.clone().sub(s.x).divideScalar(dt),a(4));s.x.lerp(x,a(mc+beta*s.d.length()));out.copy(s.x).addScaledVector(s.d,lead)}
function world(r,all,l){if(!l)return;raw9=l;const w=r.worldLandmarks[all.indexOf(l)],t=performance.now();if(!w)return;w.forEach((q,i)=>{VIS[i]=l[i].visibility??1;if(VIS[i]>.4)euro(100+i,WL[i],v.set(-q.x,-q.y,q.z),t,1.2)});hands9();extras.forEach((e,i)=>{const k=all.indexOf(r.landmarks[i+1]);if(k<0)return;e.W??=[...Array(33)].map(V3);r.worldLandmarks[k].forEach((q,j)=>e.W[j].lerp(v.set(-q.x,-q.y,q.z),.6))})}
function hands9(){const every=lq>1?1:3,n=hc++;if(worker||!hl||!lq||n%every)return;const s=(n/every)&1,a=raw9[15+s],b=raw9[13+s];if((a.visibility??0)<.6)return;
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
man.rotation.y=(mir?0:Math.PI)+hy9;man.scale.setScalar(k9);man.position.set(hp9.x,hp9.y-.95*k9,0);
const spine=mid(at,11,12).sub(mid(at,23,24));if(!hips)spine.normalize().add(up);aim('Spine','Neck',spine);
if(bones.Spine1)turn(bones.Spine1,qa.setFromAxisAngle(up,sy9-hy9));
if(see(7)&&see(8))aim('Neck','Head',mid(at,7,8).sub(mid(at,11,12)));
if(bones.Head&&see(0)&&see(7)&&see(8)){const t=man.rotation.y,a=basis(M1,mir?to(8,7):to(7,8),at(0).sub(mid(at,7,8))),b=basis(M2,vec(-Math.cos(t),0,Math.sin(t)),vec(Math.sin(t),-.35,Math.cos(t)));turn(bones.Head,qa.setFromRotationMatrix(a.multiply(b.transpose())))}
[[11,13,15,23,25,27,17,19,31],[12,14,16,24,26,28,18,20,32]].forEach(([a,b,c,d,e,f,g,h,i],side)=>{const s=(side==0)!=mir?'L':'R';
see(a)&&aim(s+'_Clavicle',s+'_UpperArm',at(a).sub(mid(at,11,12)));aim(s+'_UpperArm',s+'_Forearm',see(b)?to(a,b):down);aim(s+'_Forearm',s+'_Hand',see(c)?to(b,c):down);
const fr=performance.now()-fing[side].t<600&&fing[side].p,fd=(x,y)=>{const u=fr[y].clone().sub(fr[x]);u.z*=z;return u},dirH=fr?fd(0,9):see(c)?mid(at,g,h).sub(at(c)):down;
aim(s+'_Hand',s+'_Finger2',dirH);const F1=bones[s+'_Finger1'],F4=bones[s+'_Finger4'];if(F1&&F4&&see(c))twist(bones[s+'_Hand'],F1,F4,dirH.clone().normalize(),fr?fd(17,5):to(g,h));
if(fr)for(let j=0;j<5;j++){const x=1+j*4,n=s+'_Finger'+j;aim(n,n+'1',fd(x,x+1));aim(n+'1',n+'2',fd(x+1,x+2))}
aim(s+'_Thigh',s+'_Calf',see(e)?to(d,e):down);aim(s+'_Calf',s+'_Foot',see(f)?to(e,f):down);if(see(i))aim(s+'_Foot',s+'_Toe0',to(f,i))});
man.updateMatrixWorld(true);['L','R'].forEach((n,j)=>{bones[n+'_Hand']?.getWorldPosition(H[j]);bones[n+'_Forearm']?.getWorldPosition(ja);D[j].subVectors(H[j],ja).normalize()});
face('EyeBlink',now%3500<140?1:0);face('MouthSmile',Math.min(combo/8,1))}
pose=now=>{if(!man||!cur||!got||!cal)return pose0(now);try{retarget(now)}catch(e){console.error(e);pose=pose0}};
G.mirror={n:'🪞 آینه',d:'هر حرکتی بزنی کاراکتر همان را می‌زند؛ برای تمرین و تست',g:'#475569,#0f172a',v:0,every:1e9};TICK.mirror=()=>{};TH.mirror=TH.menu;TIP.mirror='🪞';
const g9=guard;guard=now=>{g9(now);if(cur?.k=='mirror'&&rival)rival.visible=false};
const p9=play;play=(dt,now)=>{p9(dt,now);if(cur?.k=='mirror'&&cal&&man){man.visible=true;hands.forEach(x=>x.visible=false);C.position.set(man.position.x,cal.sy-.3,3.2);C.rotation.x=-.03;hud.textContent='آینه: هر حرکتی بزن'}};
const m9=menu;menu=t=>{m9(t);const c=ui.querySelector('[data-k=mirror]');c?.parentNode.prepend(c)};
const N0={},TH9=new Map,hold9=[0,0,0],rk=V3(),mdir=V3(),prevC=[V3(),V3()];let mana=100,downT=0,fr9=[],next9=0,hist=[[],[]],warn=0,drawT=0,hp2=[100,100],cool9=[0,0,0,0],hit9=[0,0],last9='',n9=0,t9=0,pr=1;
function norm(l,s){if(!l)return l;const h=3.2,w=h*cam.videoWidth/cam.videoHeight,sx=(l[11].x+l[12].x)/2,sy=(l[11].y+l[12].y)/2,yw=(1-sy)*h;
const sw=Math.hypot((l[11].x-l[12].x)*w,(l[11].y-l[12].y)*h)/.42,tl=Math.min(l[23].visibility,l[24].visibility)>.6?Math.hypot((sx-(l[23].x+l[24].x)/2)*w,(sy-(l[23].y+l[24].y)/2)*h)/.55:0,size=Math.max(sw,tl,.2);
s.f??=1/size;s.f+=(1/size-s.f)*.08;s.b??=yw;s.b+=(yw-s.b)*.015;return l.map(q=>({x:.5-((.5-sx)*w+(sx-q.x)*w*s.f)/w,y:1-(1.45+((1-q.y)*h-s.b)*s.f)/h,z:q.z*s.f,visibility:q.visibility}))}
function thrust(W,k,key){const ex=W[11+k].z-W[15+k].z,t=performance.now();let s=TH9.get(key);if(!s){TH9.set(key,s={ex,t,v:0});return 0}if(t-s.t>60){s.v=(ex-s.ex)/((t-s.t)/1000);s.ex=ex;s.t=t}return ex>.22?s.v:0}
function use(c){if(mana<c)return false;mana-=c;return true}
function held(i,c){const t=performance.now();if(!c){hold9[i]=0;return false}hold9[i]||=t;if(t-hold9[i]<450)return false;hold9[i]=t+1500;return true}
function raised(t){if(P[15].y<cal.sy-.35&&P[16].y<cal.sy-.35)downT=t;if(t-downT<1200&&P[15].y>P[0].y&&P[16].y>P[0].y){downT=0;return true}return false}
function grip(){mdir.copy(D[1]).multiplyScalar(.5).add(vec(0,.85,0)).normalize();mine.position.copy(H[1]).addScaledVector(D[1],.09).addScaledVector(mdir,-.1);mine.quaternion.setFromUnitVectors(up,mdir);rk.copy(mine.position).addScaledVector(mdir,.42)}
function paint10(){if(cur?.k!='duel')return bloom.enabled?comp.render():R.render(S,C);const w=innerWidth,h=innerHeight;R.setScissorTest(true);C.aspect=w/(h/2);C.fov=68;C.updateProjectionMatrix();
for(const[y,s]of[[0,1],[h/2,-1]]){R.setViewport(0,y,w,h/2);R.setScissor(0,y,w,h/2);C.position.set(.45*s,1.8,2*s);C.rotation.set(-.18*(s>0?1:-1),s>0?0:Math.PI,0,'YXZ');if(s<0)C.rotation.x=-.18;R.render(S,C)}
R.setScissorTest(false);R.setViewport(0,0,w,h);C.aspect=w/h;C.rotation.set(0,0,0,'XYZ');C.updateProjectionMatrix()}
look=()=>{const c=VIEWS[view()],fov=c?60:100;if(C.fov!=fov){C.fov=fov;C.updateProjectionMatrix()}if(man)man.visible=true;bones.Head?.scale.setScalar(c?1:.001);
if(c){C.position.set(cal.x,cal.sy+c[0],c[1]);C.rotation.set(c[2],0,0)}else{const h=bones.Head?bones.Head.getWorldPosition(V3()):P[0];C.position.set(h.x,h.y+.2,h.z+.6);C.rotation.set(-.45,0,0)}C.position.x+=(Math.random()-.5)*shake*.06};
const el=css=>{const d=document.createElement('div');d.style.cssText='position:fixed;pointer-events:none;'+css;document.body.append(d);return d};
const vign=el('inset:0;opacity:0;background:radial-gradient(#f000 35%,#f00d)'),ui9=el('top:78px;left:15%;width:70%;text-align:center;font-weight:800');
const meter=(p,c,t)=>`${t}<div style="height:14px;margin:3px;border-radius:9px;background:#000a"><div style="height:100%;width:${p|0}%;background:${c};border-radius:9px"></div></div>`;
TICK.box=(dt,now,f)=>{if(now-ko<2000)return;[0,1].forEach(k=>{if(thrust(WL,k,'b'+k)>1.2&&now>cool[k]){cool[k]=now+380;const high=P[15+k].y>cal.hy-.3;if(Math.random()<Math.min(.4,.1*f)){beep(260);say('دفاع کرد');return}
hp-=high?10:6;add();hit9[1]=now;beep(140);spark(fire,high?1.2:.9,vec(cal.x+(k?.1:-.1),high?1.65:1.25,-.55),V3(),.18);say(high?'💥 ۱۰':'👊 ۶')}});
if(hp<=0){ko=now;hp=100;score+=200;atk=null;say('ناک‌اوت!')}if(!atk&&now>next)atk={t:now,k:Math.random()<.5,type:Math.random()*3|0,d:900/f};
if(atk&&now-atk.t>850/f){if([15,16].every(n=>P[n].distanceTo(P[0])<.45)){say('🛡️ گارد!');beep(300)}else if(Math.abs(P[0].x-cal.x)>.2||cal.hy-P[0].y>.18)say('جاخالی!');else{miss();vign.animate([{opacity:1},{opacity:0}],700);say('🥊 مشت خوردی!')}atk=null;next=now+1000+Math.random()*1500/f}};
TICK.duel=(dt,now)=>{const e=on()[0];if(!e?.W)return;const F=[{P,W:WL},{P:e.P,W:e.W}];e.bx??=(e.P[11].x+e.P[12].x)/2;
F.forEach((a,i)=>[0,1].forEach(k=>{const v9=thrust(a.W,k,'d'+i+k),j=i*2+k;if(v9<1.2||now<cool9[j])return;cool9[j]=now+450;const d=F[1-i];if(Math.abs((d.P[11].x+d.P[12].x)/2-(i?cal.x:e.bx))>.22){beep(500);return}
const blk=[15,16].every(n=>d.P[n].distanceTo(d.P[0])<.45);hp2[1-i]-=blk?2:8;hit9[1-i]=now;beep(blk?300:130);spark(fire,blk?.5:1.1,vec(0,1.65,i?.4:-.4),V3(),.18)}));
if(hp2[0]<=0||hp2[1]<=0)menu(`🏆 برنده: بازیکن ${hp2[1]<=0?'۱ (پایین)':'۲ (بالا)'}`)};
Object.assign(G.fruit,{v:0,every:1e9,d:'دست‌هایت تیغ‌اند؛ سریع بکش تا میوه ببُرد، به بمب نزن'});
TICK.fruit=(dt,now,f)=>{const cs=[15,16].map(i=>vec((P[i].x-cal.x)*1.6,1.4+(P[i].y-cal.sy)*1.6,0));
if(now>next9){next9=now+1100/f;for(let j=0;j<(Math.random()<.4?2:1);j++){const bomb=Math.random()<.14,o=fruit13(bomb);o.bomb=bomb;o.position.set(Math.random()-.5,-.15,0);o.u=vec(-o.position.x*Math.random(),4.5+Math.random()*.7,0);fr9.push(o)}}
for(const o of[...fr9]){o.u.y-=5.3*dt;o.position.addScaledVector(o.u,dt);o.rotation.x+=dt*3;
const cut=cs.some((c,k)=>{const a=prevC[k],ab=c.clone().sub(a),t=T.MathUtils.clamp(o.position.clone().sub(a).dot(ab)/(ab.lengthSq()||1),0,1);return ab.length()>.035&&a.clone().addScaledVector(ab,t).distanceTo(o.position)<.22&&!!cut13.copy(ab)});
if(cut){if(o.bomb){miss();say('بمب!');burst(o)}else{add();beep(700);slice13(o,cut13)}}else if(o.position.y<-.3&&o.u.y<0){if(!o.bomb)miss()}else continue;S.remove(o);fr9.splice(fr9.indexOf(o),1)}
cs.forEach((c,k)=>{knife13(c,prevC[k],k);prevC[k].copy(c);H[k].copy(c);D[k].set(0,1,0)})};
TICK.kick=(dt,now,f)=>{const p=fb.position;if(!bv.z){if(!wind){p.set(cal.x+.15,.19,-.45);fb.visible=true;done=0;wind=now+1200;hist=[[],[]]}kx=Math.sin(now/600*f)*1.6;
if(VIS[27]<.6&&VIS[28]<.6){if(now>warn){warn=now+2500;say('پاهایت را در تصویر بیاور')}return}
[27,28].forEach((i,k)=>{const h=hist[k];h.push([now,P[i].clone()]);while(now-h[0][0]>250)h.shift();const m=P[i].clone().sub(h[0][1]);if(now>wind&&!bv.z&&VIS[i]>.6&&m.length()>.45){bv.set(T.MathUtils.clamp(m.x*4,-3.2,3.2),3.2+T.MathUtils.clamp(m.y,0,1.2),-11);beep(120)}});return}
bv.y-=4*dt;p.addScaledVector(bv,dt);fb.rotation.x-=dt*14;kx+=T.MathUtils.clamp(p.x-kx,-dt*1.2*f,dt*1.2*f);
if(!done&&p.z<=-7.8&&Math.abs(Math.abs(p.x)-2.5)<.2){done=1;bv.set(-bv.x,2,6);say('تیرک!');beep(900)}else if(!done&&p.z<=-7.8){done=1;if(Math.abs(p.x)<2.5&&p.y<2.4&&!(Math.abs(p.x-kx)<.6&&p.y<2)){add();score+=50;say('گـــل!')}else{miss();say('گرفت!')}bv.set(bv.x*.3,0,3)}if(done&&p.z>-6){bv.set(0,0,0);wind=0}};
TICK.water=(dt,now,f)=>{wx=cal.x;gun.visible=true;gun.position.set(cal.x,1.25,-2.9);
if(now>wt+1900/f){if(!wet)add();wt=now;wet=0;const high=Math.random()<.65;tg.set(cal.x+(Math.random()<.5?-.11:.11),high?cal.hy:cal.sy,0)}gun.lookAt(tg);
if(now-wt>450&&now-wt<950){const s=sprite(blue,.14);s.position.set(cal.x,1.25,-2.6);s.u=tg.clone().sub(s.position).multiplyScalar(1.5*f);drops.push(s)}};
const bow9=new T.Group;S.add(bow9);mesh(new T.TorusGeometry(.36,.022,8,32,Math.PI),mat(0xb5773a,.3),bow9).rotation.z=-Math.PI/2;mesh(new T.CylinderGeometry(.005,.005,.72,6),mat(0xffffff,.6),bow9);const nock=mesh(new T.CylinderGeometry(.012,.012,.75,8),mat(0xffd34d,.6),bow9);nock.rotation.z=Math.PI/2;nock.position.x=.22;bow9.rotation.y=Math.PI/2;bow9.visible=false;
G.bow.d='دست چپ کمان را کنار بگیرد و دست راست کنار صورت بماند؛ با دست چپ نشانه بگیر';
TICK.bow=(dt,now,f)=>{targets.forEach((g,i)=>g.position.x=cal.x+g.x0*.6+Math.sin(now/1100*f+i*2)*.4);
if(shot){shot.t+=dt*2.6;dart.position.lerpVectors(shot.from,shot.to,Math.min(shot.t,1));if(shot.t>=1){const gap=g=>Math.hypot(g.position.x-shot.to.x,g.position.y-shot.to.y),hit=targets.find(g=>gap(g)<.75);if(hit){add();score+=gap(hit)<.2?50:10;burst({position:shot.to,material:gold});say(gap(hit)<.2?'وسط هدف!':'خورد!')}else miss();shot=null;dart.visible=false}return}
const a=P[15],to=vec(cal.x+(a.x-cal.x+.4)*3,1.8+(a.y-cal.sy)*3,-11),near=targets.reduce((x,g)=>g.position.distanceTo(to)<x.position.distanceTo(to)?g:x);if(near.position.distanceTo(to)<1.2){to.lerp(near.position,.75);to.z=-11}aimRing.position.copy(to);
drawT=a.y>cal.sy-.45&&(a.distanceTo(P[16])>.5||P[16].distanceTo(P[0])<.45)?drawT+dt:Math.max(0,drawT-dt*2);aimRing.scale.setScalar(2.2-Math.min(drawT/.8,1)*1.3);
if(drawT>=.8){drawT=0;const from=H[0].clone();shot={t:0,from,to};dart.visible=true;dart.quaternion.setFromUnitVectors(up,to.clone().sub(from).normalize());beep(700)}};
G.duel.d='هر دو کنار هم رو به دوربین بایستید؛ بالا و پایین صفحه مال یک نفر است';G.magic.d='دست‌ها نزدیک و باز: آتش | مشت رو به جلو: تیر | دست‌ها پایین بعد بالا: صاعقه | یک دست بالا: یخ | ضربدر: سپر | دست‌ها باز به دو طرف: شهاب';
const s10=spawn;spawn=()=>{const n=list.length;s10();const o=list[n];if(o&&cur.k=='magic'&&Math.random()<.18){o.material.transparent=true;o.material.opacity=.5;o.material.color.set(0x66ffdd);o.zig=1+Math.random()*6;o.position.y+=.45}};
const g10=guard;guard=now=>{g10(now);bow9.visible=cur?.k=='bow';if(bow9.visible)bow9.position.copy(H[0]);
if(cur?.k=='box'&&rival){const w=Math.max(0,1-(now-hit9[1])/300);if(atk&&now-atk.t>550)rival.position.z=-.5;rival.position.z-=w*.2;rival.rotation.x-=w*.18;rival.traverse(o=>o.material?.emissive?.setRGB(w*.6,0,0))}
if(cur?.k=='duel')on().forEach(e=>{if(!e.W)return;const m=man,b=bones;man=e.man;bones=e.bones;e.rest.forEach(([o,q])=>o.quaternion.copy(q));const mx=(e.P[11].x+e.P[12].x)/2;e.bx??=mx;e.bx+=(mx-e.bx)*.01;man.rotation.set(0,0,0);man.scale.setScalar(1);man.position.set(e.bx-mx,0,-.55);
const at=i=>vec(-e.W[i].x,e.W[i].y,-e.W[i].z),to=(a,c)=>at(c).sub(at(a));aim('Spine','Neck',to(23,11).add(to(24,12)));for(const[s,a,c,d]of[['L',11,13,15],['R',12,14,16]]){aim(s+'_UpperArm',s+'_Forearm',to(a,c));aim(s+'_Forearm',s+'_Hand',to(c,d))}man=m;bones=b})};
const p10=play;play=(dt,now)=>{p10(dt,now);mana=Math.min(100,mana+9*dt);if(!cur||!cal)return;const k=cur.k;
if(k=='duel'&&man){man.visible=true;bones.Head?.scale.setScalar(1);man.position.x=(P[11].x+P[12].x)/2-cal.x;man.position.z=.55}
if(k=='fruit'||k=='drum'){const fr=k=='fruit';if(man)man.visible=false;C.fov=65;C.updateProjectionMatrix();C.position.set(fr?0:cal.x,fr?1.35:cal.sy+.45,fr?3.1:2.4);C.rotation.set(fr?0:-.3,0,0);if(!fr)hands.forEach((h,i)=>{h.visible=true;h.position.copy(H[i])})}
if(k=='magic'&&held(2,P[15].x<P[11].x-.3&&P[16].x>P[12].x+.3&&Math.abs(P[15].y-cal.sy)<.25&&Math.abs(P[16].y-cal.sy)<.25)&&use(35)){say('☄️ شهاب!');for(const o of[...list]){spark(fire,2.5,o.position,V3(),.4);add();o.hp=0;burst(o);kill(o)}}
const h=k=='magic'?meter(mana,'#22e36a','مانا'):k=='box'?meter(Math.max(hp,0),'#ff3355','حریف'):k=='duel'?meter(Math.max(hp2[1],0),'#ff3355','بازیکن ۲')+meter(Math.max(hp2[0],0),'#2aa8ff','بازیکن ۱'):'';if(h!=last9)ui9.innerHTML=last9=h;
if(k=='duel')hud.textContent=on().length?'دوئل':'بازیکن دوم دیده نمی‌شود'};
const m10=menu;menu=t=>{m10(t);C.fov=60;C.updateProjectionMatrix();C.rotation.set(0,0,0);ui9.innerHTML=last9='';bow9.visible=false;fr9.forEach(o=>S.remove(o));fr9=[];bones.Head?.scale.setScalar(1);mana=100;hp2=[100,100]};
const f10=frame;frame=now=>{n9++;if(now-t9>1000){const fps=n9*1000/(now-t9);n9=0;t9=now;if(cur&&!S6('q')){if(fps<42&&pr>.55){pr-=.15;R.setPixelRatio(pr)}else if(fps>56&&pr<1.2){pr+=.1;R.setPixelRatio(pr)}if(fps<30&&lq){setQ(0);pr=.7}}}f10(now)};
let okT=0,ghT=0,hand11=0,stam=100,climbed=0,height=0,rock=null,rockT=0,last11='';
const gh=document.createElement('div');gh.style.cssText='position:fixed;inset:0;display:none;flex-direction:column;justify-content:center;align-items:center;background:#040818ee;pointer-events:none;z-index:2';
gh.innerHTML='<canvas style="width:100%;height:56vh;object-fit:contain"></canvas><p style="font-size:23px;font-weight:900;margin:12px;text-align:center"></p><div style="width:70%;height:12px;background:#fff2;border-radius:9px"><i style="display:block;height:100%;background:#22e36a;border-radius:9px"></i></div>';
document.body.append(gh);hud.style.zIndex=3;const gcv=gh.querySelector('canvas'),gmsg=gh.querySelector('p'),gbar=gh.querySelector('i');
function paint11(spots,full,ok){const x=gcv.getContext('2d'),w9=cam.videoWidth,h9=cam.videoHeight;if(!w9)return;if(gcv.width!=w9){gcv.width=w9;gcv.height=h9}
x.save();x.translate(w9,0);x.scale(-1,1);x.globalAlpha=.4;x.drawImage(cam,0,0,w9,h9);x.restore();x.lineCap=x.lineJoin='round';
for(const l of[raw9,...extras.map(e=>e.on&&e.raw)].slice(0,spots.length)){if(!l||!seen)continue;const p=i=>[(1-l[i].x)*w9,l[i].y*h9],bw=Math.abs(l[11].x-l[12].x)*w9;
x.strokeStyle=x.fillStyle=x.shadowColor=ok?'rgba(80,255,140,.6)':'rgba(130,215,255,.55)';x.shadowBlur=6;
const path=ids=>{x.beginPath();ids.forEach((i,j)=>x[j?'lineTo':'moveTo'](...p(i)))};for(const[k,ids]of[[.3,[11,13,15]],[.3,[12,14,16]],[.4,[23,25,27]],[.4,[24,26,28]]]){x.lineWidth=bw*k;path(ids);x.stroke()}
path([11,12,24,23]);x.fill();x.beginPath();x.arc(...p(0),bw*.32,0,7);x.fill()}
x.shadowBlur=10;x.strokeStyle=x.shadowColor=ok?'#22e36a':'#ffffff';x.lineWidth=5;x.setLineDash([14,10]);
for(const[cx,sy,hw,hy]of spots){const X=cx*w9,Y=sy*h9,w=hw*w9,B=hy*h9;x.beginPath();x.arc(X,Y-w*1.05,w*.6,0,7);x.stroke();x.beginPath();x.moveTo(X-w*1.6,B);x.lineTo(X-w,Y);x.lineTo(X+w,Y);x.lineTo(X+w*1.6,B);x.moveTo(X-w*.9,Y+w*.3);x.lineTo(X-w*.7,B);x.lineTo(X+w*.7,B);x.lineTo(X+w*.9,Y+w*.3);
if(full){x.moveTo(X-w*.5,B);x.lineTo(X-w*.6,h9*.93);x.moveTo(X+w*.5,B);x.lineTo(X+w*.6,h9*.93)}x.stroke()}x.setLineDash([]);x.shadowBlur=0}
function ready(dt){if(cur.k=='mirror')return true;const full=/kick|goal|city/.test(cur.k),n=cur.k=='duel'?2:nP(),spots=(n==1?[.5]:n==2?[.28,.72]:[.18,.5,.82]).map(c=>[c,full?.28:.38,n>1?.075:full?.085:.12,full?.52:.72]);
ghT+=dt;let msg='';const ls=[raw9,...extras.map(e=>e.on&&e.raw)];
const all=spots.every(([cx,sy,hw],i)=>{const l=ls[i],no=t=>{msg=(n>1?`بازیکن ${i+1}: `:'')+t;return false};
if(!seen||!l||l[11].visibility<.5||l[12].visibility<.5)return no('جلوی دوربین بایست');
const mx=1-(l[11].x+l[12].x)/2,my=(l[11].y+l[12].y)/2,r=Math.abs(l[11].x-l[12].x)/(hw*2);
if(r>1.4)return no('کمی عقب‌تر برو');if(r<.65)return no('کمی جلوتر بیا');if(mx>cx+.09)return no('کمی برو سمت چپ');if(mx<cx-.09)return no('کمی برو سمت راست');
if(my>sy+.13)return no('گوشی را کمی رو به پایین بگیر');if(my<sy-.13)return no('گوشی را کمی رو به بالا بگیر');
return full&&(l[27].visibility<.5||l[28].visibility<.5)?no('پاهایت هم باید دیده شود'):true});
const ok=all||(ghT>25&&seen);if(ok&&!okT){delete N0.f;delete N0.b}okT=ok?okT+dt:0;
if(okT>1.5){gh.style.display='none';beep(880);return true}
gh.style.display='flex';if(n12^=1)paint11(spots,full,ok);gmsg.textContent=ok?'عالی! همین‌جا بی‌حرکت بمان':msg;gbar.style.width=Math.min(100,okT/.015)+'%';hud.textContent='';return false}
G.climb={n:'🧗 صخره‌نورد',d:'دست هم‌رنگ را به گیره برسان تا بالا بروی؛ از سنگِ در حال سقوط کنار برو',g:'#b45309,#1c1917',v:0,every:1e9};TH.climb=[sky1,'asphalt_02'];TIP.climb='🧗';
const cliff=new T.Group;S.add(cliff);cliff.visible=false;mesh(new T.PlaneGeometry(9,14),mat(0x5c4433),cliff).position.set(0,4,-.75);
const rockG=new T.DodecahedronGeometry(.22),rockM=new T.MeshStandardMaterial({color:0x8a6a52,roughness:.95,flatShading:true});
const stones=[...Array(90)].map(()=>{const o=mesh(rockG,rockM,cliff);o.position.set(Math.random()*8-4,Math.random()*9,-.78);o.scale.set(.5+Math.random()*1.5,.4+Math.random(),.5);o.rotation.set(Math.random()*6,Math.random()*6,Math.random()*6);return o});
const grips=cols.map(c=>mesh(new T.TorusGeometry(.13,.05,12,24),mat(c,1.5),cliff));
function newHold(){grips[1-hand11].visible=false;const o=grips[hand11];o.visible=true;o.position.set(cal.x+(hand11?1:-1)*(.22+Math.random()*.3),cal.sy+.38+Math.random()*.25,-.5)}
TICK.climb=(dt,now,f)=>{if(!rockT){rockT=now+4000;hand11=0;stam=100;height=0;climbed=0;newHold()}
stam-=dt*8*f;const o=grips[hand11];
if(climbed<=0&&Math.hypot(H[hand11].x-o.position.x,H[hand11].y-o.position.y)<.26){add();beep(500+height*8);stam=Math.min(100,stam+22);height++;climbed=.55;hand11=1-hand11}
if(climbed>0){const s=Math.min(climbed,dt*1.6);climbed-=s;grips[1-hand11].position.y-=s;for(const q of stones){q.position.y-=s;if(q.position.y<-.5)q.position.y+=9}if(climbed<=0)newHold()}
if(stam<=0){miss();say('نفست برید!');stam=60}
if(!rock&&now>rockT){rock=mesh(rockG,rockM,cliff);rock.position.set(P[0].x,cal.hy+2.6,-.15);say('⚠️ سنگ!')}
if(rock){rock.position.y-=2.6*f*dt;rock.rotation.x+=dt*5;const hit=Math.hypot(rock.position.x-P[0].x,rock.position.y-P[0].y)<.28;if(hit)miss();if(hit||rock.position.y<0){cliff.remove(rock);rock=null;rockT=now+(3000+Math.random()*2000)/f}}};
const g11=guard;guard=now=>{g11(now);cliff.visible=cur?.k=='climb';if(cliff.visible&&rival)rival.visible=false};
const p11=play;play=(dt,now)=>{p11(dt,now);if(cur?.k!='climb'||!cal)return;const h=meter(Math.max(stam,0),'#f59e0b',`نفس | ارتفاع ${height} متر`);if(h!=last11)ui9.innerHTML=last11=h};
const m11=menu;menu=t=>{m11(t);gh.style.display='none';cliff.visible=false;last11=''};
const c11=ui.onclick;ui.onclick=e=>{if(e.target.closest('button')?.dataset.k){okT=ghT=rockT=climbed=0;if(rock){cliff.remove(rock);rock=null}}return c11(e)};
let n12=0,marks=[],react=null,roll=0,koC=0;const prevW=[V3(),V3()],wT12=[0,0],pv=[V3(),V3()];
function wristVel(k){const t=FIL.get(115+k)?.t??0;if(t-wT12[k]>50){pv[k].copy(WL[15+k]).sub(prevW[k]).divideScalar((t-wT12[k])/1000);prevW[k].copy(WL[15+k]);wT12[k]=t}return pv[k]}
function punchType(k){const u=wristVel(k);if(P[15+k].y<cal.sy-.45)return;if(u.z<-.9)return'jab';if(u.y>1.3)return'upper';if((k?-u.x:u.x)>1.5)return'hook'}
function thud(){if(!ac)return;tone(140,.16,'sine',.7);tone(75,.09,'square',.2)}
const bruise=new T.SpriteMaterial({map:glowTex,color:0x8a0018,transparent:true,opacity:.85,depthWrite:false});
function mark(side,body){const b=body?rb.Spine1:rb.Head;if(!b)return;const p=b.getWorldPosition(V3()).add(body?vec(side*.09,.08,.17):vec(side*.055,.07,.125)),s=new T.Sprite(bruise);b.add(s);s.position.copy(b.worldToLocal(p));s.scale.setScalar(body?.14:.085);marks.push(s);if(marks.length>16)marks.shift().removeFromParent()}
TICK.box=(dt,now,f)=>{if(now-ko<2500)return;[0,1].forEach(k=>{const type=punchType(k);if(!type||now<cool[k])return;cool[k]=now+330;
const side=k?1:-1,body=type!='upper'&&P[15+k].y<cal.sy-.15,at=vec((rival?.position.x??cal.x)+side*.08,body?1.25:1.66,-.6);
if(Math.random()<Math.max(0,Math.min(.35,(f-.7)*.3))){beep(260);say('دفاع کرد');spark(blue,.5,at,V3(),.15);return}
const dmg=type=='jab'?8:11;hp-=body?dmg-2:dmg;add();hitSpring(type,side,body,dmg);mark(side,body);thud();spark(fire,.75,at,V3(),.13);
for(let i=0;i<12;i++)spark(blue,.035+Math.random()*.035,at,vec(-side*(.4+Math.random()*2),Math.random()*2.2,Math.random()),.4);
say(body?'💥 بدن!':type=='hook'?'💥 هوک!':type=='upper'?'💥 آپرکات!':'👊 مستقیم!')});
if(hp<=0){ko=now;hp=100;score+=200;atk=null;say('ناک‌اوت!')}
if(!atk&&now>next)atk={t:now,k:Math.random()<.5,type:Math.random()*3|0,d:900/f};
if(atk&&now-atk.t>atk.d){const side=atk.k?-1:1;
if([15,16].every(n=>P[n].distanceTo(P[0])<.48)){say('🛡️ گارد!');thud();shake=.3}else if(Math.abs(P[0].x-cal.x)>.18||cal.hy-P[0].y>.16)say('جاخالی!');
else{miss();thud();roll=side*.16;vign.style.background=`radial-gradient(circle at ${side<0?0:100}% 40%,#e00f,#f000 70%)`;vign.animate([{opacity:1},{opacity:0}],900);say('🥊 مشت خوردی!')}rec={k:atk.k,type:atk.type,t:now};atk=null;next=now+1400+Math.random()*1400/f}};
const g12=guard;guard=now=>{g12(now);if(ko&&now-ko>2000&&koC!=ko){koC=ko;marks.forEach(s=>s.removeFromParent());marks=[]}
if(cur?.k!='box'||!rival||!react)return;const e=1-(now-react.t)/450;if(e<=0){react=null;return}
const s=react.side,q=new T.Quaternion,eu=new T.Euler,rot=(b,x,y,z)=>b&&turn(b,q.setFromEuler(eu.set(x*e,y*e,z*e)));
if(react.body){rot(rb.Spine1,.55,0,0);rot(rb.Head,.25,0,0);rival.position.z-=.12*e}else if(react.type=='hook'){rot(rb.Spine1,0,-s*.3,s*.18);rot(rb.Head,-.15,-s*1.1,s*.55)}
else if(react.type=='upper'){rot(rb.Spine1,-.2,0,0);rot(rb.Head,-.9,0,s*.15);rival.position.z-=.1*e}else{rot(rb.Spine1,-.2,-s*.15,0);rot(rb.Head,-.6,-s*.4,s*.2);rival.position.z-=.18*e}};
function smooth(){const t=performance.now();for(const[k,s]of FIL){const a=t-s.t;if(a<150)(k<100?P[k]:WL[k-100]).copy(s.x).addScaledVector(s.d,Math.min(a/1000+.055,.1)*Math.min(1,s.d.length()))}}
const pose12=pose;pose=now=>{smooth();pose12(now)};
const flesh=new T.MeshStandardMaterial({color:0xc98d66,roughness:.6}),sleeve=new T.MeshStandardMaterial({color:0x1d2740,roughness:.8}),cap=(r,l,m,g)=>mesh(new T.CapsuleGeometry(r,l,6,12),m,g);
const vr=[0,1].map(k=>{const g=new T.Group;S.add(g);cap(.042,.06,flesh,g);for(let i=0;i<4;i++){const o=cap(.013,.07,flesh,g);o.position.set((i-1.5)*.029,.1,-.01);o.rotation.x=-.3}const th=cap(.016,.045,flesh,g);th.position.set((k?-1:1)*.058,.02,-.02);th.rotation.z=(k?1:-1)*.8;cap(.038,.26,sleeve,g).position.y=-.23;g.visible=false;return g});
const look12=look;look=()=>{vr.forEach(g=>g.visible=false);if(view()!=3)return look12();{const F=[100,112,122][+(localStorage.fv??1)];if(C.fov!=F){C.fov=F;C.updateProjectionMatrix()}}if(man)man.visible=false;
const ear=WL[8].clone().sub(WL[7]),yaw=T.MathUtils.clamp(Math.atan2(-ear.z,ear.x)*.6,-.45,.45);C.position.set(P[0].x,P[0].y+.2,[1,1.45,1.85][+(localStorage.fv??1)]);C.rotation.set(-.2+T.MathUtils.clamp((WL[0].y-(WL[7].y+WL[8].y)/2+.03)*2.5,-.35,.25),yaw,T.MathUtils.clamp(Math.atan2(ear.y,ear.x)*.5,-.3,.3),'YXZ');
vr.forEach((g,k)=>{const u=vec(D[k].x,D[k].y,D[k].z*.3-.4).normalize(),p=vec(H[k].x,H[k].y,0);g.visible=cur.k!='box';g.position.copy(p);g.quaternion.setFromUnitVectors(up,u);hands[k].position.copy(p);if(cur.k=='box')hands[k].visible=true;bone(sabers[k],p,p.clone().add(u))})};
const chips=document.createElement('div');chips.style.cssText='display:flex;gap:6px;pointer-events:auto;margin-top:12px';
['نزدیک','دور','از بالا','اول‌شخص'].forEach((n,i)=>{const b=document.createElement('button');b.textContent=n;b.style.cssText='border:1px solid #fff6;border-radius:99px;padding:10px 13px';b.onclick=()=>{if(cur)localStorage['c'+cur.k]=i};chips.append(b)});gh.append(chips);
const exitB=document.createElement('button');exitB.textContent='✕';exitB.style.cssText='position:fixed;top:34px;right:10px;z-index:5;font-size:24px;background:#000a;border:0;border-radius:14px;padding:8px 14px;display:none';document.body.append(exitB);exitB.onclick=()=>menu();cb.style.zIndex=5;
const p12=play;play=(dt,now)=>{p12(dt,now);if(!cur)return;const fixed=/fruit|drum|mirror|duel/.test(cur.k);if(fixed)vr.forEach(g=>g.visible=false);cb.style.display=fixed?'none':'';
if(gh.style.display!='none'){chips.style.display=fixed?'none':'flex';[...chips.children].forEach((b,i)=>b.style.background=i==view()?'#12a594':'#ffffff18')}C.rotation.z+=roll;roll*=.9};
const m12=menu;menu=t=>{m12(t);exitB.style.display='none';vr.forEach(g=>g.visible=false);C.rotation.z=roll=0;marks.forEach(s=>s.removeFromParent());marks=[];react=null};
const c12=ui.onclick;ui.onclick=e=>{if(e.target.closest('button')?.dataset.k)exitB.style.display='';return c12(e)};
const cut13=V3(),prevH=[V3(),V3()],vel13=[V3(),V3()],std=(o)=>new T.MeshStandardMaterial(o),juice=new Map,jm=c=>juice.get(c)||juice.set(c,gm(c)).get(c);
const tex13=(fn,w=128,h=128)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
const peel=(c,stripe)=>tex13((x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);if(stripe){x.fillStyle=stripe;for(let i=0;i<w;i+=16)x.fillRect(i+Math.random()*3,0,6,h)}for(let i=0;i<600;i++){x.fillStyle=Math.random()<.5?'#fff3':'#0002';x.fillRect(Math.random()*w,Math.random()*h,2,2)}});
const kinds=[[peel('#2f8f2f','#0f4d16'),0xe8304a,.21],[peel('#ff8c00'),0xffa630,.17],[peel('#d7102b'),0xfff1d0,.16],[peel('#ffd60a'),0xfff27a,.15],[peel('#7a5230'),0x8bd644,.15]].map(([map,c,r])=>({m:new T.MeshPhysicalMaterial({map,roughness:.32,clearcoat:.9}),f:std({color:c,roughness:.45,side:T.DoubleSide}),r}));
function fruit13(bomb){if(bomb){const o=ball(.15,std({color:0x151515,metalness:.8,roughness:.25}));mesh(new T.CylinderGeometry(.015,.015,.1,8),mat(0xff7700,3),o).position.y=.18;return o}const k=kinds[Math.random()*kinds.length|0],o=ball(k.r,k.m);o.k13=k;mesh(new T.CylinderGeometry(.008,.013,.07,6),mat(0x5b3a1e),o).position.y=k.r;return o}
function slice13(o,dir){const m=dir||vel13[o.k??0],ang=Math.atan2(m.y,m.x),n=vec(-Math.sin(ang),Math.cos(ang),0),k=o.k13;
for(const s of[-1,1]){const h=new T.Group;S.add(h);h.position.copy(o.position);h.rotation.z=ang;
if(k){const half=mesh(new T.SphereGeometry(k.r,28,14,0,Math.PI*2,0,Math.PI/2),k.m,h);if(s<0)half.rotation.x=Math.PI;mesh(new T.CircleGeometry(k.r*.98,28),k.f,h).rotation.x=Math.PI/2}else{mesh(new T.BoxGeometry(.38,.19,.38),o.material,h).position.y=s*.095;mesh(new T.PlaneGeometry(.38,.38),mat(0xffffff,2.5),h).rotation.x=Math.PI/2}
h.u=n.multiplyScalar(1).clone().multiplyScalar(s*1.4).add(vec(m.x*3,1.2,0));h.life=.9;h.spin=s*6;fx.push(h)}
for(let i=0;i<12;i++)spark(jm(k?k.f.color.getHex():0xffffff),.04+Math.random()*.05,o.position,vec(Math.random()*3-1.5,Math.random()*3,Math.random()-.5),.45)}
const steel=std({color:0xe8eef5,metalness:1,roughness:.12});
const knives=[0,1].map(k=>{const g=new T.Group;S.add(g);g.visible=false;mesh(new T.BoxGeometry(.04,.34,.008),steel,g).position.y=.2;mesh(new T.ConeGeometry(.022,.08,4),steel,g).position.y=.41;mesh(new T.BoxGeometry(.1,.022,.035),mat(cols[k],1),g).position.y=.025;mesh(new T.CylinderGeometry(.022,.022,.12,12),mat(0x222222),g).position.y=-.05;return g});
function knife13(c,prev,k){const g=knives[k],m=c.clone().sub(prev);g.visible=true;g.position.copy(c);if(m.length()>.02)g.quaternion.slerp(new T.Quaternion().setFromUnitVectors(up,m.normalize()),.5)}
sabers.forEach((o,k)=>{o.material=mat(0xffffff,3);mesh(new T.CylinderGeometry(.075,.075,1.02,16),new T.MeshBasicMaterial({color:cols[k],transparent:true,opacity:.38,blending:T.AdditiveBlending,depthWrite:false}),o);mesh(new T.CylinderGeometry(.045,.045,.2,20),std({color:0x99a0aa,metalness:1,roughness:.25}),o).position.y=-.55;mesh(new T.CylinderGeometry(.052,.052,.035,20),mat(cols[k],1.5),o).position.y=-.46});
const s13=spawn;spawn=()=>{const n=list.length;s13();const o=list[n];if(!o||cur.k!='dodge')return;const{width:w,height:h}=o.geometry.parameters;o.material=new T.MeshBasicMaterial({color:0xff0033,transparent:true,opacity:.07,depthWrite:false});const rows=Math.max(2,Math.round(h/.4));
for(let i=0;i<rows;i++){const b=mesh(new T.CylinderGeometry(.013,.013,w,6),mat(0xff1144,3.5),o);b.rotation.z=Math.PI/2;b.position.y=-h/2+(i+.5)*h/rows}for(const x of[-w/2,w/2])mesh(new T.BoxGeometry(.09,h,.09),std({color:0x39414f,metalness:1,roughness:.3}),o).position.x=x};
const strings=[0,1].map(()=>mesh(new T.CylinderGeometry(.004,.004,1,6),mat(0xffffff,.8))),shaft=mesh(new T.CylinderGeometry(.011,.011,1,8),mat(0xd9b26f,.4));[...strings,shaft].forEach(o=>o.visible=false);
let armed=0;const anchor=V3(),bowSide=()=>localStorage.bh=='1'?1:0;
G.bow.d='مثل کشیدن کمان بایست: دست کمان را به پهلو دراز کن و دست تیر را کنار صورت ببر، بعد دست تیر را سریع رها کن';
TICK.bow=(dt,now,f)=>{targets.forEach((g,i)=>g.position.x=cal.x+g.x0*.6+Math.sin(now/1100*f+i*2)*.4);const b=bowSide(),bh=P[15+b],dh=P[16-b];
if(shot){armed=0;shot.t+=dt*2.8;dart.position.lerpVectors(shot.from,shot.to,Math.min(shot.t,1));if(shot.t>=1){const gap=g=>Math.hypot(g.position.x-shot.to.x,g.position.y-shot.to.y),hit=targets.find(g=>gap(g)<.75);if(hit){add();score+=gap(hit)<.2?50:10;burst({position:shot.to,material:gold});say(gap(hit)<.2?'وسط هدف!':'خورد!')}else miss();shot=null;dart.visible=false}return}
const to=vec(cal.x+(bh.x-cal.x-(b?.5:-.5))*4,1.8+(bh.y-cal.sy)*3.5,-11),near=targets.reduce((x,g)=>g.position.distanceTo(to)<x.position.distanceTo(to)?g:x);if(near.position.distanceTo(to)<1.2){to.lerp(near.position,.7);to.z=-11}aimRing.position.copy(to);
if(!armed&&bh.y>cal.sy-.4&&bh.distanceTo(dh)>.42&&dh.distanceTo(P[0])<.42){armed=now;anchor.copy(dh);beep(300)}
if(armed){const moved=dh.distanceTo(anchor);if(moved<.09)anchor.lerp(dh,.1);if(moved>.2){if(now-armed>350){const from=H[b].clone();shot={t:0,from,to};dart.visible=true;dart.quaternion.setFromUnitVectors(up,to.clone().sub(from).normalize());beep(700);thud()}armed=0}else if(bh.y<cal.sy-.6)armed=0}
aimRing.scale.setScalar(2.2-(armed?Math.min((now-armed)/700,1)*1.3:0))};
const mt=new T.Group;S.add(mt);mt.visible=false;const rockMat=std({vertexColors:true,roughness:.95,flatShading:true});
const walls=[4,16].map(y=>{const g=new T.PlaneGeometry(10,12,64,80),p=g.attributes.position,c=[],tc=new T.Color;for(let i=0;i<p.count;i++){const u=p.getX(i),w=p.getY(i),n=Math.sin(u*1.7)*Math.cos(w*2.1)*.11+Math.sin(u*5.3+w*3.1)*.045+Math.random()*.07;p.setZ(i,n);tc.setHSL(.07,.24,.24+n*.6+Math.random()*.05);c.push(tc.r,tc.g,tc.b)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();const o=mesh(g,rockMat,mt);o.position.set(0,y,-.68);return o});
const holes=[...Array(16)].map(()=>{const g=new T.Group;mt.add(g);mesh(new T.DodecahedronGeometry(.09),new T.MeshBasicMaterial({color:0x070402}),g).scale.set(1.7,.6,.5);const lip=mesh(new T.DodecahedronGeometry(.08),std({color:0xa08366,roughness:.9,flatShading:true}),g);lip.scale.set(2,.35,.9);lip.position.y=-.07;return g});
const place=(g,y)=>g.position.set(cal.x+(Math.random()-.5)*1.2,y,-.45);let grab=[null,null],slide=0,started=0,stam13=100,meters=0,got13=3,last13='';const lastY=[0,0];
G.climb.d='دستت را روی شکاف کوه بگذار و پایین بکش تا بالا بروی؛ بعد دست دیگر را بالاتر بگیر';
TICK.climb=(dt,now,f)=>{if(!started){started=1;meters=0;got13=3;stam13=100;holes.forEach((g,i)=>place(g,cal.sy-.2+i*.2+Math.random()*.1))}let pull=0;
[0,1].forEach(k=>{const h=H[k],o=grab[k];if(o){const dy=h.y-lastY[k];if(dy<0)pull=Math.max(pull,-dy*1.4);if(dy>.05||Math.abs(h.x-o.position.x)>.3)grab[k]=null}else{const n=holes.find(g=>g!=grab[1-k]&&Math.hypot(h.x-g.position.x,h.y-g.position.y)<.17);if(n){grab[k]=n;beep(400)}}lastY[k]=h.y});
const hang=grab.filter(Boolean).length;slide=hang?0:slide+dt;const fall=slide>.9&&meters>0?Math.min(meters,dt*1.3):0;meters+=pull-fall;score+=Math.round(pull*20);stam13=Math.min(100,stam13+(hang==2?12:hang?-6*f:6)*dt);
if(stam13<=0){grab=[null,null];miss();say('دستت سر خورد!');stam13=70}if(fall&&slide>2.2){miss();slide=0}
for(const o of[...holes,...walls])o.position.y+=fall-pull;for(const g of holes){if(g.position.y<cal.sy-1.2)place(g,cal.sy+1.7+Math.random()*.5);else if(g.position.y>cal.sy+3)place(g,cal.sy-.8)}for(const w of walls){if(w.position.y<-8)w.position.y+=24;if(w.position.y>16)w.position.y-=24}if(meters>=got13){add();got13+=3}};
const SPELLS=[['🔥','آتش','دست‌ها را نزدیک کن، کمی صبر کن و باز کن',20],['🏹','تیر سریع','یک مشت سریع رو به جلو',8],['⚡','صاعقه','دست‌ها پایین، بعد هر دو بالای سر',40],['❄️','یخ','یک دست را بالا نگه دار',30],['🛡️','سپر','دست‌ها جلوی سینه ضربدر',25],['☄️','شهاب','دست‌ها کاملاً باز به دو طرف',35],['🌋','زلزله','هر دو دست را از بالای سر محکم پایین بیاور',30],['💚','درمان','دست راست را روی شانه‌ی چپ نگه دار',50]];
const panel=html=>{const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:6;overflow:auto;background:#070b24f7;padding:50px 18px';d.innerHTML=html;document.body.append(d);return d},btnCss='display:block;width:100%;margin:10px 0;padding:15px;border:0;border-radius:16px;background:#ffffff1c;font-size:18px';
function book(){const d=panel('<h2>📖 کتاب جادو</h2>'+SPELLS.map(([i,n,h,c])=>`<p style="margin:12px 0;font-size:18px">${i} <b>${n}</b> (مانا ${c})<br>${h}</p>`).join('')+`<button style="${btnCss}">بستن</button>`);d.querySelector('button').onclick=()=>d.remove()}
function settings(){const d=panel(''),CN=['نزدیک','دور','از بالا','اول‌شخص'];const show=()=>d.innerHTML='<h2>⚙️ تنظیمات</h2>'+[['dv','دوربین پیش‌فرض: '+CN[+(localStorage.dv??3)]],['mu','موسیقی: '+(localStorage.mu=='0'?'خاموش':'روشن')],['vb','لرزش: '+(localStorage.vb=='0'?'خاموش':'روشن')],['fv','دید اول‌شخص: '+['عادی','باز','خیلی باز'][+(localStorage.fv??1)]],['rs','پاک کردن رکوردها'],['x','بستن']].map(([k,t])=>`<button data-o="${k}" style="${btnCss}">${t}</button>`).join('');
d.onclick=e=>{const o=e.target.dataset.o;if(!o)return;if(o=='x'){d.remove();return menu()}if(o=='dv'){localStorage.dv=(+(localStorage.dv??3)+1)%4;for(const k in G)delete localStorage['c'+k]}else if(o=='fv'){localStorage.fv=(+(localStorage.fv??1)+1)%3}else if(o=='rs'){for(const k in G)delete localStorage[k]}else localStorage[o]=localStorage[o]=='0'?'1':'0';show()};show()}
const opts=document.createElement('div');opts.style.cssText='display:flex;gap:8px;pointer-events:auto;margin-top:8px';gh.append(opts);let optK='';
function drawOpts(){opts.innerHTML='';const k=cur.k,btn=(t,fn)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='border:1px solid #fff6;border-radius:99px;padding:10px 14px;background:#ffffff18';b.onclick=fn;opts.append(b)},flip=key=>()=>{localStorage[key]=localStorage[key]=='1'?'0':'1';drawOpts()};
if(k=='bow')btn(localStorage.bh=='1'?'کمان: دست راست':'کمان: دست چپ',flip('bh'));if(k=='city')btn(localStorage.gr=='1'?'دنده: دستی':'دنده: اتوماتیک',flip('gr'));if(k=='magic')btn('📖 آموزش جادوها',book)}
const pit=new T.Group;S.add(pit);pit.visible=false;const pm=mat(0x15181f),pbox=(w,h,d,m,x,y,z)=>mesh(new T.BoxGeometry(w,h,d),m,pit).position.set(x,y,z);
pbox(1.3,.16,.3,pm,0,.8,-.5);pbox(1.2,.04,1,mat(0x1e50c8,.1),0,.72,-1.2);for(const x of[-.66,.66])pbox(.06,.8,.06,pm,x,1.22,-.62);pbox(1.4,.08,.1,pm,0,1.65,-.55);pbox(.3,.1,.02,mat(0x1fd6c1,1.5),.2,.9,-.34);
const wheel=new T.Group;pit.add(wheel);wheel.position.set(-.2,.88,-.3);mesh(new T.TorusGeometry(.19,.028,12,40),pm,wheel);mesh(new T.BoxGeometry(.36,.035,.02),pm,wheel);mesh(new T.BoxGeometry(.035,.18,.02),pm,wheel).position.y=-.09;for(const x of[-.19,.19])ball(.05,std({color:0xc98d66,roughness:.6}),wheel).position.set(x,.02,.02);
const streak=new T.Group;S.add(streak);const lines=[...Array(44)].map(()=>{const o=mesh(new T.BoxGeometry(.014,.014,1.8),new T.MeshBasicMaterial({color:0xcfe8ff,transparent:true,opacity:.4}),streak);o.position.set((Math.random()<.5?-1:1)*(1.4+Math.random()*2.5),.3+Math.random()*2,-Math.random()*20);return o});
G.city={n:'🏙️ شهر آزاد',d:'فرمان با دست‌ها. پای راست جلو گاز، عقب دنده‌عقب، صاف ترمز؛ پای چپ عقب ترمز دستی',g:'#0891b2,#111827',v:0,every:1e9};TH.city=['satara_night','asphalt_02'];TIP.city='🏙️';
const city=new T.Group;S.add(city);city.visible=false;const BL=26,blocks=[],M13=new T.Object3D,inst=(geo,m,n,fn)=>{const o=new T.InstancedMesh(geo,m,n);for(let i=0;i<n;i++){M13.rotation.set(0,0,0);M13.scale.set(1,1,1);fn(M13,i);M13.updateMatrix();o.setMatrixAt(i,M13.matrix)}city.add(o);return o};
const win=tex13((x,w,h)=>{x.fillStyle='#0b1020';x.fillRect(0,0,w,h);for(let i=5;i<w;i+=16)for(let j=6;j<h;j+=16){x.fillStyle=Math.random()<.4?['#ffd98a','#9fd8ff','#ffffff'][Math.random()*3|0]:'#18223a';x.fillRect(i,j,9,9)}},64,256);
inst(new T.BoxGeometry(1,1,1),std({map:win,emissive:0xffffff,emissiveMap:win,emissiveIntensity:.8,roughness:.35,metalness:.4}),100,(o,i)=>{const x=(i%10-4.5)*BL,z=((i/10|0)-4.5)*BL,h=7+Math.random()*24;blocks.push([x,z]);o.position.set(x,h/2,z);o.scale.set(14,h,14)});
inst(new T.BoxGeometry(17,.2,17),std({color:0x444b59,roughness:.9}),100,(o,i)=>o.position.set(blocks[i][0],.08,blocks[i][1]));
inst(new T.BoxGeometry(.16,.02,2),mat(0xffd34d,.7),1320,(o,i)=>{const road=(i%11-5)*BL,at=((i/11|0)%60)*4.4-130;if(i<660)o.position.set(road,.04,at);else{o.position.set(at,.04,road);o.rotation.y=Math.PI/2}});
inst(new T.SphereGeometry(.22),mat(0xfff1c1,3),121,(o,i)=>o.position.set((i%11-5)*BL+4.6,4.6,((i/11|0)-5)*BL+4.6));inst(new T.CylinderGeometry(.07,.1,4.5,8),mat(0x555c66),121,(o,i)=>o.position.set((i%11-5)*BL+4.6,2.25,((i/11|0)-5)*BL+4.6));
const road13=mesh(new T.PlaneGeometry(320,320),std({color:0x171b23,roughness:.55,metalness:.35}),city);road13.rotation.x=-Math.PI/2;road13.position.y=.005;
const me=car(0xd62828);city.add(me);const rnd=()=>((Math.random()*9|0)-4)*BL;
const traf=[...Array(14)].map((_,i)=>{const o=car([0xf1f1f1,0x27ae60,0xf39c12,0x2980b9][i%4]);city.add(o);o.ax=i%2;o.road=rnd();o.dir=i%4<2?1:-1;o.t=Math.random()*260-130;return o});
const flag=mesh(new T.TorusGeometry(2.3,.2,10,40),mat(0x1fd6c1,3),city);mesh(new T.CylinderGeometry(.7,.7,40,16,1,true),new T.MeshBasicMaterial({color:0x1fd6c1,transparent:true,opacity:.15,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}),flag).position.y=18;
const nav13=mesh(new T.ConeGeometry(.22,.65,10),mat(0xffd34d,2),city),newFlag=()=>flag.position.set(rnd(),2.3,rnd());
let spd=0,th=0,gear=0,shiftT=0,dmg=0,zr0=null,hitC=0,steer13=0,lastR=[];
TICK.city=(dt,now,f)=>{if(!zr0){zr0=[WL[27].z-WL[23].z,WL[28].z-WL[24].z];me.position.set(2.2,0,10);th=spd=dmg=gear=0;newFlag()}
const manual=localStorage.gr=='1',{gas,rev,hb}=pedals(),st=shifter(manual);steer13=st;
const max=manual?[7,13,19,26,34][gear]:34,acc=manual?[13,10,8,6.5,5][gear]:11;
if(gas)spd+=(spd<max?acc:-acc)*dt;else if(rev)spd=Math.max(-7,spd-8*dt);else spd-=Math.sign(spd)*Math.min(Math.abs(spd),14*dt);if(hb)spd*=1-1.4*dt;spd-=spd*.07*dt;
th-=st*dt*1.6*T.MathUtils.clamp(spd/8,-1,1)*(hb&&Math.abs(spd)>8?2.1:1);const p=me.position;p.addScaledVector(vec(-Math.sin(th),0,-Math.cos(th)),spd*dt);p.x=T.MathUtils.clamp(p.x,-134,134);p.z=T.MathUtils.clamp(p.z,-134,134);me.rotation.set(0,th,-st*Math.min(Math.abs(spd)/34,1)*.06);
const crash=v=>{if(now<hitC)return;hitC=now+600;dmg+=v;shake=1.5;thud();say('💥 تصادف!')};
const bx=(Math.round(p.x/BL+4.5)-4.5)*BL,bz=(Math.round(p.z/BL+4.5)-4.5)*BL,ox=8-Math.abs(p.x-bx),oz=8-Math.abs(p.z-bz);
if(ox>0&&oz>0&&Math.abs(bx)<130&&Math.abs(bz)<130){if(ox<oz)p.x+=Math.sign(p.x-bx)*ox;else p.z+=Math.sign(p.z-bz)*oz;crash(Math.abs(spd));spd*=-.35}
for(const o of traf){o.t+=o.dir*7*dt;if(Math.abs(o.t)>132)o.t=-o.dir*132;const lane=o.dir*2.3;if(o.ax){o.position.set(o.t,0,o.road+lane);o.rotation.y=-o.dir*Math.PI/2}else{o.position.set(o.road-lane,0,o.t);o.rotation.y=o.dir>0?Math.PI:0}
if(Math.hypot(o.position.x-p.x,o.position.z-p.z)<2.1){crash(Math.abs(spd)*.8+5);spd*=-.3;p.addScaledVector(p.clone().sub(o.position).setY(0).normalize(),.7)}}
flag.rotation.y+=dt;if(Math.hypot(p.x-flag.position.x,p.z-flag.position.z)<3.5){add();score+=50;say('🏁 رسیدی!');newFlag()}
nav13.position.set(p.x,2.3,p.z);nav13.quaternion.setFromUnitVectors(up,flag.position.clone().sub(p).setY(0).normalize());if(dmg>=100)lives=0};
let upT=0;
const g13=guard;guard=now=>{g13(now);const k=cur?.k;cliff.visible=false;mt.visible=k=='climb';city.visible=k=='city';if(k!='city'&&k!='drive'){pit.visible=streak.visible=false}if(k!='fruit')knives.forEach(o=>o.visible=false);if(rival&&(k=='city'||k=='climb'))rival.visible=false;
const b=bowSide(),on13=k=='bow'&&armed&&cal;[...strings,shaft].forEach(o=>o.visible=!!on13);if(k=='bow'){bow9.position.copy(H[b]);bow9.children[1].visible=bow9.children[2].visible=!on13;if(on13){const q=P[16-b].clone().setZ(H[b].z);bone(strings[0],H[b].clone().add(vec(0,.36,0)),q);bone(strings[1],H[b].clone().add(vec(0,-.36,0)),q);bone(shaft,q,H[b].clone().add(vec(0,0,-.25)))}}};
const p13=play;play=(dt,now)=>{p13(dt,now);if(!cur)return;const k=cur.k;if(gh.style.display!='none'&&optK!=k){optK=k;drawOpts()}if(!cal)return;
if(k=='climb'||k=='city'){const h=k=='climb'?meter(Math.max(stam13,0),'#f59e0b',`نفس | ارتفاع ${meters.toFixed(1)} متر`):`${Math.abs(spd*3.6)|0} km/h ${localStorage.gr=='1'?'| دنده '+(gear+1):''}`+meter(Math.max(100-dmg,0),'#22e36a','سلامت ماشین')+pedTxt;if(h!=last13)ui9.innerHTML=last13=h}
if(k=='magic'){if(P[15].y>P[0].y&&P[16].y>P[0].y)upT=now;if(now-upT<600&&P[15].y<cal.sy-.45&&P[16].y<cal.sy-.45&&use(30)){upT=0;say('🌋 زلزله!');shake=2;for(const o of[...list])if(o.position.z>-10){spark(fire,1.6,o.position,V3(),.3);add();o.hp=0;burst(o);kill(o)}}
if(held(3,P[16].distanceTo(P[11])<.2)&&lives<4&&use(50)){lives++;say('💚 درمان!')}}
if(k=='city'||k=='drive'){const open=k=='city',c=open?me:mine8,ang=open?th:0,v=open?Math.abs(spd):13*Math.min(2,.55+born/110),fp=view()==3;if(man)man.visible=false;vr.forEach(o=>o.visible=false);hands.forEach(o=>o.visible=false);c.visible=!fp;pit.visible=fp;pit.position.copy(c.position);pit.rotation.y=ang;
streak.visible=v>12;streak.position.copy(c.position);streak.rotation.y=ang;for(const o of lines){o.position.z+=v*2.2*dt;if(o.position.z>5)o.position.z-=24}
const fov=(fp?80:60)+Math.min(v,34)*.45;C.far=open?260:100;C.fov=fov;C.updateProjectionMatrix();
if(fp){pit.updateMatrixWorld();C.position.copy(pit.localToWorld(vec(-.2,1.18,.25)));C.rotation.set(-.12,ang,0,'YXZ');wheel.rotation.z=open?-steer13*1.3:mine8.rotation.y*2.8}else{C.position.set(c.position.x+Math.sin(ang)*6.2,2.8,c.position.z+Math.cos(ang)*6.2);C.rotation.set(-.23,ang,0,'YXZ')}C.position.y+=(Math.random()-.5)*Math.min(v,34)*.0012}};
const f13=frame;let t13=0;frame=now=>{const dt=Math.min((now-t13)/1000,.05);t13=now;[0,1].forEach(k=>{vel13[k].copy(H[k]).sub(prevH[k]);prevH[k].copy(H[k])});for(const q of fx)if(q.spin)q.rotation.x+=q.spin*dt;f13(now)};
const m13=menu;menu=t=>{m13(t);city.visible=pit.visible=streak.visible=mt.visible=false;knives.forEach(o=>o.visible=false);[...strings,shaft].forEach(o=>o.visible=false);me.visible=mine8.visible=true;C.far=100;C.updateProjectionMatrix();opts.innerHTML='';optK='';last13='';ui.querySelector('nav').insertAdjacentHTML('beforeend','<button data-s="set">⚙️ تنظیمات</button>')};
const c13=ui.onclick;ui.onclick=e=>{const d=e.target.closest('button')?.dataset;if(d?.s=='set')return settings();if(d?.k){started=armed=0;zr0=null;grab=[null,null]}return c13(e)};
let worker=0,res=null,busy=0,sent=-1,kb=0,rec=null,tB=0;const initMain=init;
init=async()=>{try{cam.srcObject=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:640,height:480,frameRate:{ideal:60}}});await cam.play();
await new Promise((ok,no)=>{worker=new Worker('./pose-worker.js');worker.onerror=no;const tm=setTimeout(no,25000);worker.onmessage=({data:d})=>{if(d.ready){clearTimeout(tm);ok()}else if(d.error)no(d.error);else{res=d.r;busy=0;d.hand&&takeHand(d.hand)}};worker.postMessage({init:1,hands:lq>0,n:+(localStorage.n??1),model:S6('q')==3||navigator.deviceMemory>=8?'./lib/full.task':'./lib/pose.task'})});
lm={setOptions:async o=>worker.postMessage({n:o.numPoses})}}catch(e){console.warn(e);worker&&worker.terminate();worker=0;await initMain()}};
function grabPose(now){if(!worker){if(cam.currentTime-(last??-1)<=(lq>1?0:lq?.04:.055))return null;last=cam.currentTime;return lm.detectForVideo(cam,now)}
if(!busy&&cam.currentTime!==sent){busy=1;sent=cam.currentTime;createImageBitmap(cam).then(frame=>worker.postMessage({frame,t:performance.now()},[frame])).catch(()=>busy=0)}const r=res;res=null;return r}
grass.count=2800;
const spr={h:[V3(),V3()],t:[V3(),V3()]},Q14=new T.Quaternion,E14=new T.Euler;
function hitSpring(type,s,body,dmg){const m=dmg/8,hit=(p,x,y,z)=>spr[p][1].add(vec(x*m,y*m,z*m));
if(body){hit('t',9,0,0);hit('h',4,0,0)}else if(type=='hook'){hit('h',-3,-s*15,s*8);hit('t',0,-s*5,s*3)}else if(type=='upper'){hit('h',-16,0,s*2);hit('t',-4,0,0)}else{hit('h',-12,-s*5,s*3);hit('t',-4,-s*2,0)}kb=Math.min(kb+.09*m,.24);shake=Math.max(shake,.6)}
const KEY={g:[[.25,-.9,.45],[-.25,.9,.45]],w:[[[.35,-.7,.15],[-.3,.9,.2]],[[1,-.1,-.2],[.2,.3,.8]],[[.2,-1,.1],[-.1,-.3,.9]]],s:[[[-.15,-.05,1],[-.05,.05,1]],[[.25,.05,1],[-1,.05,.45]],[[-.1,-.4,.9],[-.1,1,.35]]]};
const blend=(a,b,t,s)=>{t=T.MathUtils.clamp(t,0,1);t*=t*(3-2*t);return a.map((u,i)=>vec((u[0]+(b[i][0]-u[0])*t)*s,u[1]+(b[i][1]-u[1])*t,u[2]+(b[i][2]-u[2])*t))};
const g14=guard;guard=now=>{g14(now);const dt=Math.min((now-tB)/1000,.05);tB=now;if(cur?.k!='box'||!rival)return;
for(const[a,w]of[spr.h,spr.t]){w.addScaledVector(a,-140*dt).multiplyScalar(Math.exp(-9*dt));a.addScaledVector(w,dt)}kb*=Math.exp(-3*dt);let lunge=0;
const arm=right=>{const s=right?-1:1;if(atk&&atk.k==right){const p=(now-atk.t)/atk.d;if(p<.65)return blend(KEY.g,KEY.w[atk.type],p/.65,s);lunge=(p-.65)/.35;return blend(KEY.w[atk.type],KEY.s[atk.type],lunge,s)}
if(!atk&&rec&&rec.k==right&&now-rec.t<320){lunge=1-(now-rec.t)/320;return blend(KEY.s[rec.type],KEY.g,1-lunge,s)}return blend(KEY.g,KEY.g,0,s)};
const Ra=arm(true),La=arm(false),m=man,b=bones;man=rival;bones=rb;rr.forEach(([o,q])=>o.quaternion.copy(q));
aim('R_UpperArm','R_Forearm',Ra[0]);aim('R_Forearm','R_Hand',Ra[1]);aim('L_UpperArm','L_Forearm',La[0]);aim('L_Forearm','L_Hand',La[1]);
aim('L_Thigh','L_Calf',vec(.08,-1,.28));aim('L_Calf','L_Foot',vec(0,-1,-.05));aim('R_Thigh','R_Calf',vec(-.1,-1,-.12));aim('R_Calf','R_Foot',vec(0,-1,-.25));man=m;bones=b;
for(const[o,a]of[[rb.Spine1,spr.t[0]],[rb.Head,spr.h[0]]])if(o)turn(o,Q14.setFromEuler(E14.set(a.x,a.y,a.z)));
rival.position.set((cal?cal.x:0)+Math.sin(now/650)*.16,Math.abs(Math.sin(now/210))*.02-.03,-.85+Math.min(lunge,1)*.32-kb);rival.rotation.x=ko&&now-ko<2200?-Math.min(1.5,((now-ko)/600)**2*1.5):0};
const paint14=paint10;paint10=()=>{const o=cur&&cal&&/saber|dodge|goal|water|duel/.test(cur.k)?on():[];if(!o.length)return paint14();
const ps=[[man,bones],...o.map(e=>[e.man,e.bones])],n=ps.length,W=innerWidth,H9=innerHeight,land=W>H9;vr.forEach(g=>g.visible=false);R.setScissorTest(true);
ps.forEach(([m,b],i)=>{const w=land?W/n:W,h=land?H9:H9/n,x=land?i*w:0,y=land?0:H9-(i+1)*h,dir=cur.k=='duel'&&i?-1:1;m.visible=true;b.Head?.scale.setScalar(.001);const p=b.Head?b.Head.getWorldPosition(V3()):vec(0,1.65,0);
R.setViewport(x,y,w,h);R.setScissor(x,y,w,h);C.aspect=w/h;C.fov=n>2?92:104;C.position.set(p.x,p.y+.2,p.z+.7*dir);C.rotation.set(-.3,dir>0?0:Math.PI,0,'YXZ');C.updateProjectionMatrix();R.render(S,C);b.Head?.scale.setScalar(1)});
R.setScissorTest(false);R.setViewport(0,0,W,H9);C.aspect=W/H9;C.updateProjectionMatrix()};
const f14=frame;frame=now=>{for(const q of fx)if(q.u&&q.position.y<.03&&q.u.y<0){q.position.y=.03;q.u.y*=-.45;q.u.x*=.7;q.u.z*=.7}f14(now)};
let pb15=null,pedTxt='',gArm=true,lastSt=0,run15=0,hgt=0,sta=100,grab15=[null,null],air=0,windEnd=0,windAt=0,beatAt=0,summit=30,check15=0,fallv=0,drop15=0,wave=0,ts=.2,lastU='';
const ema15=[0,0],last15=[V3(),V3()],shot15=[0,0],headPrev=V3(),bots=[],orbs=[],bolts15=[];
function pedals(){const feet=raw9&&VIS[27]>.3&&VIS[28]>.3;let gas=false,rev=false,hb=false;
if(feet){const s=[27,28].map(i=>[raw9[i].y,WL[i].z]);pb15??=s.map(a=>[...a]);s.forEach((a,k)=>ema15[k]+=((a[0]-pb15[k][0])*18-(a[1]-pb15[k][1])*5-ema15[k])*.35);
gas=ema15[1]>.55;rev=ema15[1]<-.6;hb=ema15[0]<-.7;s.forEach((a,k)=>{if(Math.abs(ema15[k])<.3){pb15[k][0]+=(a[0]-pb15[k][0])*.02;pb15[k][1]+=(a[1]-pb15[k][1])*.02}})}else gas=P[15].y>cal.sy-.5&&P[16].y>cal.sy-.5;
pedTxt=`<div>${gas?'🟢 گاز':rev?'◀️ دنده عقب':'🔴 ترمز'}${hb?' + دستی':''}${feet?'':' (پاها دیده نمی‌شوند)'}</div>`+(localStorage.gr=='1'?'<div style="font-size:13px">دست راست بالای سر: دنده بالا ⬆️ | کنار پا: دنده پایین ⬇️</div>':'');return{gas,rev,hb}}
function shifter(manual){if(manual){const up9=P[16].y>P[0].y+.1,dn=P[16].y<cal.sy-.55;if(up9||dn){if(gArm){gArm=false;gear=T.MathUtils.clamp(gear+(up9?1:-1),0,4);beep(400+gear*90);say(`دنده ${gear+1}`)}return lastSt}gArm=true}
return lastSt=T.MathUtils.clamp(-Math.atan2(P[16].y-P[15].y,P[16].x-P[15].x)*1.5,-1,1)}
const mt15=new T.Group;S.add(mt15);mt15.visible=false;
const noise=(x,y)=>{const h=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)},i=Math.floor(x),j=Math.floor(y),u=x-i,w=y-j,a=u*u*(3-2*u),b=w*w*(3-2*w);return(h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b},fbm=(x,y)=>noise(x,y)*.5+noise(x*2.3,y*2.3)*.26+noise(x*5.1,y*5.1)*.14+noise(x*11,y*11)*.07;
const cliffMat=std({vertexColors:true,roughness:.93});
for(const[key,file]of[['map','diff'],['normalMap','nor_gl']])load(TL,`./tex/cliff_side_${file}.jpg`).then(x=>{if(!x)return;x.wrapS=x.wrapT=T.RepeatWrapping;x.repeat.set(4,4.5);if(key=='map'){x.colorSpace=T.SRGBColorSpace;cliffMat.color.setScalar(1.8)}cliffMat[key]=x;cliffMat.needsUpdate=true});
function tile(y0){const g=new T.Group,geo=new T.PlaneGeometry(13,14,90,98),p=geo.attributes.position,c=[],tc=new T.Color;
const depth=(x,y)=>{const Y=y+y0;let z=(fbm(x*.6,Y*.6)-.48)*1.7+(Math.floor(noise(x*.35,Y*1.3)*4)/4-.4)*.25;if(Math.abs(noise(x*2,Y*.3)-.5)<.02)z-=.2;const edge=3.4+noise(Y*.7,3)*2;if(Math.abs(x)>edge)z-=(Math.abs(x)-edge)*2.4;return Math.min(z,.3)};
for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=depth(x,y);p.setZ(i,z);tc.setHSL(.065+noise(x,y+y0)*.035,.17,T.MathUtils.clamp(.2+z*.25+fbm(x*3,(y+y0)*3)*.14+Math.sin((y+y0)*3.1+noise(x,y)*4)*.04,.05,.6));c.push(tc.r,tc.g,tc.b)}
geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.computeVertexNormals();mesh(geo,cliffMat,g).receiveShadow=true;
const stonesI=new T.InstancedMesh(new T.DodecahedronGeometry(.13),std({color:0x6b594a,roughness:.95,flatShading:true}),150),o=new T.Object3D;
for(let i=0;i<150;i++){const x=Math.random()*10-5,y=Math.random()*14-7;o.position.set(x,y,depth(x,y)-.04);o.rotation.set(Math.random()*6,Math.random()*6,Math.random()*6);o.scale.set(.4+Math.random()*1.5,.25+Math.random()*.7,.35+Math.random()*.6);o.updateMatrix();stonesI.setMatrixAt(i,o.matrix)}g.add(stonesI);g.position.set(0,y0,-.75);mt15.add(g);return g}
const tiles=[tile(3),tile(17)],valley=new T.Group;mt15.add(valley);mesh(new T.PlaneGeometry(240,240),std({color:0x35512f,roughness:1}),valley).rotation.x=-Math.PI/2;
const pines=new T.InstancedMesh(new T.ConeGeometry(.9,2.4,7),std({color:0x1c3a22,flatShading:true}),320),dmy=new T.Object3D;for(let i=0;i<320;i++){dmy.position.set(Math.random()*120-60,1.2,Math.random()*100-55);dmy.updateMatrix();pines.setMatrixAt(i,dmy.matrix)}valley.add(pines);
for(const[x,z,h]of[[-45,-55,40],[38,-70,55],[72,-20,32],[-70,10,36]]){mesh(new T.ConeGeometry(h*.8,h,28),std({color:0x5b6a84,flatShading:true}),valley).position.set(x,h/2,z);mesh(new T.ConeGeometry(h*.24,h*.3,28),std({color:0xffffff}),valley).position.set(x,h*.86,z)}
const cloudM=new T.SpriteMaterial({map:glowTex,color:0xffffff,opacity:.55,depthWrite:false}),chalkM=new T.SpriteMaterial({map:glowTex,color:0xffffff,opacity:.3,depthWrite:false});
for(let i=0;i<22;i++)sprite(cloudM,5+Math.random()*9,mt15).position.set(Math.random()*44-22,-6-Math.random()*9,Math.random()*16-3);
const holdM=std({color:0xbca183,roughness:.85,flatShading:true}),crumbleM=std({color:0xa0522d,roughness:.9,flatShading:true});
const holds=[...Array(16)].map(()=>{const g=new T.Group;mt15.add(g);g.ledge=mesh(new T.DodecahedronGeometry(.11),holdM,g);g.ledge.scale.set(1.8,.5,1.1);const cr=mesh(new T.DodecahedronGeometry(.07),new T.MeshBasicMaterial({color:0x090603}),g);cr.scale.set(1.9,.45,.5);cr.position.y=.065;sprite(chalkM,.34,g).position.set(0,.03,.14);return g});
function place15(g,y){g.position.set(cal.x+(Math.random()-.5)*1.25,y,-.4);g.crumble=hgt>5&&Math.random()<.18;g.ledge.material=g.crumble?crumbleM:holdM;g.t=g.fall=g.block=0}
const reset15=()=>holds.forEach((g,i)=>place15(g,cal.sy-.25+i*.21));
G.climb.d='دستت را به گیره برسان و پایین بکش تا بالا بروی. دو دست را هم‌زمان رها نکن؛ گیره‌های قرمز می‌ریزند';
TICK.climb=(dt,now,f)=>{if(!run15){run15=1;hgt=air=check15=fallv=drop15=0;sta=100;summit=30;windAt=now+9000;grab15=[null,null];reset15()}
valley.position.y=-16-hgt;cliffMat.color.setRGB(hgt>18?2:1.25,hgt>18?2.1:1.25,hgt>18?2.3:1.25);const shift=(dx,dy)=>{for(const o of[...holds,...tiles]){o.position.y+=dy;o.position.x=o.position.x+dx}for(const t of tiles){if(t.position.y<-11)t.position.y+=28;if(t.position.y>18)t.position.y-=28;t.position.x=T.MathUtils.clamp(t.position.x,-1.5,1.5)}};
if(fallv){fallv+=9*dt;const d=fallv*dt;hgt-=d;drop15+=d;shift(0,d);if(drop15>3||hgt<=check15){hgt=Math.max(check15,hgt);fallv=drop15=0;sta=100;reset15()}return}
let mx=0,my=0;[0,1].forEach(k=>{const h=H[k],was=grab15[k];if(was){const dx=h.x-last15[k].x,dy=h.y-last15[k].y;if(dy<0)my=Math.min(my,dy*1.5);mx+=dx*.4;if(dy>.055||Math.hypot(h.x-was.position.x,h.y-was.position.y)>.36||was.fall){grab15[k]=null;was.block=now+300}}
else{const n=holds.find(o=>!o.fall&&now>o.block&&o!=grab15[1-k]&&Math.hypot(h.x-o.position.x,h.y-o.position.y)<.2);if(n){grab15[k]=n;beep(330);spark(chalkM,.25,h,vec(0,.4,0),.35)}}last15[k].copy(h)});
hgt-=my;shift(mx,my);const hang=grab15.filter(Boolean).length;air=hang||hgt<.6?0:air+dt;if(air>.8){fallv=.1;air=0;grab15=[null,null];miss();say('😱 سقوط!')}
const windy=now<windEnd;sta=Math.min(100,sta+(hang==2?14:hang?-8*f*(windy?1.8:1):8)*dt);if(sta<=0){grab15=[null,null];sta=30;say('دستت سر خورد!')}
for(const g of holds){if(g.crumble&&grab15.includes(g)){g.t+=dt;g.ledge.position.x=Math.sin(now/30)*.015;if(g.t>1.5){g.fall=.1;say('سنگ ریخت!');thud()}}if(g.fall){g.fall+=9*dt;g.position.y-=g.fall*dt}if(g.position.y<cal.sy-1.35)place15(g,cal.sy+1.7+Math.random()*.35)}
if(hgt>check15+10){check15+=10;say('⛺ ایستگاه '+check15+' متر')}if(hgt>=summit){add();score+=300;say('🏔️ قله را فتح کردی!');summit+=30}
if(now>windAt){windEnd=now+2600;windAt=now+9000+Math.random()*5000;say('🌬️ باد شدید!');if(ac)tone(300,1.2,'sawtooth',.06)}if(sta<30&&now>beatAt&&ac){beatAt=now+650;tone(70,.16,'sine',.8)}};
const botM=std({color:0xd9a441,metalness:1,roughness:.28}),eyeM=mat(0x22d3ee,4),orbM=mat(0xd946ef,4),slowV=el('inset:0;opacity:0;background:radial-gradient(#0000 45%,#3b1d8fdd)');
function bot(){const g=new T.Group;S.add(g);const put=(geo,m,x,y,z=0)=>mesh(geo,m,g).position.set(x,y,z);put(new T.CylinderGeometry(.3,.18,.62,8),botM,0,1.2);put(new T.OctahedronGeometry(.2,1),botM,0,1.74);put(new T.BoxGeometry(.2,.04,.05),eyeM,0,1.75,.18);put(new T.OctahedronGeometry(.08),eyeM,0,1.28,.24);
for(const s of[-1,1]){put(new T.CylinderGeometry(.07,.04,.62,8),botM,s*.36,1.18);put(new T.CylinderGeometry(.09,.05,.86,8),botM,s*.14,.45)}return g}
function kill15(g){for(let i=0;i<18;i++){const q=mesh(new T.TetrahedronGeometry(.07+Math.random()*.06),botM);q.position.set(g.position.x+Math.random()*.4-.2,.6+Math.random()*1.2,g.position.z);q.u=vec(Math.random()*4-2,Math.random()*3,Math.random()*3-1);q.life=1.2;q.spin=6;fx.push(q)}S.remove(g);bots.splice(bots.indexOf(g),1);thud()}
const drop=(list9,o)=>{S.remove(o);list9.splice(list9.indexOf(o),1)};
G.chrono={n:'⏳ زمان‌شکن',d:'زمان فقط وقتی تکان می‌خوری تند می‌شود. جاخالی بده، گلوله را با دست برگردان، مشت بزن تا شلیک شود',g:'#7c3aed,#0f172a',v:0,every:1e9};TH.chrono=['moonless_golf','metal_plate'];TIP.chrono='⏳';
TICK.chrono=(dt,now,f)=>{const m=(P[0].distanceTo(headPrev)/Math.max(dt,.001)+Math.min(sp[0]||0,3)+Math.min(sp[1]||0,3))/3;headPrev.copy(P[0]);ts+=(T.MathUtils.clamp(m*.9,.07,1.2)-ts)*Math.min(1,dt*5);const d=dt*ts;slowV.style.opacity=Math.max(0,.8-ts);
if(!bots.length){wave++;for(let i=0;i<1+Math.min(wave,4);i++){const g=bot();g.position.set(cal.x+(i%3-1)*1.1+Math.random()*.4-.2,0,-8-i*1.8);g.cool=1.2+Math.random()*2;bots.push(g)}say('موج '+wave)}
for(const g of[...bots]){g.position.z+=d*.75*f;g.cool-=d;if(g.cool<0){g.cool=2.6/f;const o=ball(.09,orbM);o.position.set(g.position.x,1.35,g.position.z+.3);o.u=vec(P[0].x+Math.random()*.2-.1,P[0].y-(Math.random()<.5?.25:0),0).sub(o.position).normalize().multiplyScalar(3.4);orbs.push(o);beep(900)}if(g.position.z>-1.1){miss();kill15(g)}}
for(const o of[...orbs]){const p=o.position;p.addScaledVector(o.u,d);if(!o.back&&Math.abs(p.z)<.25){if([0,1].some(k=>sp[k]>.7&&Math.hypot(H[k].x-p.x,H[k].y-p.y)<.24)){o.back=1;const t=bots[0];o.u=(t?vec(t.position.x,1.3,t.position.z):vec(p.x,p.y,-10)).sub(p).normalize().multiplyScalar(9);add();say('برگشت!')}
else if([P[0],vec((P[11].x+P[12].x)/2,(P[11].y+P[12].y)/2-.12,0)].some(q=>Math.hypot(q.x-p.x,q.y-p.y)<.2)){miss();drop(orbs,o);continue}}
const hit=o.back&&bots.find(g=>Math.hypot(g.position.x-p.x,g.position.z-p.z)<.55);if(hit){kill15(hit);score+=50}if(hit||p.z>2||p.z<-22)drop(orbs,o)}
[0,1].forEach(k=>{if(thrust(WL,k,'z'+k)>1.1&&now>shot15[k]){shot15[k]=now+450;const aim=vec(cal.x+(P[15+k].x-cal.x)*3,1.35+(P[15+k].y-cal.sy)*2.5,-9),near=bots.find(g=>Math.abs(g.position.x-aim.x)<1),o=ball(.06,eyeM);o.position.copy(H[k]).setZ(-.2);o.u=(near?vec(near.position.x,1.3,near.position.z):aim).sub(o.position).normalize().multiplyScalar(15);bolts15.push(o);beep(1300)}});
for(const o of[...bolts15]){o.position.addScaledVector(o.u,dt*Math.max(ts,.5));const hit=bots.find(g=>Math.hypot(g.position.x-o.position.x,g.position.z-o.position.z)<.55);if(hit){kill15(hit);add();score+=30}if(hit||o.position.z<-22)drop(bolts15,o)}};
const clear15=()=>{for(const a of[bots,orbs,bolts15]){a.forEach(o=>S.remove(o));a.length=0}slowV.style.opacity=0;lastU=''};
const g15=guard;guard=now=>{g15(now);const k=cur?.k;mt15.visible=k=='climb';mt.visible=false;floor.visible=k!='climb';if(rival&&(k=='chrono'||k=='climb'))rival.visible=false};
const p15=play;play=(dt,now)=>{p15(dt,now);if(!cur||!cal)return;let h='';
if(cur.k=='climb'){if(C.far!=240){C.far=240;C.updateProjectionMatrix()}const windy=now<windEnd;C.position.x+=windy?Math.sin(now/90)*.025:0;C.rotation.z+=windy?Math.sin(now/280)*.05:0;if(fallv)C.rotation.x-=.35;grab15.forEach((g,i)=>{if(g){vr[i].position.z=-.3;vr[i].rotateX(-.7)}});
h=meter(Math.max(sta,0),sta<30?'#ef4444':'#f59e0b',`انرژی | ارتفاع ${hgt.toFixed(0)} از ${summit} متر`)}
if(cur.k=='chrono')h=`⏳ سرعت زمان ×${ts.toFixed(1)}`;if(h&&h!=lastU)ui9.innerHTML=lastU=h};
const m15=menu;menu=t=>{m15(t);clear15();mt15.visible=false;floor.visible=true};
const c15=ui.onclick;ui.onclick=e=>{if(e.target.closest('button')?.dataset.k){clear15();run15=wave=fallv=0;pb15=null;ema15.fill(0);gArm=true}return c15(e)};
G.bazaar={n:'🏮 شب‌بازار',d:'دستت را رو به فانوس‌دیوها بگیر تا شلیک شود؛ از زیر تیر خم شو و از ستون کنار برو',g:'#db2777,#1e1b4b',v:0,every:1e9};TH.bazaar=['satara_night','asphalt_02'];TIP.bazaar='🏮';
const zar=new T.Group;S.add(zar);zar.visible=false;const foes16=[],blocks16=[],lock16=[0,0];let beat16=0,bi16=0;
const arches=[...Array(8)].map((_,i)=>{const g=new T.Group;zar.add(g);mesh(new T.TorusGeometry(3.4,.08,8,56,Math.PI),mat(i%2?0x14b8a6:0xf59e0b,1.8),g).position.y=1.4;mesh(new T.TorusGeometry(3.7,.22,8,56,Math.PI),std({color:0x1e3a8a,roughness:.35,metalness:.55}),g).position.y=1.4;
for(const x of[-3.5,3.5]){mesh(new T.BoxGeometry(.45,1.5,.45),std({color:0x172554,roughness:.4,metalness:.5}),g).position.set(x,.7,0);sprite(fire,.8,g).position.set(x*.8,3,0)}mesh(new T.PlaneGeometry(1.6,4.6),std({color:i%2?0x7f1d1d:0x4c1d95,roughness:.9}),g).rotation.x=-Math.PI/2;g.children.at(-1).position.y=.02;g.position.z=-i*5;return g});
const cross16=[0,1].map(k=>mesh(new T.TorusGeometry(.13,.018,8,32),mat(cols[k],3),zar));
function foe16(){const g=new T.Group;zar.add(g);mesh(new T.IcosahedronGeometry(.3,1),std({color:0x3b0764,emissive:0xa21caf,emissiveIntensity:.8,roughness:.3,flatShading:true}),g);for(const x of[-.11,.11])sprite(blue,.15,g).position.set(x,.05,.32);for(const x of[-.19,.19]){const h=mesh(new T.ConeGeometry(.06,.24,8),mat(0xfbbf24,1.5),g);h.position.set(x,.32,0);h.rotation.z=-x*2.5}return g}
const gone16=(a,o)=>{zar.remove(o);a.splice(a.indexOf(o),1)},clear16=()=>{for(const a of[foes16,blocks16]){a.forEach(o=>zar.remove(o));a.length=0}};
TICK.bazaar=(dt,now,f)=>{const spd=5*f;for(const g of arches){g.position.z+=spd*dt;if(g.position.z>5)g.position.z-=40}
if(now>beat16){beat16=now+500;bi16++;if(ac){tone(bi16%4==1?90:180,.12,'sine',bi16%4==1?.5:.18);tone([220,233,277,294,330,349,415,440][[0,2,3,2,4,6,1,0][bi16%8]],.2,'triangle',.07)}
if(bi16%3==0){const g=foe16();g.position.set(cal.x+(Math.random()-.5)*3.6,cal.sy-.2+Math.random(),-22);foes16.push(g)}
if(bi16%10==7){const duck=Math.random()<.5,s=Math.random()<.5?-1:1,o=mesh(new T.BoxGeometry(duck?6:1.4,duck?.35:3,.25),std({color:duck?0xdc2626:0x0d9488,emissive:duck?0x7f1d1d:0x134e4a,roughness:.5}),zar);o.duck=duck;o.s=s;o.position.set(duck?cal.x:cal.x+s*.7,duck?cal.hy-.05:1.5,-22);blocks16.push(o)}}
for(const g of[...foes16]){g.position.z+=spd*dt;g.rotation.y=Math.sin(now/300+g.position.x)*.4;if(g.position.z>-1.4){miss();gone16(foes16,g)}}
[0,1].forEach(k=>{const nx=T.MathUtils.clamp((P[15+k].x-cal.x)*1.4,-.95,.95),ny=T.MathUtils.clamp((P[15+k].y-cal.sy)*1.3,-.9,.9),tgt=foes16.find(g=>{if(g.position.z<-18)return false;const q=g.position.clone().project(C);return Math.hypot(q.x-nx,(q.y-ny)*1.6)<.32});
cross16[k].position.copy(tgt?tgt.position:vec(nx,ny,.5).unproject(C).sub(C.position).normalize().multiplyScalar(7).add(C.position));cross16[k].lookAt(C.position);cross16[k].scale.setScalar(tgt?2.4:1);
lock16[k]=tgt?lock16[k]+dt:0;if(lock16[k]>.18){lock16[k]=0;const beat=beat16-now<130||beat16-now>370,ray=rod(.022,.022,zap);bone(ray,H[k],tgt.position);ray.u=vec(0,0,0);ray.life=.12;fx.push(ray);
spark(fire,1.6,tgt.position,vec(0,0,0),.16);for(let i=0;i<14;i++)spark(purple,.12,tgt.position,vec(Math.random()*5-2.5,Math.random()*4-1,Math.random()*3),.5);add();score+=beat?20:5;if(beat)say('روی ضرب!');thud();gone16(foes16,tgt)}});
for(const o of[...blocks16]){o.position.z+=spd*dt;if(!o.done&&o.position.z>-.1){o.done=1;if(o.duck?P[0].y>cal.hy-.22:(P[0].x-cal.x)*o.s>-.12){miss();say(o.duck?'بنشین!':'کنار برو!')}else add()}if(o.position.z>3)gone16(blocks16,o)}};
const g16=guard;guard=now=>{g16(now);zar.visible=cur?.k=='bazaar';if(zar.visible&&rival)rival.visible=false};
const m16=menu;menu=t=>{m16(t);clear16();zar.visible=false};
const c16=ui.onclick;ui.onclick=e=>{if(e.target.closest('button')?.dataset.k){clear16();bi16=0}return c16(e)};
function takeHand({s,p}){const old=performance.now()-fing[s].t<300&&fing[s].p;fing[s]={p:p.map((q,i)=>{const u=V3().set(-q[0],-q[1],q[2]);return old?old[i].lerp(u,.75):u}),t:performance.now()}}
const rm17=T.Object3D.prototype.remove;T.Object3D.prototype.remove=function(...a){for(const o of a)if(o.parent===this)o.traverse(m=>{if(m.isMesh&&!m.isSkinnedMesh&&!m.isInstancedMesh)m.geometry.dispose()});return rm17.apply(this,a)};
crowd.count=240;dg.setDrawRange(0,220);
G.cook={n:'🍔 آشپزخانه',d:'دستت را روی مواد ببر و مشت کن تا برداری، روی بشقاب باز کن. سفارش را از پایین به بالا بچین',g:'#ea580c,#431407',v:0,every:1e9};TH.cook=['studio_small_09','wood_floor_deck'];TIP.cook='🍔';
const kit=new T.Group;S.add(kit);kit.visible=false;
const FOOD=[['🍞',0xd8913f,g=>new T.SphereGeometry(.14,28,14,0,Math.PI*2,0,Math.PI/2),.65],['🥩',0x5b2c17,g=>new T.CylinderGeometry(.14,.14,.05,28),1],['🧀',0xffc524,g=>new T.BoxGeometry(.24,.018,.24),1],['🥬',0x5cb531,g=>new T.DodecahedronGeometry(.15,1),.18],['🍅',0xdc2626,g=>new T.CylinderGeometry(.12,.12,.03,28),1]];
const food=i=>{const g=new T.Group;kit.add(g);const[,color,geo,sy]=FOOD[i];mesh(geo(),std({color,roughness:.45,flatShading:i==3}),g).scale.y=sy;g.i=i;return g};
const counter=mesh(new T.BoxGeometry(2.1,.06,.5),std({color:0x8b5a2b,roughness:.4}),kit),plate=mesh(new T.CylinderGeometry(.25,.2,.035,48),std({color:0xf8fafc,roughness:.15}),kit);
const bins=FOOD.map((_,i)=>{const b=food(i);mesh(new T.BoxGeometry(.31,.025,.31),std({color:0xcbd5e1,metalness:.8,roughness:.3}),b).position.y=-.045;return b});
let order=[],stack=[],hand17=[null,null],grabT=[0,0],orderT=0,last17='';
const clear17=()=>{[...stack,...hand17].forEach(o=>o&&kit.remove(o));stack=[];hand17=[null,null];order=[];last17=''};
TICK.cook=(dt,now,f)=>{const y0=cal.sy-.4;counter.position.set(cal.x,y0-.1,-.12);plate.position.set(cal.x,cal.sy+.02,-.1);bins.forEach((b,i)=>b.position.set(cal.x+(i-2)*.36,y0,-.1));
if(!order.length){stack.forEach(o=>kit.remove(o));stack=[];order=[0,...[1,2,3,4].sort(()=>Math.random()-.5).slice(0,Math.min(4,level+1)),0];orderT=now+30000/f}
if(now>orderT){miss();say('دیر شد!');order=[];return}
[0,1].forEach(k=>{const h=H[k],p=fing[k].p&&now-fing[k].t<600?fing[k].p:null,fist=p?[8,12,16,20].reduce((s,t)=>s+p[t].distanceTo(p[0]),0)/4/(p[9].distanceTo(p[0])||1)<1.35:null,near=o=>Math.hypot(h.x-o.position.x,h.y-o.position.y),o=hand17[k];
if(!o){const b=bins.find(b=>near(b)<.17);grabT[k]=b?grabT[k]+dt:0;if(b&&(fist||grabT[k]>.45)){hand17[k]=food(b.i);grabT[k]=0;beep(500)}}
else{o.position.set(h.x,h.y,-.05);grabT[k]=near(plate)<.25?grabT[k]+dt:0;if(grabT[k]>0&&(fist===false||grabT[k]>.3)&&order.length){hand17[k]=null;grabT[k]=0;
if(o.i==order[stack.length]){stack.push(o);add();if(stack.length==order.length){score+=100;say('🔔 سفارش آماده شد!');if(ac)tone(1200,.4,'triangle',.3);order=[]}}else{kit.remove(o);miss();say('ترتیب اشتباه!')}}}});
stack.forEach((o,j)=>{o.position.x+=(plate.position.x-o.position.x)*.3;o.position.y+=(plate.position.y+.04+j*.05-o.position.y)*.25;o.position.z=-.1})};
const g17=guard;guard=now=>{g17(now);kit.visible=cur?.k=='cook';if(kit.visible&&rival)rival.visible=false};
const p17=play;play=(dt,now)=>{p17(dt,now);if(!cur||!cal)return;
if(view()==3)vr.forEach((g,k)=>{const p=fing[k].p;if(!p||now-fing[k].t>600)return;const palm=p[9].distanceTo(p[0])||1;(k?[8,12,16,20]:[20,16,12,8]).forEach((tip,i)=>{const c=T.MathUtils.clamp((2-p[tip].distanceTo(p[0])/palm)/.9,0,1),o=g.children[i+1];o.rotation.x=-.3-c*1.5;o.position.set((i-1.5)*.029,.1-c*.04,-.01-c*.035)})});
if(cur.k=='cook'){const h=`<div style="font-size:28px">${order.map((i,j)=>`<span style="opacity:${j<stack.length?.3:1}">${FOOD[i][0]}</span>`).join(' ')}</div>`+meter(Math.max(0,Math.round((orderT-now)/30000*(lvMode()?1+(level-1)*.15:1)*10)*10),'#f59e0b','زمان');if(h!=last17)ui9.innerHTML=last17=h}};
const m17=menu;menu=t=>{m17(t);clear17();kit.visible=false};
const c17=ui.onclick;ui.onclick=e=>{if(e.target.closest('button')?.dataset.k)clear17();return c17(e)};
menu();loadMan().catch(x=>menu('مدل بارگذاری نشد: '+x.message));requestAnimationFrame(frame);
