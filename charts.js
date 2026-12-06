const datasets=new Map(),windows=new Map();
const stamp=t=>new Date(t).toLocaleDateString('zh-CN',{timeZone:'Asia/Shanghai',month:'2-digit',day:'2-digit'});
const nfmt=x=>Number(x).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
export function spark(points,key,maxDays=30){datasets.set(key,points||[]);const days=Math.min(windows.get(key)||5,maxDays);return `<div class="mini-chart" data-chart="${key}">${draw(points,days)}</div><label class="chart-range"><span>显示 ${days} 天</span><input type="range" min="5" max="${maxDays}" step="1" value="${days}" data-chart-range="${key}" aria-label="${key}走势周期，单位天"></label>`}
function draw(points,days){
  const all=(points||[]).filter(x=>Number.isFinite(x[1])&&Number.isFinite(Date.parse(x[0]))).sort((a,b)=>Date.parse(a[0])-Date.parse(b[0]));
  const end=all.length?Date.parse(all.at(-1)[0]):0,start=end-days*864e5,p=all.filter(x=>Date.parse(x[0])>=start);
  if(!p.length)return '<div class="spark-empty">暂无走势</div>';
  const a=p.map(x=>x[1]),lo=Math.min(...a),hi=Math.max(...a);
  const x=t=>(Date.parse(t)-start)/(end-start)*100,y=v=>hi===lo?24:42-(v-lo)/(hi-lo)*36;
  const color=p.length<2?'#55738f':p.at(-1)[1]>p[0][1]?'#c73b3f':p.at(-1)[1]<p[0][1]?'#16815e':'#55738f';
  const daily=p.every(([t])=>/^\d{4}-\d{2}-\d{2}$/.test(t)),gaps=p.slice(1).map((v,i)=>Date.parse(v[0])-Date.parse(p[i][0])).sort((a,b)=>a-b);
  const median=gaps[Math.floor(gaps.length/2)]||864e5,limit=daily?36*3600e3:Math.max(6*3600e3,median*3);
  const segments=p.slice(1).map((q,i)=>{const prior=p[i],dash=Date.parse(q[0])-Date.parse(prior[0])>limit?' stroke-dasharray="3 3"':'';return `<line x1="${x(prior[0]).toFixed(2)}" y1="${y(prior[1]).toFixed(2)}" x2="${x(q[0]).toFixed(2)}" y2="${y(q[1]).toFixed(2)}" stroke="${color}" stroke-width="1.8" vector-effect="non-scaling-stroke"${dash}/>`}).join('');
  const marker=v=>`<line x1="${x(v[0]).toFixed(2)}" y1="${y(v[1]).toFixed(2)}" x2="${x(v[0]).toFixed(2)}" y2="${y(v[1]).toFixed(2)}" stroke="${color}" stroke-width="4" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
  const dots=p.length<=10?p.map(marker).join(''):marker(p.at(-1));
  return `<div class="mini-chart-label chart-high">${nfmt(hi)}</div><div class="mini-chart-label chart-low">${nfmt(lo)}</div><svg class="mini-plot" viewBox="0 0 100 46" preserveAspectRatio="none" role="img" aria-label="最近${days}天走势；阴影为最后24小时，虚线表示观测间隔较长"><rect x="${100-100/days}" y="0" width="${100/days}" height="45" fill="#edf2f8"/><line x1="0" x2="100" y1="45" y2="45" stroke="#d4dfeb" vector-effect="non-scaling-stroke"/>${segments}${dots}</svg><div class="mini-chart-label chart-start">${stamp(start)}</div><div class="mini-chart-label chart-end">${stamp(end)}</div>`;
}
document.addEventListener('input',event=>{const node=event.target;if(!(node instanceof HTMLInputElement)||!node.dataset.chartRange)return;const key=node.dataset.chartRange,days=Number(node.value);windows.set(key,days);const container=node.closest('.metric, .metal-cell');const chart=container?.querySelector(`[data-chart="${key}"]`);if(chart)chart.innerHTML=draw(datasets.get(key),days);node.previousElementSibling.textContent=`显示 ${days} 天`});
