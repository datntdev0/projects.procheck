/* Procheck — phase customisation (Initial phase, Scaffolding, SDLC).
   Shared by initial.html (renders the steps) and project-settings.html (edits them).
   Deliberately loose: each step has free-text instructions for the Assistant and a list of
   artifacts, each with a name and an optional template file of any document type.
   Real app: <project>\.procheck\settings.json → "customization" (per phase), template files in <project>\.procheck\templates\.
   Prototype: localStorage key pc.workflow.v3.<projectId>. Requires app.js (PC) first. */
(function () {
  const L = (en, vi) => ({ en, vi });
  const clone = o => JSON.parse(JSON.stringify(o));

  const STEPS = ['discovery', 'requirements', 'scope', 'estimation', 'signoff'];
  const STEP_META = {
    discovery: { name: L('Discovery', 'Khám phá'), icon: 'compass' },
    requirements: { name: L('Requirements', 'Yêu cầu'), icon: 'list-checks' },
    scope: { name: L('Scope', 'Phạm vi'), icon: 'target' },
    estimation: { name: L('Estimation', 'Ước tính'), icon: 'calculator' },
    signoff: { name: L('Proposal & SOW sign-off', 'Đề xuất & ký SOW'), icon: 'file-signature' },
  };

  /* default instructions: plain text the user can rewrite freely */
  const INSTR = {
    discovery: L(
      'Write meeting notes for every meeting: attendees, discussion, decisions and action items.\nThen read every transcript, note and client document and write one discovery report: findings by theme with the source cited, conflicts and open questions.\nWhen sources disagree, raise a clarification question instead of picking one.',
      'Viết biên bản cho từng cuộc họp: người tham dự, nội dung thảo luận, quyết định và việc cần làm.\nSau đó đọc mọi transcript, ghi chú và tài liệu khách hàng để viết một báo cáo khám phá: phát hiện theo chủ đề kèm nguồn, mâu thuẫn và câu hỏi còn mở.\nKhi các nguồn mâu thuẫn, tạo câu hỏi làm rõ thay vì tự chọn một bên.'),
    requirements: L(
      'Turn the findings and answered questions into functional and non-functional requirements.\nPrioritise them with MoSCoW and keep a link to where each one came from.',
      'Chuyển phát hiện và câu trả lời thành yêu cầu chức năng và phi chức năng.\nƯu tiên theo MoSCoW và giữ liên kết tới nguồn gốc của từng yêu cầu.'),
    scope: L(
      'Decide what is in scope, later or out for every requirement.\nRecord the assumptions and risks behind each decision.',
      'Quyết định trong phạm vi, để sau hay ngoài phạm vi cho từng yêu cầu.\nGhi nhận giả định và rủi ro đằng sau mỗi quyết định.'),
    estimation: L(
      'Size the effort for the agreed scope, by area, with an optimistic and a pessimistic case.\nPropose the team and the delivery milestones.',
      'Ước lượng công sức cho phạm vi đã chốt theo từng hạng mục, có kịch bản lạc quan và bi quan.\nĐề xuất đội ngũ và các mốc bàn giao.'),
    signoff: L(
      'Package the proposal and the SOW from the approved scope and estimation.',
      'Đóng gói đề xuất và SOW từ phạm vi và ước tính đã được duyệt.'),
  };

  /* the starter artifact of each step; these ids also carry the sample projects' history */
  const SEED = {
    meeting: { step: 'discovery', icon: 'mic', name: L('Meeting notes', 'Biên bản họp') },
    disc: { step: 'discovery', icon: 'compass', name: L('Discovery report', 'Báo cáo khám phá') },
    brd: { step: 'requirements', icon: 'file-text', name: L('Business requirements', 'Yêu cầu nghiệp vụ') },
    scope: { step: 'scope', icon: 'target', name: L('Scope definition', 'Định nghĩa phạm vi') },
    est: { step: 'estimation', icon: 'calculator', name: L('Effort estimation', 'Ước tính công sức') },
    sow: { step: 'signoff', icon: 'file-signature', name: L('SOW / Proposal', 'SOW / Đề xuất') },
  };

  /* ---------------------------------------------------------------- Scaffolding */
  const RELEASE = {
    STEPS: ['structure', 'skeleton', 'iac', 'cicd', 'devcontainer', 'linttest'],
    STEP_META: {
      structure: { name: L('Repo structure', 'Cấu trúc repo'), icon: 'folder-tree' },
      skeleton: { name: L('Codebase skeleton', 'Khung mã nguồn'), icon: 'boxes' },
      iac: { name: L('Infrastructure as code', 'Hạ tầng dưới dạng mã'), icon: 'server-cog' },
      cicd: { name: L('CI/CD pipelines', 'Pipeline CI/CD'), icon: 'workflow' },
      devcontainer: { name: L('Dev containers', 'Dev container'), icon: 'container' },
      linttest: { name: L('Lint and test setup', 'Thiết lập lint và test'), icon: 'flask-conical' },
    },
    INSTR: {
      structure: L('Propose the architecture from the approved BRD and scope, then lay out the repository: folders, modules and naming.\nRecord every significant choice as an ADR.',
        'Đề xuất kiến trúc từ BRD và phạm vi đã duyệt, rồi bố trí repository: thư mục, module và quy ước đặt tên.\nGhi mỗi lựa chọn quan trọng thành một ADR.'),
      skeleton: L('Generate a runnable skeleton for each service and app, with one working example end to end.\nFollow the conventions of the linked repository.',
        'Tạo khung chạy được cho từng service và ứng dụng, có một ví dụ chạy xuyên suốt.\nTuân theo quy ước của repository đã liên kết.'),
      iac: L('Describe every environment as code (dev, staging, production).\nKeep secrets out of the repository.', 'Mô tả mọi môi trường bằng mã (dev, staging, production).\nKhông đưa secret vào repository.'),
      cicd: L('Build, test and deploy on every pull request and merge.\nFail the pipeline on lint or test errors.', 'Build, test và deploy cho mỗi pull request và merge.\nDừng pipeline khi lint hoặc test lỗi.'),
      devcontainer: L('Give developers and agents the same toolchain in a dev container.', 'Cung cấp cùng bộ công cụ cho lập trình viên và agent trong dev container.'),
      linttest: L('Set up lint, formatting, unit tests and the e2e command agents run as evidence.', 'Thiết lập lint, format, unit test và lệnh e2e mà agent chạy để làm bằng chứng.'),
    },
    SEED: {
      arch: { step: 'structure', icon: 'network', name: L('Architecture overview', 'Tổng quan kiến trúc') },
      adr: { step: 'structure', icon: 'git-pull-request-arrow', name: L('Architecture decision records', 'Hồ sơ quyết định kiến trúc (ADR)') },
      runbook: { step: 'iac', icon: 'book-open', name: L('Environment runbook', 'Hướng dẫn vận hành môi trường') },
    },
    optional: true,
    PROMPT: 'You are the architecture assistant for {project} ({client}).\nWork in the Scaffolding phase: propose the architecture, repository structure,\ninfrastructure and CI/CD pipeline, then generate the scaffold in the linked repo.\nFollow existing conventions; never overwrite files without asking.',
  };

  /* ---------------------------------------------------------------- Development: the stages every feature goes through, each feature in its own worktree */
  const SDLC = {
    STEPS: ['design', 'implement', 'verify', 'gateway', 'review', 'devtest'],
    STEP_META: {
      design: { name: L('Design', 'Thiết kế'), icon: 'drafting-compass' },
      implement: { name: L('Implement', 'Triển khai'), icon: 'bot' },
      verify: { name: L('Verify', 'Kiểm chứng'), icon: 'flask-conical' },
      gateway: { name: L('Gateway', 'Gateway'), icon: 'shield-check' },
      review: { name: L('PR & Review', 'PR & Review'), icon: 'git-pull-request' },
      devtest: { name: L('Dev Test', 'Dev Test'), icon: 'server' },
    },
    INSTR: {
      design: L('Read the feature, the linked artifacts and the code it touches; ask the user when something is unclear.\nWrite design.md: solution design, then plan tasks split into subtasks with owned directories and a Verify command.',
        'Đọc feature, các tài liệu liên kết và phần mã liên quan; hỏi người dùng khi có điểm chưa rõ.\nViết design.md: thiết kế giải pháp, rồi các task chia thành subtask có thư mục sở hữu và lệnh Verify.'),
      implement: L('Run one subagent per subtask in the feature worktree; subagents own disjoint directories.\nRun the Verify command and commit once per plan task. Follow the repository conventions.',
        'Chạy một subagent cho mỗi subtask trong worktree của feature; các subagent sở hữu thư mục riêng.\nChạy lệnh Verify và commit một lần cho mỗi task của kế hoạch. Tuân theo quy ước của repository.'),
      verify: L('A tester checks every acceptance criterion with unit and e2e tests in the worktree and attaches the evidence.\nA failure goes to a fixer, then the tester checks again.',
        'Tester kiểm tra từng tiêu chí chấp nhận bằng unit test và e2e trong worktree, rồi đính kèm bằng chứng.\nLỗi được giao cho fixer, sau đó tester kiểm tra lại.'),
      gateway: L('Run the quality gate before any pull request: build, lint, coverage on new code, SAST, secrets and dependency scans, conventions review.\nA failed rule goes to a fixer; the gate runs again.',
        'Chạy cổng chất lượng trước khi tạo pull request: build, lint, độ phủ code mới, SAST, quét secret và thư viện, review quy ước.\nQuy tắc nào lỗi được giao cho fixer; cổng chạy lại.'),
      review: L('Push the branch and open the pull request with the summary and the evidence.\nAddress review comments with new commits. Never merge: the user merges.',
        'Push nhánh và mở pull request kèm tóm tắt và bằng chứng.\nXử lý nhận xét review bằng commit mới. Không bao giờ tự merge: người dùng merge.'),
      devtest: L('After the merge is deployed to the dev environment, run the smoke and acceptance tests against it and collect the evidence.\nStop for the user to sign off.',
        'Sau khi bản merge được deploy lên môi trường dev, chạy smoke test và test chấp nhận trên đó rồi thu thập bằng chứng.\nDừng chờ người dùng xác nhận.'),
    },
    SEED: {
      designdoc: { step: 'design', icon: 'list-checks', name: L('Feature design', 'Thiết kế feature') },
      evidence: { step: 'verify', icon: 'flask-conical', name: L('Test evidence', 'Bằng chứng kiểm thử') },
      gatereport: { step: 'gateway', icon: 'shield-check', name: L('Gate report', 'Báo cáo cổng chất lượng') },
      summary: { step: 'review', icon: 'file-text', name: L('PR description', 'Mô tả PR') },
      devreport: { step: 'devtest', icon: 'server', name: L('Dev test report', 'Báo cáo dev test') },
    },
    optional: true,
    PROMPT: 'You are the master agent of a feature on {project} ({client}).\nWork in the Development phase: design the feature, get the design approved, implement it with subagents\nin the feature worktree, verify it, pass the gateway, open the pull request and test it on dev.\nNever merge: the user merges.',
  };

  const INITIAL = {
    STEPS, STEP_META, INSTR, SEED, optional: false,
    PROMPT: 'You are the discovery assistant for {project} ({client}).\nWork in the Initial phase: turn meeting notes and source documents into\nclarifying questions, a BRD, scope and estimates.\nAlways cite the source document and flag assumptions explicitly.',
  };

  /* one customisable phase: a phase prompt, then steps with free-text instructions and artifacts */
  function makePhase(phaseId, def, keyOf) {
    const defaults = () => {
      const steps = {};
      def.STEPS.forEach(s => { steps[s] = { instr: null, off: false, arts: Object.keys(def.SEED).filter(k => def.SEED[k].step === s).map(id => ({ id, name: null, file: null })) }; });
      return { v: 3, prompt: null, steps };
    };
    const presetOf = id => ((PC.data.workflowPresets || {})[phaseId] || {})[id];
    const fill = c => { def.STEPS.forEach(s => { if (!c.steps[s]) c.steps[s] = { instr: null, off: false, arts: [] }; }); if (c.prompt === undefined) c.prompt = null; return c; };
    return {
      STEPS: def.STEPS, STEP_META: def.STEP_META, SEED: def.SEED, INSTR: def.INSTR, PROMPT: def.PROMPT, optional: def.optional,
      defaults,
      get(id) {
        try { const raw = localStorage.getItem(keyOf(id)); if (raw) return fill(JSON.parse(raw)); } catch (e) {}
        const d = defaults(), preset = presetOf(id); return preset ? preset(d, def) : d;
      },
      save(id, cfg) { try { localStorage.setItem(keyOf(id), JSON.stringify(cfg)); } catch (e) {} },
      reset(id) { try { localStorage.removeItem(keyOf(id)); } catch (e) {} },
      /* what the user sees: their own text, or the default in the current language */
      instr(cfg, step) { const v = cfg.steps[step].instr; return v != null ? v : PC.L(def.INSTR[step]); },
      prompt(cfg) { return cfg.prompt != null ? cfg.prompt : def.PROMPT; },
      artName(a) { return (a.name && a.name.trim()) || (def.SEED[a.id] ? PC.L(def.SEED[a.id].name) : PC.t('wf.untitled')); },
      artIcon(a) { return def.SEED[a.id] ? def.SEED[a.id].icon : (a.file ? 'file-badge' : 'file-text'); },
      /* artifact ids in the sample project's starting setup (used only to seed sample states) */
      seedIds(id) { const d = defaults(), preset = presetOf(id), c = preset ? preset(d, def) : d; return new Set(def.STEPS.flatMap(s => c.steps[s].arts.map(a => a.id))); },
    };
  }

  /* Initial keeps its v3 key so initial.html and settings share it */
  const PHASES = {
    initial: makePhase('initial', INITIAL, id => 'pc.workflow.v3.' + id),
    release: makePhase('release', RELEASE, id => 'pc.custom.release.v1.' + id),
    sdlc: makePhase('sdlc', SDLC, id => 'pc.custom.sdlc.v1.' + id),
  };
  const W = Object.assign({}, PHASES.initial, {
    phase: ph => PHASES[ph],
    fileSize(f) { return f.size > 1048576 ? (f.size / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(f.size / 1024)) + ' KB'; },
  });
  PC.i18n.extend({ en: { 'wf.untitled': 'Untitled artifact' }, vi: { 'wf.untitled': 'Tài liệu chưa đặt tên' } });
  PC.workflow = W;
})();
