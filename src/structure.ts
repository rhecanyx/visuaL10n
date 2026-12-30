type Slot={start:number,end:number,keyEnd:number,open:number,close:number,size:number}
export function structural(text:string,path:string,action:'add'|'rename'|'delete',value:string){
  const tokens=[...text.matchAll(/"(?:[^"\\]|\\.)*"|[{}[\],:]|[^\s{}[\],:"]+/g)]
  let i=0
  const slots=new Map<string,Slot>()
  const arrays=new Map<string,{at:number,count:number}>()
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
      arrays.set(prefix,{at:tokens[i++].index!,count:n});return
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
    const parts=[...path.matchAll(/(?:^|\.)([\w-]+)|\[("(?:[^"\\]|\\.)*")\]|\[(0|[1-9]\d*)\]/g)]
    if(parts.length>80||parts.map(m=>m[0]).join('')!==path)throw Error('Invalid key path')
    const name=(part:RegExpMatchArray):string=>part[1]??JSON.parse(part[2])
    let current=''
    for(const [i,part] of parts.entries()){
      const next=current+part[0]
      const array=part[3]!==undefined
      const container=(array?arrays:objects).get(current)
      if(!container)throw Error('Container missing or wrong type')
      if(array?Number(part[3])<container.count:slots.has(next)){current=next;continue}
      if(array&&Number(part[3])!==container.count)throw Error('Cannot create array gaps')
      let encoded=JSON.stringify(value)
      for(const nested of parts.slice(i+1).reverse()){
        if(nested[3]===undefined)encoded='{'+JSON.stringify(name(nested))+':'+encoded+'}'
        else if(nested[3]==='0')encoded='['+encoded+']'
        else throw Error('Cannot create array gaps')
      }
      return {start:container.at,end:container.at,old:'',next:(container.count?',':'')+(array?'':JSON.stringify(name(part))+':')+encoded}
    }
    throw Error('Key already exists')
  }
  const slot=slots.get(path)
  if(!slot||slot.end!==slot.start+3||!tokens[slot.end-1][0].startsWith('"'))throw Error('Select a named string')
  let first=slot.start,last=slot.end-1
  if(action==='rename'){
    if(!/^[\w-]+$/.test(value))throw Error('Enter a simple key name')
    if(JSON.parse(tokens[first][0])===value)throw Error('Choose a different key name')
    for(const sibling of slots.values()){
      if(sibling.open===slot.open&&JSON.parse(tokens[sibling.start][0])===value)throw Error('Key already exists')
    }
    last=first
  }else if(slot.size>1){
    if(slot.end<slot.close)last++
    else first--
  }
  const start=tokens[first].index!,end=tokens[last].index!+tokens[last][0].length
  return {start,end,old:text.slice(start,end),next:action==='rename'?JSON.stringify(value):''}
}
