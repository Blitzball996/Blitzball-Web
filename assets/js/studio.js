// One viewer and one active simulation. Never load a game's dataset for a card.
(() => {
  const items = [
    ["arena",1,"play.html#arena","机器人试验场","Robot playground","操控机器人走位、跳跃，撞开箱墙。","Steer, jump and knock down crates."],
    ["cups",1,"play.html#cups","推杯挑战","Push the cup","控制方向和力度，试试能否停在圆心。","Aim your push and land on the target."],
    ["transfer",1,"transfer.html","跨领域实验室","Transfer lab","从足球到小车、弹球，比较运动轨迹。","Test trajectories with a rover and a bouncing ball."],
    ["dock",1,"dock.html","滑块停靠","Slider docking","施加侧向干扰，比较四种控制方法。","Add a sideways push and compare four controllers."],
    ["legacy",2,"football.html#full=22&t=6","动画模拟","Football simulator","看完整比赛，切换镜头、球员和时间。","Pick a match, camera, player or moment."],
    ["fusion",2,"physics.html","物理模拟","Physics matches","看战术和关节协同，按场次回看实战。","Watch joint control and tactics work together in 3D."],
    ["team",2,"body.html#team","3D 物理球场","3D physics pitch","观察 22 人的动作、站位和碰撞。","Inspect movement and collision across 22 players."],
    ["archive",2,"archive.html","物理全场回看","Full-match replay","俯看 90 分钟比赛，跳转进球和关键事件。","Scrub a 90-minute tactical view and jump to goals."],
    ["home",2,"home.html","训练总览","Training overview","查看战术、关节与整合实战的进度。","Check decision, movement and match training."],
    ["old20",2,"football.html#full=20&t=1020.5&slow=1&focus=10","经典第 20 场","Classic match 20","从前锋视角慢放，观察跑位与接应。","Watch the off-ball runs in slow motion."],
    ["keeper",3,"keeper.html","门将训练","Goalkeeper lab","看门将如何蹬地、伸手和侧扑。","Inspect the plant, reach and dive."],
    ["rise",3,"rise.html","倒地后起身","Fall recovery","拆解翻身、支撑和起身的过程。","Study a roll, push-off and return to standing."],
    ["body",3,"body.html","静球射门","Stationary kick","观察支撑腿、起脚、触球和落地。","Check balance, contact and landing."],
    ["duel",3,"body.html#duel","双人攻防","Attack vs defence","比较射门动作和防守封堵。","Inspect how a defender blocks a shot."],
    ["moving",3,"body.html#moving","迎球射门","Moving ball","追踪来球，观察摆腿和击球时机。","Watch how a player times contact with a moving ball."],
    ["lesson",3,"body.html#transfer13","动画球路实训","Pass transfer","比较同一脚传球在关节训练前后的结果。","See the same pass before and after joint training."],
    ["tactics",4,"football.html#full=22&t=90&tactics=1","教练战术板","Tactics board","研究球队阵型、位置和职责。","Explore team shapes, positions and roles."],
    ["skill",4,"football.html#skill=rainbow","花式动作","Skill moves","慢看彩虹过人和脚法变化。","Review the footwork behind a rainbow flick."],
    ["wing",4,"football.html#wing=1","边路突破","Wing attack","看边锋在边线附近如何一对一。","Study a one-on-one near the touchline."],
    ["race",4,"football.html#race=0&trained=1","双人抢球","Race to the ball","比较双方追球、卡位与争夺球权。","Watch two players race for possession."],
    ["save",4,"football.html#full=20&save=1","侧扑对照","Dive comparison","同一脚射门，比较两种扑救策略。","Compare two saves against the same shot."],
    ["line",4,"football.html#line=0","门线判定","Goal-line decisions","逐步检查门柱反弹、过线与解围。","Inspect rebounds, crossings and clearances."],
    ["clubs",4,"football.html#clubs=1","球队经营","Club management","查看阵容、球员和教练的表现。","Explore squads, players and coaches."],
    ["lab",4,"football.html#lab=1","训练评测","Training results","回顾训练记录和历史战绩。","Check past results and evaluation runs."]
  ].map(([key,group,path,zh,en,noteZh,noteEn],index) => ({
    key,group,path,zh,en,noteZh,noteEn,index,no:String(index+1).padStart(2,'0')
  }));
  const strings = {
    zh: ["全部模拟","模拟实验室","互动实验","比赛与回看","身体与关节","战术与专项","上一个项目","下一个项目","退出实验室","重新加载","全屏","加载中","返回全部","打开项目","暂时无法加载，点此重试","退出全屏","当前场次"],
    en: ["All simulations","Simulation lab","Experiments","Matches","Motion","Tactics","Previous simulation","Next simulation","Close lab","Reload","Fullscreen","Loading","All simulations","Open","Unable to load. Retry","Exit fullscreen","Current match"],
    ja: ["全シミュレーション","シミュレーションラボ","実験","試合・再生","身体と関節","戦術","前へ","次へ","閉じる","再読み込み","全画面","読み込み中","一覧へ","開く","再試行","全画面終了","現在の試合"],
    ko: ["전체 시뮬레이션","시뮬레이션 실험실","실험","경기","관절","전술","이전","다음","닫기","새로 고침","전체 화면","로드 중","목록","열기","다시 시도","전체 화면 종료","현재 경기"],
    es: ["Simulaciones","Laboratorio de simulación","Experimentos","Partidos","Movimiento","Táctica","Anterior","Siguiente","Cerrar","Recargar","Pantalla completa","Cargando","Ver todo","Abrir","Reintentar","Salir de pantalla completa","Partido actual"],
    fr: ["Simulations","Laboratoire de simulation","Expériences","Matchs","Mouvement","Tactique","Précédent","Suivant","Fermer","Recharger","Plein écran","Chargement","Tout voir","Ouvrir","Réessayer","Quitter le plein écran","Match actuel"],
    de: ["Simulationen","Simulationslabor","Experimente","Spiele","Bewegung","Taktik","Zurück","Weiter","Schließen","Neu laden","Vollbild","Wird geladen","Alle","Öffnen","Erneut versuchen","Vollbild beenden","Aktuelles Spiel"],
    it: ["Simulazioni","Laboratorio di simulazione","Esperimenti","Partite","Movimento","Tattica","Precedente","Successivo","Chiudi","Ricarica","Schermo intero","Caricamento","Tutti","Apri","Riprova","Esci da schermo intero","Partita attuale"],
    pt: ["Simulações","Laboratório de simulação","Experimentos","Partidas","Movimento","Táticas","Anterior","Próximo","Fechar","Recarregar","Tela cheia","Carregando","Ver tudo","Abrir","Tentar novamente","Sair da tela cheia","Partida atual"],
    ru: ["Все симуляции","Лаборатория симуляций","Эксперименты","Матчи","Движение","Тактика","Назад","Вперёд","Закрыть","Заново","На весь экран","Загрузка","Все","Открыть","Повторить","Свернуть","Текущий матч"]
  };
  const root = document.documentElement;
  const studio = document.querySelector('#game-studio');
  const tag = id => document.getElementById(id);
  const toolbar = id => studio.querySelector('[data-studio="'+id+'"]');
  const picker = studio.querySelector('.studio-picker');
  const grid = studio.querySelector('.studio-cards');
  const filters = studio.querySelector('.studio-filters');
  const player = tag('studio-player'), row = tag('lab-row'), wait = tag('studio-wait');
  const find = key => items.find(x=>x.key===key);
  const text = i => (strings[root.lang] || strings.en)[i];
  const title = x => root.lang==='zh' ? x.zh : x.en;
  const base = 'assets/match/lab/';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let selected, selectedMatch, active, group = 0, timer, focusBefore, gridTop = 0;
  let returnHash = '', canReturn = false;
  const validID = id => typeof id==='string' && /^[0-9]{8}-[0-9]{6}-[0-9]{1,5}$/.test(id);
  function card(item) {
    const a = document.createElement('a');
    a.className='studio-card';
    a.href='#game-'+item.key;
    a.innerHTML='<span class="studio-art"><img loading="lazy" decoding="async" alt=""><i aria-hidden="true"></i></span>'+
      '<span class="studio-card-label"><small></small><b></b></span><span class="studio-note"></span>';
    const pic = a.querySelector('img');
    pic.src = base + (item.key==='fusion'?'../physics':item.key)+'.jpg';
    pic.onerror = () => { pic.onerror=null; pic.src='assets/art/world.jpg'; };
    a.querySelector('b').textContent=title(item);
    a.querySelector('small').textContent=item.no;
    a.querySelector('.studio-note').textContent=root.lang==='zh'?item.noteZh:item.noteEn;
    return a;
  }
  function cards() {
    for(const button of filters.children) button.setAttribute('aria-pressed',String(Number(button.value)===group));
    grid.replaceChildren(...items.filter(item=>!group||item.group===group).map(card));
  }
  function labels() {
    document.querySelectorAll('[data-games]').forEach(n=>n.textContent=text(n.dataset.games));
    document.querySelectorAll('[data-games-label]').forEach(n=>{
      n.title=text(n.dataset.gamesLabel);
      n.setAttribute('aria-label',n.title);
    });
    row.replaceChildren(...items.map(card));
    filters.replaceChildren(...[0,1,2,3,4].map(i=>{
      const button = document.createElement('button');
      button.value=i;
      button.textContent=root.lang==='zh' && matchMedia('(max-width:530px)').matches ?
        ['全部','互动','比赛','关节','战术'][i] : text(i ? i+1 : 0);
      const count=document.createElement('small');
      count.textContent=items.filter(x=>!i||x.group===i).length;
      button.append(count);
      button.onclick=()=>{group=i;cards();picker.scrollTop=0;gridTop=0};
      return button;
    }));
    if (studio.open && !selected) cards();
    if (selected) tag('studio-title').textContent=title(selected);
  }
  function shift(dir) {
    const pitch=row.children[1].offsetLeft-row.children[0].offsetLeft;
    const max=row.scrollWidth-row.clientWidth;
    const target=dir>0 && row.scrollLeft>=max-2 ? 0 : dir<0 && row.scrollLeft<2 ? max :
      row.scrollLeft+dir*pitch*Math.max(1,Math.floor(.9*innerWidth/pitch+.12));
    row.scrollTo({left:target,behavior:reduced.matches?'instant':'smooth'});
  }
  tag('lab-next').onclick=()=>shift(1);
  tag('lab-prev').onclick=()=>shift(-1);
  const hashFor=(item,match)=> item?'#game-'+item.key+(item.key==='fusion'&&validID(match)?'!'+match:''):'#games';
  function navigate(item,match) {
    const hash=hashFor(item,match);
    if (studio.open) {
      history.replaceState(history.state,'',hash);
      route();
    } else if (location.hash!==hash) location.hash=hash;
    else route();
  }
  function leave() {
    if (canReturn) {
      history.back();
    } else {
      history.replaceState(null,'',location.pathname+location.search+returnHash);
      route();
    }
  }
  function removeFrame(){
    clearTimeout(timer);
    if (active) active.remove();
    active=null;
    wait.hidden=true;
  }
  function mount() {
    removeFrame();
    const item=selected;
    const f=active=document.createElement('iframe');
    f.title=title(item);
    f.referrerPolicy='no-referrer';
    f.allowFullscreen=true;
    f.sandbox='allow-scripts allow-same-origin allow-downloads allow-pointer-lock';
    f.allow='fullscreen; gamepad';
    const url = new URL(base+item.path,document.baseURI);
    // Direct game links can open before the site's language bundle finishes.
    let lang=root.lang;
    if (document.readyState==='loading') {
      try { lang=localStorage.getItem('bb_lang')||navigator.language.split('-')[0]||lang; } catch {}
    }
    url.searchParams.set('lang',Object.hasOwn(strings,lang)?lang:'en');
    if(item.key==='fusion' && validID(selectedMatch)) url.searchParams.set('match',selectedMatch);
    wait.textContent=text(11)+' · '+title(item);
    wait.hidden=false;
    function retry(){ if(f===active){wait.hidden=false;wait.textContent=text(14)} }
    timer=setTimeout(retry,16000);
    f.onload=()=>{
      if(f!==active)return;
      clearTimeout(timer);
      if(f.contentDocument && (!f.contentDocument.querySelector('script')||f.contentDocument.querySelector('#game-studio'))) {retry();return}
      wait.hidden=true;
      f.contentDocument?.addEventListener('keydown',e=>{
        if(e.key==='Escape'&&!e.defaultPrevented&&!f.contentDocument.querySelector('dialog[open]')&&!document.fullscreenElement)navigate(null);
      });
      f.focus({preventScroll:true});
    };
    f.onerror=retry;
    f.src=url.href;
    player.append(f);
  }
  function route() {
    const [key,game] = location.hash.slice(1).split('!');
    const item = key.startsWith('game-') && find(key.slice(5));
    if(key!=='games'&&!item){
      if(studio.open){
        removeFrame();
        if(document.fullscreenElement===root)document.exitFullscreen().catch(()=>{});
        studio.close();
        root.classList.remove('studio-open');
        focusBefore?.focus({preventScroll:true});
        canReturn=false;
        selected=null;
        dispatchEvent(new Event('matchvisibility'));
      }
      return;
    }
    if(!studio.open){
      focusBefore=document.activeElement;
      document.querySelector('.cover audio')?.pause();
      if(document.querySelector('#match.expanded'))document.querySelector('[data-tool=expand]').click();
      root.classList.add('studio-open');
      studio.showModal();
      dispatchEvent(new Event('matchvisibility'));
    }
    if(!picker.hidden) gridTop=picker.scrollTop;
    player.hidden=!item;
    picker.hidden=!!item;
    studio.classList.toggle('catalogue',!item);
    tag('studio-title').textContent=item?title(item):'BlitzModel';
    tag('studio-no').textContent=item?item.no+' / '+items.length:'';
    if(item) {
      if (selected===item&&active&&game===selectedMatch) return;
      selected=item;
      selectedMatch=game;
      mount();
    } else {
      const previous=selected;
      removeFrame();
      selected=null;
      if(previous&&group&&previous.group!==group){group=0;gridTop=0}
      cards();
      picker.scrollTop=gridTop;
      const anchor=previous && grid.querySelector('a[href="'+hashFor(previous)+'"]');
      if(anchor) {
        anchor.focus({preventScroll:true});
        const rect=anchor.getBoundingClientRect();
        if(rect.bottom>innerHeight||rect.top<filters.getBoundingClientRect().bottom)anchor.scrollIntoView({block:'center'});
      } else toolbar('close').focus({preventScroll:true});
    }
  }
  // Keep the original page and scroll position one Back action away. Cycling
  // games replaces only the current gallery entry, without a long history trail.
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#game"]');
    if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
    const key=a.hash.slice(1);
    const item=find(key.slice(5));
    if(key!=='games'&&!item)return;
    e.preventDefault();
    if(!studio.open){
      returnHash=location.hash;
      canReturn=true;
      history.pushState(null,'',a.hash);
      route();
    } else navigate(item);
  });
  studio.addEventListener('cancel',e=>{e.preventDefault();if(selected)navigate(null);else leave()});
  toolbar('grid').onclick=()=>navigate(null);
  toolbar('close').onclick=leave;
  toolbar('reload').onclick=wait.onclick=()=>{if(selected)mount()};
  for(const [key,dir] of [['prev',-1],['next',1]])toolbar(key).onclick=()=>{
    if(selected)navigate(items[(selected.index+dir+items.length)%items.length]);
  };
  const full=toolbar('full');
  full.hidden=!document.fullscreenEnabled;
  full.onclick=async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen();else await root.requestFullscreen()}
    catch{full.hidden=true}
  };
  addEventListener('fullscreenchange',()=>{
    full.title=text(document.fullscreenElement?15:10);
    full.setAttribute('aria-label',full.title);
  });
  addEventListener('message',e=>{
    if (!active||e.source!==active.contentWindow||e.origin!==location.origin||e.data?.type!=='blitz-open')return;
    const next=find(e.data.key);
    if(next)navigate(next,e.data.match);
    else if(e.data.key==='menu')navigate(null);
  });
  addEventListener('hashchange',route);
  matchMedia('(max-width:530px)').addEventListener('change',labels);
  new MutationObserver(labels).observe(root,{attributes:true,attributeFilter:['lang']});
  labels();
  route();
})();
