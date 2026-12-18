import {readFileSync,statSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {citation,demand,loadAtlas,makeProposal,pin,same,verifyReceipt} from './records.mjs';
import {openStore} from './database.mjs';
export function checkImport(run,atlas=loadAtlas()){
  demand(run?.schema==='opengrotto.mcp-run.v1'&&run.transport==='stdio','Unrecognized replay format.');
  demand(same(run.review,{status:'pending_review',published:false}),'Expected an unreviewed proposal.');
  const verified=verifyReceipt(atlas,run.receipt);
  demand(same(verified,run.verification),'Imported verification differs from independently checked values.');
  const p=run.proposal;
  demand(p?.status==='pending_review'&&Array.isArray(p.evidence)&&p.evidence.length<=16,'Invalid proposal evidence.');
  const rebuilt=makeProposal(atlas,p.target,p.replacement,p.evidence.map(pin));
  demand(same(rebuilt,p),'Proposal fingerprint, citation value or source address differs.');
  demand(Array.isArray(run.citations)&&run.citations.length<=64&&run.citations.every(c=>same(c,citation(atlas,c.id,c.locator))),'A field citation does not match the atlas.');
  demand(rebuilt.evidence.every(c=>run.citations.some(x=>same(x,c))),'A cited field is missing from the run.');
  return rebuilt;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const [decision,input,reason,dbPath]=process.argv.slice(2);
  try {
    if(decision==='queue'){
      const db=openStore(input);
      try { console.log(JSON.stringify(db.list(),null,2)); } finally { db.close(); }
    }else{
      demand(['inspect','accept','reject'].includes(decision)&&input,'Usage: review queue [db] | inspect FILE|ID | accept|reject FILE|ID "reason" [db]');
      demand(decision==='inspect'||reason?.trim(),'Record an explicit review reason.');
      const id=/^change-[a-f0-9]{64}$/.test(input);
      const db=id||decision!=='inspect'?openStore(dbPath):null;
      try{
        let p;
        if(id){
          p=db.get(input).proposal;
          demand(same(p,makeProposal(loadAtlas(),p.target,p.replacement,p.evidence.map(pin))),'Stored proposal no longer matches its evidence.');
        }else{
          demand(statSync(input).size<=1024*1024,'Review file exceeds 1 MiB.');
          p=checkImport(JSON.parse(readFileSync(input,'utf8')));
        }
        if(decision==='inspect')console.log(JSON.stringify({target:p.target,replacement:p.replacement,sources:p.evidence,review:id?db.get(input).decision:'pending_review'},null,2));
        else{if(!id)db.queue(p);console.log(JSON.stringify(db.decide(p.id,decision,reason),null,2));}
      }finally{db?.close();}
    }
  }catch(error){console.error(error.message);process.exitCode=1;}
}
