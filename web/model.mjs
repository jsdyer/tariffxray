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

// The monthly difference compares access alone in the same service market.
export function accessDifference(table, tier) {
  const other = table.access[1 - tier];
  if (!other || !table.access[tier]) return null;
  return {band: other[0], difference: cents(table.access[tier][1]) - cents(other[1])};
}


// A speed lookup checks the stated interval only. It cannot determine which
// profiles a carrier offers at any address. Bare numbers use Mbps.
export function enteredMbps(input) {
  const speed = input.trim().match(/^(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?\s*(mbps|gbps)?$/i);
  if (!speed) return null;
  const [,whole,decimal='',unit='mbps'] = speed;
  const digits = unit.toLowerCase()==='gbps' ? 3 : 0;
  if (/[^0]/.test(decimal.slice(digits))) return null;
  const value = Number(whole.replaceAll(',','') + decimal.slice(0,digits).padEnd(digits,'0'));
  return Number.isSafeInteger(value) && value>0 ? value : null;
}
export function inBand(speed, label) {
  const limits = label.replaceAll(',','').match(/^(\d+)–(\d+) Mbps$/);
  return !!limits && speed >= Number(limits[1]) && speed <= Number(limits[2]);
}
