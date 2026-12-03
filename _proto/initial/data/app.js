/* Initial phase app data: projects, their lifecycle state and seeded chats.
   Initial phase states: saigon-tms = just started (empty states), viethealth = mid-phase (scoping, review, blocking questions). */
PC.app({
  id: 'initial',
  home: 'initial',
  defaultProject: 'viethealth',
  projects: [
    { id: 'saigon-tms', name: 'Saigon Logistics TMS', short: 'SL', client: 'Saigon Logistics Co.', phase: 'initial', progress: { initial: 10, release: 0, sdlc: 0 }, color: '#B0154F', updated: '3 days ago', dir: 'C:\\Users\\me\\Documents\\saigon-tms', repo: null, artifacts: 3, tasks: 0 },
    { id: 'viethealth', name: 'VietHealth Telemedicine', short: 'VH', client: 'VietHealth Clinics', phase: 'initial', progress: { initial: 55, release: 0, sdlc: 0 }, color: '#00796B', updated: 'Yesterday', dir: 'D:\\Projects\\viethealth', repo: null, artifacts: 0, tasks: 0 },
  ],
  chats: {
    '__general': [['g1', 'Tauri vs Electron for a desktop app', 'claude', '2026-11-23T10:05'], ['g2', 'Viết email follow-up sau buổi demo', 'claude', '2026-11-22T17:40'], ['g3', 'Regex for Vietnamese phone numbers', 'codex', '2026-11-20T14:15'], ['g4', 'PERT vs T-shirt sizing', 'claude', '2026-11-12T09:30', true]],
    'saigon-tms': [['sg1', 'Kick-off prep', 'claude', '2026-11-23T09:05'], ['sg2', 'RFP summary', 'claude', '2026-11-21T14:30']],
    'viethealth': [['vh1', 'Rà soát BRD v1 — kê đơn điện tử & HIS', 'claude', '2026-11-23T08:50'], ['vh2', 'Questions for IT security session', 'claude', '2026-11-21T16:10'], ['vh3', 'Scope options', 'claude', '2026-11-20T10:00']],
  },
  states: {
    'saigon-tms': {
      label: { en: 'Initial · just started', vi: 'Khởi tạo · mới bắt đầu' },
      initial: {
        status: 'in_progress', step: 'discovery', // discovery|requirements|scope|estimation|signoff
        steps: { discovery: 'in_progress', requirements: 'not_started', scope: 'not_started', estimation: 'not_started', signoff: 'not_started' },
        meetings: [{ id: 'm1', title: 'Intro call with Ops Director', date: '2026-11-19', kind: 'transcript', insights: false }],
        sources: ['RFP – Transport Management System.pdf', 'Current dispatch process.xlsx'],
        questions: { total: 0, open: 0, blocking: 0 },
        requirements: 0,
        artifacts: [], // none generated yet
        next: { en: 'Extract insights from the intro call and draft discovery questions.', vi: 'Trích ý chính từ buổi intro call và soạn câu hỏi discovery.' },
      },
      scaffolding: { status: 'locked', gate: { en: 'Requires signed SOW (Initial phase)', vi: 'Cần SOW đã ký (giai đoạn Khởi tạo)' } },
      sdlc: { status: 'locked', gate: { en: 'Requires completed Scaffolding', vi: 'Cần hoàn tất Scaffolding' } },
      counts: { artifacts: 3, tasks: 0, runs: 0 },
      greet: { en: 'This project has 2 source documents and 1 meeting transcript. Want me to extract the key points from the intro call and draft discovery questions?', vi: 'Dự án có 2 tài liệu nguồn và 1 transcript cuộc họp. Bạn có muốn mình trích ý chính buổi intro call và soạn câu hỏi discovery không?' },
    },
    'viethealth': {
      label: { en: 'Initial · scoping', vi: 'Khởi tạo · đang chốt scope' },
      initial: {
        status: 'in_progress', step: 'scope',
        steps: { discovery: 'done', requirements: 'in_review', scope: 'in_progress', estimation: 'not_started', signoff: 'not_started' },
        meetings: [
          { id: 'm1', title: 'Kickoff', date: '2026-10-28', kind: 'transcript', insights: true },
          { id: 'm2', title: 'Clinical workflow workshop', date: '2026-11-04', kind: 'recording', insights: true },
          { id: 'm3', title: 'IT security & compliance session', date: '2026-11-18', kind: 'notes', insights: false },
        ],
        sources: ['Clinic operations overview.pdf', 'Patient journey map.png', 'Current HIS integration spec.docx'],
        questions: { total: 9, open: 5, blocking: 2 }, // blocking: e-prescription legal scope; HIS integration ownership
        requirements: 31,
        artifacts: [
          { id: 'meeting-notes', status: 'approved', version: 'v3' },
          { id: 'brd', status: 'in_review', version: 'v1' },
          { id: 'scope', status: 'draft', version: 'v1' },
          { id: 'estimation', status: 'not_started' },
          { id: 'sow', status: 'not_started' },
        ],
        next: { en: 'Resolve 2 blocking questions before freezing scope (e-prescription legality, HIS integration ownership).', vi: 'Giải quyết 2 câu hỏi blocking trước khi chốt scope (pháp lý kê đơn điện tử, trách nhiệm tích hợp HIS).' },
      },
      scaffolding: { status: 'locked', gate: { en: 'Requires signed SOW (Initial phase)', vi: 'Cần SOW đã ký (giai đoạn Khởi tạo)' } },
      sdlc: { status: 'locked', gate: { en: 'Requires completed Scaffolding', vi: 'Cần hoàn tất Scaffolding' } },
      counts: { artifacts: 6, tasks: 0, runs: 0 },
      greet: { en: 'BRD v1 is in review and scope is being drafted. 2 blocking questions are still open — shall I prepare them for the next client call?', vi: 'BRD v1 đang review và scope đang soạn. Còn 2 câu hỏi blocking — mình chuẩn bị chúng cho buổi gọi khách hàng tiếp theo nhé?' },
    },
  },
});
