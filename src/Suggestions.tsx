import {approve} from './dialog'
import type {JobCounter} from './report'
import {estimate,amount} from './pricing'
import {useRef} from 'react'
import {tr,message as formatMessage} from './locales'
import {Batch} from './Batch'
import {invoke} from '@tauri-apps/api/core'
import {useState} from 'react'
import {quality,type Row} from './catalog'
import type {Draft} from './patch'

export function Suggestions({count,source,target,rows,save}:{count:JobCounter,source:string,target:string,rows:Row[],save:(change:Draft)=>void}){
  const [id,select]=useState('')
  const [local,setLocal]=useState(true)
  const [model,setModel]=useState('')
  const [message,setMessage]=useState('')
  const [result,setResult]=useState('')
  const [busy,setBusy]=useState(false)
  const row=rows.find(r=>r.id===id)
  const text=row?.cells.get(source)?.value
  const [rates,setRates]=useState({input:0,output:0,limit:0})
  const spent=useRef(0)
  const [reserved,setReserved]=useState(0)
  const cost=estimate(rates,local,[text??''])
  function reserve(value:number){
    if(!Number.isFinite(value)||value+spent.current>rates.limit)return false
    spent.current+=value
    setReserved(spent.current)
    return true
  }
  const check=quality(text,result,target)
  return <section className="ui-panel">
    <fieldset disabled={busy}>
      <label>{tr('Provider')} <select value={local?'local':'cloud'} onChange={e=>{setLocal(e.target.value==='local');setResult('');setModel('')}}>
        <option value="local">Ollama · localhost</option><option value="cloud">OpenAI · paid API</option>
      </select></label>
      <label>{tr('Model')} <input aria-label={tr('Model')} value={model} onChange={e=>{setModel(e.target.value);setRates({...rates,input:0,output:0})}} placeholder={tr('Model ID')}/></label>
      {!local && <div>
        <p>OpenAI · USD per million tokens for the selected model. Estimates only. Reservations include retries and last until you leave this panel.</p>
        {(['input','output','limit'] as const).map(k=><label key={k}>{k==='limit'?'USD limit':k}
          <input type="number" min="0" step="any" value={rates[k]||''} onChange={e=>setRates({...rates,[k]:Number(e.target.value)})}/>
        </label>)}
        <p>Reserved {amount(reserved)} · Next request {amount(cost)}</p>
      </div>}
      {!local && <form onSubmit={async e=>{
        e.preventDefault()
        const secret=String(new FormData(e.currentTarget).get('key')).trim()
        e.currentTarget.reset()
        try{await invoke('store_key',{secret});setMessage(tr('Credential updated'))}
        catch(e){setMessage(tr(String(e)))}
      }}>
        <label>{tr('OpenAI key')} <input name="key"  type="password" autoComplete="off" required/></label>
        <button>{tr('Save to OS vault')}</button>
        <button type="button" onClick={()=>void invoke('store_key',{secret:''}).then(()=>setMessage(tr('Credential deleted'))).catch(e=>setMessage(tr(String(e))))}>{tr('Remove key')}</button>
      </form>}
      <label>{tr('Source key')} <select aria-label={tr('Source key')} value={id} onChange={e=>{select(e.target.value);setResult('')}}>
        <option value="">{tr('Choose one source string')}</option>
        {rows.map(r=><option key={r.id} value={r.id}>{r.group} · {r.key}</option>)}
      </select></label>
      <pre>{text}</pre>
      <button disabled={!model||!text||!target||(!local&&reserved+cost>rates.limit)} onClick={async()=>{
        if(!text)return
        if(!await approve(formatMessage('Send {0} strings ({1} characters) from {2} to {3} via {4}? Retries may incur charges.',1,text.length,source,target,(local?'Ollama':'OpenAI')+' / '+model)))return
        if(!local&&!reserve(cost)){setMessage(tr('Budget exceeded'));return}
        setBusy(true);setResult('');setMessage('')
        count('requested')
        try{setResult(await invoke<string>('suggest',{text,source,target,model,local}));count('received')}
        catch(e){count('failed');setMessage(tr(String(e)))}
        finally{setBusy(false)}
      }}>{tr(busy?'Waiting for provider…':'Request one suggestion')}</button>
      <p role="status">{message}</p>
      {row && result && <>
        <textarea aria-label={tr('Review suggestion')} value={result} onChange={e=>setResult(e.target.value)}/>
        <p>{tr(check)}</p>
        <button disabled={!['Translated','Same as source'].includes(check)} onClick={async()=>{
          if(!await approve(tr('Use this suggestion as the current draft?')))return
          count('accepted')
          save({id,locale:target,key:row.key,group:row.group,value:result,before:row.cells.get(target)?.value})
          setResult('')
        }}>{tr('Accept as draft')}</button>
        <button onClick={()=>{count('rejected');setResult('')}}>{tr('Reject')}</button>
      </>}
    </fieldset>
    <Batch count={count} rates={rates} reserve={reserve} reserved={reserved} key={model+String(local)} rows={rows} source={source} target={target} local={local} model={model} save={save}/>
  </section>
}
