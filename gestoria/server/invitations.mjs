import {randomBytes,createHash} from 'node:crypto';
import {requireUser,requireOrganizationOwner,HttpError,errorResponse} from './auth.mjs';
const hash=t=>createHash('sha256').update(t).digest('hex');
async function bodyOf(request){
 if(request.method!=='POST') throw new HttpError(405,'POST required');
 const raw=await request.text();
 if(raw.length>4096) throw new HttpError(413,'Request too large');
 try{return JSON.parse(raw)}catch{throw new HttpError(400,'Invalid JSON')}
}
export async function inviteWorker(request,supabase,{sendEmail,appOrigin}){
 try{
  const user=await requireUser(request,supabase);
  const body=await bodyOf(request);
  const organizationId=await requireOrganizationOwner(supabase,user,body?.organizationId);
  const email=typeof body?.email==='string'?body.email.trim().toLowerCase():'';
  if(email.length>320||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400,'Invalid email');
  const url=new URL('/accept-invitation',appOrigin);
  if(url.protocol!=='https:') throw new HttpError(503,'Invalid application origin');
  const token=randomBytes(32).toString('hex');
  url.hash=token;
  const {data,error}=await supabase.from('gestoria_invitations').insert({organization_id:organizationId,email,token_hash:hash(token)}).select('id').single();
  if(error) throw new HttpError(503,'Invitation unavailable');
  try{await sendEmail({to:email,invitationUrl:url.toString()})}catch{
   await supabase.from('gestoria_invitations').update({revoked_at:new Date().toISOString()}).eq('id',data.id);
   throw new HttpError(503,'Invitation delivery unavailable');
  }
  return Response.json({id:data.id},{status:201,headers:{'Cache-Control':'no-store'}});
 }catch(error){return errorResponse(error)}
}
export async function acceptInvitation(request,supabase){
 try{
  const user=await requireUser(request,supabase);
  const body=await bodyOf(request);
  if(typeof body?.token!=='string'||!/^[a-f0-9]{64}$/.test(body.token)) throw new HttpError(400,'Invalid invitation');
  const {data,error}=await supabase.rpc('gestoria_accept_invitation',{p_hash:hash(body.token),p_user:user.id});
  if(error) throw new HttpError(400,'Invitation could not be accepted');
  return Response.json({workerId:data},{headers:{'Cache-Control':'no-store'}});
 }catch(error){return errorResponse(error)}
}
// Mount with strict request limits, rate limits, trusted origin configuration,
// private service client and a real email provider. Never log invitation tokens.
// Frontend must read and clear URL fragment, authenticate, then POST token.
// Delivery failure revocation is best effort; production needs reconciliation.
