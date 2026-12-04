import {allocation,cents,money,selection} from './model.mjs';
const get=id=>document.getElementById(id);
const text=(id,value)=>{get(id).textContent=value};
export function explore(catalog,openRate){
 const params=new URLSearchParams(location.hash.slice(1));
 let {table,tier}=selection(catalog.final,params);
 const choices=[];
 for(const t of catalog.final){
   const group=document.createElement('div'),label=document.createElement('h3');
   label.textContent=t.label;group.append(label);
   t.access.forEach(([band,amount],i)=>{
     const b=document.createElement('button');
     b.textContent=band+' · $'+amount;
     b.onclick=()=>{table=t;tier=i;render(true);if(matchMedia("(max-width:760px)").matches)get("selected").scrollIntoView()};
     choices.push({t,i,b});group.append(b);
   });
   get('choices').append(group);
 }
 function render(update){
   for(const {t,i,b} of choices)b.setAttribute('aria-pressed',String(t===table&&i===tier));
   const [band,access]=table.access[tier];
   text('selected',table.label+' · '+band);
   text('access','$'+access);
   text('capacity','$'+table.capacity);
   text('install','$'+table.install[0]+' / $'+table.install[1]);
   text('profile',table.market==='telus-west'&&tier===1?
     'TELUS lists residential 3 Gbps down and 3 Gbps up here. Each direction is 3,000 Mbps. One line incurs one access charge. The same price covers the listed 5/5 Gbps profile.':
     'This band groups wholesale access speeds. Check the carrier tariff for the profiles and facilities available at a particular address.');
   get('rate').onclick=()=>openRate(catalog.records.find(r=>r.market===table.market&&r.fields['Order']==='CRTC 2026-77'&&r.fields['Speed band']===band));
   const lines=get('lines').valueAsNumber,blocks=get('blocks').valueAsNumber;
   const a=allocation(access,table.capacity,lines,blocks);
   text('math',a?blocks.toLocaleString()+' blocks × $'+table.capacity+' = '+money(a.pool)+' monthly for '+(blocks*100).toLocaleString()+' Mbps shared capacity. Dividing equally across '+lines.toLocaleString()+' lines gives '+money(a.share)+' each.':'Enter whole numbers from 1 to 100,000 in both fields.');
   text('subtotal',a?money(a.perLine)+' per line per month for access and this example share of capacity.':'');
   if(update){
     const q=new URLSearchParams({market:table.market,tier:tier?'high':'low'});
     if(a){q.set('lines',lines);q.set('blocks',blocks)}
     history.replaceState(null,'','#'+q);
   }
 }
 for(const id of ['lines','blocks']){
   if(/^[1-9]\d{0,5}$/.test(params.get(id)||'')&&Number(params.get(id))<=100000)get(id).value=params.get(id);
   get(id).oninput=()=>render(true);
 }
 get('restore').onclick=()=>{get('lines').value=500;get('blocks').value=100;render(true)};
 get('scenario').hidden=false;render(false);
 if(params.has('lines'))get('pool').open=true;
 if(params.has('market'))requestAnimationFrame(()=>get('selected').scrollIntoView());
}
