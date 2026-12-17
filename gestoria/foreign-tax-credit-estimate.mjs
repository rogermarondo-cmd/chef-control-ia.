// Preliminary reconciliation for Spanish tax residents; not an official IRPF calculation.
// All amounts in euro cents, with treaty eligibility and domestic limits reviewed externally.
export function estimateForeignCredits({year,records}){
 if(!Number.isInteger(year)||year<1900||year>9999||!Array.isArray(records))throw Error('Invalid settings');
 const ids=new Set(),groups=new Map();
 for(const r of records){
 if(typeof r.id!=='string'||!r.id.trim()||ids.has(r.id)||!Number.isInteger(r.year)||!['employment','rental','interest','dividend','gain','other'].includes(r.category)||typeof r.countryCode!=='string'||!(/^[A-Z]{2}$/).test(r.countryCode)||r.countryCode==='ES'||r.reviewed!==true)throw Error('Invalid record');
 ids.add(r.id);for(const n of [r.incomeCents,r.foreignTaxPaidCents,r.reviewedEligibleForeignTaxCents,r.reviewedDomesticLimitCents])if(!Number.isSafeInteger(n)||n<0)throw Error('Invalid amount');
 if(r.reviewedEligibleForeignTaxCents>r.foreignTaxPaidCents)throw Error('Eligible tax exceeds paid tax');
 if(r.year!==year)continue;
 const credit=Math.min(r.reviewedEligibleForeignTaxCents,r.reviewedDomesticLimitCents),key=JSON.stringify([r.countryCode,r.category]),g=groups.get(key)||{countryCode:r.countryCode,category:r.category,income:0n,paid:0n,credit:0n};
 g.income+=BigInt(r.incomeCents);g.paid+=BigInt(r.foreignTaxPaidCents);g.credit+=BigInt(credit);groups.set(key,g);
 }
 const safe=n=>{const x=Number(n);if(!Number.isSafeInteger(x))throw Error('Unsafe sum');return x};
 return {year,breakdown:[...groups.values()].map(g=>({countryCode:g.countryCode,category:g.category,incomeCents:safe(g.income),foreignTaxPaidCents:safe(g.paid),creditEstimateCents:safe(g.credit)})),totalCreditEstimateCents:safe([...groups.values()].reduce((s,g)=>s+g.credit,0n)),official:false};
}
// Per-record limits must already reflect aggregate legal constraints; no treaty lookup,
// exchange rates, tax residence determination, exemptions or foreign asset reporting.
