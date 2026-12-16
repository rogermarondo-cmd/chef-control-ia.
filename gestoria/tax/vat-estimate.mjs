// Spanish VAT arithmetic only, not a filing engine. Amounts in integer cents.
// Caller must establish tax regime, accrual date, exemptions and deductibility.
export function estimateVat({outputVat,inputDeductibleVat,adjustments=0,previousCredit=0}) {
 const money=n=>{if(!Number.isSafeInteger(n)||n<0||n>1000000000)throw new Error('Invalid VAT amount');return n;};
 money(outputVat);money(inputDeductibleVat);money(previousCredit);
 if(!Number.isSafeInteger(adjustments)||Math.abs(adjustments)>1000000000)throw new Error('Invalid adjustment');
 const balance=outputVat-inputDeductibleVat+adjustments;
 const creditUsed=Math.min(previousCredit,Math.max(0,balance));
 const payable=Math.max(0,balance-creditUsed);
 return {balance,creditUsed,payable,remainingCredit:previousCredit-creditUsed+Math.max(0,-balance)};
}
// Negative balances are not automatically refundable. Review eligibility and filing period.
