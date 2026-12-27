import {tr} from './locales'
import {Batch} from './Batch'
import {invoke} from '@tauri-apps/api/core'
import {useState} from 'react'
import {quality,type Row} from './catalog'
import type {Draft} from './patch'

export function Suggestions({source,target,rows,save}:{source:string,target:string,rows:Row[],save:(change:Draft)=>void}){
  const [id,select]=useState('')
  const [local,setLocal]=useState(true)
  const [model,setModel]=useState('')
  const [message,setMessage]=useState('')
  const [result,setResult]=useState('')
  const [busy,setBusy]=useState(false)
  const row=rows.find(r=>r.id===id)
  const text=row?.cells.get(source)?.value
  const check=quality(text,result,target)
  return <section className="ui-panel">
    <fieldset disabled={busy}>
      <label>Provider <select value={local?'local':'cloud'} onChange={e=>{setLocal(e.target.value==='local');setResult('');setModel('')}}>
        <option value="local">Ollama · localhost</option><option value="cloud">OpenAI · paid API</option>
      </select></label>
      <input aria-label="Model" value={model} onChange={e=>setModel(e.target.value)} placeholder="Model ID"/>
      {!local && <form onSubmit={async e=>{
        e.preventDefault()
        const secret=String(new FormData(e.currentTarget).get('key')).trim()
        e.currentTarget.reset()
        try{await invoke('store_key',{secret});setMessage('Credential updated')}
        catch(e){setMessage(String(e))}
      }}>
        <input name="key" type="password" autoComplete="off" placeholder="OpenAI key" required/>
        <button>{tr('Save to OS vault')}</button>
        <button type="button" onClick={()=>void invoke('store_key',{secret:''}).then(()=>setMessage('Credential deleted')).catch(e=>setMessage(String(e)))}>{tr('Remove key')}</button>
      </form>}
      <select aria-label="Source key" value={id} onChange={e=>{select(e.target.value);setResult('')}}>
        <option value="">{tr('Choose one source string')}</option>
        {rows.map(r=><option key={r.id} value={r.id}>{r.group} · {r.key}</option>)}
      </select>
      <pre>{text}</pre>
      <button disabled={!model||!text||!target} onClick={async()=>{
        if(!confirm('Send the displayed string and '+source+' → '+target+' to '+(local?'local Ollama':'OpenAI (charges may apply)')+' using '+model+'?'))return
        setBusy(true);setResult('');setMessage('')
        try{setResult(await invoke<string>('suggest',{text,source,target,model,local}))}
        catch(e){setMessage(String(e))}
        finally{setBusy(false)}
      }}>{busy?'Waiting for provider…':'Request one suggestion'}</button>
      <p role="status">{message}</p>
      {row && result && <>
        <textarea aria-label="Review suggestion" value={result} onChange={e=>setResult(e.target.value)}/>
        <p>{check}</p>
        <button disabled={!['Translated','Same as source'].includes(check)} onClick={()=>{
          if(!confirm('Use this suggestion as the current draft?'))return
          save({id,locale:target,key:row.key,group:row.group,value:result,before:row.cells.get(target)?.value})
          setResult('')
        }}>{tr('Accept as draft')}</button>
        <button onClick={()=>setResult('')}>{tr('Reject')}</button>
      </>}
    </fieldset>
    <Batch key={model+String(local)} rows={rows} source={source} target={target} local={local} model={model} save={save}/>
  </section>
}
