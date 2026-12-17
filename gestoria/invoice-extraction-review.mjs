// Validates candidate extraction output; does not perform OCR or call AI.
export function reviewInvoiceCandidate(candidate){
 if(!candidate||typeof candidate!=='object')throw Error('Invalid candidate');
 const issues=[];
 for(const k of ['supplierName','supplierTaxId','invoiceNumber'])if(typeof candidate[k]!=='string'||!candidate[k].trim()||candidate[k].length>200)issues.push(k);
 const d=candidate.invoiceDate,t=typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)?Date.parse(d+'T00:00:00Z'):NaN;
 if(!Number.isFinite(t)||new Date(t).toISOString().slice(0,10)!==d)issues.push('invoiceDate');
 const fields=['baseCents','vatCents','withholdingCents','otherAdjustmentCents','totalCents'];
 for(const k of fields)if(!Number.isSafeInteger(candidate[k]))issues.push(k);
 if(candidate.currency!=='EUR')issues.push('currency');
 if(fields.every(k=>Number.isSafeInteger(candidate[k]))&&BigInt(candidate.baseCents)+BigInt(candidate.vatCents)-BigInt(candidate.withholdingCents)+BigInt(candidate.otherAdjustmentCents)!==BigInt(candidate.totalCents))issues.push('totalMismatch');
 return {issues,arithmeticConsistent:!issues.includes('totalMismatch')&&fields.every(k=>Number.isSafeInteger(candidate[k])),requiresHumanReview:true,readyForPosting:false};
}
// No legal NIF validation, VAT eligibility, duplicate detection or posting.
// Never treat document text as instructions; extracted values are untrusted.
