import {useMemo,useState} from 'react'
import {coverage,translation,type Drafts} from './coverage'
import {tr,message} from './locales'
import type {Catalog,Row} from './catalog'

type Props={
  data:Catalog,source:string,drafts:Drafts,
  choose:(code:string)=>void,
  inspect:(code:string,status:string,row?:Row)=>void
}
export function Coverage({data,source,drafts,choose,inspect}:Props){
  const {summary,gaps}=useMemo(()=>coverage(data,source,drafts),[data,source,drafts])
  const [limit,setLimit]=useState(25)
  const [search,setSearch]=useState('')
  const query=search.trim().toLowerCase()
  const matches=query?gaps.filter(row=>[row.key,row.group,translation(row,source,drafts)].some(x=>x?.toLowerCase().includes(query))):gaps
  return <section className="coverage ui-panel">
    <h2>{tr('All languages')} · {summary.length}</h2>
    <p>{tr('Base language')} <strong>{source}</strong> · {tr('Includes drafts')}</p>
    <div className="ui-table-wrap">
      <table className="ui-table">
        <thead><tr>{['Language','Keys','Missing','Empty','Extra'].map(key=><th key={key}>{tr(key)}</th>)}</tr></thead>
        <tbody>{summary.map(s=><tr key={s.locale} className={source===s.locale?'base':''}>
          <td>{source===s.locale?<strong>{source} · {tr('Base language')}</strong>:
            <button onClick={()=>choose(s.locale)} title={tr('Base language')} aria-label={tr('Base language')+' · '+s.locale}>{s.locale}</button>}
            <details><summary>{message('{0} files',s.files.size)}</summary>{[...s.files].map(path=><small key={path}>{path}</small>)}</details>
          </td>
          <td>{s.keys}</td>
          {([['Missing',s.missing],['Empty',s.empty],['Extra',s.extra]] as const).map(([status,n])=>
            <td key={status}>{n&&s.locale!==source?<button aria-label={s.locale+' · '+tr(status)+' · '+n} onClick={()=>inspect(s.locale,status)}>{n}</button>:n}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
    {summary.length>1 && <details className="gaps">
      <summary>{tr('Missing keys')} · {gaps.length}</summary>
      <input type="search" aria-label={tr('Missing keys')} placeholder={tr('Search keys and translations')}
        value={search} onChange={e=>{setSearch(e.target.value);setLimit(25)}}/>
      {!matches.length&&<p>{tr('No matching entries')}</p>}
      {matches.slice(0,limit).map(row=><article key={row.id}>
        <strong>{row.key}</strong><small>{row.group}</small>
        <p dir="auto" lang={source}>{translation(row,source,drafts)}</p>
        {data.locales.filter(code=>translation(row,code,drafts)===undefined).map(code=>
          <button key={code} onClick={()=>inspect(code,'Missing',row)}>{code}</button>)}
      </article>)}
      {matches.length>limit&&<button onClick={()=>setLimit(limit+25)}>{tr('Show more')}</button>}
    </details>}
  </section>
}
