type Slot={start:number,end:number,keyEnd:number,open:number,close:number,size:number}
export function structural(text:string,path:string,action:'add'|'rename'|'delete',value:string){
  const tokens=[...text.matchAll(/"(?:[^"\\]|\\.)*"|[{}[\],:]|[^\s{}[\],:"]+/g)]
  let i=0
  const slots=new Map<string,Slot>()
  const objects=new Map<string,{at:number,count:number}>()
  function visit(prefix:string,depth:number){
    if(depth>80)throw Error('Depth limit')
    const open=i++
    if(tokens[open][0]==='['){
      let n=0
      while(tokens[i][0]!==']'){
        visit(prefix+'['+(n++)+']',depth+1)
        if(tokens[i][0]===',')i++
      }
      i++;return
    }
    if(tokens[open][0]!=='{')return
    const children:Slot[]=[]
    while(tokens[i][0]!=='}'){
      const start=i
      const name=JSON.parse(tokens[i++][0])
      const key=prefix+(/^[\w-]+$/.test(name)?(prefix?'.':'')+name:'['+JSON.stringify(name)+']')
      if(tokens[i++][0]!==':')throw Error('Bad member')
      visit(key,depth+1)
      const slot={start,end:i,keyEnd:start+1,open,close:0,size:0}
      slots.set(key,slot)
      children.push(slot)
      if(tokens[i][0]===',')i++
    }
    for(const child of children){child.close=i;child.size=children.length}
    objects.set(prefix,{at:tokens[i++].index!,count:children.length})
  }
  visit('',0)
  if(action==='add'){
    if(!/^[\w-]+(?:\.[\w-]+)*$/.test(path))throw Error('Only named object members can be added')
    const parts=path.split('.')
    let current=''
    for(let n=0;n<parts.length;n++){
      const next=current?current+'.'+parts[n]:parts[n]
      if(slots.has(next)){current=next;continue}
      const obj=objects.get(current)
      if(!obj)throw Error('Cannot overwrite a scalar or array')
      let encoded=JSON.stringify(value)
      for(const part of parts.slice(n+1).reverse())encoded='{'+JSON.stringify(part)+':'+encoded+'}'
      return {start:obj.at,end:obj.at,old:'',next:(obj.count?',':'')+JSON.stringify(parts[n])+':'+encoded}
    }
    throw Error('Key already exists')
  }
  const slot=slots.get(path)
  if(!slot||slot.end!==slot.start+3||!tokens[slot.end-1][0].startsWith('"'))throw Error('Select a named string')
  let first=slot.start,last=slot.end-1
  if(action==='rename'){
    if(!/^[\w-]+$/.test(value))throw Error('Enter a simple key name')
    last=first
  }else if(slot.size>1){
    if(slot.end<slot.close)last++
    else first--
  }
  const start=tokens[first].index!,end=tokens[last].index!+tokens[last][0].length
  return {start,end,old:text.slice(start,end),next:action==='rename'?JSON.stringify(value):''}
}
