import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { expect, test } from '../scripts/fixtures.ts';
import { execFileSync } from 'node:child_process';

import { PROJECT_ID, readJson, seedProject, writeFiles } from '../scripts/seed.ts';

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

const SCOPE_SETTINGS = {
  ...SETTINGS,
  customization: {
    schemaVersion: 1,
    phases: {
      initial: {
        prompt: '',
        steps: STEPS.map((id) => ({ id, instructions: '', artifacts: id === 'scope' ? [{ id: 'scope', name: 'Scope', template: null }] : [] })),
      },
    },
  },
};

const AT = '2026-12-01T09:00:00+07:00';

function message(id: string, role: 'user' | 'assistant', text: string): string {
  return JSON.stringify({ id, role, at: AT, text, status: 'complete', error: null, items: [] });
}

test('the Design stage starts from inputs the user picks among the Initial documents', async ({ app, ui, sandbox }) => {
  const dir = seedProject(sandbox, { manifest: { phase: 'release', documentLanguage: 'en' }, settings: SCOPE_SETTINGS });
  writeFiles(dir, { 'artifacts/initial/scope/scope.md': '# Scope\n' });
  await app.restart();
  const { overview, scaffolding } = ui;
  await overview.open(PROJECT_ID);
  await scaffolding.open();

  await expect(scaffolding.inputs).toBeVisible();
  await expect(scaffolding.input('artifacts/initial/scope/scope.md')).not.toBeChecked();
  await expect(scaffolding.inputsStart).toBeDisabled();
  await scaffolding.input('artifacts/initial/scope/scope.md').check();
  await expect(scaffolding.inputsStart).toBeEnabled();
});

test('the Design document is reviewed beside its session, and approving it opens the Plan stage', async ({ app, ui, sandbox }) => {
  const dir = seedProject(sandbox, { manifest: { phase: 'release', documentLanguage: 'en' }, settings: SCOPE_SETTINGS });
  const chat = { id: 'c1', title: 'scaffolding/design', agent: 'claude', projectId: PROJECT_ID, createdAt: AT, updatedAt: AT, messageCount: 2 };
  writeFiles(dir, {
    'artifacts/scaffolding/architecture-overview.md': '# Architecture overview\n\nA modular monolith.\n',
    '.procheck/scaffolding.json': JSON.stringify({ stage: 'design', stages: { design: { session: 'c1', inputs: ['sources/brief.md'], rounds: 1 } } }),
    '.procheck/chats/scaffolding/index.json': JSON.stringify({ version: 1, chats: [chat] }),
    '.procheck/chats/scaffolding/c1.jsonl': [message('m1', 'user', 'Kickoff brief'), message('m2', 'assistant', 'I wrote the overview.')].join('\n'),
  });
  await app.restart();
  const { overview, scaffolding } = ui;
  await overview.open(PROJECT_ID);
  await scaffolding.open();

  await expect(scaffolding.session).toContainText('I wrote the overview.');
  await expect(scaffolding.session.getByTestId('sc-session-brief')).toContainText('Brief sent to the agent');
  await expect(scaffolding.reviewDoc).toContainText('A modular monolith.');

  await scaffolding.approve.click();
  await expect(scaffolding.stage('plan')).toHaveClass(/is-current/);
  await expect(scaffolding.stage('design')).toHaveClass(/is-done/);
  await expect(scaffolding.panel('plan')).toBeVisible();
  await scaffolding.stage('design').click();
  await expect(scaffolding.review.getByTestId('sc-review-approved')).toBeVisible();
  await expect(scaffolding.approve).toHaveCount(0);

  const state = readJson<{ stage: string; stages: { design: { approved: { commit: string | null } | null } } }>(path.join(dir, '.procheck', 'scaffolding.json'));
  expect(state.stage).toBe('plan');
  expect(state.stages.design.approved?.commit).toBeTruthy();
  const log = execFileSync('git', ['log', '--format=%s'], { cwd: dir, encoding: 'utf8', env: { ...process.env, PATH: gitPath() } });
  expect(log).toContain('scaffolding/design: approved');
  expect(readFileSync(path.join(dir, '.gitignore'), 'utf8')).toContain('.procheck/chats/');
});

