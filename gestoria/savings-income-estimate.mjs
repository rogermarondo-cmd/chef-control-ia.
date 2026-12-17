// Internal arithmetic only; not an official savings-base calculation.
export function summarizeSavingsIncome({year,records,reviewedOffsetsCents=0}){
 if(!Number.isInteger(year)||year<1900||year>9999||!Array.isArray(records)||!Number.isSafeInteger(reviewedOffsetsCents)||reviewedOffsetsCents<0)throw Error('Invalid settings');
 const ids=new Set(),groups=new Map();
 for(const r of records){
 if(typeof r.id!=='string'||!r.id.trim()||ids.has(r.id)||!['interest','dividend','disposalGain','otherReviewed'].includes(r.category)||!Number.isInteger(r.year)||!Number.isSafeInteger(r.reviewedNetCents)||!Number.isSafeInteger(r.withheldCents)||r.withheldCents<0)throw Error('Invalid record');
 ids.add(r.id);if(r.year!==year)continue;
 const g=groups.get(r.category)||{net:0n,withheld:0n};g.net+=BigInt(r.reviewedNetCents);g.withheld+=BigInt(r.withheldCents);groups.set(r.category,g);
 }
 const safe=n=>{const x=Number(n);if(!Number.isSafeInteger(x))throw Error('Unsafe sum');return x};
 return {year,breakdown:[...groups].map(([category,g])=>({category,netCents:safe(g.net),withheldCents:safe(g.withheld)})),totalWithheldCents:safe([...groups.values()].reduce((s,g)=>s+g.withheld,0n)),reviewedOffsetsCents,official:false};
}
// Deliberately does not net different statutory income baskets automatically.
// Loss limits, carryforwards, FIFO, fund transfers, foreign taxes and rates need review.
