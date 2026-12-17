// Integer euro cents; forecasts are not bank balances or accounting profit.
export function forecastCashflow({openingCents,startMonth,months=12,entries=[]}){
 if(!Number.isSafeInteger(openingCents)||!/^\d{4}-(0[1-9]|1[0-2])$/.test(startMonth)||!Number.isInteger(months)||months<1||months>36||!Array.isArray(entries))throw Error('Invalid settings');
 const [y,m]=startMonth.split('-').map(Number);if(y<1900||y>9900)throw Error('Invalid year');
 const ids=new Set(),groups=new Map();
 for(const e of entries){if(typeof e.id!=='string'||!e.id.trim()||ids.has(e.id)||!Number.isSafeInteger(e.cents)||e.cents<=0||!['in','out'].includes(e.direction)||!/^\d{4}-(0[1-9]|1[0-2])$/.test(e.month))throw Error('Invalid entry');ids.add(e.id);const g=groups.get(e.month)||{in:0n,out:0n};g[e.direction]+=BigInt(e.cents);groups.set(e.month,g);}
 const safe=n=>{const x=Number(n);if(!Number.isSafeInteger(x))throw Error('Unsafe total');return x;};
 let balance=BigInt(openingCents);const result=[];
 for(let i=0;i<months;i++){const index=m-1+i,month=String(y+Math.floor(index/12))+'-'+String(index%12+1).padStart(2,'0');const g=groups.get(month)||{in:0n,out:0n};const opening=balance;balance+=g.in-g.out;result.push({month,openingCents:safe(opening),inflowCents:safe(g.in),outflowCents:safe(g.out),closingCents:safe(balance),shortfall:balance<0n});}
 return result;
}
// Entries must reflect expected cash dates, including taxes and financing when applicable.
