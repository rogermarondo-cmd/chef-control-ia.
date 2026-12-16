// Estimate only: ordinary full-month, full-time general regime, all pay in cash,
// extras prorated, no overtime, exemptions, bonuses or special regimes.
export const source='https://www.seg-social.es/wps/portal/wss/internet/Trabajadores/CotizacionRecaudacionTrabajadores/10721/10957/583/578';
export function estimate2026({gross,group,unemploymentType,irpf,accidentRate}){
 const minima={1:1989.30,2:1649.70,3:1435.20,4:1424.40,5:1424.40,6:1424.40,7:1424.40};
 if(!Object.hasOwn(minima,group)||!Number.isFinite(gross)||gross<minima[group]||gross>5101.20)throw new Error('UNSUPPORTED_BASE');
 if(!['general','temporary'].includes(unemploymentType)||![irpf,accidentRate].every(x=>Number.isFinite(x)&&x>=0&&x<=100))throw new Error('INVALID_RATE');
 const cents=Math.round(gross*100), q=bp=>Math.round(cents*bp/10000);
 const worker={common:q(470),mei:q(15),unemployment:q(unemploymentType==='general'?155:160),training:q(10)};
 const employer={common:q(2360),mei:q(75),unemployment:q(unemploymentType==='general'?550:670),training:q(60),fogasa:q(20),accidents:q(Math.round(accidentRate*100))};
 const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
 const tax=q(Math.round(irpf*100)),net=cents-sum(worker)-tax;
 if(net<0)throw new Error('INVALID_NET');
 return {year:2026,simulation:true,grossCents:cents,worker,employer,taxCents:tax,netCents:net,employerCostCents:cents+sum(employer)};
}
// IRPF and accident rate must be supplied from applicable verified sources.
// No automatic contract classification, solidarity contribution, daily groups,
// short-contract surcharge or official payroll publication. Integration pending.
