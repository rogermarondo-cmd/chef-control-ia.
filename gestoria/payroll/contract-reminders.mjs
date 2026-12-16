// Internal reminders only, not statutory notice periods or automatic renewals.
function day(value){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))throw new Error('Invalid date');
 const d=new Date(value+'T00:00:00Z');
 if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==value)throw new Error('Invalid date');
 return d.getTime()/86400000;
}
export function contractReminder({startDate,endDate,asOf,leadDays=30}){
 const start=day(startDate),now=day(asOf);
 if(!Number.isInteger(leadDays)||leadDays<0||leadDays>365)throw new Error('Invalid reminder window');
 if(endDate===null)return {status:'no_recorded_end',daysRemaining:null,notify:false};
 const end=day(endDate);
 if(end<start)throw new Error('End precedes start');
 const remaining=end-now;
 return {status:remaining<0?'recorded_end_passed':remaining===0?'recorded_end_today':remaining<=leadDays?'review_due':'upcoming',daysRemaining:remaining,notify:remaining>=0&&remaining<=leadDays};
}
// Server must authorize employer access and deduplicate scheduled notifications.
// A recorded end date never automatically terminates employment.
