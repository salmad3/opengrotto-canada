import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {withService,request} from './transport.mjs';
const require=createRequire(import.meta.url);
const knowledge=require('../knowledge.js'), model=require('../power-record.js');
const assumptions={cost:12000000,secured:6000000,conditional:3000000,mode:'firm'};

test('one current question, five typed claims; both funding cases use the public calculation',()=>{
  const result=knowledge.trace({...assumptions,claim:'payer'});
  assert.equal(result.schema,'opengrotto.claim-trace.v1');
  assert.deepEqual(result.nodes.map(n=>[n.id,n.status]),[['notice','documented'],['promise','illustrative'],['gap','calculated'],['payer','unknown'],['position','proposed']]);
  assert.equal(result.focus.id,'payer');assert.deepEqual(result.affected,[]);assert.deepEqual(result.changedInputs,[]);assert.equal(result.comparison,null);
  assert.equal(result.nodes[0].source.url,'https://ero.ontario.ca/notice/026-1279');
  assert.equal(result.nodes[1].source.type,'fictional source');assert.equal(result.nodes[1].source.url,null);
  assert.equal(result.calculations.preOpeningExposure,6000000);assert.equal(result.published,false);
  assert.deepEqual(result.calculations.firm,model.calc(assumptions));
  assert.deepEqual(result.calculations.fulfilled,model.calc({...assumptions,mode:'fulfilled'}));
  const seen=new Set();for(const n of result.nodes){
    assert.ok(n.dependsOn.every(id=>seen.has(id)),'only earlier nodes can be dependencies');seen.add(n.id);
    assert.ok(n.scope&&n.nextStep);assert.equal(n.reviewReason,'');
  }
  assert.deepEqual(result.nodes.find(n=>n.id==='position').dependsOn,['gap','payer']);
});

test('trace identifies downstream revisions without inventing obligations or support',()=>{
  const compare=(input)=>knowledge.trace({...assumptions,...input,claim:'position',previous:assumptions});
  const same=compare({});assert.deepEqual(same.affected,[]);assert.equal(same.comparison.gapChanged,false);
  const paid=compare({mode:'fulfilled'});
  assert.deepEqual(paid.affected,['gap','payer','position']);assert.deepEqual(paid.changedInputs,['mode']);
  assert.deepEqual([paid.comparison.previousGap,paid.comparison.currentGap],[6000000,3000000]);
  assert.equal(paid.nodes[3].status,'unknown');assert.equal(paid.focus.status,'proposed');
  const largerPledge=compare({conditional:4000000});
  assert.deepEqual(largerPledge.affected,['promise','gap']);assert.equal(largerPledge.comparison.gapChanged,false);
  assert.equal(largerPledge.calculations.fulfilled.gap,2000000);
  const newCost=compare({cost:15000000});
  assert.deepEqual(newCost.affected,['promise','gap','payer','position']);assert.equal(newCost.comparison.currentGap,9000000);
  const covered=compare({cost:9000000,mode:'fulfilled'});
  assert.equal(covered.calculations.selected.gap,0);assert.equal(covered.nodes[3].status,'unknown');assert.ok(covered.nodes[3].statement.includes('No balance remains'));
  const unchangedMeaning=knowledge.trace({...assumptions,mode:'fulfilled',conditional:0,previous:{...assumptions,conditional:0},claim:'payer'});
  assert.deepEqual(unchangedMeaning.affected,['gap','position']);assert.equal(unchangedMeaning.comparison.gapChanged,false);
});

test('browser global, CommonJS and actual MCP client return identical trace; invalid inputs rejected',async()=>{
  const ctx=vm.createContext({TextEncoder});
  vm.runInContext(readFileSync(new URL('../power-record.js',import.meta.url),'utf8'),ctx);
  vm.runInContext(readFileSync(new URL('../knowledge.js',import.meta.url),'utf8'),ctx);
  const a={...assumptions,mode:'fulfilled',claim:'gap',previous:assumptions},expected=knowledge.trace(a);
  const browserResult=JSON.parse(JSON.stringify(ctx.OGKnowledge.trace(a)));
  assert.deepEqual(browserResult,expected);
  await withService('outside-claim-reader','./server.mjs',[':memory:'],async client=>{
    assert.equal((await client.listTools()).tools.find(t=>t.name==='trace_claim').annotations.readOnlyHint,true);
    assert.deepEqual(await request(client,'trace_claim',a),expected);
    for(const invalid of [{...a,claim:'approve'},{...a,mode:'paid'},{...a,cost:'12000000'},{...a,secured:10000000},{...a,cost:-1},
      {...a,confidential:'not accepted'},{...a,previous:{...assumptions,note:'nothing private'}},{...a,previous:{...assumptions,cost:0}}]){
      assert.throws(()=>knowledge.trace(invalid));
      await assert.rejects(request(client,'trace_claim',invalid));
    }
  });
});
