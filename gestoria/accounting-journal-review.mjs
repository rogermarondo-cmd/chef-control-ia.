// Internal journal arithmetic only; no automatic account assignment or official books.
export function reviewJournal({entries}){
 if(!Array.isArray(entries))throw Error('Invalid entries');
 const ids=new Set(),accounts=new Map();
 const safe=n=>{const x=Number(n);if(!Number.isSafeInteger(x))throw Error('Unsafe sum');return x};
 for(const e of entries){
 if(typeof e.id!=='string'||!e.id.trim()||ids.has(e.id)||e.reviewed!==true||!Array.isArray(e.lines)||e.lines.length<2)throw Error('Invalid entry');
 ids.add(e.id);let debit=0n,credit=0n;
 for(const l of e.lines){
 if(typeof l.account!=='string'||!/^\d{3,12}$/.test(l.account)||![l.debitCents,l.creditCents].every(n=>Number.isSafeInteger(n)&&n>=0)||(l.debitCents>0)===(l.creditCents>0))throw Error('Invalid line');
 const d=BigInt(l.debitCents),c=BigInt(l.creditCents);debit+=d;credit+=c;
 const a=accounts.get(l.account)||{d:0n,c:0n};a.d+=d;a.c+=c;accounts.set(l.account,a);
 }
 if(debit!==credit)throw Error('Unbalanced entry: '+e.id);
 }
 return {entryCount:ids.size,accounts:[...accounts].sort(([a],[b])=>a.localeCompare(b)).map(([account,a])=>({account,debitCents:safe(a.d),creditCents:safe(a.c),balanceCents:safe(a.d-a.c)})),official:false};
}
// Requires reviewed chart of accounts, fiscal period, tenant isolation, source documents,
// immutable posting, reversal controls and statutory accounting review.
