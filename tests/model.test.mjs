import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {allocation,money,selection} from '../web/model.mjs';

const read=file=>readFileSync(new URL('../dist/'+file,import.meta.url),'utf8');
const catalog=JSON.parse(read('catalog.json'));
test('one monthly access plus equal allocation, without rounding the pool',()=>{
 const a=allocation('81.81','42.12',500,100);
 assert.equal(a.pool,421200);
 assert.equal(money(a.perLine),'$90.23');
 assert.equal(money(allocation('81.81','42.12',1,1).perLine),'$123.93');
 for(const n of [0,NaN,-1,1.2,100001])assert.equal(allocation('81.81','42.12',n,1),null);
});
test('all six choices resolve to one published entry with the same amount',()=>{
 assert.equal(catalog.final.length,3);
 for(const t of catalog.final){
  assert.equal(t.access.length,2);
  for(const [band,amount] of t.access){
   const rows=catalog.records.filter(r=>r.market===t.market&&r.fields.Order==='CRTC 2026-77'&&r.fields['Speed band']===band);
   assert.equal(rows.length,1);
   assert.equal(rows[0].highlight,'$'+amount+' CAD');
  }
 }
 const {table,tier}=selection(catalog.final,new URLSearchParams());
 assert.equal(table.market,'telus-west');assert.equal(table.access[tier][1],'81.81');
 assert.deepEqual(table.install,['6.71','250.67']);
 assert.equal(selection(catalog.final,new URLSearchParams('market=bell&tier=low')).tier,0);
});
test('sitemap points to canonical guide and source notes',()=>{
 for(const path of ['','telus-3-gigabit/']){
  const url='https://coolcode.ca/tariffxray/'+path;
  assert.ok(read('sitemap.xml').includes('<loc>'+url+'</loc>'));
  assert.ok(read(path+'index.html').includes('rel="canonical" href="'+url+'"'));
 }
 const guide=read('telus-3-gigabit/index.html');
 for(const value of ['81.81','42.12','250.67','item236.pdf#page=8','August 13, 2029'])assert.ok(guide.includes(value));
});

test('monthly access differences stay within the selected market', async () => {
  const {accessDifference}=await import('../web/model.mjs');
  const west=catalog.final.find(row=>row.market==='telus-west');
  assert.deepEqual(accessDifference(west,1),{band:'15–1,500 Mbps',difference:460});
  assert.deepEqual(accessDifference(west,0),{band:'1,501–5,000 Mbps',difference:-460});
  for (const table of catalog.final) {
    assert.equal(accessDifference(table,0).difference, -accessDifference(table,1).difference);
  }
  assert.equal(accessDifference({access:[['One band','12.00']]},0),null);
});

test('speed lookup handles Mbps and Gbps input and exact band boundaries', async () => {
  const {enteredMbps,inBand}=await import('../web/model.mjs');
  for(const query of ['3000','3 Gbps','3,000 Mbps','3.0000 gBps']) assert.equal(enteredMbps(query),3000);
  for(const query of ['','1,50 Mbps','-1','0','1e3','3.0001 Gbps','3.5 Mbps','3 GB/s']) assert.equal(enteredMbps(query),null);
  const matches=s=>catalog.final.flatMap(t=>t.access.filter(([label])=>inBand(enteredMbps(s),label)));
  assert.equal(matches('1.5 Gbps').length,3);
  assert.equal(matches('1.501 Gbps').length,3);
  assert.equal(matches('3 Mbps').length,1);
  assert.equal(matches('2 Mbps').length,0);
  assert.equal(matches('5001').length,1);
  assert.equal(matches('8001').length,0);
  assert.equal(matches('0.015 Gbps').length,3);
});
