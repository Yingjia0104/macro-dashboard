import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validDate,observe,compare} from '../lib/narrative.js';
import handler from '../api/narrative.js';
test('requires exact trading date and rejects sparse or future substitutions',()=>{let p=[['2026-11-20',100],['2026-11-23',101],['2026-11-30',102]];assert.equal(observe(p,'2026-11-24',false),null);assert.equal(observe(p,'2026-11-30',false),null);let x=observe(p,'2026-11-23',false);assert.equal(x.before,'2026-11-20');assert.ok(Math.abs(x.delta-1)<1e-9)});
test('compares claimed direction without claiming a cause',()=>{let x=observe([['2026-11-20',2.5],['2026-11-23',2.4]],'2026-11-23',true);assert.ok(Math.abs(x.delta+10)<1e-9);assert.equal(compare('up',x),'divergent');assert.equal(compare('down',x),'consistent');assert.equal(compare('unknown',x),'unavailable');assert.equal(compare('up',null),'unavailable')});
test('validates leap days and authentication before touching storage',async()=>{assert.equal(validDate('2026-02-30'),false);assert.equal(validDate('2024-02-29'),true);let status=0,body;const res={setHeader(){},status(n){status=n;return this},json(x){body=x;return this}};await handler({method:'POST',headers:{}},res);assert.equal(status,401);assert.ok(body.error)});

test('policy statements match the New York trading date and require a verified timestamp',async()=>{
  const {policyStatements}=await import('../lib/narrative.js');
  const post={person:'特朗普',summary:'谈及关税。',source:'Truth Social',title:'原帖',url:'https://truthsocial.com/example',occurredAt:'2026-12-05T04:30:00Z',publishedAt:'2026-12-05T04:30:00Z'};
  assert.equal(policyStatements([post],'2026-12-04').length,1);
  assert.deepEqual(policyStatements(undefined,'2026-12-04'),[]);
  assert.throws(()=>policyStatements([post],'2026-12-05'),/该美国交易日/);
  assert.throws(()=>policyStatements([{...post,occurredAt:'2026-12-04T23:30:00'}],'2026-12-04'),/带时区/);
  assert.throws(()=>policyStatements([{...post,url:'javascript:alert(1)'}],'2026-12-04'),/HTTPS/);
});
test('policy section appears inside sources only for matching dates',async()=>{
  const {renderRecord}=await import('../narrative-view.js');
  const base={date:'2026-12-04',gold:'金',dollar:'美元',theme:'市场',drivers:[],sources:[{name:'新闻',title:'报道',url:'https://example.com',publishedAt:'2026-12-04T20:00:00Z'}]};
  const statement={person:'美联储官员',summary:'利率讲话',source:'联储',title:'原文',url:'https://example.com/speech',occurredAt:'2026-12-04T20:00:00Z',publishedAt:'2026-12-04T20:00:00Z'};
  const yes=renderRecord({...base,policyStatements:[statement]});
  assert.ok(yes.indexOf('查看新闻来源与发布时间')<yes.indexOf('政策人物发言'));
  assert.ok(yes.includes('利率讲话'));
  assert.ok(!renderRecord(base).includes('政策人物发言'));
  assert.ok(!renderRecord({...base,policyStatements:[{...statement,occurredAt:'2026-12-06T20:00:00Z'}]}).includes('政策人物发言'));
});
