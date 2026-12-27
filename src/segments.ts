import {xmlCatalog} from './xmlCatalog.ts'
import {encodeXml} from './xml.ts'
import type {Draft} from './patch.ts'
import type {InputFile} from './catalog.ts'

export function segmentPatch(file:InputFile,edits:Draft[]){
  const text=file.text
  const ranges=new Map<string,{start:number,end:number,prefix?:string,suffix?:string,template?:string}>()
  function record(key:string,start:number,end:number){
    if(ranges.has(key))throw Error('Ambiguous segment')
    ranges.set(key,{start,end})
  }
  const po=file.path.endsWith('.po')
  if(po){
    for(const b of text.matchAll(/(?:^|\r?\n\r?\n)([\s\S]*?)(?=\r?\n\r?\n|$)/g)){
      const block=b[1]
      const fields=new Map<string,string>()
      for(const m of block.matchAll(/^(msgctxt|msgid|msgstr(?:\[\d+\])?)\s+("(?:[^"\\\r\n]|\\.)*"(?:\r?\n"(?:[^"\\\r\n]|\\.)*")*)/gm)){
        const val=m[2].split(/\r?\n/).map(v=>JSON.parse(v)).join('')
        fields.set(m[1],val)
        if(m[1].startsWith('msgstr')&&fields.get('msgid')){
          const key=JSON.stringify([fields.get('msgctxt')??null,fields.get('msgid'),m[1].slice(6)])
          const end=b.index!+b[0].length-block.length+m.index!+m[0].length
          record(key,end-m[2].length,end)
        }
      }
    }
  }else{
    for(const item of xmlCatalog(file.path,text)){
      ranges.set(item.key,{start:item.start,end:item.end,prefix:item.prefix,suffix:item.suffix,template:item.template})
    }
  }
  const patches=edits.map(e=>{
    const span=ranges.get(e.key)
    if(!span)throw Error('No lossless segment available')
    const raw=text.slice(span.start,span.end)
    const next=po?JSON.stringify(e.value):(span.prefix??'')+encodeXml(span.prefix||!raw?span.template??'':raw,e.value)+(span.suffix??'')
    return {...span,old:text.slice(span.start,span.end),next}
  }).sort((a,b)=>b.start-a.start)
  let output=text
  for(const p of patches)output=output.slice(0,p.start)+p.next+output.slice(p.end)
  return {text:output,patches}
}
