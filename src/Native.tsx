import {approve} from './dialog'
import {tr,message} from './locales'
import {catalog} from './catalog'
import { useEffect,useRef,useState } from 'react'
import {invoke} from '@tauri-apps/api/core'

type Op=[number,string,string,number]
export function Native({watch,setWatch,autoRefresh,clean,refresh,copies,history,locked,lock}:{
  watch:boolean,setWatch:(value:boolean)=>void,autoRefresh:()=>void,clean:boolean,refresh:()=>void,copies:{file:string,text:string,original:string,diff:string}[],history:boolean,locked:boolean,lock:()=>void
}) {
  const [details,setDetails]=useState('')
  async function inspect(id:number,path:string){
    try{
      const [a,b]=await invoke<[string,string]>('operation_text',{id})
      function parse(text:string){
        const c=catalog({files:[{path,text,language:'und',group:path}],warnings:[],sources:0,references:[]})
        if(c.warnings.length)throw Error(c.warnings.join('\n'))
        return new Map(c.rows.map(r=>[r.key,r.cells.get('und')?.value]))
      }
      const before=parse(a),after=parse(b)
      setDetails([path,...[...new Set([...before.keys(),...after.keys()])].filter(k=>before.get(k)!==after.get(k)).map(k=>k+'\n− '+(before.get(k)??'∅')+'\n+ '+(after.get(k)??'∅'))].join('\n'))
    }catch(e){setError(tr(String(e)))}
  }
  const [ops,setOps]=useState<Op[]>([])
  const [warning,setWarning]=useState('')
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const latest=useRef({autoRefresh,clean})
  latest.current={autoRefresh,clean}
  useEffect(()=>{
    if(!watch) return
    let active=true
    async function poll(){
      try {
        const paths=await invoke<string[]>('changed')
        if(active && paths.length && latest.current.clean)latest.current.autoRefresh()
        if(active) setWarning(paths.length?tr('External changes')+' · '+paths.join(', '):'')
      } catch(e){if(active)setError(tr(String(e)))}
      if(active) window.setTimeout(()=>{if(active)void poll()},10000)
    }
    void poll()
    return ()=>{active=false}
  },[watch])
  useEffect(()=>{
    if(history) invoke<Op[]>('operations').then(setOps).catch(e=>setError(tr(String(e))))
  },[history,locked])
  async function commit(id?:number){
    if(!await approve(id ? tr('Restore the previous file from local history?') :
      message('Replace {0} reviewed files and keep local backups in SQLite?',copies.length))) return
    setBusy(true)
    try {
      if(id) await invoke('restore',{id})
      else await invoke('apply_copy',{edits:copies.map(c=>({path:c.file,original:c.original,edited:c.text}))})
      lock()
    } catch(e){setError(tr(String(e)));lock()}
    finally {setBusy(false)}
  }
  return <>
    <label><input type="checkbox" checked={watch} onChange={e=>setWatch(e.target.checked)}/> {tr('Watch loaded files')}</label>
    {warning && <p role="alert">{warning}<button onClick={refresh}>{tr('Refresh snapshot')}</button></p>}
    {error && <p role="alert">{error}</p>}
    {locked && <p role="alert">{tr('Disk changed. Export remaining drafts and reopen the folder to refresh the snapshot.')}</p>}
    {history && <section className="ui-panel">
      <h2>{tr('Disk history')}</h2>
      {copies.map(c=><div key={c.file}><strong>{c.file}</strong><pre>{c.diff}</pre></div>)}
      {copies.length>0 && <button disabled={busy||locked} onClick={()=>void commit()}>{message('Apply {0} reviewed files',copies.length)}</button>}
      {details && <pre>{details}</pre>}
      {ops.map(([id,file,status,time])=><p key={id}>{new Date(time*1000).toLocaleString()} · {file} · {status}
        <button onClick={()=>void inspect(id,file)}>{tr('Key history')}</button>{status!=='restored' && <button disabled={busy||locked} onClick={()=>void commit(id)}>{tr('Restore backup')}</button>}</p>)}
    </section>}
  </>
}
