// Draft staging validator; does not fetch or certify official data.
// A reviewer must independently verify every row against the original publication.
export const officialDiscovery={
 regcon:'https://expinterweb.mites.gob.es/regcon/',
 boe:'https://www.boe.es/',
 dogc:'https://dogc.gencat.cat/'
};
const dateOk=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
export function validateWageCandidate(row){
 const errors=[];
 for(const k of ['official_code','title','territorial_scope','functional_scope','professional_category','source_locator']){
  if(typeof row[k]!=='string'||!row[k].trim())errors.push(k);
 }
 for(const k of ['official_source_url','source_url']){
  try{const u=new URL(row[k]);if(u.protocol!=='https:'||u.username||u.password)errors.push(k)}catch{errors.push(k)}
 }
 for(const k of ['valid_from','effective_from'])if(!dateOk(row[k]))errors.push(k);
 for(const [a,b] of [['valid_from','valid_until'],['effective_from','effective_until']]){
  if(row[b]!=null&&(!dateOk(row[b])||row[b]<row[a]))errors.push(b);
 }
 if(typeof row.base_amount_eur!=='number'||!Number.isFinite(row.base_amount_eur)||row.base_amount_eur<0)errors.push('base_amount_eur');
 if(!['hour','day','month','year'].includes(row.amount_period))errors.push('amount_period');
 if(row.payments_per_year!=null&&(!Number.isFinite(row.payments_per_year)||row.payments_per_year<=0))errors.push('payments_per_year');
 return {valid:errors.length===0,errors,reviewRequired:true};
}
export function stageWageCandidates(rows){
 if(!Array.isArray(rows))throw new Error('INVALID_BATCH');
 return rows.map(row=>{
  const result=validateWageCandidate(row);
  return {candidate:{...row,verified_at:null},...result};
 });
}
// HTTPS is only a format check, not proof of an official source.
// Never auto-mark a row verified; require human review of publication, annex,
// category, scope, effective date, corrections and applicable wage components.
// No wage amounts supplied or invented in this module.
