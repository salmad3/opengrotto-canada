(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const escape = value => String(value).replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  const dollars = n => '$' + n.toLocaleString('en-CA');
  const number = n => n.toLocaleString('en-CA');
  const record = window.OGRecord;
  const {run, costs} = window.EXAMPLE;
  const inputs = costs.arguments;
  const labels = {cost:'Total construction cost', secured:'Funding already secured', conditional:'Payment if the site opens'};
  let mode = 'firm';
  let inspected = null;
  let decision = null;

  function route(moveFocus) {
    const review = location.hash === '#review',policy=location.hash==='#policy';
    el('policy-view').hidden=!policy;
    if(policy)OGStudio.render(el('policy-view'),{offer:()=>({...amountValues(),mode})});
    el('cost-view').hidden = review||policy;
    el('review-view').hidden = !review;
    for (const [id,current] of [['nav-cost',!review&&!policy],['nav-policy',policy],['nav-review',review]]) {
      if (current) el(id).setAttribute('aria-current','page');
      else el(id).removeAttribute('aria-current');
    }
    document.title = 'OpenGrotto Canada · ' + (policy?'Policy workspace':review ? 'C-39 review' : 'Who pays for the power line?');
    if (moveFocus) {
      const h=policy?el('policy-view').querySelector('h1'):el(review?'review-heading':'cost-heading');
      h.tabIndex=-1;h.focus({preventScroll:true});window.scrollTo(0,0);
    }
  }
  window.addEventListener('hashchange',()=>route(true));
  // Fragment URLs select a case. Skipping navigation must not select another one.
  document.querySelector('.skip').addEventListener('click',event=>{
    event.preventDefault();
    el('main').focus({preventScroll:true});
    el('main').scrollIntoView({block:'start'});
  });

  function amountValues() {
    const out={};
    for (const [key,label] of Object.entries(labels)) {
      const field=el('input-'+key);
      const raw=field.value.trim();
      if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(raw) || !Number.isSafeInteger(Number(raw.replaceAll(',','')))) {
        field.setAttribute('aria-invalid','true');
        throw Error('Enter '+label.toLowerCase()+' in whole Canadian dollars.');
      }
      out[key]=Number(raw.replaceAll(',',''));
      if (key==='cost' && out.cost===0) {
        field.setAttribute('aria-invalid','true'); throw Error('Construction cost must be greater than zero.');
      }
    }
    if(out.conditional>out.cost-out.secured) {
      for(const key of ['conditional','secured'])el('input-'+key).setAttribute('aria-invalid','true');
      throw Error('The secured funding and opening payment together exceed the construction cost.');
    }
    return out;
  }
  function invalidateProposal() {
    inspected=null;el('preview').replaceChildren();el('proposal-error').textContent='';
  }
  function draw() {
    invalidateProposal();
    for (const k in labels) el('input-'+k).removeAttribute('aria-invalid');
    const graph=el('graphic'), feedback=el('amount-error');
    let x;
    try {x=amountValues();feedback.textContent='';} catch(e) {
      feedback.textContent=e.message;graph.innerHTML='<p>Check the amounts to update the comparison.</p>';
      el('cost-live').textContent='';return;
    }
    const firm=record.calc({...x,mode:'firm'}),paid=record.calc({...x,mode:'fulfilled'});
    const chosen=mode==='firm'?firm:paid;
    const bar=(key,title,total)=>{
      const segments=[[x.secured,'secured'],[key==='firm'?0:x.conditional,'conditional'],[total.gap,'gap']];
      return '<div class="barrow '+(key===mode?'selected':'')+'"><span>'+title+'</span><div class="bar" role="img" aria-label="'+title+', '+dollars(total.covered)+' covered, '+dollars(total.gap)+' uncovered">'+segments.map(([value,cls])=>'<i class="'+cls+'" style="width:'+100*(value/x.cost)+'%"></i>').join('')+'</div></div>';
    };
    const note=chosen.gap?'The letter leaves the payer for this gap unknown.':'The funding counted in this scenario covers the construction cost.';
    graph.innerHTML='<div class="metric"><strong id="gap">'+dollars(chosen.gap)+'</strong><span>uncovered · '+chosen.percent+'% funded</span></div><div class="chart">'+bar('firm','Before opening',firm)+bar('fulfilled','Opens and pays',paid)+'</div><div class="legend"><span><i class="secured"></i>Secured</span><span><i class="conditional"></i>Opening payment</span><span><i class="gap"></i>Uncovered</span></div><p class="interpret"><b>'+note+'</b> Exposure before opening is '+dollars(firm.gap)+'. The second payment counts only once it arrives.</p>';
    el('cost-live').textContent=(mode==='firm'?'Before opening':'Opens and pays')+', '+dollars(chosen.gap)+' uncovered. '+note;
  }
  el('amount-fields').innerHTML=Object.entries(labels).map(([key,label])=>'<div class="amount"><label for="input-'+key+'">'+label+'</label><div class="money-input"><span aria-hidden="true">$</span><input inputmode="numeric" autocomplete="off" spellcheck="false" aria-describedby="amount-error" id="input-'+key+'" value="'+number(inputs[key])+'"></div></div>').join('');
  el('amount-fields').addEventListener('input',draw);
  el('amount-fields').addEventListener('focusout',event=>{
    const field=event.target;
    if (field.tagName==='INPUT' && !field.hasAttribute('aria-invalid') && /^\d+$/.test(field.value.trim())) field.value=number(Number(field.value.trim()));
  });
  function chooseMode(next) {
    mode=next;document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));draw();
  }
  document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>chooseMode(b.dataset.mode)));
  el('reset').addEventListener('click',()=>{
    for(const k in labels) el('input-'+k).value=number(inputs[k]);chooseMode('firm');
  });
  el('proposal-form').addEventListener('input',invalidateProposal);

  function proposalValues(){
    const title=el('proposal-title').value.trim(),ask=el('proposal-ask').value.trim();
    if (!title || !ask) {
      el(!title?'proposal-title':'proposal-ask').focus();
      throw Error('Enter a public title and a request for council.');
    }
    const security=el('security').checked,report=el('report').checked;
    return {...amountValues(),mode,title,ask,choice:security?(report?'both':'security'):(report?'report':'neither')};
  }
  const safeguards={both:'Financial security and public cost reporting',report:'Public cost reporting',security:'Financial security',neither:'Information only'};
  el('proposal-form').addEventListener('submit',event=>{
    event.preventDefault();invalidateProposal();
    try {inspected=record.verify(record.make(proposalValues()));}catch(e) {el('proposal-error').textContent=e.message;const invalid=document.querySelector('[aria-invalid="true"]');if(invalid)invalid.focus();return;}
    const b=inspected;
    el('preview').innerHTML='<section class="preview" aria-labelledby="preview-title"><p class="kicker">Public file preview</p><h3 id="preview-title" tabindex="-1">'+escape(b.title)+'</h3><p>'+escape(b.ask)+'</p><p class="meta">'+escape(safeguards[b.choice])+' · '+(mode==='firm'?'Before opening':'Opens and pays')+' · '+dollars(b.result.gap)+' uncovered<br>Ontario source attached · ERO '+escape(b.source.noticeId)+'</p><button type="button" class="action" id="download">Download public JSON</button><p id="download-notice" class="status" role="status"></p></section>';
    el('preview-title').focus();
    el('download').addEventListener('click',()=>{
      if(!inspected)return;
      const url=URL.createObjectURL(new Blob([JSON.stringify(inspected,null,2)+'\n'],{type:'application/json'}));
      const a=document.createElement('a');a.href=url;a.download=inspected.id+'.json';document.body.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),2000);
      el('download-notice').textContent='Public record prepared. Your browser handles the download.';
    });
  });

  function reviewPane(){
    const proposal=run.proposal, original=proposal.target;
    const sourceLink=run.citations.find(c=>c.id==='vote-239')?.url;
    const officialVote=sourceLink&&/^https:\/\/www\.ourcommons\.ca\//i.test(sourceLink)?'<a href="'+escape(sourceLink)+'" target="_blank" rel="noreferrer">Official House vote ↗</a>':'';
    let summary;
    if(!decision){
      summary='<div class="actions"><button type="button" class="action" data-decide="approve">Approve revision</button><button type="button" class="secondary" data-decide="reject">Keep original</button></div>';
    } else {
      const approved=decision==='approve';
      summary='<div class="decision-msg" tabindex="-1" id="decision-status" role="status"><p><b>'+ (approved?'Revision approved in this session.':'Revision declined in this session.')+'</b></p><p>'+ (approved?'The original remains available above.':'The proposal remains available above.')+'</p><p class="kicker">Current local wording</p><p class="chosen-wording">'+escape(approved?proposal.replacement:original.text)+'</p><button class="plain" type="button" data-decide="reset">Review again</button></div>';
    }
    const descriptions={
      search_records:'Find records for '+String(run.steps[0].arguments.query),
      get_review_target:'Read the original edition',
      get_bill_receipt:'Check the saved parliamentary export',
      propose_change:'Return a proposed revision for review'
    };
    const trail=run.steps.map((step,index)=>{
      const outgoing=step.direction==='outbound';
      const label=step.tool==='get_record'?'Read '+(step.result.citations?.[0]?.title||step.arguments.id):descriptions[step.tool]||step.tool;
      const locators=step.result.citations?.map(c=>c.locator).join(', ');
      const receipt=step.tool==='get_bill_receipt'?'<p>Local extract row <code>'+escape(step.result.pointer)+'</code> · SHA-256</p><code>'+escape(step.result.artifactSha256)+'</code>'+(step.result.upstream?'<p>Original acquisition · '+number(step.result.upstream.rows)+' rows · C-39 at <code>'+escape(step.result.upstream.rowPointer)+'</code>. The recorded hash below identifies the larger export. Only the local extract was checked in this replay.</p><code>'+escape(step.result.upstream.sha256)+'</code>':''):'';
      return '<details><summary><span class="seq">'+String(index+1).padStart(2,'0')+'</span><b>'+escape(label)+'</b></summary><div><p>'+escape(step.client)+' → '+escape(step.server)+'</p><code>'+escape(step.tool)+'</code> <span class="meta">· '+(outgoing?'OpenGrotto calls its source provider':'Research client calls OpenGrotto')+'</span>'+(locators?'<p>Source fields <code>'+escape(locators)+'</code></p>':'')+receipt+'</div></details>';
    }).join('');
    const recordedState=decision==='approve'?'Approved locally':decision==='reject'?'Original retained':(run.review.status==='pending_review'&&!run.review.published)?'Awaiting review':'Recorded decision';
    el('review-body').innerHTML='<div class="sect-head"><h2>Check the proposed revision</h2><span class="badge">'+recordedState+'</span></div><div class="revision-pair"><article class="revision"><p class="kicker">Original · Edition '+escape(original.revision)+'</p><blockquote>'+escape(original.text)+'</blockquote></article><article class="revision"><p class="kicker">Proposed wording</p><blockquote>'+escape(proposal.replacement)+'</blockquote></article></div><div class="review-result"><div><h2>Your editorial decision</h2><p class="section-copy">The House count holds. The Senate’s decision and royal assent change the second sentence. '+officialVote+'</p></div><div><p class="section-copy">The recorded run stopped at review. Your choice applies to this browser session. Nothing is published.</p>'+summary+'</div></div><section class="audit"><header><h2>Follow the calls</h2><span class="unit">'+run.steps.length+' recorded calls</span></header><p class="section-copy">A scripted research client asked OpenGrotto for evidence over the Model Context Protocol (MCP). OpenGrotto then called a second server to check the saved source. This replay reads the recorded responses. It runs without a live model.</p>'+trail+'</section>';
    el('review-body').querySelectorAll('[data-decide]').forEach(b=>b.onclick=()=>{
      decision=b.dataset.decide==='reset'?null:b.dataset.decide;reviewPane();(el('decision-status')||document.querySelector('[data-decide="approve"]')).focus();
    });
  }
  draw();reviewPane();route(false);
})();
