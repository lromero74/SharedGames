// Exercise npm's packlist, not just the build tree in the working directory.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
const [archive] = JSON.parse(execFileSync(process.execPath, [
  process.env.npm_execpath, 'pack', '--json', '--dry-run', '--ignore-scripts',
], { encoding: 'utf8' }))
const paths = new Set(archive.files.map(file => file.path))
const required = [pkg.main, pkg.types, ...Object.values(pkg.exports), 'index.html', 'demo/card-table/card-art.js']
for (const path of required) {
  assert.ok(paths.has(path.replace(/^\.\//, '')), 'npm archive missing ' + path)
}
console.log('Verified npm archive for ' + pkg.name + '@' + pkg.version)
