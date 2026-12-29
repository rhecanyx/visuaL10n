import {catalog} from '../src/catalog.ts'
import {preview} from '../src/patch.ts'
const fixtures=import.meta.glob('./fixtures/formats/*.{xml,resx,ts,xlf,xliff,stringsdict}',{eager:true,query:'?raw',import:'default'})
const read=(...files)=>catalog({files,sources:0,references:[],warnings:[]})
const checks=[]
for(const [name,text] of Object.entries(fixtures)){
  const path=name.split('/').pop()
  if(path.startsWith('en.'))continue
  const file={path,text}
  const data=read(file)
  if(data.warnings.length||!data.rows.length)throw Error(path+' '+data.warnings.join())
  if(preview(file,[]).text!==text)throw Error(path+' changed on load')
  for(const row of data.rows){
    const before=row.cells.get('tr')?.value
    const value=(before||row.cells.get('en')?.value||'')+' & Ç'
    const result=preview(file,[{id:row.id,key:row.key,group:row.group,locale:'tr',before,value}])
    const [p]=result.patches
    if(result.text!==text.slice(0,p.start)+p.next+text.slice(p.end))throw Error(path+' unrelated edit')
    if(read({...file,text:result.text}).rows.find(r=>r.id===row.id)?.cells.get('tr')?.value!==value)throw Error(path+' failed reload')
  }
  checks.push([path,data.rows.length])
}
if(checks.length!==6)throw Error('Missing XML fixture')
for(const text of ['<!DOCTYPE x SYSTEM "file:///invalid"><x/>','<resources><string name="x">x</resources>']){
  if(!read({path:'en.xml',text}).warnings.length)throw Error('Unsafe input accepted')
}
document.body.textContent=JSON.stringify({checks,rejected:2})

function editXml(path,text,transform){
  const file={path,text},row=read(file).rows[0]
  const before=row.cells.get('tr').value
  return preview(file,[{id:row.id,key:row.key,group:row.group,locale:'tr',before,value:transform(before)}]).text
}
function reject(fn){
  try{fn()}catch{return}
  throw Error('Unsafe XML edit permitted')
}
const android=body=>'<resources><string name="title">'+body+'</string></resources>'
const cdata=android('<![CDATA[test]]>')
if(editXml('tr.xml',cdata,()=>'<A&B>')!==android('<![CDATA[<A&B>]]>'))throw Error('CDATA lost')
reject(()=>editXml('tr.xml',cdata,()=>']]>'))
for(const raw of ['x<!--note-->y','x<![CDATA[y]]>','<b>test <i>nested</i></b>'])
  reject(()=>editXml('tr.xml',android(raw),()=>'new'))
const mixed=android('<b>test <i>nested</i></b>')
if(editXml('tr.xml',mixed,v=>v.replace('nested','a & b'))!==mixed.replace('nested','a &amp; b'))throw Error('Markup lost')
const resources=read({path:'values-pt-rBR/strings.xml',text:'<resources><string name="id" translatable="false">x</string><string-array name="a"><item>A</item><item>B</item></string-array><plurals name="p"><item quantity="other">C</item></plurals></resources>'})
if(resources.rows.length!==3||!resources.locales.includes('pt-BR'))throw Error('Android locales '+resources.locales)
const resx=read({path:'tr.resx',text:'<root><data name="x" type="System.Byte[]"><value>A</value></data><data name="s"><value>X</value><comment>Context</comment></data></root>'})
if(resx.rows.length!==1||resx.rows[0].cells.get('tr').note!=='Context')throw Error('RESX context')
const files=['first','second'].map(id=>'<file id="'+id+'"><unit id="same"><segment id="a"><source>Open</source><target>Aç</target></segment></unit></file>')
const xliff='<xliff version="2.0" srcLang="en" trgLang="tr">'+files.join('')+'</xliff>'
if(editXml('tr.xliff',xliff,()=> 'Açın')!==xliff.replace('Aç','Açın'))throw Error('XLIFF file identity')
document.body.textContent+=' CDATA, inline codes, Android, RESX and XLIFF passed'
