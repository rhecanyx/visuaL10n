import { useEffect,useState } from 'react'
import {invoke} from '@tauri-apps/api/core'

type Op=[number,string,string,number]
export function Native({copies,history,locked,lock}:{
  copies:{file:string,text:string,original:string,diff:string}[],history:boolean,locked:boolean,lock:()=>void
}) {
  const [ops,setOps]=useState<Op[]>([])
  const [warning,setWarning]=useState('')
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const [watch,setWatch]=useState(false)
  useEffect(()=>{
    if(!watch) return
    let active=true
    async function poll(){
      try {
        const paths=await invoke<string[]>('changed')
        if(active) setWarning(paths.length?'External changes · '+paths.join(', '):'')
      } catch(e){if(active)setError(String(e))}
      if(active) window.setTimeout(()=>{if(active)void poll()},10000)
    }
    void poll()
    return ()=>{active=false}
  },[watch])
  useEffect(()=>{
    if(history) invoke<Op[]>('operations').then(setOps).catch(e=>setError(String(e)))
  },[history,locked])
  async function commit(id?:number){
    if(!window.confirm(id ? 'Restore the previous file from local history?' :
      'Replace '+copies.length+' reviewed JSON files and keep local backups in SQLite?')) return
    setBusy(true)
    try {
      if(id) await invoke('restore',{id})
      else await invoke('apply_copy',{edits:copies.map(c=>({path:c.file,original:c.original,edited:c.text}))})
      lock()
    } catch(e){setError(String(e));lock()}
    finally {setBusy(false)}
  }
  return <>
    <label><input type="checkbox" checked={watch} onChange={e=>setWatch(e.target.checked)}/> Watch loaded files</label>
    {warning && <p role="alert">{warning}</p>}
    {error && <p role="alert">{error}</p>}
    {locked && <p role="alert">Disk changed. Export remaining drafts and reopen the folder to refresh the snapshot.</p>}
    {history && <section className="ui-panel">
      <h2>Disk history</h2>
      {copies.map(c=><div key={c.file}><strong>{c.file}</strong><pre>{c.diff}</pre></div>)}
      {copies.length>0 && <button disabled={busy||locked||!!warning} onClick={()=>void commit()}>Apply {copies.length} reviewed files</button>}
      {ops.map(([id,file,status,time])=><p key={id}>{new Date(time*1000).toLocaleString()} · {file} · {status}
        {status!=='restored' && <button disabled={busy||locked} onClick={()=>void commit(id)}>Restore backup</button>}</p>)}
    </section>}
  </>
}
