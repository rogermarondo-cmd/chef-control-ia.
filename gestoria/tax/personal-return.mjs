// Arithmetic only; not a Spanish tax return engine. Integer cents and basis points.
// General/savings bases, state/regional schedules, personal minimums and deductions
// must be determined under reviewed rules for the tax year and jurisdiction.
export function progressiveTax(base,brackets) {
 if(!Number.isSafeInteger(base)||base<0||base>1000000000||!Array.isArray(brackets)||!brackets.length)throw new Error('Invalid inputs');
 let lower=0,total=0;
 for(let i=0;i<brackets.length;i++){
 const {upper,rate}=brackets[i];
 if(!Number.isInteger(rate)||rate<0||rate>10000|| (upper===null?i!==brackets.length-1:!Number.isSafeInteger(upper)||upper<=lower))throw new Error('Invalid bracket');
 const end=upper===null?base:Math.min(base,upper);
 total+=Math.round(Math.max(0,end-lower)*rate/10000);
 if(upper!==null)lower=upper;
 }
 if(brackets.at(-1).upper!==null)throw new Error('Missing open-ended bracket');
 return total;
}
export function reconcileReturn({reviewedTax,withholdings,payments,reviewedCredits=0}){
 for(const n of [reviewedTax,withholdings,payments,reviewedCredits])if(!Number.isSafeInteger(n)||n<0||n>1000000000)throw new Error('Invalid amount');
 const balance=reviewedTax-withholdings-payments-reviewedCredits;
 return {balance,payable:Math.max(0,balance),estimatedRefund:Math.max(0,-balance)};
}
