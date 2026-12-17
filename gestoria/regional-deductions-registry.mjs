// Registry for verified tax-year rules, not an eligibility engine.
export const commonRegions=Object.freeze(['AN','AR','AS','IB','CN','CB','CL','CM','CT','VC','EX','GA','MD','MC','RI','CE','ML']);
export function regionalDeductionRegistry({year,region,rules}){
 if(!Number.isInteger(year)||year<1900||year>9999||!Array.isArray(rules))throw Error('Invalid settings');
 if(['PV','NC'].includes(region))return {year,region,status:'separate-foral-regime',rules:[],official:false};
 if(!commonRegions.includes(region))throw Error('Unknown region');
 const seen=new Set(),selected=[];
 for(const r of rules){
 if(r.year!==year||r.region!==region)continue;
 if(typeof r.id!=='string'||!r.id.trim()||seen.has(r.id)||typeof r.title!=='string'||!r.title.trim()||typeof r.source!=='string'||!r.source.startsWith('https://')||typeof r.reviewedOn!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(r.reviewedOn)||typeof r.conditions!=='string'||!r.conditions.trim())throw Error('Invalid reviewed rule');
 const d=new Date(r.reviewedOn+'T00:00:00Z');if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==r.reviewedOn)throw Error('Invalid review date');
 seen.add(r.id);selected.push({...r});
 }
 return {year,region,status:selected.length?'reviewed-records-available':'no-reviewed-records',rules:selected,official:false};
}
// Region codes are internal. Tax residence, rule completeness, source authenticity,
// eligibility and deduction amounts require independent verification.
