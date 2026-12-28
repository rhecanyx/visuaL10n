import {tr} from './locales'

// Use the same modal in WebKit and the browser, including when window.confirm is unavailable.
function ask(message:string, initial?:string):Promise<string|null>{
  const dialog=document.createElement('dialog')
  dialog.className='review-dialog'
  const form=document.createElement('form')
  form.method='dialog'
  const title=document.createElement('p')
  title.textContent=message
  dialog.setAttribute('aria-label',message)
  form.append(title)
  const field=document.createElement('input')
  if(initial!==undefined){
    field.name='answer'
    field.value=initial
    field.required=true
    field.setAttribute('aria-label',message)
    form.append(field)
  }
  const cancel=document.createElement('button')
  cancel.type='button'
  cancel.textContent=tr('Cancel')
  cancel.onclick=()=>dialog.close()
  const accept=document.createElement('button')
  accept.type='submit'
  accept.value='accept'
  accept.textContent=tr('Confirm')
  form.append(cancel,accept)
  dialog.append(form)
  const host=document.querySelector('.app')??document.body
  host.append(dialog)
  return new Promise(resolve=>{
    dialog.onclose=()=>{
      dialog.remove()
      resolve(dialog.returnValue==='accept'?field.value:null)
    }
    dialog.showModal()
    if(initial===undefined)cancel.focus()
    else {field.focus();field.select()}
  })
}

export const approve=async (message:string)=>(await ask(message))!==null
export const requestText=(message:string,initial='')=>ask(message,initial)
