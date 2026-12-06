import {test} from 'node:test';
import assert from 'node:assert/strict';
import {beijingDate,weekStart,shiftDate,splitRecentWeeks,groupWeeks} from '../narrative-weeks.js';
import {narrativePage} from '../api/narrative.js';
test('week boundaries follow Beijing time, including midnight and a new year',()=>{
 assert.equal(beijingDate(new Date('2026-12-06T15:59:59Z')),'2026-12-06');
 assert.equal(beijingDate(new Date('2026-12-06T16:00:00Z')),'2026-12-07');
 assert.equal(weekStart('2026-12-07'),'2026-12-07');
 assert.equal(weekStart('2027-01-01'),'2026-12-28');
 assert.equal(shiftDate('2027-01-04',-7),'2026-12-28');
});
test('homepage contains only this calendar week and last, rolling over on Monday',()=>{
 const records=['2026-12-07','2026-12-04','2026-11-30','2026-11-29'].map(date=>({date}));
 const weeks=splitRecentWeeks(records,'2026-12-07');
 assert.deepEqual(weeks.current.map(r=>r.date),['2026-12-07']);
 assert.deepEqual(weeks.previous.map(r=>r.date),['2026-12-04','2026-11-30']);
 const next=splitRecentWeeks(records,'2026-12-14');
 assert.deepEqual(next.previous.map(r=>r.date),['2026-12-07']);
 assert.deepEqual(next.current,[]);
 assert.deepEqual(groupWeeks(records).map(x=>x.start),['2026-12-07','2026-11-30','2026-11-23']);
});
test('archive pagination uses an exclusive date and preserves records beyond 60',()=>{
 const paths=Array.from({length:100},(_,i)=>({pathname:`narratives/${shiftDate('2026-12-07',-i)}.json`}));
 const first=narrativePage(paths,'2026-12-01',35);
 const second=narrativePage(paths,first.nextBefore,35);
 assert.equal(first.files.length,35); assert.equal(second.files.length,35);
 assert.ok(first.files.at(-1).pathname>second.files[0].pathname);
 assert.equal(new Set([...first.files,...second.files].map(x=>x.pathname)).size,70);
 assert.ok(first.files.every(x=>x.pathname.slice(11,21)<'2026-12-01'));
});
