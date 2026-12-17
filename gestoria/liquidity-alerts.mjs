// Internal forecast monitoring; no bank access or financing recommendations.
export function assessLiquidity({openingCents,minimumReserveCents,periods}){
 if(!Number.isSafeInteger(openingCents)||!Number.isSafeInteger(minimumReserveCents)||minimumReserveCents<0||!Array.isArray(periods)||periods.length>36)throw Error('Invalid settings');
 let balance=BigInt(openingCents),previous='';
 const safe=n=>{const x=Number(n);if(!Number.isSafeInteger(x))throw Error('Unsafe sum');return x};
 const forecast=periods.map(p=>{
 if(typeof p.month!=='string'||!/^\d{4}-(0[1-9]|1[0-2])$/.test(p.month)||p.month<=previous||![p.expectedReceiptsCents,p.expectedPaymentsCents].every(n=>Number.isSafeInteger(n)&&n>=0))throw Error('Invalid period');
 if(previous){const [y,m]=previous.split('-').map(Number);const next=m===12?String(y+1).padStart(4,'0')+'-01':String(y).padStart(4,'0')+'-'+String(m+1).padStart(2,'0');if(p.month!==next)throw Error('Missing month');}
 previous=p.month;balance+=BigInt(p.expectedReceiptsCents)-BigInt(p.expectedPaymentsCents);
 return {month:p.month,closingCents:safe(balance),status:balance<0n?'deficit':balance<BigInt(minimumReserveCents)?'belowReserve':'adequate',reserveGapCents:safe(balance<BigInt(minimumReserveCents)?BigInt(minimumReserveCents)-balance:0n)};
 });
 return {forecast,firstAlert:forecast.find(p=>p.status!=='adequate')||null,estimated:true};
}
// Monthly closing balances only; intramonth shortages and uncertainty require separate analysis.
