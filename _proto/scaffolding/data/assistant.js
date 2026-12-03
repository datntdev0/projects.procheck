/* Assistant mock data of the Scaffolding app: seeded chat transcripts, attachable artifacts, empty-state suggestions and scripted answers per project.
   Transcript factories take the project directory (for the CLI commands shown in tool calls) and the screen's message-block builders. */
(function () {
  const L = (en, vi) => ({ en, vi });

  const general = (PROJ_DIR, { tx, cite, art, dif, plan, tool, U, A, out }) => [
    { id: 'g1', title: 'Tauri vs Electron for a desktop app', phase: null, cli: 'claude', at: '2026-11-23T10:05', pinned: false, def: true, attached: [], sid: 'ses_01JB8E4T9K2GQA', tok: { i: 18400, o: 3200, c: 9600 },
      messages: [
        U('10:03', 'For a local desktop tool that wraps CLI processes, should I pick Tauri or Electron?'),
        A('10:05', tx('For a tool that mostly **spawns CLI processes and reads their output**, Tauri is the better default:\n\n| Criterion | Tauri | Electron |\n|---|---|---|\n| Installer size | ~10 MB | ~90 MB |\n| Memory at idle | Low (system WebView) | High (bundled Chromium) |\n| Process control | Rust `std::process` / plugin-shell | Node `child_process` |\n| Rendering consistency | Depends on WebView2 / WebKit | Identical everywhere |\n\nPick Electron only if you need pixel-identical rendering on every OS or rely on Node-only libraries.')) ] },
    { id: 'g2', title: 'Viết email follow-up sau buổi demo', phase: null, cli: 'claude', at: '2026-11-22T17:40', pinned: false, attached: [], sid: 'ses_01JB7Z6C3M8PLE', tok: { i: 9200, o: 2100, c: 4800 },
      messages: [
        U('17:38', 'Viết giúp mình email follow-up ngắn sau buổi demo sản phẩm, nhờ khách xác nhận các điểm cần chỉnh.'),
        A('17:40', tx('**Tiêu đề:** Tóm tắt buổi demo và các điểm cần anh/chị xác nhận\n\nChào anh/chị,\n\nCảm ơn anh/chị đã dành thời gian tham gia buổi demo hôm nay. Bên em tóm tắt các điểm cần xác nhận:\n\n1. Bổ sung bộ lọc theo chi nhánh trên màn hình báo cáo.\n2. Giới hạn dung lượng file tải lên là 10 MB.\n3. Lịch UAT dự kiến bắt đầu từ thứ Hai tuần sau.\n\nAnh/chị phản hồi giúp em trước thứ Năm để bên em kịp cập nhật kế hoạch nhé.\n\nTrân trọng.')) ] },
    { id: 'g3', title: 'Regex for Vietnamese phone numbers', phase: null, cli: 'codex', at: '2026-11-20T14:15', pinned: false, attached: [], sid: 'cdx_5d17b0e93a4c', tok: { i: 7600, o: 1300, c: 3900 },
      messages: [
        U('14:14', 'Regex that validates Vietnamese mobile numbers, with or without +84.'),
        A('14:15', tx('`^(?:\\+84|0)(?:3|5|7|8|9)\\d{8}$`\n\n- `+84` or a leading `0`\n- a valid mobile prefix (3, 5, 7, 8, 9)\n- then exactly 8 digits\n\nStrip spaces and dots before matching, e.g. `0912 345 678` → `0912345678`.')) ] },
    { id: 'g4', title: 'PERT vs T-shirt sizing', phase: null, cli: 'claude', at: '2026-11-12T09:30', pinned: true, attached: [], sid: 'ses_01JAZ3R5W1N7KD', tok: { i: 11300, o: 2600, c: 6200 },
      messages: [
        U('09:28', 'When should I use PERT instead of T-shirt sizing for early estimates?'),
        A('09:30', tx('Use **T-shirt sizing** when scope is still fuzzy and you only need relative size to prioritise. Switch to **PERT** (optimistic, most likely, pessimistic) once you can list the work items, because it gives a range and makes the uncertainty visible to the client: `E = (O + 4M + P) / 6`.')) ] },
  ];

  const redRiver = (PROJ_DIR, { tx, cite, art, dif, plan, tool, U, A, out }) => [
    { id: 'rr1', title: 'Tech stack options for the learning portal', phase: 'release', cli: 'claude', at: '2026-11-23T08:40', pinned: false, def: true, attached: ['rfp', 'func-req'], sid: 'ses_01JB8E4K2N7RVA', tok: { i: 21400, o: 3700, c: 12100 },
      messages: [
        U('08:40', 'This project starts at Scaffolding, so there is no BRD. Which tech stack fits the requirements in the RFP?', [['file-text', 'RFP – Red River Learning Portal.pdf'], ['file-type-2', 'Functional requirements (client draft).docx']]),
        A('08:41',
          tool('Read 2 client documents', 'claude -p "Propose tech stack options from the RFP" --cwd ' + PROJ_DIR, out(['info', 'read  RFP – Red River Learning Portal.pdf (31 pages)'], ['info', 'read  Functional requirements (client draft).docx (22 pages)'], ['warn', 'note  Initial phase skipped · no BRD, scope or SOW'], ['warn', 'note  no repository linked · greenfield'], ['ok', 'done  2 options']), '10.2s'),
          tx('Nothing exists yet, so the stack is a free choice. The RFP sets the limits (§4 Non-functional requirements):\n\n| Option | 5,000 live students (§4.1) | Hosted in Vietnam (§4.3) | Team fit |\n|---|---|---|---|\n| A · Next.js + NestJS + PostgreSQL | Yes, video offloaded to a managed provider | Yes, Viettel or FPT cloud | TypeScript end to end |\n| B · Angular + .NET 8 + PostgreSQL | Yes | Yes | Strong typing, heavier setup |\n\nI recommend **option A** and would record it as **ADR-001** once the repository exists. Since there is no approved BRD, the ADRs will cite the RFP and the client draft directly.'),
          cite(['rfp', 'RFP – Red River Learning Portal.pdf', '§4 Non-functional requirements'], ['rfp', 'Functional requirements (client draft).docx', '§2 Users and roles']),
          plan('Start Scaffolding', [[false, 'Create a new repository under the project folder'], [false, 'Draft the C4 context and container views'], [false, 'Record the tech stack and hosting as ADRs']])),
        U('08:48', 'Should I create a new repository or link an empty folder?'),
        A('08:48', tx('Create a new one inside the project folder (`' + PROJ_DIR + '\\repository`). Procheck runs `git init`, adds a first commit with a README and keeps the link in procheck.json. Link an existing folder only if the client already created a remote you must push to.')) ] },
    { id: 'rr2', title: 'What is in the client RFP?', phase: 'release', cli: 'claude', at: '2026-11-22T16:00', pinned: false, attached: ['rfp'], sid: 'ses_01JB7Z1C5H8QTE', tok: { i: 11800, o: 1500, c: 5200 },
      messages: [
        U('16:00', '/summarize the client RFP for the delivery team.', [['file-text', 'RFP – Red River Learning Portal.pdf']]),
        A('16:01', tool('Read RFP', 'claude -p "Summarize the RFP" --cwd ' + PROJ_DIR, out(['info', 'read  RFP – Red River Learning Portal.pdf (31 pages)'], ['ok', 'done']), '6.4s'),
          tx('**Red River Edu — Learning Portal RFP**\n\n- **Users**: students, parents and teachers across 14 centres.\n- **Must have**: class scheduling and enrolment, live online classes, homework, weekly parent reports, Zalo notifications.\n- **Constraints**: 5,000 concurrent students at the evening peak; student data hosted in Vietnam; mobile-first for parents.\n- **Not in the RFP**: tuition payments and native apps.\n\nThe project skipped the Initial phase, so this RFP and the client draft are the only requirements. Questions for the client should go into the architecture review.'),
          cite(['rfp', 'RFP – Red River Learning Portal.pdf', 'whole document'])) ] },
  ];

  const mekong = (PROJ_DIR, { tx, cite, art, dif, plan, tool, U, A, out }) => [
    { id: 'mk1', title: 'ADR-004 · Event bus discussion', phase: 'release', cli: 'claude', at: '2026-11-23T10:20', pinned: false, def: true, attached: ['adr-004', 'adr-002', 'infra'], sid: 'ses_01JB8B6P3Q7WZN', tok: { i: 38900, o: 6200, c: 22400 },
      messages: [
        U('10:20', 'ADR-004 is waiting for my approval. Walk me through Azure Service Bus vs Kafka for Mekong, keeping in mind the existing Spring Boot services and the AKS cluster.', [['git-pull-request-arrow', 'ADR-004 · Event bus'], ['cloud', 'Infra plan']]),
        A('10:21',
          tool('Read 4 artifacts', 'claude -p "Compare Azure Service Bus and Kafka for Mekong" --cwd ' + PROJ_DIR, out(['info', 'read  ADR-001 … ADR-003 (approved)'], ['info', 'read  ADR-004 draft'], ['info', 'scan  D:\\src\\mekong-omni · 3 services use RabbitMQ client stubs'], ['ok', 'done  comparison generated']), '13.6s'),
          tx('Short version: **Azure Service Bus** fits Mekong better today. Against your constraints:\n\n| Criterion | Azure Service Bus | Kafka (AKS, Strimzi) |\n|---|---|---|\n| Ops effort for a small team | Low (managed) | High (brokers, storage, upgrades) |\n| Order/inventory messaging pattern | Queues, topics, dead-lettering built in | Needs extra work for DLQ and retries |\n| Replay of old events | Limited | Native |\n| Est. cost / month | ~$260 | ~$740 (nodes + disks) |\n| Spring Boot support | Spring Cloud Azure | Spring Kafka |\n\nKafka only wins if you need long-term event replay for analytics, which the current scope does not require.'),
          cite(['adr-002', 'ADR-002 · AKS + managed PostgreSQL', 'Consequences'], ['infra', 'Infra plan', 'Messaging']),
          art('adr-004', 'ADR-004 · Event bus: Azure Service Bus vs Kafka', 'git-pull-request-arrow', 'edited', 'Draft → Proposed', 'Decision: Azure Service Bus (Standard tier)', false)),
        U('10:34', 'What does approving it unblock?'),
        A('10:34', tx('Approving ADR-004 unblocks **SC-05 · Dev container**: the container must ship the messaging client libraries, and those depend on the bus. It also lets me add a Service Bus module to the Bicep from SC-03.\n\nThe agent can keep finishing **SC-04 · CI/CD** meanwhile; only the dev-container step waits.'), plan('After you approve', [[false, 'Add servicebus.bicep to infra/bicep/modules'], [false, 'SC-05 · Dev container with messaging libraries'], [false, 'SC-06 · Lint and test setup']])) ] },
    { id: 'mk2', title: 'Brownfield repo analysis', phase: 'release', cli: 'claude', at: '2026-11-20T09:30', pinned: false, attached: ['c4', 'tech-stack'], sid: 'ses_01JB6V8M1D3KHA', tok: { i: 31200, o: 5400, c: 17900 },
      messages: [
        U('09:30', 'Analyse the existing repository before the agent touches it: modules, test coverage, tech debt and risky areas.'),
        A('09:31',
          tool('Scan repository', 'claude -p "Analyse the existing repo structure and risks" --cwd ' + PROJ_DIR, out(['info', 'scan  D:\\src\\mekong-omni · 1,284 files'], ['info', 'scan  3 Spring Boot services · 1 React storefront'], ['warn', 'warn  inventory-service: 41% line coverage'], ['ok', 'done']), '24.3s'),
          tx('The repository at `D:\\src\\mekong-omni` is a **modular monolith drifting towards services**:\n\n- **Services**: order, inventory and catalog (Java 21, Spring Boot) and a React 18 storefront.\n- **Coverage**: order 78%, catalog 66%, inventory **41%** — the weakest area.\n- **Tech debt**: shared `common` module imported by every service, no API contracts, build scripts copy-pasted per service.\n- **Risk**: inventory and order share one PostgreSQL schema.\n\nSo scaffolding should *add structure around* the code rather than move it: ownership, contracts, IaC and pipelines.'),
          cite(['c4', 'Solution Architecture (C4)', 'Containers'], ['tech-stack', 'Tech Stack Decision', 'Current state'])) ] },
    { id: 'mk3', title: 'CI/CD pipeline plan', phase: 'release', cli: 'claude', at: '2026-11-22T15:00', pinned: false, attached: ['cicd', 'adr-001'], sid: 'ses_01JB7W5C9R2EYB', tok: { i: 27600, o: 4300, c: 15600 },
      messages: [
        U('15:00', '/scaffold Plan the CI/CD pipelines for Azure DevOps: separate backend and frontend CI, and CD to AKS.'),
        A('15:01',
          tool('Plan pipelines', 'claude -p "Plan Azure DevOps pipelines" --cwd ' + PROJ_DIR, out(['info', 'read  CI/CD Pipeline Spec v1'], ['info', 'read  ADR-001 · Azure DevOps as the delivery platform'], ['ok', 'done  6 steps']), '9.0s'),
          tx('Proposed pipeline layout, using reusable templates so each pipeline stays under 100 lines:\n\n- **ci-backend**: Maven build, unit tests, SonarQube quality gate.\n- **ci-frontend**: npm ci, lint, Vitest and a bundle size budget.\n- **cd-aks**: Helm deploy to dev automatically, staging after your approval.\n- **Quality gates** as a shared template, and a `version.ps1` helper for build numbers.'),
          plan('SC-04 · CI/CD pipelines', [[true, 'Read ADR-001…003 and the repo stack'], [true, 'Backend CI pipeline'], [true, 'Frontend CI pipeline'], [false, 'CD pipeline to AKS'], [false, 'Reusable templates and quality gates'], [false, 'Validate with az pipelines']], true)) ] },
  ];

  PC.data.assistant = {
    sessions: {
      '__general': general,
      'red-river': redRiver,
      'mekong': mekong,
    },
    artifacts: {
      '__general': [],
      'red-river': [['rfp', 'RFP – Red River Learning Portal.pdf', 'file-text'], ['func-req', 'Functional requirements (client draft).docx', 'file-type-2'], ['ops-handbook', 'Centre operations handbook.docx', 'file-type-2'], ['enrolment-sheet', 'Class schedule & enrolment 2026.xlsx', 'sheet']],
      'mekong': [['c4', 'Solution Architecture (C4)', 'network'], ['adr-001', 'ADR-001 · Azure DevOps', 'git-pull-request-arrow'], ['adr-002', 'ADR-002 · AKS + managed PostgreSQL', 'git-pull-request-arrow'], ['adr-003', 'ADR-003 · Modular services', 'git-pull-request-arrow'], ['adr-004', 'ADR-004 · Event bus', 'git-pull-request-arrow'], ['tech-stack', 'Tech Stack Decision', 'layers'], ['infra', 'Infra plan', 'cloud'], ['cicd', 'CI/CD Pipeline Spec', 'workflow']],
    },
    suggestions: {
      'red-river': [['layers', L('Choose the tech stack', 'Chọn công nghệ'), L('Options against the RFP requirements', 'Phương án theo yêu cầu trong RFP'), L('Which tech stack fits the requirements in the RFP?', 'Công nghệ nào phù hợp với yêu cầu trong RFP?')], ['folder-plus', L('Set up the repository', 'Thiết lập repository'), L('New repository or empty folder', 'Repository mới hay thư mục trống'), L('Should I create a new repository or link an empty folder?', 'Nên tạo repository mới hay liên kết thư mục trống?')], ['network', L('Draft the architecture', 'Soạn kiến trúc'), L('C4 context and containers', 'C4 mức context và container'), L('/adr Draft the C4 context and container views from the RFP and the client requirements draft.', '/adr Soạn C4 mức context và container từ RFP và bản nháp yêu cầu của khách hàng.')], ['file-search', L('Summarize the RFP', 'Tóm tắt RFP'), L('Users, must-haves, constraints', 'Người dùng, yêu cầu bắt buộc, ràng buộc'), L('/summarize the client RFP for the delivery team.', '/summarize RFP của khách hàng cho đội triển khai.')]],
      'mekong': [['git-pull-request-arrow', L('Review ADR-004', 'Rà soát ADR-004'), L('Service Bus vs Kafka trade-offs', 'Đánh đổi Service Bus và Kafka'), L('Walk me through ADR-004: Azure Service Bus vs Kafka.', 'Giải thích ADR-004: Azure Service Bus và Kafka.')], ['workflow', L('Plan the next scaffolding step', 'Lập kế hoạch bước scaffolding tiếp theo'), L('Dev container and lint setup', 'Dev container và thiết lập lint'), L('/scaffold Plan the dev container step.', '/scaffold Lập kế hoạch cho bước dev container.')], ['folder-search', L('Explain the repo analysis', 'Giải thích phân tích repo'), L('Risks in the existing code', 'Rủi ro trong code hiện có'), L('Summarize the risks in the existing repository.', 'Tóm tắt các rủi ro trong repository hiện có.')], ['files', L('Summarize latest documents', 'Tóm tắt tài liệu mới nhất'), L('What changed in the last 7 days', 'Thay đổi trong 7 ngày qua'), L('/summarize the documents changed in the last 7 days', '/summarize các tài liệu thay đổi trong 7 ngày qua')]],
    },
    facts: {
      'red-river': { sum: L('This project was created at Scaffolding, so the Initial phase was skipped: there is no BRD, scope, estimate or SOW. The only inputs are 4 client documents (the RFP, a requirements draft, the centre operations handbook and the class schedule). Scaffolding has not started: there is no repository, no architecture and no agent run.', 'Dự án được tạo từ Scaffolding nên giai đoạn Khởi tạo đã được bỏ qua: không có BRD, phạm vi, ước lượng hay SOW. Đầu vào duy nhất là 4 tài liệu khách hàng (RFP, bản nháp yêu cầu, sổ tay vận hành trung tâm và lịch học). Scaffolding chưa bắt đầu: chưa có repository, chưa có kiến trúc và chưa có lượt chạy agent nào.'), ans: L('This is a greenfield project, so start by creating the repository, then let the agent draft the C4 views and ADRs for the tech stack and Vietnam hosting directly from the RFP and the client draft.', 'Đây là dự án xây mới, nên hãy tạo repository trước, rồi để agent soạn C4 và ADR cho công nghệ và lưu trữ tại Việt Nam trực tiếp từ RFP và bản nháp của khách hàng.') },
      'mekong': { sum: L('Scaffolding is in progress on the existing repository: structure, skeleton and IaC are done, the agent is generating CI/CD (SC-04), and ADR-004 (event bus) awaits your approval before the dev-container step.', 'Scaffolding đang chạy trên repository hiện có: cấu trúc, skeleton và IaC đã xong, agent đang tạo CI/CD (SC-04), và ADR-004 (event bus) chờ bạn duyệt trước bước dev container.'), ans: L('For the brownfield repository the safest approach is to add structure around the code (ownership, contracts, IaC, pipelines) instead of moving it. Approving ADR-004 is the only thing blocking the next step.', 'Với repository có sẵn, cách an toàn nhất là bổ sung cấu trúc xung quanh code (quyền sở hữu, hợp đồng API, IaC, pipeline) thay vì di chuyển code. Duyệt ADR-004 là việc duy nhất đang chặn bước kế tiếp.') },
    },
    scriptedReplies: {},
  };
})();
