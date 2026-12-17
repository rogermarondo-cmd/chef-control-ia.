// Aggregates independently reviewed minimum allocations; not eligibility or statutory amounts.
export function summarizeMinimums({year,items}){
 if(!Number.isInteger(year)||year<1900||year>9999||!Array.isArray(items))throw Error('Invalid settings');
 const seen=new Set(),categories=['personal','age','descendant','ascendant','disability','assistance'],groups=new Map();
 for(const r of items){
 if(typeof r.personId!=='string'||!r.personId.trim()||!categories.includes(r.category)||!Number.isSafeInteger(r.stateCents)||r.stateCents<0||!Number.isSafeInteger(r.regionalCents)||r.regionalCents<0)throw Error('Invalid allocation');
 const key=JSON.stringify([r.personId,r.category]);if(seen.has(key))throw Error('Duplicate allocation');seen.add(key);
 const g=groups.get(r.category)||{state:0n,regional:0n};g.state+=BigInt(r.stateCents);g.regional+=BigInt(r.regionalCents);groups.set(r.category,g);
 }
 const safe=n=>{const x=Number(n);if(!Number.isSafeInteger(x))throw Error('Unsafe sum');return x};
 return {year,stateMinimumCents:safe([...groups.values()].reduce((s,g)=>s+g.state,0n)),regionalMinimumCents:safe([...groups.values()].reduce((s,g)=>s+g.regional,0n)),breakdown:[...groups].map(([category,g])=>({category,stateCents:safe(g.state),regionalCents:safe(g.regional)})),official:false};
}
// Eligibility, shared entitlement, age thresholds, disability certification,
// regional rules and tax-year amounts must be reviewed upstream.
