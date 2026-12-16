// Draft pure reporting helper. No legal overtime or payroll determination.
// Supply complete ordered event history including boundary events.
export function workedTime(events,from,to){
 const start=Date.parse(from),end=Date.parse(to);
 if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start)throw new Error('INVALID_PERIOD');
 let state='out',previous=null,total=0;
 const warnings=[];
 const ordered=[...events].sort((a,b)=>Date.parse(a.occurred_at)-Date.parse(b.occurred_at)||Number(a.id)-Number(b.id));
 for(const event of ordered){
  const at=Date.parse(event.occurred_at);
  if(!Number.isFinite(at))throw new Error('INVALID_TIMESTAMP');
  const next=event.event_type;
  const valid=(state==='out'&&next==='in')||(state==='work'&&['out','break_start'].includes(next))||(state==='break'&&next==='break_end');
  if(!valid)throw new Error('INVALID_EVENT_SEQUENCE');
  if(state==='work'&&previous!==null)total+=Math.max(0,Math.min(at,end)-Math.max(previous,start));
  state=next==='out'?'out':next==='break_start'?'break':'work';
  previous=at;
 }
 if(state!=='out'&&previous<end)warnings.push('INCOMPLETE_SHIFT');
 return {workedMilliseconds:total,workedMinutes:total/60000,warnings,provisional:warnings.length>0};
}
export function compareScheduledMinutes(report,scheduledMinutes){
 if(!Number.isFinite(scheduledMinutes)||scheduledMinutes<0)throw new Error('INVALID_SCHEDULE');
 return {...report,scheduledMinutes,differenceMinutes:report.workedMinutes-scheduledMinutes};
}
// Difference from scheduled hours is not automatically legal overtime.
// Resolve missing punches, applicable agreements, leave and distribution of hours
// before approving payroll. Pass explicit timezone-aware period boundaries.
// Never round individual punches or silently infer an unrecorded clock-out.
