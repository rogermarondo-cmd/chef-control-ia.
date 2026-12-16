// Draft routing only; no tax calculation or personal data transmission.
const base='https://sede.agenciatributaria.gob.es/Sede/';
export function withholdingReference({date,regime}){
 if(regime!=='common')return {supported:false,reason:'FORAL_OR_UNKNOWN_REGIME'};
 if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)throw new Error('INVALID_DATE');
 if(date>='2026-01-01'&&date<'2026-09-10')return {supported:true,version:'2026-01-01',url:base+'ayuda/descarga-programas-ayuda/retenciones/ejercicio-2026.html',automatic:false};
 if(date>='2026-09-10'&&date<'2027-01-01')return {supported:true,version:'2026-09-10',url:base+'ayuda/descarga-programas-ayuda/retenciones/ejercicio-2026/ejercicio-2026__.html',automatic:false};
 if(date>='2027-01-01'&&date<'2028-01-01')return {supported:true,version:'2027',url:base+'Retenciones.shtml',automatic:false};
 return {supported:false,reason:'UNVERIFIED_YEAR'};
}
export const model145=base+'procedimientos/G603.shtml';
// Next: implement server-side XML schema mapping and official service integration,
// compare synthetic fixtures against AEAT, handle regularization and errors.
// Determine competent tax authority independently of language or residence alone.
// Minimize personal data; no logs of family/disability details; no client secrets.
