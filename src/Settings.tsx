import {useState,type ReactNode} from 'react'
import {invoke,isTauri} from '@tauri-apps/api/core'
import {approve} from './dialog'
import {languages,tr,message} from './locales'
import {version} from '../package.json'

export type Preferences={
  language:string, setLanguage:(code:string)=>void,
  light:boolean, setLight:(value:boolean)=>void
}
const sections=['General','Appearance','Quality rules','About']
const common='af am ar az be bg bn bs ca cs cy da de el en en-GB en-US es es-419 et eu fa fi fil fr fr-CA ga gl gu he hi hr hu hy id is it ja ka kk km kn ko ky lt lv mk ml mn mr ms mt nb ne nl nn no pa pl ps pt pt-BR pt-PT ro ru sk sl sq sr sr-Latn sv sw ta te th tr uk ur uz vi zh zh-CN zh-Hans zh-Hant zh-TW zu'.split(' ')

export function Settings({language,setLanguage,light,setLight,clean,children,locales=[]}:Preferences & {
  clean:boolean,children?:ReactNode,locales?:string[]
}){
  const [section,select]=useState(sections[0])
  const [preferred,setPreferred]=useState(()=>localStorage.getItem('preferredSource')||'')
  const [status,setStatus]=useState('')
  const [checking,setChecking]=useState(false)
  const names=new Intl.DisplayNames([language],{type:'language'})
  function display(code:string){
    try{return names.of(code)??code}catch{return code}
  }
  const codes=[...new Set([...common,...locales,preferred].filter(Boolean))]
    .sort((a,b)=>display(a).localeCompare(display(b),language))
  async function check(){
    setChecking(true)
    setStatus('')
    try {
      const next=await invoke<string>('update',{approved:null})
      setStatus(next?tr('Available')+' · '+next:tr('No newer version'))
      if(next && await approve(message('Download and install {0}? The app may close.',next))){
        await invoke('update',{approved:next})
        setStatus(tr('Installation requested. Restart the application.'))
      }
    }catch(e){setStatus(tr(String(e)))}
    finally{setChecking(false)}
  }
  return <main className="content studio settings">
    <h1>{tr('Settings')}</h1>
    <div className="preferences">
      <div role="group" aria-label={tr('Settings')} className="preference-menu">
        {sections.map(item=><button key={item} aria-pressed={item===section} onClick={()=>select(item)}>{tr(item)}</button>)}
      </div>
      <div className="preference-content">
        {section==='General' && <section className="ui-panel">
          <h2>{tr(section)}</h2>
          <label>{tr('Navigation language')}
            <select name="navigation" value={language} onChange={e=>setLanguage(e.target.value)}>
              {Object.entries(languages).map(([code,name])=><option lang={code} key={code} value={code}>{name}</option>)}
            </select>
          </label>
          <label>{tr('Default source')}
            <select name="preferredSource" value={preferred} onChange={e=>{
              setPreferred(e.target.value)
              localStorage.setItem('preferredSource',e.target.value)
            }}>
              <option value="">{tr('Automatic')}</option>
              {codes.map(code=><option key={code} value={code}>{display(code)} · {code}</option>)}
            </select>
          </label>
          <small>{tr('Applies when opening a project.')}</small>
        </section>}
        {section==='Appearance' && <section className="ui-panel">
          <h2>{tr(section)}</h2>
          <div className="theme-options">
            {['Dark','Light'].map((mode,i)=><button key={mode} aria-pressed={light===!!i} onClick={()=>setLight(!!i)}>{tr(mode)}</button>)}
          </div>
        </section>}
        {section==='Quality rules' && (children??<section className="ui-panel"><h2>{tr(section)}</h2><p>{tr('Open a project first.')}</p></section>)}
        {section==='About' && <section className="ui-panel">
          <img className="wordmark" src="/visual10n.png" alt="VisuaL10n"/>
          <h2>{tr('Version')} {version}</h2>
          <p>Rhecanyx · {tr('In development')}</p>
          {isTauri() && <>
            <button disabled={!clean||checking} onClick={check}>{tr('Check for updates')}{checking?' …':''}</button>
            {!clean && <p>{tr('Session drafts · Export before closing')}</p>}
            <p role="status">{status}</p>
          </>}
        </section>}
      </div>
    </div>
  </main>
}
