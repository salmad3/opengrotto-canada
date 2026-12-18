import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {runDemo} from './demo.mjs';
import {withService,request} from './transport.mjs';
import {openStore} from './database.mjs';
import {before,firstDraft,after,anchors,citation,pin,makeProposal,makeReceipt,verifyReceipt,loadAtlas,digest,snapshotFiles} from './records.mjs';
import {checkImport} from './review.mjs';

const atlas=loadAtlas(), pins=anchors.map(([id,path])=>pin(citation(atlas,id,path)));
const tmpDb=t=>{
  const dir=mkdtempSync(fileURLToPath(new URL('./.test-',import.meta.url)));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  return join(dir,'review.sqlite');
};
test('outside client → OpenGrotto → distinct local source; receipts, fields and no publication',async t=>{
  const db=tmpDb(t),run=await runDemo(db);
  assert.deepEqual(run.steps.map(s=>s.tool),['search_records','get_record','get_record','get_record','get_review_target','get_bill_receipt','propose_change']);
  assert.equal(run.steps[5].server,'saved-legisinfo-source');assert.equal(run.steps[5].direction,'outbound');
  assert.equal(run.steps[0].result.hits.some(r=>r.id==='bill-C-39'),true);
  assert.equal(run.citations.find(c=>c.locator==='/roll/0').value[2],'Nay');
  assert.equal(run.citations.find(c=>c.locator==='/fields/Riding').value,'Okanagan Lake West—South Kelowna');
  assert.equal(run.receipt.recordSha256,digest(run.receipt.record));
  assert.equal(run.receipt.upstream.sha256,'face0c95b722d2133901c127abf3ada755bd846a35ce1cd0937b4b5285cb923e');
  assert.equal(run.receipt.artifactScope,'derived-public-fixture');
  assert.notEqual(run.receipt.artifactSha256,run.receipt.upstream.sha256);
  assert.equal(run.receipt.pointer,'/0');assert.equal(run.receipt.upstream.rowPointer,'/102');
  assert.equal(run.receipt.bytes,readFileSync(snapshotFiles.export).length);
  assert.equal(run.verification.matchedFields.length,6);assert.equal(run.review.published,false);
  assert.deepEqual(checkImport(run,atlas),run.proposal);
  const store=openStore(db);
  try {
    assert.deepEqual(store.draft(),firstDraft);
    assert.equal(store.list().length,1);
    assert.equal(store.get(run.proposal.id).decision,'pending_review');
  }finally{store.close();}
  for(const mutate of [
    x=>x.receipt.record.StatusNameEn='Incorrect stage',
    x=>x.receipt.artifactSha256='0'.repeat(64),
    x=>x.receipt.index++,
    x=>x.receipt.upstream.sha256='0'.repeat(64),
    x=>x.receipt.sourceUrl='https://example.org/replacement',
    x=>x.receipt.capturedAt='2026-12-16T00:00:00Z',
    x=>x.proposal.evidence[0].value='Status unavailable',
    x=>x.citations[0].url='https://example.org/other',
    x=>x.proposal.replacement='Unreviewed text',
    x=>x.review.published=true]){
    const bad=structuredClone(run);mutate(bad);assert.throws(()=>checkImport(bad,atlas));
  }
});
test('MCP tools reject unknown locators, altered pins, stale baselines and attempts to decide',async t=>{
  const db=tmpDb(t);
  await withService('outside-test','./server.mjs',[db],async client=>{
    assert.deepEqual((await client.listTools()).tools.map(t=>t.name).sort(),['check_grid_costs','get_record','get_review_target','propose_change','search_records','trace_claim']);
    const call=(name,args)=>request(client,name,args);
    assert.ok((await call('search_records',{query:'Dan Albas'})).hits.some(m=>m.id==='mp-72029'));
    await assert.rejects(call('get_record',{id:'vote-239',locators:['/roll/999999']}),/does not resolve/);
    await assert.rejects(call('get_record',{id:'vote-239',locators:['/constructor/name']}),/Unsupported/);
    await assert.rejects(call('get_record',{id:'there-is-no-bill',locators:['/title']}),/Unknown atlas record/);
    await assert.rejects(call('publish',{text:'release'}));
    await assert.rejects(call('accept',{id:'untrusted'}));
    const original={target:firstDraft,replacement:after,evidence:pins};
    await assert.rejects(call('propose_change',{...original,target:{...firstDraft,text:before+' changed'}}),/Stale/);
    await assert.rejects(call('propose_change',{...original,target:{...firstDraft,revision:2}}),/Stale/);
    await assert.rejects(call('propose_change',{...original,evidence:[{...pins[2],sha256:'a'.repeat(64)}]}),/differs/);
    await assert.rejects(call('propose_change',{...original,evidence:[pins[0]]}),/royal-assent/);
    const p1=(await call('propose_change',original)).proposal,p2=(await call('propose_change',original)).proposal;
    assert.equal(p1.id,p2.id);
    const store=openStore(db);try{assert.equal(store.list().length,1);assert.deepEqual(store.draft(),firstDraft);}finally{store.close();}
  });
});
test('separate publisher is read-only, enforces session and local verification catches disagreement',async t=>{
  const copy=tmpDb(t),altered=Buffer.from(readFileSync(snapshotFiles.export));
  const leading=altered.indexOf(Buffer.from('C-39'));assert.ok(leading>0);altered[leading+3]=56;
  writeFileSync(copy,altered);
  assert.throws(()=>makeReceipt('45-1','C-39',{...snapshotFiles,export:copy}),/differs from its local byte manifest/);
  await withService('external-source-test','./source.mjs',[],async client=>{
    assert.deepEqual((await client.listTools()).tools.map(t=>t.name),['get_bill_receipt']);
    await assert.rejects(request(client,'get_bill_receipt',{number:'C-39',session:'44-1'}),/No unique bill/);
    const receipt=await request(client,'get_bill_receipt',{number:'C-39',session:'45-1'});
    assert.deepEqual(verifyReceipt(atlas,receipt).status,'matched');
    const modified={by:new Map(atlas.by)},bill=structuredClone(atlas.by.get('bill-C-39'));
    bill.fields.Status='Senate second reading';modified.by.set(bill.id,bill);
    assert.throws(()=>verifyReceipt(modified,receipt),/Atlas\/source mismatch/);
    const fake=structuredClone(receipt);fake.record.StatusNameEn='Unknown';fake.recordSha256=digest(fake.record);
    assert.throws(()=>verifyReceipt(atlas,fake),/does not match/);
  });
});
test('a local reviewer can reject or accept privately; competing edits cannot overwrite a newer revision',t=>{
  const db=tmpDb(t),store=openStore(db);
  try{
    const p=makeProposal(atlas,firstDraft,after,pins);
    const second=makeProposal(atlas,firstDraft,'A second independently worded proposal for the brief.',pins);
    const decline=makeProposal(atlas,firstDraft,'An alternative the reviewer declines.',pins);
    [p,second,decline].forEach(x=>store.queue(x));
    assert.throws(()=>store.decide(decline.id,'reject',''),/reason/);
    assert.equal(store.decide(decline.id,'reject','Wording is unclear.').status,'rejected');
    assert.deepEqual(store.draft(),firstDraft);
    assert.throws(()=>store.queue(decline),/final decision/);
    const review=store.decide(p.id,'accept','Compared the dated Senate and assent entries.');
    assert.equal(review.status,'accepted_private');assert.equal(review.published,false);assert.equal(review.draft.revision,2);
    assert.equal(store.draft().text,after);
    assert.throws(()=>store.decide(second.id,'accept','Reviewed.'),/Stale/);
    assert.throws(()=>store.decide(p.id,'reject','Already reviewed.'),/final decision/);
  }finally{store.close();}
  const reopened=openStore(db);try{assert.equal(reopened.draft().revision,2);}finally{reopened.close();}
});
test('actual MCP grid tool returns both scenarios, rejects text, extra inputs and overcommitments',async()=>{
  await withService('cost-test','./server.mjs',[':memory:'],async client=>{
    const tool=(await client.listTools()).tools.find(x=>x.name==='check_grid_costs');
    assert.equal(tool.annotations.readOnlyHint,true);
    const args={cost:12000000,secured:6000000,conditional:3000000};
    const result=await request(client,tool.name,args);
    assert.equal(result.preOpeningExposure,6000000);assert.equal(result.firm.gap,6000000);assert.equal(result.fulfilled.gap,3000000);
    assert.equal(result.firm.conditionalCounted,false);assert.equal(result.fulfilled.conditionalCounted,true);
    assert.equal(result.payer,'unknown');assert.equal(result.officialContext.noticeId,'026-1279');
    for(const invalid of [{...args,cost:'12000000'},{...args,cost:0},{...args,cost:2.5},{...args,secured:-1},{...args,conditional:7000000},{...args,note:'private note'}]){
      await assert.rejects(request(client,tool.name,invalid));
    }
    const zeros=await request(client,tool.name,{cost:17,secured:0,conditional:0});assert.equal(zeros.firm.gap,17);assert.equal(zeros.fulfilled.percent,0);
  });
});
