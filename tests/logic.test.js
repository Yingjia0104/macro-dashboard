import test from 'node:test';
import assert from 'node:assert/strict';
import {delta,metalChange} from '../logic.js';
import collect from '../api/collect.js';
test('rate changes use basis points and allow a zero prior yield',()=>{assert.ok(Math.abs(delta(4.63,4.58,true)-5)<1e-8);assert.equal(delta(.05,0,true),5)});
test('asset changes are percentages and reject invalid or zero bases',()=>{assert.ok(Math.abs(delta(110,100)-10)<1e-8);assert.ok(Number.isNaN(delta(10,0)));assert.ok(Number.isNaN(delta(undefined,10)))});
test('metal returns use the same provider at or before the target, with a maximum gap',()=>{let p=[['2026-11-22T10:00:00Z',100],['2026-11-26T10:00:00Z',105],['2026-11-27T10:00:00Z',110]];assert.ok(Math.abs(metalChange(p,5)-10)<1e-8);assert.ok(Math.abs(metalChange(p,1)-(110/105-1)*100)<1e-8);assert.ok(Number.isNaN(metalChange([p[0],p[2]],1)))});
test('archive collector rejects unauthenticated requests without touching storage',async()=>{let code;let res={status(n){code=n;return this},json(body){return body}};const old=process.env.CRON_SECRET;process.env.CRON_SECRET='test-secret';const body=await collect({method:'GET',headers:{}},res);if(old===undefined)delete process.env.CRON_SECRET;else process.env.CRON_SECRET=old;assert.equal(code,401);assert.equal(body.error,'Unauthorized')});
