// Illustrative arithmetic only. Eligibility and agreement rules must be reviewed separately.
export function simulateWorkingTime({fullTimeMonthlyCents,weeklyMinutes,fullTimeWeeklyMinutes,annualExtraPayCents=0,prorate=false}) {
  for(const n of [fullTimeMonthlyCents,weeklyMinutes,fullTimeWeeklyMinutes,annualExtraPayCents]) if(!Number.isSafeInteger(n)||n<0||n>100000000) throw new RangeError('Invalid input');
  if(!fullTimeWeeklyMinutes||weeklyMinutes>fullTimeWeeklyMinutes||!weeklyMinutes||typeof prorate!=='boolean') throw new RangeError('Invalid working time');
  const ratio=weeklyMinutes/fullTimeWeeklyMinutes;
  const monthlyBaseCents=Math.round(fullTimeMonthlyCents*ratio);
  const extraAnnualCents=Math.round(annualExtraPayCents*ratio);
  const monthlyExtraCents=prorate?Math.round(extraAnnualCents/12):0;
  return {ratio,monthlyBaseCents,extraAnnualCents,monthlyExtraCents,monthlyGrossCents:monthlyBaseCents+monthlyExtraCents,annualGrossCents:monthlyBaseCents*12+extraAnnualCents,annualRoundingAdjustmentCents:prorate?extraAnnualCents-monthlyExtraCents*12:0};
}
