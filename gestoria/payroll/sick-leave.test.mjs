import {test} from 'node:test';
import assert from 'node:assert/strict';
import {estimateSickLeave as calc} from './sick-leave.mjs';
const rules={status:'reviewed',bands:[{from:1,to:3,basisPoints:0},{from:4,to:20,basisPoints:6000},{from:21,to:730,basisPoints:7500}]};
const input={dailyBaseCents:6000,lastDay:30,rules};
test('synthetic thirty day benefit',()=>assert.equal(calc(input).totalCents,106200));
test('continuation preserves episode day',()=>assert.equal(calc({...input,firstDay:21}).totalCents,45000));
test('unreviewed rules rejected',()=>assert.throws(()=>calc({...input,rules:{...rules,status:'draft'}})));
test('overlapping bands rejected',()=>assert.throws(()=>calc({...input,rules:{...rules,bands:[...rules.bands,{from:1,to:3,basisPoints:0}]}})));
