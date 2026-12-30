import {FilesetResolver,PoseLandmarker} from './lib/vision.js';
const T=THREE,$=s=>document.querySelector(s),ui=$('#ui'),hud=$('#hud'),cam=$('#cam'),V3=()=>new T.Vector3;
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
function menu(msg){clear();cur=null;hud.textContent='';ui.style.display='';ui.innerHTML=`<h1>آرنای حرکت</h1><p>${msg||'گوشی را عمودی تکیه بده و چند قدم عقب برو'}</p>`+Object.entries(G).map(([k,g])=>`<button class="c" data-k="${k}" style="background:linear-gradient(120deg,${g.g})">${g.n}<small>${g.d} | رکورد: ${localStorage[k]||0}</small></button>`).join('')}
ui.onclick=async e=>{const k=e.target.closest('button')?.dataset.k;if(!k)return;ui.style.display='none';hud.textContent='در حال آماده‌سازی…';
try{lm||await init()}catch(x){return menu('دوربین یا موتور حرکت اجرا نشد: '+x.message)}
clear();cur={k,...G[k]};score=combo=wait=0;cal=null};
hud.onclick=()=>menu();
function kill(o){S.remove(o);list.splice(list.indexOf(o),1)}
function add(){score+=10+ ++combo;beep(500+combo*20)}
function burst(o){for(let i=0;i<14;i++){const q=mesh(new T.BoxGeometry(.07,.07,.07),o.material);q.position.copy(o.position);q.u=V3().randomDirection().multiplyScalar(3);q.life=.6;fx.push(q)}}
function spawn(){const c=cur.k,r=Math.random,s=r()<.5?0:1;let o;
if(c=='dodge'){const w=r()*3|0;o=mesh(new T.BoxGeometry(w<2?1.6:6,w<2?4:1,.3),mat(0xff3d6e,.5));o.material.transparent=true;o.material.opacity=.65;o.position.set(cal.x+[-.9,.9,0][w],w<2?2:cal.hy+.25,-18)}
else{o=mesh(c=='saber'?new T.BoxGeometry(.38,.38,.38):new T.IcosahedronGeometry(.2,c=='box'?0:2),mat(c=='goal'||c=='kick'?0xffffff:cols[s],.5));
const y=c=='kick'?cal.fy+.2+r()*.5:c=='goal'?cal.fy+.3+r()*(cal.hy-cal.fy):cal.sy-.2+r()*.5;
o.position.set(cal.x+(s?1:-1)*(.2+r()*.6),y,c=='box'?-3:-16)}
o.k=s;list.push(o)}
function touch(o){const p=o.position,near=(q,r)=>Math.hypot(q.x-p.x,q.y-p.y)<r;
if(cur.k=='saber'){const w=P[15+o.k];d.subVectors(w,P[13+o.k]).normalize();return[.2,.55,.9].some(s=>near(v.copy(w).addScaledVector(d,s),.33))}
if(cur.k=='box')return near(P[15+o.k],.35)&&sp[o.k]>1.2;
return(cur.k=='kick'?[27,28,31,32]:[0,15,16,27,28]).some(i=>near(P[i],.38))}
function play(dt,now){
if(!cal){if(!seen){hud.textContent='✕  عقب‌تر بایست تا بدنت دیده شود';return}
cal={x:(P[11].x+P[12].x)/2,sy:(P[11].y+P[12].y)/2,hy:P[0].y,fy:(P[27].y+P[28].y)/2};end=now+63000;C.position.set(cal.x,cal.sy+.4,4.2)}
const left=(end-now)/1000;
if(left<=0){localStorage[cur.k]=Math.max(score,localStorage[cur.k]||0);return menu('امتیاز این دور: '+score)}
if(left>60){hud.textContent='آماده… '+Math.ceil(left-60);return}
hud.textContent=`✕   امتیاز ${score}   کمبو ${combo}   ⏱ ${Math.ceil(left)}`;
if(!seen)return;
foe.visible=cur.k=='box';foe.position.set(cal.x+Math.sin(now/500)*.3,cal.sy-1.6,-3.5);
if((wait-=dt)<0){wait=cur.every;spawn()}
for(const o of[...list]){const p=o.position;p.z+=cur.v*dt;
if(cur.k=='dodge'){const g=o.geometry.parameters;
if(!o.bad&&Math.abs(p.z)<.2&&[0,11,12].some(i=>Math.abs(P[i].x-p.x)<g.width/2&&Math.abs(P[i].y-p.y)<g.height/2)){o.bad=1;combo=0;beep(110)}
if(p.z>1.2){o.bad||add();kill(o)}}
else{o.rotation.x+=dt;o.rotation.y+=dt*2;if(Math.abs(p.z)<.7&&touch(o)){add();burst(o);kill(o)}else if(p.z>1.2){combo=0;kill(o)}}}}
function frame(now){const dt=Math.min((now-prevT)/1000,.05);prevT=now;
if(lm&&cam.currentTime!==last){last=cam.currentTime;const l=lm.detectForVideo(cam,now).landmarks[0];seen=!!l&&l[11].visibility>.5&&l[12].visibility>.5;
if(l){const h=3.2,w=h*cam.videoWidth/cam.videoHeight;l.forEach((q,i)=>P[i].lerp(v.set((.5-q.x)*w,(1-q.y)*h,Math.max(-1,Math.min(1,q.z*.8))),.6));
const t=(now-poseT)/1000;poseT=now;prev.forEach((q,k)=>{sp[k]=q.distanceTo(P[15+k])/t;q.copy(P[15+k])})}}
B.forEach(([a,b,o])=>bone(o,P[a],P[b]));J.forEach(([i,o])=>o.position.copy(P[i]));
bone(torso,m1.addVectors(P[23],P[24]).multiplyScalar(.5),m2.addVectors(P[11],P[12]).multiplyScalar(.5));head.position.copy(P[0]);
hands.forEach((o,k)=>{o.position.copy(P[15+k]);sabers[k].visible=cur?.k=='saber';d.subVectors(P[15+k],P[13+k]).normalize();bone(sabers[k],P[15+k],v.copy(P[15+k]).add(d))});
for(const q of[...fx]){q.position.addScaledVector(q.u,dt);q.u.y-=8*dt;if((q.life-=dt)<0){S.remove(q);fx.splice(fx.indexOf(q),1)}}
if(cur)play(dt,now);R.render(S,C);requestAnimationFrame(frame)}
menu();requestAnimationFrame(frame);
