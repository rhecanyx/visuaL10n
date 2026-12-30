import {decodeInput} from '../src/encoding.ts'
import { evaluate } from '../src/rules.ts'
import { readFile, lstat } from 'node:fs/promises'
import { basename } from 'node:path'
import { catalog, csv } from '../src/catalog.ts'

function readPolicy(text) {
  const policy=JSON.parse(text.replace(/^\uFEFF/,''))
  const object=value=>value!==null&&typeof value==='object'&&!Array.isArray(value)
  if(!object(policy))throw Error('Invalid workspace settings')
  const {maxLength=0,source='',target='',rules={},terms=[],pluralCategories=[],ordinalCategories=[]}=policy
  if(!Number.isSafeInteger(maxLength)||maxLength<0||
    typeof source!=='string'||typeof target!=='string'||
    !object(rules)||['checkPunctuation','preserveWhitespace'].some(k=>k in rules&&typeof rules[k]!=='boolean')||
    ('forbidden' in rules&&typeof rules.forbidden!=='string')||
    !Array.isArray(terms)||terms.some(t=>!object(t)||['source','target','term','value'].some(k=>typeof t[k]!=='string'))||
    [pluralCategories,ordinalCategories].some(items=>!Array.isArray(items)||items.some(item=>typeof item!=='string')))
      throw Error('Invalid workspace settings')
  return policy
}

async function validate(paths) {
  const flag=paths.indexOf('--fail-on')
  const severity={info:1,warning:2,error:3}
  const level=flag<0?'error':paths.splice(flag,2)[1]
  if(!Object.hasOwn(severity,level)||flag>=0&&!['validate','report'].includes(mode))throw Error('Use --fail-on error, warning or info with validate or report')
  const config=paths.indexOf('--config')
  let policy={}
  if(config>=0){
    const [,file]=paths.splice(config,2)
    const stat=await lstat(file)
    if(!stat.isFile()||stat.size>2097152)throw Error('Invalid workspace settings')
    policy=readPolicy(decodeInput(await readFile(file)).text)
  }
  if (paths.length < 2 || paths.length > 100) throw Error('Expected source and targets, e.g. en.json tr.json de.json')
  const files = []
  let total = 0
  for (const path of paths) {
    const stat = await lstat(path)
    total += stat.size
    if (!stat.isFile() || !/\.(json|jsonc|json5|arb|php|ya?ml|strings|pot?|properties)$/.test(path) || stat.size > 2097152 || total > 67108864)
      throw Error('Choose regular locale files up to 2 MiB each and 64 MiB total.')
    files.push({path:basename(path),text:decodeInput(await readFile(path)).text})
  }
  const snapshot = {files,warnings:[],references:[],sources:0}
  const data = catalog(snapshot)
  if (data.warnings.length) throw Error(data.warnings.join('\n'))
  if (new Set(data.rows.map(row=>row.group)).size !== 1) throw Error('Choose files from one namespace.')
  const source = catalog({...snapshot,files:files.slice(0,1)}).locales[0]
  const findings = []
  for (const row of data.rows) {
    for (const locale of data.locales) {
      if (locale===source) continue
      const status = evaluate(row.cells.get(source)?.value,row.cells.get(locale)?.value,source,locale,policy)
      if (status!=='Translated' && status!=='Absent') findings.push({key:row.key,locale,status})
    }
  }
  if(mode==='export')console.log(csv([['Group','Key',...data.locales],...data.rows.map(row=>[row.group,row.key,...data.locales.map(l=>row.cells.get(l)?.value??'')])]))
  else if(mode==='scan')console.log(JSON.stringify({files:files.length,keys:data.rows.length,locales:data.locales}))
  else if(mode==='diff')console.log(JSON.stringify(data.rows.map(row=>({key:row.key,values:Object.fromEntries([...row.cells].map(([l,c])=>[l,c.value]))})).filter(row=>new Set(Object.values(row.values)).size>1||Object.keys(row.values).length<data.locales.length)))
  else console.log(JSON.stringify({source,locales:data.locales,findings},null,2))
  if ((mode==='validate'||flag>=0) && findings.some(f=>(f.status==='Same as source'?1:f.status==='Extra'?2:3)>=severity[level])) process.exitCode=1
}

const args=process.argv.slice(2)
const mode=['scan','diff','export','report','validate'].includes(args[0])?args.shift():'validate'
validate(args).catch(e=>{
  console.error(e.message)
  process.exitCode=2
})
