// Administrative estimate; entitlement must be determined under applicable rules.
export function leaveBalance({year,entitlementDays,unit,approved,holidays=[],workWeek=[1,2,3,4,5]}) {
 if(!Number.isInteger(year)||year<1900||year>9998||!Number.isFinite(entitlementDays)||entitlementDays<0||!['calendar','working'].includes(unit)||!Array.isArray(approved))throw new Error('Invalid entitlement');
 const parse=s=>{if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))throw new Error('Invalid date');const d=new Date(s+'T00:00:00Z');if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==s)throw new Error('Invalid date');return +d;};
 const start=Date.UTC(year,0,1),end=Date.UTC(year+1,0,1),used=new Set(),occupied=new Set(),holidaySet=new Set(holidays.map(parse));
 for(const item of approved){const a=parse(item.start),b=parse(item.end);if(b<a||b-a>366*86400000)throw new Error('Invalid period');for(let t=Math.max(a,start);t<=b&&t<end;t+=86400000){if(occupied.has(t))throw new Error('Overlapping approved leave');occupied.add(t);if(item.kind==='vacation'&&(unit==='calendar'||(workWeek.includes(new Date(t).getUTCDay())&&!holidaySet.has(t))))used.add(t);}}
 return {unit,entitlementDays,usedDays:used.size,remainingDays:entitlementDays-used.size,requiresEntitlementReview:true};
}
