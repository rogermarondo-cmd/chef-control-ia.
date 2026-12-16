// Server-only module for Node.js. Inject a configured Supabase server client.
// Never expose the service-role key to browser code.
export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export async function requireUser(request, supabase) {
  const header = request.headers.get('authorization') || '';
  const match = /^Bearer ([^\s]+)$/i.exec(header);
  if (!match) throw new HttpError(401, 'Authentication required');
  const {data,error} = await supabase.auth.getUser(match[1]);
  if (error || !data?.user?.id) throw new HttpError(401, 'Invalid session');
  if (!data.user.email_confirmed_at) throw new HttpError(403, 'Verified email required');
  return data.user;
}
export async function requireOrganizationOwner(supabase, user, organizationId) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(organizationId || '')) throw new HttpError(400,'Invalid organization');
  const {data,error} = await supabase.from('gestoria_organizations').select('id').eq('id',organizationId).eq('owner_id',user.id).maybeSingle();
  if (error) throw new HttpError(503,'Authorization unavailable');
  if (!data) throw new HttpError(403,'Access denied');
  return data.id;
}
export function errorResponse(error) {
  const status = error instanceof HttpError ? error.status : 500;
  return Response.json({error:status===500?'Internal server error':error.message},{status,headers:{'Cache-Control':'no-store'}});
}
// Call requireUser before every protected route and verify ownership before
// each privileged operation. These helpers do not themselves expose routes.
