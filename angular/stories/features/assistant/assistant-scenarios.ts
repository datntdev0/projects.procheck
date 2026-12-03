import type { DemoScenario, DemoStep } from './assistant-demo.model';

const READ_ROUTES: DemoStep = {
  kind: 'tool',
  tool: 'Read',
  target: 'src/server/routes.ts',
  output: "import { Router } from 'express';\nimport { invoices } from './invoices';\n\nexport const routes = Router();\nroutes.use('/api/invoices', invoices);",
};

const GREP_HEALTH: DemoStep = {
  kind: 'tool',
  tool: 'Grep',
  target: 'health|readiness',
  output: 'No matches in 42 files.',
};

const ASK_PATH: DemoStep = {
  kind: 'question',
  header: 'Route',
  question: 'Where should the health check live?',
  options: [
    { label: '/health', description: 'Outside the API prefix, what most load balancers probe by default.' },
    { label: '/api/health', description: 'Next to the other API routes, behind the same middleware.' },
  ],
};

const EDIT_ROUTES: DemoStep = {
  kind: 'tool',
  tool: 'Edit',
  target: 'src/server/routes.ts',
  note: 'Edits inside the project are allowed',
  output: " export const routes = Router();\n+routes.get('/health', (_req, res) => res.json({ status: 'ok' }));\n routes.use('/api/invoices', invoices);",
};

const RUN_TESTS: DemoStep = {
  kind: 'permission',
  tool: 'Bash',
  target: 'pnpm test --filter server',
  output: '✓ routes › GET /health returns ok (12 ms)\n✓ invoices › lists invoices (48 ms)\n\nTests: 2 passed, 2 total',
  denied: [{ kind: 'text', text: "Understood, I won't run the tests. The route is in place; run `pnpm test --filter server` when you're ready." }],
};

export const HEALTH_CHECK: DemoScenario = {
  agent: 'claude',
  model: 'claude-sonnet-5-5',
  scope: 'Billing Portal',
  title: 'Add a health check endpoint',
  prompt: 'Add a health check endpoint to the server and make sure the tests still pass.',
  steps: [
    { kind: 'text', text: "I'll look at how the server registers its routes first." },
    READ_ROUTES,
    GREP_HEALTH,
    { kind: 'text', text: 'There is no health route yet. One decision before I add it:' },
    ASK_PATH,
    EDIT_ROUTES,
    { kind: 'text', text: 'Route added. Now I need to run the server tests.' },
    RUN_TESTS,
    { kind: 'text', text: 'Done:\n\n- `GET /health` returns `{ "status": "ok" }`\n- Server tests pass (2/2)' },
  ],
};

export const STREAMING: DemoScenario = {
  agent: 'claude',
  model: 'claude-sonnet-5-5',
  scope: null,
  title: 'Explain idempotency keys',
  prompt: 'Explain idempotency keys in payment APIs in a few lines.',
  steps: [
    {
      kind: 'text',
      text:
        'An **idempotency key** is a unique value the client sends with a request that changes state, such as a charge.\n\n' +
        '1. The server stores the key with the first response.\n' +
        '2. A retry with the same key returns that stored response instead of charging again.\n' +
        '3. Keys expire after a window, usually 24 hours.\n\n' +
        'This makes retries after a timeout safe: the client cannot tell whether the first call succeeded, and it does not need to.',
    },
  ],
};

export const TOOL_ACTIVITY: DemoScenario = {
  ...HEALTH_CHECK,
  title: 'Where are invoices totalled?',
  prompt: 'Where are invoice totals calculated?',
  steps: [
    { kind: 'text', text: 'Let me find where totals are computed.' },
    { kind: 'tool', tool: 'Glob', target: 'src/**/invoice*.ts', output: 'src/server/invoices.ts\nsrc/server/invoice-total.ts\nsrc/web/invoice-list.ts' },
    { kind: 'tool', tool: 'Grep', target: 'total', output: 'src/server/invoice-total.ts:8  export function total(lines: Line[]): Money {\nsrc/web/invoice-list.ts:31  {{ invoice.total | money }}' },
    { kind: 'tool', tool: 'Read', target: 'src/server/invoice-total.ts', output: 'export function total(lines: Line[]): Money {\n  return lines.reduce((sum, l) => sum.add(l.price.times(l.qty)), Money.zero());\n}' },
    { kind: 'text', text: 'Totals are calculated on the server in `total()` (`src/server/invoice-total.ts:8`), by summing `price × qty` per line. The web app only formats the value.' },
  ],
};

export const PERMISSION: DemoScenario = {
  ...HEALTH_CHECK,
  title: 'Run the server tests',
  prompt: 'Run the server tests.',
  steps: [RUN_TESTS, { kind: 'text', text: 'All server tests pass (2/2).' }],
};

export const QUESTION: DemoScenario = {
  ...HEALTH_CHECK,
  steps: [ASK_PATH, { kind: 'text', text: "Got it, I'll add the route there." }],
};

export const INTERRUPT: DemoScenario = {
  ...STREAMING,
  title: 'Compare payment providers',
  prompt: 'Write a detailed comparison of three payment providers for our billing portal.',
  steps: [
    {
      kind: 'text',
      text:
        "Here's a comparison across fees, payout speed, dispute handling and API quality.\n\n" +
        '## Fees\n\nAll three charge a percentage plus a fixed fee per transaction. The percentage differs most for international cards, where the gap between the cheapest and the most expensive provider is close to a full point. ' +
        'Volume discounts start at different thresholds, so the cheapest option depends on your monthly volume.\n\n' +
        '## Payout speed\n\nStandard payouts take two business days for two of the providers and next day for the third. Instant payouts cost extra everywhere. ' +
        'For a billing portal, payout speed matters less than reconciliation: look at how each provider groups transactions in a payout report.\n\n' +
        '## Disputes\n\nDispute fees are flat, but the evidence workflow differs a lot. One provider lets you upload evidence through the API, the others only through the dashboard.',
    },
  ],
  followUp: [{ kind: 'text', text: 'Short version: pick on **international card fees** and **API-based dispute evidence**. Fees decide cost, evidence upload decides how much manual work disputes take.' }],
};

export const CODEX_APPROVAL: DemoScenario = {
  ...PERMISSION,
  agent: 'codex',
  model: 'gpt-6-luna',
};
