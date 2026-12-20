import {accessDifference,allocation,cents,enteredMbps,inBand,money,selection} from './model.mjs';
const get=id=>document.getElementById(id);
const text=(id,value)=>{get(id).textContent=value};
export function explore(catalog,openRate,showMarket){
 const params=new URLSearchParams(location.hash.slice(1));
 let {table,tier}=selection(catalog.final,params);
 const choices=[];
 for(const t of catalog.final){
   const group=document.createElement('div'),label=document.createElement('h3');
   label.textContent=t.label;
   label.id='band-'+t.market;
   group.setAttribute('role','group');
   group.setAttribute('aria-labelledby',label.id);
   group.append(label);
   t.access.forEach(([band,amount],i)=>{
     const b=document.createElement('button');
     const rate=document.createElement('strong'),speed=document.createElement('span');
     rate.textContent='$'+amount;
     speed.textContent=band;
     b.append(rate,speed);
     const description=t.label+' · '+band+' · $'+amount+' monthly per line';
     b.setAttribute('aria-label',description);
     b.onclick=()=>{table=t;tier=i;render(true);if(matchMedia("(max-width:820px)").matches){
       get('selected').focus({preventScroll:true});
       get('selected').closest('.summary').scrollIntoView({block:'start'});
     }};
     choices.push({t,i,b,description});group.append(b);
   });
   get('choices').append(group);
 }
 const speedInput=get('speed');
 const note=get('speed-note').textContent;
 function highlight() {
   const value=speedInput.value.trim();
   const speed=enteredMbps(value);
   let count=0;
   for(const {t,i,b,description} of choices){
     const matches=!!speed && inBand(speed,t.access[i][0]);
     b.classList.toggle('matched',matches);
     b.setAttribute('aria-label',description+(matches?' · includes entered speed':''));
     if(matches)count++;
   }
   const description=count===1?'range includes':'ranges include';
   const message=!speed ? 'Use whole Mbps or a speed like 1.5 Gbps.'
     : count ? count+' '+description+' '+speed.toLocaleString('en-CA')+' Mbps. Marked ranges do not confirm availability.'
     : 'No listed range includes this speed. Try a different value.';
   text('speed-note',value ? message : note);
 }
 speedInput.addEventListener('input',highlight);
 get('clear-speed').onclick=()=>{speedInput.value='';highlight();speedInput.focus();};
 get('back-bands').onclick=()=>{
   const active=choices.find(({t,i})=>t===table&&i===tier);
   active.b.focus({preventScroll:true});
   get('band-heading').scrollIntoView();
 };
 function render(update){
   for(const {t,i,b} of choices)b.setAttribute('aria-pressed',String(t===table&&i===tier));
   const [band,access]=table.access[tier];
   text('selected',table.label+' · '+band);
   text('access','$'+access);
   const comparison=accessDifference(table,tier);
   get('difference').hidden=!comparison;
   if(comparison){
     const {band:other,difference}=comparison;
     text('difference',difference
       ? money(Math.abs(difference))+(difference>0?' more':' less')+' per month than the '+other+' band.'
       : 'Same access charge as '+other+' here.');
   }
   text('capacity','$'+table.capacity);
   text('install','$'+table.install[0]+' / $'+table.install[1]);
   text('profile',table.market==='telus-west'&&tier===1?
     'TELUS lists residential 3 Gbps down and 3 Gbps up here. Each direction is 3,000 Mbps. One line incurs one access charge. The same price covers the listed 5/5 Gbps profile.':
     'This band groups wholesale access speeds. Check the carrier tariff for the profiles and facilities available at a particular address.');
   const row=catalog.records.find(r=>r.market===table.market&&r.fields['Order']==='CRTC 2026-77'&&r.fields['Speed band']===band);
   get('rate').onclick=()=>openRate(row);
   get('matching').onclick=()=>showMarket(row);
   const lines=get('lines').valueAsNumber,blocks=get('blocks').valueAsNumber;
   const a=allocation(access,table.capacity,lines,blocks);
   get('breakdown').hidden=!a;
   if(a){
     get('access-width').style.width=(100*cents(access)/a.perLine)+'%';
     text('line-component',money(cents(access))+' access');
     text('share-component',money(a.share)+' capacity share');
   }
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
 if(location.hash==='#pool'){
   get('pool').open=true;
   requestAnimationFrame(()=>get('pool').scrollIntoView());
 }
 // Section links should not replace an existing shareable market/lines fragment.
 for(const link of document.querySelectorAll('.jumps a, .reader a[href^="#"]')){
   link.addEventListener('click',event=>{
     if(event.ctrlKey||event.altKey||event.metaKey||event.shiftKey||event.button!==0)return;
     event.preventDefault();
     const target=get(link.hash.slice(1));
     if(target===get('pool'))target.open=true;
     const focus=target===get('pool')?target.querySelector('summary'):target;
     if(target!==get('pool'))focus.tabIndex=-1;
     focus.focus({preventScroll:true});
     target.scrollIntoView({block:'start'});
   });
 }
}
