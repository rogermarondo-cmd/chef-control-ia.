// Draft integration module for Supabase v2. Requires migrations 001-003.
// The gestoria schema must be explicitly exposed after security tests.
// UI routing is not authorization; database RLS remains authoritative.
export async function discoverPortals(client){
 const {data:{user},error}=await client.auth.getUser();
 if(error||!user?.email_confirmed_at)return {authenticated:false,portals:[]};
 const db=client.schema('gestoria');
 const [members,relationships,organizations]=await Promise.all([
  db.from('memberships').select('organization_id,role').eq('user_id',user.id),
  db.from('employment_relationships').select('id,organization_id,status').eq('worker_user_id',user.id),
  db.from('organizations').select('id,name,kind')
 ]);
 if([members,relationships,organizations].some(r=>r.error))throw new Error('PORTAL_ACCESS_UNAVAILABLE');
 const orgs=new Map(organizations.data.map(o=>[o.id,o]));
 const portals=[{kind:'particular',id:'personal',labelKey:'personal'}];
 for(const m of members.data){
  const o=orgs.get(m.organization_id);
  if(o&&['owner','payroll'].includes(m.role))portals.push({kind:o.kind,id:o.id,name:o.name,role:m.role});
 }
 for(const r of relationships.data){
  const o=orgs.get(r.organization_id);
  if(o)portals.push({kind:'worker',id:r.id,name:o.name,status:r.status});
 }
 return {authenticated:true,portals};
}
export async function listWorkerPayroll(client,relationshipId){
 const {data:{user},error}=await client.auth.getUser();
 if(error||!user?.email_confirmed_at)throw new Error('AUTH_REQUIRED');
 const db=client.schema('gestoria');
 const relationship=await db.from('employment_relationships').select('id').eq('id',relationshipId).eq('worker_user_id',user.id).maybeSingle();
 if(relationship.error||!relationship.data)throw new Error('ACCESS_DENIED');
 const result=await db.from('payroll_documents').select('id,period,version').eq('relationship_id',relationshipId).eq('status','published').order('period',{ascending:false});
 if(result.error)throw new Error('DOCUMENTS_UNAVAILABLE');
 return result.data;
}
// No local persistence of payroll or identity data. Clear UI on auth change.
// Test multiple roles, former workers, cross-tenant IDs, revoked memberships,
// unverified users and backend errors before integrating into the live UI.
