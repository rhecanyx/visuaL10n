import type {Draft} from './patch'
import type {InputFile} from './catalog'

function decodeToken(raw:string){
  if(raw.startsWith('"')){
    try{return JSON.parse(raw) as string}catch{/* JSON5 line continuation */}
  }
  const quoted=raw[0]==="'"||raw[0]==='"'
  const body=quoted?raw.slice(1,-1):raw
  const unescaped=body.replace(/\\(?:\r\n|[\s\S])/g,'')
  if(/[\r\n]/.test(unescaped))throw Error('Unescaped JSON5 line break')
  return body.replace(/\\(?:u[\da-fA-F]{4}|x[\da-fA-F]{2}|\r\n|[\s\S])/g,escape=>{
    const c=escape[1]
    if((c==='u'||c==='x')&&escape.length>2)return String.fromCharCode(parseInt(escape.slice(2),16))
    if(/[\r\n\u2028\u2029]/.test(c))return ''
    const simple:Record<string,string>={b:'\b',n:'\n',r:'\r',t:'\t',f:'\f',v:'\v','0':'\0'}
    return simple[c]??c
  })
}

// Locate literal tokens in JSON, JSONC and JSON5 without reserializing the file.
export function jsonLocations(file:InputFile){
  const text=file.raw??file.text
  let last=0
  const tokens=[...text.matchAll(/"(?:[^"\\]|\\[\s\S])*"|'(?:[^'\\]|\\[\s\S])*'|\/\/[^\n]*|\/\*[\s\S]*?\*\/|[{}[\],:]|[^\s{}[\],:"'/]+/gu)]
    .filter(t=>{
      if(text.slice(last,t.index).trim())throw Error('Unexpected JSON token at '+last)
      last=t.index!+t[0].length
      return !t[0].startsWith('/')
    })
  if(text.slice(last).trim())throw Error('Incomplete JSON token')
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
        if(!/^["']/.test(raw)&&!/^[$_\p{ID_Start}][$\u200c\u200d\p{ID_Continue}]*$/u.test(name))throw Error('Invalid JSON5 key')
        if(seen.has(name)||tokens[i][0]!==':'){
          const lines=text.slice(0,tokens[i-1].index).split(/\r?\n/)
          throw Error('Duplicate or malformed key '+name+' at '+lines.length+':'+(lines.at(-1)!.length+1))
        }
        i++
        seen.add(name)
        read([...path,name],depth+1)
        if(tokens[i][0]===',')i++
        else if(tokens[i][0]!=='}')throw Error('Missing object separator')
      }
      i++
    }else if(t[0]==='['){
      let n=0
      while(tokens[i][0]!==']'){
        read([...path,n++],depth+1)
        if(tokens[i][0]===',')i++
        else if(tokens[i][0]!==']')throw Error('Missing array separator')
      }
      i++
    }else if(/^["']/.test(t[0])){
      const key=path.map((part,index)=>typeof part==='number'?'['+part+']':/^[\w-]+$/.test(part)?(index?'.':'')+part:'['+JSON.stringify(part)+']').join('')
      const id=file.path.endsWith('.xcstrings')?JSON.stringify(path):key
      if(locations.has(id))throw Error('Ambiguous string path')
      locations.set(id,t)
    }else if(!/^(?:true|false|null|[+-]?(?:Infinity|NaN|0[xX][\da-fA-F]+|(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?))$/.test(t[0]))throw Error('Invalid JSON5 scalar')
  }
  read([],0)
  if(i!==tokens.length)throw Error('Trailing JSON tokens')
  return locations
}

export function json5Strings(file:InputFile){
  return new Map([...jsonLocations(file)].map(([k,v])=>[k,decodeToken(v[0])]))
}

export function jsonSpans(file:InputFile,edits:Draft[]){
  const text=file.raw??file.text
  const locations=jsonLocations(file)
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
    const encoded=JSON.stringify(edit.value)
    const next=old.startsWith("'")?"'"+encoded.slice(1,-1).replaceAll("'","\\'")+"'":encoded
    return {start,end:start+old.length,old,next}
  }).sort((a,b)=>b.start-a.start)
  let output=text
  for(const p of patches)output=output.slice(0,p.start)+p.next+output.slice(p.end)
  return {text:output,patches}
}
