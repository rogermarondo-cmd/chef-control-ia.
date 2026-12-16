// UI routing only. Backend must independently authorize every request.
// Input memberships and employments must come from authenticated, RLS-filtered queries.
export function portalChoices(user, memberships = [], employments = []) {
 if (!user?.id || !user.email_confirmed_at) return [];
 const choices = [{kind:'personal', path:'/personal.html'}];
 for (const m of memberships) {
  if (m.user_id !== user.id || m.active !== true || !['owner','payroll_manager'].includes(m.role)) continue;
  if (!m.organization_id) continue;
  choices.push({kind:'employer', organizationId:m.organization_id,path:'/employer.html'});
 }
 for (const e of employments) {
  if (e.worker_user_id !== user.id || !e.id || !e.organization_id) continue;
  choices.push({kind:'worker',employmentId:e.id,organizationId:e.organization_id,path:'/worker.html'});
 }
 return choices;
}
export function initialDestination(choices) {
 return choices.length === 0 ? '/access-preview.html' : choices.length === 1 ? choices[0].path : '/portal-selector.html';
}
// Target pages and server authorization are not implemented by this module.
// Never infer privileged roles from editable user metadata or URL parameters.
