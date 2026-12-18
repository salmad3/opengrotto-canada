import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

export const snapshotFiles = {
  atlas: new URL('../atlas.json', import.meta.url),
  export: new URL('../original/bills.json', import.meta.url),
  receipt: new URL('../original/receipt.json', import.meta.url)
};
export const before = 'The House passed C-39 at third reading by 169 to 153. The bill is still before the Senate.';
export const after = 'The House passed C-39 at third reading by 169 to 153. The Senate passed it at third reading on 16 December 2026, and it received royal assent that day.';
export const firstDraft = {id:'c39-example',revision:1,text:before};
export function canonical(value) {
  if (Array.isArray(value)) return '['+value.map(canonical).join(',')+']';
  if (value !== null && typeof value==='object') {
    return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+canonical(value[k])).join(',')+'}';
  }
  return JSON.stringify(value);
}
export const sha = bytes => createHash('sha256').update(bytes).digest('hex');
export const digest = value => sha(canonical(value));
export const same = (x,y) => canonical(x)===canonical(y);
export function demand(condition,message) { if (!condition) throw Error(message); }

function normalize(s) { return s.normalize('NFKD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim(); }
export function loadAtlas() {
  const {records,snap}=JSON.parse(readFileSync(snapshotFiles.atlas));
  const by=new Map(records.map(r=>[r.id,r]));
  return {
    by,snap,
    search(query) {
      const tokens=normalize(query).split(' ').filter(Boolean);
      demand(tokens.length>0,'Enter a bill number, person or policy term.');
      return records.map(r=>{
        const title=normalize(r.title),text=normalize([r.id,r.title,r.kind,r.subtitle,r.body].join(' '));
        if(!tokens.every(t=>text.includes(t)))return null;
        return {r,score:(r.kind==='Bill'?1:0)+tokens.filter(t=>title.split(' ').includes(t)).length*4+(title===tokens.join(' ')?10:0)};
      }).filter(Boolean).sort((a,b)=>b.score-a.score||a.r.id.localeCompare(b.r.id)).slice(0,10)
        .map(({r})=>({id:r.id,title:r.title,kind:r.kind,source:r.source,url:r.url}));
    }
  };
}
export function citation(atlas,id,locator) {
  const r=atlas.by.get(id);
  demand(r,'Unknown atlas record.');
  demand(/^\/(title|date|subtitle|body|fields\/[^\/]+|times\/(0|[1-9]\d*)|roll\/(0|[1-9]\d*))$/.test(locator),'Unsupported citation pointer.');
  let value=r;
  for(const token of locator.slice(1).split('/')){
    const key=token.replace(/~1/g,'/').replace(/~0/g,'~');
    demand(value!==null&&typeof value==='object'&&Object.hasOwn(value,key),'Citation pointer does not resolve.');
    value=value[key];
  }
  return {id:r.id,title:r.title,kind:r.kind,source:r.source,url:r.url,locator,value,sha256:digest(value)};
}
export const anchors = [
  ['bill-C-39','/fields/Status'],['bill-C-39','/times/5'],['bill-C-39','/times/6'],
  ['vote-239','/fields/Yeas'],['vote-239','/fields/Nays'],['vote-239','/roll/0'],['mp-72029','/fields/Riding']
];
export const pin = c => ({id:c.id,locator:c.locator,sha256:c.sha256});

export function makeReceipt(session,number,files=snapshotFiles) {
  const bytes=readFileSync(files.export);
  const captured=JSON.parse(readFileSync(files.receipt)).bills;
  demand(captured.scope==='derived-public-fixture'&&bytes.length===captured.fixtureBytes&&sha(bytes)===captured.fixtureSha256,'Derived fixture differs from its local byte manifest.');
  const rows=JSON.parse(bytes);
  demand(Array.isArray(rows)&&rows.length===captured.fixtureRows,'Fixture row count differs from the manifest.');
  const matches=rows.map((r,i)=>r.NumberCode===number&&(r.ParliamentNumber+'-'+r.SessionNumber)===session?i:-1).filter(i=>i>=0);
  demand(matches.length===1,'No unique bill in this parliamentary session.');
  const index=matches[0],record=rows[index];
  demand(same(Object.keys(record).sort(),[...captured.retainedFields].sort()),'Unexpected fields in the derived bill fixture.');
  return {billId:'bill-'+number,session,sourceUrl:captured.source,capturedAt:captured.upstream.capturedAt,artifactScope:captured.scope,
    artifactSha256:captured.fixtureSha256,bytes:bytes.length,index,pointer:'/'+index,recordSha256:digest(record),record,
    retainedFields:captured.retainedFields,derivation:captured.derivation,upstream:captured.upstream};
}
export function verifyReceipt(atlas,receipt) {
  const expected=makeReceipt('45-1','C-39');
  demand(same(receipt,expected),'Source receipt does not match the locally retained fixture, selected fields or upstream reference.');
  const row=receipt.record, bill=atlas.by.get('bill-C-39');
  const checks=[
    ['session',receipt.session,bill.fields.Session],
    ['bill number and short title',row.NumberCode+' · '+row.ShortTitleEn,bill.title],
    ['long title',row.LongTitleEn,bill.body],['status',row.StatusNameEn,bill.fields.Status],
    ['Senate third reading',row.PassedSenateThirdReadingDateTime.slice(0,10),bill.times.find(t=>t[0]==='Senate Third Reading')?.[1]],
    ['royal assent',row.ReceivedRoyalAssentDateTime.slice(0,10),bill.times.find(t=>t[0]==='Royal Assent')?.[1]]
  ];
  for(const [label,source,local] of checks)demand(source===local,'Atlas/source mismatch: '+label+'.');
  return {status:'matched',checks:['Derived fixture byte count and SHA-256','Selected C-39 row, pointer and canonical SHA-256','Upstream acquisition reference matched to the local manifest; upstream bytes not independently verified','Normalized fields in the reduced atlas'],matchedFields:checks.map(c=>c[0])};
}
export function makeProposal(atlas,target,replacement,pins) {
  demand(target.id===firstDraft.id&&Number.isInteger(target.revision)&&target.revision>0&&typeof target.text==='string','Invalid target.');
  demand(typeof replacement==='string'&&replacement.trim()&&replacement.length<=4000&&replacement!==target.text,'An edited sentence is required.');
  demand(Array.isArray(pins)&&pins.length>0&&pins.length<=16,'Provide 1–16 evidence citations.');
  const seen=new Set();
  const evidence=pins.map(p=>{
    const c=citation(atlas,p.id,p.locator),key=c.id+'@'+c.locator;
    demand(c.sha256===p.sha256,'Pinned citation differs from the local field.');
    demand(!seen.has(key),'Duplicate evidence citation.');seen.add(key);return c;
  });
  demand(evidence.some(c=>c.id==='bill-C-39'&&c.locator.startsWith('/times/')&&Array.isArray(c.value)&&c.value[0]==='Royal Assent'),'A C-39 status change must cite the royal-assent timeline entry.');
  const contents={target:{id:target.id,revision:target.revision,text:target.text},replacement,evidence};
  return {id:'change-'+digest(contents),...contents,status:'pending_review'};
}
