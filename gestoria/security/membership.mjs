// Server only. Pass identity returned by verifiedUser, never a request body.
export async function membershipRole(user, organizationId, authorization, {url,publishableKey}, fetcher=fetch) {
 const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
 if(!user || typeof user.id!=='string' || !uuid.test(user.id) || typeof organizationId!=='string' || !uuid.test(organizationId) || typeof authorization!=='string' || !/^Bearer [A-Za-z0-9._~-]+$/.test(authorization)) return null;
 const base=new URL(url);
 if(base.protocol!=='https:' || base.username || base.password || !publishableKey) throw Error('Invalid backend configuration');
 const endpoint=new URL('/rest/v1/gestoria_memberships',base);
 endpoint.searchParams.set('select','role,user_id,organization_id');
 endpoint.searchParams.set('user_id','eq.'+user.id);
 endpoint.searchParams.set('organization_id','eq.'+organizationId);
 const res=await fetcher(endpoint,{headers:{apikey:publishableKey,Authorization:authorization},redirect:'error',signal:AbortSignal.timeout(5000),cache:'no-store'});
 if(res.status===401 || res.status===403) return null;
 if(!res.ok) throw Error('Membership lookup unavailable');
 const rows=await res.json();
 if(!Array.isArray(rows)||rows.length!==1) return null;
 const row=rows[0];
 return row.user_id===user.id && row.organization_id===organizationId && ['employer','worker'].includes(row.role)?row.role:null;
}
// Recheck membership transactionally for writes. This helper grants no write access.
