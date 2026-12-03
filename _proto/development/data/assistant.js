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

  const lotusPay = (PROJ_DIR, { tx, cite, art, dif, plan, tool, U, A, out }) => [
    { id: 's1', title: 'Review PR #318 · LP-142 KYC upload', phase: 'sdlc', cli: 'claude', at: '2026-11-23T09:12', pinned: false, def: true, attached: ['spec-kyc'], sid: 'ses_01JB7K2QX4M9VT', tok: { i: 41200, o: 6300, c: 23800 },
      messages: [
        U('09:12', 'PR #318 for LP-142 is waiting for me. Walk me through the evidence and the gate report before I merge.', [['file-text', 'Spec · KYC onboarding']]),
        A('09:13',
          tool('Read feature evidence', 'claude -p "Check LP-142 evidence and gate report against the KYC spec" --cwd ' + PROJ_DIR, out(['info', 'read  .procheck\\features\\LP-142\\evidence (12 test reports, 4 screenshots, 1 trace)'], ['info', 'read  .procheck\\features\\LP-142\\gate-report.md (7 of 7 rules passed)'], ['info', 'diff  14 files changed on feature/LP-142-merchant-kyc-upload'], ['ok', 'done  4 of 4 criteria covered']), '14.2s'),
          tx('All four acceptance criteria have evidence and the gateway passed every rule:\n\n| Criterion | Evidence | Result |\n|---|---|---|\n| PDF and JPG up to 10 MB, other types rejected | `upload.spec` · 3 cases | Pass |\n| Status shown: submitted, in review, approved, rejected | screenshots 1 and 2 | Pass |\n| Rejected submissions show the reason and allow re-upload | `reject-reupload.spec` | Pass |\n| Every decision stores actor, timestamp and reason | `audit-record.spec` | Pass |\n\n| Gate rule | Result |\n|---|---|\n| Build, lint and typecheck | Pass |\n| Coverage on new code | 91% (needs 80%) |\n| CodeQL, gitleaks, npm audit | No findings |\n| Reviewer agent | 1 minor note |\n\nThe VNPT eKYC calls run against recorded fixtures, so the sandbox limit did not matter.'),
          cite(['spec-kyc', 'Spec · KYC onboarding', 'Acceptance criteria'])),
        U('09:20', 'What was the reviewer agent note?'),
        A('09:21', tx('The reviewer agent found that the reject reason is truncated below 360 px because the card uses a fixed height. It is cosmetic and breaks no criterion, so I would merge and open a small follow-up feature, or use **Request changes** if you want it fixed in this PR. A change request goes to the same master agent and worktree, and the feature runs Verify and the gateway again as attempt 2.'),
          plan('Options', [[false, 'Merge PR #318, then queue a follow-up for the card height'], [false, 'Request changes: let the card grow with its content']])) ] },

    { id: 's2', title: 'ADR-011 · Secrets management', phase: 'sdlc', cli: 'claude', at: '2026-11-23T08:30', pinned: false, attached: ['adr-011', 'spec-admin-security'], sid: 'ses_01JB7H9T3C5WAB', tok: { i: 33700, o: 5100, c: 19400 },
      messages: [
        U('08:30', 'The pen test flagged long-lived keys in environment files. Compare Azure Key Vault, pipeline variables and HashiCorp Vault for a team of six on Azure, then write the ADR.', [['shield-check', 'Spec · Admin security']]),
        A('08:31',
          tool('Read 3 artifacts', 'claude -p "Compare secret stores for Lotus Pay" --cwd ' + PROJ_DIR, out(['info', 'read  Penetration test report Q3 2026.pdf (findings 4, 7, 9)'], ['info', 'read  ADR-001 … ADR-004'], ['info', 'read  Infra plan'], ['ok', 'done  comparison generated']), '11.8s'),
          tx('**Azure Key Vault** fits best:\n\n| Option | Ops effort | Audit trail | Fit |\n|---|---|---|---|\n| Azure Key Vault | Low (managed) | Built in | **Best** |\n| Pipeline variables | Low | Weak, broad access | Poor |\n| HashiCorp Vault | High (own cluster) | Strong | Medium |\n\nMerchant API keys are a separate concern: store only a hash and an expiry, and let rotation overlap old and new keys for 72 hours so merchants do not see downtime. LP-161 builds exactly that.'),
          cite(['adr-001', 'ADR-001', 'Consequences'], ['spec-admin-security', 'Spec · Admin security', 'Overview']),
          art('adr-011', 'ADR-011 · Secrets management', 'git-pull-request-arrow', 'edited', 'v1 → v2', 'Added the rotation procedure', false)),
        U('08:40', 'Good. What does approving it unblock?'),
        A('08:40', tx('Approving **ADR-011** lets the master agent finish the design of **LP-161 · Merchant API key rotation**, which is waiting on the overlap window. It also unblocks the Key Vault references in the CI/CD pipeline.'),
          plan('After you approve', [[false, 'LP-161 design: hashed keys with expiry and a 72-hour overlap'], [false, 'Move the remaining environment secrets to Key Vault'], [false, 'LP-163 can reuse the audit events for key changes']])) ] },

    { id: 's3', title: 'Design LP-158 · Refund API', phase: 'sdlc', cli: 'codex', at: '2026-11-22T16:20', pinned: false, attached: ['api-refunds'], sid: 'cdx_8f31a0c47d2e', tok: { i: 28800, o: 4400, c: 15100 },
      messages: [
        U('16:20', 'Review the LP-158 design before I approve it: partial and full refunds on top of the acquirer API.', [['file-code-2', 'API · Refunds']]),
        A('16:21',
          tool('Read design', 'codex exec "Review the LP-158 design" --cd ' + PROJ_DIR, out(['info', 'read  .procheck\\features\\LP-158\\design.md (v1)'], ['info', 'scan  apps/api/src/payments (11 files)'], ['info', 'read  Acquirer refund API v2.pdf (27 pages)'], ['ok', 'done  3 plan tasks · no overlapping directories']), '9.7s'),
          tx('The design holds up. The key points of **LP-158**:\n\n- A `refunds` table with the amount, status and the acquirer reference. The sum of refunds can never exceed the captured amount; the check runs in one transaction with `SELECT … FOR UPDATE` on the payment.\n- `POST /v1/payments/{id}/refunds` requires an `Idempotency-Key`. The acquirer remembers keys for 24 hours only, so we store the key and answer repeats ourselves.\n- A worker job polls pending refunds and records the acquirer reason code on failure.\n\nThe three plan tasks own separate directories, so their subagents will never touch the same files.'),
          plan('Implementation plan in design.md', [[false, 'Task 1 · refunds table, migration and domain rules (libs/refunds)'], [false, 'Task 2 · REST endpoints and contract types (apps/api, libs/contracts)'], [false, 'Task 3 · worker job, metrics and e2e (apps/worker, e2e/refunds)']])),
        U('16:26', 'Add a task for the e-mail to the merchant when a refund fails.'),
        A('16:26', tx('Added as **Task 4** in the design, owned by `apps/worker/src/notifications`. It reuses the e-mail template from the payout failure notice, so it stays small. Approve the design on the feature page when you are happy with it.'), cite(['api-refunds', 'API · Refunds', 'Rules'])) ] },

    { id: 's4', title: 'How many features can run in parallel?', phase: 'sdlc', cli: 'claude', at: '2026-11-22T10:05', pinned: false, attached: [], sid: 'ses_01JB6Z4M8N2QRD', tok: { i: 12100, o: 2100, c: 7800 },
      messages: [
        U('10:05', 'Seven features are running. How many more can I start before reviews become the bottleneck?'),
        A('10:05', tx('The limit is set to **6 features and 12 agents** at the same time, and 7 features are in flight because LP-142 and LP-144 are waiting for you, not for agents. The agents are not the bottleneck: **4 features need a decision from you** right now.\n\n| Waiting on you | Features |\n|---|---|\n| Design questions and approvals | LP-161, LP-158 |\n| Permission request | LP-155 |\n| PR review | LP-142 |\n| Dev test sign-off | LP-144 |\n\nI would not start LP-163 or LP-160 before two of these are cleared.'), cite(['spec-admin-security', 'Spec · Admin security', 'Overview'])) ] },

    { id: 's5', title: 'Why did LP-151 fail the gateway?', phase: 'sdlc', cli: 'claude', at: '2026-11-21T14:10', pinned: false, attached: [], sid: 'ses_01JB6V2Q7D4NLC', tok: { i: 18600, o: 3000, c: 10200 },
      messages: [
        U('14:10', 'The gateway stopped LP-151 at 5 of 7 rules. What failed and who is fixing it?'),
        A('14:11',
          tool('Read gate report', 'claude -p "Explain the LP-151 gate failure" --cwd ' + PROJ_DIR, out(['info', 'read  .procheck\\features\\LP-151\\gate-report.md'], ['warn', 'fail  coverage on new code 71% (needs 80%)'], ['warn', 'fail  CodeQL js/path-injection in export-download.controller.ts'], ['ok', 'done']), '8.1s'),
          tx('Two rules failed and every other rule passed:\n\n1. **Coverage 71% on new code.** The CSV writer is tested, but the XLSX streaming branch has no test.\n2. **CodeQL: path injection.** The export file name comes from the request and is joined to the export directory without a check.\n\nNothing has been pushed and no PR exists, as designed. Use **Send to fixer** and the fixer adds the XLSX test and validates the file name; the gate then runs again on its own.'),
          dif('apps/api/src/exports/export-download.controller.ts', 22, [[' ', 'const dir = this.config.exportDir;'], ['-', 'const file = path.join(dir, req.params.name);'], ['+', 'const file = path.join(dir, path.basename(req.params.name));'], [' ', 'return res.download(file);']])) ] },

    { id: 's6', title: 'Soạn change request CR-02', phase: 'initial', cli: 'claude', at: '2026-11-16T15:30', pinned: true, attached: ['sow', 'brd'], sid: 'ses_01JB2T7K5P9XHE', tok: { i: 22400, o: 3900, c: 12600 },
      messages: [
        U('15:30', 'Khách hàng muốn thêm audit log cho quyết định KYC. Soạn giúp mình change request CR-02 và đánh giá tác động lên SOW.'),
        A('15:31', tool('Đánh giá tác động', 'claude -p "Draft CR-02 audit log and assess SOW impact" --cwd ' + PROJ_DIR, out(['info', 'read  SOW, BRD v2, Effort Estimation'], ['ok', 'done  tác động ≈ +42 giờ (2%)']), '11.3s'), tx('Mình đã soạn **CR-02 · Audit trail KYC**. Tác động ước tính **+42 giờ** (khoảng 2% effort gốc), nằm trong ngưỡng 10% của SOW nên có thể xử lý trong sprint mà không cần ký lại.'), art('brd', 'Business Requirements Doc', 'file-text', 'edited', 'v2 → v3', 'Thêm BRD-FR-09 theo CR-02', true)),
        U('15:40', 'Ghi rõ là ưu tiên Could cho Release 1 nhé.'),
        A('15:40', tx('Đã ghi **BRD-FR-09 · Could** và cập nhật mục Phạm vi tương ứng.')) ] },
  ];

  const mekong = (PROJ_DIR, { tx, cite, art, dif, plan, tool, U, A, out }) => [
    { id: 'mk1', title: 'Which features to start first from the SOW', phase: 'sdlc', cli: 'claude', at: '2026-12-01T09:10', pinned: false, def: true, attached: ['sow', 'brd', 'estimation'], sid: 'ses_01JB9C3N5R2XKD', tok: { i: 36400, o: 5800, c: 21100 },
      messages: [
        U('09:10', 'Scaffolding is merged and 16 features are queued from the SOW. Which ones should I start first? I can run 4 in parallel.', [['file-signature', 'SOW · Omnichannel v1.0'], ['file-text', 'BRD v2 · Ordering']]),
        A('09:11',
          tool('Read queue and artifacts', 'claude -p "Pick the first features to start from the SOW queue" --cwd ' + PROJ_DIR, out(['info', 'read  SOW · Omnichannel v1.0 (16 features)'], ['info', 'read  BRD v2 · Ordering, API · Catalogue, API · Orders'], ['info', 'read  ADR-001 … ADR-005'], ['ok', 'done  4 features selected']), '15.9s'),
          tx('Start these four. Each has an approved contract and they own different directories, so their worktrees will not collide:\n\n| Feature | Why now | Owns |\n|---|---|---|\n| MR-104 Product catalogue API | Contract approved, read-only, others depend on it | `services/catalogue` |\n| MR-108 Publish OrderPlaced to Service Bus | ADR-004 is accepted, small | `services/facade/events` |\n| MR-105 Storefront listing and detail | UI spec is in review, separate app | `apps/storefront` |\n| MR-109 Fix stock count drift | Bug with a clear failing case; needs extra care | `services/inventory` |\n\nMR-106 and MR-107 wait for MR-104 to merge because they need product data.'),
          cite(['sow', 'SOW · Omnichannel v1.0', 'Scope'], ['brd', 'BRD v2 · Ordering', 'Objectives']),
          plan('First wave', [[false, 'Start MR-104 and MR-108'], [false, 'Approve both designs'], [false, 'Start MR-105 when the UI spec is approved'], [false, 'Plan MR-109 with characterisation tests first']])),
        U('09:24', 'MR-109 has no spec. Is it safe for an agent?'),
        A('09:24', tx('Not yet. The legacy inventory job has only **41% coverage**, so its design has to start with characterisation tests. I would start it last, read its design carefully before approving, and let the gateway enforce 75% coverage on the new code.')) ] },

    { id: 'mk2', title: 'Run MR-104 and MR-108 in parallel?', phase: 'sdlc', cli: 'claude', at: '2026-11-30T16:20', pinned: false, attached: ['api-catalogue', 'adr-004'], sid: 'ses_01JB8Z6M1D3KHA', tok: { i: 24800, o: 4100, c: 14300 },
      messages: [
        U('16:20', 'Can MR-104 and MR-108 run at the same time without merge conflicts?'),
        A('16:21',
          tool('Compare owned directories', 'claude -p "Check overlap between MR-104 and MR-108" --cwd ' + PROJ_DIR, out(['info', 'scan  services/catalogue (new) and services/facade/events (new)'], ['info', 'scan  shared files: pom.xml, azure-pipelines.yml'], ['ok', 'done  2 shared files']), '9.4s'),
          tx('Yes. Each feature gets its own worktree (`.procheck\worktrees\MR-104` and `MR-108`) and the new code lives in different services. They share two files, `pom.xml` and the pipeline file, but only to add one module line each.\n\nTo keep the merges trivial, the designs should say so: each master edits those two files in its **last** plan task, and the first PR to merge wins the rebase.\n\nBoth must pass the gateway before a PR opens, so a failing feature never blocks the other.'),
          cite(['api-catalogue', 'API · Catalogue', 'Endpoints'], ['adr-004', 'ADR-004 · Event bus (Service Bus)', 'Decision'])) ] },

    { id: 'mk3', title: 'Scaffolding hand-off notes', phase: 'release', cli: 'claude', at: '2026-11-28T11:00', pinned: false, attached: ['c4', 'adr-004', 'adr-005'], sid: 'ses_01JB8P5C9R2EYB', tok: { i: 27600, o: 4300, c: 15600 },
      messages: [
        U('11:00', 'Summarise what Scaffolding left in the repository so the Development agents know the rules.'),
        A('11:01',
          tool('Read repository', 'claude -p "Summarise the scaffolded repository" --cwd ' + PROJ_DIR, out(['info', 'scan  D:\\src\\mekong-omni · 3 services, 1 storefront, 1 tablet app'], ['info', 'read  CI/CD pipeline templates, dev container, lint and test config'], ['ok', 'done']), '12.6s'),
          tx('What agents inherit from Scaffolding:\n\n- **Structure**: `services/order` (unchanged), `services/stock`, `services/facade`, `apps/pickup-tablet`, with a code owner per folder.\n- **CI**: Azure DevOps templates run build, tests and a quality gate on every pull request.\n- **Dev container**: Java 21, Node 22 and the Service Bus emulator, the same toolchain for people and agents.\n- **Lint and tests**: `mvn verify` for backend and Vitest for the storefront; this is what the tester agent runs as evidence.\n\nOne open item: the legacy inventory job still has thin tests, which is why MR-109 needs extra care.'),
          cite(['c4', 'Architecture overview', 'Containers'], ['adr-004', 'ADR-004 · Event bus (Service Bus)', 'Decision'])) ] },
  ];

  const designReply = (P, { X, t, mk, plan, out }) => ({
    tool: mk(X('Draft feature design', 'Soạn thiết kế feature'), out(['info', 'read  ' + P.readLine], ['ok', 'done  design.md with plan tasks']), '8.7s'),
    md: X('Here is how I would design **' + t + '**. The master agent works in its own git worktree, asks you what is unclear, writes `design.md` with plan tasks and owned directories, and waits for your approval. Nothing is built before that, and nothing reaches `develop` until you merge the PR.', 'Đây là cách mình thiết kế **' + t + '**. Agent master làm việc trong git worktree riêng, hỏi bạn những điểm chưa rõ, viết `design.md` với các task và thư mục sở hữu rồi chờ bạn duyệt. Không có gì được build trước đó, và không có gì chạm vào `develop` cho tới khi bạn merge PR.'),
    extra: [plan(X('Feature flow', 'Luồng của feature'), [[false, X('Design: questions, design.md and your approval', 'Thiết kế: câu hỏi, design.md và bạn duyệt')], [false, X('Implement with one subagent per subtask', 'Triển khai với một subagent cho mỗi subtask')], [false, X('Verify every acceptance criterion with evidence', 'Kiểm chứng từng tiêu chí chấp nhận kèm bằng chứng')], [false, X('Pass the gateway, then open the PR for your review', 'Qua cổng chất lượng rồi mở PR cho bạn review')], [false, X('Merge, then sign off on dev', 'Merge rồi nghiệm thu trên dev')]])],
  });

  const summaryReply = (P, { X, mk, out }) => ({
    tool: mk(X('Read features and artifacts', 'Đọc feature và tài liệu'), out(['info', 'read  ' + P.readLine], ['ok', 'done']), '7.9s'),
    md: PC.L(P.sum),
    extra: [],
  });

  const topicAnswer = (P, text) => {
    const topic = P.topics.find(([pattern]) => pattern.test(text));
    return PC.L(topic ? topic[1] : P.ans);
  };

  const answerReply = (P, { X, t, short, mk, out }) => ({
    tool: mk(X('Search project context', 'Tìm trong ngữ cảnh dự án'), out(['info', 'search  ' + P.readLine], ['ok', 'done']), '6.0s'),
    md: X('Regarding **' + short + '**: ', 'Về **' + short + '**: ') + topicAnswer(P, t),
    extra: [],
  });

  const scripted = P => c => {
    if (c.cmd === 'summarize') return summaryReply(P, c);
    if (c.cmd === 'plan' || c.cmd === 'scaffold' || c.mode === 'agent') return designReply(P, c);
    return answerReply(P, c);
  };

  const FACTS = {
    'lotus-pay': {
      readLine: '16 features · 19 artifacts · 7 in flight',
      sum: L('7 of 16 features are in flight, each in its own worktree: LP-161 and LP-158 are in Design and wait for you, LP-155 is implementing with a subagent asking for permission, LP-159 failed Verify at 4 of 6, LP-151 failed the gateway on coverage and one SAST finding, PR #318 for LP-142 waits for your review, and LP-144 is on dev waiting for sign-off. 3 features are done and 6 are queued.', '7/16 feature đang chạy, mỗi feature một worktree: LP-161 và LP-158 ở Thiết kế và chờ bạn, LP-155 đang triển khai và có subagent xin quyền, LP-159 không qua Kiểm chứng (đạt 4/6), LP-151 không qua cổng vì độ phủ và một lỗi SAST, PR #318 của LP-142 chờ bạn review, còn LP-144 đang trên dev chờ nghiệm thu. 3 feature đã xong và 6 đang chờ.'),
      ans: L('the artifacts agree on one constraint: the KYC provider limits sandbox calls to 100 per minute, so verify runs use recorded fixtures and the live sandbox only runs nightly. Clear LP-161 and LP-158 first: both designs block their features and cost you only a minute each.', 'các tài liệu cùng chỉ ra một ràng buộc: nhà cung cấp KYC giới hạn 100 lượt gọi sandbox mỗi phút, nên các lượt kiểm chứng dùng fixture ghi sẵn và sandbox thật chỉ chạy ban đêm. Hãy xử lý LP-161 và LP-158 trước: cả hai thiết kế đều chặn feature của mình và chỉ tốn bạn một phút mỗi cái.'),
      topics: [
        [/gate|cổng/i, L('the gateway runs before any PR: build, lint and typecheck, coverage of at least 80% on new code, CodeQL, gitleaks, npm audit and a reviewer agent. LP-151 passed 5 of 7: coverage is 71% and CodeQL found a path injection. Use Send to fixer and the gate runs again on its own.', 'cổng chất lượng chạy trước mọi PR: build, lint và typecheck, độ phủ code mới tối thiểu 80%, CodeQL, gitleaks, npm audit và một agent reviewer. LP-151 đạt 5/7: độ phủ 71% và CodeQL tìm thấy path injection. Hãy bấm Send to fixer, cổng sẽ tự chạy lại.')],
        [/\bPR\b|review|merge/i, L('PR #318 (LP-142) passed the gate with 91% coverage on new code and 12 of 12 tests. The reviewer agent left one cosmetic note about a truncated reject reason on narrow screens. Merge it, or request changes and the feature goes through Verify and the gateway again.', 'PR #318 (LP-142) đã qua cổng với độ phủ code mới 91% và test 12/12. Agent reviewer để lại một ghi chú nhỏ về lý do từ chối bị cắt trên màn hình hẹp. Hãy merge, hoặc yêu cầu chỉnh sửa và feature sẽ chạy lại Kiểm chứng và cổng chất lượng.')],
        [/dev|deploy|sign/i, L('LP-144 is deployed to dev.lotuspay.vn and the dev-tester agent is running the smoke and acceptance tests. When they pass, walk through the short exploratory checklist and sign off.', 'LP-144 đã được deploy lên dev.lotuspay.vn và agent dev-tester đang chạy smoke test và test chấp nhận. Khi đạt, hãy đi qua danh sách kiểm tra khám phá ngắn rồi nghiệm thu.')],
      ],
    },
    'mekong': {
      readLine: '16 features · 14 artifacts · none started',
      sum: L('Development has just started. Scaffolding is merged and all 16 features from the SOW are queued; up to 4 can run in parallel, each in its own worktree. No agent has run yet, so the next step is to start MR-104 (product catalogue API) and MR-108 (OrderPlaced event) and approve their designs.', 'Giai đoạn Phát triển vừa bắt đầu. Scaffolding đã merge và cả 16 feature từ SOW đang chờ; có thể chạy song song tối đa 4 feature, mỗi feature một worktree. Chưa có agent nào chạy nên bước tiếp theo là bắt đầu MR-104 (API danh mục sản phẩm) và MR-108 (sự kiện OrderPlaced) rồi duyệt thiết kế của chúng.'),
      ans: L('the contracts for catalogue and orders are approved and the event bus is decided (ADR-004), so MR-104 and MR-108 are the safest first features. The legacy inventory job has 41% coverage; design MR-109 with characterisation tests first.', 'contract cho danh mục và đơn hàng đã được duyệt và event bus đã chốt (ADR-004) nên MR-104 và MR-108 là các feature an toàn nhất để bắt đầu. Job tồn kho cũ chỉ có 41% độ phủ; hãy thiết kế MR-109 với characterisation test trước.'),
      topics: [
        [/gate|cổng/i, L('the gateway for this project checks build, lint, coverage of at least 75% on new code, Semgrep, gitleaks, the OWASP dependency check and a reviewer agent against the facade conventions. No feature has reached it yet.', 'cổng chất lượng của dự án này kiểm tra build, lint, độ phủ code mới tối thiểu 75%, Semgrep, gitleaks, OWASP dependency check và một agent reviewer theo quy ước facade. Chưa có feature nào đến cổng.')],
        [/dev|deploy/i, L('merged features deploy to dev.mekongretail.vn through the cd-dev pipeline, and the dev-tester agent runs the smoke and acceptance tests there before you sign off.', 'các feature đã merge được deploy lên dev.mekongretail.vn qua pipeline cd-dev, và agent dev-tester chạy smoke test cùng test chấp nhận ở đó trước khi bạn nghiệm thu.')],
      ],
    },
  };

  PC.data.assistant = {
    sessions: {
      '__general': general,
      'lotus-pay': lotusPay,
      'mekong': mekong,
    },
    artifacts: {
      '__general': [],
      'lotus-pay': [['brd', 'Business Requirements Doc', 'file-text'], ['scope', 'Scope Definition – Release 1', 'target'], ['estimation', 'Effort Estimation', 'calculator'], ['sow', 'Statement of Work', 'file-signature'], ['c4', 'Solution Architecture (C4)', 'network'], ['adr-004', 'ADR-004 · OIDC via Keycloak', 'git-pull-request-arrow'], ['spec-kyc', 'Spec · KYC onboarding', 'file-text'], ['api-settlement', 'API · Settlement reports', 'file-code-2'], ['api-webhooks', 'API · Webhooks v2', 'file-code-2'], ['api-refunds', 'API · Refunds', 'file-code-2'], ['api-public', 'API · Public API guidelines', 'file-code-2'], ['adr-009', 'ADR-009 · Audit trail', 'git-pull-request-arrow'], ['adr-011', 'ADR-011 · Secrets management', 'git-pull-request-arrow'], ['spec-admin-security', 'Spec · Admin security', 'shield-check'], ['ui-dashboard', 'UI spec · Dashboard', 'layout-dashboard'], ['spec-disputes', 'Spec · Disputes', 'file-text']],
      'mekong': [['sow', 'SOW · Omnichannel v1.0', 'file-signature'], ['brd', 'BRD v2 · Ordering', 'file-text'], ['c4', 'Architecture overview', 'network'], ['adr-001', 'ADR-001 · Strangler facade', 'git-pull-request-arrow'], ['adr-004', 'ADR-004 · Event bus (Service Bus)', 'git-pull-request-arrow'], ['adr-005', 'ADR-005 · Offline mode for the tablet app', 'git-pull-request-arrow'], ['api-catalogue', 'API · Catalogue', 'file-code-2'], ['api-orders', 'API · Orders', 'file-code-2'], ['ui-storefront', 'UI spec · Storefront', 'layout-dashboard']],
    },
    suggestions: {
      'lotus-pay': [
        ['git-pull-request', L('Review PR #318', 'Review PR #318'), L('Evidence and gate report for LP-142', 'Bằng chứng và báo cáo cổng của LP-142'), L('Walk me through the evidence and the gate report of PR #318 for LP-142.', 'Giải thích bằng chứng và báo cáo cổng của PR #318 cho LP-142.')],
        ['shield-x', L('Why did LP-151 fail the gateway?', 'Vì sao LP-151 không qua cổng?'), L('Coverage and the SAST finding', 'Độ phủ và lỗi SAST'), L('Why did LP-151 fail the gateway and what will the fixer change?', 'Vì sao LP-151 không qua cổng và agent sửa lỗi sẽ thay đổi gì?')],
        ['drafting-compass', L('Check the LP-158 design', 'Rà soát thiết kế LP-158'), L('Refund API design before you approve', 'Thiết kế Refund API trước khi bạn duyệt'), L('/plan Review the LP-158 refund API design and list the risks.', '/plan Rà soát thiết kế Refund API của LP-158 và nêu các rủi ro.')],
        ['git-fork', L('Summarize the features in flight', 'Tóm tắt các feature đang chạy'), L('Stage, blockers and what needs you', 'Chặng, vướng mắc và việc cần bạn'), L('/summarize the features in flight.', '/summarize các feature đang chạy.')],
      ],
      'mekong': [
        ['play', L('Start with MR-104', 'Bắt đầu với MR-104'), L('Why the catalogue API goes first', 'Vì sao API danh mục đi đầu'), L('Why should the agents start with MR-104 and what will its design cover?', 'Vì sao agent nên bắt đầu với MR-104 và thiết kế của nó sẽ gồm những gì?')],
        ['git-fork', L('Which features run in parallel?', 'Feature nào chạy song song?'), L('Up to 4 worktrees without overlap', 'Tối đa 4 worktree không chồng lấn'), L('/summarize which queued features can run in parallel without touching the same services.', '/summarize các feature đang chờ có thể chạy song song mà không đụng cùng service.')],
        ['shield-alert', L('Take care with MR-109', 'Cẩn thận với MR-109'), L('The legacy inventory job has thin tests', 'Job tồn kho cũ ít test'), L('How should an agent approach MR-109 given the thin tests in the legacy inventory job?', 'Agent nên xử lý MR-109 thế nào khi job tồn kho cũ ít test?')],
        ['shield-check', L('What will the gateway check?', 'Cổng chất lượng sẽ kiểm tra gì?'), L('Rules before any PR opens', 'Các quy tắc trước khi mở PR'), L('What does the gateway check before a PR is opened in this project?', 'Cổng chất lượng kiểm tra gì trước khi mở PR trong dự án này?')],
      ],
    },
    facts: {
      'lotus-pay': { sum: FACTS['lotus-pay'].sum, ans: FACTS['lotus-pay'].ans },
      'mekong': { sum: FACTS['mekong'].sum, ans: FACTS['mekong'].ans },
    },
    scriptedReplies: {
      'lotus-pay': scripted(FACTS['lotus-pay']),
      'mekong': scripted(FACTS.mekong),
    },
  };
})();
