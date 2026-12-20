import {mount} from '../physics.js';

const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const en=!!params.get('lang')&&params.get('lang')!=='zh';
const t=(zh,other)=>en?other:zh;
const clock=x=>[Math.floor(x/60),Math.floor(x%60)].map(n=>String(n).padStart(2,'0')).join(':');
const api='/api/blitzmodel/match';
const recorded=[
  [t('禁区射门','Shot on goal'),'../physics-replay.bin'],
  [t('开场进球','Opening goal'),'fusion-5.bin'],
  [t('扳平比分','Equaliser'),'fusion-71.bin'],
  [t('对抗争球','Challenge'),'fusion-149.bin']
];
const replay={id:'demo',clips:recorded.map(()=>[0,0,0]),end:0};
const control=$('track');
let games=[],game,position=0,active,wide=false,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
let dragging=false,lastClip,following=false;
const fresh=async path=>{
  const ctrl=new AbortController(), timer=setTimeout(()=>ctrl.abort(),4600);
  try{
    const r=await fetch(path,{cache:'no-store',signal:ctrl.signal,mode:'same-origin'});
    if(!r.ok||!r.headers.get('Content-Type')?.includes('application/json'))return {};
    return await r.json();
  }catch{return {}}
  finally{clearTimeout(timer)}
};
function options(){
  $('game').replaceChildren(...games.map(g=>{
    if(g===replay)return new Option(t('精选训练片段','Training highlights'),g.id);
    const prefix=g.active?t('本场训练','Training'):g.end>=54000?t('全场','Full match'):t('部分录像','Partial');
    const date=g.id.slice(4,6)+'/'+g.id.slice(6,8)+' '+g.id.slice(9,11)+':'+g.id.slice(11,13);
    return new Option(prefix+' · '+date,g.id);
  }));
  $('game').value=game.id;
  $('start').hidden=!games.some(g=>g.active);
  const rows=game.clips;
  $('clip').replaceChildren(...rows.map(([ds,left,right],i)=>{
    const goal=i+1<rows.length&&(rows[i+1][1]!==left||rows[i+1][2]!==right);
    return new Option(game===replay?recorded[i][0]:'#'+(i+1)+'   '+clock(ds/10)+'   '+left+' – '+right+(goal?'   ⚽':''),String(i));
  }));
  $('clip').value=String(position);
  $('clip').disabled=rows.length<2;
  $('prev').disabled=$('next').disabled=game===replay;
  control.max=String(game.end/10);
}
function playState(){
  $('play').textContent=paused?t('播放','Play'):t('暂停','Pause');
  if(paused)active?.player?.pause();else active?.player?.play();
}
function label(){
  $('label').textContent=game===replay?t('训练回放','Replay'):following?t('近期训练','Training'):t('实战回看','Archive');
  $('clip').value=String(position);
  $('prev').disabled=position<=0;
  $('next').disabled=position>=game.clips.length-1;
}
function showError(session){
  if(active!==session)return;
  session.failed=true;
  session.player?.pause();
  $('loading').hidden=false;
  $('retry').textContent=t('片段加载失败 · 重试','Retry segment');
}
async function restore(){
  const info=await fresh(api+'/lab');
  if (!Array.isArray(info.games))return;
  const filtered=info.games.filter(x=>/^\d{8}-\d{6}-\d{1,5}$/.test(x.id)&&x.clips?.length);
  if(!filtered.length)return;
  games=[...filtered,replay];
  if(game){
    const updated=games.find(g=>g.id===game.id);
    if(updated){game=updated;options();label()}
  }
}
const source=(g,n)=>g===replay?recorded[n][1]:api+'/replay/'+g.id+'/'+(n+1)+'.bin';
function preload(session,g,n){
  if(session!==active||g===replay||n>=g.clips.length||navigator.connection?.saveData)return;
  const url=source(g,n);
  session.prefetch={url,data:fetch(url,{signal:session.abort.signal,mode:'same-origin'})
    .then(r=>r.ok?r.blob():null).catch(()=>null)};
}
async function go(n,offset=0,follow=false){
  const previous=active;
  const session=active={abort:new AbortController()};
  previous?.abort.abort();
  previous?.player?.destroy();
  const host=document.createElement('div');
  $('canvas').replaceChildren(host);
  $('loading').hidden=false;
  $('retry').textContent=t('载入关节轨迹…','Loading poses…');
  $('score').textContent='– : –';
  $('clock').textContent='--:--';
  position=Math.max(0,Math.min(game.clips.length-1,n));
  following=follow;
  label();
  try{
    const player=await mount(host,{
      source:source(game,position),strict:true,view:wide?'wide':'broadcast',
      onError:()=>showError(session),
      onFrame:frame=>{
        if(session!==active||session.failed)return;
        $('clock').textContent=clock(frame.seconds);
        $('score').textContent=frame.score.join(' – ');
        lastClip={start:frame.seconds-frame.elapsed,duration:frame.duration};
        const value=game===replay?frame.elapsed:frame.seconds;
        const max=game===replay?frame.duration:game.end/10;
        if(game===replay)control.max=String(max);
        if(!dragging){
          control.value=String(value);
          $('time').textContent=clock(value)+' / '+clock(max);
        }
      },
      onEnded:async()=>{
        if(active!==session||game===replay)return null;
        if(game.active && position+1>=game.clips.length) await restore();
        if(active!==session)return null;
        const next=position+1;
        if(next>=game.clips.length){
          if(!game.active){paused=true;playState()}
          return null;
        }
        const url=source(game,next);
        const blob=session.prefetch?.url===url?await session.prefetch.data:null;
        if(active!==session)return null;
        position=next;label();
        preload(session,game,position+1);
        return blob||url;
      }
    });
    if(session!==active){player.destroy();return}
    session.player=player;
    player.setRate(Number($('rate').value));
    if(offset>0)player.seek(Math.min(offset,lastClip.duration-.001));
    playState();
    $('loading').hidden=true;
    preload(session,game,position+1);
  }catch{showError(session)}
}
function select(id,atEnd=false){
  game=games.find(g=>g.id===id)||games[0];
  options();
  go(atEnd&&game.active?game.clips.length-1:0,0,atEnd&&game.active);
}
$('prev').textContent=t('上一段','Previous');
$('next').textContent=t('下一段','Next');
$('wide').textContent=t('全景','Wide');
$('start').textContent=t('最新片段','Latest');
$('start').onclick=async()=>{await restore();select(games.find(g=>g.active)?.id,true)};
$('game').onchange=()=>select($('game').value);
$('clip').onchange=()=>go(Number($('clip').value));
$('play').onclick=()=>{paused=!paused;playState()};
$('prev').onclick=()=>go(position-1);
$('next').onclick=()=>go(position+1);
$('retry').onclick=()=>{if(active?.failed)go(position)};
$('rate').onchange=()=>active?.player?.setRate(Number($('rate').value));
$('wide').onclick=()=>{
  wide=!wide;
  $('wide').setAttribute('aria-pressed',String(wide));
  $('wide').textContent=wide?t('跟球','Follow'):t('全景','Wide');
  active?.player?.setView(wide?'wide':'broadcast');
};
control.oninput=()=>{dragging=true;$('time').textContent=clock(control.valueAsNumber)+' / '+clock(Number(control.max))};
control.onchange=()=>{
  dragging=false;
  const target=control.valueAsNumber;
  if(game===replay){active?.player?.seek(target);return}
  const index=game.clips.reduce((last,c,i)=>c[0]<=target*10?i:last,0);
  const offset=target-game.clips[index][0]/10;
  if(index===position && active?.player)active.player.seek(offset);
  else go(index,offset);
};
games=[replay];
await restore();
const requested=params.get('match');
select(requested,!requested&&games[0]?.active);
