// Planning only: no notification delivery or official deadline retrieval.
export function planTaxReminders({asOf,obligations,leadDays=[15,7,1,0]}){
 const day=s=>{if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('Invalid date');const t=Date.parse(s+'T00:00:00Z');if(!Number.isFinite(t)||new Date(t).toISOString().slice(0,10)!==s)throw Error('Invalid date');return t/86400000};
 const today=day(asOf),ids=new Set(),out=[];
 if(!Array.isArray(obligations)||!Array.isArray(leadDays)||leadDays.some(n=>!Number.isInteger(n)||n<0||n>90))throw Error('Invalid settings');
 for(const o of obligations){
 if(typeof o.id!=='string'||!o.id.trim()||ids.has(o.id)||!['autonomous','company','personal'].includes(o.portal)||!['pending','completed','cancelled'].includes(o.status)||o.reviewed!==true||typeof o.sourceUrl!=='string'||!o.sourceUrl.startsWith('https://'))throw Error('Invalid obligation');
 ids.add(o.id);const due=day(o.dueDate);
 if(o.status!=='pending')continue;
 for(const n of new Set(leadDays)){const when=due-n;if(when>=today)out.push({id:JSON.stringify([o.id,o.dueDate,n]),obligationId:o.id,portal:o.portal,sendDate:new Date(when*86400000).toISOString().slice(0,10),dueDate:o.dueDate,leadDays:n});}
 }
 return out.sort((a,b)=>a.sendDate.localeCompare(b.sendDate)||a.id.localeCompare(b.id));
}
// Requires reviewed applicable dates, separate direct debit obligations, authenticated
// per-user storage, opt-in, delivery deduplication and cancellation on changes.
