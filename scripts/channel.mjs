// Produce a local Tauri update manifest from explicitly selected signed artifacts.
import {readFile,writeFile,stat} from 'node:fs/promises'
import {basename,resolve} from 'node:path'

async function prepare([version,base,notesFile,...artifacts]){
  if(!/^\d+\.\d+\.\d+(?:-[A-Za-z0-9.-]+)?$/.test(version)||!artifacts.length)
    throw Error('Expected VERSION HTTPS_DIRECTORY NOTES_FILE PLATFORM=FILE ...')
  const url=new URL(base)
  if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash||!url.pathname.endsWith('/'))
    throw Error('Supply an HTTPS directory URL with a trailing slash')
  const platforms={}
  const names=new Set()
  for(const item of artifacts){
    const at=item.indexOf('=')
    const key=item.slice(0,at)
    const file=resolve(item.slice(at+1))
    if(at<1||!/^(darwin|windows|linux)-(aarch64|x86_64)$/.test(key)||platforms[key]||names.has(basename(file)))
      throw Error('Expected a unique platform and artifact filename')
    const info=await stat(file)
    if(!info.isFile()||!info.size)throw Error('Missing artifact for '+key)
    const signature=(await readFile(file+'.sig','utf8')).trim()
    if(!signature)throw Error('Missing signature for '+key)
    names.add(basename(file))
    platforms[key]={signature,url:new URL(encodeURIComponent(basename(file)),url).href}
  }
  const manifest={version,notes:await readFile(notesFile,'utf8'),pub_date:new Date().toISOString(),platforms}
  await writeFile('latest.json',JSON.stringify(manifest,null,2)+'\n',{flag:'wx'})
}
prepare(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1})
