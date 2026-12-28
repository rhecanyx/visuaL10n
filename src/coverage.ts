import type {Catalog,Row} from './catalog'
import type {Draft} from './patch'

export type Drafts=ReadonlyMap<string,Draft>
export function translation(row:Row,locale:string,drafts:Drafts){
  return drafts.get(row.id+locale)?.value??row.cells.get(locale)?.value
}

// Key identity includes the namespace. Count intersections, not the difference in totals.
export function coverage(data:Catalog,source:string,drafts:Drafts){
  const stats=new Map(data.locales.map(locale=>[locale,{locale,keys:0,shared:0,empty:0,files:new Set<string>()}]))
  const newKeys=new Map<string,string[]>()
  for(const draft of drafts.values()){
    if(draft.before!==undefined)continue
    const added=newKeys.get(draft.id)??[]
    added.push(draft.locale)
    newKeys.set(draft.id,added)
  }
  for(const [key,file] of data.mapping){
    const [,locale]=JSON.parse(key)
    stats.get(locale)?.files.add(file)
  }
  const gaps:Row[]=[]
  for(const row of data.rows){
    const base=translation(row,source,drafts)
    const added=newKeys.get(row.id)
    let present=0
    function count(locale:string){
      const stat=stats.get(locale)
      if(!stat)return
      const cell=row.cells.get(locale)
      if(cell)stat.files.add(cell.file)
      stat.keys++
      present++
      if(base!==undefined){
        stat.shared++
        if(!translation(row,locale,drafts)?.trim())stat.empty++
      }
    }
    for(const locale of row.cells.keys())count(locale)
    if(added)for(const locale of added)if(!row.cells.has(locale))count(locale)
    if(base!==undefined&&present<stats.size)gaps.push(row)
  }
  const total=stats.get(source)?.keys??0
  const summary=[...stats.values()].map(s=>({...s,missing:total-s.shared,extra:s.keys-s.shared}))
    .sort((a,b)=>Number(b.locale===source)-Number(a.locale===source))
  return {summary,gaps}
}
