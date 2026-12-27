import type {Row} from './catalog'

export type ReviewRow=Row & {original?:string,value?:string,status:string}
export type JobEvent='requested'|'received'|'failed'|'cancelled'|'accepted'|'rejected'
export type JobCounter=(event:JobEvent)=>void

export function summarize(rows:ReviewRow[],source:string,target:string,
  memory:{id?:string,source:string,target:string,group:string,term:string,value:string}[],
  ignored:(row:ReviewRow)=>boolean){
  const records=memory.filter(m=>m.source===source&&m.target===target)
  const approvals=new Set(records.filter(m=>m.id).map(m=>JSON.stringify([m.id,m.term,m.value])))
  const reviewed=new Set(records.map(m=>JSON.stringify([m.group,m.term,m.value])))
  const counts=()=>({eligible:0,populated:0,valid:0,reviewed:0,memoryMatches:0})
  const groups=new Map<string,ReturnType<typeof counts>>()
  const statuses=new Map<string,number>()
  const total=counts()
  let excluded=0
  const issues:{group:string,key:string,status:string}[]=[]
  for(const row of rows){
    const {group,key,status,original,value}=row
    const part=groups.get(group)??counts()
    groups.set(group,part)
    if(original!==undefined){
      const done=!!value?.trim()
      const valid=status==='Same as source'||status==='Translated'
      const matched=valid&&reviewed.has(JSON.stringify([group,original,value]))
      const approved=valid&&approvals.has(JSON.stringify([row.id,original,value]))
      for(const counter of [part,total]){
        counter.eligible++
        if(done)counter.populated++
        if(valid)counter.valid++
        if(matched)counter.memoryMatches++
        if(approved)counter.reviewed++
      }
    }
    if(!target)continue
    statuses.set(status,(statuses.get(status)??0)+1)
    if(status==='Translated')continue
    if(ignored(row))excluded++
    else issues.push({group,key,status})
  }
  const ratio=(n:number)=>target&&total.eligible?n/total.eligible:null
  return {total,coverage:ratio(total.populated),completion:ratio(total.valid),
    reviewRate:ratio(total.reviewed),reviewedMemoryMatch:ratio(total.memoryMatches),byGroup:Object.fromEntries(groups),
    statuses:Object.fromEntries(statuses),ignored:excluded,issues}
}

// An indented code block keeps user-supplied Markdown and HTML inert.
export function markdown(report:unknown){
  return '# Translation review\n\n'+JSON.stringify(report,null,2).split('\n').map(line=>'    '+line).join('\n')+'\n'
}
