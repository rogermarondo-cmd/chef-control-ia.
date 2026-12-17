// Reconciliation of independently reviewed tax components, not an official return.
export function reconcilePersonalReturn({year,reviewedGeneralQuotaCents,reviewedSavingsQuotaCents,reviewedDeductionsCents,reviewedPaymentsCents}){
 if(!Number.isInteger(year)||year<1900||year>9999)throw Error('Invalid year');
 const amount=n=>{if(!Number.isSafeInteger(n)||n<0)throw Error('Invalid amount');return BigInt(n)};
 const general=amount(reviewedGeneralQuotaCents),savings=amount(reviewedSavingsQuotaCents);
 if(!Array.isArray(reviewedDeductionsCents)||!Array.isArray(reviewedPaymentsCents))throw Error('Invalid records');
 const ids=new Set();
 const sum=records=>records.reduce((total,r)=>{if(typeof r.id!=='string'||!r.id.trim()||ids.has(r.id)||r.reviewed!==true)throw Error('Invalid or duplicate record');ids.add(r.id);return total+amount(r.cents)},0n);
 const gross=general+savings,deductions=sum(reviewedDeductionsCents),payments=sum(reviewedPaymentsCents);
 if(deductions>gross)throw Error('Nonrefundable deductions exceed quota');
 const net=gross-deductions,balance=net-payments;
 const safe=n=>{const x=Number(n);if(!Number.isSafeInteger(x))throw Error('Unsafe sum');return x};
 return {year,grossQuotaCents:safe(gross),deductionsCents:safe(deductions),netQuotaCents:safe(net),paymentsCents:safe(payments),balanceCents:safe(balance),status:balance>0n?'payable':balance<0n?'potentialRefund':'zero',official:false};
}
// No automatic integration of upstream modules, refundable credits, statutory ordering,
// territorial eligibility or filing. Inputs must be reviewed and nonoverlapping.
