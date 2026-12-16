import {test} from 'node:test';import assert from 'node:assert/strict';import {validateDocumentMetadata as v} from './document-metadata.mjs';
const a={employmentId:'12345678-1234-1234-1234-123456789abc',documentType:'payroll',year:2026,month:12,sizeBytes:1000,mimeType:'application/pdf'};
test('valid payroll metadata',()=>assert.deepEqual(v(a),a));
test('invalid month',()=>assert.throws(()=>v({...a,month:13})));
test('oversize rejected',()=>assert.throws(()=>v({...a,sizeBytes:11*1024*1024})));
test('non PDF rejected',()=>assert.throws(()=>v({...a,mimeType:'text/html'})));
