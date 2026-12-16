// Integer cents; cash movements, not accrual profit.
export function cashForecast({openingBalance,months,entries,includeExpected=false}){
 if(!Number.isSafeInteger(openingBalance)||!Array.isArray(months)||!months.length||months.length>60||!Array.isArray(entries))throw new Error('Invalid forecast');
 if(months.some((m,i)=>typeof m!=='string'||!/^\d{4}-(0[1-9]|1[0-2])$/.test(m)||(i>0&&m<=months[i-1])))throw new Error('Invalid months');
 const seen=new Set(),buckets=new Map(months.map(m=>[m,{confirmedIn:0,confirmedOut:0,expectedIn:0,expectedOut:0}]));
 for(const e of entries){
 if(typeof e.id!=='string'||!e.id||seen.has(e.id)||!Number.isSafeInteger(e.amount)||e.amount<0||!['in','out'].includes(e.direction)||!['confirmed','expected'].includes(e.status)||!buckets.has(e.month))throw new Error('Invalid cash movement');
 seen.add(e.id);const b=buckets.get(e.month),key=e.status+(e.direction==='in'?'In':'Out');b[key]+=e.amount;if(!Number.isSafeInteger(b[key]))throw new Error('Overflow');
 }
 let balance=openingBalance;
 return months.map(month=>{const b=buckets.get(month);const opening=balance;balance+=b.confirmedIn-b.confirmedOut+(includeExpected?b.expectedIn-b.expectedOut:0);if(!Number.isSafeInteger(balance))throw new Error('Overflow');return {month,opening,...b,closing:balance,shortfall:Math.max(0,-balance)};});
}
// Server must reconcile payments and prevent duplicate invoice/payment projections.
// Expected receipts are uncertain; cash balance is not taxable profit.
