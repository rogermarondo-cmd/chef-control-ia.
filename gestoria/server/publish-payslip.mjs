import {randomUUID} from 'node:crypto';
import {requireUser,requireOrganizationOwner,HttpError,errorResponse} from './auth.mjs';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export async function publishPayslip(request,supabase,{validatePdf}){
 try{
  if(request.method!=='POST') throw new HttpError(405,'POST required');
  const user=await requireUser(request,supabase);
  const form=await request.formData();
  const org=await requireOrganizationOwner(supabase,user,form.get('organizationId'));
  const worker=form.get('workerId'), period=form.get('period'), file=form.get('file');
  if(typeof worker!=='string'||!uuid.test(worker)||typeof period!=='string'||!/^\d{4}-(0[1-9]|1[0-2])-01$/.test(period)) throw new HttpError(400,'Invalid worker or period');
  if(!file||typeof file.arrayBuffer!=='function'||file.size<5||file.size>10485760||file.type!=='application/pdf') throw new HttpError(400,'Invalid PDF');
  const {data:membership,error:lookupError}=await supabase.from('gestoria_workers').select('id').eq('id',worker).eq('organization_id',org).maybeSingle();
  if(lookupError) throw new HttpError(503,'Worker lookup unavailable');
  if(!membership) throw new HttpError(403,'Access denied');
  const bytes=new Uint8Array(await file.arrayBuffer());
  if(new TextDecoder().decode(bytes.slice(0,5))!=='%PDF-'||typeof validatePdf!=='function'||await validatePdf(bytes)!==true) throw new HttpError(400,'PDF validation failed');
  const path=org+'/'+worker+'/'+randomUUID()+'.pdf';
  const bucket=supabase.storage.from('gestoria-payslips');
  const upload=await bucket.upload(path,bytes,{contentType:'application/pdf',upsert:false});
  if(upload.error) throw new HttpError(503,'Upload unavailable');
  const {data,error}=await supabase.from('gestoria_payslips').insert({worker_id:worker,period,storage_path:path}).select('id,period').single();
  if(error){
   // Best effort cleanup; production requires orphan reconciliation.
   await bucket.remove([path]);
   throw new HttpError(error.code==='23505'?409:503,'Publication unavailable');
  }
  return Response.json({payslip:data},{status:201,headers:{'Cache-Control':'no-store'}});
 }catch(error){return errorResponse(error)}
}
// Mount with hard multipart request limits before parsing, rate limits,
// malware/PDF validation, employer confirmation and audit logging.
// Do not use real payroll data until end-to-end authorization tests pass.
