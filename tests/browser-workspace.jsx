// Standalone browser suite. All native operations use an in-memory project.
import React from 'react'
import {createRoot} from 'react-dom/client'
import {mockIPC,clearMocks} from '@tauri-apps/api/mocks'
import {message,label} from '../src/locales'
import '../src/style.css'

const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const output=q('output'),root=createRoot(q('#root'))
const delay=()=>new Promise(resolve=>setTimeout(resolve,40))
const assert=(actual,label)=>{if(!actual)throw Error(label)}
const press=async el=>{assert(el&&!el.disabled,'unavailable control');el.click();await delay()}
const find=text=>all('button').find(b=>b.textContent===text)
const click=async text=>{assert(find(text),text);await press(find(text))}
const go=i=>press(all('nav button')[i])
async function fill(el,text){
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value').set.call(el,text)
  el.dispatchEvent(new Event(el.tagName==='SELECT'?'change':'input',{bubbles:true}))
  await delay()
}
const en={home:{title:'Hello {name}',save:'Save'},'home.title':'Product',items:['One','Two'],ok:'OK'}
const tr={home:{title:'Merhaba',save:' '},'home.title':'Ürün',items:['Bir'],ok:'OK',extra:'Fazla'}
const files=[['en.json',en],['tr.json',tr],['en/other.json',{second:'Save'}],['tr/other.json',{second:'Kaydet'}]]
let waiting=false,abort,applied=[],payload
const results=[]
const untranslated={}
const old=localStorage.getItem('navigation')
const oldClick=HTMLAnchorElement.prototype.click
let downloaded
async function run(){
  if(window.isTauri)throw Error('Use an isolated browser')
  localStorage.setItem('navigation','en')
  window.isTauri=true
  mockIPC((cmd,args)=>{
    switch(cmd){
      case 'recent': case 'operations': return []
      case 'choose_folder':return '/fixture'
      case 'scan':if(waiting)return new Promise((_,reject)=>{abort=reject})
        return {files:files.map(([path,data])=>({path,text:JSON.stringify(data)})),sources:0,references:[],warnings:[]}
      case 'cancel':abort(Error('Scan cancelled'));return
      case 'apply_copy':applied.push(args.edits);return
      case 'resources':if(args.payload)payload=args.payload;return payload
      default:throw Error('unexpected IPC '+cmd)
    }
  },{shouldMockEvents:true})
  const {App}=await import('../src/App')
  root.render(<App/>)
  await delay()
  await click('Choose folder')
  await click('Scan folder')
  await go(2)
  const grid=()=>q('.grid-window').innerText
  assert(grid().includes('home.title')&&grid().includes('["home.title"]'),'literal and nested')
  await go(0)
  waiting=true
  await click('Scan folder')
  assert(find('Choose folder').disabled,'switch during scan')
  await press(all('button').find(b=>b.textContent.startsWith('Cancel ·')))
  waiting=false
  const map=async value=>fill(q('[name=mappings]'),value)
  for(const bad of ['unknown.json | tr | main','en.json | bad! | main']){
    await map(bad)
    await click('Scan folder')
    assert(q('[role=alert]'),'bad mapping')
  }
  files.push(['custom.json',{special:'unique'}])
  await map('custom.json | pt_BR | custom')
  await click('Scan folder')
  await go(0)
  files.at(-1)[0]='renamed.json'
  await click('Scan folder')
  await go(0)
  assert(q('[name=mappings]').value.includes('renamed.json'),'unique rename')
  files.push(['twin.json',{special:'unique'}])
  await map('renamed.json | pt-BR | custom\ntwin.json | zh-Hant | custom')
  await click('Scan folder')
  await go(0)
  files.at(-1)[0]='new1.json'
  files.at(-2)[0]='new2.json'
  await click('Scan folder')
  assert(q('[role=alert]')&&q('[name=mappings]').value.includes('twin.json'),'ambiguous rename')
  files.splice(-2)
  await map('')
  await click('Scan folder')
  results.push('mappings')
  await go(2)
  assert(grid().includes('Ürün'),'scan cancel')
  results.push('cancel')
  await fill(q('.ui-search'),'Ürün')
  assert(!grid().includes('Merhaba')&&grid().includes('Product'),'value filter')
  await fill(q('.ui-search'),'')
  async function edit(key,value){
    await press(all('.row-actions button').find(b=>b.ariaLabel==='Edit · '+key))
    await fill(q('textarea[name=value]'),value)
    await click('Save draft')
  }
  await go(12)
  await click('Quality rules')
  await fill(q('[name=maxLength]'),'3')
  await go(3)
  assert(grid().includes('Length limit'),'length')
  await click('Ignore')
  await fill(q('[name=answer]'),'exception')
  await click('Confirm')
  await go(12)
  await click('Quality rules')
  await click('Save workspace locally')
  assert(Object.values(JSON.parse(payload).ignored).includes('exception'),'persist exemption')
  await click('Recheck')
  await click('Load workspace')
  await click('Confirm')
  assert(find('Recheck'),'recover exemption')
  await click('Recheck')
  await fill(q('[name=maxLength]'),'')
  results.push('rules')
  await go(2)
  await edit('home.title','Eksik')
  await go(9)
  await click('Preview tr.json')
  assert(q('[role=alert]')&&!find('Download reviewed copy'),'broken placeholder')
  await click('Undo')
  await go(2)
  await edit('home.title','Merhaba {name}')
  await edit('second','Sakla')
  await go(9)
  assert(find('Redo').disabled,'redo branch')
  await click('Preview tr.json')
  await click('Preview tr/other.json')
  await click('Remove tr/other.json')
  await click('Apply 1 reviewed files')
  await click('Cancel')
  assert(!applied.length,'cancel write')
  await click('Save workspace locally')
  await click('Apply 1 reviewed files')
  await click('Confirm')
  assert(applied.length===1&&applied[0].length===1&&applied[0][0].path==='tr.json','review list')
  results.push('filter','draft','undo','two files')
  await go(11)
  HTMLAnchorElement.prototype.click=function(){downloaded=fetch(this.href).then(r=>r.json())}
  await click('Export settings')
  const config=await downloaded
  assert(config.pluralCategories.includes('other')&&config.ordinalCategories.includes('other')&&!JSON.stringify(config).includes('/fixture'),'config')
  await click('JSON report')
  const report=await downloaded
  assert(report.draftCount===2&&report.sourceScan===null&&report.sourceKeys===7,'report')
  results.push('reports')
  await go(7)
  await fill(q('[name=term]'),'Save')
  await fill(q('input[name=value]'),'Sakla')
  await click('Add to session')
  await click('Export terms')
  assert((await downloaded)[0].term==='Save','export glossary')
  await click('Remove')
  assert(!find('Remove'),'remove term')
  await go(0)
  await click('Scan folder')
  await click('Cancel')
  await go(9)
  assert(find('Undo')&&!find('Undo').disabled,'cancel discard')
  results.push('glossary','discard')

  for(const lang of ['tr','fr','de','es','it','en']){
    await go(12)
    await fill(q('[name=navigation]'),lang)
    assert(document.documentElement.lang===lang&&message('Remove {0}','{1}').includes('{1}'),'locale '+lang)
    const sections=['Projects','Overview','Translations','Issues','Source Scan','AI Translate','Memory','Glossary','Compare','History','Git','Reports','Settings']
    assert(sections.every((name,i)=>all('nav button')[i].textContent.includes(label(lang,name))),'menu '+lang)
    const labels=new Set()
    for(const index of [0,1,2,3,4,5,6,7,8,9,10,11,12]){
      await go(index)
      for(const el of all('main button,main label,main p,main [aria-label],main h2,main summary')){
        const text=el.getAttribute('aria-label')||el.innerText.trim()
        if(text&&!text.includes('\n')&&/[a-zA-Z]{3}/.test(text))labels.add(text)
      }
      if(index===4&&lang!=='en')assert(!q('main').innerText.includes('No source files scanned'),'source scan '+lang)
      if(index===2)assert(grid().includes('Merhaba {name}'),'translated user data')
      if(index===1)assert(q('.profiles').textContent.includes('utf-8'),'encoding profile')
      assert(q('main')&&q('main').innerText.length>20,'empty page '+index)
    }
    untranslated[lang]=[...labels]
    results.push(lang)
  }
}
run().then(()=>{output.dataset.labels=JSON.stringify(untranslated);output.textContent='PASS '+results.join(', ')}).catch(e=>{output.textContent='FAIL '+e.message+' '+results.join(', ');console.error(e)}).finally(()=>{
  root.unmount()
  HTMLAnchorElement.prototype.click=oldClick
  if(old===null)localStorage.removeItem('navigation')
  else localStorage.setItem('navigation',old)
  clearMocks()
  delete window.isTauri
})
