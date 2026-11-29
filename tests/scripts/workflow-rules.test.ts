import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';

function read(path: string): string {
  return readFileSync(resolve(path), 'utf8');
}

test('MasterGo workflow requires fixed local archives and forbids repeated extraction', () => {
  const skill = read('.claude/skills/mastergo-ui/SKILL.md');
  assert.match(skill, /assets\/manifest\.yaml/);
  assert.match(skill, /previews\/components/);
  assert.match(skill, /resources\/backgrounds/);
  assert.match(skill, /不重复.*MasterGo|不得重复.*MasterGo/);
});

test('acceptance workflow traces special components to layered cases and local evidence', () => {
  const skill = read('.claude/skills/acceptance-criteria/SKILL.md');
  assert.match(skill, /special_component_id/);
  assert.match(skill, /layer_ids/);
  assert.match(skill, /check_types/);
  assert.match(skill, /本地.*截图|本地.*归档/);
});

test('both acceptance phases allow at most twelve implementation repair rounds', () => {
  for (const path of [
    '.claude/skills/cdp-acceptance/SKILL.md',
    '.claude/skills/cdp-acceptance/visual-calibration.md',
    'docs/knowledge/practices/mastergo-design-analysis.md',
    'docs/superpowers/specs/2026-11-21-ai-development-template-design.md',
  ]) {
    const document = read(path);
    assert.doesNotMatch(document, /两轮|三轮|最多\s*2\s*轮|最多\s*3\s*轮/, `${path} must not retain an outdated round limit`);
  }
  const skill = read('.claude/skills/cdp-acceptance/SKILL.md');
  assert.match(skill, /十二轮|12\s*轮/);
  assert.match(skill, /按阶段统一计数/);
  assert.match(skill, /基准执行/);
});

test('development must reuse locked dependency APIs before hand-rolling UI', () => {
  const flow = read('.claude/skills/feature-flow/SKILL.md');
  const rule = read('.claude/rules/dependency-api.md');
  for (const document of [flow, rule]) {
    assert.match(document, /antd|Ant Design/);
    assert.match(document, /ECharts|echarts/);
    assert.match(document, /docs\/knowledge\/dependencies/);
  }
  assert.match(flow, /禁止手写|不得手写|优先复用/);
});


test('self-check repairs require a plan first and subagent execution', () => {
  const skill = read('.claude/skills/cdp-acceptance/SKILL.md');
  const flow = read('.claude/skills/feature-flow/SKILL.md');
  for (const document of [skill, flow]) {
    assert.match(document, /方案/);
    assert.match(document, /subagent|subAgent|子代理/i);
  }
});

test('MasterGo extraction must persist per-component key UI info', () => {
  const skill = read('.claude/skills/mastergo-ui/SKILL.md');
  for (const keyword of ['尺寸', '背景', '颜色', '间距', '字体排版']) {
    assert.ok(skill.includes(keyword), `mastergo-ui must require ${keyword}`);
  }
  assert.match(skill, /ui-spec\.md/);
  assert.match(skill, /ui-tokens\.yaml/);
});

test('any self-check acceptance stage auto-extends rounds when blocked and records lessons', () => {
  const rule = read('.claude/rules/acceptance.md');
  const skill = read('.claude/skills/cdp-acceptance/SKILL.md');
  for (const document of [rule, skill]) {
    assert.match(document, /自检/);
    assert.match(document, /自动追加|自动增加/);
    assert.match(document, /经验/);
  }
  assert.match(rule, /单测|单元测试/);
  assert.match(rule, /文档校验/);
  assert.match(rule, /视觉/);
  assert.match(rule, /上限/);
});

test('visual acceptance must composite translucent design previews over the page background', () => {
  const skill = read('.claude/skills/cdp-acceptance/SKILL.md');
  const calibration = read('.claude/skills/cdp-acceptance/visual-calibration.md');
  for (const document of [skill, calibration]) {
    assert.match(document, /半透明|alpha/i);
    assert.match(document, /背景/);
  }
});

test('component screenshots must isolate overlapping layers and display mocks mirror design', () => {
  const calibration = read('.claude/skills/cdp-acceptance/visual-calibration.md');
  assert.match(calibration, /重叠|遮挡/);
  assert.match(calibration, /展示\s*Mock|展示值/);
});

test('blocked visual decisions require text/non-text region split evidence', () => {
  const skill = read('.claude/skills/cdp-acceptance/SKILL.md');
  const calibration = read('.claude/skills/cdp-acceptance/visual-calibration.md');
  for (const document of [skill, calibration]) {
    assert.match(document, /文字区/);
    assert.match(document, /非文字区/);
  }
});

test('gate 1 must confirm font availability before visual acceptance', () => {
  const criteria = read('.claude/skills/acceptance-criteria/SKILL.md');
  assert.match(criteria, /字体/);
  assert.match(criteria, /确认门\s*1/);
  assert.match(criteria, /阻塞|manual|人工/);
});

test('acceptance must cover every design view state, not only the default view', () => {
  const criteria = read('.claude/skills/acceptance-criteria/SKILL.md');
  assert.match(criteria, /默认/);
  assert.match(criteria, /切换/);
  assert.match(criteria, /弹窗/);
  assert.match(criteria, /每个视图|所有视图|全部视图/);
});

test('knowledge must be retrievable: indexed, validated and consulted at task start', () => {
  const flow = read('.claude/skills/feature-flow/SKILL.md');
  const recorder = read('.claude/skills/experience-recorder/SKILL.md');
  assert.match(flow, /docs\/knowledge\/README\.md/);
  assert.match(flow, /适用知识/);
  assert.match(recorder, /docs\/knowledge\/README\.md/);
  assert.match(recorder, /validate:docs/);
});

test('switched states require a component subtree checklist beyond ratio thresholds', () => {
  const criteria = read('.claude/skills/acceptance-criteria/SKILL.md');
  assert.match(criteria, /组件子树/);
  assert.match(criteria, /Tabs/);
  assert.match(criteria, /行数/);
});

test('project enforces CSS Modules and data-view separation via hooks', () => {
  const claude = read('CLAUDE.md');
  const rule = read('.claude/rules/frontend-architecture.md');
  const flow = read('.claude/skills/feature-flow/SKILL.md');
  for (const document of [claude, rule, flow]) {
    assert.match(document, /CSS Modules|module\.css/);
    assert.match(document, /hooks|use\*/);
  }
  assert.match(claude, /数据-视图分离/);
  assert.match(claude, /validate:docs/);
});
