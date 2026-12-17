import test from 'node:test';
import assert from 'node:assert/strict';
import {calculatePayroll} from './payroll-calculation.mjs';
const line=(label,cents)=>({label,cents});
test('gross, supplements, deductions and employer cost',()=>{
 assert.deepEqual(calculatePayroll({earnings:[line('Base',180000),line('Night',10000),line('Extra',10000)],employeeDeductions:[line('IRPF',24000),line('SS',13000)],employerContributions:[line('Employer SS',64000)]}),{gross:200000,deductions:37000,net:163000,employerCharges:64000,employerCost:264000});
});
test('empty payroll',()=>assert.equal(calculatePayroll({earnings:[],employeeDeductions:[],employerContributions:[]}).net,0));
test('reject fractional cents and negative inputs',()=>{
 for(const cents of [1.5,-1,NaN,Infinity]) assert.throws(()=>calculatePayroll({earnings:[line('Base',cents)],employeeDeductions:[],employerContributions:[]}));
});
test('reject excessive deductions',()=>assert.throws(()=>calculatePayroll({earnings:[line('Base',100)],employeeDeductions:[line('Deduction',101)],employerContributions:[]})));
test('reject unsafe totals',()=>assert.throws(()=>calculatePayroll({earnings:[line('Base',Number.MAX_SAFE_INTEGER),line('Extra',1)],employeeDeductions:[],employerContributions:[]})));
test('extra pay is a separate earning line',()=>assert.equal(calculatePayroll({earnings:[line('Base',150000),line('Extra pay',150000)],employeeDeductions:[],employerContributions:[]}).gross,300000));
// Run: node --test gestoria/payroll-calculation.test.mjs
// These are arithmetic tests, not validation of Spanish payroll law.
