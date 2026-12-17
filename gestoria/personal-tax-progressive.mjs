// Preliminary general-base scale arithmetic. All scales and minima require legal review.
function scale(base,minimum,bands){
 if(!Number.isSafeInteger(base)||base<0||!Number.isSafeInteger(minimum)||minimum<0||!Array.isArray(bands)||!bands.length)throw Error('Invalid inputs');
 let previous=0;
 bands.forEach((b,i)=>{if(!Number.isInteger(b.rateBps)||b.rateBps<0||b.rateBps>10000)throw Error('Invalid rate');if(i===bands.length-1){if(b.upToCents!==null)throw Error('Missing open band');}else{if(!Number.isSafeInteger(b.upToCents)||b.upToCents<=previous)throw Error('Invalid threshold');previous=b.upToCents;}});
 function raw(amount){let lower=0,total=0n;for(const b of bands){const upper=b.upToCents===null?amount:Math.min(amount,b.upToCents);total+=BigInt(Math.max(0,upper-lower))*BigInt(b.rateBps);if(upper===amount)break;lower=upper;}return total;}
 const numerator=raw(base)-raw(Math.min(base,minimum));return (numerator+5000n)/10000n;
}
export function estimateGeneralScale({reviewedBaseCents,stateMinimumCents,regionalMinimumCents,stateBands,regionalBands}){
 const state=scale(reviewedBaseCents,stateMinimumCents,stateBands),regional=scale(reviewedBaseCents,regionalMinimumCents,regionalBands);
 const safe=n=>{const x=Number(n);if(!Number.isSafeInteger(x))throw Error('Unsafe sum');return x};
 return {stateCents:safe(state),regionalCents:safe(regional),generalScaleEstimateCents:safe(state+regional),official:false};
}
// No actual tax tables, eligibility, savings base, remaining minimum allocation,
// special cases, deductions, withholding reconciliation or official filing.
