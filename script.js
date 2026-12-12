const dialog = document.querySelector('#detail-dialog');
const dialogContent = document.querySelector('#dialog-content');
document.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) { const bounds = dialog.getBoundingClientRect(); if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close(); } });
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-filter]').forEach(filter => { const active = filter === button; filter.classList.toggle('active', active); filter.setAttribute('aria-pressed', String(active)); });
  document.querySelectorAll('[data-category]').forEach(card => { card.hidden = button.dataset.filter !== 'all' && card.dataset.category !== button.dataset.filter; });
}));
document.querySelectorAll('.memory-card').forEach(card => card.addEventListener('click', () => {
  const image = card.querySelector('img').cloneNode(); image.removeAttribute('loading');
  const caption = document.createElement('p'); caption.className = 'handwritten'; caption.id = 'dialog-title'; caption.textContent = card.dataset.caption;
  dialogContent.replaceChildren(image, caption); dialog.setAttribute('aria-labelledby', 'dialog-title'); dialog.showModal();
}));
const catMessages = ['Meow! You make my day purr-fect. ♡', 'A little fluff and a lot of love! ♡', 'Your fluffy kitchen helper says hello! ♡'];
let catGreeting = 0;
let kittyAudio;
async function petKitty() {
  document.querySelector('#cat-message').textContent = catMessages[catGreeting++ % catMessages.length];
  document.querySelector('.kitty-speech').textContent = 'Meow meow! ♡';
  document.querySelectorAll('.cat-banner, .floating-kitty').forEach(el => {el.classList.remove('meowing'); void el.offsetWidth; el.classList.add('meowing');});
  const heart=document.createElement('span');heart.className='kitty-heart';heart.textContent='♡';heart.setAttribute('aria-hidden','true');document.body.append(heart);setTimeout(()=>heart.remove(),1300);
  try {
    const AudioClass=window.AudioContext||window.webkitAudioContext;
    if (!AudioClass) throw new Error('Audio unavailable');
    kittyAudio ||= new AudioClass(); await kittyAudio.resume();
    // Two soft synthesized meows, played only after the visitor presses a button.
    const now=kittyAudio.currentTime;
    for(let i=0;i<2;i++){
      const start=now+i*.65,voice=kittyAudio.createOscillator(),filter=kittyAudio.createBiquadFilter(),volume=kittyAudio.createGain();
      voice.type='sawtooth';voice.frequency.setValueAtTime(540,start);voice.frequency.exponentialRampToValueAtTime(850,start+.12);voice.frequency.exponentialRampToValueAtTime(390,start+.5);
      filter.type='bandpass';filter.Q.value=2.2;filter.frequency.setValueAtTime(1300,start);filter.frequency.exponentialRampToValueAtTime(700,start+.5);
      volume.gain.setValueAtTime(0,start);volume.gain.linearRampToValueAtTime(.12,start+.06);volume.gain.exponentialRampToValueAtTime(.001,start+.55);
      voice.connect(filter);filter.connect(volume);volume.connect(kittyAudio.destination);voice.start(start);voice.stop(start+.56);voice.onended=()=>{voice.disconnect();filter.disconnect();volume.disconnect();};
    }
  } catch { document.querySelector('#cat-message').textContent='Meow meow! ♡ Sound isn’t available in this browser.'; }
}
document.querySelector('#meow').textContent='Hear my kitty meow ♡';
document.querySelector('#meow').addEventListener('click',petKitty);
document.querySelector('#floating-kitty').addEventListener('click',petKitty);
