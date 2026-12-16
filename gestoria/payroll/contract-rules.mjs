// No statutory rates or eligibility rules are bundled.
// Only reviewed rules from official sources should enter this catalog.
export function selectContractRule(rules,{contractType,date}) {
 if(!['indefinite','temporary','fixed_discontinuous','training'].includes(contractType))throw new Error('Unsupported contract type');
 const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
 if(!validDate(date))throw new Error('Invalid effective date');
 const matches=rules.filter(r=>r.contractType===contractType&&validDate(r.from)&&r.from<=date&&(!r.until||(validDate(r.until)&&date<=r.until))&&r.reviewed===true);
 if(matches.length!==1)throw new Error('Missing or ambiguous reviewed rule');
 const rule=matches[0];
 const url=new URL(rule.source);
 if(url.protocol!=='https:'||!['boe.es','www.boe.es','sepe.es','www.sepe.es','seg-social.es','www.seg-social.es'].includes(url.hostname))throw new Error('Official source required');
 return rule;
}
export function eligibleReduction({verifiedEligibility,amount,contributionTotal}) {
 if(verifiedEligibility!==true)return 0;
 if(!Number.isSafeInteger(amount)||amount<0||!Number.isSafeInteger(contributionTotal)||contributionTotal<0||amount>contributionTotal)throw new Error('Invalid reduction');
 return amount;
}
