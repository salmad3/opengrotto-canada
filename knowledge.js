/* OpenGrotto claim trace v1. Browser: load power-record.js first. Node: require this file. */
(function (root, build) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = build(require('./power-record.js'));
  else root.OGKnowledge = build(root.OGRecord);
})(globalThis, function (record) {
  'use strict';
  if (!record || typeof record.make !== 'function' || typeof record.calc !== 'function') {
    throw new Error('The OpenGrotto public record calculation is required.');
  }
  const fields = ['cost', 'secured', 'conditional', 'mode'];
  const claimIds = ['notice', 'promise', 'gap', 'payer', 'position'];
  const formatter = new Intl.NumberFormat('en-CA', {maximumFractionDigits: 0});
  const cad = value => '$' + formatter.format(value) + ' CAD';

  function exactObject(value, required, optional) {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) throw new Error('Expected a JSON object.');
    const proto = Object.getPrototypeOf(value);
    if (proto !== null && Object.getPrototypeOf(proto) !== null) throw new Error('Expected a plain JSON object.');
    for (const key of Reflect.ownKeys(value)) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (![...required,...optional].includes(key) || !descriptor.enumerable || !Object.hasOwn(descriptor, 'value')) {
        throw new Error('Unexpected input field.');
      }
    }
    if (!required.every(key => Object.hasOwn(value, key))) throw new Error('Missing required input.');
  }

  function evaluate(raw) {
    const calculated = record.make({
      cost:raw.cost, secured:raw.secured, conditional:raw.conditional, mode:raw.mode,
      title:'Lakebridge funding record', ask:'What portion of the line remains uncovered?', choice:'neither'
    });
    const firm = record.calc({...calculated.inputs, mode:'firm'});
    const fulfilled = record.calc({...calculated.inputs, mode:'fulfilled'});
    return {
      inputs: calculated.inputs,
      source: calculated.source,
      calculations: {preOpeningExposure:calculated.calculation.preOpeningRisk, firm, fulfilled, selected:calculated.result}
    };
  }

  function trace(request) {
    exactObject(request, [...fields, 'claim'], ['previous']);
    if (!claimIds.includes(request.claim)) throw new Error('Unknown claim.');
    const {inputs,source,calculations} = evaluate(request);
    let previous = null;
    if (Object.hasOwn(request, 'previous')) {
      exactObject(request.previous, fields, []);
      previous = evaluate(request.previous);
    }
    const changedInputs = previous ? fields.filter(key => previous.inputs[key] !== inputs[key]) : [];
    const changedDollars = changedInputs.some(key => key !== 'mode');
    const modeChanged = changedInputs.includes('mode');
    const prior = previous?.calculations;
    const selectedGap = calculations.selected.gap;
    const gapChanged = Boolean(prior && prior.selected.gap !== selectedGap);
    const firmChanged = Boolean(prior && prior.firm.gap !== calculations.firm.gap);
    const fulfilledChanged = Boolean(prior && prior.fulfilled.gap !== calculations.fulfilled.gap);
    const coverageChanged = Boolean(prior && (prior.selected.covered !== calculations.selected.covered ||
      prior.selected.percent !== calculations.selected.percent));
    const reasons = {
      notice:'',
      promise:changedDollars ? 'The supplied funding figures changed. Confirm the replacement figures against the letter being cited.' : '',
      gap:'',
      payer:'',
      position:''
    };
    if (modeChanged) reasons.gap = 'The condition used in the calculation changed. Cite the selected case alongside the amount.';
    else if (gapChanged) reasons.gap = 'The selected shortfall changed from '+cad(prior.selected.gap)+' to '+cad(selectedGap)+'.';
    else if (firmChanged || fulfilledChanged) reasons.gap = 'The selected gap is unchanged. The other funding case now has a different shortfall.';
    else if (coverageChanged) reasons.gap = 'The selected shortfall is unchanged, but its covered amount or share of total cost changed.';
    if (gapChanged) reasons.payer = selectedGap > 0
      ? 'Check whether an agreement identifies who covers the revised '+cad(selectedGap)+' balance. Responsibility is still unverified.'
      : 'There is now no modeled balance to allocate in this case. No document has established who bears contractual liability.';
    if (modeChanged || gapChanged || firmChanged) reasons.position =
      'The author should review the suggested request against the new figures or payment condition before reusing it. No position changed automatically.';

    const localSource = (type,label) => ({type,label,url:null});
    function node(id,label,kind,statement,status,dependsOn,provenance,scope,nextStep) {
      return {id,label,kind,statement,status,dependsOn,source:provenance,scope,nextStep,reviewReason:reasons[id]};
    }
    const qualifier = inputs.mode === 'firm' ? 'Counting secured funds only' : 'If the conditional payment is received';
    const candidates = [
      node('notice','Ontario’s proposal','policy context',
        'Ontario proposed a framework for recovering electricity costs associated with data centres.',
        'documented',[],{type:'official notice',label:source.publisher+' · ERO '+source.noticeId,url:source.url},
        'The '+source.updated+' notice gives provincial policy context. It supplies none of the Lakebridge amounts.',
        'Read the dated proposal for the provincial policy question.'),
      node('promise','The funding letter','scenario evidence',
        'For a '+cad(inputs.cost)+' line, the fictional letter lists '+cad(inputs.secured)+' secured and '+cad(inputs.conditional)+' conditional on opening.',
        'illustrative',[],localSource('fictional source','Lakebridge developer’s funding letter'),
        'The three figures are illustrative author-supplied inputs. No payment, contract or project has been verified.',
        'Obtain dated funding commitments before using these figures for an actual project.'),
      node('gap','The uncovered amount','arithmetic inference',
        qualifier+', '+cad(selectedGap)+' of the '+cad(inputs.cost)+' cost is uncovered.',
        'calculated',['promise'],localSource('calculation','OpenGrotto public record · '+inputs.mode+' case'),
        'Pre-opening exposure is '+cad(calculations.preOpeningExposure)+'. With the conditional payment, the remaining gap is '+cad(calculations.fulfilled.gap)+'.',
        'Check the condition and the figures before citing the calculation.'),
      node('payer','Who pays the balance?','unresolved responsibility',
        selectedGap>0?'The file does not identify who owes the '+cad(selectedGap)+' balance.':'No balance remains in the selected calculation. The file still does not establish contractual liability.',
        'unknown',['notice','promise','gap'],localSource('missing evidence','No agreement assigning the balance is included'),
        'A shortfall measures money. Neither the arithmetic nor Ontario’s notice assigns liability to residents, the utility or the developer.',
        'Request an executed cost-sharing agreement or binding tariff that assigns the obligation.'),
      node('position','A possible request to council','human proposal',
        selectedGap>0?'A resident could ask council to publish who would cover the '+cad(selectedGap)+' shortfall and when payment would fall due.':
          'A resident could ask council to publish the commitments and payment dates underlying the funding calculation.',
        'proposed',['gap','payer'],localSource('illustrative proposal','Draft wording for an author to consider'),
        'The proposed request records no one’s agreement or endorsement. An author decides whether to adopt, change or withdraw it.',
        'Have the author check this request against the financing evidence before it is shared.')
    ];
    return {schema:'opengrotto.claim-trace.v1', inputs, claim:request.claim, nodes:candidates,
      focus:candidates.find(n => n.id === request.claim), affected:candidates.filter(n => n.reviewReason).map(n => n.id),
      changedInputs, calculations, comparison:previous?{previous:previous.inputs,previousGap:prior.selected.gap,currentGap:selectedGap,gapChanged}:null,
      published:false};
  }
  return Object.freeze({trace});
});
