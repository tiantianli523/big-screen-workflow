import assert from 'node:assert/strict';
import test from 'node:test';
import { ALLOWED_STATUSES, validateAcceptance, validateProgress, validateUiTokens } from '../../scripts/lib/requirement-schema';

test('status list enforces the designed workflow', () => {
  assert.deepEqual(ALLOWED_STATUSES, ['draft','baseline-review','planning','plan-review','in-progress','pre-acceptance','awaiting-api','api-integration','post-acceptance','blocked','done']);
});
test('valid documents return no errors', () => {
  assert.deepEqual(validateProgress({requirement_id:'demo',status:'in-progress',current_task:'TASK-1',next_action:'Build',updated_at:'2026-11-21T10:00:00+08:00'}), []);
  assert.deepEqual(validateUiTokens({schema_version:1,requirement_id:'demo',design:{width:1920,height:1080},source:{type:'simulated',reference:'ui-spec.md'}}), []);
  assert.deepEqual(validateAcceptance({schema_version:1,requirement_id:'demo',cases:[{id:'UI-001',phase:'pre',requirement_ref:'REQ-1',title:'Render',automation:'cdp',preconditions:['Mock running'],steps:['Open page'],expected:['KPI visible'],evidence:['screenshot']}]}), []);
});
test('invalid status, dimensions and acceptance phase are reported', () => {
  assert.match(validateProgress({requirement_id:'demo',status:'finished'}).join('\n'), /status/);
  assert.match(validateUiTokens({schema_version:1,requirement_id:'demo',design:{width:1600,height:1080},source:{type:'simulated',reference:'x'}}).join('\n'), /1920/);
  assert.match(validateAcceptance({schema_version:1,requirement_id:'demo',cases:[{id:'X',phase:'after',requirement_ref:'R',title:'Bad',automation:'cdp',preconditions:[],steps:[],expected:[],evidence:[]}]}).join('\n'), /phase/);
});

test('progress rejects non-objects and blank required fields', () => {
  for (const value of [null, [], 'progress']) {
    assert.match(validateProgress(value).join('\n'), /object/);
  }

  const valid = {
    requirement_id: 'demo',
    status: 'in-progress',
    current_task: 'TASK-1',
    next_action: 'Build',
    updated_at: '2026-11-21T10:00:00+08:00',
  };
  for (const field of ['requirement_id', 'current_task', 'next_action', 'updated_at'] as const) {
    assert.match(validateProgress({ ...valid, [field]: ' ' }).join('\n'), new RegExp(field));
    assert.match(validateProgress({ ...valid, [field]: undefined }).join('\n'), new RegExp(field));
  }
});

test('blocked progress requires a string resume_status', () => {
  const blocked = {
    requirement_id: 'demo',
    status: 'blocked',
    current_task: 'TASK-1',
    next_action: 'Wait',
    updated_at: '2026-11-21T10:00:00+08:00',
  };
  assert.match(validateProgress(blocked).join('\n'), /resume_status/);
  assert.match(validateProgress({ ...blocked, resume_status: 1 }).join('\n'), /resume_status/);
  assert.deepEqual(validateProgress({ ...blocked, resume_status: 'in-progress' }), []);
});

test('UI tokens validate version, requirement and both design dimensions', () => {
  const valid = {
    schema_version: 1,
    requirement_id: 'demo',
    design: { width: 1920, height: 1080 },
    source: { type: 'simulated', reference: 'ui-spec.md' },
  };
  for (const value of [null, [], 'ui']) {
    assert.match(validateUiTokens(value).join('\n'), /object/);
  }
  assert.match(validateUiTokens({ ...valid, schema_version: 2 }).join('\n'), /schema_version/);
  assert.match(validateUiTokens({ ...valid, requirement_id: '' }).join('\n'), /requirement_id/);
  assert.match(validateUiTokens({ ...valid, design: { width: 1920, height: 720 } }).join('\n'), /1080/);
});

