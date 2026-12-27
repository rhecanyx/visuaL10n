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
    if(/<!--|<!\[CDATA\[|<!DOCTYPE|<!ENTITY/i.test(text))throw Error('Requires XML review')
    for(const m of text.matchAll(/<(string|plurals|data|unit|trans-unit)\b([^>]*)>([\s\S]*?)<\/\1\s*>/g)){
      const key=m[2].match(/\b(?:name|id)\s*=\s*["']([^"']+)["']/)?.[1]
      if(!key)continue
      const pos=m.index!+m[0].indexOf('>')+1
      if(m[1]==='string'&&!m[3].includes('<'))record(key,pos,pos+m[3].length)
      else for(const part of m[3].matchAll(/<(item|value|target)\b([^>]*)>([^<]*)<\/\1\s*>/g)){
        const start=pos+part.index!+part[0].indexOf('>')+1
        const variant=part[2].match(/\bquantity\s*=\s*["']([^"']+)["']/)?.[1]
        record(variant?JSON.stringify([key,variant]):key,start,start+part[3].length)
      }
    }
  }
  const patches=edits.map(e=>{
    const span=ranges.get(e.key)
    if(!span)throw Error('No lossless segment available')
    const next=po?JSON.stringify(e.value):e.value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
    return {...span,old:text.slice(span.start,span.end),next}
  }).sort((a,b)=>b.start-a.start)
  let output=text
  for(const p of patches)output=output.slice(0,p.start)+p.next+output.slice(p.end)
  return {text:output,patches}
}
