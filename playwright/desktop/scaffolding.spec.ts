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

test('the Design stage starts from inputs the user picks among the Initial documents and the notes they add', async ({ app, ui, sandbox }) => {
  const dir = seedProject(sandbox, { manifest: { phase: 'release', documentLanguage: 'en' }, settings: SCOPE_SETTINGS });
  writeFiles(dir, { 'artifacts/initial/scope/scope.md': '# Scope\n' });
  await app.restart();
  const { overview, scaffolding } = ui;
  await overview.open(PROJECT_ID);
  await scaffolding.open();

  await expect(scaffolding.inputs).toBeVisible();
  await expect(scaffolding.inputs.getByTestId('sc-inputs-empty')).toBeVisible();
  await expect(scaffolding.inputsStart).toBeDisabled();
  await scaffolding.addInputs('artifacts/initial/scope/scope.md');
  await expect(scaffolding.input('artifacts/initial/scope/scope.md')).toContainText('scope.md');
  await expect(scaffolding.inputs.getByTestId('sc-inputs-count')).toContainText('1 selected');
  await expect(scaffolding.inputsStart).toBeEnabled();
  await scaffolding.input('artifacts/initial/scope/scope.md').getByTestId('sc-input-remove').click();
  await expect(scaffolding.inputsStart).toBeDisabled();

  await scaffolding.addInputs('artifacts/initial/scope/scope.md');
  await app.page.getByTestId('sc-design-notes').fill('  Keep it to one VM.  ');
  await scaffolding.inputsStart.click();
  const state = path.join(dir, '.procheck', 'scaffolding.json');
  await expect.poll(() => readJson<{ stages: { design?: { notes?: string } } }>(state).stages.design?.notes).toBe('Keep it to one VM.');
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

test('the Design document shows the services, the diagram, the codebase tree and the decisions the agent wrote', async ({ app, ui, sandbox }) => {
  const dir = seedProject(sandbox, { manifest: { phase: 'release', documentLanguage: 'en' }, settings: SCOPE_SETTINGS });
  const chat = { id: 'c1', title: 'scaffolding/design', agent: 'claude', projectId: PROJECT_ID, createdAt: AT, updatedAt: AT, messageCount: 1 };
  writeFiles(dir, {
    'artifacts/scaffolding/architecture-overview.md': '# Architecture overview\n',
    'artifacts/scaffolding/design.json': JSON.stringify({
      context: 'A modular monolith.',
      services: [{ catalog: 'Billing', service: 'billing-api', tech: 'Fastify', description: 'Invoices and payments' }],
      codebase: [
        { path: 'apps/', description: 'Deployables' },
        { path: 'apps/billing-api/', stack: 'TypeScript', description: 'The billing service', state: 'new' },
      ],
      constraints: ['Runs on one VM'],
      decisions: [{ question: 'How is it deployed?', chosen: 'A monolith', notChosen: ['Microservices'], recommended: true, round: 1 }],
    }),
    'artifacts/scaffolding/component-diagram.svg': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 60"><rect x="4" y="4" width="120" height="40" rx="8" fill="#EEF5FF" stroke="#006AFE"/></svg>',
    '.procheck/scaffolding.json': JSON.stringify({ stage: 'design', stages: { design: { session: 'c1', inputs: ['sources/brief.md'], rounds: 1 } } }),
    '.procheck/chats/scaffolding/index.json': JSON.stringify({ version: 1, chats: [chat] }),
    '.procheck/chats/scaffolding/c1.jsonl': message('m1', 'user', 'Kickoff brief'),
  });
  await app.restart();
  const { overview, scaffolding } = ui;
  await overview.open(PROJECT_ID);
  await scaffolding.open();

  await expect(scaffolding.reviewDoc).toContainText('A modular monolith.');
  await expect(app.page.getByTestId('sc-design-services')).toContainText('Invoices and payments');
  await expect(app.page.getByTestId('sc-design-services')).toContainText('billing-api · Fastify');
  await expect(app.page.getByTestId('sc-design-diagram').locator('img')).toHaveAttribute('src', /^data:image\/svg\+xml/);
  await expect(app.page.getByTestId('sc-design-codebase')).toContainText('└── billing-api/');
  await expect(app.page.getByTestId('sc-design-codebase')).toContainText('# The billing service · TypeScript · new');
  await expect(app.page.getByTestId('sc-decisions-made')).toContainText('Not chosen: Microservices');
  await expect(app.page.getByTestId('sc-inputs-used')).toContainText('brief.md');
  await expect(app.page.getByTestId('sc-review-history')).toContainText('Draft');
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
    const bazel = app.page.getByTestId('sc-env-Bazel');
    await expect(bazel).toContainText('Check it yourself');
    await bazel.getByTestId('sc-env-confirm').click();
    await expect(bazel).toContainText('Checked by you');
    expect(readJson<{ confirmedTools: string[] }>(path.join(dir, '.procheck', 'scaffolding.json')).confirmedTools).toEqual(['Bazel']);
    await bazel.getByTestId('sc-env-unconfirm').click();
    await expect(bazel).toContainText('Check it yourself');
    await scaffolding.approve.click();
    await expect(app.page.getByText('plan.json is missing or has issues')).toBeVisible();
    await expect(scaffolding.stage('plan')).toHaveClass(/is-current/);
  });
});

