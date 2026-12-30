import {savedWorkspace} from './savedWorkspace'
import {flushSync} from 'react-dom'
import {Settings,type Preferences} from './Settings'
import {TranslationEditor} from './TranslationEditor'
import {approve,requestText} from './dialog'
import {markdown,summarize,type JobEvent,type ReviewRow} from './report'
import {bytes,readInput,type Encoding} from './encoding'
import {evaluate} from './rules'
import {tr,message} from './locales'
import {structural} from './structure'
import {Suggestions} from './Suggestions'
import {ImportSheet} from './Exchange'
import {literalFormat} from './formats'
import {Native} from './Native'
import { listen } from '@tauri-apps/api/event'
import { useEffect, useMemo, useRef, useState } from 'react'
import { invoke, isTauri } from '@tauri-apps/api/core'
import {Coverage} from './LanguageOverview'
import {translation} from './coverage'
import { alignDictionaries, scriptDictionary, catalog, csv, type Catalog, type Snapshot } from './catalog'
import type { ModuleName } from './ModuleView'
import { preview, type Draft as Change } from './patch'
import './studio.css'

type Section = ModuleName | 'Overview' | 'Projects'
type Project = { inputs:Snapshot['files'], name:string, data:Catalog, native:boolean }
type Props = Preferences & { page:Section, go:(page:Section)=>void }
const desktop = isTauri()

function profile(path:string){
  const ext=path.split('.').pop()!
  if(/^(xlf|xliff|ts)$/.test(ext))return 'Embedded targets only'
  if(/^(yaml|yml)$/.test(ext))return 'Scalar values · shared anchors locked'
  if(/^(csv|tsv)$/.test(ext))return 'Mapped locale cells'
  if(ext==='php')return 'Static array strings'
  if(ext==='xcstrings')return 'Existing string units and variations'
  if(ext==='json')return 'String values and structural edits'
  return 'Existing strings only'
}

function download(name:string, text:string,encoding?:Encoding) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([bytes(text,encoding)], {type:'application/octet-stream'}))
  link.download = name
  link.click()
  setTimeout(()=> URL.revokeObjectURL(link.href),30000)
}

