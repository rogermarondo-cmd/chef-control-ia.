// No statutory deadlines bundled. Dates must come from reviewed official records.
function day(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))throw new Error('Invalid date');const d=new Date(s+'T00:00:00Z');if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==s)throw new Error('Invalid date');return d.getTime()/86400000;}
export function fiscalAgenda({asOf,obligations,applicableIds,leadDays=15}){
 const now=day(asOf);
 if(!Array.isArray(obligations)||!Array.isArray(applicableIds)||!Number.isInteger(leadDays)||leadDays<0||leadDays>365)throw new Error('Invalid agenda');
 const allowed=new Set(applicableIds),seen=new Set(),items=[];
 for(const o of obligations){
 if(!allowed.has(o.id))continue;
 if(seen.has(o.id))throw new Error('Duplicate obligation');seen.add(o.id);
 if(o.reviewed!==true||typeof o.source!=='string')throw new Error('Unreviewed obligation');
 const url=new URL(o.source);if(url.protocol!=='https:'||!['sede.agenciatributaria.gob.es','www.boe.es','boe.es','www.seg-social.es','portal.seg-social.gob.es'].includes(url.hostname))throw new Error('Unsupported source');
 const due=day(o.dueDate),remaining=due-now;
 const debit=o.directDebitDeadline==null?null:day(o.directDebitDeadline)-now;
 if(debit!==null&&debit>remaining)throw new Error('Invalid direct debit deadline');
 if(!['pending','filed','not_applicable'].includes(o.status))throw new Error('Invalid status');
 items.push({id:o.id,model:o.model,dueDate:o.dueDate,source:o.source,daysRemaining:remaining,directDebitDaysRemaining:debit,status:o.status,remind:o.status==='pending'&&(remaining>=0&&remaining<=leadDays||debit!==null&&debit>=0&&debit<=leadDays),overdue:o.status==='pending'&&remaining<0});
 }
 return items.sort((a,b)=>a.daysRemaining-b.daysRemaining);
}
// Applicability, regional/foral calendars, deadline changes and filing evidence require server review.
// Reminder delivery and deduplication are not implemented.
