(() => {
  const $=s=>document.querySelector(s),stage=$('#kitty-stage'),bubble=$('#kitty-bubble'),activity=$('#kitty-activity'),panel=$('#kitty-dance-music'),status=$('#dance-music-status'),choice=$('#kitty-song');
  const tracks={gnarly:{title:'Gnarly · KATSEYE',video:'R2-yomhYAj4'},myway:{title:'My Way · KATSEYE',video:'1P8BbTY8gWo'},apt:{title:'APT. · ROSÉ & Bruno Mars',video:'ekr2nIex040'},cats:{title:'Funny Kitty Meow Party · original kitty song'}};
  let player,apiPromise,readyPromise,requested=false,generation=0,previewTimer,countdownTimer,seconds=30,localAudio,localNodes=[],localEndTimer;
  function track(){return tracks[choice.value]||tracks.gnarly;}
  function pose(dancing){stage.classList.remove('is-speaking','is-listening','is-booped');stage.classList.toggle('is-dancing',dancing);}
  function clearSound(){clearTimeout(previewTimer);clearInterval(countdownTimer);clearTimeout(localEndTimer);localNodes.forEach(n=>{try{n.stop();}catch{}});localNodes=[];if(player?.pauseVideo)try{player.pauseVideo();}catch{}}
  function stop(){generation++;requested=false;clearSound();pose(false);panel.hidden=true;$('#dance-preview-note').textContent='Choose a song · previews last up to 30 seconds.';}
  function finish(message='That’s 30 seconds! Pick another song for a new dance.'){stop();activity.textContent=message;bubble.textContent='A big fluffy round of applause! ♡';$('#dance-preview-note').textContent=message;}
  function armLimit(){seconds=30;$('#dance-preview-note').textContent='30 seconds left in this dance';previewTimer=setTimeout(()=>finish(),30000);countdownTimer=setInterval(()=>{seconds=Math.max(0,seconds-1);$('#dance-preview-note').textContent=`${seconds} seconds left in this dance`;},1000);}
  function playing(){pose(true);activity.textContent=`Meow Meow is dancing to ${track().title.split(' · ')[0]}!`;bubble.textContent='Paw wave, side step, spin… and jump! ♫';status.textContent=`Playing ${track().title}`;}
  function loadAPI(){
    if(window.YT?.Player)return Promise.resolve();if(apiPromise)return apiPromise;
    apiPromise=new Promise((resolve,reject)=>{const old=window.onYouTubeIframeAPIReady;const timeout=setTimeout(()=>{apiPromise=null;reject(new Error('Music player timed out'));},12000);window.onYouTubeIframeAPIReady=()=>{clearTimeout(timeout);if(typeof old==='function')old();resolve();};const script=document.createElement('script');script.src='https://www.youtube.com/iframe_api';script.async=true;script.onerror=()=>{clearTimeout(timeout);apiPromise=null;reject(new Error('Music player unavailable'));};document.head.append(script);});return apiPromise;
  }
  async function ready(){
    if(readyPromise)return readyPromise;
    readyPromise=(async()=>{await loadAPI();return new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>{readyPromise=null;reject(new Error('Video player timed out'));},15000);
      player=new window.YT.Player('kitty-dance-player',{width:'100%',height:'240',videoId:track().video||tracks.gnarly.video,host:'https://www.youtube-nocookie.com',playerVars:{playsinline:1,origin:location.origin,rel:0},events:{
        onReady:e=>{clearTimeout(timeout);resolve(e.target);},
        onStateChange:e=>{
          if(!requested){if(e.data===1)try{player.pauseVideo();}catch{}return;}
          if(!track().video)return;
          if(e.data===1)playing();
          else if(e.data===2||e.data===3){pose(false);activity.textContent=e.data===2?'Music paused. Kitty is catching her breath.':'Waiting for the music…';status.textContent=e.data===2?'Paused · press Play below to keep dancing.':'Buffering…';}
          else if(e.data===0)finish('Preview finished! Choose a song to dance again.');
        },
        onAutoplayBlocked:()=>{if(requested){pose(false);status.textContent='Press Play in the YouTube player below to start the music and Kitty’s dance.';}},
        onError:e=>{clearTimeout(timeout);if(requested){pose(false);status.textContent='YouTube couldn’t play this video here. Use the official video link below, or try Funny Kitty Meow Party.';activity.textContent='The music player is unavailable.';}reject(new Error('YouTube player error '+e.data));}
      }});
    });})();return readyPromise;
  }
  async function catSong(id){
    const AudioClass=window.AudioContext||window.webkitAudioContext;if(!AudioClass)throw new Error('Audio unavailable');localAudio ||=new AudioClass();await localAudio.resume();if(id!==generation||!requested)return;
    const tune=[72,76,79,76,74,72,67,72,76,74,79,81,79,76,74,72];
    for(let i=0;i<48;i++){
      const at=localAudio.currentTime+i*.5,frequency=440*Math.pow(2,(tune[i%tune.length]-69)/12),voice=localAudio.createOscillator(),filter=localAudio.createBiquadFilter(),volume=localAudio.createGain();voice.type='sawtooth';voice.frequency.setValueAtTime(frequency*.9,at);voice.frequency.exponentialRampToValueAtTime(frequency,at+.06);voice.frequency.exponentialRampToValueAtTime(frequency*.78,at+.43);filter.type='bandpass';filter.Q.value=2.5;filter.frequency.setValueAtTime(1600,at);filter.frequency.exponentialRampToValueAtTime(650,at+.43);volume.gain.setValueAtTime(0,at);volume.gain.linearRampToValueAtTime(.13,at+.04);volume.gain.exponentialRampToValueAtTime(.001,at+.45);voice.connect(filter);filter.connect(volume);volume.connect(localAudio.destination);voice.start(at);voice.stop(at+.47);localNodes.push(voice);voice.onended=()=>{voice.disconnect();filter.disconnect();volume.disconnect();};
    }
    playing();bubble.textContent='♫ Meow meow, purr purr, wiggle those paws! ♫';localEndTimer=setTimeout(()=>finish('Meow song finished! Pick another song for more giggles.'),24500);
  }
  window.KittyDance={
    async start(){
      stop();const id=++generation;requested=true;panel.hidden=false;const selected=track();$('#dance-track-title').textContent=`Dance music · ${selected.title}`;$('#dance-video-wrap').hidden=!selected.video;const link=$('#dance-video-link');link.hidden=!selected.video;if(selected.video){link.href=`https://www.youtube.com/watch?v=${selected.video}`;link.textContent='Open the official full version on YouTube';}
      status.textContent=`Loading ${selected.title}…`;bubble.textContent='My dance party is getting ready! ♫';activity.textContent='Loading the music…';armLimit();
      try{if(!selected.video){await catSong(id);return;}const p=await ready();if(id!==generation||!requested)return;p.loadVideoById({videoId:selected.video,startSeconds:0,endSeconds:30});status.textContent='Press Play below if the music doesn’t start automatically.';}
      catch{if(id!==generation||!requested)return;pose(false);status.textContent='The music couldn’t load here. Try the official link or Funny Kitty Meow Party.';activity.textContent='The music player is unavailable.';}
    },stop
  };
  choice.addEventListener('change',()=>{stop();activity.textContent=`Ready to dance to ${track().title.split(' · ')[0]}!`;bubble.textContent='Press Dance with me when you’re ready. ♫';});
  window.addEventListener('pagehide',()=>{stop();player?.destroy?.();});
})();
