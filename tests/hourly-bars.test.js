import {test} from 'node:test';
import assert from 'node:assert/strict';
import {closedHourlyBars,alignedRatio} from '../lib/hourly-bars.js';
test('uses only finished hourly bars and labels the close time',()=>{let bars=[{openTime:'2026-11-27T10:00:00Z',close:5,isOpen:true},{openTime:'2026-11-27T09:00:00Z',close:4,isOpen:false},{openTime:'2026-11-27T08:00:00Z',close:3,isOpen:false},{openTime:'2026-11-27T11:00:00Z',close:6,isOpen:false}];assert.deepEqual(closedHourlyBars(bars,Date.parse('2026-11-27T10:30:00Z')),[['2026-11-27T09:00:00.000Z',3],['2026-11-27T10:00:00.000Z',4]])});
test('gold-silver ratio uses only exact same-hour observations',()=>{assert.deepEqual(alignedRatio([['a',100],['b',90]],[['a',2],['c',3]]),[['a',50]])});
import {sessionReturn} from '../lib/hourly-bars.js';
test('five-session price comparison skips the weekend and uses the same local hour',()=>{let p=[['2026-11-20T11:00:00Z',100],['2026-11-22T23:00:00Z',101],['2026-11-23T11:00:00Z',102],['2026-11-24T11:00:00Z',103],['2026-11-25T11:00:00Z',104],['2026-11-26T11:00:00Z',105],['2026-11-27T11:00:00Z',110]];assert.ok(Math.abs(sessionReturn(p,5)-10)<1e-10);assert.ok(Number.isNaN(sessionReturn(p.slice(1),5)))});
