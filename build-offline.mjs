import {readFile, writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {join} from 'node:path'

const dir = process.argv[2]
if (!dir) throw new Error('Pass a destination directory for the HTML and checksum.')
const read = async file => (await readFile(new URL('./docs/' + file, import.meta.url), 'utf8')).replaceAll('\r\n','\n')
let html = await read('index.html')
const reports = await read('results.json')
const contract = await read('checkout.json')
const url = text => 'data:application/json;base64,' + Buffer.from(text).toString('base64')
function replace(needle, next) {
  if (html.split(needle).length !== 2) throw new Error('Expected one occurrence of ' + needle)
  html = html.replace(needle, () => next)
}
replace("await (await fetch('results.json')).json()", JSON.stringify(JSON.parse(reports)).replaceAll('<','\\u003c'))
replace('href="checkout.json" download', 'href="' + url(contract) + '" download="checkout.json"')
replace('href="results.json">Inspect', 'href="' + url(reports) + '" download="results.json">Download')
replace('INTERACTIVE EXAMPLE', 'OFFLINE EXAMPLE')
const name = 'rollout-preflight-demo.html'
const hash = createHash('sha256').update(html).digest('hex')
await writeFile(join(dir, name), html, {flag:'wx'})
await writeFile(join(dir, name + '.sha256'), hash + '  ' + name + '\n', {flag:'wx'})
