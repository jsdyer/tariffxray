// Monetary inputs are decimal strings from the checked order. Round only for display.
export const money = n => '$' + (n / 100).toLocaleString('en-CA', {minimumFractionDigits:2,maximumFractionDigits:2});
export const cents = amount => Math.round(Number(amount)*100);
export function allocation(access,capacity,lines,blocks) {
  if (![lines,blocks].every(n=>Number.isInteger(n)&&n>=1&&n<=100000)) return null;
  const pool=cents(capacity)*blocks;
  const total=cents(access)*lines+pool;
  return {pool,total,share:pool/lines,perLine:total/lines};
}
export function selection(tables,params) {
  const table=tables.find(t=>t.market===params.get('market'))||tables.find(t=>t.market==='telus-west');
  return {table,tier:params.get('tier')==='low'?0:1};
}
