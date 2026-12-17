// Internal rental income arithmetic, not an official IRPF calculation.
export function estimateRentalIncome({year,incomeCents,expenses,reviewedReductionBps=0}){
 if(!Number.isInteger(year)||year<1900||year>9999||!Number.isSafeInteger(incomeCents)||incomeCents<0||!Array.isArray(expenses)||!Number.isInteger(reviewedReductionBps)||reviewedReductionBps<0||reviewedReductionBps>10000)throw Error('Invalid inputs');
 const ids=new Set(),groups=new Map(),categories=['interest','repairs','taxes','community','insurance','amortization','management','other'];
 for(const e of expenses){if(typeof e.id!=='string'||!e.id.trim()||ids.has(e.id)||!categories.includes(e.category)||!Number.isSafeInteger(e.reviewedDeductibleCents)||e.reviewedDeductibleCents<0)throw Error('Invalid reviewed expense');ids.add(e.id);groups.set(e.category,(groups.get(e.category)||0n)+BigInt(e.reviewedDeductibleCents));}
 const total=[...groups.values()].reduce((s,n)=>s+n,0n),net=BigInt(incomeCents)-total,reduction=((net>0n?net:0n)*BigInt(reviewedReductionBps)+5000n)/10000n;
 const safe=n=>{const x=Number(n);if(!Number.isSafeInteger(x))throw Error('Unsafe sum');return x};
 return {year,incomeCents,expenseCents:safe(total),netCents:safe(net),reductionCents:safe(reduction),reducedNetEstimateCents:safe(net-reduction),breakdown:[...groups].map(([category,n])=>({category,cents:safe(n)})),official:false};
}
// Expense eligibility, interest/repair limits, carryovers, rental periods, amortization,
// imputed income, reduction eligibility and related-party rules require external review.
