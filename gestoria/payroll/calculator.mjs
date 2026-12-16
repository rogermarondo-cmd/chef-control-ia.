// Arithmetic only: rates and contribution bases must be legally validated upstream.
// All money inputs are integer euro cents; rates are integer basis points.
export function calculatePayroll({salary, supplements=0, extras=0, employeeContributions=[], irpfBase, irpfRate, otherDeductions=0}) {
 const money=(n)=>{if(!Number.isSafeInteger(n)||n<0||n>1000000000)throw new Error('Invalid monetary amount');return n;};
 const rate=(n)=>{if(!Number.isInteger(n)||n<0||n>10000)throw new Error('Invalid rate');return n;};
 const amount=(base,r)=>Math.round(money(base)*rate(r)/10000);
 const gross=money(money(salary)+money(supplements)+money(extras));
 if(!Array.isArray(employeeContributions)||!employeeContributions.length)throw new Error('Contribution rules required');
 const contributions=employeeContributions.map(({name,base,rate:r})=>({name,amount:amount(base,r)}));
 const socialSecurity=money(contributions.reduce((sum,c)=>sum+c.amount,0));
 const irpf=amount(irpfBase,irpfRate);
 const deductions=money(socialSecurity+irpf+money(otherDeductions));
 if(deductions>gross)throw new Error('Deductions exceed gross pay');
 return {gross,contributions,socialSecurity,irpf,otherDeductions,deductions,net:gross-deductions};
}
