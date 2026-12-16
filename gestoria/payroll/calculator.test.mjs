import test from 'node:test';
import assert from 'node:assert/strict';
import {calculatePayroll} from './calculator.mjs';
const sample={salary:220000,employeeContributions:[{name:'Example',base:220000,rate:650}],irpfBase:220000,irpfRate:1200};
test('gross, deductions and net reconcile',()=>{const r=calculatePayroll(sample);assert.equal(r.gross,220000);assert.equal(r.socialSecurity,14300);assert.equal(r.irpf,26400);assert.equal(r.net,179300);assert.equal(r.net+r.deductions,r.gross);});
test('separate contribution and tax bases',()=>{const r=calculatePayroll({...sample,supplements:10000,extras:20000,irpfBase:250000});assert.equal(r.gross,250000);assert.equal(r.irpf,30000);assert.equal(r.net,205700);});
test('reject invalid amounts and rates',()=>{for(const patch of [{salary:-1},{salary:NaN},{irpfRate:10001},{employeeContributions:[]},{otherDeductions:999999}])assert.throws(()=>calculatePayroll({...sample,...patch}));});
test('round to integer cents',()=>{const r=calculatePayroll({...sample,salary:101,employeeContributions:[{name:'Example',base:101,rate:650}],irpfBase:101,irpfRate:1200});assert.equal(r.net,82);});
