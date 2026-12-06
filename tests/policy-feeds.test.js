import test from 'node:test';
import assert from 'node:assert/strict';
import {parseFedSpeeches} from '../lib/policy-feeds.js';
test('accepts dated official Fed speech links and safely handles markup and duplicates',()=>{
 const xml=`<rss><channel><item><title><![CDATA[Waller &amp; Policy]]></title><link>https://www.federalreserve.gov/newsevents/speech/waller.htm</link><pubDate>Fri, 04 Dec 2026 17:00:00 GMT</pubDate></item><item><title>Duplicate</title><link>https://www.federalreserve.gov/newsevents/speech/waller.htm</link><pubDate>Fri, 04 Dec 2026 17:00:00 GMT</pubDate></item><item><title>Unsafe</title><link>https://example.com/speech</link><pubDate>Fri, 04 Dec 2026 17:00:00 GMT</pubDate></item><item><title>Missing date</title><link>https://www.federalreserve.gov/newsevents/speech/missing.htm</link></item></channel></rss>`;
 assert.deepEqual(parseFedSpeeches(xml),[{title:'Duplicate',url:'https://www.federalreserve.gov/newsevents/speech/waller.htm',publishedAt:'2026-12-04T17:00:00.000Z'}]);
 assert.deepEqual(parseFedSpeeches('<html/>'),[]);
});
