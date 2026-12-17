// Internal estimate only; not an official model 200. All adjustments and rates require review.
export function estimateCorporateTax({profitCents,positiveAdjustmentsCents=0,negativeAdjustmentsCents=0,reviewedLossOffsetCents=0,rateBps,reviewedCreditsCents=0,prepaymentsCents=0}){
 if(!Number.isSafeInteger(profitCents)||!Number.isInteger(rateBps)||rateBps<0||rateBps>10000)throw Error('Invalid inputs');
 for(const n of [positiveAdjustmentsCents,negativeAdjustmentsCents,reviewedLossOffsetCents,reviewedCreditsCents,prepaymentsCents])if(!Number.isSafeInteger(n)||n<0)throw Error('Invalid amount');
 const adjusted=BigInt(profitCents)+BigInt(positiveAdjustmentsCents)-BigInt(negativeAdjustmentsCents);
 const positive=adjusted>0n?adjusted:0n;
 if(BigInt(reviewedLossOffsetCents)>positive)throw Error('Loss offset exceeds positive adjusted base');
 const base=positive-BigInt(reviewedLossOffsetCents),gross=(base*BigInt(rateBps)+5000n)/10000n;
 if(BigInt(reviewedCreditsCents)>gross)throw Error('Credits exceed gross estimate');
 const net=gross-BigInt(reviewedCreditsCents),balance=net-BigInt(prepaymentsCents);
 const safe=n=>{const x=Number(n);if(!Number.isSafeInteger(x))throw Error('Unsafe result');return x};
 return {adjustedProfitCents:safe(adjusted),taxableEstimateCents:safe(base),grossTaxCents:safe(gross),netTaxCents:safe(net),arithmeticBalanceCents:safe(balance),official:false};
}
// No automatic rates, eligibility, minimum taxation, loss limits, special regimes,
// refundable credits, deferred taxes or official filing boxes.
