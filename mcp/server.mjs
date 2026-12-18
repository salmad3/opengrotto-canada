import { McpServer } from '@modelcontextprotocol/server';
import { StdioServerTransport } from '@modelcontextprotocol/server/stdio';
import { z } from 'zod';
import { createRequire } from 'node:module';
const knowledge=createRequire(import.meta.url)('../knowledge.js');
import { loadAtlas,citation,makeProposal,verifyReceipt,same,demand } from './records.mjs';
import { checkGridCosts } from './grid.mjs';
import { openStore } from './database.mjs';
import { withService,request,reply } from './transport.mjs';
const atlas=loadAtlas(),store=openStore(process.argv[2]);
const service=new McpServer({name:'opengrotto-canada',version:'1.0.0'});
const readOnly={readOnlyHint:true};
service.registerTool('search_records',{description:'Search three attributed parliamentary records in the public C-39 fixture.',inputSchema:z.object({query:z.string().trim().min(1).max(160)}),annotations:readOnly},
  ({query})=>reply({query,snapshot:atlas.snap,hits:atlas.search(query)}));
service.registerTool('get_record',{description:'Fetch a public source citation and the exact value at a record-relative JSON Pointer, such as /fields/Status or /roll/0.',inputSchema:z.object({id:z.string().min(1).max(128),locators:z.array(z.string().max(180)).min(1).max(12)}),annotations:readOnly},
  ({id,locators})=>reply({snapshot:atlas.snap,citations:locators.map(locator=>citation(atlas,id,locator))}));
const amount=z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);
service.registerTool('check_grid_costs',{
  description:'Calculate illustrative whole-CAD grid exposure using the Lakebridge public record model. Takes exactly three numbers; returns both conditional scenarios and their source limits.',
  inputSchema:z.strictObject({cost:amount.positive(),secured:amount,conditional:amount}),annotations:readOnly
},args=>reply(checkGridCosts(args)));
const traceInputs={cost:amount.positive(),secured:amount,conditional:amount,mode:z.enum(['firm','fulfilled'])};
service.registerTool('trace_claim',{
  description:'Trace a Lakebridge claim to its sources, calculation or unanswered question, and identify which conclusions a changed funding assumption puts back under review.',
  inputSchema:z.strictObject({...traceInputs,claim:z.enum(['notice','promise','gap','payer','position']),previous:z.strictObject(traceInputs).optional()}),
  annotations:readOnly
},args=>reply(knowledge.trace(args)));
service.registerTool('get_review_target',{description:'Read the current revision of the illustrative residents’ private brief. Only this local demonstration brief is exposed.',inputSchema:z.object({}),annotations:readOnly},
  ()=>reply({target:store.draft()}));
service.registerTool('propose_change',{
  description:'Queue an evidence-linked edit to the residents’ C-39 demonstration brief. The target must match the current revision. No publication or review decision is exposed through MCP.',
  inputSchema:z.object({target:z.object({id:z.literal('c39-example'),revision:z.number().int().positive(),text:z.string().min(1).max(4000)}),replacement:z.string().min(1).max(4000),evidence:z.array(z.object({id:z.string().max(128),locator:z.string().max(180),sha256:z.string().regex(/^[a-f0-9]{64}$/)})).min(1).max(16)})
},async ({target,replacement,evidence})=>{
  demand(same(target,store.draft()),'Stale target revision or changed pinned text.');
  const proposal=makeProposal(atlas,target,replacement,evidence);
  const args={session:'45-1',number:'C-39'};
  const receipt=await withService('opengrotto-canada','./source.mjs',[],client=>request(client,'get_bill_receipt',args));
  const verification=verifyReceipt(atlas,receipt);
  store.queue(proposal);
  return reply({proposal,verification,outbound:{direction:'outbound',client:'opengrotto-canada',server:'saved-legisinfo-source',tool:'get_bill_receipt',arguments:args,result:receipt}});
});
await service.connect(new StdioServerTransport());
