import {encodeXml} from './xml'
import type {Draft} from './patch'
import type {InputFile} from './catalog'

export function segmentPatch(file:InputFile,edits:Draft[]){
  const text=file.text
  const ranges=new Map<string,{start:number,end:number}>()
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
    if(/<!\[CDATA\[|<!ENTITY/i.test(text))throw Error('Requires XML review')
    const masked=text.replace(/<!--[\s\S]*?-->/g,s=>' '.repeat(s.length))
    if(file.path.endsWith('.stringsdict')){
      const body=text.replace(/<!DOCTYPE plist PUBLIC "[^"]*" "[^"]*">/,'')
      if(/<!DOCTYPE/i.test(body))throw Error('Unsupported DTD')
      const doc=new DOMParser().parseFromString(body,'application/xml')
      const spans=[...masked.matchAll(/<string>([\s\S]*?)<\/string>/g)]
      const nodes=[...doc.querySelectorAll('dict > string')]
      if(spans.length!==nodes.length)throw Error('Ambiguous plist structure')
      nodes.forEach((node,i)=>{
        const names:string[]=[]
        let item:Element|null=node
        while(item?.previousElementSibling?.localName==='key'){
          names.unshift(item.previousElementSibling.textContent??'')
          item=item.parentElement
        }
        const start=spans[i].index!+8
        record(JSON.stringify(names),start,start+spans[i][1].length)
      })
    }
    for(const m of masked.matchAll(/<(string|plurals|data|unit|trans-unit)\b([^>]*)>([\s\S]*?)<\/\1\s*>/g)){
      const key=m[2].match(/\b(?:name|id)\s*=\s*["']([^"']+)["']/)?.[1]
      if(!key)continue
      const pos=m.index!+m[0].indexOf('>')+1
      let index=0
      const multi=m[1]==='unit' && (m[3].match(/<target\b/g)??[]).length>1
      if(m[1]==='string')record(key,pos,pos+m[3].length)
      else for(const part of m[3].matchAll(/<(item|value|target)\b([^>]*)>([\s\S]*?)<\/\1\s*>/g)){
        const start=pos+part.index!+part[0].indexOf('>')+1
        const variant=part[2].match(/\bquantity\s*=\s*["']([^"']+)["']/)?.[1]
        record(multi?JSON.stringify([key,index++]):variant?JSON.stringify([key,variant]):key,start,start+part[3].length)
      }
    }
  }
  const patches=edits.map(e=>{
    const span=ranges.get(e.key)
    if(!span)throw Error('No lossless segment available')
    const next=po?JSON.stringify(e.value):encodeXml(text.slice(span.start,span.end),e.value)
    return {...span,old:text.slice(span.start,span.end),next}
  }).sort((a,b)=>b.start-a.start)
  let output=text
  for(const p of patches)output=output.slice(0,p.start)+p.next+output.slice(p.end)
  return {text:output,patches}
}
