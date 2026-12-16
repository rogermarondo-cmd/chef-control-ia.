// Metadata validation only; server authorization and actual PDF inspection are mandatory.
export function validateDocumentMetadata(input){
 const {employmentId,documentType,year,month,sizeBytes,mimeType}=input??{};
 if(typeof employmentId!=='string'||! /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(employmentId))throw Error('Invalid employment');
 if(!['payroll','contract','contract_addendum','withholding_certificate'].includes(documentType))throw Error('Invalid document type');
 if(!Number.isInteger(year)||year<1900||year>2100)throw Error('Invalid year');
 if(documentType==='payroll'&&(!Number.isInteger(month)||month<1||month>12))throw Error('Invalid payroll month');
 if(documentType!=='payroll'&&month!=null)throw Error('Unexpected month');
 if(mimeType!=='application/pdf'||!Number.isSafeInteger(sizeBytes)||sizeBytes<1||sizeBytes>10*1024*1024)throw Error('Invalid PDF metadata');
 return {employmentId,documentType,year,month:month??null,sizeBytes,mimeType};
}
