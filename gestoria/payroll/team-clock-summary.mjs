import {summarizeClockEvents} from './clock-events.mjs';
// Server only: authorizedEmploymentIds must be obtained from trusted access checks.
export function teamClockSummary(records,authorizedEmploymentIds){
 if(!Array.isArray(records)||!Array.isArray(authorizedEmploymentIds))throw new Error('Invalid records');
 const allowed=new Set(authorizedEmploymentIds),seen=new Set(),rows=[];
 for(const record of records){
 if(!allowed.has(record.employmentId))throw new Error('Unauthorized employment');
 if(seen.has(record.employmentId))throw new Error('Duplicate employment');
 seen.add(record.employmentId);
 rows.push({employmentId:record.employmentId,...summarizeClockEvents(record.events)});
 }
 return {rows,working:rows.filter(r=>r.state==='working').length,paused:rows.filter(r=>r.state==='paused').length,out:rows.filter(r=>r.state==='out').length,workedMinutes:rows.reduce((s,r)=>s+r.workedMinutes,0)};
}
