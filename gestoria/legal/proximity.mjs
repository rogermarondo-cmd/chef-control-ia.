const areas=new Set(['labor','inheritance','family','housing','commercial','consumer','administrative','social_security']);
const valid=p=>p&&Number.isFinite(p.lat)&&Number.isFinite(p.lon)&&Math.abs(p.lat)<=90&&Math.abs(p.lon)<=180;
export function distanceKm(a,b){
 if(!valid(a)||!valid(b))throw new Error('Invalid coordinates');
 const rad=x=>x*Math.PI/180;
 const h=Math.sin(rad(b.lat-a.lat)/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(rad(b.lon-a.lon)/2)**2;
 return 6371*2*Math.asin(Math.sqrt(Math.min(1,Math.max(0,h))));
}
// Coordinates must be resolved from municipality/postcode by a trusted geocoder.
// Use office coordinates only; never publish private residential addresses.
export function nearbyLawyers(records,{origin,area,jurisdiction='ES',radiusKm=50,includeOnline=false,limit=30}){
 if(!valid(origin)||!areas.has(area)||!['ES','AD'].includes(jurisdiction)||!Number.isFinite(radiusKm)||radiusKm<=0||radiusKm>2000||!Number.isInteger(limit)||limit<1||limit>100)throw new Error('Invalid search');
 return records.filter(p=>p.verified===true&&p.directory_opt_in===true&&Array.isArray(p.jurisdictions)&&p.jurisdictions.includes(jurisdiction)&&Array.isArray(p.specialties)&&p.specialties.includes(area))
 .map(p=>({p,d:valid(p.office)?distanceKm(origin,p.office):null}))
 .filter(({p,d})=>(d!==null&&d<=radiusKm)||(includeOnline&&p.online===true))
 .sort((a,b)=>(a.d??Infinity)-(b.d??Infinity)||String(a.p.professional_name).localeCompare(String(b.p.professional_name),'es'))
 .slice(0,limit).map(({p,d})=>({id:p.user_id,name:p.professional_name,firm:p.firm_name,municipality:p.municipality,province:p.province,country:p.country,online:p.online===true,distanceKm:d===null?null:Math.round(d*10)/10}));
}
