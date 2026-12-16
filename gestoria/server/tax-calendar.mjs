// Pure planner; consumes authorized, verified obligations. Does not send alerts.
export function planTaxReminders(obligations,{today,leadDays=[15,7,1]}){
 const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
 if(!validDate(today)||!Array.isArray(obligations)||!Array.isArray(leadDays)||leadDays.some(n=>!Number.isInteger(n)||n<0||n>90))throw new Error('Invalid calendar inputs');
 const reminders=[],review=[],seen=new Set();
 for(const o of obligations){
  if(typeof o.id!=='string'||!o.id||seen.has(o.id))throw new Error('Invalid obligation ID');
  seen.add(o.id);
  if(['filed','completed','cancelled'].includes(o.status))continue;
  if(!['pending','planned','due','overdue'].includes(o.status)||!validDate(o.dueDate)||!o.verifiedAt||!Number.isFinite(Date.parse(o.verifiedAt))||typeof o.sourceUrl!=='string'||!o.sourceUrl.startsWith('https://')){
   review.push({id:o.id,reason:'Obligation or source requires verification'});continue;
  }
  if(o.dueDate<today){review.push({id:o.id,reason:'Past deadline; check filing status'});continue;}
  for(const days of new Set(leadDays)){
   const date=new Date(Date.parse(o.dueDate)-days*86400000).toISOString().slice(0,10);
   if(date>=today)reminders.push({obligationId:o.id,scheduledDate:date,leadDays:days,deduplicationKey:o.id+':'+date});
  }
 }
 reminders.sort((a,b)=>a.scheduledDate.localeCompare(b.scheduledDate));
 return {reminders,review};
}
// Adapter must map actual database statuses and columns, verify official sources,
// distinguish filing and direct-debit deadlines, apply territorial rules,
// and use Spain local calendar dates. Delivery and persistent deduplication pending.
