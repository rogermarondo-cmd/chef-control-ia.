// Preliminary arithmetic; reviewed taxable base and official scale required.
export function estimateSavingsTax({reviewedBaseCents,bands,reviewedWithholdingsCents=0}){
 if(!Number.isSafeInteger(reviewedBaseCents)||reviewedBaseCents<0||!Number.isSafeInteger(reviewedWithholdingsCents)||reviewedWithholdingsCents<0||!Array.isArray(bands)||!bands.length)throw Error('Invalid settings');
 let previous=0;
 for(let i=0;i<bands.length;i++){const b=bands[i];if(!Number.isInteger(b.rateBps)||b.rateBps<0||b.rateBps>10000)throw Error('Invalid rate');if(i===bands.length-1){if(b.upToCents!==null)throw Error('Missing open band');}else{if(!Number.isSafeInteger(b.upToCents)||b.upToCents<=previous)throw Error('Invalid threshold');previous=b.upToCents;}}
 let lower=0,numerator=0n;const breakdown=[];
 for(const b of bands){const upper=b.upToCents===null?reviewedBaseCents:Math.min(reviewedBaseCents,b.upToCents),amount=Math.max(0,upper-lower);numerator+=BigInt(amount)*BigInt(b.rateBps);breakdown.push({baseCents:amount,rateBps:b.rateBps});if(upper===reviewedBaseCents)break;lower=upper;}
 const gross=(numerator+5000n)/10000n,balance=gross-BigInt(reviewedWithholdingsCents);
 const safe=n=>{const x=Number(n);if(!Number.isSafeInteger(x))throw Error('Unsafe sum');return x};
 return {grossEstimateCents:safe(gross),arithmeticBalanceCents:safe(balance),breakdown,official:false};
}
// Not a standalone return: no actual rates, minimum allocation, loss compensation,
// foreign tax credits, exemptions or complete withholding reconciliation.
