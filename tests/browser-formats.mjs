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
