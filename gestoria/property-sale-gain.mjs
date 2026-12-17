// Internal estimate only; all amounts must reflect reviewed fiscal values.
export function estimatePropertyGain({purchaseCents,purchaseCostsCents=0,improvementsCents=0,reviewedDepreciationCents=0,saleCents,saleCostsCents=0,reviewedExemptGainCents=0}){
 for(const n of [purchaseCents,purchaseCostsCents,improvementsCents,reviewedDepreciationCents,saleCents,saleCostsCents,reviewedExemptGainCents])if(!Number.isSafeInteger(n)||n<0)throw Error('Invalid amount');
 const acquisition=BigInt(purchaseCents)+BigInt(purchaseCostsCents)+BigInt(improvementsCents)-BigInt(reviewedDepreciationCents),transfer=BigInt(saleCents)-BigInt(saleCostsCents);
 if(acquisition<0n||transfer<0n)throw Error('Invalid reviewed values');
 const gain=transfer-acquisition,exempt=BigInt(reviewedExemptGainCents);
 if(exempt>(gain>0n?gain:0n))throw Error('Exemption exceeds positive gain');
 const safe=n=>{const x=Number(n);if(!Number.isSafeInteger(x))throw Error('Unsafe sum');return x};
 return {acquisitionValueCents:safe(acquisition),transferValueCents:safe(transfer),gainCents:safe(gain),remainingGainCents:safe(gain-exempt),official:false};
}
// No automatic exemption eligibility, ownership allocation, transitional relief,
// minimum depreciation, municipal tax calculation or savings-base tax calculation.
