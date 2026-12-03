import { existsSync } from 'node:fs';
import path from 'node:path';

import { expect, test } from '../scripts/fixtures.ts';
import { PROJECT_ID, readJson, seedProject } from '../scripts/seed.ts';

const STEPS = ['discovery', 'requirements', 'scope', 'estimation', 'signoff'];

const SETTINGS = {
  cli: 'claude',
  model: null,
  customization: {
    schemaVersion: 1,
    phases: { initial: { prompt: '', steps: STEPS.map((id) => ({ id, instructions: '', artifacts: [] })) } },
  },
};

interface Settings {
  customization: { phases: { scaffolding?: { stages: { id: string; instructions: string; template: { file: string } | null }[] } } };
}

test('scaffolding stays locked until the Initial phase is signed off, and gets its defaults on first open', async ({ app, ui, sandbox }) => {
  const dir = seedProject(sandbox, { manifest: { documentLanguage: 'en' }, settings: SETTINGS });
  await app.restart();
  const { overview, scaffolding } = ui;
  await overview.open(PROJECT_ID);
  await scaffolding.open();

  await test.step('the locked state lists the Initial steps, the sign-off step being the gate', async () => {
    await expect(scaffolding.locked).toBeVisible();
    await expect(scaffolding.stages).toHaveCount(0);
    for (const step of STEPS) await expect(scaffolding.prerequisite(step)).toBeVisible();
    await expect(scaffolding.prerequisite('signoff')).toContainText('Gate');
  });

  await test.step('the Scaffolding defaults are seeded into the project', async () => {
    const stages = readJson<Settings>(path.join(dir, '.procheck', 'settings.json')).customization.phases.scaffolding?.stages ?? [];
    expect(stages.map((s) => s.id)).toEqual(['design', 'plan', 'build', 'verify']);
    expect(stages.map((s) => s.template?.file ?? null)).toEqual(['scaffolding/design.md', 'scaffolding/plan.md', null, null]);
    expect(existsSync(path.join(dir, '.procheck', 'templates', 'scaffolding', 'design.md'))).toBe(true);
    expect(existsSync(path.join(dir, '.procheck', 'templates', 'scaffolding', 'plan.md'))).toBe(true);
  });

  await test.step('the call to action goes back to the Initial phase', async () => {
    await scaffolding.lockedCta.click();
    await expect(app.page.getByTestId('initial-page')).toBeVisible();
  });
});

test('a project started at Scaffolding opens on the Design stage with the later stages locked', async ({ app, ui, sandbox }) => {
  seedProject(sandbox, { manifest: { phase: 'release', documentLanguage: 'vi' }, settings: SETTINGS });
  await app.restart();
  const { overview, scaffolding } = ui;
  await overview.open(PROJECT_ID);
  await scaffolding.open();

  await expect(scaffolding.locked).toHaveCount(0);
  await expect(scaffolding.stage('design')).toHaveClass(/is-current/);
  await expect(scaffolding.stage('design')).toHaveClass(/is-active/);
  for (const stage of ['plan', 'build', 'verify']) {
    await expect(scaffolding.stage(stage)).toHaveClass(/is-locked/);
    await expect(scaffolding.stage(stage)).toHaveAttribute('aria-disabled', 'true');
  }
  await expect(scaffolding.panel('design')).toBeVisible();

  await scaffolding.stage('plan').click();
  await expect(scaffolding.panel('design')).toBeVisible();
});

test('a project created before customization explains why Scaffolding cannot open', async ({ app, ui, sandbox }) => {
  seedProject(sandbox);
  await app.restart();
  const { overview, scaffolding } = ui;
  await overview.open(PROJECT_ID);
  await scaffolding.open();

  await expect(scaffolding.error).toContainText('before phase customization existed');
});

test('project settings customize the Scaffolding stages', async ({ app, ui, sandbox }) => {
  const dir = seedProject(sandbox, { manifest: { documentLanguage: 'en' }, settings: SETTINGS });
  await app.restart();
  const { overview, projectSettings: settings } = ui;
  await overview.open(PROJECT_ID);
  await settings.open();

  await settings.phases.getByRole('radio', { name: 'Scaffolding' }).click();
  await expect(app.page.getByTestId('ps-cz-panel-release')).toBeVisible();
  for (const stage of ['design', 'plan', 'build', 'verify']) await expect(settings.customizationStep(stage)).toBeVisible();
  await expect(app.page.getByTestId('ps-cz-stage-tpl-design')).toContainText('architecture-overview.md');

  await settings.customizationStep('build').getByRole('button', { name: 'Build' }).first().click();
  await settings.customizationStep('build').getByTestId('ps-fl-instr').fill('Use pnpm, never npm.');
  await settings.saveButton.click();
  await expect(settings.saveBar).toHaveClass(/is-off/);

  const stages = readJson<Settings>(path.join(dir, '.procheck', 'settings.json')).customization.phases.scaffolding?.stages ?? [];
  expect(stages.find((s) => s.id === 'build')?.instructions).toBe('Use pnpm, never npm.');
  expect(stages.find((s) => s.id === 'design')?.template?.file).toBe('scaffolding/design.md');
});
