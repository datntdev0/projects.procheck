(function () {
  const L = (en, vi) => ({ en, vi });

  PC.data.overview = {
    'red-river': {
      work: [
        { id: 'SC-01', ic: 'folder-plus', tone: 'todo', title: L('Connect or create the repository', 'Kết nối hoặc tạo repository'), sub: L('Greenfield · nothing to analyse, Procheck initialises git', 'Xây mới · không có mã để phân tích, Procheck khởi tạo git'), badge: ['outline', 'ws.b.todo'], to: 'scaffolding/plan' },
        { id: 'C4', ic: 'network', tone: 'todo', title: L('Draft the solution architecture', 'Soạn kiến trúc giải pháp'), sub: L('C4 and ADRs from the RFP and the requirements draft', 'C4 và ADR từ RFP và bản nháp yêu cầu'), badge: ['outline', 'ws.b.todo'], to: 'scaffolding/design' },
        { id: 'ADR', ic: 'layers', tone: 'todo', title: L('Decide the tech stack and hosting', 'Chốt công nghệ và nơi lưu trữ'), sub: L('Vietnam-hosted, 5,000 concurrent students, mobile-first', 'Lưu tại Việt Nam, 5.000 học sinh đồng thời, ưu tiên mobile'), badge: ['outline', 'ws.b.todo'], to: 'scaffolding/design' },
      ],
      arts: [],
      artsEmpty: { t: L('No artifacts yet', 'Chưa có tài liệu nào'), d: L('The Initial phase was skipped, so there is no BRD, scope or SOW. The first artifacts are the C4 architecture and ADRs drafted in Scaffolding.', 'Giai đoạn Khởi tạo đã được bỏ qua nên không có BRD, phạm vi hay SOW. Tài liệu đầu tiên sẽ là kiến trúc C4 và các ADR soạn trong Scaffolding.'), cta: L('Draft architecture', 'Soạn kiến trúc'), to: 'scaffolding/design' },
      sources: ['RFP – Red River Learning Portal.pdf', 'Functional requirements (client draft).docx', 'Centre operations handbook.docx', 'Class schedule & enrolment 2026.xlsx'],
      decisions: [
        { date: '2026-11-22', t: L('Start at Scaffolding and skip the Initial phase', 'Bắt đầu từ Scaffolding và bỏ qua giai đoạn Khởi tạo'), note: L('Project setup', 'Thiết lập dự án'), to: 'project-settings', chip: 'procheck.json' },
        { date: '2026-11-20', t: L('Greenfield build: new repository, stack decided as ADRs', 'Xây mới: repository mới, công nghệ chốt bằng ADR'), note: L('Client RFP', 'RFP của khách hàng'), to: 'sources', chip: 'RFP' },
      ],
      risks: [
        { sev: 'high', t: L('Requirements exist only as the client draft; there is no approved BRD or scope', 'Yêu cầu chỉ có trong bản nháp của khách hàng; không có BRD hay phạm vi đã duyệt'), mit: L('Confirm the key flows with the client while the architecture is reviewed', 'Xác nhận các luồng chính với khách hàng trong lúc review kiến trúc') },
        { sev: 'high', t: L('Evening peak of 5,000 concurrent students in live classes (RFP §4)', 'Cao điểm buổi tối 5.000 học sinh đồng thời trong lớp trực tuyến (RFP §4)'), mit: L('Pick a managed video provider and load test it during Scaffolding', 'Chọn nhà cung cấp video được quản lý và kiểm thử tải trong Scaffolding') },
        { sev: 'med', t: L('Tech stack and hosting are still open', 'Công nghệ và nơi lưu trữ vẫn chưa chốt'), mit: L('Record them as ADRs before the skeleton step', 'Ghi thành ADR trước bước dựng khung mã') },
      ],
      phase: { release: { next: L('Connect or create the repository, then draft the architecture (C4 and ADRs).', 'Kết nối hoặc tạo repository, rồi soạn kiến trúc (C4 và ADR).') } },
      suggest: [['Summarise the requirements in the RFP', 'Draft the C4 context diagram', 'Should I create a new repository or use an empty folder?'], ['Công nghệ nào phù hợp với NFR của dự án?', 'Soạn sơ đồ C4 mức context', 'Nên tạo repository mới hay dùng thư mục trống?']],
    },
    'mekong': {
    archTitles: {
      c4: L('Solution architecture (C4)', 'Kiến trúc giải pháp (C4)'),
      'adr-001': L('ADR-001 · Evolve the existing Spring Boot monolith', 'ADR-001 · Phát triển tiếp monolith Spring Boot hiện có'),
      'adr-002': L('ADR-002 · PostgreSQL 16 as system of record', 'ADR-002 · PostgreSQL 16 là nguồn dữ liệu chính'),
      'adr-003': L('ADR-003 · Azure DevOps pipelines with promotion', 'ADR-003 · Pipeline Azure DevOps với promote môi trường'),
    },
    phase: { release: { next: L('Approve ADR-004; the agent then continues with the dev container and lint/test config.', 'Duyệt ADR-004; sau đó agent tiếp tục với dev container và cấu hình lint/test.') } },
      work: [
        { id: 'SC-04', ic: 'loader-circle', tone: 'running', title: L('Generate CI/CD pipelines', 'Sinh pipeline CI/CD'), sub: L('Step 4 of 6 · Azure DevOps · branch scaffold/ci-pipelines · 7 min', 'Bước 4/6 · Azure DevOps · nhánh scaffold/ci-pipelines · 7 phút'), badge: ['teal', 'ws.b.running'], agent: 'claude', pct: 60, live: true, to: 'scaffolding/build' },
        { id: 'ADR-004', ic: 'scale', tone: 'review', title: L('Event bus: Azure Service Bus vs Kafka', 'Event bus: Azure Service Bus hay Kafka'), sub: L('Architecture decision · drafted by Claude Code · needs your approval', 'Quyết định kiến trúc · do Claude Code soạn · cần bạn duyệt'), badge: ['warning', 'ws.b.approval'], to: 'scaffolding/design' },
        { id: 'SC-05', ic: 'container', tone: 'todo', title: L('Dev container', 'Dev container'), sub: L('Starts after ADR-004 is approved', 'Bắt đầu sau khi ADR-004 được duyệt'), badge: ['outline', 'ws.b.todo'], to: 'scaffolding' },
      ],
      arts: [
        { id: 'adr-004', title: L('ADR-004 · Event bus', 'ADR-004 · Event bus'), v: 'v1', st: 'awaiting', ph: 'release', ai: true, t: ['hour', 2], icon: 'git-pull-request-arrow' },
        { id: 'infra', title: L('Infra plan (IaC)', 'Kế hoạch hạ tầng (IaC)'), v: 'v1', st: 'approved', ph: 'release', ai: true, t: ['day', 1], icon: 'cloud' },
        { id: 'adr-003', title: L('ADR-003 · Azure DevOps pipelines', 'ADR-003 · Pipeline Azure DevOps'), v: 'v2', st: 'approved', ph: 'release', ai: true, t: ['day', 3], icon: 'git-pull-request-arrow' },
        { id: 'c4', title: L('Solution architecture (C4)', 'Kiến trúc giải pháp (C4)'), v: 'v2', st: 'approved', ph: 'release', t: ['day', 6], icon: 'network' },
        { id: 'sow', title: L('Statement of work', 'Statement of Work'), v: 'v2', st: 'approved', ph: 'initial', t: ['week', 6], icon: 'file-signature' },
      ],
      decisions: [
        { date: '2026-11-23', pending: true, t: L('Event bus: Azure Service Bus vs Kafka', 'Event bus: Azure Service Bus hay Kafka'), note: L('ADR-004 · awaiting your approval', 'ADR-004 · chờ bạn duyệt'), art: 'adr-004', chip: 'ADR-004' },
        { date: '2026-10-27', t: L('Azure DevOps pipelines with environment promotion', 'Pipeline Azure DevOps với promote theo môi trường'), note: L('ADR-003', 'ADR-003'), art: 'adr-003', chip: 'ADR-003' },
        { date: '2026-10-20', t: L('PostgreSQL 16 stays the system of record', 'PostgreSQL 16 tiếp tục là nguồn dữ liệu chính'), note: L('ADR-002', 'ADR-002'), art: 'adr-002', chip: 'ADR-002' },
        { date: '2026-10-16', t: L('Evolve the existing Spring Boot monolith; extract services later', 'Phát triển tiếp monolith Spring Boot hiện có; tách service sau'), note: L('ADR-001 · brownfield repo', 'ADR-001 · repo brownfield'), art: 'adr-001', chip: 'ADR-001' },
      ],
      risks: [
        { sev: 'med', t: L('Existing repo has thin integration tests — the CI step may expose flaky legacy tests', 'Repo hiện có ít integration test — bước CI có thể làm lộ các test cũ không ổn định'), mit: L('Quarantine flaky tests, fix after scaffolding', 'Cô lập test không ổn định, sửa sau khi scaffolding xong') },
        { sev: 'med', t: L('Event bus choice blocks dev-container and service templates', 'Lựa chọn event bus đang chặn dev container và service template'), mit: L('Approve ADR-004 today to keep the schedule', 'Duyệt ADR-004 hôm nay để giữ tiến độ') },
        { sev: 'low', t: L('Repository lives outside the project directory (D:\\src)', 'Repository nằm ngoài thư mục dự án (D:\\src)'), mit: L('Keep the link in procheck.json; no copy is made', 'Giữ liên kết trong procheck.json; không sao chép') },
      ],
      suggest: [['Compare Service Bus and Kafka for our load', 'What does the CI/CD run produce?', 'Summarise open scaffolding steps'], ['So sánh Service Bus và Kafka với tải của dự án', 'Lượt chạy CI/CD tạo ra gì?', 'Tóm tắt các bước scaffolding còn lại']],
    },
  };
})();
