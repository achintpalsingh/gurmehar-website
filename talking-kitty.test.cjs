const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
class Element {
  constructor(){this.listeners={};this.disabled=false;this.checked=true;this.value='';this.hidden=false;this.textContent='';this.attrs={};this.classList={remove(){},add(){}};}
  addEventListener(t,f){this.listeners[t]=f;}
  setAttribute(k,v){this.attrs[k]=v;}
  getAttribute(k){return this.attrs[k];}
  pause(){}
  play(){return Promise.resolve();}
  focus(){}
}
async function run(){
  const elements=new Map();const get=s=>{if(!elements.has(s))elements.set(s,new Element());return elements.get(s);};
  get('#echo-tab').attrs['aria-controls']='echo-panel';get('#chat-tab').attrs['aria-controls']='chat-panel';
  let stopped=0,revoked=0,permissionResolve;
  const track={stop(){stopped++;}},stream={getTracks:()=>[track]};
  class Recorder {static isTypeSupported(){return true;}constructor(){this.state='inactive';this.mimeType='audio/webm';}start(){this.state='recording';}stop(){this.state='inactive';this.ondataavailable({data:new Blob(['voice'])});this.onstop();}}
  const window={MediaRecorder:Recorder,addEventListener(){}};
  const context={window,document:{querySelector:get,querySelectorAll:()=>[]},navigator:{mediaDevices:{getUserMedia:async()=>stream}},MediaRecorder:Recorder,Blob,URL:{createObjectURL:()=> 'blob:test',revokeObjectURL(){revoked++;}},setTimeout,clearTimeout,setInterval,clearInterval,console};
  vm.runInNewContext(fs.readFileSync('talking-kitty.js','utf8'),context);
  await get('#kitty-record').listeners.click();assert.equal(get('#kitty-record').disabled,true);assert.match(get('#record-status').textContent,/Listening/);
  get('#kitty-stop').listeners.click();await Promise.resolve();assert.equal(get('#kitty-replay').disabled,false);assert.equal(get('#kitty-recording').src,'blob:test');assert.equal(get('#kitty-recording').playbackRate,1.3);assert.ok(stopped>0,'Microphone tracks stopped after recording');
  get('#kitty-stop-all').listeners.click();assert.match(get('#record-status').textContent,/stopped/);assert.equal(get('#kitty-record').disabled,false);
  context.navigator.mediaDevices.getUserMedia=()=>new Promise(resolve=>permissionResolve=resolve);
  const pending=get('#kitty-record').listeners.click();get('#kitty-stop-all').listeners.click();const before=stopped;permissionResolve(stream);await pending;assert.ok(stopped>before,'Late microphone permission is closed after cancellation');
  context.navigator.mediaDevices.getUserMedia=async()=>{throw Object.assign(new Error('denied'),{name:'NotAllowedError'});};await get('#kitty-record').listeners.click();assert.match(get('#record-status').textContent,/permission wasn’t granted/);assert.equal(get('#kitty-record').disabled,false);
  get('#kitty-repeat-text').value='Hello Gurmhar';get('#kitty-repeat-form').listeners.submit({preventDefault(){}});assert.equal(get('#kitty-bubble').textContent,'Hello Gurmhar');assert.match(get('#kitty-activity').textContent,/read my words/);
  const notes=[];let audioStops=0;
  const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}});
  class AudioContext {
    constructor(){this.currentTime=0;this.destination={};}
    resume(){return Promise.resolve();}
    createOscillator(){const node={frequency:param(),connect(){},disconnect(){},start(t){node.startAt=t;notes.push(node);},stop(t){node.stopAt=t;audioStops++;}};return node;}
    createGain(){return {gain:param(),connect(){},disconnect(){}};}
    createBiquadFilter(){return {frequency:param(),Q:param(),connect(){},disconnect(){}};}
  }
  window.AudioContext=AudioContext;
  await get('#kitty-sing').listeners.click();assert.equal(notes.length,25,'The entire four-phrase birthday melody is scheduled');assert.match(get('#kitty-activity').textContent,/Happy Birthday/);assert.ok(notes[24].startAt>9,'The final phrase plays, not just the opening notes');
  get('#kitty-stop-all').listeners.click();assert.ok(audioStops>=50,'Stop cancels every scheduled note');
  get('#kitty-boop').listeners.click();await new Promise(resolve=>setImmediate(resolve));assert.equal(notes.length,26,'A tap makes one long meow');assert.ok(notes[25].stopAt-notes[25].startAt>1.3);assert.match(get('#kitty-bubble').textContent,/meowww/i);get('#kitty-stop-all').listeners.click();
  const previous=notes.length,pendingSong=get('#kitty-sing').listeners.click();get('#kitty-stop-all').listeners.click();await pendingSong;assert.equal(notes.length,previous,'Stopping during audio startup prevents late sound');
  let spoken;const femaleVoice={name:'Microsoft Zira',lang:'en-US'},maleVoice={name:'Microsoft David',lang:'en-US'};
  context.speechSynthesis=window.speechSynthesis={getVoices:()=>[maleVoice,femaleVoice],cancel(){},speak(u){spoken=u;u.onstart();},speaking:true};
  context.SpeechSynthesisUtterance=class {constructor(text){this.text=text;}};
  get('#kitty-repeat-text').value='Hello Gurmhar';get('#kitty-repeat-form').listeners.submit({preventDefault(){}});await new Promise(resolve=>setImmediate(resolve));assert.equal(spoken.voice,femaleVoice,'Kitty prefers a female English voice');assert.equal(spoken.pitch,1.8);spoken.onend();get('#kitty-stop-all').listeners.click();
  console.log('Passed: microphone lifecycle, birthday melody, long meow, cancellation, and feminine kitty voice selection.');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
