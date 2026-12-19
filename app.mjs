import {poses,needs,features,predict,gate} from './core.mjs'
const el=id=>document.getElementById(id), video=document.querySelector('video')
const history=JSON.parse(localStorage.requests||'[]'), mapping=JSON.parse(localStorage.mapping||'null')||[...needs]
function draw(){
 el('count').textContent=history.filter(r=>!r.ack).length+' pending'
 el('log').replaceChildren()
 if(!history.length)el('log').textContent='No requests yet.'
 for(const r of history){
 const a=document.createElement('article')
 a.className='row'
 a.innerHTML='<div><strong></strong><small></small></div>'
 a.querySelector('strong').textContent=r.need
 a.querySelector('small').textContent=r.time+' · '+r.mode
 const b=document.createElement(r.ack?'small':'button')
 b.textContent=r.ack?'Acknowledged '+r.ack:'Acknowledge'
 if(!r.ack)b.onclick=()=>{r.ack=new Date().toLocaleTimeString();draw()}
 a.append(b);el('log').append(a)
 }
 localStorage.requests=JSON.stringify(history)
}
function request(need,mode){
 history.unshift({need,mode,time:new Date().toLocaleString()});draw()
 if(el('voice').checked&&window.speechSynthesis)speechSynthesis.speak(new SpeechSynthesisUtterance(need))
}
function controls(){
 el('keys').replaceChildren();el('map').replaceChildren()
 for(const need of needs){
 const b=document.createElement('button')
 b.innerHTML=need+'<small>'+poses[mapping.indexOf(need)+1]+'</small>'
 b.onclick=()=>request(need,'Manual');el('keys').append(b)
 }
 mapping.forEach((need,i)=>{
 const l=document.createElement('label'),s=document.createElement('select')
 l.textContent=poses[i+1]+' '
 needs.forEach(n=>s.add(new Option(n,n,false,n===need)))
 s.onchange=()=>{mapping[mapping.indexOf(s.value)]=need;mapping[i]=s.value;localStorage.mapping=JSON.stringify(mapping);controls()}
 l.append(s);el('map').append(l)
 })
}
controls();draw()
let model,detector,x,stamp,stable=gate()
const status=t=>el('state').textContent=t
fetch('model.json').then(r=>r.json()).then(m=>{model=m;el('model').textContent=m.source+' model · Unvalidated on patients'}).catch(()=>status('Model unavailable'))
function stop(){
 video.srcObject?.getTracks().forEach(t=>t.stop());video.srcObject=null;video.hidden=true
 x=null;stable=gate();el('camera').textContent='Start camera';status('Camera off')
}
function tick(){
 if(!video.srcObject)return
 try{
 stamp=performance.now()
 x=features(detector.detectForVideo(video,stamp).landmarks[0])
 const y=predict(model,x),trigger=stable(y,stamp)
 status(!x?'No hand':poses[y]||'Uncertain')
 if(trigger)request(mapping[trigger-1],'Gesture')
 video.requestVideoFrameCallback(tick)
 }catch{stop();status('Detection stopped')}
}
el('camera').onclick=async()=>{
 if(video.srcObject)return stop()
 el('camera').disabled=true;status('Loading…')
 try{
 const base='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14'
 const {FilesetResolver,HandLandmarker}=await import(base+'/vision_bundle.mjs')
 detector??=await HandLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(base+'/wasm'),{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'},runningMode:'VIDEO'})
 video.srcObject=await navigator.mediaDevices.getUserMedia({video:true})
 video.hidden=false;await video.play();el('camera').textContent='Stop camera';video.requestVideoFrameCallback(tick)
 }catch{stop();status('Check connection and camera permission')}
 finally{el('camera').disabled=false}
}
poses.forEach((p,i)=>el('pose').add(new Option(p,i)))
const rows=['participant,session,label,index,middle,ring,little']
el('capture').onclick=()=>{
 const ids=[el('person').value,el('session').value]
 el('note').textContent='Confirm consent, enter alphanumeric codes and show a hand.'
 if(!el('consent').checked||!ids.every(v=>/^[a-z0-9]+$/i.test(v))||!x?.every(Number.isFinite)||performance.now()-stamp>500)return
 rows.push([...ids,el('pose').value,...x].join(','));el('note').textContent=rows.length-1+' saved in memory'
}
el('export').onclick=()=>{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.join('\n')],{type:'text/csv'}));a.download='samples.csv';a.click();URL.revokeObjectURL(a.href)
}
