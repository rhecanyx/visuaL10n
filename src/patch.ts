import {literalFormat,literals} from './formats'
import { catalog, type InputFile } from './catalog'

export type Draft = { id:string, locale:string, value:string, before?:string, key:string, group:string }

// Keep the original punctuation, escapes outside edited strings, whitespace and BOM.
export function preview(file:InputFile, changes:Draft[]) {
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
  if (!file.path.endsWith('.json')) throw Error('Read-only format')
  const read = (text:string) => {
    const parsed = catalog({files:[{...file,text}],warnings:[],references:[],sources:0})
    if (parsed.warnings.length) throw Error(parsed.warnings.join('\n'))
    return parsed.rows
  }
  const rows = read(file.text)
  const edits = new Map(changes.map(c=>[c.id,c]))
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
  const missing=changes.filter(e=>e.before===undefined)
  if(missing.length){
    if(tokens[0][0]!=='{' || missing.some(e=>!/^[\w-]+$/.test(e.key)))throw Error('Only simple root keys can be inserted')
    const at=tokens[tokens.length-1].index!
    const next=(tokens.length>2?',':'')+missing.map(e=>JSON.stringify(e.key)+': '+JSON.stringify(e.value)).join(',')
    patches.unshift({start:at,end:at,old:'',next})
  }
  let text=file.text
  for(const p of patches) text=text.slice(0,p.start)+p.next+text.slice(p.end)
  const result=read(text)
  const verified=new Map(result.map(r=>[r.id,r]))
  if(result.length!==rows.length+missing.length || missing.some(e=>verified.get(e.id)?.cells.get(e.locale)?.value!==e.value) || rows.some(row=>{
    const edit=edits.get(row.id)
    return !verified.has(row.id) || [...row.cells].some(([locale,cell])=>
      verified.get(row.id)!.cells.get(locale)?.value!==(edit?.value??cell.value))
  })) throw Error('Unexpected change')
  return {text,patches}
}
