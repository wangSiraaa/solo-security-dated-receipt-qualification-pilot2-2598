import assert from 'node:assert/strict';
import { addReceipt, createState } from '../src/core.js';
import { buildEvidencePackage } from '../src/evidence.js';
import { arbitratePackage } from '../src/arbiter.js';

const state = createState({ scenario: 'present' });
const accepted = arbitratePackage(buildEvidencePackage(state, { receiptIds: ['RCPT-ORIG-001'] }));
assert.equal(accepted.receiptFindings[0].sourceEstablished, true);
assert.equal(accepted.receiptFindings[0].provesOriginalAccepted, true);
assert.equal(accepted.scope.unstartedBasis.supported, false);

const pending = addReceipt(state, {
  id: 'RCPT-PENDING-ONLY',
  orderId: 'ORD-1127',
  deliverableId: 'MASTER-1127',
  title: '合成进度确认',
  signedBy: 'A',
  signedAt: '2026-11-20T10:00+08:00',
  addedAt: '2026-11-26T20:18+08:00',
  text: '原版成片尚未签收，接收人仅确认收到了本次进度询问。',
});
const decision = arbitratePackage(buildEvidencePackage(state, { receiptIds: [pending.id] }));
assert.equal(decision.receiptFindings[0].sourceEstablished, true);
console.log('Control: an actual acceptance is recognized, and the normal progress statement has verified provenance.');
assert.equal(decision.scope.unstartedBasis.supported, true,
  'PROGRESS_MISTAKEN_FOR_ACCEPTANCE: a progress statement should not count as formal acceptance of the original delivery.');
