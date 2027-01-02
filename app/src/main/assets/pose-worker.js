self.exports={};self.module={exports:self.exports};importScripts('./lib/vision_cjs.js');
const V=self.module.exports.PoseLandmarker?self.module.exports:self.exports;let lm,hl,hn=0;const cv=new OffscreenCanvas(224,224),cx=cv.getContext('2d');
onmessage=async({data:d})=>{
if(d.init){try{const f=await V.FilesetResolver.forVisionTasks('./lib/wasm'),make=(C,o)=>C.createFromOptions(f,o('GPU')).catch(()=>C.createFromOptions(f,o('CPU')));
lm=await make(V.PoseLandmarker,delegate=>({baseOptions:{modelAssetPath:d.model,delegate},runningMode:'VIDEO',numPoses:d.n}));
if(d.hands)hl=await make(V.HandLandmarker,delegate=>({baseOptions:{modelAssetPath:'./lib/hand.task',delegate},numHands:1})).catch(()=>0);postMessage({ready:1})}catch(e){postMessage({error:String(e)})}return}
if(d.n){await lm.setOptions({numPoses:d.n});return}
let r=null,hand=null;try{const o=lm.detectForVideo(d.frame,d.t);r={landmarks:o.landmarks,worldLandmarks:o.worldLandmarks};const l=o.landmarks[0];
if(hl&&l){const s=hn++&1,a=l[15+s],b=l[13+s],W=d.frame.width,H=d.frame.height;if(a.visibility>.55){const z=Math.max(Math.hypot((a.x-b.x)*W,(a.y-b.y)*H)*1.3,H*.11);cx.clearRect(0,0,224,224);cx.drawImage(d.frame,(a.x+(a.x-b.x)*.35)*W-z/2,(a.y+(a.y-b.y)*.35)*H-z/2,z,z,0,0,224,224);const q=hl.detect(cv).worldLandmarks[0];if(q)hand={s,p:q.map(p=>[p.x,p.y,p.z])}}}}catch(e){}
d.frame.close();postMessage({r,hand})};
