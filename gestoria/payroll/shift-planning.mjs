// Planning checks only; not a legal compliance certification.
export function planShifts(shifts,{minimumRestMinutes,maximumShiftMinutes}){
 if(!Array.isArray(shifts)||![minimumRestMinutes,maximumShiftMinutes].every(n=>Number.isSafeInteger(n)&&n>0))throw new Error('Reviewed limits required');
 const groups=new Map(),warnings=[];
 for(const s of shifts){const start=Date.parse(s.start),end=Date.parse(s.end);if(!s.employmentId||!Number.isFinite(start)||!Number.isFinite(end)||end<=start||!Number.isSafeInteger(s.breakMinutes)||s.breakMinutes<0||s.breakMinutes>(end-start)/60000)throw new Error('Invalid shift');const row={...s,startMs:start,endMs:end,workedMinutes:(end-start)/60000-s.breakMinutes};if(!groups.has(s.employmentId))groups.set(s.employmentId,[]);groups.get(s.employmentId).push(row);}
 const totals=[];
 for(const [employmentId,rows] of groups){rows.sort((a,b)=>a.startMs-b.startMs);let previousEnd=null,total=0;for(const r of rows){if(previousEnd!==null){const gap=(r.startMs-previousEnd)/60000;if(gap<0)warnings.push({employmentId,kind:'overlap'});else if(gap<minimumRestMinutes)warnings.push({employmentId,kind:'rest_review'});}if(r.workedMinutes>maximumShiftMinutes)warnings.push({employmentId,kind:'duration_review'});previousEnd=Math.max(previousEnd??r.endMs,r.endMs);total+=r.workedMinutes;}totals.push({employmentId,plannedMinutes:total});}
 return {totals,warnings,requiresLegalReview:true};
}
