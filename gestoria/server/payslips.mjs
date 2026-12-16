import {requireUser,HttpError,errorResponse} from './auth.mjs';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// userClientFor must return an RLS-enforced client using the validated user's
// bearer token and public project key, never the service-role key.
export async function listPayslips(request,serverClient,userClientFor){
 try{
  if(request.method!=='GET') throw new HttpError(405,'GET required');
  await requireUser(request,serverClient);
  const client=await userClientFor(request);
  const {data,error}=await client.from('gestoria_payslips').select('id,worker_id,period').order('period',{ascending:false}).limit(100);
  if(error) throw new HttpError(503,'Payslips unavailable');
  return Response.json({payslips:data},{headers:{'Cache-Control':'no-store'}});
 }catch(error){return errorResponse(error)}
}
export async function downloadPayslip(request,serverClient,userClientFor,id){
 try{
  if(request.method!=='GET') throw new HttpError(405,'GET required');
  await requireUser(request,serverClient);
  if(!uuid.test(id||'')) throw new HttpError(400,'Invalid document');
  const client=await userClientFor(request);
  const {data,error}=await client.from('gestoria_payslips').select('storage_path').eq('id',id).maybeSingle();
  if(error) throw new HttpError(503,'Document unavailable');
  if(!data) throw new HttpError(404,'Document not found');
  const result=await client.storage.from('gestoria-payslips').download(data.storage_path);
  if(result.error||!result.data) throw new HttpError(404,'Document not found');
  return new Response(result.data,{headers:{'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="nomina.pdf"','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
 }catch(error){return errorResponse(error)}
}
// Requires deployed RLS policies and tested user-scoped client factory.
// Upload and publication require separate PDF validation and approval workflow.
