// Internal reconciliation only, not official filing. Common tax regime.
export function summarizeEmploymentPayments(rows,year,quarter=null){
 if(!Number.isInteger(year)||year<2026||quarter!==null&&![1,2,3,4].includes(quarter))throw Error('INVALID_PERIOD');
 const seen=new Set(),people=new Map();
 for(const r of rows){
 if(r.regime!=='common'||r.kind!=='cash_employment'||r.status!=='approved')throw Error('UNSUPPORTED_PAYMENT');
 if(!r.id||!r.workerId||seen.has(r.id))throw Error('INVALID_OR_DUPLICATE_PAYMENT');
 seen.add(r.id);
 if(!/^\d{4}-\d{2}-\d{2}$/.test(r.paidOn)||!Number.isFinite(Date.parse(r.paidOn))||new Date(r.paidOn).toISOString().slice(0,10)!==r.paidOn)throw Error('INVALID_DATE');
 if(![r.grossCents,r.withheldCents].every(x=>Number.isSafeInteger(x)&&x>=0)||r.withheldCents>r.grossCents)throw Error('INVALID_AMOUNT');
 if(Number(r.paidOn.slice(0,4))!==year||quarter!==null&&Math.ceil(Number(r.paidOn.slice(5,7))/3)!==quarter)continue;
 const p=people.get(r.workerId)||{grossCents:0,withheldCents:0};
 p.grossCents+=r.grossCents;p.withheldCents+=r.withheldCents;
 if(!Number.isSafeInteger(p.grossCents)||!Number.isSafeInteger(p.withheldCents))throw Error('OVERFLOW');
 people.set(r.workerId,p);
 }
 const totals=[...people.values()].reduce((a,p)=>({grossCents:a.grossCents+p.grossCents,withheldCents:a.withheldCents+p.withheldCents}),{grossCents:0,withheldCents:0});
 if(!Object.values(totals).every(Number.isSafeInteger))throw Error('OVERFLOW');
 return {draft:true,year,quarter,recipientCount:people.size,...totals};
}
export const references={
 model145:'https://sede.agenciatributaria.gob.es/Sede/procedimientos/G603.shtml',
 obligations:'https://sede.agenciatributaria.gob.es/Sede/irpf/retenciones-ingresos-cuenta-pagos-fraccionados/retenciones-ingresos-cuenta/obligaciones-retenedor.html',
 annual2026Deadline:'2027-02-01'
};
// Model 145 is delivered to payer, not filed with AEAT.
// Model 111 general quarterly deadline: first 20 calendar days of next quarter,
// subject to business-day adjustments and earlier direct debit deadlines.
// Model 190 includes additional categories and exempt income: this summary is incomplete.
// No automatic submission, no personal data persistence, no foral regime support.
