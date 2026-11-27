export const DIRECTIONS=['up','down','flat','unknown'];
export const LABELS={gold:'黄金',dxy:'DXY',real10:'10Y 实际利率',be10:'10Y Breakeven'};
export function validDate(d){if(!/^\d{4}-\d{2}-\d{2}$/.test(d||''))return false;let t=Date.parse(d+'T00:00:00Z');return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===d}
export function observe(points,date,rate){let p=(points||[]).filter(x=>Array.isArray(x)&&validDate(x[0])&&Number.isFinite(x[1])).sort((a,b)=>a[0].localeCompare(b[0])),i=p.findIndex(x=>x[0]===date);if(i<1)return null;let [before,a]=p[i-1],[at,b]=p[i],gap=(Date.parse(at)-Date.parse(before))/864e5;if(gap<1||gap>5||(!rate&&a<=0))return null;let delta=rate?(b-a)*100:(b/a-1)*100;return {before,at,delta,unit:rate?'bp':'%',direction:Math.abs(delta)<1e-9?'flat':delta>0?'up':'down'}}
export function compare(claim,observed){if(!observed||!claim||claim==='unknown')return 'unavailable';return claim===observed.direction?'consistent':'divergent'}
