import type {Catalog} from './catalog.ts'
import type {Draft} from './patch.ts'

type Term={source:string,target:string,term:string,value:string}
type Saved={
  terms:Term[],reviewed:(Term & {group:string,id?:string})[],changes:Draft[],
  ignored:Record<string,string>,maxLength:number,
  rules?:{preserveWhitespace:boolean,checkPunctuation:boolean,forbidden:string}
}

export function savedWorkspace(text:string,data:Catalog):Saved{
  const record=JSON.parse(text)
  if(!record?.terms)throw Error('No saved workspace')
  const {terms,reviewed=[],changes=[],ignored={},maxLength=0,rules}=record
  const strings=(item:Record<string,unknown>,keys:string[])=>item&&keys.every(key=>typeof item[key]==='string')
  const term=(item:Record<string,unknown>)=>strings(item,['source','target','term','value'])
  if(!Array.isArray(terms)||!terms.every(term)||
    !Array.isArray(reviewed)||!reviewed.every(r=>term(r)&&typeof r.group==='string'&&(r.id===undefined||typeof r.id==='string'))||
    !ignored||typeof ignored!=='object'||Array.isArray(ignored)||Object.values(ignored).some(v=>typeof v!=='string')||
    !Number.isInteger(maxLength)||maxLength<0||maxLength>1000000||
    rules!==undefined&&(!rules||typeof rules.forbidden!=='string'||typeof rules.preserveWhitespace!=='boolean'||typeof rules.checkPunctuation!=='boolean')||
    !Array.isArray(changes))throw Error('Invalid saved workspace')
  // Settings decodes these keys to display the finding and its reason.
  for(const key of Object.keys(ignored)){
    const entry=JSON.parse(key)
    const row=Array.isArray(entry)&&typeof entry[0]==='string'&&JSON.parse(entry[0])
    if(!Array.isArray(row)||row.length!==2||row.some(x=>typeof x!=='string')||
      ![5,6].includes(entry.length)||entry.slice(1,4).some((x:unknown)=>typeof x!=='string'))
      throw Error('Invalid saved exception')
  }
  const byId=new Map(data.rows.map(row=>[row.id,row]))
  const seen=new Set<string>()
  for(const c of changes){
    if(!strings(c,['id','key','group','locale','value']))throw Error('Invalid saved draft')
    const row=byId.get(c.id)
    const key=JSON.stringify([c.id,c.locale])
    const cell=row?.cells.get(c.locale)
    const path=data.mapping.get(JSON.stringify([c.group,c.locale]))
    if(!row||row.key!==c.key||row.group!==c.group||seen.has(key)||!data.locales.includes(c.locale)||
      cell?.readOnly||cell?.value!==c.before||(!cell&&(!path||!/[.](json|arb)$/.test(path))))
      throw Error('Saved drafts conflict with the current files. No changes loaded.')
    seen.add(key)
  }
  return {terms,reviewed,changes,ignored,maxLength,rules}
}
