import {catalog,type InputFile} from './catalog.ts'

export function historyDiff(path:string,original:string,edited:string,input?:InputFile){
  function parse(text:string){
    const embedded=/\.(xlf|xliff|ts)$/.test(path)||path.endsWith('.xml')&&/<(?:\w+:)?xliff\b/.test(text)
    const file={path,text,columns:input?.columns,language:input?.language??(embedded?undefined:'und'),group:input?.group??path}
    const data=catalog({files:[file],warnings:[],sources:0,references:[]})
    if(data.warnings.length)throw Error(data.warnings.join('\n'))
    const values=new Map<string,string>()
    for(const row of data.rows)for(const [locale,cell] of row.cells)
      values.set(JSON.stringify([row.group,row.key,locale]),cell.value)
    return values
  }
  const before=parse(original),after=parse(edited)
  const lines=[path]
  for(const id of new Set([...before.keys(),...after.keys()])){
    if(before.get(id)===after.get(id))continue
    const [group,key,locale]=JSON.parse(id) as string[]
    lines.push([group===path?'':group,key,locale==='und'?'':locale].filter(Boolean).join(' · '),
      '− '+(before.get(id)??'∅'),'+ '+(after.get(id)??'∅'))
  }
  return lines.join('\n')
}
