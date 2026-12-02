import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_ROADMAP_PHASES,
  INITIAL_BUSINESS_PROCESS_RULES,
  analyzeCodeSwitchedUtterance,
  calculateRoadmapMetrics,
  cycleDeliverableStatus,
  addDeliverableToPhase,
} from './multilingual-roadmap-engine';

test('analyzeCodeSwitchedUtterance identifies Hinglish switch points and maps to logistics process', () => {
  const utterance =
    'Bhaiya mera order #IND-4829 aaj evening tak delivery mat karo, kal subah 10 AM ko office reception pe drop kar dena please.';
  const result = analyzeCodeSwitchedUtterance(utterance, 'street_delivery');

  assert.equal(result.matrixLanguage, 'HI');
  assert.ok(result.embeddedLanguages.includes('EN'));
  assert.ok(result.switchPointCount >= 5, 'Should detect multiple intra-sentential switch points');
  assert.equal(result.detectedIntentCode, 'LOGISTICS_DELIVERY_RESCHEDULE');
  assert.equal(result.mappedProcess.sopWorkflowId, 'SOP-LOG-204 · OMS_DELIVERY_REROUTE_V3');

  const orderIdSlot = result.extractedSlots.find((s) => s.key === 'order_id');
  assert.ok(orderIdSlot);
  assert.equal(orderIdSlot.value, '#IND-4829');
});

test('analyzeCodeSwitchedUtterance identifies Spanglish retail defect exchange and extracts order slot', () => {
  const utterance =
    'Hola, compré este smart blender yesterday pero el glass jar llegó totally cracked en la box, necesito un instant exchange por favor (#ORD-9921).';
  const result = analyzeCodeSwitchedUtterance(utterance, 'storefront');

  assert.equal(result.matrixLanguage, 'ES');
  assert.equal(result.detectedIntentCode, 'RETAIL_DEFECT_INSTANT_EXCHANGE');
  assert.ok(result.preferredLanguageResponse.includes('#ORD-9921'));
});

test('analyzeCodeSwitchedUtterance identifies Tanglish field utility outage and requires supervisor signoff', () => {
  const utterance =
    'Anna, Sector-4 feeder line la morning irundhu heavy voltage fluctuation irukku, three-phase motor trip aagudhu, urgent technician dispatch pannunga.';
  const result = analyzeCodeSwitchedUtterance(utterance, 'in_vehicle');

  assert.equal(result.matrixLanguage, 'TA');
  assert.equal(result.detectedIntentCode, 'FIELD_UTILITY_PRIORITY_DISPATCH');
  assert.equal(result.mappedProcess.approvalMode, 'Supervisor Dual-Signoff');
});

test('calculateRoadmapMetrics and status cycling update readiness metrics deterministically', () => {
  const initialMetrics = calculateRoadmapMetrics(INITIAL_ROADMAP_PHASES);
  assert.equal(initialMetrics.totalDeliverables, 12);
  assert.equal(initialMetrics.completedDeliverables, 5);

  // Cycle a planned deliverable (del-303) -> in_progress -> completed
  const step1 = cycleDeliverableStatus(INITIAL_ROADMAP_PHASES, 'del-303');
  const step2 = cycleDeliverableStatus(step1, 'del-303');
  const updatedMetrics = calculateRoadmapMetrics(step2);

  assert.equal(updatedMetrics.completedDeliverables, 6);
  assert.ok(updatedMetrics.overallReadinessPct > initialMetrics.overallReadinessPct);

  // Add a custom deliverable to Phase 3
  const withNew = addDeliverableToPhase(step2, 'phase-3', {
    title: 'Kanglish Voice IVR Fallback Connector',
    layer: 'Process Mapping',
    status: 'completed',
    metricTarget: '<120ms routing',
    ownerTeam: 'Regional Integrations',
    architectureNote: 'Maps Kannada-English code-switched queries to Hub OMS.',
  });
  const afterAddMetrics = calculateRoadmapMetrics(withNew);
  assert.equal(afterAddMetrics.totalDeliverables, 13);
  assert.equal(afterAddMetrics.completedDeliverables, 7);
});
