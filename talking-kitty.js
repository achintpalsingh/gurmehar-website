(() => {
  const $=s=>document.querySelector(s),stage=$('#kitty-stage'),bubble=$('#kitty-bubble'),activity=$('#kitty-activity'),record=$('#kitty-record'),stopButton=$('#kitty-stop'),replay=$('#kitty-replay'),recordStatus=$('#record-status'),audio=$('#kitty-recording');
  let recorder,stream,recordTimer,seconds=0,url,requestId=0,songAudio,songNodes=[],songTimers=[],danceTimer,speechTimer,boopTimer,boops=0;
  const setActivity=(text,mode='')=>{activity.textContent=text;stage.classList.remove('is-speaking','is-dancing','is-listening','is-booped');if(mode)stage.classList.add(mode);};
  function stopMedia(){clearInterval(recordTimer);if(recorder?.state==='recording')recorder.stop();stream?.getTracks().forEach(t=>t.stop());stream=null;}
  function stopAll(){window.KittyDance?.stop();requestId++;clearTimeout(speechTimer);clearTimeout(danceTimer);clearTimeout(boopTimer);songTimers.forEach(clearTimeout);songTimers=[];songNodes.forEach(n=>{try{n.stop();}catch{}});songNodes=[];if('speechSynthesis'in window)speechSynthesis.cancel();audio.pause();audio.currentTime=0;stopMedia();record.disabled=false;stopButton.disabled=true;setActivity('Ready for a little chat!');}
  async function speak(text,keepUpset=false){
    const id=requestId;bubble.textContent=text;
    function settled(){if(id!==requestId)return;if(keepUpset){bubble.textContent='Gentle pats make me purr. ♡';setActivity('All fluffy again!');}else setActivity('What shall we do next?');}
    if(!('speechSynthesis'in window)){setActivity('You can read my words in the speech bubble.');if(keepUpset)boopTimer=setTimeout(settled,2200);return;}
    let voices=speechSynthesis.getVoices();
    if(!voices.length){await new Promise(resolve=>{let timer;const ready=()=>{clearTimeout(timer);speechSynthesis.removeEventListener?.('voiceschanged',ready);resolve();};speechSynthesis.addEventListener?.('voiceschanged',ready,{once:true});timer=setTimeout(ready,700);});voices=speechSynthesis.getVoices();}
    if(id!==requestId)return;
    const english=voices.filter(v=>v.lang?.startsWith('en'));
    const female=english.find(v=>/zira|samantha|victoria|karen|moira|tessa|serena|aria|jenny|sonia|emma|ava|susan|hazel|female/i.test(v.name||''));
    const u=new SpeechSynthesisUtterance(text);u.pitch=1.8;u.rate=1.07;u.volume=.8;u.lang='en-CA';u.voice=female||english.find(v=>v.lang==='en-CA')||english[0]||null;
    u.onstart=()=>{if(id!==requestId)return;if(keepUpset){activity.textContent='Please be gentle with the kitty.';}else setActivity('Meow Meow is talking…','is-speaking');};
    u.onend=()=>{clearTimeout(speechTimer);settled();};
    u.onerror=()=>{if(id!==requestId)return;clearTimeout(speechTimer);if(keepUpset)boopTimer=setTimeout(settled,2200);else setActivity('My words are in the speech bubble. Voice may be unavailable here.');};
    if(!keepUpset)setActivity('Meow Meow is talking…','is-speaking');speechSynthesis.speak(u);
    speechTimer=setTimeout(()=>{if(id!==requestId)return;if(!speechSynthesis.speaking){if(keepUpset)settled();else setActivity('My words are in the speech bubble.');}},4500);
  }
  function echo(){stopAll();if(!url)return;audio.playbackRate=1.3;audio.preservesPitch=false;audio.webkitPreservesPitch=false;audio.mozPreservesPitch=false;bubble.textContent='Your words, my squeaky little voice! ♡';audio.play().then(()=>setActivity('Meow Meow is repeating you!','is-speaking')).catch(()=>{recordStatus.textContent='Press Play on the audio player to hear your recording.';});}
  audio.addEventListener('ended',()=>setActivity('That was purr-fect! Want to try again?'));audio.addEventListener('pause',()=>{if(!recorder||recorder.state!=='recording')stage.classList.remove('is-speaking');});audio.addEventListener('play',()=>setActivity('Meow Meow is repeating you!','is-speaking'));
  record.addEventListener('click',async()=>{
    stopAll();const id=++requestId;record.disabled=true;stopButton.disabled=false;
    if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){recordStatus.textContent='Voice recording isn’t available here. Try this localhost page in Chrome or Edge, or type a message below.';record.disabled=false;stopButton.disabled=true;return;}
    recordStatus.textContent='Waiting for microphone permission…';
    try{
      const incoming=await navigator.mediaDevices.getUserMedia({audio:true});if(id!==requestId){incoming.getTracks().forEach(t=>t.stop());return;}stream=incoming;
      const chunks=[];const mime=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus'].find(t=>MediaRecorder.isTypeSupported(t));recorder=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);const thisRecorder=recorder;
      thisRecorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
      thisRecorder.onstop=()=>{
        if(id!==requestId)return;clearInterval(recordTimer);stream?.getTracks().forEach(t=>t.stop());stream=null;record.disabled=false;stopButton.disabled=true;
        if(!chunks.length){recordStatus.textContent='No voice captured. Try recording again.';setActivity('Let’s try that again.');return;}
        if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(new Blob(chunks,{type:thisRecorder.mimeType}));audio.src=url;audio.hidden=false;replay.disabled=false;recordStatus.textContent='Recorded! Kitty is repeating your voice. Press Record to replace this clip.';echo();
      };
      thisRecorder.onerror=()=>{stopAll();recordStatus.textContent='Recording stopped. Please try again.';};
      seconds=0;thisRecorder.start();recordStatus.textContent='Listening… 8 seconds left';setActivity('I’m listening! Say something silly.','is-listening');bubble.textContent='Your turn! I’ll repeat after you. ♡';recordTimer=setInterval(()=>{seconds++;recordStatus.textContent=`Listening… ${8-seconds} seconds left`;if(seconds>=8)stopMedia();},1000);
    }catch(e){if(id!==requestId)return;stopAll();recordStatus.textContent=e.name==='NotAllowedError'?'Microphone permission wasn’t granted. You can still type a message for Kitty.':'I couldn’t open the microphone. Check that one is connected, or type below.';}
  });
  stopButton.addEventListener('click',()=>{if(recorder?.state==='recording'){stopMedia();}else{stopAll();recordStatus.textContent='Microphone request cancelled. You can try again anytime.';}});
  replay.addEventListener('click',echo);
  $('#kitty-stop-all').addEventListener('click',()=>{stopAll();recordStatus.textContent='Sound and microphone stopped.';});
  $('#kitty-repeat-form').addEventListener('submit',e=>{e.preventDefault();const text=$('#kitty-repeat-text').value.trim();if(!text)return;stopAll();speak(text);});
  const answers=[
    [/\b(joke|funny|laugh)\b/i,'Why did the cookie go to the doctor? It felt crummy! Meow-ha-ha!'],
    [/\b(hello|hi|hey)\b/i,'Hello, little star! I’m Meow Meow. We can chat about Gurmhar, repeat a silly message, or sing a meow song.'],
    [/\b(colou?r|purple)\b/i,'Gurmhar loves purple! Her happy place is full of princess sparkle and fluffy white cats.'],
    [/\b(cook|food|dish|pasta|chicken|cookies|maggi|noodles|bake)\b/i,'Chef Gurmhar loves making chicken, cookies, Maggi, and pasta! Open My kitchen to find recipes you can make with a grown-up.'],
    [/\b(travel|trip|adventure|america|punta|india|memories)\b/i,'Gurmhar has happy memories from America, Punta Cana, and India. One special America trip was for her baby brother! She hopes to visit India again.'],
    [/\b(family|brother)\b/i,'Gurmhar loves her family very much, including her baby brother. Family time is one of her favourite ingredients for a happy day!'],
    [/\b(friend|gursanj|toys|play)\b/i,'Gurmhar loves playing with toys and her friend Gursanj. You can also play her seven little arcade games!'],
    [/\b(subject|math|english|study|learn|school)\b/i,'Gurmhar’s favourite subjects are math and English. She loves learning new things!'],
    [/\b(cat|kitty|fur|white|animal)\b/i,'Fluffy white cats have Gurmhar’s heart! I’m her pretend white kitty, Meow Meow. Purr, purr!'],
    [/\b(name|who|about|gurmhar|gurmehar|gurmhar|age|old)\b/i,'Gurmhar Kaur is nine years old, a little chef, a curious learner, and a princess at heart. She loves cooking, her family, adventures, and all things purple!'],
    [/\b(sing|song|music)\b/i,'Press Happy Birthday in meows and I’ll sing a birthday meow-lody!'],
    [/\b(dance)\b/i,'Tap Dance with me and we can do the fluffy-paw wiggle together!'],
    [/\b(thank|love|nice)\b/i,'A big fluffy thank-you! You make this little kitchen brighter. ♡']
  ];
  function ask(text){if(/\b(sing|song|birthday)\b/i.test(text)){singBirthday();return;}stopAll();const reply=answers.find(([pattern])=>pattern.test(text))?.[1]||'I know a few things from Gurmhar’s scrapbook! Ask me about her favourite foods, colour, family, travels, or school subjects. I can tell a silly joke too.';const log=$('#kitty-chat-log');for(const [who,t]of[['You',text],['Meow Meow',reply]]){const p=document.createElement('p');const b=document.createElement('strong');b.textContent=who+': ';p.append(b,document.createTextNode(t));log.append(p);}while(log.children.length>12)log.firstElementChild.remove();log.scrollTop=log.scrollHeight;if($('#kitty-read-aloud').checked)speak(reply);else{bubble.textContent=reply;setActivity('A little answer, just for you.');}}
  $('#kitty-chat-form').addEventListener('submit',e=>{e.preventDefault();const input=$('#kitty-question');const text=input.value.trim();if(text){ask(text);input.value='';}});document.querySelectorAll('[data-kitty-question]').forEach(b=>b.addEventListener('click',()=>ask(b.dataset.kittyQuestion)));
  function boop(){stopAll();boops++;const id=requestId;bubble.textContent='Meowww… don’t hit the kitty! Gentle pats, please.';void stage.offsetWidth;setActivity('Please don’t hit the kitty. Gentle pats!','is-booped');
    soundReady(id).then(ready=>{if(ready)meowNote(780,songAudio.currentTime,1.35,true);}).catch(()=>{});
    boopTimer=setTimeout(()=>speak('Please don’t hit the kitty. Gentle pats, please.',true),1450);
  }
  $('#kitty-boop').addEventListener('click',boop);$('#kitty-character').addEventListener('click',boop);
  $('#kitty-dance').addEventListener('click',()=>{stopAll();window.KittyDance?.start();});
  // A voiced meow: a pitched source with moving vowel-like resonances.
  function meowNote(frequency,start,duration,longCry=false){
    const voice=songAudio.createOscillator(),volume=songAudio.createGain();
    voice.type='sawtooth';voice.frequency.setValueAtTime(frequency*.88,start);
    voice.frequency.exponentialRampToValueAtTime(frequency,start+.06);
    voice.frequency.setValueAtTime(frequency,start+duration*.6);
    voice.frequency.exponentialRampToValueAtTime(frequency*(longCry?.55:.88),start+duration);
    volume.gain.setValueAtTime(0,start);volume.gain.linearRampToValueAtTime(.17,start+.035);volume.gain.exponentialRampToValueAtTime(.001,start+duration);
    const mouth=songAudio.createBiquadFilter(),soft=songAudio.createBiquadFilter();
    mouth.type='bandpass';mouth.Q.value=2.8;mouth.frequency.setValueAtTime(1550,start);mouth.frequency.exponentialRampToValueAtTime(620,start+duration);
    soft.type='lowpass';soft.frequency.value=2500;voice.connect(mouth);mouth.connect(soft);soft.connect(volume);volume.connect(songAudio.destination);
    voice.start(start);voice.stop(start+duration+.03);songNodes.push(voice);
    voice.onended=()=>{voice.disconnect();mouth.disconnect();soft.disconnect();volume.disconnect();};
  }
  async function soundReady(id){const AudioClass=window.AudioContext||window.webkitAudioContext;if(!AudioClass)return false;songAudio ||=new AudioClass();await songAudio.resume();return id===requestId;}
  async function singBirthday(){
    stopAll();const id=requestId;
    bubble.textContent='♫ Happy Birthday, in meows! ♫';
    try{
      if(!await soundReady(id)){if(id===requestId)setActivity('Sound is unavailable here. Try the page in Chrome or Edge.');return;}
      setActivity('Singing Happy Birthday in meows!','is-speaking');
      // Traditional Happy Birthday melody in C: four complete phrases.
      const phrases=[[[67,.75],[67,.25],[69,1],[67,1],[72,1],[71,2]],[[67,.75],[67,.25],[69,1],[67,1],[74,1],[72,2]],[[67,.75],[67,.25],[79,1],[76,1],[72,1],[71,1],[69,1]],[[77,.75],[77,.25],[76,1],[72,1],[74,1],[72,2]]];
      const beat=.46;let offset=0;
      phrases.forEach((phrase,i)=>{
        const phraseStart=offset;
        songTimers.push(setTimeout(()=>{bubble.textContent=i===2?'♫ Meow meow, dear Gurmhar, meow meow! ♫':'♫ Meow meow, meow meow, meow meow! ♫';},phraseStart*1000));
        phrase.forEach(([midi,length])=>{const duration=length*beat;meowNote(440*Math.pow(2,(midi-69)/12),songAudio.currentTime+offset,Math.max(.08,duration-.035));offset+=duration;});offset+=.16;
      });
      songTimers.push(setTimeout(()=>{songNodes=[];bubble.textContent='Happy Birthday, Gurmhar! A big fluffy birthday wish! ♡';setActivity('Birthday meows complete! Make a wish.');},(offset+.1)*1000));
    }catch{if(id===requestId)setActivity('Sound isn’t available here. Try again in Chrome or Edge.');}
  }
  $('#kitty-sing').textContent='♫ Happy Birthday in meows';
  $('#kitty-sing').addEventListener('click',singBirthday);
  const tabs=[$('#echo-tab'),$('#chat-tab')];function selectTab(index){stopAll();tabs.forEach((t,i)=>{t.setAttribute('aria-selected',String(i===index));t.tabIndex=i===index?0:-1;$('#'+t.getAttribute('aria-controls')).hidden=i!==index;});}
  tabs.forEach((t,i)=>{t.addEventListener('click',()=>selectTab(i));t.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const n=e.key==='Home'?0:e.key==='End'?1:1-i;selectTab(n);tabs[n].focus();}});});
  window.addEventListener('pagehide',()=>{stopAll();if(url)URL.revokeObjectURL(url);});
})();
