import {requireUser,HttpError,errorResponse} from './auth.mjs';
export async function organizations(request,supabase) {
 try {
  const user=await requireUser(request,supabase);
  if(request.method==='GET'){
   const {data,error}=await supabase.from('gestoria_organizations').select('id,name').eq('owner_id',user.id).order('name').limit(100);
   if(error) throw new HttpError(503,'Organization lookup unavailable');
   return Response.json({organizations:data},{headers:{'Cache-Control':'no-store'}});
  }
  if(request.method!=='POST') return new Response(null,{status:405,headers:{Allow:'GET, POST'}});
  if(!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) throw new HttpError(415,'JSON required');
  const raw=await request.text();
  if(raw.length>4096) throw new HttpError(413,'Request too large');
  let body; try{body=JSON.parse(raw)}catch{throw new HttpError(400,'Invalid JSON')}
  const name=typeof body?.name==='string'?body.name.trim():'';
  if(name.length<2||name.length>160||/[\u0000-\u001f]/.test(name)) throw new HttpError(400,'Invalid organization name');
  const {data,error}=await supabase.from('gestoria_organizations').insert({name,owner_id:user.id}).select('id,name').single();
  if(error) throw new HttpError(503,'Organization creation unavailable');
  return Response.json({organization:data},{status:201,headers:{'Cache-Control':'no-store'}});
 }catch(error){return errorResponse(error)}
}
// Mount behind request size limits, rate limiting and server-only Supabase client.
// This creates an internal workspace, not a legally incorporated company.
