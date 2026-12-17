// Reconcile explicitly reviewed loss allocations, without inferring statutory eligibility.
export function reconcileSavingsLosses({year,positiveBaskets,lossLots,allocations}){
 if(!Number.isInteger(year)||year<1900||year>9999||!Array.isArray(positiveBaskets)||!Array.isArray(lossLots)||!Array.isArray(allocations))throw Error('Invalid settings');
 const amount=n=>{if(!Number.isSafeInteger(n)||n<0)throw Error('Invalid amount');return BigInt(n)};
 const baskets=new Map(),lots=new Map(),ids=new Set();
 for(const b of positiveBaskets){if(!['capitalIncome','capitalGains'].includes(b.category)||baskets.has(b.category))throw Error('Invalid basket');baskets.set(b.category,amount(b.cents));}
 for(const l of lossLots){if(typeof l.id!=='string'||!l.id.trim()||lots.has(l.id)||!Number.isInteger(l.originYear)||l.originYear>year||!['capitalIncome','capitalGains'].includes(l.category))throw Error('Invalid loss lot');lots.set(l.id,{...l,remaining:amount(l.cents)});}
 for(const a of allocations){if(typeof a.id!=='string'||!a.id.trim()||ids.has(a.id)||a.reviewed!==true||!lots.has(a.lossId)||!baskets.has(a.targetCategory))throw Error('Invalid allocation');ids.add(a.id);const n=amount(a.cents),l=lots.get(a.lossId),b=baskets.get(a.targetCategory);if(n>l.remaining||n>b)throw Error('Allocation exceeds available amount');l.remaining-=n;baskets.set(a.targetCategory,b-n);}
 return {year,remainingBaskets:[...baskets].map(([category,n])=>({category,cents:Number(n)})),unallocatedLosses:[...lots.values()].map(l=>({id:l.id,originYear:l.originYear,category:l.category,cents:Number(l.remaining)})),official:false};
}
// Does not determine expiry, cross-basket limits, priority, repurchase restrictions or legal carryforward eligibility.
