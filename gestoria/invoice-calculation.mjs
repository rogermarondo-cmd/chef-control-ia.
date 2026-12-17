// Amounts in integer cents, rates in basis points. Rates and tax treatment require review.
export function calculateInvoice(lines){
 if(!Array.isArray(lines)||!lines.length)throw Error('Missing lines');
 const groups=new Map();let base=0n,vat=0n;
 for(const line of lines){
 const {baseCents,rateBps}=line;
 if(!Number.isSafeInteger(baseCents)||!Number.isInteger(rateBps)||rateBps<0||rateBps>10000)throw Error('Invalid invoice line');
 const b=BigInt(baseCents);groups.set(rateBps,(groups.get(rateBps)||0n)+b);base+=b;
 }
 const safe=n=>{const x=Number(n);if(!Number.isSafeInteger(x))throw Error('Unsafe amount');return x;};
 const breakdown=[...groups].sort((a,b)=>a[0]-b[0]).map(([rateBps,b])=>{const raw=b*BigInt(rateBps);const tax=raw<0n?-((-raw+5000n)/10000n):(raw+5000n)/10000n;vat+=tax;return {rateBps,baseCents:safe(b),vatCents:safe(tax)};});
 return {baseCents:safe(base),vatCents:safe(vat),totalCents:safe(base+vat),breakdown};
}
// Group rounding is an explicit modeling choice. Exemptions, reverse charge, withholding,
// surcharges, corrective invoices and statutory invoicing requirements are not implemented.
