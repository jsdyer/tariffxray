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
