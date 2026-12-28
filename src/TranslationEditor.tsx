import {useEffect,useLayoutEffect,useRef,useState,type ReactNode} from 'react'
import {approve} from './dialog'
import {tr,message} from './locales'

type Props={
  name:string, file:string, original:string, initial:string, source:string, target:string,
  validate:(text:string)=>string, onSave:(text:string)=>void, onCancel:()=>void,
  structure?:(action:'rename'|'delete')=>Promise<void>,children:ReactNode
}

export function TranslationEditor({name,file,original,initial,source,target,validate,onSave,onCancel,structure,children}:Props){
  const dialog=useRef<HTMLDialogElement>(null)
  const input=useRef<HTMLTextAreaElement>(null)
  const [text,setText]=useState(initial)
  const [error,setError]=useState('')
  const dirty=text!==initial
  const status=validate(text)
  useEffect(()=>{
    if(!dirty)return
    function warn(e:BeforeUnloadEvent){e.preventDefault();e.returnValue=true}
    window.addEventListener('beforeunload',warn)
    return ()=>window.removeEventListener('beforeunload',warn)
  },[dirty])
  useLayoutEffect(()=>{
    const el=dialog.current!
    el.showModal()
    input.current?.focus()
    return ()=>el.close()
  },[])
  async function cancel(){
    if(!dirty||await approve(tr('Discard this edit?')))onCancel()
  }
  return <dialog className="translation-editor" ref={dialog} aria-labelledby="edit-title"
    onCancel={e=>{e.preventDefault();void cancel()}}>
    <form onSubmit={e=>{e.preventDefault();if(dirty)onSave(text)}}>
      <div className="editor-heading">
        <small>{file}</small>
        <h2 id="edit-title">{name}</h2>
      </div>
      <div className="editor-body">
        <div className="editor-pair">
          <div><strong>{tr('Source')} · {source}</strong><div className="original" dir="auto" lang={source}>{original}</div></div>
          <label><strong>{tr('Target')} · {target}</strong>
            <textarea name="value" ref={input} value={text} lang={target} dir="auto"
              onChange={e=>setText(e.target.value)}
              onKeyDown={e=>{
                if((e.metaKey||e.ctrlKey)&&e.key==='Enter'&&!e.nativeEvent.isComposing){
                  e.preventDefault()
                  if(dirty)onSave(text)
                }
              }}/>
          </label>
        </div>
        <div className="editor-meta">
          <span role="status" className={['Translated','Same as source'].includes(status)?'good':'warning'}>{tr(status)}</span>
          <small>{message('{0} characters',Array.from(text).length)}</small>
        </div>
        {children}
        {structure && !dirty && <details>
          <summary>{tr('Key actions')}</summary>
          {(['rename','delete'] as const).map(action=><button type="button" key={action}
            onClick={()=>void structure(action).catch(e=>setError(String(e)))}>
            {tr(action==='rename'?'Rename target key':'Delete target key')}
          </button>)}
        </details>}
        {error && <p role="alert">{error}</p>}
      </div>
      <div className="editor-actions">
        <button type="button" onClick={()=>void cancel()}>{tr('Cancel')}</button>
        <button className="primary" disabled={!dirty} title="⌘ / Ctrl + Enter">{tr('Save draft')}</button>
      </div>
    </form>
  </dialog>
}
