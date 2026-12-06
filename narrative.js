import {renderRecord,e} from './narrative-view.js';
import {splitRecentWeeks,weekLabel} from './narrative-weeks.js';
import {presentRecord} from './narrative-editorial.js';
const $=x=>document.getElementById(x);
let records=[],liveNext=null,latestRateDate=null;

function dayEntry(record){return `<details class="narrative-day"><summary><span>${e(record.date)}</span><span>${e(presentRecord(record).theme || '当日归因')}</span></summary>${renderRecord(record)}</details>`}
function render(){
  const {thisWeek,lastWeek,current,previous}=splitRecentWeeks(records);
  const recent=[...current,...previous],first=recent[0];
  const week=(title,start,items,open)=>`<details class="narrative-week" ${open?'open':''}><summary><strong>${title}</strong><span>${weekLabel(start)} · ${items.length} 天</span></summary>${items.length?items.map(r=>r===first?renderRecord(r,true,liveNext):dayEntry(r)).join(''):'<p class="muted">这一周暂无归因记录。</p>'}</details>`;
  $('narrativeToday').innerHTML=week('本周',thisWeek,current,true)+week('上周',lastWeek,previous,!current.length);
  $('narrativeStatus').textContent=first&&latestRateDate&&first.date<latestRateDate?'最近一篇新闻归因 · 新交易日的新闻归因尚未录入':'';
}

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
