export const DIRECTIONS=['up','down','flat','unknown'];
export const LABELS={gold:'黄金',dxy:'DXY',real10:'10Y 实际利率',be10:'10Y Breakeven'};
export function validDate(d){if(!/^\d{4}-\d{2}-\d{2}$/.test(d||''))return false;let t=Date.parse(d+'T00:00:00Z');return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===d}
export function observe(points,date,rate){let p=(points||[]).filter(x=>Array.isArray(x)&&validDate(x[0])&&Number.isFinite(x[1])).sort((a,b)=>a[0].localeCompare(b[0])),i=p.findIndex(x=>x[0]===date);if(i<1)return null;let [before,a]=p[i-1],[at,b]=p[i],gap=(Date.parse(at)-Date.parse(before))/864e5;if(gap<1||gap>5||(!rate&&a<=0))return null;let delta=rate?(b-a)*100:(b/a-1)*100;return {before,at,delta,unit:rate?'bp':'%',direction:Math.abs(delta)<1e-9?'flat':delta>0?'up':'down'}}
export function compare(claim,observed){if(!observed||!claim||claim==='unknown')return 'unavailable';return claim===observed.direction?'consistent':'divergent'}
export function policyStatements(items,date){
  if(items===undefined)return [];
  if(!Array.isArray(items)||items.length>5)throw Error('政策人物发言最多填写 5 条');
  const day=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'});
  return items.map(item=>{
    const clean=(value,max)=>typeof value==='string'?value.trim().slice(0,max):'';
    const person=clean(item?.person,80),summary=clean(item?.summary,300),source=clean(item?.source,80),title=clean(item?.title,160);
    const occurredAt=clean(item?.occurredAt,40),publishedAt=clean(item?.publishedAt,40);
    let url;try{url=new URL(item?.url);if(url.protocol!=='https:'||url.username||url.password)throw Error()}catch{throw Error('发言来源链接须为有效的 HTTPS 地址')}
    const zoned=t=>/T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/i.test(t)&&Number.isFinite(Date.parse(t));
    if(!person||!summary||!source||!title||!zoned(occurredAt)||!zoned(publishedAt))throw Error('发言须包含人物、摘要、来源、标题、带时区的发言时间及发布时间');
    if(day.format(new Date(occurredAt))!==date)throw Error('发言时间须属于该美国交易日');
    return {person,summary,source,title,url:url.href,occurredAt:new Date(occurredAt).toISOString(),publishedAt:new Date(publishedAt).toISOString()};
  });
}
