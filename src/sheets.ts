import type {Draft} from './patch.ts'
export function sheet(text:string,delimiter:string){
  const rows:{start:number,end:number,value:string,quoted:boolean}[][]=[]
  let i=text.startsWith('\uFEFF')?1:0
  while(i<text.length){
    const row:typeof rows[number]=[]
    while(true){
      const start=i,quoted=text[i]==='"'
      let value=''
      if(quoted){
        i++
        while(true){
          if(i>=text.length)throw Error('Unclosed quote on row '+(rows.length+1))
          const c=text[i++]
          if(c!=='"'){value+=c;continue}
          if(text[i]!=='"')break
          value+='"';i++
        }
      }else{
        while(i<text.length&&text[i]!==delimiter&&!/[\r\n]/.test(text[i])){
          if(text[i]==='"')throw Error('Unexpected quote on row '+(rows.length+1))
          value+=text[i++]
        }
      }
      row.push({start,end:i,value,quoted})
      if(text[i]!==delimiter)break
      i++
    }
    if(i<text.length&&!/[\n\r]/.test(text[i]))throw Error('Unexpected field suffix')
    if(text[i]==='\r')i++
    if(text[i]==='\n')i++
    if(row.length>1||row[0].value)rows.push(row)
  }
  return rows
}
export function matrix(text:string,delimiter:string,columns?:string[]){
  const [header,...rows]=sheet(text,delimiter)
  if(!header||header.length<2)throw Error('Missing locale headers')
  const names=columns??header.map(c=>c.value.trim())
  if(names.length!==header.length)throw Error('Expected a mapping for each column')
  const keyCol=names.findIndex(v=>/^(key|id)$/i.test(v))
  const groupCol=names.findIndex(v=>/^group$/i.test(v))
  if(keyCol<0||names.filter(v=>/^(key|id)$/i.test(v)).length!==1||names.filter(v=>/^group$/i.test(v)).length>1)throw Error('Map one column to Key')
  const languages=new Map<number,string>()
  names.forEach((name,i)=>{
    if(i===keyCol||i===groupCol||name==='-'||/^status$/i.test(name))return
    const locale=Intl.getCanonicalLocales(name.replaceAll('_','-'))[0]
    if(!locale||[...languages.values()].includes(locale))throw Error('Invalid or repeated language '+name)
    languages.set(i,locale)
  })
  if(!languages.size)throw Error('No locale column')
  const ids=new Set<string>()
  return rows.map((row,i)=>{
    if(row.length!==header.length)throw Error('Wrong field count on row '+(i+2))
    const key=row[keyCol].value,group=row[groupCol]?.value??''
    const id=JSON.stringify([group,key])
    if(!key||ids.has(id))throw Error('Missing or repeated key on row '+(i+2))
    ids.add(id)
    return {key,group,cells:new Map([...languages].map(([n,l])=>[l,row[n]]))}
  })
}
export function sheetPatch(path:string,text:string,edits:Draft[],columns?:string[]){
  const separator=path.endsWith('.csv')?',':'\t'
  const index=new Map(matrix(text,separator,columns).map(r=>[JSON.stringify([r.group||path,r.key]),r]))
  const patches=edits.map(edit=>{
    const cell=index.get(edit.id)?.cells.get(edit.locale)
    if(!cell||cell.value!==edit.before)throw Error('Changed spreadsheet cell')
    if(/^\s*[=+@-]/.test(edit.value))throw Error('Review spreadsheet formula risk')
    const {start,end,quoted}=cell
    const next=quoted||edit.value.includes(separator)||/["\r\n]/.test(edit.value)?'"'+edit.value.replaceAll('"','""')+'"':edit.value
    return {start,end,old:text.slice(start,end),next}
  }).sort((a,b)=>b.start-a.start)
  let output=text
  for(const p of patches)output=output.slice(0,p.start)+p.next+output.slice(p.end)
  const after=new Map(matrix(output,separator,columns).map(r=>[JSON.stringify([r.group||path,r.key]),r]))
  for(const edit of edits)if(after.get(edit.id)?.cells.get(edit.locale)?.value!==edit.value)throw Error('Spreadsheet mismatch')
  return {text:output,patches}
}
