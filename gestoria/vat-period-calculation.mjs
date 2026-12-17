// General VAT arithmetic only, not a completed Modelo 303.
// Reviewed amounts in integer euro cents; deductions and period attribution supplied externally.
export function calculateVatPeriod({outputVat,inputDeductibleVat,priorCredit=0}){
 const sum=items=>{if(!Array.isArray(items))throw Error('Expected array');let total=0;for(const n of items){if(!Number.isSafeInteger(n))throw Error('Invalid cents');total+=n;if(!Number.isSafeInteger(total))throw Error('Unsafe total');}return total;};
 if(!Number.isSafeInteger(priorCredit)||priorCredit<0)throw Error('Invalid prior credit');
 const output=sum(outputVat),deductible=sum(inputDeductibleVat),balance=output-deductible;
 if(!Number.isSafeInteger(balance))throw Error('Unsafe balance');
 const creditUsed=Math.min(priorCredit,Math.max(0,balance));
 const payable=Math.max(0,balance-creditUsed);
 const remainingCredit=priorCredit-creditUsed+Math.max(0,-balance);
 if(!Number.isSafeInteger(remainingCredit))throw Error('Unsafe credit');
 return {output,deductible,balance,creditUsed,payable,remainingCredit};
}
// Negative lines represent reviewed corrections only. Refund eligibility, special regimes,
// reverse charge, prorata, territorial rules and filing deadlines require separate validation.
