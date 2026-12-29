import {tr} from './locales'
import {useEffect,useRef,useState} from 'react'
import {readInput} from './encoding'
import {parseSheet} from './formats'
import {quality,type Catalog,type Row} from './catalog'
import type {Draft} from './patch'

export function ImportSheet({source,target,data,canEdit,apply}:{canEdit:(row:Row)=>boolean,source:string,target:string,data:Catalog,apply:(changes:Draft[])=>void}){
  const [pending,setPending]=useState<Draft[]>([])
  const [error,setError]=useState('')
  const revision=useRef(0)
  useEffect(()=>{
    setPending([])
    setError('')
    return ()=>{revision.current++}
  },[data])
  async function load(file:File){
    const request=++revision.current
    setPending([]);setError('')
    try{
      if(file.size>2097152)throw Error('2 MiB limit')
      const {text}=await readInput(file)
      if(request!==revision.current)return
      const [header,...rows]=parseSheet(text,file.name.endsWith('.tsv')?'\t':',')
      const col=header.indexOf(target)
      if(new Set(header).size!==header.length||!target||col<0||!header.includes(source)||header[0]!=='Group'||header[1]!=='Key')throw Error('Expected Group, Key and locale columns')
      const index=new Map(data.rows.map(r=>[r.id,r]))
      const changes:Draft[]=[]
      const seen=new Set<string>()
      for(const cells of rows){
        const [group,key]=cells
        const id=JSON.stringify([group,key])
        const row=index.get(id)
        if(!row||seen.has(id)||cells.length!==header.length)throw Error('Unknown or duplicate row '+key)
        seen.add(id)
        const original=row.cells.get(source)?.value
        const before=row.cells.get(target)?.value
        const value=cells[col]
        if(value===before||!value)continue
        if(!canEdit(row))throw Error('Read-only target '+key)
        if(original!==cells[header.indexOf(source)] || !['Same as source','Translated'].includes(quality(original,value,target)))
          throw Error('Check source and target for '+key)
        changes.push({id,key,group,locale:target,before,value})
      }
      setPending(changes)
      if(!changes.length)setError(tr('No changes'))
    }catch(e){if(request===revision.current)setError(tr(String(e)))}
  }
  return <details><summary>{tr('Import CSV / TSV')}</summary>
    <input type="file" name="matrix" aria-label={tr('Import CSV / TSV')} accept=".csv,.tsv" onChange={e=>{const file=e.target.files?.[0];if(file)void load(file)}}/>
    <p>{error}</p>
    {pending.length>0 && <><pre>{pending.map(c=>c.group+' · '+c.key+' · '+(c.before??'∅')+' → '+c.value).join('\n')}</pre>
      <button onClick={()=>{apply(pending);setPending([])}}>Add {pending.length} drafts</button></>}
  </details>
}
