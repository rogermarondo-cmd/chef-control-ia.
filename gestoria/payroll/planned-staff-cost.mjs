// Budget estimate, not actual payroll. Hourly rates must include applicable paid-time allocation.
export function plannedStaffCost(rows){
 if(!Array.isArray(rows))throw new Error('Invalid rows');
 const items=rows.map(r=>{for(const n of [r.minutes,r.hourlyGrossCents,r.additionalGrossCents,r.employerBasisPoints])if(!Number.isSafeInteger(n)||n<0||n>10000000)throw new Error('Invalid amount');const grossCents=Math.round(r.minutes*r.hourlyGrossCents/60)+r.additionalGrossCents;const contributionCents=Math.round(grossCents*r.employerBasisPoints/10000);return {employmentId:r.employmentId,grossCents,contributionCents,totalCents:grossCents+contributionCents};});
 return {items,totalCents:items.reduce((s,r)=>s+r.totalCents,0),estimateOnly:true};
}
