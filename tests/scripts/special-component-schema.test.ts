import assert from 'node:assert/strict';
import test from 'node:test';
import {
  validateDesignManifest,
  validateSpecialComponentReferences,
} from '../../scripts/lib/special-component-schema';

function validManifest() {
  return {
    schema_version: 1,
    requirement_id: 'demo',
    assets: [
      { id: 'PREVIEW-COMP-MAP', kind: 'component-preview', path: 'assets/previews/components/map.png', status: 'archived', source_layer_id: '0:1', name: '地图', component_id: 'COMP-MAP' },
      { id: 'PREVIEW-SPECIAL-MAP', kind: 'special-preview', path: 'assets/previews/special/map.png', status: 'archived', source_layer_id: '0:1', name: '地图特殊层', component_id: 'COMP-MAP', special_component_id: 'SPECIAL-MAP' },
      { id: 'RESOURCE-MAP-BASE', kind: 'background', path: 'assets/resources/backgrounds/map.svg', status: 'archived', source_layer_id: '0:2', name: '地图底座' },
      { id: 'FONT-MAP-LABEL', kind: 'font', path: 'assets/resources/fonts/map-label.woff2', status: 'archived', source_layer_id: '0:3', name: '地图字体' },
    ],
  };
}

function validUiTokens() {
  return {
    components: [
      { id: 'COMP-MAP', source_layer_id: '0:1', preview_asset_id: 'PREVIEW-COMP-MAP' },
    ],
    special_components: [
      {
        id: 'SPECIAL-MAP',
        component_id: 'COMP-MAP',
        preview_asset_id: 'PREVIEW-SPECIAL-MAP',
        triggers: ['special-background', 'independent-anchor'],
        layers: [
          { id: 'MAP-BASE', role: 'background', source_layer_id: '0:2', resource_asset_ids: ['RESOURCE-MAP-BASE'] },
          { id: 'MAP-LABEL', role: 'font', source_layer_id: '0:3', resource_asset_ids: ['FONT-MAP-LABEL'] },
        ],
        acceptance_case_ids: ['UI-SPECIAL-MAP'],
      },
    ],
  };
}

function validAcceptance() {
  return {
    cases: [
      {
        id: 'UI-SPECIAL-MAP',
        special_component_id: 'SPECIAL-MAP',
        layer_ids: ['MAP-BASE', 'MAP-LABEL'],
        design_asset_ids: ['PREVIEW-SPECIAL-MAP', 'RESOURCE-MAP-BASE', 'FONT-MAP-LABEL'],
        check_types: ['visual', 'geometry', 'computed-style', 'resource', 'font'],
      },
      { id: 'UI-ORDINARY' },
    ],
  };
}

test('valid design assets and special component references return no errors', () => {
  assert.deepEqual(validateDesignManifest(validManifest()), []);
  assert.deepEqual(validateSpecialComponentReferences(validUiTokens(), validAcceptance(), validManifest()), []);
});

test('manifest rejects duplicate ids, unsafe paths and unexplained unavailable assets', () => {
  const manifest = validManifest();
  manifest.assets.push({ ...manifest.assets[0] });
  manifest.assets[1].path = '../outside.png';
  manifest.assets[2] = { id: 'RESOURCE-MISSING', kind: 'icon', path: 'assets/resources/icons/missing.svg', status: 'missing', source_layer_id: 'unknown', name: '缺失图标' };
  const errors = validateDesignManifest(manifest).join('\n');
  assert.match(errors, /duplicate/);
  assert.match(errors, /assets\/|relative|\.\./);
  assert.match(errors, /reason/);
});

test('special components require archived previews, known resources and matching cases', () => {
  const ui = validUiTokens();
  const acceptance = validAcceptance();
  const manifest = validManifest();
  ui.components[0].preview_asset_id = 'UNKNOWN';
  ui.special_components[0].layers[0].resource_asset_ids = ['UNKNOWN-RESOURCE'];
  acceptance.cases[0].special_component_id = 'OTHER';
  const errors = validateSpecialComponentReferences(ui, acceptance, manifest).join('\n');
  assert.match(errors, /preview_asset_id/);
  assert.match(errors, /resource_asset_ids/);
  assert.match(errors, /acceptance_case_ids|special_component_id/);
});

test('special component cases must cover every layer and required check categories', () => {
  const acceptance = validAcceptance();
  acceptance.cases[0].layer_ids = ['MAP-BASE'];
  acceptance.cases[0].check_types = ['visual'];
  const errors = validateSpecialComponentReferences(validUiTokens(), acceptance, validManifest()).join('\n');
  assert.match(errors, /MAP-LABEL/);
  assert.match(errors, /geometry/);
  assert.match(errors, /computed-style/);
  assert.match(errors, /resource/);
  assert.match(errors, /font/);
});
