self.exports={};self.module={exports:self.exports};importScripts('./lib/vision_cjs.js');
const V=self.module.exports.PoseLandmarker?self.module.exports:self.exports;let lm;
onmessage=async({data:d})=>{
if(d.init){try{const f=await V.FilesetResolver.forVisionTasks('./lib/wasm'),make=delegate=>V.PoseLandmarker.createFromOptions(f,{baseOptions:{modelAssetPath:d.model,delegate},runningMode:'VIDEO',numPoses:d.n});lm=await make('GPU').catch(()=>make('CPU'));postMessage({ready:1})}catch(e){postMessage({error:String(e)})}return}
if(d.n){await lm.setOptions({numPoses:d.n});return}
try{const r=lm.detectForVideo(d.frame,d.t);postMessage({r:{landmarks:r.landmarks,worldLandmarks:r.worldLandmarks}})}catch(e){postMessage({r:null})}d.frame.close()};
