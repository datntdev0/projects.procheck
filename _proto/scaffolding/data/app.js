/* Scaffolding phase app data: projects, their lifecycle state and seeded chats.
   Scaffolding states: red-river = not started (Initial skipped, no repository),
   mekong = in progress (brownfield repo, agents building). */
PC.app({
  id: 'scaffolding',
  home: 'scaffolding',
  defaultProject: 'mekong',
  projects: [
    { id: 'red-river', name: 'Red River Edu — Learning Portal', short: 'RE', client: 'Red River Education JSC', phase: 'release', progress: { initial: 0, release: 0, sdlc: 0 }, color: '#B45309', updated: '1 h ago', dir: 'D:\\Projects\\red-river-edu', repo: null, artifacts: 0, tasks: 0 },
    { id: 'mekong', name: 'Mekong Retail — Omnichannel', short: 'MR', client: 'Mekong Retail JSC', phase: 'release', progress: { initial: 100, release: 64, sdlc: 0 }, color: '#5B2BC4', updated: '2 h ago', dir: 'D:\\Projects\\mekong-omni', repo: 'D:\\src\\mekong-omni', artifacts: 12, tasks: 0 },
  ],
  chats: {
    '__general': [['g1', 'Tauri vs Electron for a desktop app', 'claude', '2026-11-23T10:05'], ['g2', 'Viết email follow-up sau buổi demo', 'claude', '2026-11-22T17:40'], ['g3', 'Regex for Vietnamese phone numbers', 'codex', '2026-11-20T14:15'], ['g4', 'PERT vs T-shirt sizing', 'claude', '2026-11-12T09:30', true]],
    'red-river': [['rr1', 'Tech stack options for the learning portal', 'claude', '2026-11-23T08:40'], ['rr2', 'What is in the client RFP?', 'claude', '2026-11-22T16:00']],
    'mekong': [['mk1', 'ADR-004 · Event bus discussion', 'claude', '2026-11-23T10:20'], ['mk3', 'CI/CD pipeline plan', 'claude', '2026-11-22T15:00'], ['mk2', 'Brownfield repo analysis', 'claude', '2026-11-20T09:30']],
  },
  states: {
    'red-river': {
      label: { en: 'Scaffolding · not started', vi: 'Scaffolding · chưa bắt đầu' },
      initial: { status: 'skipped', skippedOn: '2026-11-22' },
      scaffolding: {
        status: 'not_started', repo: null, architecture: [],
        steps: { structure: 'pending', skeleton: 'pending', iac: 'pending', cicd: 'pending', devcontainer: 'pending', linttest: 'pending' },
      },
      sdlc: { status: 'locked', gate: { en: 'Requires completed Scaffolding (0 of 6 steps)', vi: 'Cần hoàn tất Scaffolding (0/6 bước)' } },
      counts: { artifacts: 0, tasks: 0, runs: 0 },
      greet: { en: 'This project started at Scaffolding, so there is no BRD or SOW — only the 4 client documents you added. There is no repository yet: shall I create one in the project folder and draft the architecture from the RFP?', vi: 'Dự án bắt đầu từ Scaffolding nên không có BRD hay SOW — chỉ có 4 tài liệu khách hàng bạn đã thêm. Chưa có repository: mình tạo repository trong thư mục dự án và soạn kiến trúc từ RFP nhé?' },
    },
    'mekong': {
      label: { en: 'Scaffolding · agent running', vi: 'Scaffolding · agent đang chạy' },
      initial: { status: 'done', completedOn: '2026-10-10', artifacts: 'all_approved' },
      scaffolding: {
        status: 'in_progress',
        repo: { path: 'D:\\src\\mekong-omni', kind: 'existing', stack: ['Java 21', 'Spring Boot', 'React 18', 'PostgreSQL', 'Azure DevOps'], branch: 'main', dirty: false },
        architecture: [
          { id: 'c4', status: 'approved' }, { id: 'adr-001', status: 'approved' }, { id: 'adr-002', status: 'approved' }, { id: 'adr-003', status: 'approved' },
          { id: 'adr-004', title: 'Event bus: Azure Service Bus vs Kafka', status: 'awaiting_approval' },
        ],
        steps: { structure: 'done', skeleton: 'done', iac: 'done', cicd: 'running', devcontainer: 'pending', linttest: 'pending' },
        run: { id: 'SC-04', step: 'cicd', progress: 60, agent: 'claude', branch: 'scaffold/ci-pipelines', startedMin: 7 },
      },
      sdlc: { status: 'locked', gate: { en: 'Requires completed Scaffolding (3 of 6 steps left)', vi: 'Cần hoàn tất Scaffolding (còn 3/6 bước)' } },
      counts: { artifacts: 12, tasks: 0, runs: 1 },
      greet: { en: 'The master agent is on Task 4 of 6 (CI/CD pipelines) with 3 subagents. st4-3 is waiting for your approval to run az pipelines validate.', vi: 'Agent master đang ở Task 4/6 (pipeline CI/CD) với 3 subagent. st4-3 đang chờ bạn cho phép chạy az pipelines validate.' },
    },
  },
});
