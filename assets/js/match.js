// Only load a renderer when the match is on screen. The simulation never
// talks to a training host. Physics receives a bounded, read-only pose stream.
const match = document.querySelector('#match');
const el = selector => match.querySelector(selector);
const feed = el('.feed'), play = el('[data-tool=play]'), wide = el('[data-tool=wide]');
const expand = el('[data-tool=expand]'), whistle = el('.whistle'), clock = el('time');
const [left,right] = match.querySelectorAll('.score b');
const modes = [...match.querySelectorAll('button[data-mode]')];
const phone = matchMedia('(max-width:760px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const archive = new URL('../match/physics-replay.bin', import.meta.url).href;
const copy = window.refreshModelCopy;
const initial = () => location.hash === '#physics' ? 'physics' : 'animation';
let chosen = initial(), paused = reduced.matches, full = false, tactical = false;
let current, shown = false, notice;
const focus = () => (phone.matches || full) ? .5 : .68;
const visible = () => !document.hidden && !match.hidden && !document.querySelector('#game-studio')?.open && (shown || full);

function status(key) {
  if (feed.dataset.bm !== key) {
    feed.dataset.bm = key;
    copy();
  }
}
function buttons() {
  const failed = !!current?.failed;
  play.classList.toggle('paused', paused || failed);
  play.dataset.bmLabel = failed ? 'retry' : paused ? 'play' : 'pause';
  wide.disabled = failed;
  wide.dataset.bmLabel = tactical ? 'follow' : 'wide';
  wide.setAttribute('aria-pressed', String(tactical));
  expand.setAttribute('aria-expanded', String(full));
  expand.dataset.bmLabel = full ? 'close' : 'expand';
  modes.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === chosen)));
  el('.match-copy p').dataset.bm = chosen + 'Copy';
  copy();
}

async function latest() {
  const request = new AbortController();
  const timer = setTimeout(() => request.abort(), 2400);
  try {
    const r = await fetch('/api/blitzmodel/match', {
      cache:'no-store', mode:'same-origin', redirect:'error', signal:request.signal
    });
    if (!r.ok || !r.headers.get('content-type')?.includes('application/json')) return null;
    const d = await r.json();
    if (d.available === true && typeof d.id === 'string' && /^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/.test(d.id)
        && d.source === '/api/blitzmodel/match/clip/' + d.id + '.bin') return d.source;
  } catch { /* A static site has no feed. */ }
  finally { clearTimeout(timer); }
  return null;
}

function report(frame, session) {
  if (session !== current || session.failed) return;
  left.textContent = frame.score[0];
  right.textContent = frame.score[1];
  const n = Math.floor(frame.seconds);
  clock.textContent = String(Math.floor(n/60)).padStart(2,'0') + ':' + String(n%60).padStart(2,'0');
  status(chosen === 'animation' ? 'local' : session.fresh ? 'training' : 'replay');
  if (frame.handballs > session.hands) {
    whistle.hidden = false;
    clearTimeout(notice);
    notice = setTimeout(() => whistle.hidden = true, 4000);
  }
  session.hands = frame.handballs;
}
function fail(session) {
  if (session !== current) return;
  session.failed = true;
  session.player?.destroy();
  session.host.remove();
  status('still');
  buttons();
}
async function start() {
  const mode = chosen;
  const host = document.createElement('div');
  const session = current = {host};
  el('.render').replaceChildren(host);
  status('loading');
  try {
    const [module,source] = await Promise.all(mode === 'animation' ?
      [import('../match/animation.js'), null] : [import('../match/physics.js'), latest()]);
    if (session !== current) return;
    session.last = source;
    session.fresh = !!source;
    const player = await module.mount(host, {
      focus:focus(), source,
      onFrame:frame => report(frame,session),
      onError:() => {
        if (mode === 'animation') return fail(session);
        // A bad/missing segment is replayed locally by the physics renderer.
        session.fresh = false;
        session.last = null;
      },
      onEnded:async () => {
        if (session !== current || !visible()) return null;
        const next = await latest();
        if (session !== current) return null;
        const prior = session.last;
        session.last = next;
        session.fresh = !!next && next !== prior;
        if (next === prior) return null;
        return next || archive;
      }
    });
    if (session !== current || session.failed) { player.destroy(); return; }
    session.player = player;
    player.setFocus(focus());
    player.setView(tactical ? 'wide' : 'broadcast');
    sync();
  } catch { fail(session); }
}
function sync() {
  if (!visible()) { current?.player?.pause(); return; }
  if (!current) { start(); return; }
  if (paused) current.player?.pause();
  else current.player?.play();
}
function choose(mode) {
  if (chosen === mode && current && !current.failed) return;
  current?.player?.destroy();
  current = null;
  chosen = match.dataset.mode = mode;
  whistle.hidden = true;
  left.textContent = right.textContent = '–';
  clock.textContent = '--:--';
  buttons();
  sync();
}
function theater(value) {
  full = value;
  match.classList.toggle('expanded',full);
  document.body.classList.toggle('match-theater',full);
  document.querySelectorAll('body > header, body > footer, main > :not(.cover), .cover .controls')
    .forEach(n => n.inert = full);
  current?.player?.setFocus(focus());
  buttons();
  sync();
  expand.focus({preventScroll:true});
}
expand.onclick = () => theater(!full);
wide.onclick = () => {
  tactical = !tactical;
  current?.player?.setView(tactical ? 'wide' : 'broadcast');
  buttons();
};
play.onclick = () => {
  if (current?.failed) { paused = false; choose(chosen); return; }
  paused = !paused;
  buttons();
  sync();
};
modes.forEach(b => b.onclick = () => {
  const mode = b.dataset.mode;
  history.replaceState(null, '', '#' + mode);
  choose(mode);
});
addEventListener('hashchange', () => {
  if (/^#(animation|physics)$/.test(location.hash)) choose(initial());
});
addEventListener('keydown', e => { if (e.key === 'Escape' && full) theater(false); });
addEventListener('matchvisibility',sync);
document.addEventListener('visibilitychange',sync);
phone.addEventListener('change', () => current?.player?.setFocus(focus()));
reduced.addEventListener('change', () => { paused = reduced.matches; buttons(); sync(); });
choose(chosen);
new IntersectionObserver(([entry]) => { shown = entry.isIntersecting; sync(); }).observe(match);
