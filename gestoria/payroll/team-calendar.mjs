// Planning helper only. All instants are UTC epoch milliseconds.
export function calendarConflicts({shifts,approvedLeave}){
 if(!Array.isArray(shifts)||!Array.isArray(approvedLeave))throw new Error('Invalid calendar');
 const validate=r=>{if(typeof r.id!=='string'||!r.id||typeof r.workerId!=='string'||!r.workerId||!Number.isSafeInteger(r.start)||!Number.isSafeInteger(r.end)||r.start<0||r.end<=r.start)throw new Error('Invalid calendar entry');};
 for(const r of [...shifts,...approvedLeave])validate(r);
 const overlap=(a,b)=>a.workerId===b.workerId&&a.start<b.end&&b.start<a.end;
 const conflicts=[];
 for(let i=0;i<shifts.length;i++){
 for(let j=i+1;j<shifts.length;j++)if(overlap(shifts[i],shifts[j]))conflicts.push({type:'overlapping_shifts',shiftId:shifts[i].id,otherId:shifts[j].id});
 for(const leave of approvedLeave)if(overlap(shifts[i],leave))conflicts.push({type:'approved_leave_overlap',shiftId:shifts[i].id,otherId:leave.id});
 }
 return conflicts;
}
// Call on server with authorized organization-scoped records.
// Local calendar conversion, statutory rest, leave entitlement and staffing requirements need separate validation.
