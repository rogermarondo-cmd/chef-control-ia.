import {test} from 'node:test';import assert from 'node:assert/strict';import {summarizeReviewedDeductions as sum} from './deduction-review.mjs';
const req={year:2026,jurisdiction:'ES-CT'},item={id:'synthetic',...req,status:'reviewed',amountCents:10000,source:'test fixture'};
test('reviewed amount',()=>assert.equal(sum([item],req).reviewedTotalCents,10000));
test('pending not applied',()=>assert.deepEqual(sum([{...item,status:'draft'}],req),{reviewedTotalCents:0,pending:['synthetic']}));
test('wrong year excluded',()=>assert.equal(sum([{...item,year:2025}],req).reviewedTotalCents,0));
test('duplicate rejected',()=>assert.throws(()=>sum([item,item],req)));
