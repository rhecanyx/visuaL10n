import {Suggestions} from './Suggestions'
import {ImportSheet} from './Exchange'
import {literalFormat} from './formats'
import {Native} from './Native'
import { listen } from '@tauri-apps/api/event'
import { useEffect, useMemo, useState } from 'react'
import { invoke, isTauri } from '@tauri-apps/api/core'
import { catalog, csv, quality, type Catalog, type Snapshot } from './catalog'
import { ModuleView, type ModuleName } from './ModuleView'
import { preview, type Draft as Change } from './patch'
import './studio.css'

type Section = ModuleName | 'Overview' | 'Projects'
type Project = { inputs:Snapshot['files'], name:string, data:Catalog, native:boolean }
type Props = { page:Section, go:(page:Section)=>void, light:boolean, theme:()=>void }
const desktop = isTauri()

function download(name:string, text:string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([text], {type:'text/plain;charset=utf-8'}))
  link.download = name
  link.click()
  setTimeout(()=> URL.revokeObjectURL(link.href),30000)
}

export function Studio(props:Props) {
  const {page,go} = props
  const [updateStatus,setUpdateStatus]=useState('')
  const [project,setProject] = useState<Project>()
  const [root,setRoot] = useState('')
  const [recent,setRecent] = useState<string[]>([])
  const [overrides,setOverrides]=useState('')
  const [sources,setSources] = useState(false)
  const [progress,setProgress]=useState(0)
  useEffect(()=>{
    if(!desktop) return
    const sub=listen<number>('scan-progress',e=>setProgress(e.payload))
    return ()=>{void sub.then(stop=>stop())}
  },[])
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const [revision,setRevision] = useState(0)
  const [dirty,setDirty] = useState(false)
  useEffect(()=>{
    if (desktop) invoke<string[]>('recent').then(setRecent).catch(e=>setError(String(e)))
  },[revision])
  useEffect(()=>{
    if (!dirty) return
    function warn(e:BeforeUnloadEvent) {e.preventDefault(); e.returnValue = true}
    window.addEventListener('beforeunload',warn)
    return ()=>window.removeEventListener('beforeunload',warn)
  },[dirty])
  function replace() {
    return !dirty || window.confirm('Discard session drafts and terminology? Export them first if needed.')
  }
  async function open(files?:File[]) {
    if (!replace()) return
    setProgress(0)
    setBusy(true)
    setError('')
    try {
      let snapshot:Snapshot
      if (files) {
        if (files.length>1000 || files.some(f=>f.size>2097152) || files.reduce((n,f)=>n+f.size,0)>67108864)
          throw Error('Choose up to 1,000 files, 2 MiB each and 64 MiB total.')
        const inputs = await Promise.all(files.map(async f=>({path:f.name,text:new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(await f.arrayBuffer())})))
        snapshot = {files:inputs, references:[], sources:0, warnings:[]}
      } else snapshot = await invoke<Snapshot>('scan',{sources})
      for(const line of overrides.split('\n').filter(x=>x.trim())){
        const [path,language,group]=line.split('|').map(x=>x.trim())
        const input=snapshot.files.find(f=>f.path===path)
        if(!input||!language||!group)throw Error('Check mapping '+line)
        input.language=Intl.getCanonicalLocales(language)[0]
        input.group=group
      }
      const data = catalog(snapshot)
      if (!data.files) throw Error(data.warnings.slice(0,5).join('\n') || 'No supported locale files found.')
      setProject({inputs:snapshot.files,name:files ? files[0].name : root,data,native:!files})
      setRevision(n=>n+1)
      setDirty(false)
      go('Overview')
    } catch(e) {setError(String(e))}
    finally {setBusy(false)}
  }
  const showProjects = page === 'Projects' || !project && page === 'Overview'
  return <>
  {showProjects && <main className="content studio">
    <div className="section-kicker">VISUAL10N / LOCAL WORKSPACE</div>
    <h1>Projects</h1>
    <details><summary>Override locale mapping before opening files</summary>
      <textarea aria-label="File mappings" value={overrides} onChange={e=>setOverrides(e.target.value)} placeholder="path | pt-BR | common"/>
    </details>
    <section className="ui-panel">
      <h2>Open translations</h2>
      <p>Choose locale files such as en.json and tr.json. Export before closing or save the desktop workspace explicitly.</p>
      <input type="file" multiple disabled={busy} accept=".xcstrings,.stringsdict,.php,.yaml,.yml,.strings,.jsonc,.json5,.pot,.json,.arb,.po,.xml,.properties,.resx,.xliff,.xlf" onChange={e=>{
        const files = Array.from(e.target.files ?? [])
        e.target.value=''
        if(files.length) void open(files)
      }}/>
    </section>
    {desktop && <section className="ui-panel">
      <h2>Project folder</h2>
      <p>Scan locale files including YAML. Recent folder paths are stored on this device.</p>
      <button disabled={busy} onClick={async()=>{
        try {
          const path = await invoke<string|null>('choose_folder')
          if(path) {setRoot(path); setError('')}
        } catch(e){setError(String(e))}
      }}>Choose folder</button>
      {root && <><p>{root}</p><label><input type="checkbox" disabled={busy} checked={sources} onChange={e=>setSources(e.target.checked)}/> Include source references in this folder</label>
        <button onClick={()=>void (busy ? invoke('cancel') : open())}>{busy?'Cancel scan · '+progress+' paths':'Scan folder'}</button></>}
      {!!recent.length && <details><summary>Recent folders</summary>{recent.map(x=><p key={x}>{x}</p>)}</details>}
    </section>}
    {desktop && <section className="ui-panel">
      <button disabled={dirty||busy} onClick={async()=>{
        try {
          const version=await invoke<string>('update',{approved:null})
          setUpdateStatus(version?'Available · '+version:'No newer version')
          if(version && confirm('Download and install signed version '+version+'? The app may close.')){
            await invoke('update',{approved:version})
            setUpdateStatus('Installation requested. Restart the application.')
          }
        }catch(e){setUpdateStatus(String(e))}
      }}>Check for updates</button>
      <p>{updateStatus}</p>
    </section>}
    {error && <pre role="alert">{error}</pre>}
    {project && <button onClick={()=>go('Overview')}>Return to {project.name}</button>}
  </main>}
  {project && <Workspace key={revision} {...props} project={project} gitAllowed={project.native && root===project.name} mark={()=>setDirty(true)}/>}
  {!project && !showProjects && <ModuleView name={page as ModuleName}/>}
  </>
}

