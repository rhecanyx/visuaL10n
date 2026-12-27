import {sheet} from './sheets.ts'
import {appleStrings,phpArray,properties,yamlStrings} from './literalAdapters.ts'
export type Segment={readOnly?:boolean,key:string,value:string,start:number,end:number,encode:(s:string)=>string}
export const literalFormat=/\.(php|strings|ya?ml|properties)$/
export function literals(path:string,text:string):Segment[] {
  if(path.endsWith('.php'))return phpArray(text)
  if(path.endsWith('.properties'))return properties(text)
  if(path.endsWith('.strings'))return appleStrings(text)
  if(/\.ya?ml$/.test(path))return yamlStrings(text)
  throw Error('Unrecognized literal format')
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
  return sheet(text,sep).map(row=>row.map(c=>c.value))
}
