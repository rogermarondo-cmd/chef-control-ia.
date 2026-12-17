// Compare complete reviewed scenarios for the same eligible family and tax year.
// Positive balance = payable; negative balance = refundable.
export function compareFiling({year,individual,joint,jointEligibilityReviewed}){
 if(!Number.isInteger(year)||year<1900||year>9999||!Array.isArray(individual)||!individual.length||typeof jointEligibilityReviewed!=='boolean')throw Error('Invalid settings');
 const ids=new Set();
 function validate(r){if(!r||r.year!==year||r.reviewed!==true||!Number.isSafeInteger(r.balanceCents))throw Error('Unreviewed or invalid scenario');}
 let sum=0n;
 for(const r of individual){validate(r);if(typeof r.personId!=='string'||!r.personId.trim()||ids.has(r.personId))throw Error('Invalid person');ids.add(r.personId);sum+=BigInt(r.balanceCents);}
 const safe=n=>{const x=Number(n);if(!Number.isSafeInteger(x))throw Error('Unsafe sum');return x};
 const individualBalanceCents=safe(sum);
 if(!jointEligibilityReviewed)return {year,individualBalanceCents,status:'joint-eligibility-not-confirmed',official:false};
 validate(joint);
 if(!Array.isArray(joint.personIds)||joint.personIds.length!==ids.size||new Set(joint.personIds).size!==ids.size||!joint.personIds.every(id=>ids.has(id)))throw Error('Different household scope');
 const delta=sum-BigInt(joint.balanceCents);
 return {year,individualBalanceCents,jointBalanceCents:joint.balanceCents,differenceCents:safe(delta<0n?-delta:delta),lowerBalance:delta>0n?'joint':delta<0n?'individual':'equal',official:false};
}
// Does not determine family-unit eligibility, calculate tax or assess non-tax consequences.
