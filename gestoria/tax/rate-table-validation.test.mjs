import {test} from 'node:test';import assert from 'node:assert/strict';import {reviewedTable} from './rate-table-validation.mjs';
const table={year:2026,jurisdiction:'ES-common',status:'reviewed',source:'https://www.boe.es/',reviewedOn:'2026-12-16',brackets:[{upper:null,rateBps:1000}]};const req={year:2026,jurisdiction:'ES-common'};
test('synthetic reviewed metadata',()=>assert.deepEqual(reviewedTable(table,req),table.brackets));
test('reject stale year',()=>assert.throws(()=>reviewedTable({...table,year:2025},req)));
test('reject wrong territory',()=>assert.throws(()=>reviewedTable({...table,jurisdiction:'other'},req)));
test('reject unreviewed',()=>assert.throws(()=>reviewedTable({...table,status:'draft'},req)));
test('reject unapproved source',()=>assert.throws(()=>reviewedTable({...table,source:'https://example.com'},req)));
