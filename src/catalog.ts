import {inline} from './xml.ts'
import {schema} from './icu.ts'
import {type PoDetails,literals,literalFormat,gettext,jsonComments} from './formats.ts'
export type InputFile = { path: string, text: string, raw?:string|null, language?:string, group?:string }
export type Snapshot = {
  files: InputFile[], references: { path: string, line: number, key: string }[],
  sources: number, warnings: string[]
}
export type Cell = { file: string, value: string, po?:PoDetails }
export type Row = { group: string, key: string, id: string, cells: Map<string, Cell> }
export type Catalog = ReturnType<typeof catalog>

export function identify(path: string) {
  const parts = path.split('/')
  const name = parts.pop()!
  const locale = {test:(s:string)=>{
    if(!/^[A-Za-z]{2,3}(?:[-_][A-Za-z0-9]{1,8})*$/.test(s))return false
    try{return !!Intl.getCanonicalLocales(s.replaceAll('_','-'))[0]}catch{return false}
  }}
  const stem = name.replace(/\.[^.]+$/, '')
  const suffix = stem.match(/[._]([a-z]{2,3}(?:[-_][A-Za-z0-9]{2,8})*)$/)
  let language = ''
  let group = name
  const lproj=parts.findIndex(x=>x.endsWith('.lproj'))
  if(lproj>=0){
    language=parts[lproj].slice(0,-6)
    if(language==='Base')language='und'
    parts[lproj]='{locale}.lproj'
  }else if (locale.test(stem) && !parts.some(x=>locale.test(x) && !['src','app','lib','res'].includes(x)) && !suffix) {
    language = stem
    group = name.replace(stem, '{locale}')
  } else if (suffix) {
    language = suffix[1]
    group = stem.slice(0, suffix.index) + '.{locale}' + name.slice(stem.length)
  } else {
    const index = parts.reduce((last, part, i) => locale.test(part) || /^values(-[a-z]{2})?$/.test(part) ? i : last, -1)
    if (index < 0) throw Error('Cannot detect locale')
    language = parts[index].replace(/^values-/, '').replace(/^values$/, 'und')
    parts[index] = '{locale}'
  }
  return { language: Intl.getCanonicalLocales(language.replaceAll('_','-'))[0], group: [...parts, group].join('/') }
}

const notes=new WeakMap<InputFile,Map<string,PoDetails>>()
function entries(file: InputFile) {
  const values = new Map<string,string>()
  function add(key:string, value:string) {
    if (values.has(key)) throw Error('Duplicate key ' + key)
    values.set(key, value)
  }
  const text = file.text.replace(/^\uFEFF/, '')
  if(file.path.endsWith('.stringsdict')){
    const body=text.replace(/<!DOCTYPE plist PUBLIC "[^"]*" "[^"]*">/,'')
    if(/<!DOCTYPE|<!ENTITY/i.test(body))throw Error('Entities disabled')
    const doc=new DOMParser().parseFromString(body,'application/xml')
    if(doc.querySelector('parsererror'))throw Error('Unsupported plist')
    for(const node of doc.querySelectorAll('dict > string')){
      const names:string[]=[]
      let item:Element|null=node
      while(item?.previousElementSibling?.localName==='key'){
        names.unshift(item.previousElementSibling.textContent??'')
        item=item.parentElement
      }
      if(names.length && !names.at(-1)?.startsWith('NSString'))add(JSON.stringify(names),node.textContent??'')
    }
  } else if (/\.(xml|resx|xlf|xliff)$/.test(file.path)) {
    if (/<!DOCTYPE|<!ENTITY/i.test(text)) throw Error('DTD and entities disabled')
    const doc = new DOMParser().parseFromString(text, 'application/xml')
    if (doc.querySelector('parsererror')) throw Error('Invalid XML')
    for(const item of doc.querySelectorAll('resources > plurals > item')){
      add(JSON.stringify([item.parentElement?.getAttribute('name'),item.getAttribute('quantity')]),inline(item))
    }
    for (const node of doc.querySelectorAll('resources > string, root > data, trans-unit, unit')) {
      const key = node.getAttribute('name') ?? node.getAttribute('id')
      const val = node.localName === 'string' ? node : node.querySelector('value, target')
      const targets=node.querySelectorAll('segment > target')
      if(key && targets.length>1)targets.forEach((t,i)=>add(JSON.stringify([key,i]),inline(t)))
      else if(key && val && !node.hasAttribute('type') && !node.hasAttribute('mimetype'))add(key,inline(val))
    }
  } else if (/\.pot?$/.test(file.path)) {
    const details=new Map<string,PoDetails>()
    notes.set(file,details)
    for(const [key,value] of gettext(text,details))add(key,value)
  } else if (literalFormat.test(file.path) && !file.raw) {
    for(const row of literals(file.path,text))add(row.key,row.value)
  } else {
    const root = JSON.parse(/\.json[5c]$/.test(file.path)?jsonComments(text):text)
    // Count syntactic members before traversal so JSON.parse cannot silently discard duplicates.
    let members = 0
    function visit(value:unknown, key:string, depth:number) {
      if (depth > 80) throw Error('Nesting limit')
      if (typeof value === 'string') add(key, value)
      else if (Array.isArray(value)) value.forEach((v,i) => visit(v,key+'['+i+']',depth+1))
      else if (value && typeof value === 'object') {
        for (const [k,v] of Object.entries(value)) {
          members++
          const part = /^[\w-]+$/.test(k) ? (depth ? '.' : '') + k : '['+JSON.stringify(k)+']'
          visit(v,key+part,depth+1)
        }
      }
    }
    visit(root,'',0)
    const count = Array.from((/\.json[5c]$/.test(file.path)?jsonComments(text):text).matchAll(/"(?:[^"\\]|\\.)*"\s*:/g)).length
    if (count !== members) throw Error('Duplicate JSON member')
    if (file.path.endsWith('.arb')) for (const k of values.keys()) if (k.startsWith('["@')) values.delete(k)
  }
  if (!values.size) throw Error('No supported strings')
  return values
}

