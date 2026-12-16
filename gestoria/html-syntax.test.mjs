import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
for(const file of ['index.html','preview.html','self-employed.html','payroll-preview.html']){
 test(file+' inline scripts parse',()=>{
 const html=readFileSync(new URL(file,import.meta.url),'utf8');
 const dir=mkdtempSync(join(tmpdir(),'gestoria-'));
 try{let i=0;for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
 if(/\bsrc\s*=/.test(m[1]))continue;
 const path=join(dir, String(i++)+(/type=["']module["']/.test(m[1])?'.mjs':'.js'));
 writeFileSync(path,m[2]);const result=spawnSync(process.execPath,['--check',path],{encoding:'utf8'});assert.equal(result.status,0,result.stderr);
 }}finally{rmSync(dir,{recursive:true,force:true});}
 });
}
