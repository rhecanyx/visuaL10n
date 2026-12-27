import type {Draft} from './patch'
import type {InputFile} from './catalog'

function decodeToken(raw:string){
  if(raw.startsWith('"')){
    try{return JSON.parse(raw) as string}catch{/* JSON5 line continuation */}
  }
  const quoted=raw[0]==="'"||raw[0]==='"'
  const body=quoted?raw.slice(1,-1):raw
  return body.replace(/\\(?:u[\da-fA-F]{4}|x[\da-fA-F]{2}|\r\n|[\s\S])/g,escape=>{
    const c=escape[1]
    if((c==='u'||c==='x')&&escape.length>2)return String.fromCharCode(parseInt(escape.slice(2),16))
    if(/[\r\n\u2028\u2029]/.test(c))return ''
    const simple:Record<string,string>={b:'\b',n:'\n',r:'\r',t:'\t',f:'\f',v:'\v','0':'\0'}
    return simple[c]??c
  })
}

// Locate literal tokens in JSON, JSONC and JSON5 without reserializing the file.
export function jsonSpans(file:InputFile,edits:Draft[]){
  const text=file.raw??file.text
  const tokens=[...text.matchAll(/"(?:[^"\\]|\\[\s\S])*"|'(?:[^'\\]|\\[\s\S])*'|\/\/[^\n]*|\/\*[\s\S]*?\*\/|[{}[\],:]|[^\s{}[\],:"'/]+/gu)]
    .filter(t=>!t[0].startsWith('/'))
  const locations=new Map<string,RegExpMatchArray>()
  let i=0
  function read(path:(string|number)[],depth:number){
    if(depth>80)throw Error('Depth limit')
    const t=tokens[i++]
    if(t[0]==='{'){
      const seen=new Set<string>()
      while(tokens[i][0]!=='}'){
        const raw=tokens[i++][0]
        const name=decodeToken(raw)
        if(seen.has(name)||tokens[i++][0]!==':')throw Error('Duplicate or malformed key')
        seen.add(name)
        read([...path,name],depth+1)
        if(tokens[i][0]===',')i++
      }
      i++
    }else if(t[0]==='['){
      let n=0
      while(tokens[i][0]!==']'){
        read([...path,n++],depth+1)
        if(tokens[i][0]===',')i++
      }
      i++
    }else if(/^["']/.test(t[0])){
      const key=path.map((part,index)=>typeof part==='number'?'['+part+']':/^[\w-]+$/.test(part)?(index?'.':'')+part:'['+JSON.stringify(part)+']').join('')
      const id=file.path.endsWith('.xcstrings')?JSON.stringify(path):key
      if(locations.has(id))throw Error('Ambiguous string path')
      locations.set(id,t)
    }
  }
  read([],0)
  const patches=edits.map(edit=>{
    let key=edit.key
    if(file.path.endsWith('.xcstrings')){
      const [name,...variants]=JSON.parse(edit.key)
      const path=['strings',name,'localizations',edit.locale]
      for(let n=0;n<variants.length;n+=2)path.push('variations',variants[n],variants[n+1])
      key=JSON.stringify([...path,'stringUnit','value'])
    }
    const t=locations.get(key)
    if(!t||edit.before===undefined||decodeToken(t[0])!==edit.before)throw Error('Only existing text values can be replaced')
    const old=t[0],start=t.index!
    return {start,end:start+old.length,old,next:JSON.stringify(edit.value)}
  }).sort((a,b)=>b.start-a.start)
  let output=text
  for(const p of patches)output=output.slice(0,p.start)+p.next+output.slice(p.end)
  return {text:output,patches}
}
