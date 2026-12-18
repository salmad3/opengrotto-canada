// Import the same public API used by the Lakebridge browser and portable JSON records.
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const OGRecord=require('../power-record.js');
export function checkGridCosts(inputs){
  const baseline=OGRecord.make({...inputs,mode:'firm',title:'Lakebridge grid-upgrade calculation',ask:'What remains uncovered if the conditional payment arrives?',choice:'neither'});
  const fulfilled=OGRecord.calc({...inputs,mode:'fulfilled'});
  return {
    schema:'opengrotto.grid-costs.v1',currency:'CAD',inputs,preOpeningExposure:baseline.calculation.preOpeningRisk,
    firm:{...baseline.result,conditionalCounted:false},
    fulfilled:{...fulfilled,conditionalCounted:true},payer:'unknown',
    assumption:'The conditional amount counts only if the payment condition is fulfilled. The model assigns no payer for the uncovered balance.',
    scenario:'Lakebridge is a fictional exercise. The numeric inputs are illustrative amounts supplied by the caller.',
    officialContext:baseline.source,scope:baseline.limitations.slice(0,3)
  };
}
