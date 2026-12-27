import {inline} from './xml.ts'

export type XmlSegment={
  key:string, value:string, start:number, end:number, source?:string,
  language?:string, target?:string, prefix?:string, suffix?:string, note?:string, template?:string
}

export function xmlCatalog(path:string,text:string){
  const plist=path.endsWith('.stringsdict')
  const safe=path.endsWith('.ts')?text.replace('<!DOCTYPE TS>',v=>' '.repeat(v.length)):plist?text.replace(/<!DOCTYPE plist PUBLIC "[^"]*" "[^"]*">/,v=>' '.repeat(v.length)):text
  if(/<!DOCTYPE|<!ENTITY/i.test(safe))throw Error('DTD and entities disabled')
  const doc=new DOMParser().parseFromString(safe,'application/xml')
  if(doc.querySelector('parsererror'))throw Error('Invalid XML')
  const nodes=Array.from(doc.getElementsByTagName('*'))
  const ranges=new Map<Element,{start:number,end:number,empty?:number}>()
  const stack:Element[]=[]
  let index=0
  // XML parsing establishes identity. Lexical offsets keep untouched bytes intact.
  for(const m of safe.matchAll(/<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<\?[\s\S]*?\?>|<(\/?)([^\s<>/]+)(?:[^<>"']|"[^"]*"|'[^']*')*>/gu)){
    if(!m[2])continue
    if(m[1]){
      const el=stack.pop()
      if(!el||el.tagName!==m[2])throw Error('XML closing tag mismatch')
      ranges.get(el)!.end=m.index!
    }else{
      const el=nodes[index++]
      if(!el||el.tagName!==m[2])throw Error('XML element mismatch')
      const end=m.index!+m[0].length
      const empty=m[0].endsWith('/>')?end-2:undefined
      ranges.set(el,{start:end,end,empty})
      if(empty===undefined)stack.push(el)
    }
  }
  if(stack.length||nodes.length!==index)throw Error('Incomplete XML ranges')
  const root=doc.documentElement
  const rows:XmlSegment[]=[]
  const seen=new Set<string>()
  const child=(el:Element,name:string)=>Array.from(el.children).find(n=>n.localName===name)
  function record(key:string,node:Element,extra:Partial<XmlSegment>={}){
    if(seen.has(key))throw Error('Duplicate XML segment '+key)
    seen.add(key)
    const {start,end,empty}=ranges.get(node)!
    const row:XmlSegment={key,value:inline(node),start,end,...extra}
    if(empty!==undefined&&extra.start===undefined){
      row.start=empty
      row.prefix='>'
      row.suffix='</'+node.tagName+'>'
    }
    rows.push(row)
  }
  if(root.localName==='xliff'){
    const files=nodes.filter(n=>n.localName==='file')
    for(const unit of nodes.filter(n=>['trans-unit','unit'].includes(n.localName))){
      let file:Element|null=unit.parentElement
      while(file&&file.localName!=='file')file=file.parentElement
      const language=root.getAttribute('srcLang')||file?.getAttribute('source-language')||'und'
      const target=root.getAttribute('trgLang')||file?.getAttribute('target-language')||'target'
      const id=unit.getAttribute('id')??unit.getAttribute('name')
      if(unit.closest('[translate="no"]'))continue
      if(!id)throw Error('Missing XLIFF unit identifier')
      const segments=unit.localName==='unit'?Array.from(unit.children).filter(n=>n.localName==='segment'):[unit]
      segments.forEach((segment,i)=>{
        const source=child(segment,'source')
        if(!source)return
        const dst=child(segment,'target')
        const fileId=files.length>1&&file?(file.getAttribute('original')??file.getAttribute('id')??files.indexOf(file)):null
        const key=JSON.stringify([fileId,id,segment===unit?null:segment.getAttribute('id')??i])
        const range=ranges.get(source)!
        const template=source.children.length?text.slice(range.start,range.end):undefined
        const extra={source:inline(source),language,target,template,note:(child(unit,'note')??unit.querySelector('notes > note'))?.textContent??undefined}
        if(dst)record(key,dst,extra)
        else{
          const after=ranges.get(child(unit,'seg-source')??source)!
          const pos=after.empty===undefined?text.indexOf('>',after.end)+1:after.end
          const tag=source.prefix?source.prefix+':target':'target'
          record(key,source,{...extra,value:'',start:pos,end:pos,prefix:'<'+tag+'>',suffix:'</'+tag+'>'})
        }
      })
    }
  }else if(root.localName==='TS'){
    for(const msg of nodes.filter(n=>n.localName==='message')){
      const src=child(msg,'source'),dst=child(msg,'translation')
      if(!src||!dst||['obsolete','vanished'].includes(dst.getAttribute('type')??''))continue
      const scope=msg.parentElement && child(msg.parentElement,'name')?.textContent
      const variants=Array.from(dst.children).filter(n=>n.localName==='numerusform')
      ;(variants.length?variants:[dst]).forEach((item,i)=>record(
        JSON.stringify([scope,msg.getAttribute('id')??inline(src),child(msg,'comment')?.textContent,i]),item,
        {language:root.getAttribute('sourcelanguage')||'und',target:root.getAttribute('language')||'target',source:inline(src)}
      ))
    }
  }else for(const node of nodes){
    const parent=node.parentElement
    if(!parent)continue
    const name=node.getAttribute('name')
    if(plist&&node.localName==='string'&&parent.localName==='dict'){
      const names:string[]=[]
      let el:Element|null=node
      while(el?.previousElementSibling?.localName==='key'){
        names.unshift(el.previousElementSibling.textContent??'')
        el=el.parentElement
      }
      if(names.length&&!names.at(-1)?.startsWith('NSString'))record(JSON.stringify(names),node)
    }else if(name&&node.localName==='string'&&parent.localName==='resources'&&node.getAttribute('translatable')!=='false'){
      record(name,node)
    }else if(node.localName==='item'&&['plurals','string-array'].includes(parent.localName)&&parent.getAttribute('translatable')!=='false'){
      record(JSON.stringify([parent.getAttribute('name'),node.getAttribute('quantity')??Array.from(parent.children).indexOf(node)]),node)
    }else if(name&&node.localName==='data'&&parent.localName==='root'&&!node.hasAttribute('mimetype')&&(!node.hasAttribute('type')||/^System\.String(?:,|$)/.test(node.getAttribute('type')!))){
      const value=child(node,'value')
      if(value)record(name,value,{note:child(node,'comment')?.textContent??undefined})
    }else if(['entry','message'].includes(node.localName)&&!node.children.length){
      const key=node.getAttribute('key')??node.getAttribute('id')
      if(key)record(key,node)
    }
  }
  return rows
}
