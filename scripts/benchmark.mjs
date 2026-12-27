import {catalog,quality} from '../src/catalog.ts'
const count=process.argv.includes('--stress')?50000:10000
const files=['en','tr','de','es','fr','it','pl','pt','nl','sv'].map(code=>({
  path:code+'.json',text:JSON.stringify(Object.fromEntries(Array.from({length:count},(_,i)=>['entry'+i,code+' '+i+' {name}'])))
}))
const start=performance.now()
const result=catalog({files,warnings:[],sources:0,references:[]})
const loaded=performance.now()
let findings=0
for(const row of result.rows)for(const [locale,cell] of row.cells){
  if(locale!=='en' && quality(row.cells.get('en').value,cell.value,locale)!=='Translated')findings++
}
console.log(JSON.stringify({synthetic:true,keys:result.rows.length,files:result.files,findings,
  catalogMs:loaded-start,validationMs:performance.now()-loaded,rssBytes:process.memoryUsage().rss}))
