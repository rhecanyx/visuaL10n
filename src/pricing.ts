export type Rates={input:number,output:number,limit:number}
export function estimate(rates:Rates,local:boolean,texts:string[]){
  if(local)return 0
  if(![rates.input,rates.output,rates.limit].every(n=>Number.isFinite(n)&&n>0))return Infinity
  // Reserve for escaped input, request scaffolding and the full response allowance.
  return texts.reduce((sum,text)=>sum+((new TextEncoder().encode(JSON.stringify(text)).length+512)*rates.input+2048*rates.output)/1e6,0)
}
export function amount(value:number){
  return Number.isFinite(value)?'$'+value.toFixed(6):'Enter model rates and a spending limit'
}
