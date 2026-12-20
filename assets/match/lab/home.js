(() => {
  // Integer counters and clocks only, from a verified local lab export.
  // These are not inferred from the animation and do not advance on a timer.
  const snapshot = {
    updatedAt: '2026-12-20T07:49:50Z',
    brain: {round:979, games:140976},
    body: {generation:12270, episodes:2355840},
    match: {falls:758, standUps:595, clock:3314.8, contacts:1195, segments:378}
  };
  const copy = {
    title:['训练总览','Training overview'], watch:['观看物理模拟','Watch physics'],
    history:['折线显示两队比分变化','Lines show the recorded scores'],
    replays:['物理比赛回看','Physics replays'],
    tactics:['战术对抗','Tactics'], moving:['迎球训练','Moving ball'], fusion:['物理实战','Match physics'],
    games:['场','matches'], rounds:['累计训练轮数','Rounds'],
    attempts:['次试踢','attempts'], generation:['训练代数','Generation'],
    contacts:['次触球','touches'], falls:['倒地','Falls'], rise:['自主起身','Recoveries'],
    offline:['历史录像需要连接训练片段服务。当前可观看内置物理回放。','Connect the training feed to browse match history. A saved physics replay is available.'],
    saved:['训练快照','Snapshot'], current:['数据已连接','Connected'], paused:['未运行','Idle'],
    running:['训练中','Running'], recorded:['已记录','Recorded'], playing:['进行中','In progress'],
    complete:['已完赛','Full time'], partial:['训练片段','Partial'], score:['记录比分','Recorded score'],
    open:['观看','Watch'], sample:['观看内置回放','Watch saved replay'], list:['查看录像','Watch a replay']
  };
  const $ = id => document.getElementById(id);
  const table = $('games-list');
  const chooseLanguage = () => {
    const q = new URLSearchParams(location.search).get('lang');
    let parentLang;
    try { parentLang = (window !== parent && parent.document.documentElement.lang) || localStorage.getItem('bb_lang'); } catch {}
    return (q || parentLang || navigator.language || 'zh').startsWith('zh') ? 0 : 1;
  };
  let lang = chooseLanguage();
  const t = key => copy[key][lang];
  const nums = new Intl.NumberFormat('en-US');
  const count = n => Number.isSafeInteger(n) && n>=0 ? nums.format(n) : '—';
  const time = n => [Math.floor(n/60),Math.floor(n%60)].map(n=>String(n).padStart(2,'0')).join(':');
  const idFormat = /^\d{8}-\d{6}-\d{1,5}$/;
  function valid(g) {
    return g && idFormat.test(g.id) && Number.isSafeInteger(g.end) && g.end > 0
      && Array.isArray(g.clips) && g.clips.length > 0 && g.clips.length <= 9999
      && g.clips.every(c => Array.isArray(c) && c.length===3 && c.every(n=>Number.isSafeInteger(n)&&n>=0));
  }
  function open(game) {
    const msg = {type:'blitz-open',key:'fusion'};
    if (game && idFormat.test(game.id)) msg.match=game.id;
    if (window.parent !== window) window.parent.postMessage(msg,location.origin);
    else location.href='../../../index.html#game-fusion'+(msg.match?'!'+msg.match:'');
  }
  function element(tag,name,value) {
    const node = document.createElement(tag);
    if (name) node.className = name;
    if (value!==undefined) node.textContent = value;
    return node;
  }
  function progress(game) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','0 0 260 40');
    svg.setAttribute('preserveAspectRatio','none');
    svg.setAttribute('aria-hidden','true');
    const max = Math.max(1,...game.clips.map(c => Math.max(c[1],c[2])));
    for (const side of [1,2]) {
      const path = document.createElementNS(ns,'path');
      let prev = -1;
      let d = '';
      for (const c of game.clips) {
        const s = c[side];
        if (s===prev) continue;
        const x = (258*c[0]/game.end+1).toFixed(1);
        const y = (36-31*s/max-(side===2?2:0)).toFixed(1);
        d += prev<0 ? 'M1 '+y : 'H'+x+'V'+y;
        prev = s;
      }
      path.setAttribute('stroke',side===1?'#4f92ff':'#ff692d');
      path.setAttribute('d',d+'H259');
      svg.append(path);
    }
    return svg;
  }
  const score = g => g.clips.at(-1).slice(1).join(' – ');
  function updateGame(g, connected) {
    let row = $('game-'+g.id);
    if (!row) {
      row = element('button','record');
      row.type='button';
      row.id='game-'+g.id;
      row.onclick=()=>open(g);
    }
    const key = [lang, connected, g.active, g.end, g.clips.length, score(g)].join('/');
    if (row.dataset.revision===key) return row;
    row.dataset.revision = key;
    const id = g.id;
    const title = id.slice(0,4)+'.'+id.slice(4,6)+'.'+id.slice(6,8)+' '+id.slice(9,11)+':'+id.slice(11,13);
    const active = connected && g.active;
    const tag = t(active?'playing':g.end>=54000&&!g.active?'complete':'partial');
    const result = element('div','score');
    result.append(element('em'),element('strong',null,score(g)),element('em'));
    const link = element('span','open',t('open'));
    link.append(element('i',null,'↗'));
    row.setAttribute('aria-label',[t('open'),title,tag,score(g),time(g.end/10)].join(' '));
    row.replaceChildren(element('time',null,title),element('span',active?'state active':'state',tag),
      progress(g),result,element('span','duration',time(g.end/10)),link);
    return row;
  }
  function render(data) {
    lang=chooseLanguage();
    document.documentElement.lang=lang?'en':'zh-CN';
    document.querySelectorAll('[data-copy]').forEach(node=>node.textContent=t(node.dataset.copy));
    document.title='BlitzModel · '+t('title');
    const list = Array.isArray(data?.games) ? data.games.filter(valid) : [];
    const detail = data?.updatedAt && Number.isFinite(Date.parse(data.updatedAt)) && data.brain && data.body && data.match ? data : snapshot;
    const stamp = new Date(detail.updatedAt);
    const age = Date.now()-stamp.getTime();
    const connected = detail!==snapshot && age<90000 && age>=-5000;
    $('connection').textContent = t(connected?'current':'saved');
    $('connection').classList.toggle('is-on',connected);
    $('stamp').dateTime = stamp.toISOString();
    $('stamp').textContent = stamp.toISOString().slice(0,19).replace('T',' ')+' UTC';
    for (const key of ['brain','body','match']) {
      const section = detail[key];
      const running = connected && section.running;
      $(key).classList.toggle('is-on',!!running);
      $(key).textContent=t(running?'running':connected?'paused':'recorded');
      for (const name of ({brain:['round','games'],body:['episodes','generation'],match:['contacts','falls','standUps']})[key]) {
        $(name).textContent=count(section[name]);
      }
    }
    const game = list.find(g=>g.active)||list[0];
    $('scoreboard').hidden = !game;
    if (game) {
      $('source').textContent = t(connected&&game.active?'playing':'score');
      $('score').textContent = score(game);
      $('clock').textContent = time(game.end/10);
    }
    $('watch').disabled=false;
    $('watch').querySelector('span').textContent=t(game?(connected&&game.active?'watch':'list'):'sample');
    $('watch').onclick=()=>open(game);
    $('hint').hidden=!game;
    $('offline').hidden=!!game;
    const rows = list.map(g=>updateGame(g,connected));
    for (const existing of Array.from(table.children)) if (!rows.includes(existing)) existing.remove();
    rows.forEach((row,i)=>{if(table.children[i]!==row)table.insertBefore(row,table.children[i]||null);});
  }
  let timer, pending;
  async function refresh() {
    clearTimeout(timer);
    pending?.abort();
    if (document.hidden) return;
    const ctrl = pending = new AbortController();
    const cancel = setTimeout(()=>ctrl.abort(),6500);
    try {
      const r = await fetch('/api/blitzmodel/match/lab',{cache:'no-store',mode:'same-origin',redirect:'error',signal:ctrl.signal});
      if (!r.ok || !r.headers.get('content-type')?.includes('application/json')) throw Error('Missing feed');
      const body = await r.json();
      if (pending===ctrl) render(body);
    } catch {
      if (pending===ctrl) render(null);
    } finally {
      clearTimeout(cancel);
      if (pending===ctrl && !document.hidden) timer=setTimeout(refresh,12000);
    }
  }
  render(null);
  refresh();
  document.addEventListener('visibilitychange',refresh);
})();
