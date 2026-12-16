// Server-side entitlement helper; does not replace organization authorization.
const paidFeatures={autonomo:['accounting','tax_estimates','invoicing','payroll'],empresa:['accounting','tax_estimates','invoicing','payroll','team_calendar'],particular:['personal_tax']};
export function hasEntitlement({identity,feature,subscription,asOf,workerAccessVerified=false}){
 if(!identity||identity.emailVerified!==true||typeof identity.id!=='string'||!identity.id)return false;
 if(feature==='worker_portal')return workerAccessVerified===true;
 if(feature==='public_guides')return true;
 if(typeof asOf!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(asOf))return false;
 if(!subscription||subscription.accountId!==identity.id||subscription.providerVerified!==true||subscription.status!=='active'||typeof subscription.paidThrough!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(subscription.paidThrough)||subscription.paidThrough<asOf)return false;
 return Object.hasOwn(paidFeatures,subscription.plan)&&paidFeatures[subscription.plan].includes(feature);
}
// Draft plan names and features; pricing intentionally unset.
// Provider verification and worker authorization must be derived from trusted server records.
// Billing webhooks, cancellation, refunds, organization seats and grace periods remain unimplemented.
