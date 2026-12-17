// Pure arithmetic for reviewed invoice and payment records; integer euro cents.
function date(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('Invalid date');const n=Date.parse(s+'T00:00:00Z');if(!Number.isFinite(n)||new Date(n).toISOString().slice(0,10)!==s)throw Error('Invalid date');return n;}
export function paymentBalance({totalCents,dueDate,asOf,payments=[]}){
 if(!Number.isSafeInteger(totalCents)||totalCents<=0||!Array.isArray(payments))throw Error('Invalid invoice');
 const due=date(dueDate),now=date(asOf),ids=new Set();let paid=0;
 for(const p of payments){if(typeof p.id!=='string'||!p.id.trim()||ids.has(p.id)||!Number.isSafeInteger(p.cents)||p.cents<=0)throw Error('Invalid payment');ids.add(p.id);if(date(p.date)<=now){paid+=p.cents;if(!Number.isSafeInteger(paid))throw Error('Unsafe total');}}
 const outstanding=Math.max(0,totalCents-paid),overpayment=Math.max(0,paid-totalCents);
 return {paid,outstanding,overpayment,status:overpayment?'overpaid':!outstanding?'paid':now>due?'overdue':paid?'partial':'pending'};
}
// No bank connection, reminders, refund processing or accounting posting.
