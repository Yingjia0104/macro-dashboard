import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validDate,observe,compare} from '../lib/narrative.js';
import handler from '../api/narrative.js';
test('requires exact trading date and rejects sparse or future substitutions',()=>{let p=[['2026-11-20',100],['2026-11-23',101],['2026-11-30',102]];assert.equal(observe(p,'2026-11-24',false),null);assert.equal(observe(p,'2026-11-30',false),null);let x=observe(p,'2026-11-23',false);assert.equal(x.before,'2026-11-20');assert.ok(Math.abs(x.delta-1)<1e-9)});
test('compares claimed direction without claiming a cause',()=>{let x=observe([['2026-11-20',2.5],['2026-11-23',2.4]],'2026-11-23',true);assert.ok(Math.abs(x.delta+10)<1e-9);assert.equal(compare('up',x),'divergent');assert.equal(compare('down',x),'consistent');assert.equal(compare('unknown',x),'unavailable');assert.equal(compare('up',null),'unavailable')});
test('validates leap days and authentication before touching storage',async()=>{assert.equal(validDate('2026-02-30'),false);assert.equal(validDate('2024-02-29'),true);let status=0,body;const res={setHeader(){},status(n){status=n;return this},json(x){body=x;return this}};await handler({method:'POST',headers:{}},res);assert.equal(status,401);assert.ok(body.error)});
