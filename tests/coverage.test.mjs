import {test} from 'node:test'
import assert from 'node:assert/strict'
import {alignDictionaries,catalog,identify} from '../src/catalog.ts'
import {coverage} from '../src/coverage.ts'
import {preview} from '../src/patch.ts'

function load(files){
  alignDictionaries(files)
  return catalog({files,sources:0,warnings:[],references:[]})
}
const dict=n=>JSON.stringify(Object.fromEntries(Array.from({length:n},(_,i)=>['key'+i,'Value '+i])))
test('five languages, mixed formats, changing base and adding a missing draft',()=>{
  const files=[
    {path:'en.json',text:dict(100)},
    {path:'tr.js',text:'export default '+dict(95)+';'},
    {path:'es.json',text:dict(99)},
    {path:'fr.ts',text:'export default '+dict(97)+' as const;'},
    {path:'de.json',text:'{}'}
  ]
  const data=load(files)
  assert.deepEqual(data.warnings,[])
  const {summary,gaps}=coverage(data,'en',new Map())
  assert.deepEqual(summary.map(s=>[s.locale,s.keys,s.missing]),[['en',100,0],['de',0,100],['es',99,1],['fr',97,3],['tr',95,5]])
  assert.equal(gaps.length,100)
  assert.ok(gaps[0].cells.get('fr').readOnly)
  assert.ok(gaps[0].cells.get('tr').readOnly)
  assert.equal(data.mapping.has(JSON.stringify([gaps[0].group,'tr'])),false)
  const other=coverage(data,'es',new Map()).summary
  assert.equal(other.find(x=>x.locale==='tr').missing,4)
  assert.equal(other.find(x=>x.locale==='en').extra,1)
  const {id,group,key}=gaps.at(-1)
  const draft={id,group,key,locale:'es',value:'Nuevo'}
  const drafts=new Map([[id+'es',draft]])
  assert.equal(coverage(data,'en',drafts).summary.find(s=>s.locale==='es').missing,0)
  assert.equal(coverage(data,'es',drafts).summary[0].keys,100)
  assert.equal(JSON.parse(preview(files[2],[draft]).text).key99,'Nuevo')
})
test('same totals do not hide different keys, blank translations or missing namespaces',()=>{
  const data=load([
    {path:'lang/en/messages.php',text:"<?php return ['ok'=>'OK','no'=>'No'];"},
    {path:'lang/es/messages.php',text:"<?php return ['ok'=>' ','yes'=>'Sí'];"},
    {path:'lang/en/auth.php',text:"<?php return ['ok'=>'Continue'];"},
    {path:'lang/es/help.php',text:"<?php return ['ok'=>'Ayuda'];"}
  ])
  assert.deepEqual(data.warnings,[])
  const {summary,gaps}=coverage(data,'en',new Map())
  const es=summary[1]
  assert.deepEqual([es.keys,es.extra,es.empty,es.missing],[3,2,1,2])
  assert.deepEqual(gaps.map(r=>r.cells.get('en').value),['No','Continue'])
})
test('literal scripts stay read-only and expressions never execute',()=>{
  const data=load([
    {path:'tr.cjs',text:"module.exports = {menu: {ok:'Tamam',},};"},
    {path:'ja.mjs',text:"export const messages = {menu:{ok:'はい'}}"},
    {path:'fr.js',text:"export default {ok: runCode()}"},
    {path:'messages.php',language:'de',group:'common',text:"<?php return ['x'=>'Hallo'];"}
  ])
  assert.deepEqual(data.locales,['de','ja','tr'])
  assert.equal(data.rows.find(r=>r.key==='menu.ok').cells.get('tr').value,'Tamam')
  assert.equal(data.warnings.length,1)
  assert.match(data.warnings[0],/fr.js/)
})

test('prefix, suffix and region conventions keep namespaces',()=>{
  for(const [path,language] of [['en.messages.php','en'],['tr.messages.php','tr'],['messages-es.json','es'],['messages-pt-BR.json','pt-BR'],['zh-Hant-TW.js','zh-Hant-TW'],['pt-br.js','pt-BR'],['es_mx.json','es-MX']]){
    assert.equal(identify(path).language,language,path)
  }
})

test('bound default exports are parsed only when the identifier matches',()=>{
  const data=load([{path:'es.js',text:"const strings = {title:'Título'}; export default strings;"},
                   {path:'tr.ts',text:"const messages = {title:'Ad'}; export default other;"}])
  assert.deepEqual(data.locales,['es'])
  assert.equal(data.warnings.length,1)
})
