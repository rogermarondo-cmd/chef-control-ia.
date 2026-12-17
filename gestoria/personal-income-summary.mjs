// Internal input summary for model 100, not an IRPF return or tax liability calculation.
export function summarizePersonalIncome({year,records}){
 if(!Number.isInteger(year)||year<1900||year>9999||!Array.isArray(records))throw Error('Invalid settings');
 const categories=['employment','selfEmployment','rental','investment','capitalGain','other'],ids=new Set(),groups=new Map();
 for(const r of records){
 if(typeof r.id!=='string'||!r.id.trim()||ids.has(r.id)||!categories.includes(r.category)||!Number.isInteger(r.year)||r.year<1900||r.year>9999||!Number.isSafeInteger(r.reviewedIncomeCents)||!Number.isSafeInteger(r.reviewedExpenseCents)||r.reviewedExpenseCents<0||!Number.isSafeInteger(r.withheldCents)||r.withheldCents<0)throw Error('Invalid record');
 ids.add(r.id);if(r.year!==year)continue;
 const g=groups.get(r.category)||{income:0n,expense:0n,withheld:0n};g.income+=BigInt(r.reviewedIncomeCents);g.expense+=BigInt(r.reviewedExpenseCents);g.withheld+=BigInt(r.withheldCents);groups.set(r.category,g);
 }
 const safe=n=>{const x=Number(n);if(!Number.isSafeInteger(x))throw Error('Unsafe sum');return x};
 return {year,categories:[...groups].map(([category,g])=>({category,incomeCents:safe(g.income),expenseCents:safe(g.expense),arithmeticNetCents:safe(g.income-g.expense),withheldCents:safe(g.withheld)})),totalWithheldCents:safe([...groups.values()].reduce((s,g)=>s+g.withheld,0n)),official:false};
}
// Does not determine general/savings taxable bases, loss offsets, exemptions,
// family/disability allowances, regional deductions, joint filing or tax payable.
