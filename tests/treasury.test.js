import test from 'node:test';
import assert from 'node:assert/strict';
import {parseTreasuryXml,normalizedCurve,matchedBreakeven} from '../lib/treasury.js';
test('Treasury XML parses dated rates, skips missing observations and sorts dates',()=>{
 const xml='<feed><entry><d:NEW_DATE m:type="Edm.DateTime">2026-01-06T00:00:00</d:NEW_DATE><d:BC_2YEAR m:type="Edm.Double">4.11</d:BC_2YEAR><d:BC_5YEAR m:null="true"/><d:BC_10YEAR m:type="Edm.Double">4.52</d:BC_10YEAR></entry><entry><d:NEW_DATE>2026-01-05T00:00:00</d:NEW_DATE><d:BC_5YEAR>4.20</d:BC_5YEAR></entry></feed>';
 assert.deepEqual(parseTreasuryXml(xml),[{date:'2026-01-05',rates:[{maturity:'5YR',rate:4.2}]},{date:'2026-01-06',rates:[{maturity:'2YR',rate:4.11},{maturity:'10YR',rate:4.52}]}]);
 assert.deepEqual(parseTreasuryXml('<html>error</html>'),[]);
});
test('curve normalization rejects malformed and nonnumeric data',()=>{
 assert.deepEqual(normalizedCurve([{date:'2026-01-01',rates:[{maturity:'2YR',rate:4},{maturity:'5YR',rate:null}]},{date:'bad',rates:[]}]),[{date:'2026-01-01',rates:[{maturity:'2YR',rate:4}]}]);
});

test('real yields and breakeven align exact dates without inventing missing rates',()=>{
 const xml='<feed><entry><d:NEW_DATE>2026-11-25T00:00:00</d:NEW_DATE><d:TC_5YEAR m:type="Edm.Double">2.52</d:TC_5YEAR><d:TC_10YEAR>-0.21</d:TC_10YEAR></entry></feed>';
 assert.deepEqual(parseTreasuryXml(xml,'real'),[{date:'2026-11-25',rates:[{maturity:'5YR',rate:2.52},{maturity:'10YR',rate:-0.21}]}]);
 assert.deepEqual(matchedBreakeven([['2026-11-24',4.69],['2026-11-25',4.65]],[['2026-11-25',2.52],['2026-11-26',2.61]]),[['2026-11-25',2.13]]);
});
