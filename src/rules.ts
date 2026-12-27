import {quality} from './catalog.ts'

export type Policy={
  source?:string,target?:string,maxLength?:number
  terms?:{source:string,target:string,term:string,value:string}[]
  rules?:{preserveWhitespace?:boolean,checkPunctuation?:boolean,forbidden?:string}
}
export function evaluate(original:string|undefined,value:string|undefined,source:string,target:string,policy:Policy){
  const status=quality(original,value,target)
  if(!value||!original||!['Translated','Same as source'].includes(status))return status
  const {terms=[],maxLength=0,rules={}}=policy
  if(terms.some(x=>x.source===source&&x.target===target&&original.includes(x.term)&&!value.includes(x.value)))return 'Terminology'
  if(maxLength>0&&[...value].length>maxLength)return 'Length limit'
  const edges=(s:string)=>[s.match(/^\s*/)?.[0],s.match(/\s*$/)?.[0]].join('|')
  if(rules.preserveWhitespace&&edges(original)!==edges(value))return 'Whitespace'
  if(rules.checkPunctuation&&original.match(/[.!?…]$/)?.[0]!==value.match(/[.!?…]$/)?.[0])return 'Punctuation'
  if(rules.forbidden?.split(',').some(t=>t.trim()&&value.includes(t.trim())))return 'Forbidden term'
  return status
}
