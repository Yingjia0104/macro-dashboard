import {renderRecord,e} from './narrative-view.js';
import {beijingDate,weekStart,shiftDate,weekLabel,groupWeeks} from './narrative-weeks.js';
import {presentRecord} from './narrative-editorial.js';
const $=id=>document.getElementById(id);
let records=[],before=shiftDate(weekStart(beijingDate()),-7),loading=false;
function render(){
  const groups=groupWeeks(records);
  $('archiveWeeks').innerHTML=groups.map(({start,items})=>`<details class="narrative-week"><summary><strong>${e(weekLabel(start))}</strong><span>${items.length} 天</span></summary>${items.map(r=>`<details class="narrative-day"><summary><span>${e(r.date)}</span><span>${e(presentRecord(r).theme||'当日归因')}</span></summary>${renderRecord(r)}</details>`).join('')}</details>`).join('');
  $('archiveStatus').textContent=groups.length?'':(before?'':'暂无更早的归因记录。');
  $('archiveMore').hidden=!before;
}
async function load(){
  if(loading||!before)return;
  loading=true;$('archiveMore').disabled=true;$('archiveStatus').textContent='正在读取归档…';
  try{
    const response=await fetch(`/api/narrative?before=${encodeURIComponent(before)}&limit=35`,{cache:'no-store'});
    if(!response.ok)throw Error('unavailable');
    const data=await response.json();
    records.push(...data.records);before=data.nextBefore;render();
  }catch{$('archiveStatus').textContent='归档暂时无法读取，请稍后重试。';$('archiveMore').hidden=false;$('archiveMore').textContent='重试';}
  finally{loading=false;$('archiveMore').disabled=false}
}
$('archiveMore').addEventListener('click',load);
load();
