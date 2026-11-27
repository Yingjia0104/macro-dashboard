import {presentRecord} from './narrative-editorial.js';
const $=x=>document.getElementById(x),e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const names={gold:'黄金',dxy:'DXY',real10:'10Y 实际利率',be10:'10Y Breakeven'},direction={up:'上涨',down:'下跌',flat:'持平'},fmt=x=>(x>0?'+':'')+x.toFixed(2),china=t=>t&&Number.isFinite(Date.parse(t))?new Date(t).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}):'',nyDay=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
let records=[],liveNext=null,latestRateDate=null;
function eventName(name){return [[/CPI \(/i,'美国 CPI'],[/Nonfarm Payrolls/i,'美国非农就业报告'],[/Personal Income and Outlays/i,'美国 PCE 与个人收入'],[/FOMC Rate Decision/i,'FOMC 利率决议']].find(([p])=>p.test(name))?.[1]||name}
function renderRecord(raw,latest=false){
  const r=presentRecord(raw),metrics=r.snapshot?.metrics||{},next=latest&&liveNext?liveNext:r.snapshot?.next;
  const conflicts=Object.entries(names).flatMap(([key,name])=>{const m=metrics[key],claim=r.claims?.[key];return m?.result==='divergent'&&Number.isFinite(m.delta)&&direction[claim]?[`${name}：报道指向${direction[claim]}，行情${fmt(m.delta)}${m.unit}（${m.at}）`]:[]});
  const story=(title,text)=>text?`<section class="narrative-story"><h3>${title}</h3><p>${e(text)}</p></section>`:'';
  const stories=story('黄金与白银',r.gold)+story('美元与美债',r.dollar);
  return `<article class="narrative-record">
    <div class="narrative-hero"><div><div class="eyebrow">${latest?'最新交易主线':'当日交易主线'}</div>${r.theme?`<p>${e(r.theme)}</p>`:''}</div><div class="narrative-date"><strong>${e(r.date)}</strong><span>美国交易日</span></div></div>
    ${stories?`<div class="narrative-story-grid">${stories}</div>`:''}
    <div class="narrative-bottom-grid">${r.drivers.length?`<section class="narrative-drivers"><h3>核心驱动</h3><ol>${r.drivers.map(x=>`<li>${e(x)}</li>`).join('')}</ol></section>`:''}${next?`<section class="narrative-catalyst"><h3>下一次重要催化剂${latest&&liveNext?'':' · 记录时'}</h3><p>${e(eventName(next.name))}<br><strong>${e(china(next.scheduledAt))} 北京</strong></p></section>`:''}</div>
    ${conflicts.length?`<div class="narrative-conflict"><strong>报道与行情方向背离</strong>${conflicts.map(x=>`<p>${e(x)}</p>`).join('')}</div>`:''}
    ${r.sources.length?`<details class="narrative-sources-detail"><summary>查看新闻来源与发布时间</summary><div class="narrative-sources">${r.sources.map(s=>`<span>${e(s.name)}${s.publishedAt?' · '+e(china(s.publishedAt))+' 北京':''} · <a href="${e(s.url)}" target="_blank" rel="noopener">${e(s.title)}</a></span>`).join('')}</div></details>`:''}
  </article>`
}
function render(){let first=records[0],cut=new Date(Date.parse(nyDay()+'T00:00:00Z')-6*86400000).toISOString().slice(0,10),history=records.slice(1).filter(r=>r.date>=cut&&r.date<=nyDay());$('narrativeToday').innerHTML=first?renderRecord(first,true):'<p class="muted">暂无市场归因记录。</p>';$('narrativeHistory').innerHTML=history.length?history.map(r=>renderRecord(r)).join(''):'<p class="muted">过去一周暂无其他记录。</p>';$('narrativeStatus').textContent=first&&latestRateDate&&first.date<latestRateDate?'最近一篇新闻归因 · 新交易日的新闻归因尚未录入':''}
function ratesSummary(macro){
  const series=macro?.series||{},ids=['DGS2','DGS5','DGS10'],names=['2Y','5Y','10Y'],maps=ids.map(id=>new Map(series[id]?.points||[]));
  const dates=[...maps[0].keys()].filter(d=>maps.every(m=>Number.isFinite(m.get(d)))).sort();
  if(dates.length<2){$('narrativeRates').innerHTML='';return}
  const d=dates.at(-1),prior=dates.at(-2);latestRateDate=d;
  const changes=maps.map(m=>Math.round((m.get(d)-m.get(prior))*100));
  const curve=Math.round(((maps[2].get(d)-maps[0].get(d))-(maps[2].get(prior)-maps[0].get(prior)))*100);
  const move=x=>x>0?`上行 ${x}bp`:x<0?`下行 ${Math.abs(x)}bp`:'持平';
  const text=names.map((n,i)=>`${n} ${move(changes[i])}`).join('，');
  const shape=curve>0?`10Y 与 2Y 利差扩大 ${curve}bp`:curve<0?`10Y 与 2Y 利差收窄 ${Math.abs(curve)}bp`:'10Y 与 2Y 利差持平';
  $('narrativeRates').innerHTML=`<div class="rates-daily"><strong>美债最新日度变化 · ${e(d)} 美国交易日</strong><p>${e(text)}；${e(shape)}。</p><span>与上一美国交易日 ${e(prior)} 比较，基于财政部每日收益率曲线。</span></div>`;
  if(records.length)render();
}
async function refreshRates(){try{let r=await fetch('/api/macro',{cache:'no-store',signal:AbortSignal.timeout(25000)});if(!r.ok)throw Error();ratesSummary(await r.json())}catch{$('narrativeRates').innerHTML=''}}
async function readRecords(){try{let response=await fetch('/api/narrative',{cache:'no-store'});if(!response.ok)throw Error();let j=await response.json();records=j.records||[];render()}catch{$('narrativeStatus').textContent='归因记录暂不可用'}}
async function refreshNext(){try{let d=await (await fetch('/api/desk')).json();liveNext=(d.calendar?.events||[]).filter(x=>Date.parse(x.scheduledAt)>Date.now()&&/CPI \(|Nonfarm Payrolls|Personal Income and Outlays|FOMC Rate Decision/i.test(x.name)).sort((a,b)=>Date.parse(a.scheduledAt)-Date.parse(b.scheduledAt))[0]||null;if(records.length)render()}catch{}}
readRecords();refreshRates();refreshNext();setInterval(readRecords,300000);setInterval(refreshRates,300000);setInterval(refreshNext,1800000);
