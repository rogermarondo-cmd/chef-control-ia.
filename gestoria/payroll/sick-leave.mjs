// Gross benefit estimate only; not a payroll or eligibility determination.
export function estimateSickLeave({dailyBaseCents,firstDay=1,lastDay,rules}) {
 if(!Number.isSafeInteger(dailyBaseCents)||dailyBaseCents<0||dailyBaseCents>10000000||!Number.isInteger(firstDay)||!Number.isInteger(lastDay)||firstDay<1||lastDay<firstDay||lastDay>730||rules?.status!=='reviewed'||!Array.isArray(rules.bands)) throw new Error('Invalid inputs or unreviewed rules');
 let totalCents=0;const breakdown=[];
 for(let day=firstDay;day<=lastDay;day++){
 const matches=rules.bands.filter(b=>day>=b.from&&day<=b.to);
 if(matches.length!==1)throw new Error('Missing or overlapping day bands');
 const b=matches[0];
 if(!Number.isInteger(b.basisPoints)||b.basisPoints<0||b.basisPoints>10000)throw new Error('Invalid benefit rate');
 const cents=Math.round(dailyBaseCents*b.basisPoints/10000);
 totalCents+=cents;breakdown.push({day,cents});
 }
 return {totalCents,breakdown,excludesEmployerSupplements:true,requiresEligibilityReview:true};
}
