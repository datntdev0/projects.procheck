/* Development orchestration data per project: features developed in parallel, each in its own git worktree.
   Flow of a feature (stage ids): design → implement → verify → gateway → review (PR & Review) → devtest (Dev Test) → done.
   'queued' = not started (no worktree yet).
   status: running · needs (waiting for you) · failed · waiting (blocked on something else) · paused · done.
   Optional fields: agents (live agents in its worktree), needs (requests waiting for you), progress ({ done, total } plan tasks),
   note ({ en, vi } one-line state), attempt, pr ({ n, st: open | merged }), gate ({ passed, total }), checks ({ passed, total } in Verify), started (ISO date), slug (branch).
   Console fields: today (ISO date of the prototype clock), devEnv.last ({ en, vi } last deploy), item.ask (what the user is asked:
   { kind: 'question', options: [{ en, vi }] } | { kind: 'approve' } | { kind: 'permission', agent, cmd } | { kind: 'fix' } | { kind: 'review' } | { kind: 'signoff' }). */
PC.data.features = {
  'lotus-pay': {
    prefix: 'LP', nextId: 179, nextPr: 319, base: 'develop', today: '2026-11-24',
    limits: { features: 8, agents: 16 },
    devEnv: { name: 'dev', url: 'https://dev.lotuspay.vn', deploy: 'GitHub Actions · deploy-dev.yml', last: { en: 'Last deploy 2 h ago · develop@a41c9e2', vi: 'Deploy gần nhất 2 giờ trước · develop@a41c9e2' } },
    release: { name: 'Release 1.3', due: '2026-12-12', goal: { en: 'Merchant onboarding, refunds and settlement reporting', vi: 'Onboarding merchant, hoàn tiền và báo cáo đối soát' } },
    artifacts: ['Spec · KYC onboarding', 'API · Settlement reports', 'API · Webhooks v2', 'API · Refunds', 'ADR-009 · Audit trail', 'ADR-011 · Secrets management', 'Spec · Admin security', 'UI spec · Dashboard', 'Spec · Disputes', 'API · Public API guidelines'],
    items: [
      { id: 'LP-161', ask: { kind: 'question', options: [{ en: '24 hours', vi: '24 giờ' }, { en: '7 days', vi: '7 ngày' }] }, title: 'Merchant API key rotation', type: 'feature', pri: 'medium', labels: ['security', 'api'], art: 'ADR-011 · Secrets management', stage: 'design', status: 'needs', agents: 1, needs: 1, cli: 'claude', slug: 'api-key-rotation', started: '2026-11-23',
        note: { en: 'The master asks: keep old keys valid for 24 h or 7 days?', vi: 'Master hỏi: giữ khoá cũ hiệu lực 24 giờ hay 7 ngày?' } },
      { id: 'LP-158', ask: { kind: 'approve' }, title: 'Refund API: partial and full refunds', type: 'feature', pri: 'urgent', labels: ['payments', 'api'], art: 'API · Refunds', stage: 'design', status: 'needs', agents: 0, needs: 1, cli: 'claude', slug: 'refund-api', started: '2026-11-22',
        note: { en: 'Design v1 is ready for your approval', vi: 'Thiết kế v1 đã sẵn sàng chờ bạn duyệt' } },
      { id: 'LP-155', ask: { kind: 'permission', agent: 'sub2-2', cmd: 'pnpm db:migrate' }, title: 'Rate limiting on public API', type: 'feature', pri: 'high', labels: ['api', 'security'], art: 'API · Public API guidelines', stage: 'implement', status: 'needs', agents: 3, needs: 1, progress: { done: 1, total: 3 }, cli: 'claude', slug: 'public-api-rate-limiting', started: '2026-11-23',
        note: { en: 'sub2-2 asks to run a database migration', vi: 'sub2-2 xin chạy migration cơ sở dữ liệu' } },
      { id: 'LP-159', title: 'Fix pagination off-by-one on transactions list', type: 'bug', pri: 'medium', labels: ['transactions'], stage: 'verify', status: 'failed', agents: 0, attempt: 1, checks: { passed: 3, total: 5 }, cli: 'codex', slug: 'fix-pagination-offset', started: '2026-11-21',
        note: { en: '2 of 5 checks failed: last page shows a wrong row count', vi: '2/5 kiểm tra lỗi: trang cuối sai số dòng' } },
      { id: 'LP-151', ask: { kind: 'fix' }, title: 'Settlement report export (CSV and XLSX)', type: 'feature', pri: 'medium', labels: ['reports', 'settlement'], art: 'API · Settlement reports', stage: 'gateway', status: 'failed', agents: 0, gate: { passed: 5, total: 7 }, cli: 'codex', slug: 'settlement-report-export', started: '2026-11-19',
        note: { en: 'Gate failed: coverage 71% < 80% on new code, 1 high SAST finding', vi: 'Cổng lỗi: độ phủ code mới 71% < 80%, 1 lỗi SAST mức cao' } },
      { id: 'LP-142', ask: { kind: 'review' }, title: 'Merchant KYC document upload', type: 'feature', pri: 'high', labels: ['kyc', 'onboarding'], art: 'Spec · KYC onboarding', stage: 'review', status: 'needs', agents: 0, needs: 1, pr: { n: 318, st: 'open' }, cli: 'claude', slug: 'merchant-kyc-upload', started: '2026-11-18',
        note: { en: 'PR #318 waiting for your review · gate passed', vi: 'PR #318 đang chờ bạn review · đã qua cổng' } },
      { id: 'LP-144', title: 'Fix timezone offset in payout dates', type: 'bug', pri: 'high', labels: ['payouts'], stage: 'devtest', status: 'running', agents: 1, pr: { n: 316, st: 'merged' }, cli: 'codex', slug: 'fix-payout-timezone', started: '2026-11-17',
        note: { en: 'Deployed to dev · smoke tests running on dev.lotuspay.vn', vi: 'Đã deploy lên dev · đang chạy smoke test trên dev.lotuspay.vn' } },
      { id: 'LP-138', title: 'Merchant login with corporate SSO', type: 'feature', pri: 'high', labels: ['auth', 'sso'], art: 'Spec · Admin security', stage: 'done', status: 'done', pr: { n: 312, st: 'merged' }, cli: 'claude', slug: 'merchant-sso', started: '2026-11-10' },
      { id: 'LP-140', title: 'Transactions list with server-side pagination', type: 'feature', pri: 'medium', labels: ['transactions', 'ui'], stage: 'done', status: 'done', pr: { n: 309, st: 'merged' }, cli: 'claude', slug: 'transactions-pagination', started: '2026-11-06' },
      { id: 'LP-136', title: 'Set up Playwright e2e harness', type: 'chore', pri: 'medium', labels: ['testing', 'ci'], stage: 'done', status: 'done', pr: { n: 305, st: 'merged' }, cli: 'codex', slug: 'playwright-harness', started: '2026-11-03' },
      { id: 'LP-163', title: '2FA (TOTP) for merchant admins', type: 'feature', pri: 'urgent', labels: ['security', 'auth'], art: 'Spec · Admin security', stage: 'queued' },
      { id: 'LP-160', title: 'Webhook delivery retries with exponential backoff', type: 'feature', pri: 'high', labels: ['webhooks', 'reliability'], art: 'API · Webhooks v2', stage: 'queued' },
      { id: 'LP-165', title: 'Fix currency rounding in settlement totals', type: 'bug', pri: 'high', labels: ['settlement', 'finance'], stage: 'queued' },
      { id: 'LP-173', title: 'Audit log for merchant admin actions', type: 'feature', pri: 'high', labels: ['audit', 'compliance'], art: 'ADR-009 · Audit trail', stage: 'queued' },
      { id: 'LP-171', title: 'Dashboard revenue charts', type: 'feature', pri: 'medium', labels: ['dashboard', 'ui'], art: 'UI spec · Dashboard', stage: 'queued' },
      { id: 'LP-178', title: 'Chargeback dispute workflow', type: 'feature', pri: 'medium', labels: ['disputes', 'api'], art: 'Spec · Disputes', stage: 'queued' },
    ],
  },
  'mekong': {
    prefix: 'MR', nextId: 117, nextPr: 42, base: 'develop', today: '2026-12-02',
    limits: { features: 4, agents: 10 },
    devEnv: { name: 'dev', url: 'https://dev.mekongretail.vn', deploy: 'Azure Pipelines · cd-dev', last: { en: 'Last deploy 3 days ago · scaffolding merge', vi: 'Deploy gần nhất 3 ngày trước · merge scaffolding' } },
    release: { name: 'Release 1.0 (MVP)', due: '2027-01-15', goal: { en: 'Browse the catalogue and place an order end to end', vi: 'Xem danh mục và đặt hàng xuyên suốt' } },
    artifacts: ['SOW · Omnichannel v1.0', 'BRD v2 · Ordering', 'Architecture overview', 'ADR-004 · Event bus (Service Bus)', 'API · Catalogue', 'API · Orders', 'UI spec · Storefront'],
    items: [
      { id: 'MR-104', title: 'Product catalogue API with search and filters', type: 'feature', pri: 'urgent', labels: ['catalogue', 'api'], art: 'API · Catalogue', stage: 'queued' },
      { id: 'MR-107', title: 'Checkout with VNPay and COD', type: 'feature', pri: 'urgent', labels: ['orders', 'payments'], art: 'API · Orders', stage: 'queued' },
      { id: 'MR-105', title: 'Storefront product listing and detail pages', type: 'feature', pri: 'high', labels: ['catalogue', 'ui'], art: 'UI spec · Storefront', stage: 'queued' },
      { id: 'MR-106', title: 'Shopping cart service', type: 'feature', pri: 'high', labels: ['orders', 'api'], art: 'API · Orders', stage: 'queued' },
      { id: 'MR-108', title: 'Publish OrderPlaced to Service Bus', type: 'feature', pri: 'high', labels: ['orders', 'events'], art: 'ADR-004 · Event bus (Service Bus)', stage: 'queued' },
      { id: 'MR-109', title: 'Fix stock count drift in the legacy inventory job', type: 'bug', pri: 'high', labels: ['inventory'], stage: 'queued' },
      { id: 'MR-103', title: 'Promotion engine: vouchers and bundles', type: 'feature', pri: 'high', labels: ['pricing'], art: 'SOW · Omnichannel v1.0', stage: 'queued' },
      { id: 'MR-101', title: 'Loyalty points earn and burn', type: 'feature', pri: 'medium', labels: ['loyalty'], art: 'BRD v2 · Ordering', stage: 'queued' },
      { id: 'MR-102', title: 'Store pickup (click and collect)', type: 'feature', pri: 'medium', labels: ['fulfilment', 'stores'], art: 'BRD v2 · Ordering', stage: 'queued' },
      { id: 'MR-110', title: 'POS sync for in-store stock', type: 'feature', pri: 'medium', labels: ['inventory', 'stores'], art: 'ADR-004 · Event bus (Service Bus)', stage: 'queued' },
      { id: 'MR-112', title: 'Order status notifications (SMS, Zalo)', type: 'feature', pri: 'medium', labels: ['notifications'], art: 'BRD v2 · Ordering', stage: 'queued' },
      { id: 'MR-114', title: 'Returns and refunds', type: 'feature', pri: 'medium', labels: ['orders', 'payments'], art: 'API · Orders', stage: 'queued' },
      { id: 'MR-111', title: 'Customer reviews and ratings', type: 'feature', pri: 'low', labels: ['catalogue', 'ui'], stage: 'queued' },
      { id: 'MR-113', title: 'Admin: product import from Excel', type: 'feature', pri: 'low', labels: ['catalogue', 'admin'], stage: 'queued' },
      { id: 'MR-115', title: 'Load test checkout at 500 orders per minute', type: 'chore', pri: 'medium', labels: ['performance'], stage: 'queued' },
      { id: 'MR-116', title: 'Remove the legacy jQuery storefront pages', type: 'chore', pri: 'low', labels: ['tech-debt'], stage: 'queued' },
    ],
  },
};
