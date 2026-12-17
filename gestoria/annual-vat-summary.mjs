// Internal annual VAT reconciliation; not an official model 390.
export function annualVatSummary({year,records}){
 if(!Number.isInteger(year)||year<1900||year>9999||!Array.isArray(records))throw Error('Invalid settings');
 const ids=new Set(),groups=new Map(),quarters=Array.from({length:4},(_,i)=>({quarter:i+1,output:0n,deductible:0n}));
 for(const r of records){
 if(typeof r.id!=='string'||!r.id.trim()||ids.has(r.id)||!['output','deductible'].includes(r.direction)||!Number.isSafeInteger(r.baseCents)||!Number.isSafeInteger(r.vatCents)||!Number.isInteger(r.rateBps)||r.rateBps<0||r.rateBps>10000||typeof r.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(r.date))throw Error('Invalid record');
 ids.add(r.id);const d=new Date(r.date+'T00:00:00Z');if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==r.date)throw Error('Invalid date');if(d.getUTCFullYear()!==year)continue;
 const q=quarters[Math.floor(d.getUTCMonth()/3)];q[r.direction]+=BigInt(r.vatCents);
 const key=r.direction+':'+r.rateBps,g=groups.get(key)||{direction:r.direction,rateBps:r.rateBps,base:0n,vat:0n};g.base+=BigInt(r.baseCents);g.vat+=BigInt(r.vatCents);groups.set(key,g);
 }
 const safe=n=>{const x=Number(n);if(!Number.isSafeInteger(x))throw Error('Unsafe sum');return x};
 const output=quarters.reduce((s,q)=>s+q.output,0n),deductible=quarters.reduce((s,q)=>s+q.deductible,0n);
 return {year,outputCents:safe(output),deductibleCents:safe(deductible),differenceCents:safe(output-deductible),quarters:quarters.map(q=>({quarter:q.quarter,outputCents:safe(q.output),deductibleCents:safe(q.deductible),differenceCents:safe(q.output-q.deductible)})),breakdown:[...groups.values()].map(g=>({direction:g.direction,rateBps:g.rateBps,baseCents:safe(g.base),vatCents:safe(g.vat)})),official:false};
}
// Signed reviewed adjustments supported. No eligibility, special regimes, proration,
// carryovers, payments, official boxes or filing. Difference is not tax payable.
