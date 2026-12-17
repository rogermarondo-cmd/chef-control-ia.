// Suggestions only; no bank connection or automatic accounting posting.
export function suggestBankMatches({transactions,openItems,maxDays=7}){
 if(!Array.isArray(transactions)||!Array.isArray(openItems)||!Number.isInteger(maxDays)||maxDays<0||maxDays>90)throw Error('Invalid settings');
 const day=s=>{if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('Invalid date');const t=Date.parse(s+'T00:00:00Z');if(!Number.isFinite(t)||new Date(t).toISOString().slice(0,10)!==s)throw Error('Invalid date');return t/86400000};
 const validate=rows=>{const ids=new Set();return rows.map(r=>{if(typeof r.id!=='string'||!r.id.trim()||ids.has(r.id)||!Number.isSafeInteger(r.signedCents)||r.signedCents===0||r.currency!=='EUR')throw Error('Invalid record');ids.add(r.id);return {...r,day:day(r.date)}})};
 const tx=validate(transactions),items=validate(openItems),used=new Map();
 const matches=tx.map(t=>{const candidates=items.filter(i=>i.signedCents===t.signedCents&&Math.abs(i.day-t.day)<=maxDays).map(i=>({itemId:i.id,daysApart:Math.abs(i.day-t.day)})).sort((a,b)=>a.daysApart-b.daysApart||a.itemId.localeCompare(b.itemId));for(const c of candidates)used.set(c.itemId,(used.get(c.itemId)||0)+1);return {transactionId:t.id,candidates}});
 return matches.map(m=>({...m,status:m.candidates.length===0?'unmatched':m.candidates.length===1&&used.get(m.candidates[0].itemId)===1?'uniqueCandidate':'ambiguous',requiresHumanReview:true}));
}
// No split payments, fees, FX, bank identifiers, persistence or tenant authorization.
