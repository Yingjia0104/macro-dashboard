const FED_HOSTS = new Set(['www.federalreserve.gov','federalreserve.gov']);
const decode = text => String(text || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/<[^>]+>/g,' ').replace(/&(?:amp|lt|gt|quot|apos|#39);/g, s => ({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&apos;':"'",'&#39;':"'"}[s])).replace(/\s+/g,' ').trim();
function tag(item,name){return item.match(new RegExp(`<${name}\\b[^>]*>([\\s\\S]*?)<\\/${name}\\s*>`,'i'))?.[1]||''}
export function parseFedSpeeches(xml){
  if(typeof xml!=='string'||!/<rss\b/i.test(xml))return [];
  const records=[];
  for(const [,item] of xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item\s*>/gi)){
    const title=decode(tag(item,'title')),urlText=decode(tag(item,'link')),published=decode(tag(item,'pubDate'));
    let url;try{url=new URL(urlText);if(url.protocol!=='https:'||!FED_HOSTS.has(url.hostname))continue}catch{continue}
    const time=Date.parse(published);if(!title||!Number.isFinite(time))continue;
    records.push({title:title.slice(0,250),url:url.href,publishedAt:new Date(time).toISOString()});
  }
  return [...new Map(records.map(x=>[x.url,x])).values()].sort((a,b)=>b.publishedAt.localeCompare(a.publishedAt)).slice(0,20);
}
export async function fedSpeeches(){
  try{const response=await fetch('https://www.federalreserve.gov/feeds/speeches_and_testimony.xml',{signal:AbortSignal.timeout(8000)});if(!response.ok)throw Error('unavailable');const items=parseFedSpeeches(await response.text());return {status:items.length?'ok':'unavailable',checkedAt:new Date().toISOString(),items};}catch{return {status:'unavailable',checkedAt:new Date().toISOString(),items:[]}}
}
