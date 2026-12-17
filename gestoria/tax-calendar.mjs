// No inferred statutory deadlines. Supply reviewed official dates for each taxpayer.
function date(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('Invalid date');const n=Date.parse(s+'T00:00:00Z');if(!Number.isFinite(n)||new Date(n).toISOString().slice(0,10)!==s)throw Error('Invalid date');return n;}
export function taxCalendar({asOf,obligations,warningDays=15}){
 const now=date(asOf),ids=new Set();
 if(!Array.isArray(obligations)||!Number.isInteger(warningDays)||warningDays<0||warningDays>365)throw Error('Invalid settings');
 return obligations.map(o=>{
 if(typeof o.id!=='string'||!o.id||ids.has(o.id)||!/^\d{3}$/.test(o.model)||typeof o.period!=='string'||!o.period||typeof o.source!=='string'||!o.source.startsWith('https://')||typeof o.filed!=='boolean')throw Error('Invalid obligation');
 ids.add(o.id);date(o.reviewedOn);const due=date(o.deadline),daysRemaining=(due-now)/86400000;
 const debitDays=o.directDebitDeadline==null?null:(date(o.directDebitDeadline)-now)/86400000;
 if(debitDays!==null&&date(o.directDebitDeadline)>due)throw Error('Invalid direct debit deadline');
 return {...o,daysRemaining,debitDays,status:o.filed?'filed':daysRemaining<0?'overdue':daysRemaining<=warningDays?'upcoming':'pending'};
 }).sort((a,b)=>a.deadline.localeCompare(b.deadline)||a.id.localeCompare(b.id));
}
// Source authenticity, applicability, regional regimes and date updates must be verified upstream.
