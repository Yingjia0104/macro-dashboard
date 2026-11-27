import {test} from 'node:test';
import assert from 'node:assert/strict';
import {changes,aligned,regression,windowModel} from '../gold-math.js';
test('matches exact interval endpoints and keeps rate changes in bp',()=>{const g=changes([['2026-01-02',100],['2026-01-05',101],['2026-01-06',102]]);const r=changes([['2026-01-02',1],['2026-01-05',1.1],['2026-01-07',1.2]],true);const p=aligned(g,r);assert.equal(p.length,1);assert.equal(p[0].end,'2026-01-05');assert.ok(Math.abs(p[0].values[0]-1)<1e-9);assert.ok(Math.abs(p[0].values[1]-10)<1e-9)});
test('recovers two-factor coefficients and rejects singular data',()=>{let rows=[];for(let i=0;i<100;i++){let x=i%7,z=(i*i)%11;rows.push([2+3*x-4*z,x,z])}let m=regression(rows);assert.ok(Math.abs(m.beta-3)<1e-10);assert.ok(Math.abs(m.beta2+4)<1e-10);assert.ok(Math.abs(m.r2-1)<1e-10);assert.equal(regression([[1,1,1],[2,2,2],[3,3,3]]),null)});
test('requires full rolling window and rejects long missing gaps',()=>{assert.equal(windowModel([{values:[1,2]}],20),null);assert.deepEqual(changes([['2026-01-01',1],['2026-01-10',2]]),[])});
