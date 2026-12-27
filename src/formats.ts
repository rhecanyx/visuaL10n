export type Segment={key:string,value:string,start:number,end:number,encode:(s:string)=>string}
export const literalFormat=/\.(php|strings|ya?ml|properties)$/
const quote=(s:string)=>JSON.stringify(s)
export function literals(path:string,text:string) {
  const rows:Segment[]=[]
  const php=path.endsWith('.php')
  const yaml=/\.ya?ml$/.test(path)
  const apple=path.endsWith('.strings')
  if(php && !/^\s*<\?php\s+return\s+(?:array\s*\(|\[)[\s\S]*(?:\]|\))\s*;\s*(?:\?>)?\s*$/.test(text))
    throw Error('Expected static PHP return array')
  let offset=0
  const stack:{indent:number,key:string}[]=[]
  for(const line of text.split('\n')){
    const base=offset
    offset+=line.length+1
    const s=line.trim()
    if(!s || (yaml ? /^#/ : php||apple ? /^\/\// : /^[#!]/).test(s))continue
    if(php && /^(?:<\?php|(?:<\?php\s+)?return\s+(?:array\s*\(|\[)|[\])];(?:\s*\?>)?|\?>)$/.test(s))continue
    if(apple && /^\/\*.*\*\/$/.test(s))continue
    const match=php ? line.match(/^\s*(['"])([\w.-]+)\1\s*=>\s*((?:'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"))\s*,?\s*(?:\/\/.*)?$/)
      : apple ? line.match(/^\s*(")([^"\\]+)"\s*=\s*("(?:[^"\\]|\\.)*")\s*;\s*$/)
      : yaml ? line.match(/^( *)([\w.-]+):(?: +("(?:[^"\\]|\\.)*"|'(?:[^']|'')*'|[^#\s].*?))?\s*(?: +#.*)?$/)
      : line.match(/^(\s*)([^:=\s\\]+)\s*[:=]\s*(.*)$/)
    if(!match)throw Error('Unsupported syntax at offset '+base)
    const [,prefix,key,raw]=match
    if(yaml){
      while(stack.length && stack[stack.length-1].indent>=prefix.length)stack.pop()
      if(raw===undefined){stack.push({key,indent:prefix.length});continue}
      if(/^[&*!>|[{\-]|^(true|false|null|~|[0-9.]+)$/i.test(raw))throw Error('Unsupported YAML scalar')
    }
    const quoted=php||apple||yaml
    if(php && raw.startsWith('"') && raw.includes('$'))throw Error('PHP interpolation')
    if(!quoted && raw.includes('\\'))throw Error('Unsupported escape')
    const single=quoted && raw.startsWith("'")
    const value=single ? (yaml ? raw.slice(1,-1).replaceAll("''","'") : raw.slice(1,-1).replace(/\\(['\\])/g,'$1'))
      : quoted && raw.startsWith('"') ? JSON.parse(raw) : raw
    const encode=php ? (v:string)=>"'"+v.replaceAll('\\','\\\\').replaceAll("'","\\'")+"'" : quoted ? quote : (v:string)=>v
    const start=base+line.indexOf(raw,line.indexOf(php?'=>':apple?'=':yaml?':':line.match(/[:=]/)![0]) + (php?2:1))
    const name=yaml ? [...stack.map(x=>x.key),key].map((k,i)=>k.includes('.')?'['+quote(k)+']':(i?'.':'')+k).join('') : key
    rows.push({key:name,value,start,end:start+raw.length,encode})
  }
  return rows
}

export function jsonComments(text:string){
  return text.replace(/"(?:[^"\\]|\\.)*"|\/\/[^\n]*|\/\*[\s\S]*?\*\//g,m=>m.startsWith('"')?m:' ')
    .replace(/"(?:[^"\\]|\\.)*"|,(?=\s*[}\]])/g,m=>m===','?'':m)
}

export type PoDetails={context?:string,plural?:string,flags:string[],comments:string[],references:string[]}
export function gettext(text:string,details?:Map<string,PoDetails>){
  const values=new Map<string,string>()
  for(const block of text.split(/\r?\n\s*\r?\n/)){
    const fields=new Map<string,string>()
    let field=''
    for(const line of block.split(/\r?\n/)){
      if(!line.trim()||line.startsWith('#'))continue
      const m=line.match(/^(?:(msgctxt|msgid_plural|msgid|msgstr(?:\[\d+\])?)\s+)?(".*")$/)
      if(!m || (!field&&!m[1]))throw Error('Unsupported PO line')
      if(m[1]){
        if(fields.has(m[1]))throw Error('Duplicate PO field')
        field=m[1]
      }
      fields.set(field,(fields.get(field)??'')+JSON.parse(m[2]))
    }
    const id=fields.get('msgid')
    if(!id)continue
    for(const [k,v] of fields)if(k.startsWith('msgstr')){
      const key=JSON.stringify([fields.get('msgctxt')??null,id,k.slice(6)])
      if(values.has(key))throw Error('Duplicate PO entry')
      const notes=block.split(/\r?\n/).filter(l=>l.startsWith('#'))
      details?.set(key,{
        context:fields.get('msgctxt'),plural:fields.get('msgid_plural'),
        flags:notes.filter(x=>x.startsWith('#,')).flatMap(x=>x.slice(2).split(',').map(v=>v.trim())),
        comments:notes.filter(x=>/^#(?: |\.|$)/.test(x)),
        references:notes.filter(x=>x.startsWith('#:')).map(x=>x.slice(2).trim())
      })
      values.set(key,v)
    }
  }
  return values
}

export function parseSheet(text:string,sep:string){
  const rows:string[][]=[]
  let field='',row:string[]=[],quoted=false
  for(let i=0;i<text.length;i++){
    const c=text[i]
    if(c==='"'){
      if(quoted && text[i+1]==='"'){field+='"';i++}
      else quoted=!quoted
    }else if(!quoted && (c===sep||c==='\n'||c==='\r')){
      row.push(field);field=''
      if(c!==sep){
        rows.push(row);row=[]
        if(c==='\r' && text[i+1]==='\n')i++
      }
    }else field+=c
  }
  if(quoted)throw Error('Unclosed quote')
  if(row.length||field)rows.push([...row,field])
  return rows
}
