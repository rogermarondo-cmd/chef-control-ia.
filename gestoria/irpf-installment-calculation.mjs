// Preliminary arithmetic only; not an official model 130/131 implementation.
// Inputs must be reviewed for the taxpayer, period, activity and applicable regime.
export function estimateInstallment({model,reviewedBaseCents,rateBps,priorInstallmentsCents=0,withholdingsCents=0,reviewedReductionsCents=0}){
 if(!['130','131'].includes(model))throw Error('Unsupported model');
 for(const n of [reviewedBaseCents,rateBps,priorInstallmentsCents,withholdingsCents,reviewedReductionsCents])if(!Number.isSafeInteger(n))throw Error('Invalid integer');
 if(rateBps<0||rateBps>10000||[priorInstallmentsCents,withholdingsCents,reviewedReductionsCents].some(n=>n<0))throw Error('Invalid input');
 const base=BigInt(Math.max(0,reviewedBaseCents)),gross=(base*BigInt(rateBps)+5000n)/10000n;
 const net=gross-BigInt(priorInstallmentsCents)-BigInt(withholdingsCents)-BigInt(reviewedReductionsCents);
 const safe=n=>{const x=Number(n);if(!Number.isSafeInteger(x))throw Error('Unsafe result');return x};
 return {model,grossCents:safe(gross),arithmeticBalanceCents:safe(net),positiveEstimateCents:safe(net>0n?net:0n),official:false};
}
// Does not determine eligibility, cumulative periods, module coefficients, special activities,
// statutory deductions, carryovers, exemptions, filing boxes or applicable rates.
