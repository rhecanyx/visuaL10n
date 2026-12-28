import {json5Strings,jsonLocations} from './jsonSpans.ts'
import {matrix} from './sheets.ts'
import {xmlCatalog} from './xmlCatalog.ts'
import {schema} from './icu.ts'
import {type PoDetails,literals,literalFormat,gettext,jsonComments} from './formats.ts'
export type InputFile = { path: string, text: string, encoding?:import('./encoding.ts').Encoding, columns?:string[], raw?:string|null, language?:string, group?:string }
export type Snapshot = {
  files: InputFile[], references: { path: string, line: number, key: string }[],
  sources: number, warnings: string[]
}
export type Cell = { readOnly?:boolean, file: string, value: string, note?:string, po?:PoDetails }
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
  const suffix = locale.test(stem)&&/^[a-z]{2,3}_(?:[A-Z][a-z]{3}(?:_(?:[A-Z]{2}|\d{3}))?|[A-Z]{2}|\d{3})$/.test(stem)?null:stem.match(/[._]([a-z]{2,3}(?:[-_][A-Za-z0-9]{2,8})*)$/)
  let language = ''
  let group = name
  const lproj=parts.findIndex(x=>x.endsWith('.lproj'))
  const android=parts.findIndex(x=>/^values(?:-(?:[a-z]{2,3}(?:-r[A-Z]{2})?|b\+[\w+]+))?$/.test(x))
  if(android>=0 && name.endsWith('.xml')){
    language=parts[android]==='values'?'und':parts[android].slice(7).replace(/^b\+/,'').replaceAll('+','-').replace('-r','-')
    parts[android]='{locale}'
  }else if(lproj>=0){
    language=parts[lproj].slice(0,-6)
    if(language==='Base')language='und'
    parts[lproj]='{locale}.lproj'
  }else if (locale.test(stem) && !parts.some(x=>locale.test(x) && !['src','app','lib','res'].includes(x)) && !suffix) {
    language = stem
    group = name.endsWith('.po')?'messages.{locale}.po':name.replace(stem, '{locale}')
  } else if (suffix) {
    language = suffix[1]
    group = stem.slice(0, suffix.index) + '.{locale}' + name.slice(stem.length)
  } else {
    const index = parts.reduce((last, part, i) => (locale.test(part)&&!['src','app','lib','res'].includes(part)) || /^values(-[a-z]{2})?$/.test(part) ? i : last, -1)
    if(index<0 && /\.(properties|resx|pot)$/.test(name))return {language:'und',group:[...parts,stem+'.{locale}.'+(name.endsWith('.pot')?'po':name.split('.').pop())].join('/')}
    if (index < 0) throw Error('Cannot detect locale')
    language = parts[index].replace(/^values-/, '').replace(/^values$/, 'und')
    parts[index] = '{locale}'
    if(name.endsWith('.po') && parts.at(-1)==='LC_MESSAGES' && index===parts.length-2){
      parts.splice(index,2)
      group=stem+'.{locale}.po'
    }
  }
  return { language: Intl.getCanonicalLocales(language.replaceAll('_','-'))[0], group: [...parts, group].join('/') }
}

