// Generic arithmetic for reviewed benefit periods, not an eligibility engine.
// Daily regulatory base in cents, rate in basis points, inclusive day counts.
export function estimateBenefit({dailyBase,periods,eligibilityVerified}) {
 if(eligibilityVerified!==true)throw new Error('Eligibility review required');
 if(!Number.isSafeInteger(dailyBase)||dailyBase<0||dailyBase>10000000)throw new Error('Invalid base');
 if(!Array.isArray(periods)||!periods.length)throw new Error('Reviewed periods required');
 let last=0;
 const breakdown=periods.map(p=>{
 if(!Number.isInteger(p.fromDay)||!Number.isInteger(p.toDay)||p.fromDay<=last||p.toDay<p.fromDay||p.toDay>3660||!Number.isInteger(p.rate)||p.rate<0||p.rate>10000)throw new Error('Invalid period');
 last=p.toDay;
 const days=p.toDay-p.fromDay+1;
 return {fromDay:p.fromDay,toDay:p.toDay,days,amount:Math.round(dailyBase*p.rate/10000)*days};
 });
 return {breakdown,total:breakdown.reduce((sum,p)=>sum+p.amount,0)};
}
// Pension, temporary incapacity and cessation each need separate official rules,
// caps, waiting periods, contribution histories and eligibility checks.
