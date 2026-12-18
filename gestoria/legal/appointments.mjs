// Server-side domain logic. Persist atomically and authenticate actors before calling.
export function appointmentTransition(record,event,actor,now=Date.now()){
 if(!record||!event||!actor?.id)throw new Error('Invalid request');
 const owner=actor.id===record.ownerId;
 const lawyer=actor.id===record.lawyerId&&actor.verifiedLawyer===true;
 const next={...record};
 if(event.type==='propose'){
  if(!owner||!['draft','declined'].includes(record.status))throw new Error('Forbidden');
  const start=Date.parse(event.start),end=Date.parse(event.end);
  if(!Number.isFinite(start)||!Number.isFinite(end)||start<=now||end<=start||end-start>7200000||!['online','office'].includes(event.mode))throw new Error('Invalid appointment');
  Object.assign(next,{start:new Date(start).toISOString(),end:new Date(end).toISOString(),mode:event.mode,status:'pending'});
 }else if(event.type==='confirm'||event.type==='decline'){
  if(!lawyer||record.status!=='pending'||Date.parse(record.start)<=now)throw new Error('Forbidden');
  next.status=event.type==='confirm'?'confirmed':'declined';
 }else if(event.type==='cancel'){
  if(!(owner||lawyer)||!['pending','confirmed'].includes(record.status))throw new Error('Forbidden');
  next.status='cancelled';
 }else throw new Error('Unknown event');
 return next;
}
// Confirmation must additionally check calendar overlap in a database transaction.
