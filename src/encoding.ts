export type Encoding='utf-8'|'utf-16le'|'utf-16be'
export async function readInput(file:File){
  const data=new Uint8Array(await file.arrayBuffer())
  return {path:file.name,...decodeInput(data)}
}
export function decodeInput(data:Uint8Array){
  const encoding:Encoding=data[0]===255&&data[1]===254?'utf-16le':data[0]===254&&data[1]===255?'utf-16be':'utf-8'
  return {encoding,text:new TextDecoder(encoding,{fatal:true,ignoreBOM:true}).decode(data)}
}
export function bytes(text:string,encoding:Encoding='utf-8'){
  if(encoding==='utf-8')return new TextEncoder().encode(text)
  const buffer=new ArrayBuffer(text.length*2)
  const view=new DataView(buffer)
  for(let i=0;i<text.length;i++)view.setUint16(2*i,text.charCodeAt(i),encoding==='utf-16le')
  return buffer
}
