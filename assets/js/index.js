(() => {
  const plates = [...document.querySelectorAll('.plate')];
  const counter = document.querySelector('.counter');
  const caption = document.querySelector('.scene-title');
  const works = document.querySelectorAll('.works > a');
  let scene = 0;

  function change(delta) {
    scene = (scene + delta + plates.length) % plates.length;
    plates.forEach((el, i) => el.classList.toggle('current', i === scene));
    caption.href = works[scene].href;
    caption.textContent = works[scene].querySelector('h3').textContent;
    counter.firstElementChild.textContent = String(scene + 1).padStart(2,'0');
    counter.style.setProperty('--position', scene * 100 + '%');
  }
  document.querySelector('#previous').onclick = () => change(-1);
  document.querySelector('#next').onclick = () => change(1);
  document.querySelector('.gallery').addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') change(-1);
    if (e.key === 'ArrowRight') change(1);
  });
  const cover = document.querySelector('.cover');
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
