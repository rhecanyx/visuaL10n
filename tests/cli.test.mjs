import {test} from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'

function sandbox(t){
  const dir=mkdtempSync(join(tmpdir(),'visual10n-test-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const put=(name,text)=>writeFileSync(join(dir,name),text)
  function run(script,status,...args){
    const result=spawnSync(process.execPath,['--experimental-strip-types',resolve('scripts/'+script+'.mjs'),...args],{cwd:dir,encoding:'utf8'})
    assert.equal(result.status,status,result.stderr+result.stdout)
    return result.stdout
  }
  return {put,run,get:name=>readFileSync(join(dir,name),'utf8')}
}

test('CLI diagnostics and exit codes',t=>{
  const {put,run}=sandbox(t)
  put('en.json','{"home":{"title":"Hello {name}","save":"Save"},"home.title":"Product","items":["One","Two"],"ok":"OK"}')
  put('tr.json','{"home":{"title":"Merhaba","save":" "},"home.title":"Ürün","items":["Bir"],"ok":"OK","extra":"Fazla"}')
  const pair=['en.json','tr.json']
  const result=JSON.parse(run('validate',1,...pair))
  assert.deepEqual(result.findings.map(f=>f.status).sort(),['Empty','Extra','Missing','Placeholder mismatch','Same as source'])
  put('en.json','{"ok":"OK"}')
  put('tr.json','{"ok":"OK","extra":"Ek"}')
  run('validate',0,...pair)
  run('validate',1,...pair,'--fail-on','warning')
  run('validate',0,'report',...pair)
  put('tr.json','{"ok":"OK"}')
  run('validate',0,...pair,'--fail-on','warning')
  run('validate',1,...pair,'--fail-on','info')
  put('tr.json','{')
  run('validate',2,...pair)
  run('validate',2,'en.json')
})

test('CSV export and changed cell dry run',t=>{
  const {put,run,get}=sandbox(t)
  put('en.json','{"title":"Hello"}')
  const original='{"title":"Merhaba"}'
  put('tr.json',original)
  const pair=['en.json','tr.json']
  const matrix=run('validate',0,'export',...pair)
  put('matrix.csv',matrix.replace('Merhaba','Selam'))
  const args=['--dry-run',...pair,'matrix.csv']
  assert.equal(JSON.parse(run('import',0,...args)).changes.length,1)
  put('matrix.csv',matrix.replace('Hello','Wrong').replace('Merhaba','Selam'))
  run('import',2,...args)
  const good='Group,Key,en,tr\n{locale}.json,title,Hello,Selam'
  put('matrix.csv',good+'\n{locale}.json,title,Hello,Merhaba')
  run('import',2,...args)
  put('matrix.csv','Group,Key,en,tr,tr\n{locale}.json,title,Hello,Selam,Merhaba')
  run('import',2,...args)
  put('matrix.csv',Buffer.from('\ufeff'+good,'utf16le'))
  assert.equal(JSON.parse(run('import',0,...args)).changes.length,1)
  assert.equal(get('tr.json'),original)
})

test('offline manifest requires unique names, HTTPS and signatures',t=>{
  const {put,run,get}=sandbox(t)
  put('notes','Example')
  put('demo file','fixture')
  const args=['1.2.3','https://example.invalid/releases/','notes','darwin-aarch64=demo file']
  run('channel',1,...args)
  put('demo file.sig','synthetic')
  run('channel',1,args[0],'http://example.invalid/',...args.slice(2))
  run('channel',1,...args,args[3])
  run('channel',1,...args,'linux-x86_64=demo file')
  run('channel',0,...args)
  const original=get('latest.json')
  assert.equal(JSON.parse(original).platforms['darwin-aarch64'].url,'https://example.invalid/releases/demo%20file')
  run('channel',1,...args)
  assert.equal(get('latest.json'),original)
})
