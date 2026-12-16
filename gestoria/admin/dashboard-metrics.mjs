// Pure aggregation of server-authorized records; never expose this as a public endpoint.
export function dashboardMetrics({authorized,accounts,subscriptions,payments,asOf}){
 if(authorized!==true)throw new Error('Admin authorization required');
 if(!Array.isArray(accounts)||!Array.isArray(subscriptions)||!Array.isArray(payments)||typeof asOf!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(asOf))throw new Error('Invalid inputs');
 const date=new Date(asOf+'T00:00:00Z');if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==asOf)throw new Error('Invalid date');
 const ids=new Set();let verified=0;
 for(const a of accounts){if(typeof a.id!=='string'||!a.id||ids.has(a.id))throw new Error('Invalid account');ids.add(a.id);if(a.emailVerified===true)verified++;}
 const active=new Set();for(const s of subscriptions){if(!ids.has(s.accountId))throw new Error('Unknown account');if(s.status==='active'&&s.paidThrough>=asOf)active.add(s.accountId);}
 const seen=new Set();let netCollected=0;
 for(const p of payments){if(typeof p.id!=='string'||!p.id||seen.has(p.id)||!Number.isSafeInteger(p.amountCents)||p.currency!=='EUR'||!ids.has(p.accountId))throw new Error('Invalid payment');seen.add(p.id);if(p.status==='settled')netCollected+=p.amountCents;}
 if(!Number.isSafeInteger(netCollected))throw new Error('Overflow');
 return {registered:ids.size,verified,activePaidAccounts:active.size,netCollectedCents:netCollected};
}
// Authorization flag must be derived from authenticated server-side role, never client input.
// Payments must be verified, scoped to the reporting period, and refunds represented as negative entries.
// No personal identifiers returned. No payment provider integration included.
