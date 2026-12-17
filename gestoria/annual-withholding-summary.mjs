// Internal reconciliation for models 190 and 180; not official filing data.
export function annualWithholdingSummary({year,records}){
 if(!Number.isInteger(year)||year<1900||year>9999||!Array.isArray(records))throw Error('Invalid settings');
 const ids=new Set(),groups=new Map();
 for(const r of records){
 if(typeof r.id!=='string'||!r.id.trim()||ids.has(r.id)||typeof r.recipientId!=='string'||!r.recipientId.trim()||!['employment','professional','rent'].includes(r.category)||!Number.isSafeInteger(r.baseCents)||!Number.isSafeInteger(r.withheldCents)||r.baseCents<0||r.withheldCents<0||r.withheldCents>r.baseCents||typeof r.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(r.date))throw Error('Invalid record');
 ids.add(r.id);const d=new Date(r.date+'T00:00:00Z');if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==r.date)throw Error('Invalid date');if(d.getUTCFullYear()!==year)continue;
 const model=r.category==='rent'?'180':'190',key=JSON.stringify([model,r.category,r.recipientId]);
 const g=groups.get(key)||{model,category:r.category,recipientId:r.recipientId,baseCents:0,withheldCents:0,quarters:[0,0,0,0]};
 g.baseCents+=r.baseCents;g.withheldCents+=r.withheldCents;g.quarters[Math.floor(d.getUTCMonth()/3)]+=r.withheldCents;
 if(![g.baseCents,g.withheldCents,...g.quarters].every(Number.isSafeInteger))throw Error('Unsafe sum');groups.set(key,g);
 }
 return [...groups.values()].map(g=>({...g,official:false}));
}
// Requires reviewed records. Does not cover official keys, property identifiers, exemptions,
// adjustments, benefits in kind, tax identification validation or filing.
