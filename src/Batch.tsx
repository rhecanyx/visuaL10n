import {approve} from './dialog'
import type {JobCounter} from './report'
import {estimate,amount,type Rates} from './pricing'
import {tr,message} from './locales'
import {useRef,useState,useEffect} from 'react'
import {invoke} from '@tauri-apps/api/core'
import {quality,type Row} from './catalog'
import type {Draft} from './patch'

export function Batch({count,rates,reserve,reserved,rows,source,target,model,local,save}:{count:JobCounter,rates:Rates,reserve:(v:number)=>boolean,reserved:number,rows:Row[],source:string,target:string,model:string,local:boolean,save:(x:Draft)=>void}){
  const [limit,setLimit]=useState(5)
  const [budget,setBudget]=useState(4000)
  const [suggestions,setSuggestions]=useState<Draft[]>([])
  const [failures,setFailures]=useState<Row[]>([])
  const [running,setRunning]=useState(false)
  const [notice,setNotice]=useState('')
  const stop=useRef(false)
  const active=useRef('')
  const candidates=rows.filter(r=>!r.cells.get(target)?.value.trim() && r.cells.get(source)?.value.trim()).slice(0,limit)
  const size=(list:Row[])=>list.reduce((n,r)=>n+(r.cells.get(source)?.value.length??0),0)
  const cost=(items:Row[])=>estimate(rates,local,items.map(r=>r.cells.get(source)?.value??''))
  function cancel(){
    stop.current=true
    if(active.current)void invoke('cancel_suggestion',{job:active.current}).catch(()=>{})
  }
  useEffect(()=>()=>cancel(),[])
  async function run(list:Row[]){
    if(!model||!target||!list.length||size(list)>budget)return
    if(!local && cost(list)+reserved>rates.limit){setNotice(tr('Budget exceeded'));return}
    if(!await approve(message('Send {0} strings ({1} characters) from {2} to {3} via {4}? Retries may incur charges.',list.length,size(list),source,target,(local?'Ollama':'OpenAI')+' / '+model)))return
    stop.current=false
    setRunning(true);setFailures([])
    try{
      for(const r of list){
        if(stop.current)break
        const text=r.cells.get(source)!.value
        if(!local&&!reserve(cost([r]))){setNotice(tr('Budget exceeded'));break}
        active.current=crypto.randomUUID()
        setNotice(r.key)
        count('requested')
        try{
          const value=await invoke<string>('suggest',{local,source,target,text,model,job:active.current})
          if(stop.current){count('cancelled');break}
          if(!['Translated','Same as source'].includes(quality(text,value,target)))throw Error('Review validation')
          count('received')
          setSuggestions(prev=>[...prev.filter(item=>item.id!==r.id),{id:r.id,locale:target,key:r.key,group:r.group,before:r.cells.get(target)?.value,value}])
        }catch(e){
          count(stop.current?'cancelled':'failed')
          if(!stop.current)setFailures(prev=>[...prev,r])
        }finally{active.current=''}
      }
    }finally{setRunning(false);setNotice(stop.current?tr('Cancelled'):tr('Review results'))}
  }
  return <details><summary>{tr('Batch · missing translations')}</summary>
    <label>{tr('Requests')} <input type="number" min={1} max={50} value={limit} onChange={e=>setLimit(Math.max(1,Math.min(50,Math.floor(+e.target.value))))}/></label>
    <label>{tr('Source')} character budget <input type="number" min={0} value={budget} onChange={e=>setBudget(Math.max(0,+e.target.value))}/></label>
    <p>{size(candidates)} characters · {candidates.length} requests · {amount(cost(candidates))}</p>
    {candidates.map(r=><p key={r.id}>{r.group} / {r.key} · {r.cells.get(source)?.value}</p>)}
    {running?<button onClick={cancel}>{tr('Stop batch')}</button>:<button disabled={!model||!target||!candidates.length||size(candidates)>budget} onClick={()=>void run(candidates)}>{tr('Request batch')}</button>}
    <p role="status">{notice}</p>
    {!!failures.length && <button disabled={running||size(failures)>budget} onClick={()=>void run(failures)}>{message('Retry {0} failed requests',failures.length)}</button>}
    {suggestions.map(s=><div key={s.id}><strong>{s.key}</strong>
      <textarea aria-label={s.key} value={s.value} onChange={e=>setSuggestions(suggestions.map(x=>x.id===s.id?{...x,value:e.target.value}:x))}/>
      <button disabled={running||!['Translated','Same as source'].includes(quality(rows.find(x=>x.id===s.id)?.cells.get(source)?.value,s.value,target))} onClick={()=>{
        count('accepted');save(s);setSuggestions(suggestions.filter(x=>x.id!==s.id))
      }}>{tr('Accept as draft')}</button>
      <button onClick={()=>{count('rejected');setSuggestions(suggestions.filter(x=>x.id!==s.id))}}>{tr('Reject')}</button>
    </div>)}
  </details>
}
