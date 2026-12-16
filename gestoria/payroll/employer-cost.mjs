// Integer cents and basis points. No statutory rates are assumed.
export function employerCost({gross, contributions, otherCosts=0, eligibleReductions=0}) {
 const money=n=>{if(!Number.isSafeInteger(n)||n<0||n>1000000000)throw new Error('Invalid amount');return n;};
 money(gross);money(otherCosts);money(eligibleReductions);
 if(!Array.isArray(contributions)||!contributions.length)throw new Error('Employer contribution inputs required');
 const items=contributions.map(({name,base,rate})=>{
 if(!Number.isInteger(rate)||rate<0||rate>10000)throw new Error('Invalid rate');
 return {name,amount:Math.round(money(base)*rate/10000)};
 });
 const total=money(items.reduce((s,x)=>s+x.amount,0));
 if(eligibleReductions>total)throw new Error('Reduction exceeds contributions');
 return {gross,items,employerContributions:total,eligibleReductions,otherCosts,totalCost:money(gross+total-eligibleReductions+otherCosts)};
}
