// Pure workflow; call only from an authenticated server after verifying actor identity.
export function referralTransition(record, event, actor) {
 if (!record || !event || !actor || !actor.id) throw new Error('Invalid request');
 const owner = actor.id === record.ownerId;
 const lawyer = actor.id === record.lawyerId && actor.verifiedLawyer === true;
 const next = {...record};
 switch(event.type) {
 case 'request':
  if (!owner || record.status !== 'draft') throw new Error('Forbidden');
  next.status='conflict_pending'; break;
 case 'clear_conflict':
  if (!lawyer || record.status !== 'conflict_pending' || event.confirmed !== true) throw new Error('Forbidden');
  next.status='consent_pending'; break;
 case 'consent':
  if (!owner || record.status !== 'consent_pending' || event.confirmed !== true) throw new Error('Forbidden');
  next.status='quote_pending'; break;
 case 'quote':
  if (!lawyer || record.status !== 'quote_pending' || !Number.isSafeInteger(event.amountCents) || event.amountCents < 0 || !String(event.scope || '').trim()) throw new Error('Invalid quote');
  next.quote={amountCents:event.amountCents,scope:String(event.scope)}; next.status='quote_ready'; break;
 case 'accept':
  if (!owner || record.status !== 'quote_ready') throw new Error('Forbidden');
  next.status='accepted'; break;
 case 'withdraw':
  if (!owner || !['draft','conflict_pending','consent_pending','quote_pending','quote_ready'].includes(record.status)) throw new Error('Forbidden');
  next.status='withdrawn'; break;
 default: throw new Error('Unknown event');
 }
 return next;
}
export function canShareCase(record,actor) {
 return !!record && !!actor && !!actor.id && actor.id===record.lawyerId && actor.verifiedLawyer===true && ['quote_pending','quote_ready','accepted'].includes(record.status);
}
