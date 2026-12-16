// Only amounts already assessed under applicable rules. No eligibility inference.
export function summarizeReviewedDeductions(items,{year,jurisdiction}){
 if(!Array.isArray(items)||!Number.isInteger(year)||typeof jurisdiction!=='string'||!jurisdiction.trim())throw Error('Invalid inputs');
 const seen=new Set();let total=0;const pending=[];
 for(const item of items){
 if(!item||typeof item.id!=='string'||!item.id.trim()||seen.has(item.id))throw Error('Duplicate or invalid deduction');
 seen.add(item.id);
 if(item.status!=='reviewed'||item.year!==year||item.jurisdiction!==jurisdiction){pending.push(item.id);continue;}
 if(!Number.isSafeInteger(item.amountCents)||item.amountCents<0||item.amountCents>1000000000||typeof item.source!=='string'||!item.source.trim())throw Error('Invalid reviewed deduction');
 total+=item.amountCents;if(total>1000000000)throw Error('Total exceeds limit');
 }
 return {reviewedTotalCents:total,pending};
}