const BUILD_PLAN = {
  environment: [],
  tasks: [
    { id: 1, commit: 'chore(repo): lay out the repo', summary: 'Lay out the repo', verify: 'git status', state: 'done', sha: 'abc1234', subtasks: [{ id: '1.1', summary: 'Web', owns: ['apps/web/'] }] },
    { id: 2, commit: 'feat(api): add the api', summary: 'Add the API', verify: 'git status', state: 'running', sha: null, subtasks: [{ id: '2.1', summary: 'API', owns: ['apps/api/'] }] },
  ],
  dod: [{ criterion: 'The repo builds', how: 'git status' }],
  outOfScope: [],
};

function runAgent(name: string, role: string, owns: string[], state: string): Record<string, unknown> {
  return { name, role, model: null, owns, task: null, state, sessionId: null };
}

function runEvent(agent: string, kind: Record<string, unknown>): string {
  return JSON.stringify({ at: AT, agent, ...kind });
}

test('the Build stage shows the run of the approved plan: its tasks, its agents and what each did', async ({ app, ui, sandbox }) => {
  const dir = seedProject(sandbox, { manifest: { phase: 'release', documentLanguage: 'en' }, settings: SCOPE_SETTINGS });
  const approved = { at: AT, commit: null };
  const stages = { design: { session: 'c1', inputs: [], rounds: 1, approved }, plan: { session: 'c2', inputs: [], rounds: 1, approved } };
  writeFiles(dir, {
    '.procheck/scaffolding.json': JSON.stringify({ stage: 'build', stages }),
    'artifacts/scaffolding/plan.json': JSON.stringify(BUILD_PLAN),
  });
  await app.restart();
  const { overview, scaffolding } = ui;
  await overview.open(PROJECT_ID);
  await scaffolding.open();

  await test.step('before the run, the stage offers to start the build', async () => {
    await expect(scaffolding.panel('build')).toBeVisible();
    await expect(scaffolding.buildReady).toContainText('2 task(s)');
    await expect(scaffolding.buildStart).toBeEnabled();
  });

  await test.step('a run left running when the app closed is shown as interrupted', async () => {
    const run = {
      id: 'run-1',
      stage: 'build',
      worktree: path.join(dir, '.procheck', 'worktrees', 'scaffold'),
      status: 'running',
      pauseAfterTask: false,
      agents: [runAgent('master', 'master', [], 'working'), runAgent('1.1', 'builder', ['apps/web/'], 'done'), runAgent('2.1', 'builder', ['apps/api/'], 'exited')],
      startedAt: AT,
      endedAt: null,
    };
    const events = [
      runEvent('1.1', { type: 'spawned', role: 'builder', owns: ['apps/web/'] }),
      runEvent('1.1', { type: 'ask', askId: null, tool: 'Write', allowed: true, by: 'policy', reason: 'Edits below the paths the agent owns are allowed' }),
      runEvent('1.1', { type: 'ask', askId: null, tool: 'Bash', allowed: false, by: 'policy', reason: 'Procheck commits each task for you.' }),
      runEvent('1.1', { type: 'turnEnded', text: 'The web app is laid out.', error: null }),
      runEvent('master', { type: 'verify', task: 1, passed: true, log: 'verify/task-1-1.log' }),
      runEvent('master', { type: 'commit', task: 1, sha: 'abc1234' }),
    ];
    writeFiles(dir, {
      '.procheck/scaffolding.json': JSON.stringify({ stage: 'build', stages: { ...stages, build: { session: 'run-1', inputs: [], rounds: 0 } } }),
      '.procheck/runs/scaffolding/run-1/run.json': JSON.stringify(run),
      '.procheck/runs/scaffolding/run-1/events.jsonl': events.join('\n'),
    });
    await app.page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await expect(scaffolding.buildStatus).toHaveText('Interrupted');
    await expect(app.page.getByTestId('build-pause')).toHaveCount(0);
    await expect(app.page.getByTestId('build-resume')).toBeVisible();
    await expect(app.page.getByTestId('build-finish')).toHaveCount(0);
  });

  await test.step('tasks carry their state and commit', async () => {
    await expect(scaffolding.buildTasks).toHaveCount(2);
    await expect(scaffolding.buildTasks.first()).toHaveAttribute('data-state', 'done');
    await expect(scaffolding.buildTasks.first().getByTestId('build-task-sha')).toHaveText('abc1234');
    await expect(scaffolding.buildTasks.nth(1)).toHaveAttribute('data-state', 'running');
  });

  await test.step('each agent has its own pane with its log, the policy decisions and their reasons', async () => {
    await expect(app.page.getByTestId('build-agent')).toHaveCount(3);
    const builder = scaffolding.buildAgent('1.1');
    await expect(builder).toContainText('Started as builder · apps/web/');
    await expect(builder).toContainText('Write allowed by policy');
    await expect(builder).toContainText('Bash denied by policy');
    await expect(builder).toContainText('Procheck commits each task for you.');
    await expect(builder).toContainText('The web app is laid out.');
    await expect(builder.getByTestId('build-agent-state')).toContainText('Done');
    await expect(scaffolding.buildAgent('2.1').getByTestId('build-agent-state')).toContainText('Stopped');
    await expect(app.page.getByTestId('build-agent-input')).toHaveCount(0);
    const master = scaffolding.buildAgent('master');
    await expect(master).toContainText('Task 1 verified');
    await expect(master).toContainText('Task 1 committed as abc1234');
  });
});

