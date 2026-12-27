import type {Segment} from './formats.ts'

function position(text:string,at:number){
  const lines=text.slice(0,at).split(/\r\n?|\n/)
  return lines.length+':'+(lines.at(-1)!.length+1)
}

function unescapeJava(text:string){
  return text.replace(/\\(u[\da-fA-F]{4}|[\s\S])/g,(_,c:string)=>{
    if(c==='u')throw Error('Malformed Unicode escape')
    if(c.startsWith('u'))return String.fromCharCode(parseInt(c.slice(1),16))
    return ({n:'\n',r:'\r',t:'\t',f:'\f'} as Record<string,string>)[c]??c
  })
}
function javaValue(value:string){
  return value.replace(/[\\\x00-\x1f\u007f-\uffff]|^ /g,c=>{
    const escaped:Record<string,string>={'\\':'\\\\','\n':'\\n','\t':'\\t','\r':'\\r','\f':'\\f',' ':'\\ '}
    return escaped[c]??'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0')
  })
}
export function properties(text:string){
  const rows:Segment[]=[]
  let pos=text.startsWith('\uFEFF')?1:0
  while(pos<text.length){
    const logical:number[]=[]
    let line='',end=pos
    do{
      while(/[ \t\f]/.test(text[pos]??''))pos++
      const start=pos
      while(pos<text.length&&!/[\r\n]/.test(text[pos]))pos++
      end=pos
      if(text[pos]==='\r')pos++
      if(text[pos]==='\n')pos++
      if(!line && /^[#!]/.test(text[start]??''))break
      let count=0
      while(end-count>start && text[end-count-1]==='\\')count++
      const more=count%2===1
      if(more&&pos>=text.length)throw Error('Incomplete continuation at '+position(text,start))
      for(let j=start;j<end-Number(more);j++){line+=text[j];logical.push(j)}
      if(!more)break
    }while(pos<text.length)
    if(!line)continue
    let k=0
    while(k<line.length&&!/[ \t\f=:]/.test(line[k]))k+=line[k]==='\\'?2:1
    const key=unescapeJava(line.slice(0,k))
    const bare=k===line.length
    while(/[ \t\f]/.test(line[k]??''))k++
    if(/[=:]/.test(line[k]??''))k++
    while(/[ \t\f]/.test(line[k]??''))k++
    rows.push({key,value:unescapeJava(line.slice(k)),start:logical[k]??end,end,
      encode:v=>(bare?'=':'')+javaValue(v)})
  }
  return rows
}

export function phpArray(text:string){
  const rows:Segment[]=[]
  let pos=0
  function skip(){
    const trivia=/(?:\s+|\/\/[^\r\n]*|#[^\r\n]*|\/\*[\s\S]*?\*\/)+/y
    trivia.lastIndex=pos
    const found=trivia.exec(text)
    if(found)pos+=found[0].length
  }
  function fail():never{throw Error('Expected static PHP array at '+position(text,pos))}
  function eat(token:string){
    skip()
    if(!text.startsWith(token,pos))return false
    pos+=token.length;return true
  }
  function quoted(){
    skip()
    const start=pos,quote=text[pos++]
    if(quote!=="'"&&quote!=='"')fail()
    let value=''
    while(pos<text.length){
      const c=text[pos++]
      if(c===quote)return {start,end:pos,value}
      if(c==='$'&&quote==='"')fail()
      if(c!=='\\'){value+=c;continue}
      const escape=text[pos++]
      if(escape===quote||escape==='\\')value+=escape
      else if(quote==="'")value+='\\'+escape
      else{
        const codes:Record<string,string>={n:'\n',r:'\r',t:'\t',f:'\f',v:'\v',e:'\x1b','$':'$'}
        if(!(escape in codes))fail()
        value+=codes[escape]
      }
    }
    return fail()
  }
  function read(prefix:string,depth:number){
    if(depth>64)fail()
    const close=eat('[')?']':eat('array')&&eat('(')?')':fail()
    let index=0
    const keys=new Set<string>()
    while(!eat(close)){
      const start=pos
      let key:string|undefined
      if(/['"]/.test(text[pos]??'')){
        const literal=quoted()
        if(eat('=>'))key=literal.value
        else pos=start
      }else{
        const num=text.slice(pos).match(/^(0|[1-9]\d*)\s*=>/)
        if(num){key=num[1];pos+=num[0].length}
      }
      if(key===undefined)key=String(index)
      if(keys.has(key))fail()
      keys.add(key)
      const numeric=/^(0|[1-9]\d*)$/.test(key)
      if(numeric)index=Math.max(index,Number(key)+1)
      const path=prefix+(numeric?'['+key+']':/^[\w-]+$/.test(key)?(prefix?'.':'')+key:'['+JSON.stringify(key)+']')
      skip()
      if(text[pos]==='['||text.startsWith('array',pos))read(path,depth+1)
      else if(/['"]/.test(text[pos]??'')){
        const token=quoted()
        rows.push({...token,key:path,encode:v=>"'"+v.replaceAll('\\','\\\\').replaceAll("'","\\'")+"'"})
      }else{
        const scalar=text.slice(pos).match(/^(?:true|false|null|-?\d+(?:\.\d+)?)\b/i)
        if(!scalar)fail()
        pos+=scalar[0].length
      }
      if(!eat(',')){if(!eat(close))fail();return}
    }
  }
  if(!eat('<?php')||!eat('return'))fail()
  read('',0)
  if(!eat(';'))fail()
  eat('?>');skip()
  if(pos!==text.length)fail()
  return rows
}

export function appleStrings(text:string){
  const rows:Segment[]=[]
  const token=/\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/|("(?:\\[\s\S]|[^"\\])*"|[\w$./-]+)\s*=\s*("(?:\\[\s\S]|[^"\\])*")\s*;/y
  const decode=(raw:string):string=>raw.startsWith('"')?JSON.parse(raw.replace(/\\\\|\\U([0-9a-fA-F]{4})/g,(v,n)=>n?'\\u'+n:v)):raw
  let pos=0
  while(pos<text.length){
    const m=token.exec(text)
    if(!m)throw Error('Invalid Apple string at '+position(text,pos))
    if(m[1]){
      const start=pos+m[0].lastIndexOf(m[2])
      rows.push({key:decode(m[1]),value:decode(m[2]),start,end:start+m[2].length,encode:JSON.stringify})
    }
    pos=token.lastIndex
  }
  return rows
}

export function yamlStrings(text:string){
  const rows:Segment[]=[]
  const lines=[...text.matchAll(/[^\n]*(?:\n|$)/g)]
  const stack:{indent:number,path:string}[]=[]
  const indices=new Map<string,number>()
  const anchors=new Map<string,string>()
  const used=new Set<string>()
  const decode=(s:string):string=>s.startsWith('"')?JSON.parse(s):s.startsWith("'")?s.slice(1,-1).replaceAll("''","'"):s
  let expanded=0
  for(let i=0;i<lines.length;i++){
    const line=lines[i][0].replace(/^\uFEFF/,'').replace(/\r?\n$/,'')
    if(/^\s*(?:#.*)?$/.test(line)||i===0&&line==='---'||line==='...')continue
    const m=line.match(/^( *)(?:("(?:\\.|[^"\\])*"|'(?:''|[^'])*'|[^:#\s][^:#]*?):|(-))(?= |$) *("(?:\\.|[^"\\])*"|'(?:''|[^'])*'|.*?)\s*$/)
    if(!m)throw Error('Unsupported YAML at '+(i+1)+':1')
    const indent=m[1].length
    while(stack.length&&stack.at(-1)!.indent>=indent)stack.pop()
    if(stack.length>64)throw Error('YAML nesting limit')
    const parent=stack.at(-1)?.path??''
    const name=m[2]?decode(m[2].trim()):''
    if(name==='<<'||/^[!&*]/.test(name))throw Error('Unsafe YAML mapping')
    const n=indices.get(parent)??0
    const key=m[3]?parent+'['+n+']':parent+(/^[\w-]+$/.test(name)?(parent?'.':'')+name:'['+JSON.stringify(name)+']')
    if(m[3])indices.set(parent,n+1)
    if(used.has(key))throw Error('Duplicate YAML key at '+(i+1)+':'+(indent+1))
    used.add(key)
    const field=m[4].match(/^("(?:\\.|[^"\\])*"|'(?:''|[^'])*'|.*?)(?: +#.*)?$/)![1]
    if(!field||field.startsWith('#')){stack.push({indent,path:key});continue}
    const anchor=field.match(/^&([\w-]+) +/)
    const raw=field.slice(anchor?.[0].length??0)
    const start=lines[i].index!+Number(lines[i][0].startsWith('\uFEFF'))+line.lastIndexOf(m[4])+(anchor?.[0].length??0)
    let end=start+raw.length,value:string
    let encode:(v:string)=>string=v=>JSON.stringify(v)
    if(/^[|>][+-]?$/.test(raw)){
      const comment=m[4].slice(field.length)
      const block:string[]=[]
      const first=i
      while(i+1<lines.length){
        const next=lines[i+1][0]
        if(!next||next.trim()&&next.search(/\S/)<=indent)break
        block.push(next.replace(/\r\n$/,'\n'))
        i++
      }
      const spaces=block.find(x=>x.trim())?.search(/\S/)??indent+2
      value=block.map(x=>x.trim()?x.slice(spaces):'\n').join('')
      if(raw.startsWith('>'))value=value.replace(/([^\n])\n(?=[^\s])/g,'$1 ').replace(/([^\n])\n\n(?=\S)/g,'$1\n')
      if(!raw.endsWith('+'))value=value.replace(/\n+$/,raw.endsWith('-')?'':'\n')
      end=lines[i].index!+lines[i][0].length
      const eol=lines[first][0].endsWith('\r\n')?'\r\n':'\n'
      encode=v=>JSON.stringify(v)+comment+(text[end-1]==='\n'?eol:'')
    }else if(raw.startsWith('*')){
      const ref=anchors.get(raw.slice(1))
      if(ref===undefined||(expanded+=ref.length)>2097152)throw Error('Invalid or excessive YAML alias')
      value=ref
      encode=()=>{throw Error('Shared YAML alias is read-only')}
    }else{
      if(/^[!&[{]|^-(?: |$)|: /.test(raw)&&!/^['"]/.test(raw))throw Error('Unsupported YAML structure at '+(i+1)+':1')
      if(/^(?:true|false|null|~|[-+]?(?:[0-9.][0-9.eE+-]*|0x[\da-f]+|0o[0-7]+|\.inf|\.nan))$/i.test(raw))continue
      if(raw.startsWith("'")&&!/^'(?:[^']|'')*'$/.test(raw))throw Error('Invalid YAML string')
      value=decode(raw)
      if(raw.startsWith("'"))encode=v=>/[\r\n]/.test(v)?JSON.stringify(v):"'"+v.replaceAll("'","''")+"'"
    }
    if(anchor){
      if(anchors.has(anchor[1])||anchors.size>=256)throw Error('Repeated or excessive YAML anchor')
      anchors.set(anchor[1],value)
      encode=()=>{throw Error('Shared YAML anchor is read-only')}
    }
    rows.push({key,value,start,end,encode,readOnly:!!anchor||raw.startsWith('*')})
  }
  return rows
}
