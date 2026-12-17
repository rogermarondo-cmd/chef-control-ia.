export const officialSources=Object.freeze([
 {id:'aeat',url:'https://sede.agenciatributaria.gob.es/',topics:['tax','personal','autonomous','company']},
 {id:'boe',url:'https://www.boe.es/',topics:['tax','employment','formation']},
 {id:'social-security',url:'https://www.seg-social.es/',topics:['employment','autonomous','company','worker']},
 {id:'sepe',url:'https://www.sepe.es/',topics:['employment','worker']},
 {id:'circe',url:'https://paeelectronico.es/',topics:['formation']},
].map(s=>Object.freeze({...s,topics:Object.freeze(s.topics)})));
export function sourcesForTopic(topic){return officialSources.filter(s=>s.topics.includes(topic));}
export function reviewStatus({sourceId,reviewedAt,asOf,maxAgeDays=30}){
 if(!officialSources.some(s=>s.id===sourceId)||!Number.isInteger(maxAgeDays)||maxAgeDays<1||maxAgeDays>365)throw Error('Invalid settings');
 const parse=s=>{if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('Invalid date');const t=Date.parse(s+'T00:00:00Z');if(!Number.isFinite(t)||new Date(t).toISOString().slice(0,10)!==s)throw Error('Invalid date');return t};
 const now=parse(asOf);if(reviewedAt==null)return 'unreviewed';const age=(now-parse(reviewedAt))/86400000;if(age<0)throw Error('Future review');return age>maxAgeDays?'reviewDue':'withinReviewWindow';
}
// Registry only: no retrieval, scheduling, legal validation or freshness guarantee.
