// Browser print-to-PDF preview only. Never represents an official payslip.
export function renderDraftPayslip(doc,{period,gross,employeeContribution,withholding}){
 for(const n of [gross,employeeContribution,withholding])if(!Number.isSafeInteger(n)||n<0||n>1000000000)throw new Error('Invalid amount');
 if(employeeContribution+withholding>gross)throw new Error('Invalid deductions');
 if(typeof period!=='string'||!/^\d{4}-(0[1-9]|1[0-2])$/.test(period))throw new Error('Invalid period');
 const root=doc.createElement('article');
 const add=(tag,value,parent=root)=>{const el=doc.createElement(tag);el.textContent=value;parent.append(el);return el;};
 const money=n=>(n/100).toLocaleString('ca-ES',{style:'currency',currency:'EUR'});
 add('h1','La Teva Gestoria — Esborrany de nòmina');
 add('p','SIMULACIÓ · NO VÀLID COM A JUSTIFICANT');
 add('p','Període: '+period);
 const table=doc.createElement('table');root.append(table);
 for(const [label,value] of [['Total brut',gross],['Cotització treballador',employeeContribution],['Retenció IRPF',withholding],['Total net',gross-employeeContribution-withholding]]){
 const row=doc.createElement('tr');table.append(row);add('th',label,row).scope='row';add('td',money(value),row);
 }
 add('p','Pendent de validació laboral i fiscal. No acredita cap pagament.');
 return root;
}
// Mount only inside an authorized private view; use browser print on explicit action.
// Official PDF issuance requires verified payroll records, legal format and private storage.