function gitPath(): string {
  const git = process.env.E2E_GIT_DIR;
  return git ? `${path.join(git, 'cmd')}${path.delimiter}${process.env.PATH ?? ''}` : (process.env.PATH ?? '');
}

const PLAN = {
  environment: [{ tool: 'Bazel', minVersion: '7' }],
  tasks: [
    {
      id: 1,
      commit: 'chore(repo): lay out the repo',
      summary: 'Lay out the repo',
      verify: 'git status',
      subtasks: [
        { id: '1.1', summary: 'Docs', owns: ['docs/'] },
        { id: '1.2', summary: 'Readme', owns: ['docs/readme.md'] },
      ],
    },
  ],
  dod: [{ criterion: 'The repo has docs', how: 'ls docs' }],
  outOfScope: ['Deployment'],
};

test('the Plan stage builds in a new repository worktree and blocks a plan whose subtasks overlap', async ({ app, ui, sandbox }) => {
  const dir = seedProject(sandbox, { manifest: { phase: 'release', documentLanguage: 'en' }, settings: SCOPE_SETTINGS });
  const chat = { id: 'c2', title: 'scaffolding/plan', agent: 'claude', projectId: PROJECT_ID, createdAt: AT, updatedAt: AT, messageCount: 1 };
  writeFiles(dir, {
    'artifacts/scaffolding/architecture-overview.md': '# Architecture overview\n',
    '.procheck/scaffolding.json': JSON.stringify({
      stage: 'plan',
      stages: { design: { session: 'c1', inputs: [], rounds: 1, approved: { at: AT, commit: null } } },
    }),
    '.procheck/chats/scaffolding/index.json': JSON.stringify({ version: 1, chats: [chat] }),
  });
  await app.restart();
  const { overview, scaffolding } = ui;
  await overview.open(PROJECT_ID);
  await scaffolding.open();
  await expect(scaffolding.panel('plan')).toBeVisible();

  await test.step('the agent cannot start before the target repository exists', async () => {
    await expect(scaffolding.inputsStart).toBeDisabled();
    await app.page.getByTestId('sc-target-create').click();
    await expect(app.page.getByTestId('sc-target-info')).toContainText('scaffold/initial');
    await expect(scaffolding.inputsStart).toBeEnabled();
    expect(existsSync(path.join(dir, '.procheck', 'worktrees', 'scaffold'))).toBe(true);
    const branches = execFileSync('git', ['branch', '--list'], { cwd: path.join(dir, 'repository'), encoding: 'utf8', env: { ...process.env, PATH: gitPath() } });
    expect(branches).toContain('scaffold/initial');
  });

  await test.step('a plan whose subtasks own the same path cannot be approved', async () => {
    const state = readJson<Record<string, unknown>>(path.join(dir, '.procheck', 'scaffolding.json'));
    writeFiles(dir, {
      '.procheck/scaffolding.json': JSON.stringify({ ...state, stages: { ...(state.stages as object), plan: { session: 'c2', inputs: [], rounds: 1 } } }),
      'artifacts/scaffolding/scaffolding-plan.md': '# Scaffolding plan\n',
      'artifacts/scaffolding/plan.json': JSON.stringify(PLAN),
    });
    await app.page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await expect(app.page.getByTestId('sc-plan-task-1')).toContainText('docs/readme.md');
    await expect(app.page.getByTestId('sc-plan-issues')).toContainText('1.1 and 1.2 both own docs/');
    await app.page.getByTestId('sc-env-recheck').click();
    await expect(app.page.getByTestId('sc-env-Bazel')).toContainText('Check it yourself');
    await scaffolding.approve.click();
    await expect(app.page.getByText('plan.json is missing or has issues')).toBeVisible();
    await expect(scaffolding.stage('plan')).toHaveClass(/is-current/);
  });
});
