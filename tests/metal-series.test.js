import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mergeMetalSeries} from '../lib/metal-series.js';
test('uses the densest source for each time interval without overlapping stale samples',()=>{let a=mergeMetalSeries([['2026-11-20T00:00:00Z',1],['2026-11-25T00:00:00Z',2]],[['2026-11-24T00:00:00Z',3],['2026-11-26T00:00:00Z',4]],[['2026-11-26T00:00:00Z',5],['2026-11-26T01:00:00Z',6]]);assert.deepEqual(a.map(x=>x[1]),[1,3,5,6])});
test('keeps older samples when a recent range is unavailable',()=>{let a=mergeMetalSeries([['2026-11-20T00:00:00Z',1]],[],[['2026-11-26T00:00:00Z',2]]);assert.equal(a.length,2)});
