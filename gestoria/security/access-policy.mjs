// Server-only policy helper. Identity and memberships must come from verified server records.
export function canAccess({identity,resource,action,memberships=[]}){
 if(!identity||identity.emailVerified!==true||typeof identity.id!=='string'||!identity.id||!resource)return false;
 if(resource.kind==='own_profile')return resource.userId===identity.id&&['read','update'].includes(action);
 if(resource.kind==='admin_metrics')return identity.platformRole==='admin'&&action==='read'&&identity.mfaVerified===true;
 if(!Array.isArray(memberships)||typeof resource.organizationId!=='string'||!resource.organizationId)return false;
 const active=memberships.filter(m=>m.userId===identity.id&&m.organizationId===resource.organizationId&&m.status==='active');
 if(resource.kind==='worker_document'){
 if(action==='read'&&resource.workerUserId===identity.id&&active.some(m=>m.role==='worker'&&m.employmentId===resource.employmentId))return true;
 return ['read','publish'].includes(action)&&active.some(m=>['owner','payroll_manager'].includes(m.role));
 }
 if(resource.kind==='organization_accounting')return ['read','write'].includes(action)&&active.some(m=>['owner','accountant'].includes(m.role));
 return false;
}
// Never accept identity, role, memberships or resource ownership from client claims.
// Verified email, password reset and MFA must be enforced by the authentication provider.
// Historical employment document access requires a separately reviewed policy.
