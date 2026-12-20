(() => {
  const plates = [...document.querySelectorAll('.plate')];
  const counter = document.querySelector('.counter');
  const caption = document.querySelector('.scene-title');
  const works = document.querySelectorAll('.works > a');
  let scene = -1;
  const match = document.querySelector('#match');

  function change(delta) {
    if (match.classList.contains('expanded')) return;
    const count = plates.length + 1;
    scene = (scene + 1 + delta + count) % count - 1;
    const playing = scene === -1;
    match.hidden = !playing;
    cover.classList.toggle('showing-match', playing);
    cover.querySelector('.intro').hidden = listen.hidden = playing;
    if (playing) audio.pause();
    window.dispatchEvent(new Event('matchvisibility'));
    plates.forEach((el, i) => el.classList.toggle('current', i === scene));
    caption.href = works[playing ? plates.length : scene].href;
    caption.textContent = works[playing ? plates.length : scene].querySelector('h3').textContent;
    counter.firstElementChild.textContent = String(scene + 2).padStart(2,'0');
    counter.style.setProperty('--position', (scene + 1) * 100 + '%');
  }
  document.querySelector('#previous').onclick = () => change(-1);
  document.querySelector('#next').onclick = () => change(1);
  document.querySelector('.gallery').addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') change(-1);
    if (e.key === 'ArrowRight') change(1);
  });
  const cover = document.querySelector('.cover');
  // Static double-click preview cannot import browser modules. Keep a labelled poster.
  if (location.protocol === 'file:') {
    match.querySelector('.feed').dataset.bm = 'still';
    match.querySelector('.view-tools').hidden = true;
    match.querySelector('.score').hidden = match.querySelector('time').hidden = true;
    const preview = mode => {
      match.dataset.mode = mode;
      match.querySelector('.match-copy p').dataset.bm = mode+'Copy';
      match.querySelectorAll('.modes button').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.mode === mode)));
      window.refreshModelCopy?.();
    };
    match.querySelectorAll('.modes button').forEach(b => b.onclick=()=>preview(b.dataset.mode));
    preview(location.hash==='#physics'?'physics':'animation');
  }
  let start;
  cover.addEventListener('touchstart', e => start = e.touches[0], {passive:true});
  cover.addEventListener('touchend', e => {
    if (!start || e.touches.length) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(50, 2*Math.abs(dy))) change(dx < 0 ? 1 : -1);
    start = null;
  });

  const audio = cover.querySelector('audio');
  const listen = cover.querySelector('.listen');
  window.addEventListener('hashchange', () => {
    if (/^#(animation|physics)$/.test(location.hash) && scene !== -1) change(-1 - scene);
  });
  audio.volume = .6;
  listen.onclick = () => {
    if (audio.paused) audio.play().catch(() => listen.setAttribute('aria-pressed','false'));
    else audio.pause();
  };
  audio.onplay = () => listen.setAttribute('aria-pressed','true');
  audio.onpause = () => listen.setAttribute('aria-pressed','false');
  audio.onended = audio.onpause;
  const dialog = document.querySelector('#screening');
  const video = dialog.querySelector('video');
  const choices = [...dialog.querySelectorAll('[data-demo]')];
  function play(btn) {
    audio.pause();
    choices.forEach(el => el.setAttribute('aria-pressed', String(el === btn)));
    video.src = 'assets/video/' + btn.dataset.demo + '-demo.mp4';
    video.play().catch(() => { /* Native controls remain available. */ });
  }
  document.querySelector('#demos').onclick = () => {
    dialog.showModal();
    play(choices[scene] || choices[0]);
  };
  choices.forEach(btn => btn.onclick = () => play(btn));
  dialog.querySelector('#dismiss').onclick = () => dialog.close();
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
  dialog.onclose = () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
  };
  window.addEventListener('pagehide', () => { audio.pause(); video.pause(); });

  // Keep previously shared links to homepage sections useful.
  function openNote() {
    const note = document.getElementById(location.hash.slice(1));
    if (note && note.matches('.notes details')) note.open = true;
  }
  window.addEventListener('hashchange', openNote);
  openNote();
})();
