/* Development phase app data: projects, their lifecycle state and seeded chats.
   Development states: mekong = just started (Scaffolding merged, 16 features queued from the SOW, none started),
   lotus-pay = 7 features in flight in parallel worktrees, one at every stage (design → implement → verify → gateway → PR & review → dev test). */
PC.app({
  id: 'development',
  home: 'development',
  defaultProject: 'lotus-pay',
  projects: [
    { id: 'mekong', name: 'Mekong Retail — Omnichannel', short: 'MR', client: 'Mekong Retail JSC', phase: 'sdlc', progress: { initial: 100, release: 100, sdlc: 4 }, color: '#5B2BC4', updated: '20 min ago', dir: 'D:\\Projects\\mekong-omni', repo: 'D:\\src\\mekong-omni', artifacts: 14, tasks: 16 },
    { id: 'lotus-pay', name: 'Lotus Pay — Merchant Portal', short: 'LP', client: 'Lotus Financial Group', phase: 'sdlc', progress: { initial: 100, release: 100, sdlc: 42 }, color: '#245DB3', updated: '12 min ago', dir: 'D:\\Projects\\lotus-pay', repo: 'D:\\Projects\\lotus-pay\\repository', artifacts: 19, tasks: 34 },
  ],
  chats: {
    '__general': [['g1', 'Tauri vs Electron for a desktop app', 'claude', '2026-11-23T10:05'], ['g2', 'Viết email follow-up sau buổi demo', 'claude', '2026-11-22T17:40'], ['g3', 'Regex for Vietnamese phone numbers', 'codex', '2026-11-20T14:15'], ['g4', 'PERT vs T-shirt sizing', 'claude', '2026-11-12T09:30', true]],
    'mekong': [['mk1', 'Which features to start first from the SOW', 'claude', '2026-12-01T09:10'], ['mk2', 'Run MR-104 and MR-108 in parallel?', 'claude', '2026-11-30T16:20'], ['mk3', 'Scaffolding hand-off notes', 'claude', '2026-11-28T11:00']],
    'lotus-pay': [['s1', 'Review PR #318 · LP-142 KYC upload', 'claude', '2026-11-23T09:12'], ['s2', 'ADR-011 · Secrets management', 'claude', '2026-11-23T08:30'], ['s3', 'Design LP-158 · Refund API', 'codex', '2026-11-22T16:20'], ['s4', 'How many features can run in parallel?', 'claude', '2026-11-22T10:05'], ['s5', 'Why did LP-151 fail the gateway?', 'claude', '2026-11-21T14:10'], ['s6', 'Soạn change request CR-02', 'claude', '2026-11-16T15:30', true]],
  },
  states: {
    'mekong': {
      label: { en: 'Development · ready to start', vi: 'Phát triển · sẵn sàng bắt đầu' },
      initial: { status: 'done', completedOn: '2026-10-10', artifacts: 'all_approved' },
      scaffolding: { status: 'done', completedOn: '2026-11-28' },
      sdlc: {
        status: 'in_progress', features: { total: 16, done: 0, inflight: 0, queued: 16 },
        runs: { running: 0, review: 0, failed: 0 },
      },
      counts: { artifacts: 14, tasks: 16, features: 0, runs: 0 },
      greet: { en: 'Scaffolding is merged and 16 features from the SOW are queued. You can run up to 4 in parallel, each in its own worktree. Shall I start MR-104 (product catalogue API) and MR-108 (OrderPlaced event) first? They do not touch the same services.', vi: 'Scaffolding đã merge và 16 feature từ SOW đang chờ. Bạn có thể chạy song song tối đa 4 feature, mỗi feature một worktree. Mình bắt đầu MR-104 (API danh mục sản phẩm) và MR-108 (sự kiện OrderPlaced) trước nhé? Hai feature này không đụng cùng service.' },
    },
    'lotus-pay': {
      label: { en: 'Development · 7 features in flight', vi: 'Phát triển · 7 feature đang chạy' },
      initial: { status: 'done', completedOn: '2026-08-29', artifacts: 'all_approved' },
      scaffolding: { status: 'done', completedOn: '2026-10-02' },
      sdlc: {
        status: 'in_progress', features: { total: 16, done: 3, inflight: 7, queued: 6 },
        runs: { running: 1, review: 4, failed: 2 },
      },
      counts: { artifacts: 19, tasks: 34, features: 7, runs: 7 },
      greet: { en: '7 features are in flight. 4 need you: answer LP-161, approve the LP-158 design, a permission request in LP-155 and the review of PR #318 (LP-142). LP-151 failed the gateway on coverage.', vi: '7 feature đang chạy. 4 việc cần bạn: trả lời LP-161, duyệt thiết kế LP-158, một yêu cầu xin quyền ở LP-155 và review PR #318 (LP-142). LP-151 không qua gateway vì độ phủ test.' },
    },
  },
});
