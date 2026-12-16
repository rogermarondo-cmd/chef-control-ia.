import {test} from 'node:test';
import assert from 'node:assert/strict';
import {leaveBalance as calc} from './leave-balance.mjs';
const input={year:2026,entitlementDays:30,unit:'calendar',approved:[{start:'2026-12-14',end:'2026-12-20',kind:'vacation'}]};
test('calendar days',()=>assert.equal(calc(input).remainingDays,23));
test('working days exclude holiday',()=>assert.equal(calc({...input,unit:'working',holidays:['2026-12-16']}).usedDays,4));
test('overlap rejected',()=>assert.throws(()=>calc({...input,approved:[...input.approved,...input.approved]})));
test('other permissions do not consume vacation',()=>assert.equal(calc({...input,approved:[{...input.approved[0],kind:'permission'}]}).usedDays,0));
