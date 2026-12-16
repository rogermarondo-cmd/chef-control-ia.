// Arithmetic only; does not authorize hours or determine statutory limits.
export function estimateAdditionalHours({contractType,entries,reviewedRules}) {
 if(!['full-time','part-time'].includes(contractType)||!Array.isArray(entries)||reviewedRules?.status!=='reviewed') throw new Error('Reviewed rules required');
 let paidCents=0,restMinutes=0;
 for(const e of entries){
 if(!['overtime','complementary','force-majeure'].includes(e.kind)||!Number.isSafeInteger(e.minutes)||e.minutes<0||e.minutes>60000) throw new RangeError('Invalid hours');
 if((contractType==='part-time'&&e.kind==='overtime')||(contractType==='full-time'&&e.kind==='complementary')) throw new Error('Incompatible hours');
 if(e.compensation==='rest'){if(e.kind==='complementary')throw new Error('Complementary hours require pay');restMinutes+=e.minutes;continue;}
 if(e.compensation!=='pay')throw new Error('Invalid compensation');
 const rate=reviewedRules.hourlyCents?.[e.kind];
 if(!Number.isSafeInteger(rate)||rate<=0||rate>1000000)throw new Error('Missing reviewed rate');
 paidCents+=Math.round(e.minutes*rate/60);
 }
 return {paidCents,restMinutes,requiresLegalEligibilityCheck:true};
}
