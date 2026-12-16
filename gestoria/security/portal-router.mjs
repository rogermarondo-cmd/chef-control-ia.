// Navigation only; each server endpoint must enforce its own authorization.
export function portalRoutes({identity,memberships=[]}){
 if(!identity||identity.emailVerified!==true||typeof identity.id!=='string'||!identity.id)return [{id:'login',path:'./login.html',available:false}];
 const routes=[{id:'profile',available:false},{id:'personal_tax',available:false},{id:'company_formation',available:false}];
 if(!Array.isArray(memberships))throw new Error('Invalid memberships');
 const seen=new Set();
 for(const m of memberships){
 if(m.userId!==identity.id||m.status!=='active'||typeof m.organizationId!=='string'||!m.organizationId)continue;
 const kind=m.role==='worker'?'worker_portal':['owner','accountant','payroll_manager'].includes(m.role)?'business_portal':null;
 if(!kind)continue;
 const key=JSON.stringify([kind,m.organizationId]);if(seen.has(key))continue;seen.add(key);
 routes.push({id:kind,organizationId:m.organizationId,available:false});
 }
 if(identity.platformRole==='admin'&&identity.mfaVerified===true)routes.push({id:'admin',available:false});
 return routes;
}
// All routes intentionally unavailable until real authenticated pages and backend policies are connected.
