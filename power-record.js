/* OpenGrotto portable public record, version 1. No dependencies or network access. */
(function (root) {
  'use strict';

  const VERSION = 1;
  const idPattern = /^og-public-v1-[0-9a-f]{16}$/;
  const choices = {
    both: 'Public cost reporting and financial security',
    report: 'Public cost reporting',
    security: 'Financial security',
    neither: 'Request information only, with no safeguard condition selected'
  };
  const legacyIllustration='Lakebridge and its data-centre grid upgrade are fictional. Every CAD amount comes from the scenario author.';
  const rules=Object.freeze({
    firm:'covered = secured',
    fulfilled:'covered = secured + conditional',
    gap:'gap = cost - covered',
    percent:'percent = round_half_up(100 * covered / cost, 2)',
    preOpeningRisk:'preOpeningRisk = cost - secured'
  });
  const source = Object.freeze({
    publisher: 'Ontario Ministry of Energy and Mines',
    noticeId: '026-1279',
    title: 'Energy Proposals in the Strengthening Sovereignty and Affordability Act, 2026',
    url: 'https://ero.ontario.ca/notice/026-1279',
    posted: '2026-12-07',
    updated: '2026-12-09',
    consultationCloses: '2027-01-21',
    stage: 'Proposed framework at the December 9, 2026 update.',
    illustration: 'All amounts are illustrative inputs for the fictional Lakebridge grid-upgrade exercise or a separate adaptation. They are supplied by the record’s author.'
  });
  const limits = Object.freeze([
    'The notice proposes authority for a future data-centre cost recovery framework. It supplies none of the scenario amounts.',
    'The gap is the portion of the illustrative cost left uncovered in the selected scenario. The model does not assign this cost to households, a utility or a developer.',
    'A conditional amount only counts in the fulfilled scenario. No contract, fulfilment, payment, tariff or actual project cost is verified.',
    'The selected safeguards are questions or conditions the author wants addressed before support. Choosing neither requests information only. The choice creates no legal requirement and records no one else’s endorsement.',
    'This local record does not submit a comment to Ontario or send information to another party.'
  ]);
  const publicFields = ['version','id','title','ask','choice','inputs','result','source','limitations','parent','safeguards'];
  const extendedFields = [...publicFields,'calculation'];
  const inputFields = ['cost','secured','conditional','mode'];
  const resultFields = ['covered','gap','percent'];

  function fail(message) { throw new Error(message); }

  function plain(value, path) {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) fail(path+' must be an object.');
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== null && Object.getPrototypeOf(prototype) !== null) fail(path+' must be a plain JSON object.');
  }

  function readOwn(obj, key, path, optional) {
    const desc = Object.getOwnPropertyDescriptor(obj,key);
    if (!desc) {
      if (optional) return undefined;
      fail(path+'.'+key+' is required.');
    }
    if (!desc.enumerable || !Object.hasOwn(desc,'value')) fail(path+'.'+key+' must be an ordinary JSON field.');
    return desc.value;
  }

  function exactKeys(obj, keys, path) {
    plain(obj,path);
    for (const key of Reflect.ownKeys(obj)) {
      if (!keys.includes(key)) fail('Unknown field '+path+'.'+String(key)+'.');
    }
    for (const key of keys) readOwn(obj,key,path);
  }

  function checkedInputs(obj) {
    plain(obj,'inputs');
    const inputs = {};
    for (const key of ['cost','secured','conditional']) {
      const value = readOwn(obj,key,'inputs');
      if (!Number.isSafeInteger(value) || value < 0 || (key === 'cost' && value === 0)) {
        fail('inputs.'+key+' must be a '+(key === 'cost'?'positive':'nonnegative')+' safe whole CAD amount.');
      }
      inputs[key] = value || 0;
    }
    if (inputs.conditional > inputs.cost - inputs.secured) fail('Secured plus conditional CAD cannot exceed the upgrade cost.');
    inputs.mode = readOwn(obj,'mode','inputs');
    if (inputs.mode !== 'firm' && inputs.mode !== 'fulfilled') fail('inputs.mode must be firm or fulfilled.');
    return inputs;
  }

  function calc(obj) {
    const {cost,secured,conditional,mode} = checkedInputs(obj);
    const covered = secured + (mode === 'fulfilled' ? conditional : 0);
    // Round the exact coverage ratio to the nearest hundredth of a percent, halves up.
    const centsOfPercent = (BigInt(covered) * 20000n + BigInt(cost)) / (2n * BigInt(cost));
    return {covered, gap:cost-covered, percent:Number(centsOfPercent)/100};
  }

  function publicString(value, key, maximum, multiline) {
    if (typeof value !== 'string' || !value.trim() || value.length > maximum*2 || [...value].length > maximum) {
      fail(key+' must contain 1 to '+maximum+' characters of public text.');
    }
    const prohibited = multiline
      ? /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069\uD800-\uDFFF]/u
      : /[\u0000-\u001F\u007F-\u009F\u2028\u2029\u202A-\u202E\u2066-\u2069\uD800-\uDFFF]/u;
    if (prohibited.test(value)) fail(key+' contains unsupported control or formatting characters.');
    return value;
  }

  function checksum(payload) {
    // FNV-1a 64 over UTF-8. The builder fixes JSON field order for every implementation.
    let sum = 0xcbf29ce484222325n;
    for (const byte of new TextEncoder().encode(JSON.stringify(payload))) {
      sum = BigInt.asUintN(64,(sum ^ BigInt(byte)) * 0x100000001b3n);
    }
    return 'og-public-v1-'+sum.toString(16).padStart(16,'0');
  }

  function calculation(inputs) {
    return {currency:'CAD',rules:{...rules},preOpeningRisk:inputs.cost-inputs.secured};
  }

  function make(input) { return build(input,false); }

  function build(input,legacy) {
    plain(input,'record input');
    const inputs = checkedInputs(input);
    const title = publicString(readOwn(input,'title','record input'),'title',160,false);
    const ask = publicString(readOwn(input,'ask','record input'),'ask',2400,true);
    const choice = readOwn(input,'choice','record input');
    if (typeof choice !== 'string' || !Object.hasOwn(choices,choice)) fail('choice must be both, report, security or neither.');
    const suppliedParent = readOwn(input,'parent','record input',true);
    const parent = suppliedParent === undefined ? null : suppliedParent;
    if (parent !== null && (typeof parent !== 'string' || parent.length!==29 || !idPattern.test(parent))) fail('parent must be null or a version 1 OpenGrotto record ID.');
    const payload = {
      version:VERSION, title, ask, choice, inputs, result:calc(inputs),
      ...(legacy?{}:{calculation:calculation(inputs)}),
      source:legacy?{...source,illustration:legacyIllustration}:{...source},
      limitations:[...limits], parent,
      safeguards:{
        publicCostReporting:choice==='both'||choice==='report',
        financialSecurity:choice==='both'||choice==='security',
        exportScope:'Only the approved public title, request, scenario, preference and parent ID travel with this record. Private notes, contact details, reviewer messages and local drafts are excluded.',
        verification:'The portable ID is a reproducible checksum for change detection. It cannot authenticate authorship, approval or origin.'
      }
    };
    return {version:VERSION,id:checksum(payload),...payload};
  }

  function sameField(actual, expected, path) {
    if (Array.isArray(expected)) {
      if (!Array.isArray(actual) || actual.length !== expected.length) fail(path+' must contain exactly '+expected.length+' entries.');
      const keys = expected.map((_,i)=>String(i));
      for (const key of Reflect.ownKeys(actual)) {
        if (key !== 'length' && !keys.includes(key)) fail('Unknown field '+path+'.'+String(key)+'.');
      }
      keys.forEach((k,i)=>sameField(readOwn(actual,k,path),expected[i],path+'['+i+']'));
    } else if (expected !== null && typeof expected === 'object') {
      const keys = Object.keys(expected);
      exactKeys(actual,keys,path);
      for (const k of keys) sameField(readOwn(actual,k,path),expected[k],path+'.'+k);
    } else if (!Object.is(actual,expected)) {
      fail(path+' differs from the version 1 record recomputed from its public inputs.');
    }
  }

  function verify(obj) {
    plain(obj,'record');
    if (readOwn(obj,'version','record') !== VERSION) fail('Unsupported record version. This verifier supports version 1.');
    // Early version 1 records omitted the rules. Compare them to their original payload and ID.
    const legacy=!Object.hasOwn(obj,'calculation');
    const fields=legacy?publicFields:extendedFields;
    exactKeys(obj,fields,'record');
    const inputs = readOwn(obj,'inputs','record');
    exactKeys(inputs,inputFields,'record.inputs');
    exactKeys(readOwn(obj,'result','record'),resultFields,'record.result');
    const expected = build({...checkedInputs(inputs),title:readOwn(obj,'title','record'),ask:readOwn(obj,'ask','record'),
      choice:readOwn(obj,'choice','record'),parent:readOwn(obj,'parent','record')},legacy);
    // Report the specific altered field before checking the identifier.
    for (const k of fields.filter(k=>k!=='id')) sameField(readOwn(obj,k,'record'),expected[k],'record.'+k);
    if (readOwn(obj,'id','record') !== expected.id) fail('Record ID checksum does not match the public content.');
    return expected;
  }

  function parse(raw) {
    if (typeof raw !== 'string' || raw.length > 65536 || new TextEncoder().encode(raw).length > 65536) fail('Provide one UTF-8 JSON record of at most 64 KiB.');
    let obj;
    try { obj=JSON.parse(raw); } catch { fail('The file is not valid JSON.'); }
    // JSON.parse alone silently keeps the last duplicate. The grammar was already validated above.
    const parents=[];
    const token=/"(?:\\[\s\S]|[^"\\])*"\s*(:)?|[{}\[\]]/g;
    for (const match of raw.matchAll(token)) {
      const t=match[0];
      if (t==='{' || t==='[') {
        if (parents.length>=12) fail('Record JSON is nested too deeply.');
        parents.push(t==='{'?new Set():null);
      } else if (t==='}' || t===']') {
        parents.pop();
      } else if (match[1]) {
        const key=JSON.parse(t.slice(0,-1));
        const keys=parents[parents.length-1];
        if (keys.has(key)) fail('Duplicate JSON field '+key+'.');
        keys.add(key);
      }
    }
    return verify(obj);
  }

  function text(obj) {
    const r=verify(obj), x=r.inputs, y=r.result;
    const cad=n=>'CAD '+String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',');
    const c=r.calculation||calculation(x);
    const formula=x.mode==='firm'?cad(x.secured):cad(x.secured)+' + '+cad(x.conditional);
    const scenario=r.parent
      ? 'This adapted copy uses the author’s illustrative inputs. Its parent ID identifies the public scenario it adapts.'
      : 'The author supplied these illustrative inputs for the Lakebridge exercise or a separate adaptation. No parent ID was supplied.';
    return [
      r.title,'OpenGrotto public record · version '+r.version,'Record ID '+r.id,'',
      'Public request',r.ask,'','Safeguard preference',choices[r.choice],'',
      'Illustrative case',scenario,'Upgrade cost — '+cad(x.cost),
      'Secured amount — '+cad(x.secured),'Conditional amount — '+cad(x.conditional),'Scenario — '+x.mode,'',
      'Pre-opening exposure',cad(x.cost)+' − '+cad(x.secured)+' = '+cad(c.preOpeningRisk)+' exposed before opening.',
      'This calculation counts secured funding only. It stays the same if the selected scenario assumes a later conditional payment.','',
      'Selected scenario calculation',formula+' = '+cad(y.covered)+' covered.',
      cad(x.cost)+' − '+cad(y.covered)+' = '+cad(y.gap)+' uncovered.',
      cad(y.covered)+' ÷ '+cad(x.cost)+' × 100 = '+y.percent+'% covered (nearest 0.01%).','',
      'Official source',r.source.publisher+' · ERO '+r.source.noticeId,r.source.title,r.source.url,
      'Posted '+r.source.posted+', updated '+r.source.updated+', consultation closes '+r.source.consultationCloses+'.',
      r.source.stage,source.illustration,'','Limits',...r.limitations.map(item=>'• '+item),'',
      'Export scope',r.safeguards.exportScope,'','Lineage',r.parent?'Parent record ID supplied by the author — '+r.parent:'No parent ID supplied.',
      r.safeguards.verification
    ].join('\n');
  }

  const api=Object.freeze({calc,make,verify,parse,text});
  if (typeof module==='object' && module.exports) module.exports=api;
  else root.OGRecord=api;
})(globalThis);
