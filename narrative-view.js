import {presentRecord} from './narrative-editorial.js';
export const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const china=t=>t&&Number.isFinite(Date.parse(t))?new Date(t).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}):'';
const names={gold:'黄金',dxy:'DXY',real10:'10Y 实际利率',be10:'10Y Breakeven'},direction={up:'上涨',down:'下跌',flat:'持平'},fmt=x=>(x>0?'+':'')+x.toFixed(2);
function eventName(name){return [[/CPI \(/i,'美国 CPI'],[/Nonfarm Payrolls/i,'美国非农就业报告'],[/Personal Income and Outlays/i,'美国 PCE 与个人收入'],[/FOMC Rate Decision/i,'FOMC 利率决议']].find(([p])=>p.test(name))?.[1]||name}
export function sameTradingDay(occurredAt,date){
  if(!occurredAt||!Number.isFinite(Date.parse(occurredAt)))return false;
  return new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(occurredAt))===date;
}
export function renderRecord(raw,latest=false,liveNext=null){
  const r=presentRecord(raw),metrics=r.snapshot?.metrics||{},next=latest&&liveNext?liveNext:r.snapshot?.next;
  const speeches=(Array.isArray(r.policyStatements)?r.policyStatements:[]).filter(s=>sameTradingDay(s.occurredAt,r.date));
  const conflicts=Object.entries(names).flatMap(([key,name])=>{const m=metrics[key],claim=r.claims?.[key];return m?.result==='divergent'&&Number.isFinite(m.delta)&&direction[claim]?[`${name}：报道指向${direction[claim]}，行情${fmt(m.delta)}${m.unit}（${m.at}）`]:[]});
  const story=(title,text)=>text?`<section class="narrative-story"><h3>${title}</h3><p>${e(text)}</p></section>`:'';
  const stories=story('黄金与白银',r.gold)+story('美元与美债',r.dollar);
  return `<article class="narrative-record">
    <div class="narrative-hero"><div><div class="eyebrow">${latest?'最新交易主线':'当日交易主线'}</div>${r.theme?`<p>${e(r.theme)}</p>`:''}</div><div class="narrative-date"><strong>${e(r.date)}</strong><span>美国交易日</span></div></div>
    ${stories?`<div class="narrative-story-grid">${stories}</div>`:''}
    <div class="narrative-bottom-grid">${r.drivers.length?`<section class="narrative-drivers"><h3>核心驱动</h3><ol>${r.drivers.map(x=>`<li>${e(x)}</li>`).join('')}</ol></section>`:''}${next?`<section class="narrative-catalyst"><h3>下一次重要催化剂${latest&&liveNext?'':' · 记录时'}</h3><p>${e(eventName(next.name))}<br><strong>${e(china(next.scheduledAt))} 北京</strong></p></section>`:''}</div>
    ${conflicts.length?`<div class="narrative-conflict"><strong>报道与行情方向背离</strong>${conflicts.map(x=>`<p>${e(x)}</p>`).join('')}</div>`:''}
    ${r.sources.length||speeches.length?`<details class="narrative-sources-detail"><summary>查看新闻来源与发布时间</summary><div class="narrative-sources">${r.sources.map(s=>`<span>${e(s.name)}${s.publishedAt?' · '+e(china(s.publishedAt))+' 北京':''} · <a href="${e(s.url)}" target="_blank" rel="noopener">${e(s.title)}</a></span>`).join('')}</div>${speeches.length?`<div class="narrative-policy"><h3>政策人物发言</h3>${speeches.map(s=>`<div class="narrative-policy-item"><strong>${e(s.person)}</strong><p>${e(s.summary)}</p><span>发言 ${e(china(s.occurredAt))} 北京 · ${e(s.source)}发布 ${e(china(s.publishedAt))} 北京 · <a href="${e(s.url)}" target="_blank" rel="noopener">${e(s.title)}</a></span></div>`).join('')}</div>`:''}</details>`:''}
  </article>`
}