function Workspace({project,gitAllowed,page,go,mark,theme,light}:Props & {project:Project,gitAllowed:boolean,mark:()=>void}) {
  const {data,name} = project
  const [source,setSource] = useState(data.locales.includes('en')?'en':data.locales[0])
  const [target,setTarget] = useState(data.locales.find(x=>x!==source) ?? '')
  const [query,setQuery] = useState('')
  const [filter,setFilter] = useState('')
  const [group,setGroup] = useState('')
  const [start,setStart] = useState(0)
  const [locked,lock]=useState(false)
  useEffect(()=>setStart(0),[page,source,target,query,filter,group])
  const [history,setHistory] = useState<Change[]>([])
  const [cursor,setCursor] = useState(0)
  const [terms,setTerms] = useState<{source:string,target:string,term:string,value:string}[]>([])
  const [detail,setDetail]=useState<[string,string[]]>()
  const [ignored,setIgnored]=useState<Record<string,string>>({})
  const [maxLength,setMaxLength]=useState(0)
  const [reviewed,setReviewed]=useState<{source:string,target:string,term:string,value:string,group:string}[]>([])
  const [git,setGit] = useState<[string,[string,string][]]>()
  const [error,setError] = useState('')
  const groups = useMemo(()=>Array.from(new Set(data.rows.map(r=>r.group))),[data])
  const drafts = useMemo(()=>{
    const result = new Map<string,Change>()
    for(const edit of history.slice(0,cursor)) {
      const key = edit.id+edit.locale
      if(edit.before===edit.value) result.delete(key)
      else result.set(key,edit)
    }
    return result
  },[history,cursor])
  const rows = useMemo(()=>data.rows.map(row=>{
    const original = row.cells.get(source)?.value
    const before = row.cells.get(target)?.value
    const value = drafts.get(row.id+target)?.value ?? before
    const conflict=terms.some(x=>x.source===source && x.target===target && original?.includes(x.term) && value && !value.includes(x.value))
    return {...row, original,before,value,status:conflict?'Terminology':maxLength && value && [...value].length>maxLength?'Length limit':quality(original,value,target)}
  }).filter(r=>r.status!=='Absent'),[data,source,target,drafts,terms,maxLength])
  const sourceRows = rows.filter(r=>r.original!==undefined)
  const ruleKey=(r:typeof rows[number])=>JSON.stringify([r.id,source,target,r.status,r.value])
  const issues = rows.filter(r=>r.status!=='Translated' && !ignored[ruleKey(r)])
  const filled = sourceRows.length - rows.filter(r=>['Missing','Empty','Placeholder mismatch'].includes(r.status)).length
  const memory = rows.filter(r=>r.status==='Translated')
  const filtered = (page==='Issues'?issues:page==='Memory'?memory:rows).filter(r=>
    (page==='Memory' || !filter || r.status===filter) && (!group || r.group===group) &&
    [r.key,r.original,r.value].some(x=>x?.toLowerCase().includes(query.toLowerCase())))
  const changes = [...drafts.values()]
  const known = new Set(sourceRows.map(r=>r.key))
  const used = new Set(data.references.map(r=>r.key))
  const [refFilter,setRefFilter] = useState('')
  const [refLimit,setRefLimit] = useState(100)
  const refs = data.references.filter(r=>r.key.includes(refFilter))
  const [editing,setEditing] = useState('')
  function save(edit:Change) {
    setHistory([...history.slice(0,cursor),edit])
    setCursor(cursor+1)
    setEditing('')
    mark()
  }
  async function persist(){
    try {
      await invoke('resources',{payload:JSON.stringify({terms,reviewed,changes,ignored,maxLength})})
      setError('Saved terms, memory, rules and drafts on this device.')
    } catch(e){setError(String(e))}
  }
  async function recover(){
    if(!confirm('Replace session terms, memory, rules and drafts with the saved workspace?'))return
    try {
      const saved=JSON.parse(await invoke<string>('resources',{payload:null}))
      if(!saved.terms)throw Error('No saved workspace')
      const restored:Change[]=saved.changes??[]
      const byId=new Map(data.rows.map(row=>[row.id,row]))
      for(const c of restored) {
        if(!byId.has(c.id)||!data.locales.includes(c.locale)||byId.get(c.id)?.cells.get(c.locale)?.value!==c.before)
          throw Error('Saved drafts conflict with the current files. No changes loaded.')
      }
      setHistory(restored);setCursor(restored.length)
      setTerms(saved.terms);setReviewed(saved.reviewed??[]);setIgnored(saved.ignored??{})
      setMaxLength(saved.maxLength??0);setError('Loaded saved workspace');mark()
    } catch(e){setError(String(e))}
  }
  const [copy,setCopy] = useState<{file:string,text:string,diff:string}>()
  function destination(e:Change){return data.mapping.get(JSON.stringify([e.group,e.locale]))}
  const [batch,setBatch]=useState<{file:string,text:string,original:string,diff:string}[]>([])
  function prepare(file:string) {
    setCopy(undefined)
    setError('')
    try {
      const input=project.inputs.find(x=>x.path===file)!
      const edits=changes.filter(e=>destination(e)===file)
      for(const edit of edits) {
        const base=data.rows.find(r=>r.id===edit.id)?.cells.get(source)?.value
        if(source===edit.locale || !['Translated','Same as source'].includes(quality(base,edit.value,edit.locale)))
          throw Error('Review source language, empty values and placeholders first.')
      }
      const result=preview(input,edits)
      const item={file,original:input.text,text:result.text,diff:result.patches.map(p=>'− '+p.old+'\n+ '+p.next).join('\n')}
      setCopy(item)
      if(file.endsWith('.json'))setBatch(items=>[...items.filter(x=>x.file!==file),item])
    } catch(e) {setError(String(e))}
  }
  useEffect(()=>{setCopy(undefined);setBatch([]);setError('')},[cursor,history,source,page])
  const report = {name:name.split(/[\\/]/).pop(),source,target,files:data.files,sourceKeys:sourceRows.length,
    filled:target?filled:null, warnings:data.warnings, draftCount:drafts.size,
    issues:issues.map(({group,key,status})=>({group,key,status}))}
  if(page==='Projects') return null
  return <main className="content studio">
    <div className="section-kicker">{name}</div>
    <h1>{page}</h1>
    <div className="ui-toolbar">
      <label>Source <select value={source} onChange={e=>{
        const next=e.target.value
        if(next===target) setTarget(source)
        setSource(next); setEditing('')
      }}>{data.locales.map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Target <select value={target} onChange={e=>{setTarget(e.target.value);setEditing('')}}>
        {!target && <option value="">None</option>}
        {data.locales.filter(x=>x!==source).map(x=><option key={x}>{x}</option>)}
      </select></label>
      <button onClick={()=>go('History')}>Review drafts ({changes.length})</button>
      <button onClick={()=>go('Projects')}>Open project</button>
    </div>
    {gitAllowed && <Native copies={batch} locked={locked} lock={()=>lock(true)} history={page==='History'}/>}
    {gitAllowed && ['Glossary','History','Memory','Settings'].includes(page) && <>
      <button onClick={()=>void persist()}>Save workspace locally</button>
      <button onClick={()=>void recover()}>Load workspace</button>
      {page!=='History' && <p role="status">{error}</p>}
    </>}
    {!target && <p>Open two locales together to compare translations.</p>}
    {!!data.warnings.length && <details><summary>{data.warnings.length} scan warnings</summary>
      <pre>{data.warnings.join('\n')}</pre></details>}
    {page==='Overview' && <>
      <div className="ui-report-grid">
        <button onClick={()=>go('Translations')}>{sourceRows.length} source strings</button>
        <button onClick={()=>go('Issues')}>{target?issues.length:'—'} review items</button>
        <button onClick={()=>go('Reports')}>{target && sourceRows.length ? filled+' / '+sourceRows.length:'—'} filled and matching placeholders</button>
        <button onClick={()=>go('Source Scan')}>{data.sources?data.references.length:'—'} static references</button>
      </div>
      <section className="ui-panel"><h2>{data.files} files · {data.locales.join(' / ')}</h2>
        {groups.map(x=><button key={x} onClick={()=>{setGroup(x);setQuery('');setFilter('');go('Translations')}}>{x}</button>)}
      </section></>}
    {['Translations','Compare','Issues','Memory'].includes(page) && <>
      <div className="ui-toolbar">
        <input className="ui-search" placeholder="Search keys and translations" value={query} onChange={e=>setQuery(e.target.value)}/>
        <select aria-label="File group" value={group} onChange={e=>setGroup(e.target.value)}>
          <option value="">All groups</option>{groups.map(x=><option key={x}>{x}</option>)}
        </select>
        {page!=='Memory' && <select aria-label="Status" value={filter} onChange={e=>setFilter(e.target.value)}>
          <option value="">All statuses</option>{[...new Set(rows.map(r=>r.status))].map(x=><option key={x}>{x}</option>)}
        </select>}
      </div>
      {page==='Memory' && <>
        <p>Review matching translations below. Save or reload reviewed entries from Glossary.</p>
        {reviewed.map((r,i)=><p key={i}>{r.group} · {r.term} → {r.value}
          <button onClick={()=>setReviewed(reviewed.filter((_,j)=>j!==i))}>Remove</button></p>)}
        <button onClick={()=>download('memory.json',JSON.stringify(reviewed,null,2))}>Export reviewed memory</button>
      </>}
      {page==='Translations' && !changes.length && <ImportSheet key={source+':'+target} source={source} target={target} data={data} apply={items=>{
        setHistory(items);setCursor(items.length);mark();go('History')
      }}/>}
      <div className="ui-table-wrap grid-window" key={[page,source,target,query,filter,group].join('|')} onScroll={e=>{
        if(!editing) setStart(Math.max(0,Math.floor(e.currentTarget.scrollTop/84)-8))
      }}><table className="ui-table"><thead><tr><th>Key</th><th>{source}</th><th>{target}</th><th>Review</th></tr></thead>
        <tbody>
          {start>0 && <tr aria-hidden="true" style={{height:start*84}}/>}
          {filtered.slice(start,start+40).map(r=>
          <tr key={r.id}><td><div>{r.key}<small>{r.group}</small></div></td><td><div>{r.original??'—'}</div></td>
            <td>{editing===r.id && page==='Translations' ?
              <form onSubmit={e=>{
                e.preventDefault()
                const value=String(new FormData(e.currentTarget).get('value'))
                save({id:r.id,group:r.group,key:r.key,before:r.before,value,locale:target})
              }}>
                <textarea name="value" defaultValue={r.value} aria-label={r.key}/>
                <button>Save draft</button><button type="button" onClick={()=>setEditing('')}>Cancel</button>
                {reviewed.filter(x=>x.source===source && x.target===target && x.term===r.original).map((x,i)=><p key={i}>Reviewed · {x.group} · {x.value}</p>)}
                {memory.filter(m=>m.id!==r.id && m.original===r.original).slice(0,3).map(m=><p key={m.id}>Match · {m.value}</p>)}
              </form> : <div>{r.value??'—'}</div>}</td>
            <td>{page==='Issues' && <button onClick={()=>{
              const reason=prompt('Why should this finding be ignored?')?.trim()
              if(reason){setIgnored({...ignored,[ruleKey(r)]:reason});mark()}
            }}>Ignore</button>}{page==='Memory' && <button onClick={()=>{
              setReviewed([...reviewed,{source,target,group:r.group,term:r.original!,value:r.value!}]);mark()
            }}>Mark reviewed</button>}{target?r.status:'—'}{target && r.original!==undefined && <button onClick={()=>{setEditing(r.id);go('Translations')}}>Edit</button>}</td></tr>)}{filtered.length>start+40 && <tr aria-hidden="true" style={{height:(filtered.length-start-40)*84}}/>}
        </tbody>
      </table></div>
      <small>{filtered.length} results</small>
    </>}
    {page==='History' && <>
      <p>Save locally on desktop or export before closing.</p>
      <button disabled={!cursor} onClick={()=>setCursor(cursor-1)}>Undo</button>
      <button disabled={cursor===history.length} onClick={()=>setCursor(cursor+1)}>Redo</button>
      <button disabled={!changes.length} onClick={()=>download('drafts.json',JSON.stringify(changes,null,2))}>Export changes</button>
      <section className="ui-panel">
        <h2>Preview changes</h2>
        {gitAllowed && <p>Preview adds a JSON file to the review list above. Select files to remove them.</p>}
        {gitAllowed && batch.map(x=><button key={x.file} onClick={()=>setBatch(batch.filter(b=>b.file!==x.file))}>Remove {x.file}</button>)}
        <p>JSON supports existing strings and simple new root keys. Other editable formats export separate copies.</p>
        {[...new Set(changes.map(e=>destination(e)))].map(file=>
          file && (file.endsWith('.json') || literalFormat.test(file)) && <button key={file} onClick={()=>prepare(file)}>Preview {file}</button>)}
        {error && <p role="alert">{error}</p>}
        {copy && <><pre>{copy.diff}</pre><button onClick={()=>download('edited-'+copy.file.split('/').pop(),copy.text)}>Download reviewed copy</button></>}
      </section>
      {changes.map(x=><section className="ui-panel" key={x.id+x.locale}><strong>{x.group} · {x.locale} · {x.key}</strong>
        <pre>− {x.before??'∅'}{'\n'}+ {x.value}</pre></section>)}
    </>}
    {page==='Reports' && <>
      <button onClick={()=>download('workspace.json',JSON.stringify({source,target,mappings:project.inputs.filter(f=>f.language).map(({path,language,group})=>({path,language,group}))},null,2))}>Export settings</button>
      <button onClick={()=>download('report.md','# Translation review\n\n'+report.issues.map(x=>'- '+[x.group,x.key,x.status].join(' · ').replace(/[<>]/g,'')).join('\n'))}>Markdown</button>
      <button onClick={()=>download('report.html','<!doctype html><meta charset="utf-8"><title>Translation review</title><pre>'+JSON.stringify(report,null,2).replaceAll('&','&amp;').replaceAll('<','&lt;')+'</pre>')}>HTML</button>
      <pre>{JSON.stringify({...report,issues:report.issues.length},null,2)}</pre>
      <button onClick={()=>download('report.json',JSON.stringify(report,null,2))}>JSON report</button>
      <button onClick={()=>download('matrix.csv',csv([['Group','Key',source,target,'Status'],...rows.map(r=>[r.group,r.key,r.original??'',r.value??'',r.status])]))}>Matrix CSV</button>
    </>}
    {page==='Source Scan' && (data.sources ? <>
      <p>{data.sources} files · Heuristic matches may include comments and dynamic usage may be missed.</p>
      <input className="ui-search" placeholder="Filter references" value={refFilter} onChange={e=>setRefFilter(e.target.value)}/>
      <details><summary>Unused candidates</summary>{sourceRows.filter(r=>!used.has(r.key)).map(r=><p key={r.id}>{r.group} · {r.key}</p>)}</details>
      {refs.slice(0,refLimit).map((r,i)=><p key={i}>{r.path}:{r.line} · {r.key} · {known.has(r.key)?'Found':'Missing candidate'}</p>)}
      {refs.length>refLimit && <button onClick={()=>setRefLimit(refLimit+100)}>Show more</button>}
    </>:<p>No source files scanned. Enable source references when opening a desktop folder.</p>)}
    {page==='Glossary' && <>
      <form onSubmit={e=>{
        e.preventDefault()
        const fields=new FormData(e.currentTarget)
        setTerms([...terms,{source,target,term:String(fields.get('term')),value:String(fields.get('value'))}])
        mark();e.currentTarget.reset()
      }}>
        <input required name="term" placeholder="Term"/><input required name="value" placeholder="Preferred translation"/>
        <button disabled={!target}>Add to session</button>
      </form>
      <button disabled={!terms.length} onClick={()=>download('terms.json',JSON.stringify(terms,null,2))}>Export terms</button>
      {terms.map((t,i)=><p key={i}>{t.source} → {t.target} · {t.term} → {t.value}
        <button onClick={()=>setTerms(terms.filter((_,j)=>i!==j))}>Remove</button></p>)}
    </>}
    {page==='Git' && <>
      {gitAllowed?<button onClick={async()=>{
        setError('');setGit(undefined)
        try { setGit(await invoke<[string,[string,string][]]>('git_status')) }
        catch(e){setError(String(e))}
      }}>Read repository status</button>:<p>Scan a repository root in the desktop app first.</p>}
      {error && <p role="alert">{error}</p>}
      {gitAllowed && <button onClick={()=>void invoke<[string,string[]]>('git_detail').then(setDetail).catch(e=>setError(String(e)))}>Review diff and commits</button>}
      {detail && <><pre>{detail[0]}</pre>{detail[1].map(x=><p key={x}>{x}</p>)}</>}
      {git && <><h2>{git[0]} · {git[1].length} changes</h2>{git[1].map(([file,status])=><p key={file}>{file} · {status}</p>)}</>}
    </>}
    {page==='Settings' && <section className="ui-panel"><h2>Quality rules</h2>
      <label>Maximum target characters (0 disables) <input type="number" min="0" value={maxLength} onChange={e=>{setMaxLength(Math.max(0,Number(e.target.value)));mark()}}/></label>
      {Object.entries(ignored).map(([key,reason])=><p key={key}>{JSON.parse(JSON.parse(key)[0])[1]} · {reason} <button onClick={()=>{
        const next={...ignored};delete next[key];setIgnored(next);mark()
      }}>Recheck</button></p>)}
      <h2>Appearance</h2><button onClick={theme}>{light?'Dark':'Light'} theme</button>
      <p>Local saving is optional on desktop. External translation requests require confirmation.</p></section>}
    {page==='AI Translate' && (desktop ? <Suggestions key={source+':'+target} source={source} target={target} rows={sourceRows} save={save}/> : <p>Open the desktop app to configure a provider.</p>)}
  </main>
}
