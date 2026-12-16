import {test} from 'node:test';
import assert from 'node:assert/strict';
import {simulateWorkingTime as calc} from './working-time.mjs';
const input={fullTimeMonthlyCents:180000,weeklyMinutes:1800,fullTimeWeeklyMinutes:2400,annualExtraPayCents:360000};
test('part time salary',()=>{const r=calc(input);assert.equal(r.monthlyBaseCents,135000);assert.equal(r.annualGrossCents,1890000)});
test('prorated extra pay',()=>{const r=calc({...input,prorate:true});assert.equal(r.monthlyGrossCents,157500)});
test('rounding reconciliation',()=>{const r=calc({...input,annualExtraPayCents:100,prorate:true});assert.equal(r.monthlyExtraCents*12+r.annualRoundingAdjustmentCents,r.extraAnnualCents)});
test('invalid hours rejected',()=>assert.throws(()=>calc({...input,weeklyMinutes:2500}),RangeError));