const locked=new WeakMap<InputFile,Set<string>>()
const notes=new WeakMap<InputFile,Map<string,PoDetails>>()
function entries(file: InputFile) {
  const values = new Map<string,string>()
  function add(key:string, value:string) {
    if (values.has(key)) throw Error('Duplicate key ' + key)
    values.set(key, value)
  }
  const text = file.text.replace(/^\uFEFF/, '')
  if(file.path.endsWith('.json5')){
    for(const [key,value] of json5Strings(file))add(key,value)
  } else if(/\.(stringsdict|xml|resx|xlf|xliff|ts)$/.test(file.path)){
    for(const row of xmlCatalog(file.path,file.text))add(row.key,row.value)
  } else if (/\.pot?$/.test(file.path)) {
    const details=new Map<string,PoDetails>()
    notes.set(file,details)
    for(const [key,value] of gettext(text,details)){
      const [,id,index]=JSON.parse(key)
      add(key,file.path.endsWith('.pot')?(index&&index!=='[0]'?details.get(key)?.plural??id:id):value)
    }
  } else if (literalFormat.test(file.path) && !file.raw) {
    const keys=new Set<string>()
    locked.set(file,keys)
    for(const row of literals(file.path,text)){
      if(row.readOnly)keys.add(row.key)
      if(values.has(row.key)){
        const lines=text.slice(0,row.start).split(/\r?\n/)
        throw Error('Duplicate '+row.key+' at '+lines.length+':'+(lines.at(-1)!.length+1))
      }
      add(row.key,row.value)
    }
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
    if (count !== members){
      jsonLocations({...file,text,raw:null})
      throw Error('Duplicate JSON member')
    }
    if(file.raw&&/\.ya?ml$/.test(file.path)){
      try{
        const tokens=literals(file.path,file.raw)
        if(tokens.length!==values.size||tokens.some(t=>values.get(t.key)!==t.value))throw Error('YAML value mismatch')
      }catch{locked.set(file,new Set(values.keys()))}
    }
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
  const mapping=new Map<string,string>()
  const accepted=new Set<string>()
  for (const file of snapshot.files) {
    const pending=new Map<string,Row>()
    const destinations=new Map<string,string>()
    function stage(group:string,key:string){
      const id=JSON.stringify([group,key])
      let row=pending.get(id)
      if(!row){
        row={group,key,id,cells:new Map(rows.get(id)?.cells)}
        pending.set(id,row)
      }
      return row
    }
    function mapTarget(group:string,locale:string){
      const key=JSON.stringify([group,locale])
      if(mapping.has(key))throw Error('Ambiguous file mapping for '+locale)
      destinations.set(key,file.path)
    }
    function commit(){
      for(const [id,row] of pending){
        rows.set(id,row)
        for(const locale of row.cells.keys())locales.add(locale)
      }
      for(const [key,path] of destinations)mapping.set(key,path)
      accepted.add(file.path)
    }
    try {
      if(/\.(csv|tsv)$/.test(file.path)){
        const records=matrix(file.text,file.path.endsWith('.csv')?',':'\t',file.columns)
        if(!records.length)throw Error('Empty matrix')
        for(const record of records){
          const group=record.group||file.path
          const row=stage(group,record.key)
          if(row.cells.has(record.cells.keys().next().value??''))throw Error('Duplicate matrix row')
          for(const [locale,cell] of record.cells){
            mapTarget(group,locale)
            row.cells.set(locale,{file:file.path,value:cell.value})
          }
        }
        commit()
        continue
      }
      if(/\.(xlf|xliff|ts)$/.test(file.path)||file.path.endsWith('.xml')&&/<(?:\w+:)?xliff\b/.test(file.text)){
        const units=xmlCatalog(file.path,file.text)
        if(!units.length)throw Error('No translation units')
        for(const u of units){
          const source=u.language?.replaceAll('_','-')??'und'
          const dest=file.language??u.target?.replaceAll('_','-')??'target'
          if(source===dest||u.source===undefined)throw Error('Check embedded source and target languages')
          const group=file.group??file.path
          const row=stage(group,u.key)
          if(row.cells.has(dest)||row.cells.has(source)&&row.cells.get(source)?.value!==u.source)throw Error('Ambiguous embedded catalog')
          row.cells.set(source,{file:file.path,value:u.source,readOnly:true})
          row.cells.set(dest,{file:file.path,value:u.value,note:u.note})
          mapTarget(group,dest)
        }
        commit()
        continue
      }
      if(file.path.endsWith('.xcstrings')){
        jsonLocations(file)
        const apple=JSON.parse(file.text.replace(/^\uFEFF/,''))
        const source=Intl.getCanonicalLocales(apple.sourceLanguage)[0]
        for(const [key,entry] of Object.entries<any>(apple.strings)){
          if(entry.shouldTranslate===false)continue
          const variants=new Map<string,Map<string,Cell>>()
          function units(node:any,locale:string,parts:string[]){
            if(parts.length>12)throw Error('Too many variations')
            if(typeof node?.stringUnit?.value==='string'){
              const identity=JSON.stringify([key,...parts])
              const cells=variants.get(identity)??new Map<string,Cell>()
              cells.set(locale,{file:file.path,value:node.stringUnit.value,note:[entry.comment,node.stringUnit.state].filter(Boolean).join(' · ')})
              variants.set(identity,cells)
            }
            for(const [type,options] of Object.entries<any>(node?.variations??{}))
              for(const [option,nested] of Object.entries(options))units(nested,locale,[...parts,type,option])
          }
          for(const [locale,node] of Object.entries(entry.localizations??{}))units(node,locale,[])
          if(!variants.size)variants.set(JSON.stringify([key]),new Map())
          for(const [name,cells] of variants){
            if(!cells.has(source))cells.set(source,{file:file.path,value:key,readOnly:true})
            for(const locale of cells.keys()){
              if(!cells.get(locale)?.readOnly)mapTarget(file.path,locale)
            }
            const id=JSON.stringify([file.path,name])
            pending.set(id,{id,key:name,group:file.path,cells})
          }
        }
        if(!pending.size)throw Error('No translatable Apple strings')
        commit()
        continue
      }
      const embedded:string|undefined=file.path.endsWith('.arb')?JSON.parse(file.text.replace(/^\uFEFF/,''))['@@locale']:undefined
      const {language,group} = file.language && file.group ? {language:file.language,group:file.group} : embedded?{language:Intl.getCanonicalLocales(embedded.replaceAll('_','-'))[0],group:file.path.replace(new RegExp('(^|[./_-])'+embedded.split(/[-_]/).join('[-_]')+'(?=[./])','i'),'$1{locale}')}:identify(file.path)
      const values = cache.get(file)??entries(file)
      cache.set(file,values)
      const metadata=file.path.endsWith('.arb')?JSON.parse(file.text.replace(/^\uFEFF/,'')):null
      if(!file.path.endsWith('.pot')&&locked.get(file)?.size!==values.size)mapTarget(group,language)
      for (const [key,value] of values) {
        const row=stage(group,key)
        if(row.cells.has(language))throw Error('Duplicate locale '+language)
        const meta=metadata?.['@'+(/^\["(?:[^"\\]|\\.)*"\]$/.test(key)?JSON.parse(key)[0]:key)]
        const note=meta?[meta.description,Object.keys(meta.placeholders??{}).join(', ')].filter(Boolean).join(' · '):undefined
        row.cells.set(language, {file:file.path,value,note,readOnly:locked.get(file)?.has(key)||file.path.endsWith('.pot'),po:notes.get(file)?.get(key)})
      }
      commit()
    } catch (e) { warnings.push(file.path + ' · ' + String(e)) }
  }
  return {mapping,rows:[...rows.values()], locales:[...locales].sort(), warnings, accepted,files:accepted.size,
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
