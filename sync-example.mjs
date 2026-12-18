import { readFileSync, writeFileSync } from 'node:fs'
function load(name) { return JSON.parse(readFileSync(new URL('./mcp/'+name+'.json', import.meta.url),'utf8')) }
const data = {run:load('run'), costs:load('costs')}
if(data.run.review.status!=='pending_review'||data.run.review.published||data.costs.result.payer!=='unknown') throw new Error('Expected an open review and an unassigned payer')
writeFileSync(new URL('example.js',import.meta.url),'window.EXAMPLE='+JSON.stringify(data,null,2)+';\n')
