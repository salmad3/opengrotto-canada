import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

const local = name => new URL(name, import.meta.url)
const parse = async file => JSON.parse(await readFile(file, 'utf8'))

test('the public bill fixture matches its receipt and its declared field selection', async () => {
  const { bills } = await parse(local('original/receipt.json'))
  const bytes = await readFile(local('original/bills.json'))
  const rows = JSON.parse(bytes)
  assert.equal(createHash('sha256').update(bytes).digest('hex'), bills.fixtureSha256)
  assert.notEqual(bills.fixtureSha256, bills.upstream.sha256)
  assert.equal(bytes.length, bills.fixtureBytes)
  assert.equal(rows.length, 1)
  assert.deepEqual(Object.keys(rows[0]).sort(), [...bills.retainedFields].sort())
  assert.equal(bills.retainedFields.length, 8)
  assert.equal(rows[0].NumberCode, 'C-39')
  const { records } = await parse(local('atlas.json'))
  assert.deepEqual(records.map(row => row.id).sort(), ['bill-C-39', 'mp-72029', 'vote-239'])
  const vote = records.find(row => row.id === 'vote-239')
  assert.equal(vote.roll.length, 1)
  assert.equal(vote.roll[0][0], 'mp-72029')
  assert.deepEqual([vote.fields.Yeas, vote.fields.Nays, vote.fields.Paired], [169,153,6])
})

test('the browser bundle reproduces the public inputs and rejects invalid review states', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'opengrotto-public-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  await mkdir(join(dir, 'mcp'))
  for (const path of ['sync-example.mjs', 'mcp/run.json', 'mcp/costs.json']) {
    await copyFile(local(path), join(dir, path))
  }
  const sync = () => spawnSync(process.execPath, [join(dir, 'sync-example.mjs')], { encoding: 'utf8' })
  const first = sync()
  assert.equal(first.status, 0, first.stderr)
  const bundle = await readFile(local('example.js'), 'utf8')
  assert.equal(await readFile(join(dir, 'example.js'), 'utf8'), bundle)
  const run = await parse(local('mcp/run.json'))
  const costs = await parse(local('mcp/costs.json'))
  for (const [candidate, result] of [
    [{ ...run, review: { ...run.review, published: true } }, costs],
    [{ ...run, review: { ...run.review, status: 'approved' } }, costs],
    [run, { ...costs, result: { ...costs.result, payer: 'assigned' } }]
  ]) {
    await writeFile(join(dir, 'mcp/run.json'), JSON.stringify(candidate))
    await writeFile(join(dir, 'mcp/costs.json'), JSON.stringify(result))
    assert.notEqual(sync().status, 0)
    assert.equal(await readFile(join(dir, 'example.js'), 'utf8'), bundle)
  }
})
