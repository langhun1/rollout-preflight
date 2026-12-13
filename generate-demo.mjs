import {inspect} from './preflight.mjs'
import {writeFile} from 'node:fs/promises'
const contract = {flag:'checkout_express',profiles:[
  {name:'Anonymous visitors', expected:'unchanged'},
  {name:'Trial customers',identity:'demo-trial',traits:{plan:'trial'},expected:{enabled:true,value:'express'}},
  {name:'Returning subscribers',identity:'demo-subscriber',traits:{plan:'subscriber'},expected:'unchanged'}
]}
const reports = {}
for (const demo of ['drift','fixed']) {
  const {status, rows} = await inspect(contract,{demo})
  reports[demo] = {status,rows}
}
await writeFile(new URL('./docs/checkout.json',import.meta.url),JSON.stringify(contract,null,2)+'\n')
await writeFile(new URL('./docs/results.json',import.meta.url),JSON.stringify(reports,null,2)+'\n')
