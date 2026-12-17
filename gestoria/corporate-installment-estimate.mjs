// Preliminary arithmetic only. Not an official model 202.
export function estimateCorporateInstallment({method,reviewedBaseCents,rateBps,reviewedOffsetsCents=0}){
 if(!['40.2','40.3'].includes(method)||!Number.isSafeInteger(reviewedBaseCents)||!Number.isInteger(rateBps)||rateBps<0||rateBps>10000||!Number.isSafeInteger(reviewedOffsetsCents)||reviewedOffsetsCents<0)throw Error('Invalid inputs');
 const base=BigInt(Math.max(0,reviewedBaseCents)),gross=(base*BigInt(rateBps)+5000n)/10000n,net=gross-BigInt(reviewedOffsetsCents);
 const safe=n=>{const x=Number(n);if(!Number.isSafeInteger(x))throw Error('Unsafe result');return x};
 return {method,grossCents:safe(gross),arithmeticBalanceCents:safe(net),positiveEstimateCents:safe(net>0n?net:0n),official:false};
}
// Method, period, base, rate and offsets must be independently reviewed.
// Does not determine mandatory method, minimum payments, special regimes or filing obligations.
