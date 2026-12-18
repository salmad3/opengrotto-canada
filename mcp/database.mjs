import { DatabaseSync } from 'node:sqlite';
import { firstDraft, same, demand } from './records.mjs';
import { fileURLToPath } from 'node:url';
export const defaultDb=fileURLToPath(new URL('./review.sqlite',import.meta.url));
export function openStore(path=defaultDb){
  const db=new DatabaseSync(path);
  db.exec('PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS draft (id TEXT PRIMARY KEY, revision INTEGER, text TEXT); CREATE TABLE IF NOT EXISTS proposal (id TEXT PRIMARY KEY, body TEXT, decision TEXT, rationale TEXT);');
  db.prepare('INSERT OR IGNORE INTO draft VALUES (?,?,?)').run(firstDraft.id,firstDraft.revision,firstDraft.text);
  const draft=()=>({...db.prepare('SELECT * FROM draft WHERE id=?').get(firstDraft.id)});
  const transact=work=>{
    db.exec('BEGIN IMMEDIATE');
    try{const result=work();db.exec('COMMIT');return result;}catch(error){db.exec('ROLLBACK');throw error;}
  };
  return {draft,close:()=>db.close(),
    list(){return db.prepare('SELECT id,decision FROM proposal ORDER BY rowid').all();},
    get(id){
      const row=db.prepare('SELECT body,decision,rationale FROM proposal WHERE id=?').get(id);
      demand(row,'Unknown proposal.');
      return {proposal:JSON.parse(row.body),decision:row.decision,rationale:row.rationale};
    },
    queue(proposal){return transact(()=>{
      demand(same(proposal.target,draft()),'Stale target revision or changed pinned text.');
      const prior=db.prepare('SELECT decision FROM proposal WHERE id=?').get(proposal.id);
      demand(!prior||prior.decision==='pending_review','Proposal already has a final decision.');
      db.prepare('INSERT OR IGNORE INTO proposal VALUES (?,?,?,?)').run(proposal.id,JSON.stringify(proposal),'pending_review','');
      return proposal;
    });},
    decide(id,decision,rationale){return transact(()=>{
      demand(['accept','reject'].includes(decision)&&typeof rationale==='string'&&rationale.trim(),'Record an explicit decision and reason.');
      const row=db.prepare('SELECT * FROM proposal WHERE id=?').get(id);
      demand(row,'Unknown proposal.');
      demand(row.decision==='pending_review','Proposal already has a final decision.');
      const p=JSON.parse(row.body);
      if(decision==='accept'){
        demand(same(p.target,draft()),'Stale target revision or changed pinned text.');
        db.prepare('UPDATE draft SET revision=revision+1,text=? WHERE id=?').run(p.replacement,p.target.id);
      }
      db.prepare('UPDATE proposal SET decision=?,rationale=? WHERE id=?').run(decision,rationale.trim(),id);
      return {id,status:decision==='accept'?'accepted_private':'rejected',published:false,rationale:rationale.trim(),draft:draft()};
    });}
  };
}
