(() => {
  let sceneTimer,trailTimer,scene,active=false,lastTrail=0,magicAudio;
  const button=document.querySelector('#magic');
  function finish(){scene?.remove();scene=null;active=false;document.body.classList.remove('fairytale-active');button.disabled=false;button.textContent='More fairy-tale magic ✧';clearTimeout(sceneTimer);clearTimeout(trailTimer);}
  button.textContent='Fairy-tale magic ✧';
  button.addEventListener('click',()=>{
    finish();active=true;button.disabled=true;document.body.classList.add('fairytale-active');
    const themes=[['Welcome to Gurmhar’s fairy tale','Where little chefs have big dreams ♡'],['A royal sprinkle of wonder','Wishes, whiskers & a little kitchen magic ♡'],['Once upon a purple kitchen…','A princess chef made something wonderful ♡']];
    const [title,subtitle]=themes[Math.floor(Math.random()*themes.length)];document.querySelector('#magic-status').textContent=title+'. '+subtitle;
    scene=document.createElement('div');scene.className='fairytale-scene';scene.setAttribute('aria-hidden','true');
    const heading=document.createElement('div');heading.className='fairytale-title';heading.textContent=title;const small=document.createElement('small');small.textContent=subtitle;heading.append(small);scene.append(heading);
    const castle=document.createElement('div');castle.className='fairytale-castle';castle.textContent='🏰';scene.append(castle);
    for(const text of ['🦄','🐈']){const friend=document.createElement('span');friend.className='magic-themes';friend.textContent=text;scene.append(friend);}
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const symbols=['🦋','✦','✧','♡','🌸','🫧','👑'];for(let i=0;i<42;i++){const item=document.createElement('span');item.className='magic-traveler';item.textContent=symbols[i%symbols.length];item.style.setProperty('--x',`${Math.random()*95}%`);item.style.setProperty('--size',`${18+Math.random()*23}px`);item.style.setProperty('--duration',`${3+Math.random()*2}s`);item.style.setProperty('--delay',`${Math.random()*1.5}s`);item.style.setProperty('--drift',`${(Math.random()-.5)*180}px`);scene.append(item);}
    }
    document.body.append(scene);sceneTimer=setTimeout(finish,6200);
    try{const AudioClass=window.AudioContext||window.webkitAudioContext;if(!AudioClass)return;magicAudio ||=new AudioClass();magicAudio.resume().then(()=>{[523.25,659.25,783.99,1046.5].forEach((frequency,i)=>{const o=magicAudio.createOscillator(),g=magicAudio.createGain(),t=magicAudio.currentTime+i*.18;o.type='sine';o.frequency.value=frequency;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.06,t+.03);g.gain.exponentialRampToValueAtTime(.001,t+.7);o.connect(g);g.connect(magicAudio.destination);o.start(t);o.stop(t+.75);o.onended=()=>{o.disconnect();g.disconnect();};});}).catch(()=>{});}catch{}
  });
  document.addEventListener('pointermove',event=>{if(!active||matchMedia('(prefers-reduced-motion: reduce)').matches||Date.now()-lastTrail<75)return;lastTrail=Date.now();const dot=document.createElement('span');dot.className='magic-trail';dot.textContent='✧';dot.setAttribute('aria-hidden','true');dot.style.left=event.clientX+'px';dot.style.top=event.clientY+'px';document.body.append(dot);setTimeout(()=>dot.remove(),1100);});
})();
