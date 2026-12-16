// Monthly amounts in integer cents. No statutory tables bundled.
// Net income must already be adjusted under applicable Social Security rules.
export function estimateContribution({adjustedMonthlyIncome,base,table,year,rate,reduction=0}) {
 const money=n=>{if(!Number.isSafeInteger(n)||n<0||n>1000000000)throw new Error('Invalid amount');return n;};
 if(!Number.isSafeInteger(adjustedMonthlyIncome))throw new Error('Invalid income');
 money(base);money(reduction);
 if(!Number.isInteger(year)||!Number.isInteger(rate)||rate<0||rate>10000)throw new Error('Invalid year or rate');
 if(table.year!==year||table.reviewed!==true)throw new Error('Reviewed annual table required');
 const url=new URL(table.source);
 if(url.protocol!=='https:'||!['www.seg-social.es','seg-social.es','www.boe.es','boe.es','portal.seg-social.gob.es'].includes(url.hostname))throw new Error('Official source required');
 const matches=table.brackets.filter(b=>(b.lower===null||adjustedMonthlyIncome>=b.lower)&&(b.upper===null||adjustedMonthlyIncome<b.upper));
 if(matches.length!==1)throw new Error('Missing or ambiguous bracket');
 const {minBase,maxBase}=matches[0];money(minBase);money(maxBase);
 if(base<minBase||base>maxBase)throw new Error('Base outside reviewed bracket');
 const gross=Math.round(base*rate/10000);
 if(reduction>gross)throw new Error('Invalid reduction');
 return {minBase,maxBase,base,gross,monthlyEstimate:gross-reduction,annualEstimate:(gross-reduction)*12};
}
// Reduced-rate eligibility and regularization must be validated separately.
