// Integer cents. Simplified invoice summary, not an official tax return.
export function quarterSummary({year,quarter,entries}){
 if(!Number.isInteger(year)||year<2000||year>2100||![1,2,3,4].includes(quarter)||!Array.isArray(entries))throw new Error('Invalid period');
 const seen=new Set();const totals={income:0,expenses:0,outputVat:0,inputVat:0,reviewedDeductibleVat:0};
 for(const e of entries){
 if(typeof e.id!=='string'||!e.id||seen.has(e.id))throw new Error('Duplicate or missing ID');seen.add(e.id);
 if(typeof e.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(e.date))throw new Error('Invalid date');
 const d=new Date(e.date+'T00:00:00Z');if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==e.date)throw new Error('Invalid date');
 if(d.getUTCFullYear()!==year||Math.floor(d.getUTCMonth()/3)+1!==quarter)continue;
 for(const n of [e.base,e.vat,e.deductibleVat])if(!Number.isSafeInteger(n)||Math.abs(n)>1000000000)throw new Error('Invalid amount');
 if(e.kind==='sale'){if(e.deductibleVat!==0)throw new Error('Unexpected deductible VAT');totals.income+=e.base;totals.outputVat+=e.vat;}
 else if(e.kind==='purchase'){if(Math.abs(e.deductibleVat)>Math.abs(e.vat)||(e.deductibleVat!==0&&Math.sign(e.deductibleVat)!==Math.sign(e.vat)))throw new Error('Invalid deductible VAT');totals.expenses+=e.base;totals.inputVat+=e.vat;totals.reviewedDeductibleVat+=e.deductibleVat;}
 else throw new Error('Invalid entry type');
 }
 if(!Object.values(totals).every(Number.isSafeInteger))throw new Error('Overflow');
 return {...totals,operatingDifference:totals.income-totals.expenses,illustrativeVatBalance:totals.outputVat-totals.reviewedDeductibleVat};
}
// Tax point, special regimes, adjustments and deductibility require separate review.
