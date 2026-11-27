import {test} from 'node:test';
import assert from 'node:assert/strict';
import {yahooYieldBars} from '../lib/yahoo-yield.js';

test('uses closed market bars and stamps an early session close accurately',()=>{
  const result={meta:{symbol:'^TNX',dataGranularity:'1h',tradingPeriods:[[{start:1000,end:6400}]]},timestamp:[1000,4600],indicators:{quote:[{close:[4.5,4.6]}]}};
  assert.deepEqual(yahooYieldBars({chart:{result:[result]}}, 6500000),[[new Date(4600000).toISOString(),4.5],[new Date(6400000).toISOString(),4.6]]);
  assert.deepEqual(yahooYieldBars({chart:{result:[result]}}, 5000000),[[new Date(4600000).toISOString(),4.5]]);
  result.indicators.quote[0].close[1]=null;
  assert.equal(yahooYieldBars({chart:{result:[result]}},6500000).length,1);
  result.meta.symbol='^IRX';
  assert.deepEqual(yahooYieldBars({chart:{result:[result]}},6500000),[]);
});
