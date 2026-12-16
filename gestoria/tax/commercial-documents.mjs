// Draft arithmetic only; no official invoice issuance or numbering.
export function draftTotals(lines){
 if(!Array.isArray(lines)||!lines.length||lines.length>1000)throw new Error('Invalid lines');
 let base=0,vat=0;
 for(const l of lines){
 for(const n of [l.quantityMilli,l.unitCents,l.discountBps,l.vatBps])if(!Number.isSafeInteger(n)||n<0)throw new Error('Invalid line');
 if(l.quantityMilli>1000000||l.unitCents>100000000||l.discountBps>10000||l.vatBps>10000)throw new Error('Invalid bounds');
 const subtotal=Math.round(l.quantityMilli*l.unitCents/1000);
 const taxable=Math.round(subtotal*(10000-l.discountBps)/10000);
 base+=taxable;vat+=Math.round(taxable*l.vatBps/10000);
 if(!Number.isSafeInteger(base+vat))throw new Error('Overflow');
 }
 return {base,vat,total:base+vat,status:'draft'};
}
export function paymentBalance({total,payments}){
 if(!Number.isSafeInteger(total)||total<0||!Array.isArray(payments))throw new Error('Invalid total');
 const seen=new Set();let paid=0;
 for(const p of payments){if(typeof p.id!=='string'||!p.id||seen.has(p.id)||!Number.isSafeInteger(p.amount)||p.amount<0||p.verified!==true)throw new Error('Invalid payment');seen.add(p.id);paid+=p.amount;if(!Number.isSafeInteger(paid))throw new Error('Overflow');}
 return {paid,pending:Math.max(0,total-paid),overpayment:Math.max(0,paid-total),status:paid>total?'overpaid':paid===total?'paid':paid===0?'unpaid':'partial'};
}
// Verified payments must come from authorized server records.
// Tax rates, rounding rules, withholding, rectification and compliant issuance require review.
