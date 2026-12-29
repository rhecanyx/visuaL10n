import {decodeInput} from '../src/encoding.ts'
import {readFile,lstat} from 'node:fs/promises'
import {basename} from 'node:path'
import {catalog,quality} from '../src/catalog.ts'
import {parseSheet} from '../src/formats.ts'

async function load(path){
  const info=await lstat(path)
  if(!info.isFile()||info.size>2097152)throw Error('Expected a regular file up to 2 MiB')
  return decodeInput(await readFile(path)).text
}
async function main([flag,left,right,sheet,...rest]){
  if(flag!=='--dry-run'||!sheet||rest.length)throw Error('Expected --dry-run en.json tr.json matrix.csv')
  const files=await Promise.all([left,right].map(async path=>({path:basename(path),text:await load(path)})))
  const input={files,warnings:[],sources:0,references:[]}
  const data=catalog(input)
  if(data.warnings.length||data.locales.length!==2)throw Error('Expected two different locales and valid files')
  const source=catalog({...input,files:files.slice(0,1)}).locales[0]
  const target=data.locales.find(l=>l!==source)
  const [header,...rows]=parseSheet(await load(sheet),sheet.endsWith('.tsv')?'\t':',')
  if(new Set(header).size!==header.length||!header.includes(source)||!header.includes(target)||header[0]!=='Group'||header[1]!=='Key')throw Error('Check matrix columns')
  const changes=[]
  const index=new Map(data.rows.map(r=>[r.id,r]))
  for(const cells of rows){
    const id=JSON.stringify(cells.slice(0,2))
    const row=index.get(id)
    if(!row||cells.length!==header.length)throw Error('Duplicate or unknown row '+id)
    index.delete(id)
    const text=row.cells.get(source)?.value
    const value=cells[header.indexOf(target)]
    if(!value||value===row.cells.get(target)?.value)continue
    if(text!==cells[header.indexOf(source)])throw Error('Source conflict '+id)
    changes.push({key:row.key,group:row.group,status:quality(text,value,target)})
  }
  console.log(JSON.stringify({source,target,changes},null,2))
  if(changes.some(c=>!['Same as source','Translated'].includes(c.status)))process.exitCode=1
}
main(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=2})
