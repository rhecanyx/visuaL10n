// Run on the Vite test page in a browser. Every IPC call stays in this page.
import React from 'react'
import {createRoot} from 'react-dom/client'
import {mockIPC,clearMocks} from '@tauri-apps/api/mocks'
import {Suggestions} from '../src/Suggestions'
import {catalog} from '../src/catalog'
import {tr} from '../src/locales'

const counts={},saved=[],jobs=new Map()
const data=catalog({files:[{path:'ja.json',text:'{"a":"朝","b":"夜"}'},{path:'tr.json',text:'{}'}],sources:0,references:[],warnings:[]})
let mode='error',requests=0
mockIPC((command,args)=>{
  if(command==='cancel_suggestion'){
    jobs.get(args.job)?.(Error('Cancelled'))
    jobs.delete(args.job)
    return
  }
  if(command!=='suggest'||(!args.local&&args.model!=='offline-test'))throw Error('Unexpected IPC')
  requests++
  if(mode==='wait')return new Promise((_,reject)=>jobs.set(args.job,reject))
  if(mode==='error')throw Error('offline')
  return args.text==='朝'?'Sabah':'Gece'
})
const root=createRoot(document.querySelector('#root'))
const output=document.querySelector('output')
const find=s=>document.querySelector(s)
const button=key=>[...document.querySelectorAll('button')].find(b=>b.textContent===tr(key))
async function until(predicate,step){
  for(let i=0;i<100;i++){
    if(predicate())return
    await new Promise(resolve=>setTimeout(resolve,20))
  }
  throw Error(step)
}
async function click(key){
  await until(()=>button(key)&&!button(key).disabled,key)
  button(key).click()
}
function fill(el,value){
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value').set.call(el,value)
  el.dispatchEvent(new Event(el.tagName==='SELECT'?'change':'input',{bubbles:true}))
}
async function run(){
  root.render(<Suggestions rows={data.rows} source="ja" target="tr" save={item=>saved.push(item)}
    count={key=>counts[key]=(counts[key]||0)+1}/>)
  await until(()=>find('fieldset input'),'mount')
  fill(find('fieldset input'),'mock')
  fill(find('fieldset select:last-of-type[aria-label]'),data.rows[0].id)
  await click('Request one suggestion')
  await click('Cancel')
  await until(()=>!find('dialog'),'cancel dialog')
  if(requests)throw Error('sent before approval')
  await click('Request one suggestion')
  await click('Confirm')
  await until(()=>counts.failed===1,'error')
  mode='success'
  await click('Request one suggestion')
  await click('Confirm')
  await click('Reject')
  find('details').open=true
  mode='wait'
  await click('Request batch')
  await click('Confirm')
  await click('Stop batch')
  await until(()=>counts.cancelled===1,'stop')
  mode='success'
  await click('Request batch')
  await click('Confirm')
  await until(()=>counts.received===3,'batch')
  await click('Accept as draft')
  await until(()=>saved.length===1,'draft')
  if(!saved[0].value||counts.rejected!==1||counts.accepted!==1||requests!==5||jobs.size)throw Error('unexpected counters')
  const localCounts={...counts}
  fill(find('fieldset select'),'cloud')
  await until(()=>find('fieldset input[type=number]'),'rates')
  fill(find('fieldset input'),'offline-test')
  await until(()=>find('fieldset input').value==='offline-test','model')
  const [input,price,limit]=document.querySelectorAll('fieldset input[type=number]')
  const one=()=>button('Request one suggestion')
  if(!one().disabled)throw Error('missing pricing allowed')
  for(const field of [input,price]){fill(field,'1');await until(()=>field.value==='1','rate')}
  fill(limit,'0.003')
  await until(()=>!one().disabled,'single reservation')
  await click('Request batch')
  await until(()=>find('details [role=status]').textContent===tr('Budget exceeded'),'batch cap')
  if(requests!==5)throw Error('overspent')
  await click('Request one suggestion')
  await click('Confirm')
  await until(()=>counts.received===4&&one()?.disabled,'spent')
  fill(limit,'0.02')
  mode='error'
  await click('Request batch')
  await click('Confirm')
  await until(()=>counts.failed===3,'two failures')
  mode='success'
  const retry=[...document.querySelectorAll('details button')].find(b=>b.textContent.includes('2'))
  retry.click()
  await click('Confirm')
  await until(()=>counts.received===6,'retry')
  fill(find('fieldset input'),'new-model')
  await until(()=>!input.value&&!price.value&&one()?.disabled,'price reset')
  output.textContent=JSON.stringify({passed:true,localCounts,counts,requests})
}
run().catch(e=>{output.textContent='FAIL '+e.message}).finally(()=>{root.unmount();clearMocks()})
