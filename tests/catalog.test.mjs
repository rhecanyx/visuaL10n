import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {catalog,quality,identify,csv} from '../src/catalog.ts'
import {preview} from '../src/patch.ts'
import {decodeInput,bytes} from '../src/encoding.ts'
import {evaluate} from '../src/rules.ts'
import {summarize} from '../src/report.ts'
import {matrix} from '../src/sheets.ts'
import {structural} from '../src/structure.ts'

const load=path=>({path,...decodeInput(readFileSync(new URL('fixtures/formats/'+path,import.meta.url)))})
const read=(...files)=>catalog({files,warnings:[],references:[],sources:0})
const edit=(row,value)=>({id:row.id,group:row.group,key:row.key,locale:'tr',before:row.cells.get('tr')?.value,value})

for(const paths of [...['json','jsonc','json5','php','yaml','properties','strings','arb'].map(ext=>['en.'+ext,'tr.'+ext]),
  ['messages.pot','tr.po'],['catalog.xcstrings'],['matrix.csv'],['matrix.tsv']]){
  test('round trip '+paths.join(' '),()=>{
    const files=paths.map(load),target=files.at(-1)
    const data=read(...files)
    assert.deepEqual(data.warnings,[])
    assert.deepEqual(data.locales,paths[0]==='messages.pot'?['tr','und']:['en','tr'])
    assert.ok(data.rows.length)
    const original=readFileSync(new URL('fixtures/formats/'+target.path,import.meta.url))
    assert.deepEqual(Buffer.from(bytes(target.text,target.encoding)),original)
    assert.equal(preview(target,[]).text,target.text)
    for(const row of data.rows){
      const cell=row.cells.get('tr')
      const change=edit(row,cell.value+' «Ç»')
      if(cell.readOnly){assert.throws(()=>preview(target,[change]));continue}
      const result=preview(target,[change])
      const [p]=result.patches
      assert.equal(target.text.slice(0,p.start)+p.next+target.text.slice(p.end),result.text)
      const after=read({...target,text:result.text})
      assert.deepEqual(after.warnings,[])
      assert.equal(after.rows.find(r=>r.id===row.id)?.cells.get('tr')?.value,change.value)
    }
  })
}
test('invalid inputs do not leave partial catalogs',()=>{
  for(const [path,text] of [['en.json','{"a":"1","a":"2"}'],['en.php',"<?php return ['x'=>strtoupper('a')];"],
    ['en.yaml','title: *unknown'],['en.yaml','x: !custom value'],['en.json5','{a:"a",a:"b"}'],
    ['broken.csv','Key,en,tr\na,A,B\na,C,D']]){
    const result=read({path,text})
    assert.ok(result.warnings.length,path)
    assert.equal(result.rows.length,0)
  }
  assert.throws(()=>decodeInput(Uint8Array.of(255,254,0)))
})
test('JSON insertion preserves structural identity',()=>{
  const file={path:'tr.json',text:'{"items":["Bir"],"home":{"x":"X"}}'}
  const src={path:'en.json',text:'{"items":["One","Two"],"home.title":"Title","home":{"title":"Hello"}}'}
  const rows=read(src,file).rows.filter(r=>!r.cells.has('tr'))
  const edits=rows.map(r=>edit(r,r.key))
  const output=JSON.parse(preview(file,edits).text)
  assert.equal(output.items[1],'items[1]')
  assert.equal(output['home.title'],'["home.title"]')
  assert.equal(output.home.title,'home.title')
  assert.throws(()=>structural(file.text,'items[4]','add','x'))
})
test('locale and namespace mapping',()=>{
  for(const [path,locale] of [['values-pt-rBR/strings.xml','pt-BR'],['zh-Hant.lproj/App.strings','zh-Hant'],['locales/tr/common.json','tr'],['messages_pt_BR.properties','pt-BR']])assert.equal(identify(path).language,locale)
  const data=read({path:'en.json',text:'{"home.title":"A","home":{"title":"B"}}'})
  assert.equal(data.rows.length,2)
})
test('quality rules, ICU and placeholders',()=>{
  assert.equal(quality('Hi {name}','Merhaba','tr'),'Placeholder mismatch')
  assert.equal(quality('{n, plural, one{a} other{b}}','{n, plural, one{a}}','tr'),'Missing ICU fallback')
  assert.equal(quality('{n, plural, one{a} other{b}}','{n, plural, one{c} other{d}}','tr'),'Translated')
  assert.equal(evaluate('Hello','🌱','en','tr',{maxLength:1}),'Translated')
  assert.equal(evaluate('Hello','🌱!','en','tr',{maxLength:1}),'Length limit')
  assert.equal(evaluate('Hi','Hi','en','tr',{rules:{forbidden:'Hi'}}),'Forbidden term')
})
test('report approvals and memory are distinct',()=>{
  const rows=['Translated','Translated','Empty','Placeholder mismatch'].map((status,i)=>({status,id:String(i),key:String(i),group:'g',original:'A',value:i===2?'':'B'}))
  const report=summarize(rows,'en','tr',[{source:'en',target:'tr',term:'A',value:'B',group:'g',id:'0'}],()=>false)
  assert.deepEqual([report.coverage,report.completion,report.reviewRate,report.reviewedMemoryMatch],[.75,.5,.25,.5])
  assert.equal(summarize([],'en','tr',[],()=>false).coverage,null)
})
test('matrix quoting and formula guard',()=>{
  assert.equal(matrix(csv([['Key','en','tr'],['x','Hello','a,\n"b"']]),',')[0].cells.get('tr').value,'a,\n"b"')
  const file=load('matrix.csv')
  assert.throws(()=>preview(file,[edit(read(file).rows[0],' =1')]))
})

