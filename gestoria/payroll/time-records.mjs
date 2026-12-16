// UTC epoch milliseconds; preserve original timestamps and local timezone separately.
// This is elapsed-time arithmetic, not legal overtime classification.
export function summarizeAttendance({shifts,plannedMinutes}){
 if(!Array.isArray(shifts)||!Number.isSafeInteger(plannedMinutes)||plannedMinutes<0)throw new Error('Invalid inputs');
 const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<=8640000000000000;
 let last=-1,total=0;
 for(const s of shifts){
 if(!valid(s.start)||!valid(s.end)||s.start<last||s.end<=s.start||s.end-s.start>86400000||!Array.isArray(s.breaks))throw new Error('Invalid shift');
 let previous=s.start,breakMs=0;
 for(const b of s.breaks){
 if(!valid(b.start)||!valid(b.end)||b.start<previous||b.end<=b.start||b.end>s.end)throw new Error('Invalid break');
 previous=b.end;breakMs+=b.end-b.start;
 }
 total+=s.end-s.start-breakMs;last=s.end;
 if(!Number.isSafeInteger(total))throw new Error('Duration overflow');
 }
 const workedMinutes=total/60000;
 return {workedMinutes,plannedMinutes,differenceMinutes:workedMinutes-plannedMinutes};
}
// Server-side identity, immutable event history, correction approvals and retention are required.
// Differences from planned time must be reviewed before payroll or overtime classification.