export function Studio(props:Props) {
  const {page,go} = props
  const [project,setProject] = useState<Project>()
  const [root,setRoot] = useState('')
  const [recent,setRecent] = useState<string[]>([])
  const [columns,setColumns]=useState('')
  const [overrides,setOverrides]=useState('')
  const [unassigned,setUnassigned]=useState<string[]>([])
  const [appliedMappings,setAppliedMappings]=useState('')
  const [suggestedGroups,setSuggestedGroups]=useState<string[]>([])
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
    if (desktop) invoke<string[]>('recent').then(setRecent).catch(e=>setError(tr(String(e))))
  },[revision])
  useEffect(()=>{
    if (!dirty) return
    function warn(e:BeforeUnloadEvent) {e.preventDefault(); e.returnValue = true}
    window.addEventListener('beforeunload',warn)
    return ()=>window.removeEventListener('beforeunload',warn)
  },[dirty])
  const latest=useRef({dirty,busy,root,revision})
  latest.current={dirty,busy,root,revision}
  async function replace() {
    return !dirty || await approve(tr('Discard session drafts and terminology? Export them first if needed.'))
  }
  async function open(files?:File[],background=false) {
    if (latest.current.busy || (background?latest.current.dirty:!await replace())) return
    setProgress(0)
    setBusy(true)
    setError('')
    try {
      let snapshot:Snapshot
      if (files) {
        if (files.length>1000 || files.some(f=>f.size>2097152) || files.reduce((n,f)=>n+f.size,0)>67108864)
          throw Error('Choose up to 1,000 files, 2 MiB each and 64 MiB total.')
        const inputs = await Promise.all(files.map(readInput))
        snapshot = {files:inputs, references:[], sources:0, warnings:[]}
      } else snapshot = await invoke<Snapshot>('scan',{sources,include:overrides.split('\n').map(line=>line.split('|')[0].trim()).filter(Boolean)})
      if(background && (latest.current.dirty || latest.current.root!==root || latest.current.revision!==revision))return
      if(columns.trim())for(const file of snapshot.files){
        if(/\.(csv|tsv)$/.test(file.path))file.columns=columns.split('|').map(c=>c.trim())
      }
      let mappings=overrides
      if(!files && project?.native && project.name===root){
        const moved=new Map<string,string>()
        const paths=new Set(snapshot.files.map(f=>f.path))
        const previous=new Set(project.inputs.map(f=>f.path))
        for(const old of project.inputs){
          if(paths.has(old.path))continue
          const same=snapshot.files.filter(f=>!previous.has(f.path) && (f.raw??f.text)===(old.raw??old.text) && f.path.split('.').pop()===old.path.split('.').pop())
          if(same.length===1 && project.inputs.filter(f=>(f.raw??f.text)===(old.raw??old.text)).length===1)moved.set(old.path,same[0].path)
        }
        mappings=overrides.split('\n').map(line=>{const [path,...rest]=line.split('|');return [moved.get(path.trim())??path,...rest].join('|')}).join('\n')
      }
      for(const line of mappings.split('\n').filter(x=>x.trim())){
        const [path,language,group]=line.split('|').map(x=>x.trim())
        const input=snapshot.files.find(f=>f.path===path)
        if(!input||!language||!group)throw Error('Check mapping '+line)
        try{input.language=Intl.getCanonicalLocales(language.replaceAll('_','-'))[0]}
        catch{
          if(!/^[\w.-]{1,48}$/.test(language))throw Error('Invalid locale alias')
          input.language=language
        }
        input.group=group
      }
      alignDictionaries(snapshot.files)
      if(!files && project?.native && project.name===root){
        const previous=new Map(project.inputs.map(f=>[f.path,f]))
        snapshot.files=snapshot.files.map(f=>{
          const old=previous.get(f.path)
          return old && old.encoding===f.encoding && old.text===f.text && old.raw===f.raw && old.language===f.language && old.group===f.group && JSON.stringify(old.columns)===JSON.stringify(f.columns) ? old : f
        })
      }
      const data = catalog(snapshot)
      const candidates=[...(snapshot.candidates??[]),...snapshot.files.filter(f=>!data.accepted.has(f.path)).map(f=>f.path)]
      setUnassigned(candidates.sort())
      setSuggestedGroups([...new Set(data.rows.map(r=>r.group))])
      if (!data.files) throw Error(data.warnings.slice(0,5).join('\n') || (candidates.length?tr('Assign language'):tr('Open translations')))
      setOverrides(mappings)
      setAppliedMappings(mappings)
      if(background){setProject({inputs:snapshot.files,name:root,data,native:true});return}
      setProject({inputs:snapshot.files,name:files ? files[0].name : root,data,native:!files})
      setRevision(n=>n+1)
      setDirty(false)
      go('Overview')
    } catch(e) {setError(tr(String(e)))}
    finally {setBusy(false)}
  }
  const showProjects = page === 'Projects' || !project && page === 'Overview'
  return <>
  {showProjects && <main className="content studio">
    <div className="section-kicker">{tr('Workspace')}</div>
    <h1>{tr('Projects')}</h1>
    {!!unassigned.length && <section className="ui-panel">
      <h2>{tr('Assign language')} · {unassigned.length}</h2>
      <form className="term-form" onSubmit={e=>{
        e.preventDefault()
        const values=new FormData(e.currentTarget)
        const path=String(values.get('file'))
        const locale=String(values.get('locale')).trim()
        const group=String(values.get('group')).trim()
        if(!locale||!group||/[|\r\n]/.test(path+locale+group)){setError(tr('Check mapping'));return}
        setOverrides(old=>[...old.split('\n').filter(x=>x.trim()&&x.split('|')[0].trim()!==path),[path,locale,group].join(' | ')].join('\n'))
        setUnassigned(old=>old.filter(x=>x!==path))
        setError('')
        e.currentTarget.reset()
      }}>
        <label>{tr('File')}<select name="file">{unassigned.map(path=><option key={path}>{path}</option>)}</select></label>
        <label>{tr('Language')}<input name="locale" placeholder="tr" required/></label>
        <label>{tr('File group')}<input name="group" list="suggested-groups" defaultValue={suggestedGroups.length===1?suggestedGroups[0]:'common'} required/></label>
        <datalist id="suggested-groups">{suggestedGroups.map(g=><option key={g} value={g}/>)}</datalist>
        <button>{tr('Assign language')}</button>
      </form>
    </section>}
    {overrides && overrides!==appliedMappings && <p role="status">{tr('Scan again')}</p>}
    <details className="mappings"><summary>{tr('Override locale mapping before opening files')}</summary>
      <label>CSV / TSV <input value={columns} name="columns" placeholder="Key | en | tr | -" onChange={e=>setColumns(e.target.value)}/></label>
      <label>{tr('File mappings')}<textarea name="mappings"  aria-label={tr('File mappings')} value={overrides} onChange={e=>setOverrides(e.target.value)} placeholder="path | pt-BR | common"/></label>
    </details>
    <div className="project-actions"><section className="ui-panel">
      <h2>{tr('Open translations')}</h2>
      <p>{tr('Choose locale files such as en.json and tr.json. Export before closing or save the desktop workspace explicitly.')}</p>
      <input type="file" name="locales" aria-label={tr('Open translations')} multiple disabled={busy} accept=".js,.mjs,.cjs,.csv,.tsv,.ts,.xcstrings,.stringsdict,.php,.yaml,.yml,.strings,.jsonc,.json5,.pot,.json,.arb,.po,.xml,.properties,.resx,.xliff,.xlf" onChange={e=>{
        const files = Array.from(e.target.files ?? [])
        e.target.value=''
        if(files.length) void open(files)
      }}/>
    </section>
    {desktop && <section className="ui-panel">
      <h2>{tr('Project folder')}</h2>
      <p>{tr('Scan locale files including YAML. Recent folder paths are stored on this device.')}</p>
      <button className="primary" disabled={busy} onClick={async()=>{
        try {
          const path = await invoke<string|null>('choose_folder')
          if(path) {if(path!==root){setUnassigned([]);setSuggestedGroups([]);if(root)setOverrides('')}setRoot(path); setError('')}
        } catch(e){setError(tr(String(e)))}
      }}>{tr('Choose folder')}</button>
      {root && <><p>{root}</p><label><input type="checkbox" disabled={busy} name="scanSources" checked={sources} onChange={e=>setSources(e.target.checked)}/> {tr('Include source references in this folder')}</label>
        <button onClick={()=>void (busy ? invoke('cancel') : open())}>{busy?tr('Cancel')+' · '+progress:tr('Scan folder')}</button></>}
      {!!recent.length && <details><summary>{tr('Recent folders')}</summary>{recent.map(x=><p key={x}>{x}</p>)}</details>}
    </section>}
    </div>
    {error && <pre role="alert">{error}</pre>}
    {project && <button onClick={()=>go('Overview')}>{tr('Overview')} · {project.name}</button>}
  </main>}
  {!showProjects && error && <p role="alert">{error}</p>}
  {project && <Workspace unassigned={unassigned.length} autoRefresh={()=>void open(undefined,true)} clean={!dirty&&!busy} key={revision} {...props} project={project} gitAllowed={project.native && root===project.name} refresh={()=>void open()} mark={()=>setDirty(true)}/>}
  {!project && page==='Settings' && <Settings {...props} clean={!busy} />}
  {!project && !showProjects && page!=='Settings' && <main className="content studio"><h1>{tr(page)}</h1><button onClick={()=>go('Projects')}>{tr('Open project')}</button></main>}
  </>
}

