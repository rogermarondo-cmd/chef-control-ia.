import {requireUser,requireOrganizationOwner,HttpError,errorResponse} from './auth.mjs';
export async function extractInvoice(request,supabase,{extract,validateFile}){
 try{
  if(request.method!=='POST') throw new HttpError(405,'POST required');
  const user=await requireUser(request,supabase);
  const form=await request.formData();
  await requireOrganizationOwner(supabase,user,form.get('organizationId'));
  const file=form.get('file');
  if(!file||typeof file.arrayBuffer!=='function'||file.size<1||file.size>10485760||!['application/pdf','image/jpeg','image/png'].includes(file.type)) throw new HttpError(400,'Invalid document');
  const bytes=new Uint8Array(await file.arrayBuffer());
  if(await validateFile(bytes,file.type)!==true) throw new HttpError(400,'Document validation failed');
  const result=await extract({bytes,mimeType:file.type});
  const str=(v,max)=>typeof v==='string'?v.trim().slice(0,max):null;
  const cents=v=>Number.isSafeInteger(v)&&Math.abs(v)<=100000000000?v:null;
  const draft={supplier:str(result?.supplier,200),taxId:str(result?.taxId,40),invoiceNumber:str(result?.invoiceNumber,100),date:str(result?.date,10),currency:str(result?.currency,3),baseCents:cents(result?.baseCents),vatCents:cents(result?.vatCents),withholdingCents:cents(result?.withholdingCents),totalCents:cents(result?.totalCents)};
  const warnings=[];
  if(Object.values(draft).some(v=>v===null||v==='')) warnings.push('Missing fields');
  if(draft.currency!=='EUR') warnings.push('Currency requires review');
  if([draft.baseCents,draft.vatCents,draft.withholdingCents,draft.totalCents].every(Number.isSafeInteger)&&draft.baseCents+draft.vatCents-draft.withholdingCents!==draft.totalCents) warnings.push('Totals do not reconcile');
  return Response.json({draft,warnings,requiresHumanReview:true},{headers:{'Cache-Control':'no-store'}});
 }catch(error){return errorResponse(error)}
}
// Inject approved extraction and file validation providers; no provider configured.
// Enforce hard request limits before multipart parsing, rate limits and privacy controls.
// Treat document text as untrusted data, never instructions. No automatic posting.
// Multiple VAT rates, surcharges, foreign currencies and credit notes need review.