const cache=new WeakMap<InputFile,Map<string,string>>()
export function catalog(snapshot: Snapshot) {
  const rows = new Map<string,Row>()
  const locales = new Set<string>()
  const warnings = [...snapshot.warnings]
  const paths = new Set<string>()
  const mapping=new Map<string,string>()
  for (const file of snapshot.files) {
    try {
      if(file.path.endsWith('.xcstrings')){
        const apple=JSON.parse(file.text)
        const source=Intl.getCanonicalLocales(apple.sourceLanguage)[0]
        for(const [key,entry] of Object.entries<any>(apple.strings)){
          if(entry.shouldTranslate===false)continue
          const variants=new Map<string,Map<string,Cell>>()
          function units(node:any,locale:string,parts:string[]){
            if(parts.length>12)throw Error('Too many variations')
            if(typeof node?.stringUnit?.value==='string'){
              const identity=JSON.stringify([key,...parts])
              const cells=variants.get(identity)??new Map<string,Cell>()
              cells.set(locale,{file:file.path,value:node.stringUnit.value})
              variants.set(identity,cells)
            }
            for(const [type,options] of Object.entries<any>(node?.variations??{}))
              for(const [option,nested] of Object.entries(options))units(nested,locale,[...parts,type,option])
          }
          for(const [locale,node] of Object.entries(entry.localizations??{}))units(node,locale,[])
          if(!variants.size)variants.set(JSON.stringify([key]),new Map())
          for(const [name,cells] of variants){
            if(!cells.has(source))cells.set(source,{file:file.path,value:key})
            for(const locale of cells.keys()){
              locales.add(locale)
              mapping.set(JSON.stringify([file.path,locale]),file.path)
            }
            const id=JSON.stringify([file.path,name])
            rows.set(id,{id,key:name,group:file.path,cells})
          }
        }
        paths.add(file.path)
        continue
      }
      const {language,group} = file.language && file.group ? {language:file.language,group:file.group} : identify(file.path)
      const values = cache.get(file)??entries(file)
      cache.set(file,values)
      const identity = JSON.stringify([group,language])
      if (paths.has(identity)) throw Error('Ambiguous mapping')
      paths.add(identity)
      mapping.set(identity,file.path)
      locales.add(language)
      for (const [key,value] of values) {
        const id = JSON.stringify([group,key])
        const row = rows.get(id) ?? { id, group, key, cells: new Map<string,Cell>() }
        row.cells.set(language, {file:file.path,value,po:notes.get(file)?.get(key)})
        rows.set(id,row)
      }
    } catch (e) { warnings.push(file.path + ' · ' + String(e)) }
  }
  return {mapping,rows:[...rows.values()], locales:[...locales].sort(), warnings, files:paths.size,
    sources:snapshot.sources, references:snapshot.references}
}

function tokens(s:string) {
  return (s.match(/\{\{\w+\}\}|\{\w+\}|%\{\w+\}|%(?:\d+\$)?[sd@]|:\w+/g) ?? []).sort().join('|')
}
export function diagnose(source?:string,target?:string) {
  if (source === undefined) return target === undefined ? 'Absent' : 'Extra'
  if (target === undefined) return 'Missing'
  if (!target.trim()) return 'Empty'
  if (tokens(source) !== tokens(target)) return 'Placeholder mismatch'
  return source === target ? 'Same as source' : 'Translated'
}

export function csv(rows:string[][]) {
  return rows.map(row => row.map(value => '"' + (/^[\s]*[=+@-]/.test(value) ? "'" : '') +
    value.replaceAll('"','""') + '"').join(',')).join('\r\n')
}

export function quality(source:string|undefined,target:string|undefined,locale:string){
  if(source && target && /\{[^,{}]+,\s*(plural|selectordinal|select|number|date|time|spellout|ordinal|duration)\b/.test(source+target)){
    try{
      if(schema(source)!==schema(target,locale))return 'ICU argument mismatch'
    }catch(e){return e instanceof Error ? e.message : 'Invalid ICU'}
  }
  const base=source && target && /\{[^,{}]+,\s*(plural|selectordinal|select|number|date|time|spellout|ordinal|duration)\b/.test(source+target)
    ? (source===target?'Same as source':'Translated') : diagnose(source,target)
  if(!source||!target||base!=='Translated')return base
  const markup=(s:string)=>s.match(/<\/?[\w:-]+[^>]*>|https?:\/\/[^\s)]+/g)?.join('|')??''
  if(markup(source)!==markup(target))return 'Markup or link mismatch'
  if(source.split('\n').length!==target.split('\n').length)return 'Line breaks'
  return base
}
