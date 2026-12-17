// Aggregate reviewed withholding records, not official tax returns.
export function summarizeWithholdings({year,quarter,records}){
 if(!Number.isInteger(year)||year<1900||year>9999||![1,2,3,4].includes(quarter)||!Array.isArray(records))throw Error('Invalid period');
 const groups=new Map(),ids=new Set();
 for(const r of records){
 if(typeof r.id!=='string'||!r.id.trim()||ids.has(r.id)||typeof r.recipientId!=='string'||!r.recipientId.trim()||!['employment','professional','rent'].includes(r.category)||!Number.isSafeInteger(r.baseCents)||!Number.isSafeInteger(r.withheldCents)||r.baseCents<0||r.withheldCents<0||r.withheldCents>r.baseCents||typeof r.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(r.date))throw Error('Invalid record');
 const d=new Date(r.date+'T00:00:00Z');if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==r.date)throw Error('Invalid date');
 ids.add(r.id);if(d.getUTCFullYear()!==year||Math.floor(d.getUTCMonth()/3)+1!==quarter)continue;
 const model=r.category==='rent'?'115':'111',key=model+':'+r.category,g=groups.get(key)||{model,category:r.category,baseCents:0,withheldCents:0,recipients:new Set()};
 g.baseCents+=r.baseCents;g.withheldCents+=r.withheldCents;if(!Number.isSafeInteger(g.baseCents)||!Number.isSafeInteger(g.withheldCents))throw Error('Unsafe sum');g.recipients.add(r.recipientId);groups.set(key,g);
 }
 return [...groups.values()].map(({recipients,...g})=>({...g,recipientCount:recipients.size,official:false}));
}
// Reviewed dates and amounts required. No determination of rates, exemptions, filing eligibility,
// special categories, corrections, monthly periods or official filing boxes.
