// Draft only. Not a certified invoicing system or VERI*FACTU implementation.
export function invoiceDraft({organizationId,customerId,lines}){
 if(!organizationId||!customerId||!Array.isArray(lines)||!lines.length||lines.length>1000)throw Error('INVALID_DRAFT');
 const items=lines.map(l=>{
 if(typeof l.description!=='string'||!l.description.trim()||l.description.length>500||!Number.isSafeInteger(l.quantity)||l.quantity<1||!Number.isSafeInteger(l.unitCents)||l.unitCents<0||![4,10,21].includes(l.vatRate))throw Error('INVALID_LINE');
 const base=l.quantity*l.unitCents;
 if(!Number.isSafeInteger(base)||base>1e11)throw Error('OVERFLOW');
 return {description:l.description.trim(),quantity:l.quantity,unitCents:l.unitCents,vatRate:l.vatRate,baseCents:base};
 });
 const groups=[4,10,21].map(rate=>{const baseCents=items.filter(i=>i.vatRate===rate).reduce((s,i)=>s+i.baseCents,0);return {rate,baseCents,vatCents:Math.round(baseCents*rate/100)};}).filter(g=>g.baseCents>0);
 const baseCents=groups.reduce((s,g)=>s+g.baseCents,0),vatCents=groups.reduce((s,g)=>s+g.vatCents,0);
 return {organizationId,customerId,status:'draft',number:null,items,groups,baseCents,vatCents,totalCents:baseCents+vatCents};
}
// Only ordinary domestic taxable transactions with integer quantities.
// Issuance must be server-side with atomic series allocation, tenant authorization,
// immutable records, corrections, verified tax rules and applicable SIF compliance.
// Draft PDF must be visibly marked BORRADOR / ESBORRANY / ZIRRIBORROA / BORRADOR.
