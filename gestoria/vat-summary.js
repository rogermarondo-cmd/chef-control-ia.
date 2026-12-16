// Internal draft only; not a model 303 or 390 filing engine.
// Ordinary Spanish mainland/Balearic VAT, domestic invoices, EUR cents.
// Excludes special regimes, reverse charge, rectifications, imports and proration.
export function vatSummary(rows,{year,quarter,organizationId}){
 if(!organizationId||!Number.isInteger(year)||year<2026||![1,2,3,4,null].includes(quarter))throw Error('INVALID_SCOPE');
 const seen=new Set(), totals={outputBase:0,outputVat:0,inputBase:0,inputVat:0,deductibleVat:0};
 for(const r of rows){
 if(r.organizationId!==organizationId)throw Error('WRONG_ORGANIZATION');
 if(!r.id||seen.has(r.id))throw Error('DUPLICATE_OR_MISSING_ID');
 seen.add(r.id);
 if(typeof r.taxDate!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(r.taxDate)||!Number.isFinite(Date.parse(r.taxDate))||new Date(r.taxDate).toISOString().slice(0,10)!==r.taxDate)throw Error('INVALID_DATE');
 if(Number(r.taxDate.slice(0,4))!==year||quarter!==null&&Math.ceil(Number(r.taxDate.slice(5,7))/3)!==quarter)continue;
 if(r.regime!=='ordinary_domestic'||r.status!=='approved'||!['sale','purchase'].includes(r.kind)||![4,10,21].includes(r.rate))throw Error('UNSUPPORTED_INVOICE');
 if(![r.baseCents,r.vatCents].every(x=>Number.isSafeInteger(x)&&x>=0)||Math.abs(r.vatCents-Math.round(r.baseCents*r.rate/100))>1)throw Error('INVALID_AMOUNTS');
 if(r.kind==='sale'){totals.outputBase+=r.baseCents;totals.outputVat+=r.vatCents;}
 else{
 if(![0,100].includes(r.deductiblePercent)||r.deductionReviewed!==true)throw Error('DEDUCTION_REVIEW_REQUIRED');
 totals.inputBase+=r.baseCents;totals.inputVat+=r.vatCents;
 totals.deductibleVat+=r.deductiblePercent===100?r.vatCents:0;
 }
 }
 if(!Object.values(totals).every(Number.isSafeInteger))throw Error('OVERFLOW');
 return {draft:true,year,quarter,...totals,balanceCents:totals.outputVat-totals.deductibleVat};
}
// Tax date and deduction eligibility must be established before ingestion.
// Negative balance is not automatically refundable.
// Model 130/131 require separate eligibility and calculation engines.
