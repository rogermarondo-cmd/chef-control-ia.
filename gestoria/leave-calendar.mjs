// Explicit calendar and entitlement inputs; no assumed Spanish statutory allowance.
function day(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('Invalid date');const n=Date.parse(s+'T00:00:00Z');if(!Number.isFinite(n)||new Date(n).toISOString().slice(0,10)!==s)throw Error('Invalid date');return n;}
export function leaveBalance({year,entitlement,mode,workingDays,holidays=[],approved=[]}){
 if(!Number.isInteger(year)||year<1900||year>9998||!Number.isFinite(entitlement)||entitlement<0||!['calendar','working'].includes(mode))throw Error('Invalid settings');
 if(mode==='working'&&(!Array.isArray(workingDays)||!workingDays.length||workingDays.some(d=>!Number.isInteger(d)||d<0||d>6)))throw Error('Explicit work schedule required');
 const first=day(year+'-01-01'),last=day(year+'-12-31'),excluded=new Set(holidays.map(day)),used=new Set();
 for(const r of approved){const a=day(r.start),b=day(r.end);if(b<a)throw Error('Invalid range');for(let n=Math.max(a,first);n<=Math.min(b,last);n+=86400000){if(mode==='calendar'||(workingDays.includes(new Date(n).getUTCDay())&&!excluded.has(n)))used.add(n);}}
 return {entitlement,used:used.size,remaining:entitlement-used.size};
}
// Fixed weekly schedules only; rotating shifts and carryover need separate handling.
