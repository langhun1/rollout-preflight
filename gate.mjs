import { readFile } from 'node:fs/promises'
import { inspect } from './preflight.mjs'

const paths = process.argv.slice(2)
if (!paths.length || paths.length > 10) {
  console.error('Usage: node gate.mjs <contract.json> [up to ten files]')
  process.exitCode = 1
}
for (const [index, path] of paths.slice(0, 10).entries()) {
  try {
    const result = await inspect(JSON.parse(await readFile(path, 'utf8')))
    const failed = result.rows.flatMap((row, i) => row.issue ? [i + 1] : [])
    console.log('Contract', index + 1, result.status, 'profiles checked', result.rows.length)
    if (failed.length) console.log('Review profile numbers:', failed.join(', '))
    if (result.status !== 'ready for review') process.exitCode = 2
  } catch {
    console.error('Unable to evaluate contract', index + 1, 'Check JSON, credentials and API availability locally.')
    process.exitCode = 1
    break
  }
}
