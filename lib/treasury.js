const fields={BC_1MONTH:'1MO',BC_2MONTH:'2MO',BC_3MONTH:'3MO',BC_4MONTH:'4MO',BC_6MONTH:'6MO',BC_1YEAR:'1YR',BC_2YEAR:'2YR',BC_3YEAR:'3YR',BC_5YEAR:'5YR',BC_7YEAR:'7YR',BC_10YEAR:'10YR',BC_20YEAR:'20YR',BC_30YEAR:'30YR'};
const realFields={TC_5YEAR:'5YR',TC_7YEAR:'7YR',TC_10YEAR:'10YR',TC_20YEAR:'20YR',TC_30YEAR:'30YR'};
export function parseTreasuryXml(xml,kind='nominal'){
  if(typeof xml!=='string'||!/<(?:\w+:)?feed\b/.test(xml))return [];
  return [...xml.matchAll(/<(?:\w+:)?entry\b[^>]*>([\s\S]*?)<\/(?:\w+:)?entry>/g)].flatMap(([,entry])=>{
    const date=entry.match(/<(?:\w+:)?NEW_DATE\b[^>]*>\s*(\d{4}-\d{2}-\d{2})/i)?.[1];
    if(!date)return [];
    const rates=Object.entries(kind==='real'?realFields:fields).flatMap(([field,maturity])=>{const match=entry.match(new RegExp(`<(?:\\w+:)?${field}\\b[^>]*>\\s*([-+]?\\d+(?:\\.\\d+)?)\\s*<\\/`,'i'));const rate=match?Number(match[1]):NaN;return Number.isFinite(rate)?[{maturity,rate}]:[]});
    return rates.length?[{date,rates}]:[];
  }).sort((a,b)=>a.date.localeCompare(b.date));
}
export function normalizedCurve(data){return (Array.isArray(data)?data:[]).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x?.date)&&Array.isArray(x.rates)).map(x=>({date:x.date,rates:x.rates.filter(r=>typeof r?.maturity==='string'&&typeof r?.rate==='number'&&Number.isFinite(r.rate))})).filter(x=>x.rates.length).sort((a,b)=>a.date.localeCompare(b.date));}

export async function loadTreasuryReal(yearCount=3){
  const current=new Date().getUTCFullYear();
  const years=Array.from({length:yearCount},(_,i)=>current-i);
  const results=await Promise.allSettled(years.map(async year=>{
    const url=`https://home.treasury.gov/resource-center/data-chart-center/interest-rates/pages/xml?data=daily_treasury_real_yield_curve&field_tdr_date_value=${year}`;
    const response=await fetch(url,{signal:AbortSignal.timeout(8500)});
    if(!response.ok)throw Error('Treasury real yield unavailable');
    return parseTreasuryXml(await response.text(),'real');
  }));
  return normalizedCurve(results.flatMap(r=>r.status==='fulfilled'?r.value:[]));
}
export function curvePoints(rows,term){return rows.flatMap(x=>{const rate=x.rates.find(r=>r.maturity===term)?.rate;return Number.isFinite(rate)?[[x.date,rate]]:[]})}
export function matchedBreakeven(nominal,real){
  const realByDate=new Map(real||[]);
  return (nominal||[]).flatMap(([date,value])=>{const r=realByDate.get(date);return Number.isFinite(value)&&Number.isFinite(r)?[[date,Math.round((value-r)*10000)/10000]]:[]});
}
