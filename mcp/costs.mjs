import {writeFileSync,renameSync} from 'node:fs';
import {withService,request} from './transport.mjs';
const args={cost:12000000,secured:6000000,conditional:3000000};
const result=await withService('outside-cost-client','./server.mjs',[':memory:'],client=>request(client,'check_grid_costs',args));
const capture={schema:'opengrotto.grid-costs-run.v1',transport:'stdio',client:'outside-cost-client',server:'opengrotto-canada',tool:'check_grid_costs',arguments:args,result};
const tmp=new URL('./costs.json.next',import.meta.url);
writeFileSync(tmp,JSON.stringify(capture,null,2)+'\n');renameSync(tmp,new URL('./costs.json',import.meta.url));
console.log('CAD '+result.preOpeningExposure+' exposed before opening; CAD '+result.fulfilled.gap+' uncovered if the condition is fulfilled. Payer: '+result.payer+'. Wrote costs.json.');