test('UI tokens validate simulated and MasterGo source requirements', () => {
  const design = { width: 1920, height: 1080 };
  const masterGo = {
    schema_version: 1,
    requirement_id: 'demo',
    design,
    source: { type: 'mastergo', file_id: 'file', layer_id: 'layer' },
  };
  assert.deepEqual(validateUiTokens(masterGo), []);
  assert.match(validateUiTokens({ ...masterGo, source: { type: 'mastergo', layer_id: 'layer' } }).join('\n'), /file_id/);
  assert.match(validateUiTokens({ ...masterGo, source: { type: 'mastergo', file_id: 'file' } }).join('\n'), /layer_id/);
  assert.match(validateUiTokens({ ...masterGo, source: { type: 'simulated' } }).join('\n'), /reference/);
  assert.match(validateUiTokens({ ...masterGo, source: { type: 'other' } }).join('\n'), /source\.type/);
});

test('acceptance rejects invalid document and case containers', () => {
  for (const value of [null, [], 'acceptance']) {
    assert.match(validateAcceptance(value).join('\n'), /object/);
  }
  assert.match(validateAcceptance({ schema_version: 2, requirement_id: 'demo', cases: [{}] }).join('\n'), /schema_version/);
  assert.match(validateAcceptance({ schema_version: 1, requirement_id: '', cases: [{}] }).join('\n'), /requirement_id/);
  assert.match(validateAcceptance({ schema_version: 1, requirement_id: 'demo', cases: [] }).join('\n'), /cases/);
  assert.match(validateAcceptance({ schema_version: 1, requirement_id: 'demo', cases: [null] }).join('\n'), /cases\[0\]/);
});

test('acceptance case errors identify each concrete field path', () => {
  const errors = validateAcceptance({
    schema_version: 1,
    requirement_id: 'demo',
    cases: [{
      id: '',
      phase: 'after',
      requirement_ref: '',
      title: '',
      automation: 'automatic',
      preconditions: [],
      steps: [''],
      expected: [42],
      evidence: [],
    }],
  }).join('\n');

  for (const path of [
    'cases[0].id',
    'cases[0].phase',
    'cases[0].requirement_ref',
    'cases[0].title',
    'cases[0].automation',
    'cases[0].preconditions',
    'cases[0].steps',
    'cases[0].expected',
    'cases[0].evidence',
  ]) {
    assert.ok(errors.includes(path), `Expected an error for ${path}, received: ${errors}`);
  }
});

test('acceptance rejects duplicate ids and supports every allowed phase and automation', () => {
  const baseCase = {
    phase: 'both',
    requirement_ref: 'REQ-1',
    title: 'Render',
    automation: 'manual',
    preconditions: ['Ready'],
    steps: ['Open page'],
    expected: ['KPI visible'],
    evidence: ['screenshot'],
  };
  const duplicateErrors = validateAcceptance({
    schema_version: 1,
    requirement_id: 'demo',
    cases: [{ ...baseCase, id: 'UI-001' }, { ...baseCase, id: 'UI-001' }],
  }).join('\n');
  assert.match(duplicateErrors, /cases\[1\]\.id/);
  assert.match(duplicateErrors, /unique|duplicate/i);

  assert.deepEqual(validateAcceptance({
    schema_version: 1,
    requirement_id: 'demo',
    cases: [
      { ...baseCase, id: 'UI-001', phase: 'pre', automation: 'cdp' },
      { ...baseCase, id: 'UI-002', phase: 'post' },
      { ...baseCase, id: 'UI-003' },
    ],
  }), []);
});

test('acceptance rejects sparse cases arrays', () => {
  const errors = validateAcceptance({
    schema_version: 1,
    requirement_id: 'demo',
    cases: new Array(1),
  }).join('\n');

  assert.match(errors, /cases\[0\].*object/);
});

test('acceptance rejects sparse string arrays in every case list field', () => {
  const errors = validateAcceptance({
    schema_version: 1,
    requirement_id: 'demo',
    cases: [{
      id: 'UI-001',
      phase: 'pre',
      requirement_ref: 'REQ-1',
      title: 'Render',
      automation: 'cdp',
      preconditions: new Array(1),
      steps: new Array(1),
      expected: new Array(1),
      evidence: new Array(1),
    }],
  }).join('\n');

  for (const field of ['preconditions', 'steps', 'expected', 'evidence']) {
    assert.ok(errors.includes(`cases[0].${field}`), `Expected an error for ${field}, received: ${errors}`);
  }
});
