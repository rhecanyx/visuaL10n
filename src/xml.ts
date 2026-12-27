// Inline tags are immutable markers. Only text between markers is editable.
export function inline(node:Element){
  let id=0
  function render(child:ChildNode):string{
    if(child.nodeType===3)return child.textContent??''
    if(child.nodeType!==1)throw Error('Unsupported XML content')
    const el=child as Element
    const name=el.tagName+'#'+id++
    return '⟦'+name+'⟧'+[...child.childNodes].map(render).join('')+'⟦/'+name+'⟧'
  }
  return [...node.childNodes].map(render).join('')
}
export function encodeXml(old:string,next:string){
  const escape=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  if(!old.includes('<'))return escape(next)
  const tags:string[]=[],markers:string[]=[],stack:string[]=[]
  let id=0
  for(const match of old.matchAll(/<(\/?)([\w:.-]+)(?:[^<>"']|"[^"]*"|'[^']*')*>/g)){
    const token=match[0]
    if(match[1]){
      markers.push('⟦/'+stack.pop()+'⟧')
      tags.push(token)
    }else{
      const name=match[2]+'#'+id++
      markers.push('⟦'+name+'⟧');tags.push(token)
      if(token.endsWith('/>')){markers.push('⟦/'+name+'⟧');tags.push('')}
      else stack.push(name)
    }
  }
  let i=0
  const output=escape(next).replace(/⟦[^⟧]+⟧/g,token=>{
    if(token!==markers[i])throw Error('Inline code changed')
    return tags[i++]
  })
  if(i!==tags.length||stack.length)throw Error('Missing inline code')
  return output
}
