// A two-octave Web Audio sketch. No samples or microphone access required.
(() => {
  const keys = document.querySelector('.keybed');
  const note = document.querySelector('#note');
  const names = ['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
  const letters = 'AWSEDFTGYHUJKOLP;'.split('');
  const buttons = [];
  let context, white = 0;
  const compact = matchMedia('(max-width:620px)');
  function showRange() {
    note.textContent = compact.matches ? 'C4 – C5' : 'C4 – C6';
  }
  showRange();
  compact.addEventListener('change', showRange);

  function strike(index) {
    context ||= new AudioContext();
    if (context.state === 'suspended') context.resume();
    const key = buttons[index];
    const now = context.currentTime;
    const voice = context.createOscillator();
    const amplitude = context.createGain();
    voice.type = 'triangle';
    voice.frequency.value = 440 * 2 ** ((index - 9) / 12);
    amplitude.gain.setValueAtTime(0, now);
    amplitude.gain.linearRampToValueAtTime(.16, now + .012);
    amplitude.gain.exponentialRampToValueAtTime(.0001, now + 1.35);
    voice.connect(amplitude).connect(context.destination);
    voice.start(now);
    voice.stop(now + 1.4);
    note.textContent = key.getAttribute('aria-label');
    key.classList.add('struck');
    setTimeout(() => key.classList.remove('struck'), 180);
  }

  for (let i = 0; i <= 24; i++) {
    const pitch = names[i % 12];
    const key = document.createElement('button');
    key.setAttribute('aria-label', pitch + (4 + Math.floor(i/12)));
    key.textContent = letters[i] || '';
    if (pitch.endsWith('♯')) {
      key.className = 'black';
      key.style.setProperty('--x', white);
    } else white++;
    key.onclick = () => strike(i);
    keys.append(key);
    buttons.push(key);
  }
  document.addEventListener('keydown', e => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('header,input,textarea,[contenteditable]')) return;
    const i = letters.indexOf(e.key.toUpperCase());
    if (i === -1 || !buttons[i].offsetWidth) return;
    const rect = keys.getBoundingClientRect();
    if (rect.top >= 0 && rect.bottom <= innerHeight) strike(i);
  });
})();
