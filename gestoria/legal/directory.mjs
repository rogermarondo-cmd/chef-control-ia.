const areas = new Set(['labor','inheritance','family','housing','commercial','consumer','administrative','social_security']);
const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
// Server-side only: records must come from the trusted professional registry.
// Publish only professionals who explicitly opted in to directory listing.
export function findProfessionals(records, {area, province = '', limit = 20} = {}) {
 if (!areas.has(area) || !Number.isInteger(limit) || limit < 1 || limit > 100) throw new Error('Invalid search');
 const region = normalize(province);
 return records.filter(p => p.verified === true && p.directory_opt_in === true && Array.isArray(p.specialties) && p.specialties.includes(area) && (!region || normalize(p.province) === region))
 .sort((a,b) => String(a.professional_name).localeCompare(String(b.professional_name),'es'))
 .slice(0,limit).map(p => ({id:p.user_id,name:p.professional_name,firm:p.firm_name,province:p.province,specialties:[...p.specialties]}));
}
