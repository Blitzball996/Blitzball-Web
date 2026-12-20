// Positions and events only, recorded from a completed 25 Hz MuJoCo match.
// Delta-coded little-endian centimetres. No interpolation across drill resets.
(async () => {
  const $ = id=>document.getElementById(id);
  const canvas = document.querySelector('canvas'), ctx = canvas.getContext('2d');
  const resp = await fetch('j18-archive.bin',{mode:'same-origin',redirect:'error'});
  if (!resp.ok) throw Error('archive not found');
  const buf = await new Response(resp.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const dv = new DataView(buf), length = dv.getUint32(0,true);
  const {hz,stride,n,events,goals,breaks} = JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,length)));
  if (hz!==25 || n!==135001 || stride!==51 || length+4+n*stride*2!==buf.byteLength) throw Error('Invalid match archive');
  const samples = new Int16Array(n*stride);
  for (let i=0; i<samples.length; ++i) samples[i] = dv.getInt16(length+4+2*i,true)+(i<stride?0:samples[i-stride]);
  const duration = (n-1)/hz, colours=['#358bff','#ff6228'], times=goals.map(g=>g[0]), contacts=events.map(e=>e[0]);
  const fmt=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
  const last=(a,x)=>{let i=0,j=a.length;while(i<j){const m=(i+j)>>1;if(a[m]<=x)i=m+1;else j=m}return i-1};
  const range=$('seek'), jump=$('goals'), rate=$('rate');
  range.max=duration;
  for(const option of rate.options) if(!option.text.includes('×')){option.value=option.text;option.text+='×'}
  goals.forEach(([frame,blue,orange],i)=>{
    const away=orange>(goals[i-1]?.[2]||0);
    const marker=document.createElement('i');
    marker.className=away?'away':'';
    marker.style.left=100*frame/(n-1)+'%';
    $('marks').append(marker);
    $('scores').append(new Option(fmt(frame/hz)+' · '+blue+' – '+orange,i));
  });
  const target = document.createElement('canvas');
  let pos=0, running=!matchMedia('(prefers-reduced-motion: reduce)').matches, trail=true, previous=0;
  let w,h,scale,vertical,dpr,dirty=true;
  const xy=(x,y)=>vertical?[w/2-y*scale,h/2+x*scale]:[w/2+x*scale,h/2+y*scale];
  function field(){
    dpr=Math.min(devicePixelRatio,2);
    w=canvas.clientWidth;h=canvas.clientHeight;
    canvas.width=target.width=w*dpr;canvas.height=target.height=h*dpr;
    vertical=h>w*1.1;
    scale=Math.min(w/(vertical?75:115),h/(vertical?115:75));
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const g=target.getContext('2d');
    g.scale(dpr,dpr);g.translate(w/2,h/2);if(vertical)g.rotate(Math.PI/2);
    g.scale(scale,scale);
    g.fillStyle='#123f30';g.fillRect(-55.6,-36.6,111.2,73.2);
    for(let i=0;i<18;i++){g.fillStyle=i%2?'#186449':'#155a42';g.fillRect(-52.5+i*105/18,-34,105/18+.1,68)}
    g.strokeStyle='#d4f2d9c9';g.fillStyle='#f7ffed';g.lineWidth=Math.max(.13,.92/scale);
    const line=(x,y,j,k)=>{g.beginPath();g.moveTo(x,y);g.lineTo(j,k);g.stroke()};
    const circle=(x,y,r,start=0,end=Math.PI*2)=>{g.beginPath();g.arc(x,y,r,start,end);r<.4?g.fill():g.stroke()};
    g.strokeRect(-52.5,-34,105,68);line(0,-34,0,34);circle(0,0,9.15);circle(0,0,.22);
    for(let i=0;i<2;i++){
      g.save();if(i)g.scale(-1,1);
      g.strokeRect(-52.5,-20.16,16.5,40.32);g.strokeRect(-52.5,-9.16,5.5,18.32);
      circle(-41.5,0,.18);circle(-41.5,0,9.15,-.926,.926);
      circle(-52.5,-34,1,0,Math.PI/2);circle(-52.5,34,1,-Math.PI/2,0);
      g.fillStyle='#ffffff29';g.fillRect(-54.65,-3.66,2.15,7.32);g.strokeRect(-54.65,-3.66,2.15,7.32);
      g.restore();
    }
    dirty=true;
  }
  function marker(x,y,r,fill,border='#fff',line=1.2){
    ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
    ctx.lineWidth=line;ctx.strokeStyle=border;ctx.stroke();
  }
  const type=['进球','触球','扑救','出界','击中门框','拼抢'];
  for(const kind of [2,4,5,3]){
    const group=document.createElement('optgroup');
    group.label=type[kind];
    for(const [frame,k] of events) if(k===kind)
      group.append(new Option(fmt(frame/hz)+' · '+type[kind],'event-'+frame));
    if(group.children.length) jump.append(group);
  }
  function draw(){
    if(!(scale>0))return;
    ctx.clearRect(0,0,w,h);ctx.drawImage(target,0,0,w,h);
    const frame=Math.min(n-1,Math.floor(pos*hz+1e-7)), off=frame*stride;
    const seg=last(breaks,frame), g=last(times,frame), k=last(contacts,frame);
    const interpolate=frame<n-1 && breaks[seg+1]!==frame+1 ? pos*hz-frame : 0;
    const v=i=>(samples[off+i]*(1-interpolate)+(interpolate?samples[off+stride+i]*interpolate:0))/100;
    const p=i=>xy(v(i),v(i+1));
    const mask=(samples[off+49]&65535)|(samples[off+50]<<16);
    if(trail){
      const start=Math.max(frame-hz*2,breaks[seg]);
      ctx.beginPath();ctx.lineWidth=2.5;ctx.strokeStyle='#fff6b8b0';
      for(let i=start;i<=frame;i++){
        const a=i*stride;
        ctx.lineTo(...xy(samples[a+44]/100,samples[a+45]/100));
      }
      ctx.stroke();
    }
    const radius=Math.max(5.8,Math.min(scale*1.46,15));
    marker(...p(47),radius*.54,'#eafa68','#142d23');
    ctx.font='bold '+Math.round(radius*1.04)+'px Arial';
    ctx.textAlign='center';ctx.textBaseline='middle';
    for(let i=0;i<22;i++){
      if(mask&(1<<i)) continue;
      const [x,y]=p(i*2);
      marker(x,y+radius*.2,radius+1,'#01191555','#05141211');
      marker(x,y,radius,colours[+(i>=11)],i%11===0?'#fff568':'#d9e3d6',i%11===0?2:1);
      ctx.fillStyle='#fff';ctx.fillText(i%11+1,x,y+.4);
    }
    const [x,y]=p(44), r=radius*.58;
    marker(x,y,r+4+Math.min(10,v(46)*2),'#fff4af2b','#f6f09499',1);
    marker(x,y,r,'#fff','#151e17',1.7);marker(x,y,r*.35,'#263329','#263329',.6);
    const score=goals[g]||[0,0,0];
    $('result').textContent=score[1]+' – '+score[2];$('clock').textContent=fmt(pos);
    $('half').textContent=pos>=duration?'全场结束':pos>=2700?'下半场':'上半场';
    $('segment').textContent='段 '+(seg+1)+' / '+breaks.length;
    const goal=g>=0&&frame-goals[g][0]<hz*2.4;
    const hit=events[k], recent=hit&&frame-hit[0]<=hz*3;
    const who=recent&&hit[2]>=0?((hit[2]<11?'蓝队 ':'橙队 ')+(hit[2]%11+1)+' 号 · '):'';
    $('event').classList.toggle('goal',goal);
    $('event').textContent=goal?('进球 · '+(goals[g][1]>(goals[g-1]?.[1]||0)?'蓝队':'橙队')):recent?who+type[hit[1]]:'全场物理轨迹回放';
    range.value=pos;range.style.setProperty('--p',pos/duration*100+'%');
  }
  function play(v){running=v;previous=0;$('play').textContent=running?'暂停':pos>=duration?'重播':'播放'}
  function seek(t,auto=true){pos=Math.max(0,Math.min(duration,t));dirty=true;play(auto&&pos<duration)}
  function watch(i){seek(times[(i+goals.length)%goals.length]/hz-4)}
  $('play').onclick=()=>pos>=duration?seek(0):play(!running);
  $('tail').onclick=()=>{trail=!trail;$('tail').setAttribute('aria-pressed',String(trail));dirty=true};
  $('half1').onclick=()=>seek(0);$('half2').onclick=()=>seek(2700);
  $('next').onclick=()=>watch(last(times,(pos+4.05)*hz)+1);
  $('prev').onclick=()=>watch(last(times,(pos+3.95)*hz));
  jump.onchange=()=>{
    if(jump.value.startsWith('event-'))seek(Number(jump.value.slice(6))/hz-2);
    else if(jump.value!=='')watch(Number(jump.value));
    jump.value='';
  };
  range.oninput=()=>seek(Number(range.value),false);
  addEventListener('keydown',e=>{
    if(!['INPUT','BUTTON','SELECT'].includes(e.target.tagName)){
      if(e.code==='Space'){e.preventDefault();$('play').click()}
      if(['ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();seek(pos+(e.code==='ArrowRight'?1:-1)/hz,false)}
    }
  });
  document.addEventListener('visibilitychange',()=>previous=0);
  new ResizeObserver(field).observe(canvas);
  field();play(running);$('notice').textContent='';
  function tick(now){
    if(!document.hidden&&(running||dirty)){
      if(running&&previous){pos=Math.min(duration,pos+Math.min(.2,(now-previous)/1000)*Number(rate.value));if(pos>=duration)play(false)}
      draw();dirty=false;
    }
    previous=now;requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick);
})().catch(()=>document.getElementById('notice').textContent='未能载入轨迹，请使用支持 gzip 解压的浏览器重新打开。');
