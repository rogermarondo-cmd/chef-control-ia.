// Integer cents; explicit reviewed rate in basis points.
// Not a Modelo 130 filing engine. Eligibility, deductible expenses,
// statutory reductions and special regimes must be determined separately.
export function estimateIncome({income, deductibleExpenses, reviewedAdjustments=0, rate, priorPayments=0, eligibleWithholding=0, eligibleReductions=0}) {
 const money=n=>{if(!Number.isSafeInteger(n)||n<0||n>1000000000)throw new Error('Invalid amount');return n;};
 money(income);money(deductibleExpenses);money(priorPayments);money(eligibleWithholding);money(eligibleReductions);
 if(!Number.isSafeInteger(reviewedAdjustments)||Math.abs(reviewedAdjustments)>1000000000)throw new Error('Invalid adjustment');
 if(!Number.isInteger(rate)||rate<0||rate>10000)throw new Error('Invalid rate');
 const netIncome=income-deductibleExpenses+reviewedAdjustments;
 const estimatedTax=Math.round(Math.max(0,netIncome)*rate/10000);
 const balance=estimatedTax-priorPayments-eligibleWithholding-eligibleReductions;
 return {netIncome,estimatedTax,balance,estimatedPayment:Math.max(0,balance)};
}
// Use cumulative figures for the relevant period when applicable.
// A negative estimate is not a determination of refund entitlement.
