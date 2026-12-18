import { mkdtempSync,rmSync,writeFileSync,renameSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve,join } from 'node:path';
import { after,anchors,pin,verifyReceipt,loadAtlas,demand } from './records.mjs';
import { withService,request } from './transport.mjs';
export async function runDemo(dbPath){
  const app='opengrotto-canada',clientName='outside-research-client',steps=[];
  return withService(clientName,'./server.mjs',[dbPath],async client=>{
    const list=await client.listTools();
    for(const tool of ['search_records','get_record','get_review_target','propose_change']){
      demand(list.tools.some(t=>t.name===tool),'Missing advertised MCP tool: '+tool);
    }
    async function call(tool,args){
      const result=await request(client,tool,args);
      if(result.outbound)steps.push(result.outbound);
      steps.push({direction:'inbound',client:clientName,server:app,tool,arguments:args,result});
      return result;
    }
    const found=await call('search_records',{query:'C-39'});
    demand(found.hits.some(r=>r.id==='bill-C-39'),'Search did not return C-39.');
    const citations=[];
    for(const id of new Set(anchors.map(a=>a[0]))){
      const {citations:hit}=await call('get_record',{id,locators:anchors.filter(a=>a[0]===id).map(a=>a[1])});
      citations.push(...hit);
    }
    const {target}=await call('get_review_target',{});
    const {proposal,verification,outbound}=await call('propose_change',{target,replacement:after,evidence:citations.map(pin)});
    verifyReceipt(loadAtlas(),outbound.result);
    return {schema:'opengrotto.mcp-run.v1',recordedAt:new Date().toISOString(),transport:'stdio',
      sdk:{server:'@modelcontextprotocol/server@2.6.0',client:'@modelcontextprotocol/client@2.6.0'},
      steps,citations,receipt:outbound.result,verification,proposal,review:{status:'pending_review',published:false}};
  });
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const home=fileURLToPath(new URL('.',import.meta.url)),tmp=mkdtempSync(join(home,'.demo-'));
  try {
    const run=await runDemo(join(tmp,'private.sqlite')),out=join(home,'run.json'),staged=join(tmp,'run.json');
    writeFileSync(staged,JSON.stringify(run,null,2)+'\n');renameSync(staged,out);
    console.log(run.steps.map(s=>s.direction+' · '+s.client+' → '+s.server+' · '+s.tool).join('\n'));
    console.log('Verified '+run.verification.matchedFields.length+' fields. Pending review. Wrote run.json.');
  } finally { rmSync(tmp,{recursive:true,force:true}); }
}
