import {test} from 'node:test';import assert from 'node:assert/strict';import {progressiveTax} from './progressive-tax.mjs';
const b=[{upper:100000,rateBps:1000},{upper:null,rateBps:2000}];
test('zero base',()=>assert.equal(progressiveTax(0,b),0));
test('boundary',()=>assert.equal(progressiveTax(100000,b),10000));
test('progressive second bracket',()=>assert.equal(progressiveTax(150000,b),20000));
test('reject incomplete table',()=>assert.throws(()=>progressiveTax(150000,b.slice(0,1))));
