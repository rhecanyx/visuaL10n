import {sheetPatch} from './sheets.ts'
import {jsonSpans} from './jsonSpans.ts'
import {segmentPatch} from './segments.ts'
import {structural} from './structure.ts'
import {literalFormat,literals} from './formats.ts'
import { catalog, type InputFile } from './catalog.ts'

export type Draft = { id:string, locale:string, value:string, before?:string, key:string, group:string }

// Keep the original punctuation, escapes outside edited strings, whitespace and BOM.
export function preview(file:InputFile, changes:Draft[]) {
  if(/\.(csv|tsv)$/.test(file.path))return sheetPatch(file.path,file.text,changes,file.columns)
  if(/\.(xcstrings|jsonc|json5)$/.test(file.path)){
    const result=jsonSpans(file,changes)
    const parsed=catalog({files:[{...file,raw:null,text:result.text}],warnings:[],sources:0,references:[]})
    if(parsed.warnings.length||changes.some(c=>parsed.rows.find(r=>r.id===c.id)?.cells.get(c.locale)?.value!==c.value))
      throw Error('Cannot verify the edited catalog')
    return result
  }
  if(literalFormat.test(file.path)){
    const initial=file.raw??file.text
    const segments=literals(file.path,initial)
    const patches=changes.map(edit=>{
      const token=segments.find(x=>x.key===edit.key)
      if(!token || token.value!==edit.before)throw Error('Unsupported original value')
      return {start:token.start,end:token.end,old:initial.slice(token.start,token.end),next:token.encode(edit.value)}
    }).sort((a,b)=>b.start-a.start)
    let text=initial
    for(const p of patches)text=text.slice(0,p.start)+p.next+text.slice(p.end)
    const check=literals(file.path,text)
    if(check.length!==segments.length || segments.some((x,i)=>x.key!==check[i].key ||
      check[i].value!==(changes.find(c=>c.key===x.key)?.value??x.value)))throw Error('Copy validation failed')
    return {text,patches}
  }

  const read = (text:string) => {
    const parsed = catalog({files:[{...file,text}],warnings:[],references:[],sources:0})
    if (parsed.warnings.length) throw Error(parsed.warnings.join('\n'))
    return parsed.rows
  }
  const rows = read(file.text)
  const edits = new Map(changes.map(c=>[c.id,c]))
  if(/\.(po|ts|stringsdict|xml|resx|xlf|xliff)$/.test(file.path)){
    const result=segmentPatch(file,changes)
    const parsed=new Map(read(result.text).map(r=>[r.id,r]))
    const targets=new Map(changes.map(c=>[JSON.stringify([c.id,c.locale]),c.value]))
    if(parsed.size!==rows.length || rows.some(r=>[...r.cells].some(([locale,c])=>
      parsed.get(r.id)?.cells.get(locale)?.value!==(targets.get(JSON.stringify([r.id,locale]))??c.value))))throw Error('Output changed unrelated segments')
    return result
  }
  if(!/\.(json|arb)$/.test(file.path))throw Error('Read-only format')
  // Locate value strings by their structural paths, including numeric object keys.
  const tokens = [...file.text.matchAll(/"(?:[^"\\]|\\.)*"|[{}[\],:]|[^\s{}[\],:"]+/g)]
  let pos = 0
  const offsets = new Map<string,RegExpMatchArray>()
  function walk(path:string,depth:number) {
    if(depth>80) throw Error('Depth exceeded')
    const token = tokens[pos++]
    if(token[0]==='{') {
      while(tokens[pos][0]!=='}') {
        const k = JSON.parse(tokens[pos++][0])
        if(tokens[pos++][0]!==':') throw Error('Invalid member')
        walk(path+(/^[\w-]+$/.test(k)?(depth?'.':'')+k:'['+JSON.stringify(k)+']'),depth+1)
        if(tokens[pos][0]===',') pos++
      }
      pos++
    } else if(token[0]==='[') {
      let i=0
      while(tokens[pos][0]!==']') {
        walk(path+'['+(i++)+']',depth+1)
        if(tokens[pos][0]===',') pos++
      }
      pos++
    } else if(token[0].startsWith('"')) offsets.set(path,token)
  }
  walk('',0)
  const patches = changes.filter(e=>e.before!==undefined).map(edit=>{
    const t = offsets.get(edit.key)
    if(!t || t.index===undefined || JSON.parse(t[0])!==edit.before) throw Error('Original string unavailable')
    return {start:t.index,end:t.index+t[0].length,old:t[0],next:JSON.stringify(edit.value)}
  }).sort((a,b)=>b.start-a.start)
  const missing=changes.filter(e=>e.before===undefined).sort((a,b)=>a.key.localeCompare(b.key,'en',{numeric:true}))
  let text=file.text
  for(const p of patches) text=text.slice(0,p.start)+p.next+text.slice(p.end)
  for(const change of missing){
    const p=structural(text,change.key,'add',change.value)
    text=text.slice(0,p.start)+p.next+text.slice(p.end)
    patches.push(p)
  }
  const result=read(text)
  const verified=new Map(result.map(r=>[r.id,r]))
  if(result.length!==rows.length+missing.length || missing.some(e=>verified.get(e.id)?.cells.get(e.locale)?.value!==e.value) || rows.some(row=>{
    const edit=edits.get(row.id)
    return !verified.has(row.id) || [...row.cells].some(([locale,cell])=>
      verified.get(row.id)!.cells.get(locale)?.value!==(edit?.value??cell.value))
  })) throw Error('Unexpected change')
  return {text,patches}
}