import {historyDiff} from '../src/history.ts'
test('history keeps mapped languages and groups separate for repeated keys',()=>{
  const text='Area,Name,English,Turkish\nA,x,Open,Aç\nB,x,Start,Başla'
  const file={path:'sheet.csv',text,columns:['Group','Key','en','tr']}
  assert.equal(historyDiff(file.path,text,text.replace('Aç','Açın'),file),'sheet.csv\nA · x · tr\n− Aç\n+ Açın')
  assert.equal(historyDiff('messages.json','{"old":"A"}','{"new":"B"}'),'messages.json\nold\n− A\n+ ∅\nnew\n− ∅\n+ B')
})

import {schema} from '../src/icu.ts'
test('ICU nesting, ordinal, styles, quotes, exact numbers and invalid branches',()=>{
  const item='{count, plural, offset:1 =0 {none} one {one} other {{who, select, team {# members} other {#}}}}'
  assert.doesNotThrow(()=>schema(item,'en'))
  assert.doesNotThrow(()=>schema("{n, selectordinal, one {1} two {2} few {3} other {#}} '{skip}' {t, time, short} {d, date, long} {x, number, integer} {z, duration} {m, spellout} {k, ordinal}",'en'))
  for(const invalid of ['{a, plural, one {x}}','{a, select, other {x} other {y}}','{a, plural, =z {x} other {y}}','{d, date, }','{x, select, other {'.repeat(45)+'}}'.repeat(45)])assert.throws(()=>schema(invalid))
})
test('JSON5 literal keys, escaped characters, continuation and stale text',()=>{
  const file={path:'tr.json5',text:"{ 'a.b': 'a\\x21', a:{b:'\\u00c7'}, 'list[0]':'literal', list:['line\\\nend'], }"}
  const rows=read(file).rows
  assert.deepEqual(rows.map(row=>row.cells.get('tr').value),['a!','Ç','literal','lineend'])
  assert.equal(new Set(rows.map(r=>r.key)).size,4)
  assert.throws(()=>preview(file,[{...edit(rows[1],'Yeni'),before:'stale'}]))
  assert.match(preview(file,[edit(rows[2],'Yeni')]).text,/Yeni/)
})
test('Apple device and plural variants with equal values remain independent',()=>{
  const unit={stringUnit:{state:'translated',value:'Aç'}}
  const variants={device:{mac:unit,iphone:unit},plural:{one:unit,other:unit}}
  const file={path:'catalog.xcstrings',text:JSON.stringify({sourceLanguage:'en',strings:{Open:{localizations:{tr:{variations:variants}}},Skip:{shouldTranslate:false}}})}
  const rows=read(file).rows
  assert.equal(rows.length,4)
  const result=preview(file,[edit(rows[0],'Bir'),edit(rows[2],'İki')])
  assert.deepEqual(read({...file,text:result.text}).rows.map(r=>r.cells.get('tr').value),['Bir','Aç','İki','Aç'])
})
test('Unicode and line endings round-trip across supported byte orders',()=>{
  for(const encoding of ['utf-8','utf-16le','utf-16be'])for(const newline of ['\n','\r\n']){
    const text='\ufeff{'+newline+'"a":"😀"'+newline+'}'+newline
    const file={path:'tr.json',...decodeInput(new Uint8Array(bytes(text,encoding)))}
    const changed=preview(file,[edit(read(file).rows[0],'🟢')])
    assert.equal(decodeInput(new Uint8Array(bytes(changed.text,encoding))).text,text.replace('😀','🟢'))
  }
  for(const data of [[0xff,0xfe,0x00,0xd8],[0xfe,0xff,0xdc,0],[0xff,0x80]])assert.throws(()=>decodeInput(Uint8Array.from(data)))
})

test('JSON5 rejects bare newlines and stray slashes',()=>{
  for(const text of ["{a:'bad\nvalue'}","{a:'ok'}/"]){
    assert.ok(read({path:'tr.json5',text}).warnings.length)
  }
})

import {savedWorkspace} from '../src/savedWorkspace.ts'
test('restore checks the entire saved workspace before replacing the session',()=>{
  const data=read({path:'en.json',text:'{"x":"Open"}'},{path:'tr.json',text:'{"x":"Aç"}'})
  const draft=edit(data.rows[0],'Açın')
  const restore=value=>savedWorkspace(JSON.stringify({terms:[],...value}),data)
  assert.deepEqual(restore({changes:[draft]}).changes,[draft])
  assert.deepEqual(restore({}).changes,[])
  for(const entry of [{rules:{}},{ignored:[]},{terms:{}},{reviewed:[null]},{changes:[draft,draft]},{changes:[{...draft,before:'stale'}]},{changes:[{...draft,value:2}]}])
    assert.throws(()=>restore(entry))
})
