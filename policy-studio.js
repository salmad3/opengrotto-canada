/* The browser keeps editorial decisions local. Only a reviewed OGRecord can leave this workspace. */
(()=>{
'use strict'
const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const money=v=>'$'+v.toLocaleString('en-CA')
const start={cost:12000000,secured:6000000,conditional:3000000,mode:'firm'}
const actions=['Frame','Trace','Compare','Review','Revisit']
const codes=['notice','promise','gap','payer','position']
const kinds=['Policy context','Scenario input','Calculation','Open question','Public choice']
const names=['Ontario notice','Funding letter','Uncovered cost','Who pays?','Council request']
const methods=[
 {name:'Policy Kanban',slug:'policy-kanban',primitiveType:'process-methodology'},
 {name:'Policy Scrum',slug:'policy-scrum',primitiveType:'process-methodology'},
 {name:'Policy Cycle (Five-Stage)',slug:'howlett-ramesh-policy-cycle',primitiveType:'analytical-framework'},
 {name:'Institutional Analysis and Development Framework',slug:'iad-framework',primitiveType:'analytical-framework'}
]
const prompts={
 'policy-kanban':['Limit work in progress','Keep one question open. Move it to review when a second reader can reproduce the gap.'],
 'policy-scrum':['Set a sprint goal','Use one iteration to test whether another neighbourhood can reproduce the result. Bring the objection to the next review.'],
 'policy-scrumban':['Pull the next question','Finish the funding check first. Bring the payer question into the next iteration when the agreement arrives.'],
 'policy-safe':['Coordinate two teams','Have finance verify the guarantee while residents check the public explanation. Bring both to a joint review.'],
 'iad-framework':['Who may decide?','List the developer, utility and council separately. Which actor can guarantee a payment, and which can only request it?'],
 'bardach-eightfold':['Compare the trade-offs','Which alternative reduces exposure? What does it cost to verify, and who could be left out?'],
 'kingdon-multiple-streams':['Find the decision window','When could a ready proposal meet both a recognised funding problem and the authority to act?'],
 'howlett-ramesh-policy-cycle':['Close the policy cycle','Follow the issue through formulation and decision. Name the event that would reopen the choice during implementation or evaluation.']
}
const button=(action,label,kind='',attr='')=>'<button type="button" class="ps-button '+kind+'" data-ps="'+action+'" '+attr+'>'+e(label)+'</button>'
const next=(i,title)=>button('step',title+'  →','ps-primary','data-step="'+i+'"')
const field=(k,title,value,placeholder='',rows=3)=>'<label class="ps-field">'+e(title)+'<textarea rows="'+rows+'" maxlength="'+(k==='question'?160:k.startsWith('options.')?2400:1200)+'" data-writing="'+k+'" placeholder="'+e(placeholder)+'">'+e(value)+'</textarea></label>'
const time=d=>new Date(d).toLocaleString('en-CA',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})
const pick=(values,current)=>values.map(([id,title])=>'<option value="'+e(id)+'" '+(id===current?'selected':'')+'>'+e(title)+'</option>').join('')
function initial(){
 return {inputs:{...start},method:'policy-kanban',question:'What should council ask for before the line is built?',options:['Ask the developer to guarantee the balance before work starts.','Require a public payment schedule and a fresh review before construction.'],choice:0,objection:'A payment schedule could tell us when a payment is due without telling us what happens if the project is cancelled.',reason:'',response:'',owner:'',checkpoint:'',findings:'',editions:[],history:[],parent:null,trace:'gap',page:0}
}
function render(el,{entries=methods,slug,go,offer}={}){
 const key='og.policy.workspace.1',isFull=typeof go==='function'
 let state=initial(),memory=false,pending=null
 let activeKey=key,otherFiles=''
 try{
  const chosen=localStorage.getItem(key+'.active')
  if(chosen?.startsWith(key+'.branch.'))activeKey=chosen
  const folders=[key,...Object.keys(localStorage).filter(k=>k.startsWith(key+'.branch.'))]
  if(folders.length>1)otherFiles='<div class="ps-copies">'+folders.map(k=>button('switch',k===key?'My original':('Copy · '+k.slice(-7)),k===activeKey?'ps-primary':'','data-key="'+e(k)+'"')).join('')+'</div>'
  let raw=localStorage.getItem(activeKey);if(raw)state={...state,...JSON.parse(raw)}}catch{memory=true}
 if(entries.some(m=>m.slug===slug)){state.method=slug;state.page=0}
 if(state.parent?.choice==='both'&&state.options[3]===undefined)state.options[3]=state.parent.ask
 const save=()=>{try{localStorage.setItem(activeKey,JSON.stringify(state))}catch{memory=true}}
 const log=text=>state.history.unshift({at:Date.now(),text})
 const last=()=>state.editions.at(-1)
 const trace=()=>OGKnowledge.trace({...state.inputs,claim:state.trace,...(last()||state.parent||state.history.length?{previous:last()?.record.inputs||state.parent?.inputs||start}:{})})
 function writeInputs(v){
  const before=state.inputs,change=Object.keys(start).filter(k=>before[k]!==v[k])
  if(!change.length)return
  state.inputs={cost:v.cost,secured:v.secured,conditional:v.conditional,mode:v.mode}
  const a=OGRecord.calc(before),b=OGRecord.calc(v)
  log('Changed '+change.join(', ')+'. The selected gap went from '+money(a.gap)+' to '+money(b.gap)+'. The payer remains unknown.')
  state.reason='';state.response='';state.trace='gap'
 }
 const method=()=>entries.find(m=>m.slug===state.method)||entries[0]
 const result=()=>OGRecord.calc(state.inputs)
 const plan=()=>{
   const m=method(),tip=prompts[m.slug]|| (m.primitiveType==='document-format'?['Prepare a document','Use this format to identify what must be known before the decision. Treat the request here as working material for that document.']:['Read the alternatives through this framework','Record which actor, assumption or trade-off this approach makes most visible. Explain how it changes your choice.'])
   return '<div class="ps-method"><span class="ps-mini">'+e(m.name)+'</span><h3>'+e(tip[0])+'</h3><p>'+e(tip[1])+'</p></div>'
 }
 const preferences=['security','report','neither','both']
 const preferenceNames=['Financial security','Public reporting','Information request','Financial security and public reporting']
 const aClass=()=>preferences[state.choice]
 const flag=()=>last()&&(JSON.stringify(last().record.inputs)!==JSON.stringify(state.inputs)||last().record.ask!==state.options[state.choice].trim()||last().record.title!==state.question.trim()||state.method!==last().method||last().record.choice!==aClass())
 function frame(){
  const inp=state.inputs
  return '<div class="ps-two"><div><h2>What is council deciding?</h2><p>Lakebridge is a fictional Ontario community. Its proposed data centre needs a power line. The figures come from a sample letter.</p>'+
   field('question','Decision question',state.question,'Ask one question',2)+
   '<label class="ps-field">Choose a way to work<select id="ps-method">'+pick(entries.map(q=>[q.slug,q.name]),state.method)+'</select></label>'+plan()+(isFull?button('methods','Browse the policy library ↗','ps-link'):'')+
   '<div class="ps-cta">'+next(1,'Follow the evidence')+'</div></div><div class="ps-rule"><h3>Letter from the developer</h3><p>Only the secured amount is available before opening. The second payment depends on the site opening and the developer paying.</p>'+
   '<form id="ps-in"><div class="ps-fields">'+[['cost','Construction cost'],['secured','Secured'],['conditional','Conditional']].map(([k,t])=>'<label class="ps-field">'+t+' · CAD<input inputmode="numeric" required name="'+k+'" value="'+inp[k]+'"></label>').join('')+'</div>'+
   '<label class="ps-field">Timing<select name="mode">'+pick([['firm','Before opening'],['fulfilled','Opens and pays']],inp.mode)+'</select></label>'+
   '<button class="ps-button" type="submit">Update assumptions</button></form>'+
   '<p class="ps-note">Apply a change to see which parts of the record need review.</p>'+
   (offer?button('offer','Use the figures from Power line','ps-link'):'')+
   '<div class="ps-import"><h3>Start from another group’s work</h3><p>Open an exported OpenGrotto record. Its figures and citation can travel. Its authors cannot endorse your alternative through this file.</p><input type="file" id="ps-file" accept=".json,application/json" aria-label="Open a proposal"><div id="ps-import-preview"></div></div></div></div>'
 }
 function graph(){
  const t=trace(),selected=t.focus
  const linked=new Set([selected.id,...selected.dependsOn,...t.nodes.filter(n=>n.dependsOn.includes(selected.id)).map(n=>n.id)])

  let diagram=codes.map((id,i)=>{
    const n=t.nodes.find(t=>t.id===id)
    const parents=n.dependsOn.map(p=>names[codes.indexOf(p)]).join(' · ')
    return '<button type="button" data-ps="node" data-node="'+id+'" aria-pressed="'+(selected.id===id)+'" class="ps-node '+(linked.has(id)?'ps-related':'')+'"><span class="ps-id">0'+(i+1)+'</span><span><small>'+kinds[i]+'</small><b>'+names[i]+'</b>'+(parents?'<span class="ps-parent">Uses '+e(parents)+'</span>':'')+'</span><span class="ps-state '+(t.affected.includes(id)?'amber':'')+'">'+(t.affected.includes(id)?'Recheck':e(n.status))+'</span></button>'
  }).join('')
  const linklist=ids=>ids.map(id=>button('node',names[codes.indexOf(id)],'ps-chip','data-node="'+id+'"')).join(' ')||'<span class="ps-note">None in this record</span>'
  const provenance=selected.source.url?.startsWith('https://')?'<a rel="noreferrer" target="_blank" href="'+e(selected.source.url)+'">'+e(selected.source.label)+' ↗</a>':e(selected.source.label)
  return '<div class="ps-two"><div><h2>What depends on what?</h2><p>Select a claim. Follow its sources or see which later decisions rely on it.</p><div class="ps-map">'+diagram+'</div>'+
    '<div class="ps-cta">'+button('step','Edit assumptions','','data-step="0"')+next(2,'Compare proposals')+'</div></div><div class="ps-rule ps-info" aria-live="polite"><span class="ps-mini">'+e(selected.kind)+' &nbsp; · &nbsp; '+e(selected.status)+'</span><h2>'+names[codes.indexOf(selected.id)]+'</h2><p class="ps-statement">'+e(selected.statement)+'</p><p>'+e(selected.scope)+'</p><p>'+provenance+'</p>'+
    (selected.id==='gap'?'<div class="ps-math">'+money(state.inputs.cost)+' − '+money(result().covered)+' = '+money(result().gap)+'</div>':'')+
    (selected.id==='position'?'<blockquote>'+e(state.options[state.choice])+'</blockquote>':'')+
    '<div class="ps-deps"><b>Based on</b>'+linklist(selected.dependsOn)+'</div><div class="ps-deps"><b>Used by</b>'+linklist(t.nodes.filter(n=>n.dependsOn.includes(selected.id)).map(n=>n.id))+'</div>'+
    (selected.reviewReason?'<p>'+e(selected.reviewReason)+'</p>':'')+
    '<p class="ps-note">The browser and the MCP tool <code>trace_claim</code> use the same rules. This check runs locally.</p></div></div>'
 }
 function compare(){
  return '<h2>Which condition would you put forward?</h2>'+(state.parent?'<div class="ps-method"><b>Source request · '+e(state.parent.id)+'</b><p>'+e(state.parent.ask)+'</p><small>Your new record cites this parent. Choose your own condition.</small></div>':'')+'<p>Two groups can start from the same figures and still make different requests. Edit either option or write your own.</p><div class="ps-dual">'+state.options.slice(0,2).map((s,i)=>'<article class="'+(state.choice===i?'ps-chosen':'')+'"><span class="ps-mini">'+(i?'B &nbsp; / &nbsp; Public reporting':'A &nbsp; / &nbsp; Financial security')+'</span><h3>'+(i?'Make the schedule public':'Secure the balance')+'</h3><p>'+(i?'Would the schedule name the party responsible if the site never opens?':'Which party can guarantee '+money(state.inputs.cost-state.inputs.secured)+' before construction?')+'</p>'+field('options.'+i,'Proposed condition',s,'',4)+button('choice',state.choice===i?'Selected for review':'Choose this option',state.choice===i?'ps-primary':'','data-value="'+i+'" aria-pressed="'+(state.choice===i)+'"')+'</article>').join('')+'</div>'+
    (state.parent?.choice==='both'?'<details '+(state.choice===3?'open':'')+'><summary>Keep both safeguards from the source</summary>'+field('options.3','Request for financial security and public reporting',state.options[3]??state.parent.ask,'',3)+button('choice',state.choice===3?'Selected for review':'Choose both safeguards','','data-value="3"')+'</details>':'')+
    '<details '+(state.choice===2?'open':'')+'><summary>Request information before choosing a safeguard</summary>'+field('options.2','Your question',state.options[2]||'','Which document would settle the question?',2)+button('choice',state.choice===2?'Selected for review':'Use my question','','data-value="2"')+'</details>'+
    '<div class="ps-cta">'+button('step','Check the evidence','','data-step="1"')+next(3,'Hear an objection')+'</div>'
 }
 function review(){
   return '<div class="ps-two"><section><h2>What might change your mind?</h2><p>Record a challenge in the words its author approves. The example is fictional. Only the request and its source record belong in the public export.</p>'+
   field('objection','Objection for the working group',state.objection,'What remains uncertain?')+
   '<label class="ps-field">Editorial decision<select id="ps-response">'+pick([['','Choose a response'],['amend','Revise the request'],['retain','Keep the request and record the disagreement'],['hold','Wait for evidence']],state.response)+'</select></label>'+
   field('reason','Why this decision?',state.reason,'What did the objection change?')+
   field('owner','Who will check the result?',state.owner,'A role or group, for example the finance committee',2)+field('checkpoint','When should this be reopened?',state.checkpoint,'A new guarantee, estimate or opening date',2)+
   '</section><section class="ps-rule"><span class="ps-mini">Public wording &nbsp; · &nbsp; '+preferenceNames[state.choice]+'</span><h3>'+e(state.question)+'</h3>'+field('options.'+state.choice,'Request for council',state.options[state.choice],'',4)+
   '<p class="ps-note">Check that the wording still matches the chosen safeguard. The author owns the proposal. No vote or endorsement is implied.</p>'+button('step','Change the option','ps-link','data-step="2"')+plan()+
   '<div class="ps-cta">'+button('save','Save a local edition','ps-primary')+button('step','History','','data-step="4"')+'</div><p class="ps-note">This exercise never submits a comment or contacts council. A hold keeps the draft open.</p></section></div>'
 }
 function revisit(){
  const latest=last(),t=trace()
  let cards=state.editions.slice().reverse().map((v,i)=>{
    const r=v.record,j=state.editions.length-i,prior=state.editions[j-2]?.record
    return '<article class="ps-ed"><span class="ps-mini">Edition '+j+' &nbsp; · &nbsp; '+e(time(v.at))+'</span><h3>'+e(r.title)+'</h3><blockquote>'+e(r.ask)+'</blockquote><p><b>'+money(r.result.gap)+' uncovered</b> · '+(r.inputs.mode==='firm'?'Before opening':'Opens and pays')+' · Payer unknown</p>'+
      (prior?'<p>Previous gap '+money(prior.result.gap)+' · '+(r.ask===prior.ask?'Wording retained':'Request revised')+'</p>':'')+
      '<details><summary>Review notes · private</summary>'+[['Method',v.methodName],['Objection',v.objection],['Response',v.response],['Reason',v.reason],['Owner',v.owner],['Reopen when',v.checkpoint],['Observation',v.findings]].map(([t,x])=>x?'<p><b>'+t+'</b> · '+e(x)+'</p>':'').join('')+'</details>'+
      '<details><summary>Check the public record before export</summary><pre>'+e(OGRecord.text(r))+'</pre>'+button('export','Download edition '+j,'','data-edition="'+(j-1)+'"')+'</details></article>'
  }).join('')
  return '<div class="ps-two"><section><h2>What did we decide?</h2><p>A correction creates a new edition. Older editions keep the wording, the figures and the objection the group considered.</p>'+ (cards||'<div class="ps-method">No edition yet. Compare two requests and record a response to the objection.</div>')+button('step','Return to review','','data-step="3"')+'</section><div class="ps-rule"><h3>Implementation and follow-up</h3>'+
    (latest?'<p><b>'+e(latest.owner)+'</b> · '+e(latest.checkpoint)+'</p>':'<p>Assign someone to check the result at review.</p>')+
    (flag()?'<div class="ps-attn">This draft differs from the latest edition. '+(t.affected.length?'Check '+t.affected.map(n=>names[codes.indexOf(n)]).join(', ')+'.':'Review the wording and response.')+'</div>':'')+
    field('findings','What happened after the decision?',state.findings,'Record a result or a change in the evidence.')+button('reopen','Reopen the question','ps-primary')+
    '<div class="ps-log"><h3>Activity on this device</h3>'+state.history.slice(0,15).map(v=>'<div><small>'+time(v.at)+'</small><p>'+e(v.text)+'</p></div>').join('')+'</div></div></div>'
 }
 function show(focus=false){
  const t=trace(),i=state.page
  el.innerHTML='<div class="ps">'+otherFiles+'<div class="ps-kicker"><span>Policy workspace &nbsp; / &nbsp; Lakebridge · Example</span><span>'+(memory?'This tab only':'Private on this device')+'</span></div><div class="ps-lead"><h1 tabindex="-1">Who should carry the risk?</h1><span>'+state.editions.length+' saved '+(state.editions.length===1?'edition':'editions')+'</span></div>'+
  '<div class="ps-nav" role="group" aria-label="Policy cycle">'+actions.map((n,j)=>button('step',('0'+(j+1))+'   '+n,'','data-step="'+j+'" '+(i===j?'aria-current="step"':''))).join('')+'</div>'+
  '<div class="ps-facts">'+[['Secured',money(state.inputs.secured)],['Exposed before opening',money(state.inputs.cost-state.inputs.secured)],['Gap · '+(state.inputs.mode==='firm'?'before opening':'opens and pays'),money(result().gap)],['Responsible payer','Unknown']].map(([k,x])=>'<div><span>'+k+'</span><b>'+x+'</b></div>').join('')+'</div>'+
  (flag()?'<div class="ps-attn">The saved edition is unchanged. Review the revised draft before relying on it. '+button('step','Trace the effects','ps-link','data-step="1"')+'</div>':'')+
  '<p id="ps-error" role="alert"></p><div id="ps-stage">'+[frame,graph,compare,review,revisit][i]()+'</div><div class="ps-bottom"><span>Policy context only · <a href="https://ero.ontario.ca/notice/026-1279" target="_blank" rel="noreferrer">Ontario notice 026-1279 ↗</a></span><span>All amounts are illustrative Canadian dollars.</span></div></div>'
  if(focus)focusWorkspace()
 }
 function focusWorkspace(){
  el.querySelector('.ps-lead h1').focus({preventScroll:true})
  el.querySelector('.ps').scrollIntoView({block:'start'})
 }
 const alert=t=>{
  const n=el.querySelector('#ps-error')
  if(!n?.isConnected)return
  n.textContent=t;n.tabIndex=-1;n.focus({preventScroll:true});n.scrollIntoView({block:'center'})
 }
 const clearAlert=()=>{const n=el.querySelector('#ps-error');if(n)n.textContent=''}
 const turn=i=>{
  if(i===3&&state.page!==3&&state.initialRequest==null)state.initialRequest=state.options[state.choice]
  state.page=i;save();show(true)
 }


 function acceptForm(){
  const data=new FormData(el.querySelector('#ps-in')),v=Object.fromEntries(data)
  for(const key of ['cost','secured','conditional']){
    if(!/^(?:\d+|\d{1,3}(,\d{3})+)$/.test(v[key].trim()))throw Error('Use whole Canadian dollars for each amount.')
    v[key]=Number(v[key].replaceAll(',',''))
  }
  OGRecord.calc(v)
  writeInputs(v)
 }
 function setReview(){
  const d=state
  if(!d.response||!d.reason.trim()||!d.objection.trim())throw Error('Record the objection, your response and why you chose it.')
  if(d.response==='hold'){log('Held for evidence. '+d.reason);save();alert('Held for evidence. Nothing was issued. Return to the figures when you have an answer.');return}
  if(!d.owner.trim()||!d.checkpoint.trim())throw Error('Name a reviewer and a specific point to revisit the decision.')
  const record=OGRecord.make({...d.inputs,title:d.question.trim(),ask:d.options[d.choice].trim(),choice:aClass(),parent:last()?.record.id||d.parent?.id||null})
  const baseline=last()?.record.ask??d.parent?.ask??d.initialRequest??initial().options[d.choice]
  if(d.response==='amend'&&d.options[d.choice].trim()===baseline?.trim())throw Error('Revise the wording before saving, or choose to keep the request.')
  d.editions.push({at:Date.now(),record,method:d.method,methodName:method().name,objection:d.objection,response:d.response==='amend'?'Revised':'Disagreement retained',reason:d.reason,owner:d.owner,checkpoint:d.checkpoint,findings:d.findings})
  log('Saved edition '+d.editions.length+' · '+money(record.result.gap)+' uncovered. No endorsement recorded.')
  turn(4)
 }
 el.oninput=ev=>{
  clearAlert()
  let k=ev.target.dataset.writing
  if(!k)return
  if(k.startsWith('options.'))state.options[+k.split('.')[1]]=ev.target.value
  else state[k]=ev.target.value
  save()
 }
 el.onchange=async ev=>{
  const t=ev.target
  clearAlert()
  try{
   if(t.id==='ps-method'){state.method=t.value;save();el.querySelector('.ps-method').outerHTML=plan()}
   if(t.id==='ps-response'){state.response=t.value;save()}
   if(t.id==='ps-file'&&t.files[0]){
    const file=t.files[0]
    pending=null;el.querySelector('#ps-import-preview').innerHTML=''
    if(file.size>65536)throw Error('Choose a public OpenGrotto JSON file under 64 KiB.')
    const bytes=await file.text()
    if(!t.isConnected||t.files[0]!==file)return
    pending=OGRecord.parse(bytes)
    el.querySelector('#ps-import-preview').innerHTML='<blockquote>'+e(pending.ask)+'</blockquote><p>Verified calculation · '+money(pending.result.gap)+' uncovered. Starting a separate working copy keeps your current file in this browser.</p>'+button('branch','Open a separate copy')
   }
  }catch(err){alert(err.message)}
 }
 el.onsubmit=ev=>{if(ev.target.id!=='ps-in')return;ev.preventDefault();try{acceptForm();turn(1)}catch(err){alert(err.message)}}
 el.onclick=ev=>{
   const b=ev.target.closest('[data-ps]');if(!b)return
   const {ps,step,node,value,edition}=b.dataset
   try{
    if(ps==='step'){if(+step===state.page)return;if(state.page===0)acceptForm();turn(+step)}
    if(ps==='node'){
      const follow=!!b.closest('.ps-deps')||(innerWidth<800&&ev.detail>0)
      state.trace=node;save();show()
      const target=el.querySelector(follow?'.ps-info h2':'.ps-map [data-node="'+node+'"]')
      if(follow)target.tabIndex=-1
      target.focus({preventScroll:true})
      if(follow)el.querySelector('.ps-info').scrollIntoView({block:'start'})
      else target.scrollIntoView({block:'nearest'})
    }
    if(ps==='choice'){const ix=+value;if(!state.options[ix]?.trim())throw Error('Write the question or proposed condition before choosing it.');if(state.choice!==ix){state.initialRequest=state.options[ix];state.choice=ix;state.response='';state.reason=''}turn(3)}
    if(ps==='save')setReview()
    if(ps==='reopen'){log('Reopened for review. '+state.findings);state.response='';state.reason='';turn(0)}
    if(ps==='methods')go('methods')
    if(ps==='offer'){writeInputs(offer());turn(1)}
    if(ps==='branch'&&pending){
      const base=initial()
      base.parent=pending;base.inputs={...pending.inputs};base.choice=preferences.indexOf(pending.choice)
      base.options[base.choice]=pending.ask;base.question=pending.title;base.page=2
      // The source supplies no private objection, even when the sample has a default one.
      base.objection=''
      base.history.push({at:Date.now(),text:'Started from '+pending.id+' · no endorsement transferred.'})
      const branchKey=key+'.branch.'+pending.id
      if(localStorage.getItem(branchKey))throw Error('A copy already exists. Use the copy switcher at the top of the workspace.')
      localStorage.setItem(branchKey,JSON.stringify(base));localStorage.setItem(key+'.active',branchKey)
      render(el,{entries,go,offer});focusWorkspace();return
    }
    if(ps==='switch'){localStorage.setItem(key+'.active',b.dataset.key);render(el,{entries,go,offer});focusWorkspace();return}
    if(ps==='export'){
      const r=OGRecord.verify(state.editions[+edition].record)
      const u=URL.createObjectURL(new Blob([JSON.stringify(r,null,2)],{type:'application/json'})),a=document.createElement('a')
      a.href=u;a.download=r.id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1200)
    }
   }catch(err){alert(err.message)}
 }
 show()
}
window.OGStudio={render}
})()
