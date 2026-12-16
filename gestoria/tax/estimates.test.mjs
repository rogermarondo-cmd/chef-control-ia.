import test from 'node:test';
import assert from 'node:assert/strict';
import {estimateVat} from './vat-estimate.mjs';
import {estimateIncome} from './income-estimate.mjs';
import {estimateContribution} from './self-employed-contributions.mjs';
test('VAT payable after credit',()=>assert.equal(estimateVat({outputVat:21000,inputDeductibleVat:10000,previousCredit:3000}).payable,8000));
test('VAT negative balance carries credit',()=>assert.equal(estimateVat({outputVat:1000,inputDeductibleVat:3000}).remainingCredit,2000));
test('income estimate deducts prior payments',()=>assert.equal(estimateIncome({income:100000,deductibleExpenses:40000,rate:2000,priorPayments:2000}).estimatedPayment,10000));
test('income loss yields zero payment',()=>assert.equal(estimateIncome({income:100,deductibleExpenses:200,rate:2000}).estimatedPayment,0));
const sample={adjustedMonthlyIncome:150000,base:100000,year:2027,rate:3000,table:{year:2027,reviewed:true,source:'https://www.boe.es/',brackets:[{lower:null,upper:null,minBase:90000,maxBase:200000}]}};
// Synthetic fixture only, not a reviewed statutory table.
test('contribution arithmetic',()=>assert.equal(estimateContribution(sample).annualEstimate,360000));
test('out of range base rejected',()=>assert.throws(()=>estimateContribution({...sample,base:80000})));
test('wrong year rejected',()=>assert.throws(()=>estimateContribution({...sample,year:2026})));
