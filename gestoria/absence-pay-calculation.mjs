// Scenario only: reviewed daily base, benefit bands and payer allocation supplied externally.
// No statutory percentages or eligibility assumptions.
export function absencePay({dailyBaseCents,days,bands}){
 if(!Number.isSafeInteger(dailyBaseCents)||dailyBaseCents<0||!Number.isInteger(days)||days<1||days>10000||!Array.isArray(bands))throw Error('Invalid inputs');
 let employer=0,external=0,topup=0,next=1;
 for(const b of bands){
 if(!Number.isInteger(b.from)||!Number.isInteger(b.to)||b.from!==next||b.to<b.from||b.to>10000||!['employer','external'].includes(b.payer)||![b.rateBps,b.topupBps].every(x=>Number.isInteger(x)&&x>=0&&x<=10000)||b.rateBps+b.topupBps>10000)throw Error('Invalid band');
 const count=Math.max(0,Math.min(days,b.to)-b.from+1);
 const amount=Number((BigInt(dailyBaseCents)*BigInt(b.rateBps)*BigInt(count)+5000n)/10000n);
 const supplement=Number((BigInt(dailyBaseCents)*BigInt(b.topupBps)*BigInt(count)+5000n)/10000n);
 if(b.payer==='employer')employer+=amount;else external+=amount;
 topup+=supplement;next=b.to+1;
 }
 if(next<=days)throw Error('Incomplete coverage');
 const total=employer+external+topup;
 if(![employer,external,topup,total].every(Number.isSafeInteger))throw Error('Unsafe total');
 return {employerBenefitCents:employer,externalBenefitCents:external,employerSupplementCents:topup,totalGrossBenefitCents:total};
}
// Excludes payroll withholding, contribution obligations and delegated payment cash flow.
