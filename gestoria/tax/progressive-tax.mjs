// Arithmetic only: supply reviewed annual brackets and taxable base in cents.
export function progressiveTax(base, brackets) {
 if(!Number.isSafeInteger(base)||base<0||base>1000000000||!Array.isArray(brackets)||!brackets.length) throw Error('Invalid inputs');
 let lower=0,total=0;
 for(let i=0;i<brackets.length;i++){
 const {upper,rateBps}=brackets[i];
 if(!Number.isInteger(rateBps)||rateBps<0||rateBps>10000|| (upper===null?i!==brackets.length-1:!Number.isSafeInteger(upper)||upper<=lower||upper>1000000000))throw Error('Invalid bracket');
 const end=upper===null?base:upper;
 total+=Math.max(0,Math.min(base,end)-lower)*rateBps;
 lower=end;
 }
 if(brackets.at(-1).upper!==null)throw Error('Missing open-ended bracket');
 return Math.round(total/10000);
}
