// Parse nested MessageFormat arguments without evaluating source text.
export function schema(text:string,locale?:string) {
  let i=0
  const args=new Set<string>()
  const ws=()=>{while(/\s/.test(text[i]??''))i++}
  function token(){
    ws()
    const start=i
    while(i<text.length && !/[\s{},]/.test(text[i]))i++
    const word=text.slice(start,i)
    if(!word)throw Error('Expected ICU identifier')
    ws()
    return word
  }
  function take(c:string){
    ws()
    if(text[i++]!==c)throw Error('Expected '+c)
  }
  function message(depth:number){
    if(depth>40)throw Error('ICU nesting limit')
    while(i<text.length){
      const c=text[i++]
      if(c==="'" && text[i]==="'"){i++;continue}
      if(c==="'" && /[{}#]/.test(text[i]??'')){
        while(i<text.length){
          if(text[i++]!=="'")continue
          if(text[i]!=="'")break
          i++
        }
        continue
      }
      if(c==='}'){
        if(!depth)throw Error('Unexpected closing brace')
        return
      }
      if(c!=='{')continue
      const name=token()
      if(text[i]==='}'){args.add(name);i++;continue}
      take(',')
      const kind=token()
      args.add(name+':'+kind)
      if(['number','date','time','spellout','ordinal','duration'].includes(kind)){
        if(text[i]===','){
          i++
          const start=i
          let quoted=false
          while(i<text.length){
            if(text[i]==="'")quoted=!quoted
            if(!quoted && text[i]==='}')break
            if(!quoted && text[i]==='{')throw Error('Invalid ICU style')
            i++
          }
          if(quoted||!text.slice(start,i).trim())throw Error('Invalid ICU style')
        }
        take('}');continue
      }
      if(!['select','plural','selectordinal'].includes(kind))throw Error('Unknown ICU type')
      take(',');ws()
      const offset=text.slice(i).match(/^offset:\s*\d+\s*/)
      if(offset && kind!=='select'){
        args.add(name+offset[0].replace(/\s/g,''))
        i+=offset[0].length
      }
      const options=new Set<string>()
      while(i<text.length && text[i]!=='}'){
        const variant=token()
        if(variant.startsWith('=') && !/^=-?\d+(?:\.\d+)?$/.test(variant))throw Error('Invalid exact plural')
        if(options.has(variant))throw Error('Duplicate ICU variant')
        options.add(variant)
        if(kind==='select'||variant.startsWith('='))args.add(name+'='+variant)
        else if(!/^(zero|one|two|few|many|other)$/.test(variant))throw Error('Invalid plural variant')
        take('{');message(depth+1);ws()
      }
      take('}')
      if(!options.has('other'))throw Error('Missing ICU fallback')
      if(locale && kind!=='select'){
        const rules=new Intl.PluralRules(locale,{type:kind==='plural'?'cardinal':'ordinal'})
        if(rules.resolvedOptions().pluralCategories.some(k=>!options.has(k)))throw Error('Review plural variants')
      }
    }
    if(depth)throw Error('Unclosed ICU block')
  }
  message(0)
  return JSON.stringify([...args].sort())
}