function git(cwd: string, ...args: string[]): string {
  const identity = ['-c', 'user.name=e2e', '-c', 'user.email=e2e@local'];
  return execFileSync('git', [...identity, ...args], { cwd, encoding: 'utf8', env: { ...process.env, PATH: gitPath() } });
}

test('finishing the Verify stage hands the scaffold branch over and removes the worktree', async ({ app, ui, sandbox }) => {
  const dir = seedProject(sandbox, { manifest: { phase: 'release', documentLanguage: 'en' }, settings: SCOPE_SETTINGS });
  const repository = path.join(dir, 'repository');
  const worktree = path.join(dir, '.procheck', 'worktrees', 'scaffold');
  writeFiles(dir, { 'repository/README.md': '# App' });
  git(repository, 'init', '--quiet', '-b', 'main');
  git(repository, 'add', '-A');
  git(repository, 'commit', '--quiet', '-m', 'chore: initial commit');
  git(repository, 'worktree', 'add', '--quiet', '-B', 'scaffold/initial', worktree, 'main');
  writeFiles(dir, { '.procheck/worktrees/scaffold/docs/guide.md': '# Guide' });
  git(worktree, 'add', '-A');
  git(worktree, 'commit', '--quiet', '-m', 'docs: add the guide');

  const approved = { at: AT, commit: null };
  const plan = { ...BUILD_PLAN, tasks: BUILD_PLAN.tasks.map((t) => ({ ...t, state: 'done', sha: 'abc1234' })), dod: [{ criterion: 'The repo has docs', how: 'ls docs', result: 'pass', evidence: 'guide.md' }] };
  const run = { id: 'run-v', stage: 'verify', worktree, status: 'done', pauseAfterTask: false, agents: [runAgent('master', 'master', [], 'done')], startedAt: AT, endedAt: AT };
  writeFiles(dir, {
    '.procheck/scaffolding.json': JSON.stringify({
      stage: 'verify',
      target: { path: repository, kind: 'new', base: 'main', branch: 'scaffold/initial', worktree, dirty: false },
      stages: {
        design: { session: 'c1', inputs: [], rounds: 1, approved },
        plan: { session: 'c2', inputs: [], rounds: 1, approved },
        build: { session: 'run-b', inputs: [], rounds: 0, approved },
        verify: { session: 'run-v', inputs: [], rounds: 0 },
      },
    }),
    'artifacts/scaffolding/plan.json': JSON.stringify(plan),
    '.procheck/runs/scaffolding/run-v/run.json': JSON.stringify(run),
  });
  await app.restart();
  const { overview, scaffolding } = ui;
  await overview.open(PROJECT_ID);
  await scaffolding.open();

  await expect(scaffolding.panel('verify')).toBeVisible();
  await expect(scaffolding.buildStatus).toHaveText('Done');
  await expect(app.page.getByTestId('verify-row')).toHaveCount(1);
  await expect(app.page.getByTestId('verify-row-result')).toHaveText('Pass');
  await expect(app.page.getByTestId('verify-row-evidence')).toHaveText('guide.md');

  await app.page.getByTestId('build-finish').click();
  const handoff = app.page.getByTestId('scaffolding-handoff');
  await expect(handoff).toBeVisible();
  await expect(app.page.getByTestId('scaffolding-handoff-merge')).toContainText('scaffold/initial');
  await expect(app.page.getByTestId('scaffolding-handoff-commit')).toHaveText(/docs: add the guide/);
  await expect(app.page.getByTestId('build-finish')).toHaveCount(0);
  await expect(scaffolding.stage('verify')).toHaveClass(/is-done/);

  expect(existsSync(worktree)).toBe(false);
  expect(git(repository, 'branch', '--list', 'scaffold/initial')).toContain('scaffold/initial');
  const state = readJson<{ stage: string; handoff: { commits: { subject: string }[] } | null }>(path.join(dir, '.procheck', 'scaffolding.json'));
  expect(state.stage).toBe('done');
  expect(state.handoff?.commits.map((c) => c.subject)).toEqual(['docs: add the guide']);
});
