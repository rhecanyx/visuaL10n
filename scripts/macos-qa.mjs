// Local test bundle for hosts where the Tauri CLI cannot open its watcher.
import {execFileSync} from 'node:child_process'
import {copyFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import pkg from '../package.json' with {type:'json'}

if(process.platform!=='darwin')throw Error('macOS only')
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const live=process.argv.includes('--live')
const optimized=process.argv.includes('--optimized')
if(live&&optimized)throw Error('Choose one build mode')
const identifier=optimized?'com.rhecanyx.visual10n.testrelease':live?'com.rhecanyx.visual10n.dev':'com.rhecanyx.visual10n.qa4'
const productName=optimized?'VisuaL10n Test':live?'VisuaL10n Dev':'VisuaL10n QA4'
const app='src-tauri/target/qa/'+productName+'.app'
const options={env:{...process.env,TAURI_CONFIG:JSON.stringify({identifier,productName})},stdio:'inherit'}
if(!live)execFileSync('npm',['run','build'],options)
const args=['build','--locked','--manifest-path','src-tauri/Cargo.toml']
if(!live)args.push('--features','tauri/custom-protocol')
if(optimized)args.push('--release')
execFileSync('cargo',args,options)
const contents=app+'/Contents'
for(const name of ['Resources','MacOS'])mkdirSync(contents+'/'+name,{recursive:true})
copyFileSync('src-tauri/icons/icon.icns',contents+'/Resources/icon.icns')
copyFileSync('src-tauri/target/'+(optimized?'release':'debug')+'/visual10n',contents+'/MacOS/visual10n')
const plist=contents+'/Info.plist'
writeFileSync(plist,JSON.stringify({
  CFBundleExecutable:'visual10n',CFBundleIdentifier:identifier,CFBundleName:productName,
  CFBundleIconFile:'icon.icns',CFBundlePackageType:'APPL',CFBundleVersion:'1',
  CFBundleShortVersionString:pkg.version,NSHighResolutionCapable:true
}))
execFileSync('plutil',['-convert','xml1',plist])
execFileSync('plutil',['-lint',plist],{stdio:'inherit'})
console.log(app)
