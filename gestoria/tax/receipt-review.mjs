// Candidate extraction only. Never posts to accounting automatically.
export function prepareReceiptReview({documentHash,extracted,existingHashes=[]}){
 if(typeof documentHash!=='string'||! /^[a-f0-9]{64}$/i.test(documentHash))throw new Error('SHA-256 required');
 if(!extracted||typeof extracted!=='object'||!Array.isArray(existingHashes))throw new Error('Invalid inputs');
 const issues=[];
 const fields={supplier:typeof extracted.supplier==='string'?extracted.supplier.trim().slice(0,200):'',date:extracted.date,base:extracted.base,vat:extracted.vat,total:extracted.total};
 if(!fields.supplier)issues.push('missing_supplier');
 const date=new Date(typeof fields.date==='string'?fields.date+'T00:00:00Z':'invalid');
 if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==fields.date)issues.push('invalid_date');
 const valid=[fields.base,fields.vat,fields.total].every(n=>Number.isSafeInteger(n)&&Math.abs(n)<=1000000000);
 if(!valid)issues.push('invalid_amounts');else if(fields.base+fields.vat!==fields.total)issues.push('amounts_do_not_reconcile');
 if(existingHashes.some(h=>typeof h==='string'&&h.toLowerCase()===documentHash.toLowerCase()))issues.push('possible_duplicate');
 return {documentHash:documentHash.toLowerCase(),fields,issues,status:'human_review_required',deductibility:'unverified'};
}
// Extraction provider, private upload, malware checks and organization-scoped duplicate lookup
// must be implemented server-side. A receipt is not automatically a deductible invoice.
