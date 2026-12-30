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

test('protected metadata, comments, scalar fields and escaped member identities',()=>{
  for(const [path,text] of [
    ['tr.json','\ufeff{\r\n  "0":"Aç", "a.b":"Aç", "a":{"b":"Aç"}, "arr":["Aç",9,true]\r\n}'],
    ['tr.jsonc','{/*keep*/"title":"Aç","x":"Aç",}'],
    ['tr.json5',"{/*keep*/title:'Aç',x:'Aç',}"],
    ['tr.arb','{"@@locale":"tr","title":"Aç","@title":{"description":"note","placeholders":{"name":{}}}}'],
    ['tr.php',String.raw`<?php /*keep*/ return array('ui'=>['title'=>'Aç','path'=>'a\\b'], 2=>'Aç');`],
    ['tr.strings','/*keep*/ "k" = "Aç";'],
    ['tr.yaml','"open.action": Aç # keep\nitems:\n  - Merhaba!\n']
  ]){
    const file={path,text}
    const data=read(file)
    assert.deepEqual(data.warnings,[],path)
    const row=data.rows.find(r=>r.cells.get('tr')?.value==='Aç')
    assert.ok(row,path)
    const changed=preview(file,[edit(row,'Yeni')])
    assert.equal(changed.text,text.replace('Aç',path==='tr.yaml'?'"Yeni"':'Yeni'),path)
  }
})

test('PO plural forms, comments and obsolete records',()=>{
  const text='#: menu:1\n#, fuzzy\nmsgctxt "menu"\nmsgid "One"\nmsgid_plural "Many"\nmsgstr[0] "Bir"\nmsgstr[1] ""\n"Çok"\n" tane"\n\n#~ msgid "old"\n#~ msgstr "Eski"\n'
  const file={path:'tr.po',text}
  const data=read(file)
  assert.equal(data.rows.length,2)
  const cell=data.rows[1].cells.get('tr')
  assert.equal(cell.value,'Çok tane')
  assert.deepEqual(cell.po.references,['menu:1'])
  assert.ok(cell.po.flags.includes('fuzzy'))
  assert.equal(cell.po.context,'menu')
  assert.equal(cell.po.plural,'Many')
  const out=preview(file,[edit(data.rows[1],'Birçok')])
  assert.ok(out.text.includes('#~ msgstr "Eski"'))
  assert.equal(read({...file,text:out.text}).rows[1].cells.get('tr').value,'Birçok')
})

test('reject malformed and executable inputs without partial results',()=>{
  for(const [path,text] of [
    ['tr.json','['.repeat(90)+'"bad"'+']'.repeat(90)],
    ['tr.json','{"bad":]'],['tr.jsonc','{"a":"1","a":"2"}'],
    ['tr.php',"<?php return ['a'=>include 'other.php'];"],
    ['tr.php',"<?php return ['a'=>'x'.'y'];"],
    ['tr.yaml','a: x\na: y'],['tr.yaml','x: &x *x'],['tr.yaml','x: !unsafe string'],
    ['tr.csv','Key,tr,en\na,A,B\nb,incomplete'],
    ['tr.tsv','Key\ttr\ttr\na\tA\tB']
  ]){
    const data=read({path,text})
    assert.ok(data.warnings.length,path+' '+text)
    assert.equal(data.rows.length,0)
  }
})

test('policy gates and empty report totals',()=>{
  for(const [a,b,policy,expected] of [
    ['Open','Aç',{terms:[{source:'en',target:'tr',term:'Open',value:'Açın'}]},'Terminology'],
    ['Open',' Aç',{rules:{preserveWhitespace:true}},'Whitespace'],
    ['Open.','Aç',{rules:{checkPunctuation:true}},'Punctuation'],
    ['Open','Aç',{rules:{forbidden:'Aç'}},'Forbidden term'],
    ['Open','😀ş',{maxLength:1},'Length limit']
  ])assert.equal(evaluate(a,b,'en','tr',policy),expected)
  for(const target of ['','tr']){
    const result=summarize([],'en',target,[],()=>false)
    for(const key of ['completion','coverage','reviewRate','reviewedMemoryMatch'])assert.equal(result[key],null)
  }
})

test('malformed saved exceptions cannot reach the settings view',()=>{
  const data=read(load('tr.json'))
  for(const key of ['invalid','[]','[123]','["[]"]'])
    assert.throws(()=>savedWorkspace(JSON.stringify({terms:[],ignored:{[key]:'reason'}}),data))
})
test('JSON5 keeps apostrophes, backslashes and the existing quote style',()=>{
  const file={path:'tr.json5',text:"{title:'Aç'}"}
  const value="Aç'ın \\ yolu"
  const out=preview(file,[edit(read(file).rows[0],value)])
  assert.ok(out.text.startsWith("{title:'"))
  assert.equal(read({...file,text:out.text}).rows[0].cells.get('tr').value,value)
})

test('structural JSON updates handle shared parents, punctuation, numeric keys and array gaps',()=>{
  const file={path:'tr.json',text:'\ufeff{"0":"Bir","arr":[],"x":"Koru"}'}
  const source={path:'en.json',text:'{"0":"One","arr":["First"],"menu":{"a":"A","b":"B"},"new":"New"}'}
  const rows=read(source,file).rows
  const edits=rows.filter(r=>r.cells.has('en')).map(r=>edit(r,'new '+r.key))
  const result=preview(file,edits)
  assert.equal(result.patches.length,5)
  assert.deepEqual(JSON.parse(result.text.slice(1)),{'0':'new 0',arr:['new arr[0]'],menu:{a:'new menu.a',b:'new menu.b'},new:'new new',x:'Koru'})
  for(const key of ['arr[2]','x.nested','new..child','0'])assert.throws(()=>structural(file.text,key,'add','bad'))
  for(const key of ['first','middle','last']){
    const text='{"first":"a","middle":"b","last":"c"}'
    for(const action of ['delete','rename']){
      const p=structural(text,key,action,'renamed')
      const changed=JSON.parse(text.slice(0,p.start)+p.next+text.slice(p.end))
      assert.ok(!Object.hasOwn(changed,key))
      assert.equal(Object.keys(changed).length,action==='delete'?2:3)
    }
  }
})

test('rename refuses identical and sibling names but allows another group',()=>{
  const text='{"a":"1","b":"2","c":{"a":"3"}}'
  for(const name of ['a','b','c'])assert.throws(()=>structural(text,'a','rename',name))
  assert.equal(structural(text,'c.a','rename','b').next,'"b"')
  const only='{"x":"X"}'
  const p=structural(only,'x','delete','')
  assert.equal(only.slice(0,p.start)+only.slice(p.end),'{}')
})
