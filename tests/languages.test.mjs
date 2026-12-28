import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {catalog,identify} from '../src/catalog.ts'
import {preview} from '../src/patch.ts'

const dir=new URL('../src/locales/',import.meta.url)
const dictionaries=readdirSync(dir).filter(x=>x.endsWith('.json')).map(path=>({path,text:readFileSync(new URL(path,dir),'utf8')}))
const english=JSON.parse(dictionaries.find(x=>x.path==='en.json').text)
const placeholders=text=>text.match(/\{\d+\}/g)?.sort()??[]
test('interface packs preserve message placeholders and settings labels',()=>{
  for(const {path,text} of dictionaries){
    const pack=JSON.parse(text)
    for(const [key,value] of Object.entries(pack)){
      assert.ok(Object.hasOwn(english,key)&&value.trim(),path+' '+key)
      assert.deepEqual(placeholders(value),placeholders(key),path+' '+key)
    }
    for(const key of ['Projects','Settings','About','Default source','Check for updates','Review drafts','Save draft'])assert.ok(pack[key],path+' '+key)
    if(['tr','de','fr','es','it'].includes(path.split('.')[0]))assert.equal(Object.keys(pack).length,Object.keys(english).length)
  }
})
test('workspace opens its language packs without English and edits Japanese in memory',()=>{
  const files=dictionaries.filter(f=>f.path!=='en.json')
  const data=catalog({files,references:[],warnings:[],sources:0})
  assert.deepEqual(data.warnings,[])
  assert.equal(data.locales.length,files.length)
  const row=data.rows.find(r=>r.key==='Settings')
  const original=files.find(f=>f.path==='ja.json')
  const edited=preview(original,[{id:row.id,key:row.key,group:row.group,locale:'ja',before:row.cells.get('ja').value,value:'設定画面'}])
  assert.equal(JSON.parse(edited.text).Settings,'設定画面')
  assert.equal(row.cells.get('tr').value,'Ayarlar')
})
test('script and region names stay intact alongside locale suffixes',()=>{
  for(const [file,code] of [['zh_Hant_TW.json','zh-Hant-TW'],['sr_Latn.json','sr-Latn'],['es_419.json','es-419'],['app_tr.json','tr'],['messages_ja.json','ja'],['pt_BR.json','pt-BR'],['ar.json','ar']])assert.equal(identify(file).language,code,file)
})
