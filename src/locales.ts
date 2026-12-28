const files=import.meta.glob<Record<string,string>>('./locales/*.json',{eager:true,import:'default'})
const dictionaries=new Map(Object.entries(files).map(([path,strings])=>[path.split('/').pop()!.slice(0,-5),strings]))
export const languages=Object.fromEntries([...dictionaries.keys()].map(code=>{
  const name=new Intl.DisplayNames([code],{type:'language'}).of(code)??code
  return [code,name]
}))
export function currentLanguage(){
  const code=localStorage.getItem('navigation')||'en'
  return dictionaries.has(code)?code:'en'
}
export function label(language:string,key:string) {
  const strings=dictionaries.get(language)
  return strings && Object.hasOwn(strings,key)?strings[key]:key
}
export function tr(key:string){return label(currentLanguage(),key)}
export function message(key:string,...args:(string|number)[]){
  return tr(key).replace(/\{(\d+)\}/g,(_,index)=>String(args[Number(index)]??''))
}
