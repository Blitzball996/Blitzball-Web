// Display precomputed SharedWorld rollouts together with independent DockingSim runs.
(async () => {
  const input = document.querySelector('#push');
  const byId = id => document.getElementById(id);
  const space = 'http://www.w3.org/2000/svg';
  const add = (parent,tag,attrs) => {
    const node = document.createElementNS(space,tag);
    for (const [key,val] of Object.entries(attrs)) node.setAttribute(key,val);
    parent.append(node);
  };
  try {
    const r = await fetch('assets/match/dock.json');
    if (!r.ok) throw Error('Trajectory data unavailable');
    const {initial,examples} = await r.json();
    const points = [initial,...examples.flatMap(s => [...s.predicted,...s.simulated])];
    const range = i => {
      const values = points.map(p => p[i]);
      return [Math.min(...values),Math.max(...values)];
    };
    const [x0,x1]=range(0), [y0,y1]=range(1);
    const scale = Math.min(502/(x1-x0),284/(y1-y0));
    function plot(id,path) {
      const host = byId(id);
      host.replaceChildren();
      const xy = [initial,...path].map(([x,y]) => [290+(x-(x1+x0)/2)*scale,164-(y-(y1+y0)/2)*scale]);
      add(host,'polyline',{points:xy.join(' '),fill:'none',stroke:'currentColor','stroke-width':3});
      xy.forEach(([cx,cy],i) => add(host,'circle',{cx,cy,r:i===8||i===0?7:4,
        fill:i===8?'currentColor':'#161616',stroke:'currentColor','stroke-width':2.5}));
      return xy[xy.length-1];
    }
    input.oninput = () => {
      const {command,predicted,simulated} = examples[input.valueAsNumber-Number(input.min)];
      const a = plot('predicted',predicted);
      const b = plot('simulated',simulated);
      byId('difference').setAttribute('d','M'+a+'L'+b);
      byId('value').value = (command[1]>0?'+':'')+command[1].toFixed(2);
      byId('error').value = Math.hypot(...predicted[7].map((x,k)=>x-simulated[7][k])).toFixed(3);
    };
    input.oninput();
    input.disabled = false;
  } catch {
    document.querySelector('#experiment').hidden = true;
    document.querySelector('a[href="#experiment"]').hidden = true;
  }
})();
