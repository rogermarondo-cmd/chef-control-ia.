// Pure calculation for reviewed accounting lines supplied by an authorized ledger query.
// Not an official Modelo 303 calculator.
export function summarizeQuarterVat(lines,{year,quarter}){
 if(!Number.isInteger(year)||year<2000||year>2100||![1,2,3,4].includes(quarter)) throw new Error('Invalid period');
 if(!Array.isArray(lines)) throw new Error('Invalid ledger');
 const totals={outputVatCents:0,inputVatCents:0,deductibleVatCents:0,reviewedLines:0};
 const warnings=[];
 const seen=new Set();
 const add=(key,value)=>{const n=totals[key]+value;if(!Number.isSafeInteger(n))throw new Error('Total overflow');totals[key]=n};
 for(const line of lines){
  if(line.status!=='reviewed')continue;
  const d=line.taxPointDate;
  if(typeof d!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d)||!Number.isFinite(Date.parse(d))||new Date(d).toISOString().slice(0,10)!==d)throw new Error('Invalid tax date');
  if(Number(d.slice(0,4))!==year||Math.ceil(Number(d.slice(5,7))/3)!==quarter)continue;
  if(typeof line.id!=='string'||!line.id||seen.has(line.id))throw new Error('Missing or duplicate line ID');
  seen.add(line.id);
  if(!Number.isSafeInteger(line.vatCents))throw new Error('Invalid VAT amount');
  if(line.direction==='income')add('outputVatCents',line.vatCents);
  else if(line.direction==='expense'){
   const v=line.deductibleVatCents;
   if(!Number.isSafeInteger(v)||Math.abs(v)>Math.abs(line.vatCents)||(v!==0&&Math.sign(v)!==Math.sign(line.vatCents)))throw new Error('Invalid deductible VAT');
   add('inputVatCents',line.vatCents);add('deductibleVatCents',v);
  }else throw new Error('Invalid direction');
  totals.reviewedLines++;
 }
 const balance=totals.outputVatCents-totals.deductibleVatCents;
 if(!Number.isSafeInteger(balance))throw new Error('Balance overflow');
 warnings.push('Preliminary domestic VAT balance only; special regimes, adjustments, carryforwards and cross-border transactions require review.');
 return {year,quarter,...totals,preliminaryBalanceCents:balance,warnings,requiresHumanReview:true};
}
// Connect only to an organization-scoped reviewed ledger. Verify tax regime,
// territorial scope, completeness, deductibility and official form mapping separately.