function similarity(a:string,b:string){
  const pairs=(s:string)=>new Set((s.toLocaleLowerCase().match(/.(?=.)/gu)??[]).map((_,i)=>s.slice(i,i+2).toLowerCase()))
  if(a===b)return 1
  const left=pairs(a),right=pairs(b)
  return 2*[...left].filter(x=>right.has(x)).length/Math.max(1,left.size+right.size)
}

function Workspace({unassigned,autoRefresh,clean,project,refresh,gitAllowed,page,go,mark,light,setLight,language,setLanguage}:Props & {unassigned:number,autoRefresh:()=>void,clean:boolean,project:Project,refresh:()=>void,gitAllowed:boolean,mark:()=>void}) {
  const {data,name} = project
  const [source,setSource] = useState(()=>{
    const scripts=new Set(project.inputs.filter(scriptDictionary).map(f=>f.path))
    const fixed=data.locales.find(locale=>data.rows.some(row=>{
      const cell=row.cells.get(locale)
      return cell?.readOnly&&!scripts.has(cell.file)&&!data.mapping.has(JSON.stringify([row.group,locale]))
    }))
    return fixed??data.locales.find(l=>l===localStorage.getItem('preferredSource'))??(data.locales.includes('en')?'en':data.locales[0])
  })
  const [target,setTarget] = useState(data.locales.find(x=>x!==source) ?? '')
  useEffect(()=>{
    const first=data.locales.includes(source)?source:data.locales[0]
    setSource(first)
    if(!data.locales.includes(target)||first===target)setTarget(data.locales.find(l=>l!==first)??'')
    if(group && !data.rows.some(r=>r.group===group))setGroup('')
  },[data])
  const [query,setQuery] = useState('')
  const [exact,setExact] = useState(false)
  const [filter,setFilter] = useState('')
  const [group,setGroup] = useState('')
  const narrow=useMemo(()=>window.matchMedia('(max-width: 719px), (min-width: 761px) and (max-width: 999px)'),[])
  const [compact,setCompact]=useState(narrow.matches)
  useEffect(()=>{
    const update=()=>setCompact(narrow.matches)
    narrow.addEventListener('change',update)
    return ()=>narrow.removeEventListener('change',update)
  },[narrow])
  const rowHeight=compact?168:84
  const [start,setStart] = useState(0)
  const [watch,setWatch]=useState(false)
  const [locked,lock]=useState(false)
  useEffect(()=>setStart(0),[page,source,target,query,filter,group,compact])
  const [history,setHistory] = useState<Change[]>([])
  const [cursor,setCursor] = useState(0)
  const [terms,setTerms] = useState<{source:string,target:string,term:string,value:string}[]>([])
  const [detail,setDetail]=useState<[string,string[]]>()
  const [ignored,setIgnored]=useState<Record<string,string>>({})
  const [rules,setRules]=useState({preserveWhitespace:false,checkPunctuation:false,forbidden:''})
  const [maxLength,setMaxLength]=useState(0)
  const [reviewed,setReviewed]=useState<{id?:string,source:string,target:string,term:string,value:string,group:string}[]>([])
  const [git,setGit] = useState<[string,[string,string][]]>()
  const [error,setError] = useState('')
  const editableFiles=useMemo(()=>{
    const paths=new Set<string>()
    for(const row of data.rows)for(const cell of row.cells.values())if(!cell.readOnly)paths.add(cell.file)
    return paths
  },[data])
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
    const original = translation(row,source,drafts)
    const before = row.cells.get(target)?.value
    const value = drafts.get(row.id+target)?.value ?? before
    let status:string=evaluate(original,value,source,target,{terms,maxLength,rules})
    const po=row.cells.get(target)?.po
    if(po?.flags.includes('fuzzy') && ['Translated','Same as source'].includes(status))status='Fuzzy'
    return {...row, original,before,value,status,po,note:row.cells.get(target)?.note||row.cells.get(source)?.note}
  }).filter(r=>r.status!=='Absent'),[data,source,target,drafts,terms,maxLength,rules])
  const sourceRows = rows.filter(r=>r.original!==undefined)
  const ruleKey=(r:ReviewRow)=>JSON.stringify([r.id,source,target,r.status,r.value,r.original])
  const issues = rows.filter(r=>r.status!=='Translated' && !ignored[ruleKey(r)])
  const filled = sourceRows.filter(r=>['Translated','Same as source'].includes(r.status)).length
  const memory = rows.filter(r=>r.status==='Translated'||r.status==='Same as source')
  const filtered = (page==='Issues'?issues:page==='Memory'?memory:rows).filter(r=>
    (page==='Memory' || !filter || r.status===filter) && (!group || r.group===group) &&
    (exact?r.key===query:[r.key,r.original,r.value].some(x=>x?.toLowerCase().includes(query.toLowerCase()))))
  // Keep keyboard focus on a real control when the virtual window moves.
  function navigateRows(event:React.KeyboardEvent<HTMLDivElement>){
    if(event.altKey||event.metaKey||event.ctrlKey||event.nativeEvent.isComposing)return
    const button=event.target
    if(!(button instanceof HTMLElement))return
    const current=button.closest<HTMLTableRowElement>('tr[data-index]')
    if(!current)return
    const grid=event.currentTarget
    const index=Number(current.dataset.index)
    const step=Math.max(1,Math.floor(grid.clientHeight/rowHeight)-1)
    const positions:Record<string,number>={ArrowUp:index-1,ArrowDown:index+1,PageUp:index-step,PageDown:index+step,Home:0,End:filtered.length-1}
    if(!Object.hasOwn(positions,event.key))return
    event.preventDefault()
    const next=Math.min(filtered.length-1,Math.max(0,positions[event.key]))
    const action=button instanceof HTMLButtonElement?Array.from(current.querySelectorAll('button')).indexOf(button):0
    const height=grid.querySelector('thead')?.offsetHeight??0
    const top=next*rowHeight
    if(top<grid.scrollTop)grid.scrollTop=top
    else if(top+rowHeight+height>grid.scrollTop+grid.clientHeight)
      grid.scrollTop=top+rowHeight+height-grid.clientHeight
    flushSync(()=>setStart(Math.max(0,Math.floor(grid.scrollTop/rowHeight)-8)))
    const row=grid.querySelector<HTMLTableRowElement>('tr[data-index="'+next+'"]')
    if(!row)return
    const buttons=row.querySelectorAll('button')
    const control=buttons[action]??buttons[0]??row
    control.focus({preventScroll:true})
  }
  useEffect(()=>{
    if(start>0 && start>=filtered.length)setStart(Math.max(0,filtered.length-40))
  },[start,filtered.length])
  const changes = [...drafts.values()]
  const identities=(r:typeof rows[number])=>{
    const ns=r.group.split('/').pop()?.split('.')[0]
    return [r.key,ns+':'+r.key]
  }
  const known = new Set(sourceRows.flatMap(identities))
  const used = new Set(data.references.map(r=>r.key))
  const patterns=[...used].filter(k=>k.endsWith('*')).map(k=>k.slice(0,-1))
  const [jobs,setJobs]=useState<Record<JobEvent,number>>({requested:0,received:0,failed:0,cancelled:0,accepted:0,rejected:0})
  function countJob(event:JobEvent){
    setJobs(prev=>({...prev,[event]:prev[event]+1}))
  }
  const [refFilter,setRefFilter] = useState('')
  const [refLimit,setRefLimit] = useState(100)
  const refs = data.references.filter(r=>r.key.includes(refFilter))
  const search=useRef<HTMLInputElement>(null)
  const [editing,setEditing] = useState('')
  const selected=editing?rows.find(row=>row.id===editing):undefined
  const resetFilters=()=>{setExact(false);setQuery('');setGroup('');setFilter('')}
  useEffect(()=>{
    function shortcut(e:KeyboardEvent){
      if(document.querySelector('dialog[open]')||e.isComposing||!(e.ctrlKey||e.metaKey))return
      if(e.key.toLowerCase()==='f'&&search.current){
        e.preventDefault()
        search.current.select()
      }
      if(e.key.toLowerCase()==='s'&&page!=='Projects'){
        e.preventDefault()
        go('History')
      }
    }
    window.addEventListener('keydown',shortcut)
    return ()=>window.removeEventListener('keydown',shortcut)
  },[page,go])
  function save(edit:Change) {
    setHistory([...history.slice(0,cursor),edit])
    setCursor(cursor+1)
    setEditing('')
    mark()
  }
  const [workspaceNotice,setWorkspaceNotice]=useState('')
  useEffect(()=>setWorkspaceNotice(''),[page])
  async function persist(){
    setWorkspaceNotice('')
    setError('')
    try {
      await invoke('resources',{payload:JSON.stringify({terms,reviewed,changes,ignored,maxLength,rules})})
      setWorkspaceNotice(tr('Saved terms, memory, rules and drafts on this device.'))
    } catch(e){setError(tr(String(e)))}
  }
  async function recover(){
    if(!await approve(tr('Replace session terms, memory, rules and drafts with the saved workspace?')))return
    try {
      setWorkspaceNotice('')
      setError('')
      const saved=savedWorkspace(await invoke<string>('resources',{payload:null}),data)
      const restored=saved.changes
      setHistory(restored);setCursor(restored.length)
      setTerms(saved.terms);setReviewed(saved.reviewed??[]);setIgnored(saved.ignored??{})
      setMaxLength(saved.maxLength??0);if(saved.rules)setRules(saved.rules);setWorkspaceNotice(tr('Loaded saved workspace'));mark()
    } catch(e){setError(tr(String(e)))}
  }
  const [copy,setCopy] = useState<{file:string,text:string,diff:string}>()
  function canEdit(row:Pick<ReviewRow,'group'|'cells'>){
    const file=destination({group:row.group,locale:target})
    return !!file && !row.cells.get(target)?.readOnly && (row.cells.has(target)||/\.(json|arb)$/.test(file))
  }
  function destination(e:Pick<Change,'group'|'locale'>){return data.mapping.get(JSON.stringify([e.group,e.locale]))}
  const [batch,setBatch]=useState<{file:string,text:string,original:string,diff:string}[]>([])
  async function restructure(id:string,action:'rename'|'delete'){
    const row=data.rows.find(r=>r.id===id)!
    const path=row.cells.get(target)?.file
    const file=project.inputs.find(x=>x.path===path)
    if(!file || !file.path.endsWith('.json'))return
    const key=action==='rename'?await requestText(tr('New member name')):await approve(message('Preview removal of {0} in {1}?',row.key,file.path))?'':null
    if(key===null)return
    const p=structural(file.text,row.key,action,key)
    const text=file.text.slice(0,p.start)+p.next+file.text.slice(p.end)
    const parsed=catalog({files:[{...file,text}],references:[],sources:0,warnings:[]})
    if(parsed.warnings.length)throw Error(parsed.warnings.join(' · '))
    const change={file:file.path,original:file.text,text,diff:row.key+' · '+action+'\n− '+p.old+'\n+ '+p.next}
    setEditing('');setBatch([change]);setCopy(change);mark();go('History')
  }
  function prepare(file:string) {
    setCopy(undefined)
    setError('')
    try {
      const input=project.inputs.find(x=>x.path===file)!
      const edits=changes.filter(e=>destination(e)===file)
      for(const edit of edits) {
        const row=data.rows.find(r=>r.id===edit.id)
        const base=row&&translation(row,source,drafts)
        if(source===edit.locale || !['Translated','Same as source'].includes(evaluate(base,edit.value,source,edit.locale,{terms,maxLength,rules})))
          throw Error('Review source language, empty values and placeholders first.')
      }
      const result=preview(input,edits)
      const item={file,original:input.raw??input.text,text:result.text,diff:result.patches.map(p=>'− '+p.old+'\n+ '+p.next).join('\n')}
      setCopy(item)
      if(/\.(csv|tsv|json|jsonc|json5|xcstrings|php|yaml|yml|po|ts|stringsdict|xml|arb|resx|xlf|xliff|properties|strings)$/.test(file))setBatch(items=>[...items.filter(x=>x.file!==file),item])
    } catch(e) {setError(tr(String(e)))}
  }
  useEffect(()=>{setCopy(undefined);setBatch([]);setError('')},[cursor,history,source,target,terms,maxLength,rules])
  function exportSettings(){
    let pluralCategories:string[]=[],ordinalCategories:string[]=[]
    try{
      pluralCategories=[...new Intl.PluralRules(target).resolvedOptions().pluralCategories]
      ordinalCategories=[...new Intl.PluralRules(target,{type:'ordinal'}).resolvedOptions().pluralCategories]
    }catch{/* custom language aliases have no built-in plural data */}
    const mappings=project.inputs.filter(f=>f.language).map(({path,language,group})=>({path,language,group}))
    download('workspace.json',JSON.stringify({source,target,rules,maxLength,terms,mappings,pluralCategories,ordinalCategories},null,2))
  }
  const report=page==='Reports'?{
    name:name.split(/[\\/]/).pop(),generatedAt:new Date().toISOString(),source,target,
    scope:'Selected languages across all groups, including drafts',
    files:data.files,sourceKeys:sourceRows.length,filled:target?sourceRows.filter(r=>r.value?.trim()).length:null,
    warnings:data.warnings,draftCount:drafts.size,workspaceSessionAI:jobs,
    sourceScan:data.sources?{
      files:data.sources,references:data.references.length,
      missingCandidates:[...used].filter(k=>!k.endsWith('*')&&!known.has(k)),
      unusedCandidates:sourceRows.filter(r=>!identities(r).some(k=>used.has(k)||patterns.some(p=>k.startsWith(p))))
        .map(({group,key})=>({group,key}))
    }:null,
    ...summarize(rows,source,target,reviewed,r=>!!ignored[ruleKey(r)])
  }:null
  function chooseBase(next:string){
    if(next===target)setTarget(source)
    setSource(next)
    resetFilters()
    setEditing('')
  }
  if(page==='Projects') return null
  if(page==='Settings')return <Settings light={light} setLight={setLight} language={language} setLanguage={setLanguage}
    locales={data.locales} clean={clean&&!batch.length&&!locked}>
    <section className="ui-panel rules"><h2>{tr('Quality rules')}</h2>
      <p><label><input type="checkbox" checked={rules.preserveWhitespace} name="whitespace" onChange={e=>{setRules({...rules,preserveWhitespace:e.target.checked});mark()}}/> {tr('Preserve surrounding whitespace')}</label></p>
      <p><label><input type="checkbox" checked={rules.checkPunctuation} name="punctuation" onChange={e=>{setRules({...rules,checkPunctuation:e.target.checked});mark()}}/> {tr('Match final punctuation')}</label></p>
      <p><label>{tr('Forbidden terms')} <input placeholder={tr('Comma-separated')} name="forbidden" value={rules.forbidden} onChange={e=>{setRules({...rules,forbidden:e.target.value});mark()}}/></label></p>
      <label>{tr('Character limit (0 disables)')} <input type="number" min="0" step="1" value={maxLength||''} placeholder="0" name="maxLength" onChange={e=>{setMaxLength(Math.min(1000000,Math.max(0,Math.floor(Number(e.target.value)))));mark()}}/></label>
      {Object.entries(ignored).map(([key,reason])=><p key={key}>{JSON.parse(JSON.parse(key)[0])[1]} · {reason} <button onClick={()=>{
        const next={...ignored};delete next[key];setIgnored(next);mark()
      }}>{tr('Recheck')}</button></p>)}
      {gitAllowed && <div>
        <button onClick={()=>void persist()}>{tr('Save workspace locally')}</button>
        <button onClick={()=>void recover()}>{tr('Load workspace')}</button>
        {(error||workspaceNotice) && <p role="status">{error||workspaceNotice}</p>}
      </div>}
    </section>
  </Settings>
  return <main className="content studio">
    <div className="section-kicker" title={name}>{name.split(/[\\/]/).pop()}</div>
    <h1>{tr(page)}</h1>
    <div className="ui-toolbar language-pair">
      <label>{tr(page==='Overview'?'Base language':'Source')} <select value={source} name="source" onChange={e=>chooseBase(e.target.value)}>{data.locales.map(x=><option key={x}>{x}</option>)}</select></label>
      <button className="swap" type="button" disabled={!target} aria-label={tr('Swap languages')} title={tr('Swap languages')} onClick={()=>{setSource(target);setTarget(source);setFilter('')}}>⇄</button>
      <label>{tr('Target')} <select value={target} name="target" onChange={e=>{setTarget(e.target.value);setFilter('');setEditing('')}}>
        {!target && <option value="">{tr('None')}</option>}
        {data.locales.filter(x=>x!==source).map(x=><option key={x}>{x}</option>)}
      </select></label>
      <button className={changes.length?'primary review':'review'} title="⌘ / Ctrl + S" onClick={()=>go('History')}>{tr('Review drafts')} ({changes.length})</button>
      <button onClick={()=>go('Projects')}>{tr('Open project')}</button>
    </div>
    {gitAllowed && <Native inputs={project.inputs} watch={watch} setWatch={setWatch} autoRefresh={autoRefresh} clean={clean && !editing && !batch.length && !locked} refresh={refresh} copies={batch} locked={locked} lock={()=>lock(true)} history={page==='History'}/>}
    {gitAllowed && ['Glossary','History','Memory'].includes(page) && <>
      <button onClick={()=>void persist()}>{tr('Save workspace locally')}</button>
      <button onClick={()=>void recover()}>{tr('Load workspace')}</button>
      {page!=='History' && (error||workspaceNotice) && <p role="status">{error||workspaceNotice}</p>}
    </>}
    {!target && <p>{tr('Open two locales together to compare translations.')}</p>}
    {!!data.warnings.length && <details><summary>{message('{0} scan warnings',data.warnings.length)}</summary>
      <pre>{data.warnings.join('\n')}</pre></details>}
    {page==='Overview' && <>
      {!!unassigned && <button onClick={()=>go('Projects')}>{tr('Assign language')} · {unassigned}</button>}
      <Coverage key={source} data={data} drafts={drafts} source={source} choose={chooseBase}
        inspect={(code,status,row)=>{
          setTarget(code)
          setFilter(status)
          setExact(!!row)
          setQuery(row?.key??'')
          setGroup(row?.group??'')
          go('Compare')
          window.scrollTo(0,0)
        }}/>
      <details className="ui-panel profiles"><summary>{tr('Format profiles')} · {project.inputs.length}</summary>
        <table className="ui-table"><thead><tr><th>{tr('File')}</th><th>{tr('Encoding')}</th><th>{tr('Editing')}</th><th>{tr('Round-trip')}</th></tr></thead>
        <tbody>{project.inputs.map(input=><tr key={input.path}>
          <td>{input.path}<small>{tr(scriptDictionary(input)?'Read-only':profile(input.path))}</small></td>
          <td>{input.encoding??'utf-8'}</td>
          <td>{tr(!data.accepted.has(input.path)?'Blocked · see warnings':!editableFiles.has(input.path)?'Read-only':project.native?'Write after preview':'Download after preview')}</td>
          <td>{tr('Pending')}</td>
        </tr>)}</tbody></table>
      </details>
      <div className="ui-report-grid">
        <button onClick={()=>{resetFilters();go('Translations')}}><strong>{sourceRows.length}</strong>{tr('Source strings')}</button>
        <button onClick={()=>{resetFilters();go('Issues')}}><strong>{target?issues.length:'—'}</strong>{tr('Review items')}</button>
        <button onClick={()=>go('Reports')}><strong>{target && sourceRows.length ? filled+' / '+sourceRows.length:'—'}</strong>{tr('Valid translations')}</button>
        <button onClick={()=>go('Source Scan')}><strong>{data.sources?data.references.length:'—'}</strong>{tr('Static references')}</button>
      </div>
      <section className="ui-panel"><h2>{message('{0} files',data.files)} · {data.locales.join(' / ')}</h2>
        {groups.map(x=><button key={x} onClick={()=>{setGroup(x);setExact(false);setQuery('');setFilter('');go('Translations')}}>{x}</button>)}
      </section></>}
    {['Translations','Compare','Issues','Memory'].includes(page) && <>
      <div className="ui-toolbar filters">
        <input type="search" ref={search} title="⌘ / Ctrl + F" className="ui-search" name="query" aria-label={tr('Search keys and translations')} placeholder={tr('Search keys and translations')} value={query} onChange={e=>{setExact(false);setQuery(e.target.value)}}/>
        <select aria-label={tr('File group')} name="group" value={group} onChange={e=>setGroup(e.target.value)}>
          <option value="">{tr('All groups')}</option>{groups.map(x=><option key={x}>{x}</option>)}
        </select>
        {page!=='Memory' && <select aria-label={tr('Status')} name="status" value={filter} onChange={e=>setFilter(e.target.value)}>
          <option value="">{tr('All statuses')}</option>{[...new Set([...rows.map(r=>r.status),...(filter?[filter]:[])])].map(x=><option key={x} value={x}>{tr(x)}</option>)}
        </select>}
      </div>
      {(query||group||(filter&&page!=='Memory')) && <button className="clear" onClick={resetFilters}>{tr('Clear filters')}</button>}
      {page==='Memory' && <>
        <p>{tr('Review drafts')} · {tr('Memory')}</p>
        {reviewed.map((r,i)=><p key={i}>{r.group} · {r.term} → {r.value}
          <button onClick={()=>{setReviewed(reviewed.filter((_,j)=>j!==i));mark()}}>{tr('Remove')}</button></p>)}
        <button onClick={()=>download('memory.json',JSON.stringify(reviewed,null,2))}>{tr('Export reviewed memory')}</button>
      </>}
      {page==='Translations' && !changes.length && <ImportSheet key={source+':'+target} source={source} target={target} data={data} canEdit={canEdit} apply={items=>{
        setHistory(items);setCursor(items.length);mark();go('History')
      }}/>}
      <div className={compact?"ui-table-wrap grid-window compact":"ui-table-wrap grid-window"} key={[page,source,target,query,filter,group,compact].join('|')} onKeyDown={navigateRows} onScroll={e=>{
        if(!editing) setStart(Math.max(0,Math.floor(e.currentTarget.scrollTop/rowHeight)-8))
      }}><table className="ui-table"><thead><tr><th>{tr('Key')}</th><th>{source}</th><th>{target}</th><th>{tr('Review')}</th></tr></thead>
        <tbody>
          {start>0 && <tr aria-hidden="true" style={{height:start*rowHeight}}/>}
          {filtered.slice(start,start+40).map((r,index)=>
          <tr key={r.id} data-index={start+index} tabIndex={-1}><td><div>{r.key}<small>{r.group}</small>{r.note && <small>{r.note}</small>}{r.po && <details><summary>PO</summary>
              <pre>{[r.po.context,r.po.plural,...r.po.flags,...r.po.comments,...r.po.references].filter(Boolean).join('\n')}</pre>
            </details>}</div></td><td data-language={source}><div dir="auto">{r.original??'—'}</div></td>
            <td data-language={target}><div dir="auto">{r.value??'—'}</div></td>
            <td><div className="row-actions"><span className={!target?'':r.status==='Translated'?'good':'warning'}>{target?tr(r.status):'—'}</span><div>{page==='Issues' && <button onClick={async()=>{
              const reason=(await requestText(tr('Why should this finding be ignored?')))?.trim()
              if(reason){setIgnored({...ignored,[ruleKey(r)]:reason});mark()}
            }}>{tr('Ignore')}</button>}{page==='Memory' && <button onClick={()=>{
              setReviewed([...reviewed.filter(m=>m.id!==r.id||m.source!==source||m.target!==target),{id:r.id,source,target,group:r.group,term:r.original!,value:r.value!}]);mark()
            }}>{tr('Mark reviewed')}</button>}{target && r.original!==undefined && canEdit(r) && <button aria-label={tr('Edit')+' · '+r.key} onClick={()=>setEditing(r.id)}>{tr('Edit')}</button>}</div></div></td></tr>)}{filtered.length>start+40 && <tr aria-hidden="true" style={{height:(filtered.length-start-40)*rowHeight}}/>}
        </tbody>
      </table></div>
      <small role="status">{filtered.length?message('{0} results',filtered.length):tr('No matching entries')}</small>
      {selected && <TranslationEditor key={selected.id} name={selected.key} source={source} target={target}
        file={destination({group:selected.group,locale:target})??selected.group}
        initial={selected.value??''} original={selected.original??''}
        validate={v=>evaluate(selected.original,v,source,target,{terms,maxLength,rules})}
        onCancel={()=>setEditing('')}
        onSave={value=>save({id:selected.id,group:selected.group,key:selected.key,before:selected.before,value,locale:target})}
        structure={selected.cells.get(target)?.file.endsWith('.json')&&!changes.length&&!/\[\d+\]$/.test(selected.key)?action=>restructure(selected.id,action):undefined}>
        {reviewed.filter(x=>x.source===source && x.target===target).map(x=>({...x,score:similarity(x.term,selected.original??"")})).filter(x=>x.score>=0.5).sort((a,b)=>b.score-a.score).slice(0,5).map((x,i)=><p key={i}>{tr('Reviewed')} · {Math.round(x.score*100)}% · {x.group} · {x.value}</p>)}
        {[...new Set(memory.filter(m=>m.id!==selected.id && m.original===selected.original).map(m=>m.value))]
          .slice(0,3).map(value=><p key={value}>{tr('Match')} · {value}</p>)}
      </TranslationEditor>}
    </>}
    {page==='History' && <>
      {workspaceNotice && <p role="status">{workspaceNotice}</p>}
      <p>{tr('Save locally on desktop or export before closing.')}</p>
      <button disabled={!cursor} onClick={()=>setCursor(cursor-1)}>{tr('Undo')}</button>
      <button disabled={cursor===history.length} onClick={()=>setCursor(cursor+1)}>{tr('Redo')}</button>
      <button disabled={!changes.length} onClick={()=>download('drafts.json',JSON.stringify(changes,null,2))}>{tr('Export changes')}</button>
      <section className="ui-panel">
        <h2>{tr('Preview changes')}</h2>
        {gitAllowed && <p>{tr('Preview files before applying them.')}</p>}
        {gitAllowed && batch.map(x=><button key={x.file} onClick={()=>setBatch(batch.filter(b=>b.file!==x.file))}>{tr('Remove')} {x.file}</button>)}
        {[...new Set(changes.map(e=>destination(e)))].map(file=>
          file && (/\.(csv|tsv|json|jsonc|json5|xcstrings|arb|po|ts|stringsdict|xml|resx|xlf|xliff)$/.test(file) || literalFormat.test(file)) && <button key={file} onClick={()=>prepare(file)}>{tr('Preview')} {file}</button>)}
        {error && <p role="alert">{error}</p>}
        {copy && <><pre>{copy.diff}</pre><button onClick={()=>download('edited-'+copy.file.split('/').pop(),copy.text,project.inputs.find(f=>f.path===copy.file)?.encoding)}>{tr('Download reviewed copy')}</button></>}
      </section>
      {changes.map(x=><section className="ui-panel" key={x.id+x.locale}><strong>{x.group} · {x.locale} · {x.key}</strong>
        <pre>− {x.before??'∅'}{'\n'}+ {x.value}</pre></section>)}
    </>}
    {report && <>
      <button onClick={exportSettings}>{tr('Export settings')}</button>
      <button onClick={()=>download('report.md',markdown(report))}>Markdown</button>
      <button onClick={()=>download('report.html','<!doctype html><meta charset="utf-8"><title>Translation review</title><pre>'+JSON.stringify(report,null,2).replaceAll('&','&amp;').replaceAll('<','&lt;')+'</pre>')}>HTML</button>
      <pre>{JSON.stringify({...report,issues:report.issues.length},null,2)}</pre>
      <button onClick={()=>download('report.json',JSON.stringify(report,null,2))}>{tr('JSON report')}</button>
      <button onClick={()=>download('matrix.csv',csv([['Group','Key',source,target,'Status'],...rows.map(r=>[r.group,r.key,r.original??'',r.value??'',r.status])]))}>{tr('Matrix CSV')}</button>
    </>}
    {page==='Source Scan' && (data.sources ? <>
      <p>{message('Files scanned: {0}. Matches may include comments and miss dynamic references.',data.sources)}</p>
      <input className="ui-search" name="references" aria-label={tr('Filter references')} placeholder={tr('Filter references')} value={refFilter} onChange={e=>setRefFilter(e.target.value)}/>
      <details><summary>{tr('Unused candidates')}</summary>{sourceRows.filter(r=>!identities(r).some(k=>used.has(k)||patterns.some(p=>k.startsWith(p)))).map(r=><p key={r.id}>{r.group} · {r.key}</p>)}</details>
      {refs.slice(0,refLimit).map((r,i)=><p key={i}>{r.path}:{r.line} · {r.key} · {tr(r.key.endsWith('*')?'Dynamic candidate':known.has(r.key)?'Found':'Missing candidate')}</p>)}
      {refs.length>refLimit && <button onClick={()=>setRefLimit(refLimit+100)}>{tr('Show more')}</button>}
    </>:<p>{tr('No source files scanned. Enable source references when opening a desktop folder.')}</p>)}
    {page==='Glossary' && <>
      <form className="term-form" onSubmit={e=>{
        e.preventDefault()
        const fields=new FormData(e.currentTarget)
        setTerms([...terms,{source,target,term:String(fields.get('term')),value:String(fields.get('value'))}])
        mark();e.currentTarget.reset()
      }}>
        <label>{tr('Term')}<input required name="term"  /></label><label>{tr('Preferred translation')}<input required name="value"/></label>
        <button disabled={!target}>{tr('Add to session')}</button>
      </form>
      <button disabled={!terms.length} onClick={()=>download('terms.json',JSON.stringify(terms,null,2))}>{tr('Export terms')}</button>
      {terms.map((t,i)=><p key={i}>{t.source} → {t.target} · {t.term} → {t.value}
        <button onClick={()=>{setTerms(terms.filter((_,j)=>i!==j));mark()}}>{tr('Remove')}</button></p>)}
    </>}
    {page==='Git' && <>
      {gitAllowed?<button onClick={async()=>{
        setError('');setGit(undefined)
        try { setGit(await invoke<[string,[string,string][]]>('git_status')) }
        catch(e){setError(tr(String(e)))}
      }}>{tr('Read repository status')}</button>:<p>{tr('Scan a repository root in the desktop app first.')}</p>}
      {error && <p role="alert">{error}</p>}
      {gitAllowed && <button onClick={()=>void invoke<[string,string[]]>('git_detail').then(setDetail).catch(e=>setError(tr(String(e))))}>{tr('Review diff and commits')}</button>}
      {detail && <><pre>{detail[0]}</pre>{detail[1].map(x=><p key={x}>{x}</p>)}</>}
      {git && <><h2>{git[0]} · {git[1].length} changes</h2>{git[1].map(([file,status])=><p key={file}>{file} · {status}</p>)}</>}
    </>}
    {page==='AI Translate' && (desktop ? <Suggestions count={countJob} key={source+':'+target} source={source} target={target} rows={sourceRows.filter(r=>!drafts.has(r.id+target)&&canEdit(r))} save={save}/> : <p>{tr('Open the desktop app to configure a provider.')}</p>)}
  </main>
}
