PC.screen('scaffolding', {
  shell: 'project',
  crumb: 'nav.scaffolding',
  css: `
    /* ============ Locked phase state (identical block lives in board.html) ============ */
    .lk { max-width: 1280px; margin: 0 auto; padding: var(--space-6) var(--space-8) var(--space-12); }
    .lk .page-head h1 { margin: 6px 0 0; }
    .lk .page-head .meta .badge { height: 20px; }
    .lk-note { margin-bottom: var(--space-4); }
    .lk-cols { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr); }
    @media (max-width: 900px) { .lk-cols { grid-template-columns: minmax(0, 1fr); } .lk-col + .lk-col { border-left: 0 !important; border-top: 1px solid var(--border-default); } }
    .lk-col { min-width: 0; }
    .lk-col + .lk-col { border-left: 1px solid var(--border-default); }
    .lk-col .panel-head { min-height: 40px; border-bottom-color: var(--border-subtle); }
    .lk-col .panel-head h4 { font-size: 13.5px; }
    .lk-does { list-style: none; margin: 0; padding: 0; }
    .lk-does li { display: flex; gap: var(--space-3); padding: 10px var(--space-4); font-size: var(--text-sm); line-height: 1.45; color: var(--fg-default); }
    .lk-does li + li { border-top: 1px solid var(--border-subtle); }
    .lk-does .n { width: 16px; flex-shrink: 0; font-size: var(--text-xs); font-weight: var(--weight-semibold); color: var(--fg-subtle); font-variant-numeric: tabular-nums; padding-top: 1px; }
    .lk-pre { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }
    .lk-pre li { display: flex; gap: var(--space-3); align-items: flex-start; padding: 9px var(--space-4); font-size: var(--text-sm); }
    .lk-pre li + li { border-top: 1px solid var(--border-subtle); }
    .lk-pre li > svg, .lk-pre li > .spinner { margin-top: 2px; width: 16px; height: 16px; flex-shrink: 0; }
    .lk-pre .tx { flex: 1; min-width: 0; line-height: 1.35; }
    .lk-pre .tx small { display: block; color: var(--fg-subtle); font-size: var(--text-xs); margin-top: 1px; }
    .lk-pre .st { font-size: var(--text-xs); font-weight: var(--weight-medium); white-space: nowrap; padding-top: 1px; }
    .lk-pre .k-done > svg { color: var(--success-fg); } .lk-pre .k-done .st { color: var(--success-fg); }
    .lk-pre .k-review > svg, .lk-pre .k-wait > svg { color: var(--warning-fg); } .lk-pre .k-review .st, .lk-pre .k-wait .st { color: var(--warning-fg); }
    .lk-pre .k-wip > svg { color: var(--brand-fg); } .lk-pre .k-wip .st, .lk-pre .k-run .st { color: var(--brand-fg); }
    .lk-pre .k-todo > svg, .lk-pre .k-locked > svg { color: var(--fg-faint); } .lk-pre .k-todo .st, .lk-pre .k-locked .st { color: var(--fg-subtle); }
    .lk-foot { display: flex; align-items: center; gap: var(--space-3) var(--space-6); flex-wrap: wrap; padding: 12px var(--space-4); border-top: 1px solid var(--border-default); background: var(--bg-surface-2); border-radius: 0 0 var(--radius-lg) var(--radius-lg); }
    .lk-foot .cap { font-size: var(--text-xs); font-weight: var(--weight-medium); color: var(--fg-subtle); white-space: nowrap; }
    .lk-bar { flex: 1 1 260px; min-width: 0; max-width: 420px; }
    .lk-bar .row { font-size: var(--text-xs); color: var(--fg-muted); }
    .lk-bar .row b { font-variant-numeric: tabular-nums; color: var(--fg-strong); }
    .lk-bar .progress > span { background: var(--_b, var(--brand)); }

    /* ============ Scaffolding: page-head, stage strip (acts as tabs), one stage at a time ============ */
    .page-head .subtitle { color: var(--fg-muted); font-size: var(--text-sm); margin-top: 4px; max-width: 760px; }
    .page-head h1 { margin: 6px 0 0; }
    .page-head > div:first-child { flex: 1 1 320px; min-width: 0; }


    .stage-note { margin-bottom: var(--space-4); }

    /* shared panel bits (one level of containers: rows divided by rules) */
    .cols2 { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
    .cols2 > * + * { border-left: 1px solid var(--border-subtle); }
    @media (max-width: 1100px) { .cols2 { grid-template-columns: minmax(0, 1fr); } .cols2 > * + * { border-left: 0; border-top: 1px solid var(--border-subtle); } }
    .table td code, .table td .mono { font-size: 11.5px; }

    /* design: decisions */
    .dec-list { list-style: none; margin: 0; padding: 0; }
    .dec-item { padding: 10px var(--space-4); font-size: var(--text-sm); line-height: 1.4; }
    .dec-item + .dec-item { border-top: 1px solid var(--border-subtle); }
    .dec-top { display: flex; align-items: baseline; gap: var(--space-2); }
    .dec-top .q { flex: 1; min-width: 0; color: var(--fg-muted); }
    .dec-top .r { font-size: var(--text-xs); color: var(--fg-subtle); font-variant-numeric: tabular-nums; white-space: nowrap; }
    .dec-pick { margin-top: 2px; color: var(--fg-strong); font-weight: var(--weight-medium); }
    .dec-pick small { color: var(--fg-subtle); font-weight: 400; font-size: var(--text-xs); margin-left: 6px; }
    .dec-alt { margin-top: 2px; font-size: var(--text-xs); color: var(--fg-subtle); }

    .svc-table td { vertical-align: top; }
    .svc-table .n { color: var(--fg-subtle); font-variant-numeric: tabular-nums; }
    .svc-table .cat { color: var(--fg-strong); font-weight: var(--weight-medium); }
    .svc-table .meta { display: block; margin-top: 2px; font-size: var(--text-xs); color: var(--fg-subtle); }
    .cb-tree { margin: 0; max-height: none; }
    .cb-tree .cm { color: var(--fg-subtle); }
    .hist { display: flex; gap: 10px; align-items: flex-start; padding: 7px 0; font-size: var(--text-sm); }
    .hist + .hist { border-top: 1px solid var(--border-subtle); }
    .hist .v { font-family: var(--font-mono); font-size: 11.5px; color: var(--fg-muted); width: 26px; flex-shrink: 0; padding-top: 1px; }
    .hist small { display: block; font-size: var(--text-xs); color: var(--fg-subtle); }

    /* design: inputs the architect works from */
    .in-head { display: flex; align-items: center; gap: var(--space-2); flex-wrap: wrap; margin-bottom: var(--space-2); }
    .in-head h5 { margin: 0; }
    .in-head .acts { flex-basis: 100%; display: flex; gap: var(--space-2); flex-wrap: wrap; margin-top: var(--space-1); }
    .in-list { border-radius: var(--radius-md); }
    .in-list.is-over { background: var(--brand-soft); outline: 1px dashed var(--brand); outline-offset: 2px; }
    .in-row { display: grid; grid-template-columns: 16px minmax(0, 1fr) auto 28px; align-items: center; gap: 10px; padding: 8px 0; font-size: var(--text-sm); border-top: 1px solid var(--border-subtle); }
    .in-row > svg { width: 16px; height: 16px; color: var(--fg-subtle); }
    .in-row .nm { min-width: 0; }
    .in-row .nm b { display: block; font-weight: var(--weight-medium); color: var(--fg-strong); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .in-row .nm small { display: block; font-size: var(--text-xs); color: var(--fg-subtle); }
    .in-row.is-readonly { grid-template-columns: 16px minmax(0, 1fr) auto; }
    .in-hint { padding-top: 8px; border-top: 1px solid var(--border-subtle); font-size: var(--text-xs); color: var(--fg-subtle); }
    .in-note { margin: var(--space-3) 0 0; font-size: var(--text-xs); color: var(--fg-subtle); }
    .in-pick-tools { display: flex; align-items: center; gap: var(--space-3); margin-bottom: var(--space-3); }
    .in-pick-tools .input-group { flex: 1; }
    .in-pick-list { max-height: 360px; overflow: auto; margin: 0 calc(-1 * var(--space-1)); }
    .in-group { padding: 8px var(--space-1) 4px; font-size: var(--text-xs); font-weight: var(--weight-semibold); color: var(--fg-subtle); text-transform: uppercase; letter-spacing: .04em; }
    .in-pick { display: grid; grid-template-columns: 16px 16px minmax(0, 1fr) auto; align-items: center; gap: 10px; padding: 7px var(--space-1); border-top: 1px solid var(--border-subtle); font-size: var(--text-sm); cursor: pointer; }
    .in-pick:hover { background: var(--bg-hover); }
    .in-pick input { margin: 0; accent-color: var(--brand); }
    .in-pick > svg { width: 16px; height: 16px; color: var(--fg-subtle); }
    .in-pick .nm { min-width: 0; }
    .in-pick .nm b { display: block; font-weight: var(--weight-medium); color: var(--fg-default); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .in-pick .nm small { display: block; font-size: var(--text-xs); color: var(--fg-subtle); }
    .in-pick[hidden], .in-grp[hidden], .in-none[hidden] { display: none; }
    .in-none { padding: var(--space-4) 0; font-size: var(--text-sm); color: var(--fg-subtle); text-align: center; }
    .col-stack { display: flex; flex-direction: column; gap: var(--space-4); min-width: 0; }
    .in-pick-sum { margin-top: var(--space-3); font-size: var(--text-xs); color: var(--fg-subtle); }

    /* plan: tasks */

    /* build: task list | panes */

    .hand { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); }
    .hand > * + * { border-left: 1px solid var(--border-default); background: var(--bg-surface-2); border-radius: 0 var(--radius-lg) var(--radius-lg) 0; }
    @media (max-width: 1100px) { .hand { grid-template-columns: minmax(0, 1fr); } .hand > * + * { border-left: 0; border-top: 1px solid var(--border-default); border-radius: 0 0 var(--radius-lg) var(--radius-lg); } }
    .hand-cta { padding: var(--space-4); display: flex; flex-direction: column; gap: var(--space-3); justify-content: center; }
    .hand-cta .btn { width: 100%; }
    .modal textarea.textarea { min-height: 96px; }
  `,
  html: `
  <main class="canvas">
    <div class="canvas-inner flush hidden" id="lockedRoot" style="height:auto"></div>
    <div class="canvas-inner" id="mainRoot"></div>
  </main>
`,
  mount(route) {
    PC.i18n.extend({
      en: {
        'lk.title': '{phase} is locked', 'lk.badge': 'Locked', 'lk.does': 'What this phase will do', 'lk.pre': 'Prerequisites', 'lk.met': '{n} of {m} met',
        'lk.prev': 'Previous phase progress', 'lk.cta': 'Continue {phase} phase', 'lk.view': 'Project overview',
        'lk.st.done': 'Done', 'lk.st.review': 'In review', 'lk.st.wip': 'In progress', 'lk.st.todo': 'Not started', 'lk.st.wait': 'Awaiting approval', 'lk.st.run': 'Running', 'lk.st.locked': 'Locked',
        'lk.steps': '{d} of {n} steps done',
        'sc.lk.do1': 'Design the architecture overview with you: the agent asks only the decisions it cannot make, then drafts it for your review.',
        'sc.lk.do2': 'Check the target repository and the tools on this PC, and write a scaffolding plan: tasks, parallel subtasks and a Definition of Done.',
        'sc.lk.do3': 'A master agent runs the plan with parallel subagents you can watch and steer, commits each task, then a tester verifies every DoD row.',
        'sc.pre.discovery': 'Discovery: meetings and sources analysed', 'sc.pre.requirements': 'Requirements: BRD approved', 'sc.pre.scope': 'Scope definition approved',
        'sc.pre.estimation': 'Estimation approved', 'sc.pre.sow': 'SOW signed (gate)', 'sc.pre.blocking': 'Blocking questions resolved',
        'sc.pd.discovery': '{m} meetings · {s} sources · insights from {i}/{m}', 'sc.pd.brd': 'BRD {v} · {s} · {n} requirements', 'sc.pd.nobrd': 'No BRD yet · {n} requirements',
        'sc.pd.scope': 'Scope {v} · {s}', 'sc.pd.sow': 'Signed SOW unlocks Scaffolding', 'sc.pd.blocking': '{o} open · {b} blocking', 'sc.pd.none': 'Not started',
        'sc.as.draft': 'Draft', 'sc.as.in_review': 'In review', 'sc.as.approved': 'Approved', 'sc.as.not_started': 'Not started', 'sc.st.blocked': 'Blocked',
        'sc.in.title': 'Inputs', 'sc.in.count': '{n} selected', 'sc.in.add': 'Add from sources', 'sc.in.upload': 'Upload files', 'sc.in.remove': 'Remove from inputs',
        'sc.in.empty': 'No inputs selected', 'sc.in.empty.d': 'The architect needs at least one document to work from. Add project sources or drop files here.',
        'sc.in.drop': 'Drop files here to add them as inputs and to the project sources.', 'sc.in.artifact': 'Initial artifact · Approved',
        'sc.in.pick.title': 'Add inputs from the project', 'sc.in.pick.search': 'Search sources and artifacts…', 'sc.in.pick.art': 'Approved Initial artifacts', 'sc.in.pick.src': 'Project sources',
        'sc.in.pick.none': 'Nothing matches', 'sc.in.pick.nosrc': 'This project has no sources yet. Upload files instead.', 'sc.in.pick.sum': '{n} selected', 'sc.in.pick.apply': 'Apply',
        'sc.in.uploaded': '{n} file(s) added to the inputs and to the project sources', 'sc.in.used': 'Used for {v}', 'sc.in.locked': 'Read-only: the architect already worked from these inputs.',
        'sc.in.need': 'Select at least one input to start the design.',
      },
      vi: {
        'lk.title': '{phase} đang bị khoá', 'lk.badge': 'Đã khoá', 'lk.does': 'Giai đoạn này sẽ làm gì', 'lk.pre': 'Điều kiện tiên quyết', 'lk.met': 'Đạt {n}/{m}',
        'lk.prev': 'Tiến độ giai đoạn trước', 'lk.cta': 'Tiếp tục giai đoạn {phase}', 'lk.view': 'Tổng quan dự án',
        'lk.st.done': 'Xong', 'lk.st.review': 'Đang review', 'lk.st.wip': 'Đang làm', 'lk.st.todo': 'Chưa bắt đầu', 'lk.st.wait': 'Chờ duyệt', 'lk.st.run': 'Đang chạy', 'lk.st.locked': 'Đã khoá',
        'lk.steps': 'Xong {d}/{n} bước',
        'sc.lk.do1': 'Cùng bạn thiết kế tổng quan kiến trúc: agent chỉ hỏi những quyết định nó không tự đưa ra được, rồi soạn bản nháp để bạn duyệt.',
        'sc.lk.do2': 'Kiểm tra repository đích và công cụ trên máy, rồi viết kế hoạch scaffolding: task, subtask song song và Definition of Done.',
        'sc.lk.do3': 'Agent master chạy kế hoạch với các subagent song song mà bạn theo dõi và điều khiển được, commit từng task, rồi tester kiểm tra từng dòng DoD.',
        'sc.pre.discovery': 'Discovery: đã phân tích cuộc họp và tài liệu nguồn', 'sc.pre.requirements': 'Yêu cầu: BRD đã duyệt', 'sc.pre.scope': 'Định nghĩa phạm vi đã duyệt',
        'sc.pre.estimation': 'Ước lượng đã duyệt', 'sc.pre.sow': 'SOW đã ký (cổng)', 'sc.pre.blocking': 'Đã giải quyết câu hỏi blocking',
        'sc.pd.discovery': '{m} cuộc họp · {s} tài liệu · có insight từ {i}/{m}', 'sc.pd.brd': 'BRD {v} · {s} · {n} yêu cầu', 'sc.pd.nobrd': 'Chưa có BRD · {n} yêu cầu',
        'sc.pd.scope': 'Phạm vi {v} · {s}', 'sc.pd.sow': 'SOW đã ký sẽ mở khoá Scaffolding', 'sc.pd.blocking': '{o} đang mở · {b} blocking', 'sc.pd.none': 'Chưa bắt đầu',
        'sc.as.draft': 'Bản nháp', 'sc.as.in_review': 'Đang review', 'sc.as.approved': 'Đã duyệt', 'sc.as.not_started': 'Chưa bắt đầu', 'sc.st.blocked': 'Bị chặn',
        'sc.in.title': 'Đầu vào', 'sc.in.count': 'Đã chọn {n}', 'sc.in.add': 'Thêm từ nguồn', 'sc.in.upload': 'Tải file lên', 'sc.in.remove': 'Bỏ khỏi đầu vào',
        'sc.in.empty': 'Chưa chọn đầu vào nào', 'sc.in.empty.d': 'Architect cần ít nhất một tài liệu để làm việc. Thêm tài liệu nguồn của dự án hoặc kéo thả file vào đây.',
        'sc.in.drop': 'Kéo thả file vào đây để thêm vào đầu vào và vào nguồn của dự án.', 'sc.in.artifact': 'Tài liệu Khởi tạo · Đã duyệt',
        'sc.in.pick.title': 'Thêm đầu vào từ dự án', 'sc.in.pick.search': 'Tìm trong nguồn và tài liệu…', 'sc.in.pick.art': 'Tài liệu Khởi tạo đã duyệt', 'sc.in.pick.src': 'Nguồn của dự án',
        'sc.in.pick.none': 'Không có kết quả', 'sc.in.pick.nosrc': 'Dự án chưa có nguồn nào. Hãy tải file lên.', 'sc.in.pick.sum': 'Đã chọn {n}', 'sc.in.pick.apply': 'Áp dụng',
        'sc.in.uploaded': 'Đã thêm {n} file vào đầu vào và vào nguồn của dự án', 'sc.in.used': 'Dùng cho {v}', 'sc.in.locked': 'Chỉ xem: architect đã làm việc từ các đầu vào này.',
        'sc.in.need': 'Chọn ít nhất một đầu vào để bắt đầu thiết kế.',
      }
    });

    /* ====================================================================== helpers */
    const P = PC.project(), SC = P.state.scaffolding;
    const $ = id => document.getElementById(id), t = (k, v) => PC.t(k, v), esc = PC.esc;
    const L2 = (en, vi) => PC.L({ en, vi });
    const ln = PC.agents.line;
    const sha = () => Math.random().toString(16).slice(2, 9);
    const fmtDate = iso => new Date(iso + 'T00:00:00').toLocaleDateString(PC.lang === 'vi' ? 'vi-VN' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    /* ====================================================================== project data (document content is in the project's document language) */
    const PROJECT_DATA = PC.data.scaffolding[P.id];
    const D = PROJECT_DATA ? JSON.parse(JSON.stringify(PROJECT_DATA)) : null;
    const TASKS = D ? D.tasks : [];
    const isDone = () => ST.stage === 'done';

    /* ====================================================================== page state */
    const ST = { tab: null, stage: 'design', design: 'none', round: 0, answers: {}, inputs: [], plan: 'none', repo: null, env: 'idle', planVer: null, pauseAfter: false, paused: null, focus: null, verify: 'locked' };
    const RUN = { agents: [] };
    let sig = '';

    const STAGE_ALIAS = { architecture: 'design' };
    const defaultTab = () => D.stage === 'done' ? 'verify' : D.stage;
    const tabFromRoute = r => { const stage = STAGE_ALIAS[r.sub] || r.sub; return STAGES.includes(stage) ? stage : defaultTab(); };

    function initState() {
      if (!D) return;
      ST.stage = D.stage;
      ST.design = D.design.state;
      if (D.stage === 'build' || D.stage === 'done') { ST.plan = 'approved'; ST.planVer = 'Approved'; ST.repo = D.repo; ST.env = 'ok'; }
      if (D.stage === 'done') { ST.verify = 'done'; D.dod.forEach(r => r.res = 'pass'); ST.planVer = 'Done'; }
      ST.inputs = defaultInputs().filter(key => !!resolveInput(key));
      ST.tab = tabFromRoute(route);
      if (D.stage === 'build') seedMekongRun();
    }

    /* ====================================================================== agents: one PTY session each (simulated) */
    const agentName = id => 'st' + id.replace('.', '-');
    const byName = n => RUN.agents.find(a => a.name === n);
    const briefDir = () => (D.dir || '.procheck\\scaffolding') + '\\briefs';
    const makeAgent = PC.agents.make;
    function subScript(n, s) {
      const out = [ln('t-dim', `> Read ${briefDir()}\\_context.md, then ${briefDir()}\\subtask-${s.id}.md, and carry out subtask ${s.id} exactly. Write your report to reports\\subtask-${s.id}.md, then reply DONE.`),
        ln('t-info', '● Read  briefs\\_context.md'), ln('t-info', `● Read  briefs\\subtask-${s.id}.md`), ln('t-info', '● Read  docs\\2.architecture-overview.md  §3 §5 §6'),
        ln('t-dim', `✻ Planning the files for ${s.owns[0]}…`)];
      s.owns.forEach((o, i) => out.push(ln('t-ok', `  + ${o}  (${3 + (i * 5 + n * 3) % 9} files)`)));
      if (s.block) out.push({ block: s.block });
      out.push(ln('t-cmd', '$ ' + (s.check || 'build ' + s.owns[0])), ln('t-dim', '  …'), ln('t-ok', '  ✓ ' + (s.ok || 'build succeeded, 0 errors')));
      out.push(ln('t-info', `● Write reports\\subtask-${s.id}.md`), ln('t-ok', 'DONE'));
      return out;
    }
    function spawnSubs(i) {
      const tk = TASKS[i];
      RUN.agents = RUN.agents.filter(a => a.role === 'master');
      tk.subs.forEach(s => RUN.agents.push(makeAgent({ name: agentName(s.id), role: 'sub', subtask: s.id, owns: s.owns, task: i, script: subScript(i + 1, s) })));
    }
    const subsDone = i => TASKS[i].subs.every(s => (byName(agentName(s.id)) || {}).status === 'done');
    function taskFlow(i) {
      const tk = TASKS[i], n = i + 1, names = tk.subs.map(s => agentName(s.id));
      return [
        { act: () => { tk.state = 'running'; } },
        ln('t-info', `▸ Task ${n}/${TASKS.length}: ${tk.c}`),
        ln('t-info', `● Write  briefs\\subtask-${tk.subs.map(s => s.id).join('.md, subtask-')}.md`),
        { act: () => spawnSubs(i) },
        ...tk.subs.map(s => ln('t-dim', `● procheck.agent_spawn ${agentName(s.id)} · claude · sonnet · owns ${s.owns.join(', ')}`)),
        ln('t-dim', `● procheck.agent_prompt × ${names.length} (parallel)`),
        ...afterSubs(i),
      ];
    }
    function afterSubs(i) {
      const tk = TASKS[i];
      return [
        ln('t-dim', `● procheck.agent_wait ${tk.subs.map(s => agentName(s.id)).join(' ')}`),
        { wait: () => subsDone(i), label: L2(`Waiting for ${tk.subs.length} agents`, `Đang chờ ${tk.subs.length} agent`) },
        ln('t-info', '● Read  reports\\subtask-*.md'),
        ln('t-cmd', '$ ' + tk.verify.split(' → ')[0]),
        ln('t-ok', '  ✓ Verify passed'),
        { act: () => commitTask(i) },
        { act: () => nextTask(i) },
      ];
    }
    function master() { return byName('master'); }
    function say(cls, text) { const m = master(); if (m) m.lines.push([cls, text]); }
    function commitTask(i) {
      const tk = TASKS[i];
      tk.sha = sha(); tk.state = 'done';
      say('t-ok', `● procheck.run_commit → ${tk.sha} ${tk.c}`);
      say('t-ok', `● procheck.plan_tick Task ${i + 1}`);
    }
    function nextTask(i) {
      if (ST.pauseAfter) { ST.pauseAfter = false; ST.paused = i + 1; say('t-warn', L2(`⏸ Paused after Task ${i + 1}, as you asked.`, `⏸ Tạm dừng sau Task ${i + 1} theo yêu cầu của bạn.`)); master().status = 'idle'; return; }
      if (i + 1 < TASKS.length) master().script.push(...taskFlow(i + 1));
      else startVerify();
    }
    function resumeRun() {
      const i = ST.paused; ST.paused = null;
      if (i == null) return;
      say('t-info', L2('▶ Resumed by you.', '▶ Bạn đã cho chạy tiếp.'));
      if (i < TASKS.length) master().script.push(...taskFlow(i)); else startVerify();
      master().status = 'working';
    }

    /* verify: tester runs every DoD row; a failure gets a fixer, then the row is checked again */
    function testerScript(rows) {
      const out = [ln('t-dim', '> Run every row of §4 Definition of Done and report each result. Do not fix anything.')];
      rows.forEach(r => {
        const fail = r.flaky && !r.fixed;
        out.push(ln('t-cmd', '$ ' + r.how.split(' → ')[0]), fail ? ln('t-err', '  ✗ Fail · ' + r.c) : ln('t-ok', '  ✓ Pass · ' + r.c));
        out.push({ act: () => { r.res = fail ? 'fail' : 'pass'; } });
      });
      out.push(ln('t-info', '● Write reports\\dod.md'), ln('t-ok', 'DONE'));
      return out;
    }
    function startVerify() {
      ST.stage = 'verify'; ST.verify = 'running';
      if (ST.tab === 'build') ST.tab = 'verify';
      RUN.agents = RUN.agents.filter(a => a.role === 'master');
      say('t-info', L2('▸ All tasks committed. Spawning the tester.', '▸ Mọi task đã commit. Khởi chạy tester.'));
      runTester(D.dod);
    }
    function runTester(rows) {
      RUN.agents = RUN.agents.filter(a => a.role === 'master' || a.role === 'fixer');
      rows.forEach(r => { r.res = 'run'; });
      RUN.agents.push(makeAgent({ name: 'tester', role: 'tester', script: testerScript(rows) }));
      say('t-dim', '● procheck.agent_spawn tester · claude · sonnet');
      master().script.push({ wait: () => byName('tester').status === 'done', label: L2('Waiting for the tester', 'Đang chờ tester') }, { act: afterTester });
    }
    function afterTester() {
      const failed = D.dod.filter(r => r.res === 'fail');
      if (!failed.length) { finishAll(); return; }
      failed.forEach(r => { r.fixed = true; });
      say('t-warn', L2(`  ${failed.length} DoD row failed: ${failed.map(r => r.c).join(', ')}. Spawning a fixer.`, `  ${failed.length} dòng DoD lỗi: ${failed.map(r => r.c).join(', ')}. Khởi chạy fixer.`));
      RUN.agents.push(makeAgent({ name: 'fix-1', role: 'fixer', script: [ln('t-dim', '> Fix the failing DoD row. Touch only what the failure needs.'), ln('t-info', '● Read  reports\\dod.md'), ln('t-info', '● Read  deploy\\docker-compose\\docker-compose.yml'), ln('t-warn', '  ~ healthcheck start_period 10s → 40s'), ln('t-cmd', '$ ' + failed[0].how.split(' → ')[0]), ln('t-ok', '  ✓ healthy'), ln('t-ok', 'DONE')] }));
      master().script.push({ wait: () => byName('fix-1').status === 'done', label: L2('Waiting for the fixer', 'Đang chờ fixer') }, ln('t-ok', '● procheck.run_commit → ' + sha() + ' fix(dev): wait for the database before starting'), { act: () => runTester(failed) });
    }
    function finishAll() {
      ST.verify = 'done'; ST.stage = 'done'; ST.planVer = 'Done';
      say('t-ok', L2('✓ Every DoD row passes. Plan set to Version: Done.', '✓ Mọi dòng DoD đều đạt. Kế hoạch chuyển sang Version: Done.'));
      PC.toast(L2('Scaffolding verified. Review and merge the branch to finish.', 'Scaffolding đã được kiểm chứng. Review và merge nhánh để hoàn tất.'), { tone: 'success', icon: 'check-circle-2' });
    }

    /* mekong: a run already in progress (task 4, one subagent waiting for you) */
    function seedMekongRun() {
      const m = makeAgent({ name: 'master', role: 'master', model: 'opus', t0: Date.now() - 47 * 60000 });
      const hist = [ln('t-dim', '> /scaffolding-build  plan: .procheck\\scaffolding\\scaffolding-plan.md (Approved)'), ln('t-dim', `[procheck] worktree ${P.dir}\\.procheck\\worktrees\\scaffold · branch scaffold/initial`)];
      TASKS.slice(0, 3).forEach((tk, i) => hist.push(ln('t-info', `▸ Task ${i + 1}/6: ${tk.c}`), ln('t-dim', `  ${tk.subs.length} subagents · verify passed`), ln('t-ok', `● procheck.run_commit → ${tk.sha}`)));
      hist.push(...taskFlow(3).filter(x => x.l).slice(0, 6));
      m.lines = hist.map(x => x.l);
      m.script = afterSubs(3);
      RUN.agents = [m];
      TASKS[3].subs.forEach((s, k) => {
        const a = makeAgent({ name: agentName(s.id), role: 'sub', subtask: s.id, owns: s.owns, task: 3, script: subScript(4, s), t0: Date.now() - (7 - k) * 60000 });
        const stop = [8, 4, 7][k];
        a.lines = a.script.slice(0, stop).filter(x => x.l).map(x => x.l);
        a.idx = k === 2 ? stop + 1 : stop;
        RUN.agents.push(a);
      });
      const b = byName('st4-3'); b.status = 'blocked'; b.block = TASKS[3].subs[2].block;
    }

    /* design and plan agents (red-river walkthrough) */
    function startDesign() {
      ST.design = 'reading';
      const intro = P.state.initial.status === 'skipped' ? [ln('t-info', L2('● The Initial phase was skipped: reading the client documents instead of a project overview.', '● Đã bỏ qua giai đoạn Khởi tạo: đọc tài liệu khách hàng thay cho project overview.'))] : [];
      RUN.agents = [makeAgent({ name: 'architect', role: 'architect', model: 'opus', script: [
        ln('t-dim', `> /scaffolding-design  inputs: ${ST.inputs.length}`),
        ...intro,
        ...ST.inputs.map(readLine),
        ln('t-dim', '✻ Drafting every section for myself…'),
        ln('t-info', '● procheck.ask_human  4 questions · round 1'),
        { act: () => { ST.design = 'asking'; } },
        { wait: () => ST.design === 'drafting', label: L2('Waiting for your answers', 'Đang chờ bạn trả lời') },
        ln('t-dim', '  answers received'),
        ln('t-info', '● Write  docs\\2.architecture-overview.md  (Version: Draft)'),
        ln('t-ok', '  ✓ 6 sections · 2 Mermaid diagrams render'),
        { act: () => { ST.design = 'review'; D.design.ver = 'v1'; D.design.history.push(['v1', today(), 'Draft', '']); } },
        ln('t-info', L2('● Asked you to review the draft.', '● Đã nhờ bạn review bản nháp.')),
      ] })];
    }
    const today = () => new Date().toISOString().slice(0, 10);
    function startPlan() {
      ST.plan = 'repo';
      RUN.agents = [makeAgent({ name: 'master', role: 'master', model: 'opus', script: [
        ln('t-dim', '> /scaffolding-build'),
        ln('t-info', '● Read  docs\\2.architecture-overview.md  (Approved)'),
        ln('t-info', '● procheck.ask_human  ' + L2('Where does the repository live?', 'Repository nằm ở đâu?')),
        { wait: () => !!ST.repo, label: L2('Waiting for the repository', 'Đang chờ repository') },
        ln('t-cmd', '$ git -C ' + '"{repo}" rev-parse --is-inside-work-tree'),
        ln('t-ok', L2('  ✓ git repository · empty · branch main', '  ✓ git repository · trống · nhánh main')),
        { act: () => { ST.env = 'checking'; } },
        ...D.env.map(r => ln('t-cmd', '$ ' + r[0].toLowerCase().replace(/[^a-z]/g, '') + ' --version')),
        { act: () => { ST.env = 'checked'; } },
        { wait: () => envOk(), label: L2('Waiting for missing tools', 'Đang chờ cài công cụ còn thiếu') },
        ln('t-ok', L2('  ✓ every tool is OK', '  ✓ mọi công cụ đều OK')),
        { act: () => { ST.plan = 'drafting'; } },
        ln('t-info', '● Write  .procheck\\scaffolding\\scaffolding-plan.md  (Version: Draft)'),
        ln('t-ok', L2(`  ✓ ${TASKS.length} tasks · ${TASKS.reduce((n, x) => n + x.subs.length, 0)} subtasks · ${D.dod.length} DoD rows`, `  ✓ ${TASKS.length} task · ${TASKS.reduce((n, x) => n + x.subs.length, 0)} subtask · ${D.dod.length} dòng DoD`)),
        { act: () => { ST.plan = 'review'; ST.planVer = 'Draft'; } },
        { wait: () => ST.plan === 'approved' && ST.stage === 'build', label: L2('Waiting for your approval', 'Đang chờ bạn duyệt') },
        ...taskFlow(0),
      ] })];
    }
    const envOk = () => D.env.every(r => r[3] === 'ok');

    /* ====================================================================== tick: advance every agent one step */
    function tick() {
      if (!D) return;
      RUN.agents.slice().forEach(a => { if (a.role === 'master' || a.role === 'architect' || Math.random() < 0.6) PC.agents.step(a); });
      const now = signature();
      if (now !== sig) render(); else drawTerms();
    }
    const signature = () => [ST.stage, ST.tab, ST.design, ST.plan, ST.env, ST.verify, ST.paused, ST.focus, ST.planVer, RUN.agents.map(a => a.name + a.status + (a.wait || '')).join(','), TASKS.map(x => x.state).join(''), D ? D.dod.map(r => r.res).join('') : ''].join('|');

    /* ====================================================================== locked phase state */
    const PH_META = { release: { b: 'var(--phase-release)' }, initial: { b: 'var(--phase-initial)' } };
    const LK_ICON = { done: 'check-circle-2', review: 'eye', wip: 'loader-circle', todo: 'circle-dashed', wait: 'hourglass', run: 'loader-circle', locked: 'lock' };
    function lockedHTML(c) {
      const met = c.pre.filter(r => r.st === 'done').length;
      const pre = c.pre.map(r => `<li class="k-${r.st}"><i data-lucide="${LK_ICON[r.st]}"></i><span class="tx">${esc(r.label)}${r.detail ? `<small>${esc(r.detail)}</small>` : ''}</span><span class="st">${r.stLabel || t('lk.st.' + r.st)}</span></li>`).join('');
      const prev = c.prev.map(b => `<div class="lk-bar" style="--_b:${PH_META[b.phase].b}"><div class="row between"><span>${t('phase.' + b.phase)} · <b>${b.pct}%</b></span><span class="text-subtle">${esc(b.note)}</span></div><div class="progress" style="margin-top:4px"><span style="width:${b.pct}%"></span></div></div>`).join('');
      return `<div class="lk">
        <header class="page-head">
          <div><span class="phase-chip phase-${c.phase}">${t('phase.' + c.phase)}</span><h1>${t('lk.title', { phase: t('phase.' + c.phase) })}</h1>
            <div class="meta"><span class="badge badge-outline"><i data-lucide="lock"></i>${t('lk.badge')}</span><span>${esc(c.gate)}</span></div></div>
          <div class="actions"><a class="btn btn-secondary" href="#/overview?p=${P.id}">${t('lk.view')}</a><a class="btn btn-primary" href="${c.cta.href}">${esc(c.cta.label)}<i data-lucide="arrow-right"></i></a></div>
        </header>
        <section class="card">
          <div class="lk-cols">
            <div class="lk-col"><div class="panel-head"><h4>${t('lk.does')}</h4></div><ol class="lk-does">${c.does.map((d, i) => `<li><span class="n">${i + 1}.</span><span>${esc(d)}</span></li>`).join('')}</ol></div>
            <div class="lk-col"><div class="panel-head"><h4>${t('lk.pre')}</h4><span class="text-xs text-subtle">${t('lk.met', { n: met, m: c.pre.length })}</span></div><ul class="lk-pre">${pre}</ul></div>
          </div>
          <div class="lk-foot"><span class="cap">${t('lk.prev')}</span>${prev}</div>
        </section>
      </div>`;
    }
    function initialPrereqs() {
      const I = P.state.initial, s = I.steps || {}, art = id => (I.artifacts || []).find(a => a.id === id);
      const map = { done: 'done', in_review: 'review', in_progress: 'wip', not_started: 'todo', draft: 'wip', approved: 'done' };
      const aLabel = a => t('sc.as.' + a.status);
      const brd = art('brd'), scope = art('scope'), meetings = I.meetings || [];
      const rows = [
        { st: map[s.discovery] || 'todo', label: t('sc.pre.discovery'), detail: t('sc.pd.discovery', { m: meetings.length, s: (I.sources || []).length, i: meetings.filter(m => m.insights).length }) },
        { st: map[s.requirements] || 'todo', label: t('sc.pre.requirements'), detail: brd ? t('sc.pd.brd', { v: brd.version, s: aLabel(brd), n: I.requirements }) : t('sc.pd.nobrd', { n: I.requirements }) },
        { st: map[s.scope] || 'todo', label: t('sc.pre.scope'), detail: scope ? t('sc.pd.scope', { v: scope.version, s: aLabel(scope) }) : t('sc.pd.none') },
        { st: map[s.estimation] || 'todo', label: t('sc.pre.estimation'), detail: t('sc.pd.none') },
        { st: map[s.signoff] || 'todo', label: t('sc.pre.sow'), detail: t('sc.pd.sow') },
      ];
      if (I.questions && I.questions.blocking > 0) rows.splice(4, 0, { st: 'wait', stLabel: t('sc.st.blocked'), label: t('sc.pre.blocking'), detail: t('sc.pd.blocking', { o: I.questions.open, b: I.questions.blocking }) });
      return rows;
    }
    function renderLocked() {
      const I = P.state.initial, stepsDone = Object.values(I.steps || {}).filter(v => v === 'done').length;
      $('mainRoot').classList.add('hidden'); $('lockedRoot').classList.remove('hidden');
      $('lockedRoot').innerHTML = lockedHTML({
        phase: 'release', gate: PC.L(SC.gate), does: [t('sc.lk.do1'), t('sc.lk.do2'), t('sc.lk.do3')], pre: initialPrereqs(),
        prev: [{ phase: 'initial', pct: P.progress.initial, note: t('lk.steps', { d: stepsDone, n: 5 }) }],
        cta: { href: PC.href('initial?p=' + P.id), label: t('lk.cta', { phase: t('phase.initial') }) },
      });
      PC.refresh($('lockedRoot'));
    }

    /* ====================================================================== header, stage strip, attention */
    const repoPath = () => ST.repo ? ST.repo.path : P.dir;
    function headerHTML() {
      return `<header class="page-head"><div><span class="phase-chip phase-release">${t('phase.release')}</span><h1>Scaffolding</h1>
          <div class="subtitle">${L2('Design the architecture with an agent, plan the scaffold, then let a master agent build it with parallel subagents you can watch and steer.', 'Thiết kế kiến trúc cùng agent, lập kế hoạch scaffold, rồi để agent master dựng nó với các subagent song song mà bạn theo dõi và điều khiển được.')}</div></div>
        <div class="actions"><button class="btn btn-secondary" data-act="terminal"><i data-lucide="terminal"></i>${L2('Open in terminal', 'Mở trong terminal')}</button><button class="btn btn-secondary" data-act="vscode"><i data-lucide="code"></i>${L2('Open in VS Code', 'Mở bằng VS Code')}</button></div></header>`;
    }
    const STAGES = ['design', 'plan', 'build', 'verify'];
    const STAGE_NAME = { design: () => L2('Design', 'Thiết kế'), plan: () => L2('Plan', 'Kế hoạch'), build: () => L2('Build', 'Dựng'), verify: () => L2('Verify', 'Kiểm chứng') };
    function stageInfo(k) {
      const doneTasks = TASKS.filter(x => x.state === 'done').length, pass = D.dod.filter(r => r.res === 'pass').length;
      const blocked = RUN.agents.filter(a => a.status === 'blocked').length;
      if (k === 'design') {
        const m = { none: [L2('Not started', 'Chưa bắt đầu'), ''], reading: [L2('Agent reading', 'Agent đang đọc'), 'brand'], asking: [L2('Your answers needed', 'Cần bạn trả lời'), 'warning'], drafting: [L2('Drafting', 'Đang soạn'), 'brand'], review: [L2('Review the draft', 'Duyệt bản nháp'), 'warning'], approved: [L2('Approved', 'Đã duyệt'), 'success'] }[ST.design];
        return { st: ST.design === 'approved' ? 'done' : 'current', badge: m, meta: '2.architecture-overview.md' + (D.design.ver ? ' · ' + D.design.ver : '') };
      }
      if (k === 'plan') {
        if (ST.design !== 'approved') return { st: 'locked', meta: L2('After the design is approved', 'Sau khi thiết kế được duyệt') };
        const m = { none: [L2('Not started', 'Chưa bắt đầu'), ''], repo: [L2('Choose the repository', 'Chọn repository'), 'warning'], drafting: [L2('Drafting', 'Đang soạn'), 'brand'], review: [L2('Review the plan', 'Duyệt kế hoạch'), 'warning'], approved: [L2('Approved', 'Đã duyệt'), 'success'] }[ST.plan];
        return { st: ST.plan === 'approved' ? 'done' : 'current', badge: m, meta: L2(`${TASKS.length} tasks · ${D.dod.length} DoD rows`, `${TASKS.length} task · ${D.dod.length} dòng DoD`) };
      }
      if (k === 'build') {
        if (ST.plan !== 'approved') return { st: 'locked', meta: L2('After the plan is approved', 'Sau khi kế hoạch được duyệt') };
        const done = doneTasks === TASKS.length;
        const badge = done ? [L2('Done', 'Xong'), 'success'] : blocked ? [L2(`${blocked} needs you`, `${blocked} cần bạn`), 'warning'] : ST.paused != null ? [L2('Paused', 'Tạm dừng'), ''] : ST.stage === 'build' ? [L2('Running', 'Đang chạy'), 'brand'] : [L2('Ready', 'Sẵn sàng'), ''];
        return { st: done ? 'done' : 'current', badge, meta: L2(`${doneTasks} of ${TASKS.length} tasks committed`, `Đã commit ${doneTasks}/${TASKS.length} task`) };
      }
      if (ST.verify === 'locked') return { st: 'locked', meta: L2('After the last task', 'Sau task cuối') };
      const badge = ST.verify === 'done' ? [L2('All pass', 'Đạt hết'), 'success'] : [L2('Tester running', 'Tester đang chạy'), 'brand'];
      return { st: ST.verify === 'done' ? 'done' : 'current', badge, meta: L2(`${pass} of ${D.dod.length} DoD rows pass`, `Đạt ${pass}/${D.dod.length} dòng DoD`) };
    }
    function stripHTML() {
      return `<nav class="stg">${STAGES.map((k, i) => {
        const s = stageInfo(k);
        const num = s.st === 'done' ? '<i data-lucide="check"></i>' : s.st === 'locked' ? '<i data-lucide="lock"></i>' : i + 1;
        const badge = s.badge && s.badge[0] ? `<span class="badge ${s.badge[1] ? 'badge-' + s.badge[1] : 'badge-outline'}">${s.badge[0]}</span>` : '';
        return `<button class="is-${s.st} ${ST.tab === k ? 'is-active' : ''}" data-act="tab" data-tab="${k}" ${s.st === 'locked' ? 'aria-disabled="true"' : ''}><span class="top"><span class="num">${num}</span><b>${STAGE_NAME[k]()}</b>${badge}</span><span class="meta">${esc(s.meta)}</span></button>`;
      }).join('')}</nav>`;
    }

    /* ====================================================================== panes */
    const ROLE = { master: () => L2('Master · runs the plan', 'Master · chạy kế hoạch'), architect: () => L2('Architect · scaffolding-design', 'Architect · scaffolding-design'), tester: () => L2('Tester · verifies only', 'Tester · chỉ kiểm chứng'), fixer: () => L2('Fixer · DoD failure', 'Fixer · lỗi DoD') };
    const roleLabel = a => a.role === 'sub' ? 'Subtask ' + a.subtask : ROLE[a.role]();
    const panesHTML = list => PC.agents.panes(list, { focus: ST.focus, role: roleLabel });
    const drawTerms = () => PC.agents.draw(RUN.agents);

    /* ====================================================================== stage: design */
    const fileExt = name => (String(name).split('.').pop() || '').toUpperCase();
    const fmtBytes = n => n >= 1024 ** 3 ? (n / 1024 ** 3).toFixed(1) + ' GB' : n >= 1024 ** 2 ? (n / 1024 ** 2).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
    const approvedArtifacts = () => ((PC.data.artifacts || {})[P.id] || { items: [] }).items.filter(a => a.ph === 'initial' && a.st === 'approved');
    const inputKey = (type, id) => type + ':' + id;
    const defaultInputs = () => { const i = D.design.inputs || { artifacts: [], sources: [] }; return i.artifacts.map(id => inputKey('a', id)).concat(i.sources.map(id => inputKey('s', id))); };
    function resolveInput(key) {
      const id = key.slice(2);
      if (key[0] === 'a') {
        const a = approvedArtifacts().find(x => x.id === id);
        return a && { key, icon: a.icon, name: a.title, sub: t('sc.in.artifact'), ver: 'v' + a.vers.length, path: 'artifacts\\' + id + '.md' };
      }
      const s = PC.sources().find(x => x.id === id);
      return s && { key, icon: PC.srcKind(s.kind).icon, name: s.name, sub: fileExt(s.name) + ' · ' + s.size, ver: null, path: 'sources\\' + s.name };
    }
    const inputName = key => (resolveInput(key) || { name: key }).name;
    const readLine = key => { const r = resolveInput(key); return ln('t-info', '● Read  ' + r.path + (r.ver ? '  (' + r.ver + ')' : '')); };
        const versionBadge = r => r.ver ? `<span class="badge badge-outline">${r.ver}</span>` : '<span></span>';
    const inputsCount = () => `<span class="text-xs text-subtle">${t('sc.in.count', { n: ST.inputs.length })}</span>`;
    const inputsButtons = () => `<button class="btn btn-secondary btn-sm" data-act="in-add"><i data-lucide="library"></i>${t('sc.in.add')}</button><button class="btn btn-secondary btn-sm" data-act="in-upload"><i data-lucide="upload"></i>${t('sc.in.upload')}</button>`;
    function inputRowHTML(r, editable) {
      const remove = editable ? `<button class="btn btn-ghost btn-icon btn-sm" data-act="in-remove" data-key="${r.key}" title="${esc(t('sc.in.remove'))}"><i data-lucide="x"></i></button>` : '';
      return `<div class="in-row ${editable ? '' : 'is-readonly'}"><i data-lucide="${r.icon}"></i><div class="nm"><b title="${esc(r.name)}">${esc(r.name)}</b><small>${esc(r.sub)}</small></div>${versionBadge(r)}${remove}</div>`;
    }
    function inputsListHTML(editable) {
      const rows = ST.inputs.map(resolveInput).filter(Boolean);
      if (!rows.length) return `<div class="in-list" data-in-drop><div class="dropzone" data-act="in-upload"><i data-lucide="cloud-upload" class="icon-lg"></i><b style="color:var(--fg-default);font-weight:500">${t('sc.in.empty')}</b><span class="hint" style="max-width:360px">${t('sc.in.empty.d')}</span></div></div>`;
      const body = rows.map(r => inputRowHTML(r, editable)).join('');
      return editable ? `<div class="in-list" data-in-drop>${body}<div class="in-hint">${t('sc.in.drop')}</div></div>` : `<div class="in-list">${body}</div>`;
    }
    function inputsCardHTML() {
      return `<section class="card"><div class="ph"><i data-lucide="files" class="icon-sm text-subtle"></i><h4>${t('sc.in.title')}</h4><span class="badge badge-outline">${t('sc.in.used', { v: D.design.ver })}</span>${inputsCount()}</div>
        <div class="ps">${inputsListHTML(false)}<p class="in-note">${t('sc.in.locked')}</p></div></section>`;
    }
    function inputsStartHTML() {
      const skipped = P.state.initial.status === 'skipped';
      const note = !ST.inputs.length ? `<p class="in-note text-warning">${t('sc.in.need')}</p>` : skipped ? `<p class="in-note">${L2('The Initial phase was skipped, so the client documents replace the approved project overview.', 'Giai đoạn Khởi tạo đã bỏ qua nên tài liệu khách hàng thay cho project overview đã duyệt.')}</p>` : '';
      return `<div class="ps"><div class="in-head"><h5>${t('sc.in.title')}</h5>${inputsCount()}<div class="acts">${inputsButtons()}</div></div>${inputsListHTML(true)}${note}</div>`;
    }

    function uploadedSource(file, seq) {
      const kind = PC.srcKindOf(file.name), unit = PC.srcKind(kind).unit;
      return PC.srcItem('up-' + Date.now().toString(36) + '-' + seq, kind, file.name, fmtBytes(file.size || 600 * 1024), unit ? Math.ceil(Math.random() * 30) + 1 : null, today(), []);
    }
    function addUploaded(files) {
      if (!files.length) return;
      const added = files.map((f, i) => uploadedSource(f, i));
      PC.sources().unshift(...added);
      ST.inputs.push(...added.map(s => inputKey('s', s.id)));
      PC.toast(t('sc.in.uploaded', { n: added.length }), { icon: 'upload' });
      render();
    }
    function chooseFiles() {
      const picker = document.createElement('input');
      picker.type = 'file'; picker.multiple = true;
      picker.onchange = () => addUploaded(Array.from(picker.files));
      picker.click();
    }
    function pickerRowHTML(r, picked) {
      return `<label class="in-pick" data-find="${esc((r.name + ' ' + r.sub).toLowerCase())}"><input type="checkbox" data-pk="${r.key}" ${picked.has(r.key) ? 'checked' : ''}><i data-lucide="${r.icon}"></i><div class="nm"><b title="${esc(r.name)}">${esc(r.name)}</b><small>${esc(r.sub)}</small></div>${versionBadge(r)}</label>`;
    }
    const pickerKeys = () => approvedArtifacts().map(a => inputKey('a', a.id)).concat(PC.sources().map(s => inputKey('s', s.id)));
    function pickerBodyHTML(picked) {
      const arts = approvedArtifacts().map(a => resolveInput(inputKey('a', a.id)));
      const srcs = PC.sources().map(s => resolveInput(inputKey('s', s.id)));
      const group = (title, rows, empty) => `<div class="in-grp"><div class="in-group">${title}</div>${rows.length ? rows.map(r => pickerRowHTML(r, picked)).join('') : `<p class="in-none">${empty}</p>`}</div>`;
      return `<div class="in-pick-tools"><div class="input-group"><i data-lucide="search" class="icon-sm"></i><input class="input" id="inFind" placeholder="${esc(t('sc.in.pick.search'))}"></div></div>
        <div class="in-pick-list">${arts.length ? group(t('sc.in.pick.art'), arts, '') : ''}${group(t('sc.in.pick.src'), srcs, t('sc.in.pick.nosrc'))}<p class="in-none" id="inNone" hidden>${t('sc.in.pick.none')}</p></div>
        <div class="in-pick-sum" id="inSum"></div>`;
    }
    function filterPicker(root, query) {
      let shown = 0;
      root.querySelectorAll('.in-grp').forEach(g => {
        const rows = Array.from(g.querySelectorAll('.in-pick'));
        rows.forEach(r => { r.hidden = !r.dataset.find.includes(query); });
        const any = rows.some(r => !r.hidden);
        shown += rows.filter(r => !r.hidden).length;
        g.hidden = rows.length > 0 && !any;
      });
      root.querySelector('#inNone').hidden = shown > 0 || !query;
    }
    function applyPicked(picked) {
      const kept = ST.inputs.filter(k => picked.has(k));
      ST.inputs = kept.concat(pickerKeys().filter(k => picked.has(k) && !kept.includes(k)));
      render();
    }
    function openInputPicker() {
      const picked = new Set(ST.inputs);
      const m = PC.modal({ title: t('sc.in.pick.title'), width: 640, body: pickerBodyHTML(picked),
        actions: [{ label: t('common.cancel'), kind: 'ghost' }, { label: t('sc.in.pick.apply'), kind: 'primary', icon: 'check', onClick: () => applyPicked(picked) }] });
      const sum = m.el.querySelector('#inSum');
      const drawSum = () => { sum.textContent = t('sc.in.pick.sum', { n: picked.size }); };
      m.el.addEventListener('change', e => { if (e.target.dataset.pk) { e.target.checked ? picked.add(e.target.dataset.pk) : picked.delete(e.target.dataset.pk); drawSum(); } });
      m.el.addEventListener('input', e => { if (e.target.id === 'inFind') filterPicker(m.el, e.target.value.trim().toLowerCase()); });
      drawSum();
    }
    function designStartHTML() {
      return `<section class="card"><div class="ph"><i data-lucide="network" class="icon-sm text-subtle"></i><h4>${L2('Architecture overview', 'Tổng quan kiến trúc')}</h4><span class="badge badge-outline">${L2('Not started', 'Chưa bắt đầu')}</span>
          <div class="acts"><button class="btn btn-ai is-primary" data-act="design-start" ${ST.inputs.length ? '' : 'disabled'}><i data-lucide="sparkles"></i>${L2('Start design', 'Bắt đầu thiết kế')}</button></div></div>
        <div class="cols2"><div class="ps"><h5>${L2('How it works', 'Cách làm')}</h5><ol class="bul">
            <li>${L2('An architect agent reads the inputs and drafts every section for itself.', 'Agent architect đọc đầu vào và tự soạn trước mọi phần.')}</li>
            <li>${L2('It asks you only the decisions it cannot make: at most 4 per round, its recommendation first.', 'Nó chỉ hỏi bạn những quyết định nó không tự đưa ra được: tối đa 4 câu mỗi vòng, đáp án khuyến nghị đứng đầu.')}</li>
            <li>${L2('It writes docs/2.architecture-overview.md as a draft; you review until you approve it.', 'Nó ghi docs/2.architecture-overview.md dạng nháp; bạn review cho tới khi duyệt.')}</li></ol></div>
          ${inputsStartHTML()}</div></section>`;
    }
    function questionsHTML() {
      const qs = D.design.questions;
      return `<section class="card" style="margin-top:var(--space-4)"><div class="ph"><i data-lucide="message-circle-question" class="icon-sm text-subtle"></i><h4>${L2('Decisions for you · round 1', 'Quyết định cho bạn · vòng 1')}</h4><span class="text-xs text-subtle">${L2('Recommendation first', 'Khuyến nghị đứng đầu')}</span>
          <div class="acts"><button class="btn btn-primary btn-sm" data-act="design-answer"><i data-lucide="send"></i>${L2('Send answers', 'Gửi câu trả lời')}</button></div></div>
        ${qs.map((q, i) => `<div class="dq"><div class="q"><span class="n">${i + 1}.</span>${esc(q.q)}</div>${q.opts.map((o, k) => `<label class="opt"><input type="radio" name="q${i}" value="${k}" ${(ST.answers[i] == null ? k === 0 : ST.answers[i] === k) ? 'checked' : ''}><span>${esc(o[0])}${k === 0 ? `<span class="rec">${L2('Recommended', 'Khuyến nghị')}</span>` : ''}<small>${esc(o[1])}</small></span></label>`).join('')}
          <label class="opt"><input type="radio" name="q${i}" value="other"><span>${L2('Other…', 'Khác…')}</span></label></div>`).join('')}</section>`;
    }
    function decisionItemHTML(d) {
      const others = d.opts.filter((o, k) => k !== d.pick);
      return `<li class="dec-item"><div class="dec-top"><span class="q">${esc(d.q)}</span><span class="r">${L2('Round', 'Vòng')} ${d.round}</span></div>
        <div class="dec-pick">${esc(d.opts[d.pick])}${d.pick === 0 ? `<small>${L2('recommended', 'khuyến nghị')}</small>` : ''}</div>
        ${others.length ? `<div class="dec-alt">${L2('Not chosen', 'Không chọn')}: ${others.map(esc).join(' · ')}</div>` : ''}</li>`;
    }
    function decisionsHTML() {
      const list = D.design.decisions || D.design.questions.map((q, i) => ({ q: q.q, opts: q.opts.map(o => o[0]), pick: ST.answers[i] || 0, round: 1 }));
      return `<section class="card"><div class="ph"><i data-lucide="list-checks" class="icon-sm text-subtle"></i><h4>${L2('Decisions you made', 'Quyết định của bạn')}</h4><span class="text-xs text-subtle">${list.length}</span></div>
        <ul class="dec-list">${list.map(decisionItemHTML).join('')}</ul></section>`;
    }
    const STATE_LABEL = { existing: () => L2('existing', 'có sẵn'), new: () => L2('new', 'mới') };
    const serviceRowHTML = (r, i) => `<tr><td class="n">${i + 1}</td><td class="cat">${esc(r.catalog)}</td><td>${esc(r.description)}<span class="meta"><code>${esc(r.service)}</code> · ${esc(r.tech)}</span></td></tr>`;
    function servicesTableHTML(rows) {
      return `<div class="table-wrap"><table class="table svc-table"><thead><tr><th style="width:44px">#</th><th style="width:200px">Catalog</th><th>${L2('Description', 'Mô tả')}</th></tr></thead>
        <tbody>${rows.map(serviceRowHTML).join('')}</tbody></table></div>`;
    }
    function insertPath(root, row) {
      const node = row.path.replace(/\/$/, '').split('/').reduce((at, part) => {
        if (!at.kids.has(part)) at.kids.set(part, { kids: new Map() });
        return at.kids.get(part);
      }, root);
      node.row = row;
      return root;
    }
    function treeLines(node, prefix, out) {
      const kids = [...node.kids];
      kids.forEach(([name, child], i) => {
        const last = i === kids.length - 1;
        out.push({ label: `${prefix}${last ? '└── ' : '├── '}${name}/`, row: child.row });
        treeLines(child, prefix + (last ? '    ' : '│   '), out);
      });
      return out;
    }
    const dirComment = r => [r.description, r.stack, r.state && STATE_LABEL[r.state]()].filter(Boolean).join(' · ');
    function codebaseTreeHTML(rows) {
      const lines = treeLines(rows.reduce(insertPath, { kids: new Map() }), '', [{ label: '.' }]);
      const width = Math.max(...lines.map(l => l.label.length)) + 2;
      const text = lines.map(l => esc(l.label) + (l.row ? ' '.repeat(width - l.label.length) + `<span class="cm"># ${esc(dirComment(l.row))}</span>` : ''));
      return `<pre class="code cb-tree">${text.join('\n')}</pre>`;
    }
    function docHTML() {
      const g = D.design, ok = ST.design === 'approved';
      const open = `<a class="btn btn-ghost btn-sm" href="#/artifacts?p=${P.id}"><i data-lucide="arrow-up-right"></i>${L2('Open', 'Mở')}</a>`;
      const acts = ok ? open : open + `<button class="btn btn-primary btn-sm" data-act="design-approve"><i data-lucide="check"></i>${L2('Approve', 'Duyệt')}</button>`;
      const history = g.history.length ? `<div class="ps"><h5>${L2('Review history', 'Lịch sử review')}</h5>${g.history.map(h => `<div class="hist"><span class="v">${h[0]}</span><div class="grow">${esc(h[2])} · ${fmtDate(h[1])}${h[3] ? `<small>${esc(h[3])}</small>` : ''}</div></div>`).join('')}</div>` : '';
      return `<section class="card"><div class="ph"><i data-lucide="network" class="icon-sm text-subtle"></i><h4>2.architecture-overview.md</h4>
          <span class="badge ${ok ? 'badge-success' : 'badge-warning'}">Version: ${ok ? 'Approved' : 'Draft'}</span><span class="text-xs text-subtle">${g.ver || ''} · ${L2('Document language', 'Ngôn ngữ tài liệu')}: ${D.lang}</span><div class="acts">${acts}</div></div>
        <div class="ps"><h5>${L2('Context', 'Bối cảnh')}</h5><p class="text-sm" style="margin:0">${esc(g.context)}</p></div>
        <div class="ps"><h5>${L2('Services · by bounded context', 'Service · theo bounded context')}</h5>${servicesTableHTML(g.services)}</div>
        <div class="ps"><h5>${L2('Codebase · directory tree', 'Codebase · cây thư mục')}</h5>${codebaseTreeHTML(g.codebase)}</div>
        <div class="ps"><h5>${L2('Constraints', 'Ràng buộc')}</h5><ul class="bul">${g.constraints.map(c => `<li>${esc(c)}</li>`).join('')}</ul></div>
        ${history}</section>`;
    }
    function renderDesign() {
      const architect = RUN.agents.filter(a => a.role === 'architect');
      if (ST.design === 'none') return designStartHTML();
      const live = architect.length && (ST.design !== 'approved') ? `<div style="margin-bottom:var(--space-4)">${panesHTML(architect)}</div>` : '';
      if (ST.design === 'reading' || ST.design === 'drafting') return live;
      if (ST.design === 'asking') return live + questionsHTML();
      const next = ST.design === 'approved' && ST.plan === 'none' ? `<div class="alert alert-ai stage-note"><i data-lucide="arrow-right"></i><div class="grow">${L2('The design is approved. Next: the master agent checks the repository and the tools, then writes the plan.', 'Thiết kế đã duyệt. Tiếp theo: agent master kiểm tra repository và công cụ, rồi viết kế hoạch.')}</div><button class="btn btn-primary btn-sm" data-act="tab" data-tab="plan">${L2('Go to Plan', 'Sang Kế hoạch')}</button></div>` : '';
      return next + live + `<div class="col-stack">${docHTML()}${decisionsHTML()}${inputsCardHTML()}</div>`;
    }

    /* ====================================================================== stage: plan */
    function repoHTML() {
      if (!ST.repo) {
        return `<div class="ps"><h5>${L2('Target repository', 'Repository đích')}</h5>
          <p class="text-sm" style="margin:0 0 var(--space-3)">${L2('The master asks where the repository lives. Create one in the project folder, or link an empty folder or empty git repository.', 'Master hỏi repository nằm ở đâu. Tạo mới trong thư mục dự án, hoặc liên kết một thư mục trống hay git repository trống.')}</p>
          <div class="row gap-2 wrap"><button class="btn btn-primary btn-sm" data-act="repo-create"><i data-lucide="folder-plus"></i>${L2('Create', 'Tạo')} <span class="mono">${esc(P.dir + '\\' + D.newRepo)}</span></button><button class="btn btn-secondary btn-sm" data-act="repo-link"><i data-lucide="folder-symlink"></i>${L2('Link a folder', 'Liên kết thư mục')}</button></div></div>`;
      }
      const r = ST.repo, ex = r.kind === 'existing';
      return `<div class="ps"><h5>${L2('Target repository', 'Repository đích')}</h5>
        <dl class="kv2"><dt>${L2('Path', 'Đường dẫn')}</dt><dd><code>${esc(r.path)}</code></dd>
          <dt>${L2('Work branch', 'Nhánh làm việc')}</dt><dd><code>${esc(r.branch || 'scaffold/initial')}</code> ← <code>${esc(r.base || 'main')}</code></dd>
          <dt>Worktree</dt><dd><code>${esc(P.dir)}\\.procheck\\worktrees\\scaffold</code></dd>
          ${r.remote ? `<dt>Remote</dt><dd><code>${esc(r.remote)}</code></dd>` : ''}</dl>
        <div style="margin-top:var(--space-3)">
          <div class="chk ok"><i data-lucide="check-circle-2"></i><div class="grow">${L2('Is a git repository', 'Là git repository')}${r.kind === 'new' ? `<small>${L2('git init was run for you', 'Đã chạy git init cho bạn')}</small>` : ''}</div></div>
          <div class="chk ${ex ? 'warn' : 'ok'}"><i data-lucide="${ex ? 'triangle-alert' : 'check-circle-2'}"></i><div class="grow">${ex ? L2('Contains existing code', 'Đã có mã nguồn') : L2('Empty enough to scaffold into', 'Đủ trống để dựng khung')}${ex ? `<small>${L2('Approved in the design: existing code is kept; subtasks only own new directories.', 'Đã chốt trong thiết kế: giữ mã hiện có; subtask chỉ sở hữu thư mục mới.')}</small>` : ''}</div></div></div></div>`;
    }
    function envStatusHTML(row, idle, checking) {
      if (idle) return '<span class="text-subtle">—</span>';
      if (checking) return '<span class="spinner" style="width:12px;height:12px"></span>';
      if (row[3] === 'ok') return '<span class="badge badge-success">OK</span>';
      return `<span class="badge badge-warning">${row[3] === 'missing' ? L2('Missing', 'Thiếu') : L2('Outdated', 'Cũ')}</span>`;
    }
    function envHTML() {
      const checking = ST.env === 'checking', idle = ST.env === 'idle';
      const rows = D.env.map(r => `<tr><td>${esc(r[0])}</td><td class="mono">${esc(r[1])}</td><td class="mono">${idle || checking ? '' : esc(r[2])}</td><td>${envStatusHTML(r, idle, checking)}</td></tr>`).join('');
      const pending = ST.env === 'checked' && !envOk();
      const note = pending ? `<div class="row gap-2 wrap" style="margin-top:var(--space-2)"><p class="text-xs text-warning grow" style="margin:0">${L2('The master waits until every row is OK. Install the missing tools on this PC, then check again.', 'Master chờ tới khi mọi dòng đều OK. Hãy cài các công cụ còn thiếu trên máy rồi kiểm tra lại.')}</p><button class="btn btn-secondary btn-sm" data-act="recheck"><i data-lucide="refresh-cw"></i>${L2('Check again', 'Kiểm tra lại')}</button></div>` : '';
      return `<div class="ps"><h5>${L2('Environment', 'Môi trường')}</h5><div class="table-wrap"><table class="table"><thead><tr><th>${L2('Tool', 'Công cụ')}</th><th>${L2('Required', 'Yêu cầu')}</th><th>${L2('Installed', 'Đã cài')}</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table></div>${note}</div>`;
    }
    function taskBlockHTML(tk, i) {
      const ic = tk.state === 'done' ? '<i data-lucide="check-circle-2"></i>' : tk.state === 'running' ? '<span class="spinner"></span>' : '<i data-lucide="circle-dashed"></i>';
      return `<div class="task is-${tk.state}"><div class="task-h">${ic}<span class="tn">Task ${i + 1}</span><code>${esc(tk.c)}</code>${tk.sha ? `<span class="sha">${tk.sha}</span>` : ''}</div>
        <p>${esc(tk.d)}</p>
        <div class="table-wrap"><table class="table"><thead><tr><th style="width:64px">Subtask</th><th>${L2('Description', 'Mô tả')}</th><th>${L2('Owns', 'Sở hữu')}</th></tr></thead>
          <tbody>${tk.subs.map(s => `<tr><td class="mono">${s.id}</td><td>${esc(s.d)}</td><td><span class="chips">${s.owns.map(o => `<span class="own">${esc(o)}</span>`).join('')}</span></td></tr>`).join('')}</tbody></table></div>
        <div class="vfy"><b>Verify</b><code>${esc(tk.verify)}</code></div></div>`;
    }
    function planDocHTML() {
      const ok = ST.plan === 'approved';
      const ver = ST.planVer || 'Draft';
      const acts = ok ? `<a class="btn btn-ghost btn-sm" href="javascript:void(0)" data-act="open-plan"><i data-lucide="arrow-up-right"></i>${L2('Open', 'Mở')}</a>`
        : `<a class="btn btn-ghost btn-sm" href="javascript:void(0)" data-act="open-plan"><i data-lucide="arrow-up-right"></i>${L2('Open', 'Mở')}</a><button class="btn btn-secondary btn-sm" data-act="plan-changes"><i data-lucide="message-square-diff"></i>${L2('Request changes', 'Yêu cầu sửa')}</button><button class="btn btn-primary btn-sm" data-act="plan-approve"><i data-lucide="check"></i>${L2('Approve and start build', 'Duyệt và bắt đầu dựng')}</button>`;
      return `<section class="section"><div class="card"><div class="ph"><i data-lucide="list-tree" class="icon-sm text-subtle"></i><h4>scaffolding-plan.md</h4>
          <span class="badge ${ver === 'Draft' ? 'badge-warning' : 'badge-success'}">Version: ${ver}</span><span class="text-xs text-subtle">${L2('One commit per task · subtasks run in parallel and own disjoint directories', 'Mỗi task một commit · subtask chạy song song và sở hữu thư mục không giao nhau')}</span><div class="acts">${acts}</div></div>
        ${TASKS.map(taskBlockHTML).join('')}</div></section>
        <section class="section"><div class="section-title"><div><h3>${L2('Definition of Done', 'Definition of Done')}</h3><div class="sub">${L2('The tester agent runs every row after the last task.', 'Agent tester chạy từng dòng sau task cuối.')}</div></div></div>
          ${dodTableHTML()}</section>
        <section class="section"><div class="section-title"><h3>${L2('Out of scope', 'Ngoài phạm vi')}</h3></div><div class="card"><div class="ps"><ul class="bul">${D.oos.map(o => `<li>${esc(o)}</li>`).join('')}</ul></div></div></section>`;
    }
    function renderPlan() {
      if (ST.design !== 'approved') return `<div class="card"><div class="empty"><span class="empty-icon"><i data-lucide="lock"></i></span><div><b style="color:var(--fg-strong)">${L2('The plan starts after the design is approved', 'Kế hoạch bắt đầu sau khi thiết kế được duyệt')}</b></div><button class="btn btn-secondary btn-sm" data-act="tab" data-tab="design">${L2('Go to Design', 'Sang Thiết kế')}</button></div></div>`;
      if (ST.plan === 'none') return `<div class="card"><div class="ph"><i data-lucide="list-tree" class="icon-sm text-subtle"></i><h4>${L2('Scaffolding plan', 'Kế hoạch scaffolding')}</h4><span class="badge badge-outline">${L2('Not started', 'Chưa bắt đầu')}</span>
          <div class="acts"><button class="btn btn-ai is-primary" data-act="plan-start"><i data-lucide="sparkles"></i>${L2('Prepare the plan', 'Chuẩn bị kế hoạch')}</button></div></div>
        <div class="ps"><ol class="bul"><li>${L2('Choose where the repository lives; the master checks that it is a git repository and empty enough.', 'Chọn nơi đặt repository; master kiểm tra đó là git repository và đủ trống.')}</li><li>${L2('It checks every tool the stack needs on this PC and waits until all are OK.', 'Nó kiểm tra mọi công cụ stack cần trên máy và chờ tới khi đều OK.')}</li><li>${L2('It writes the plan: tasks run in order, subtasks in parallel. You review until you approve.', 'Nó viết kế hoạch: task chạy tuần tự, subtask chạy song song. Bạn review cho tới khi duyệt.')}</li></ol></div></div>`;
      const m = RUN.agents.filter(a => a.role === 'master');
      const live = ST.plan !== 'approved' && m.length ? `<div style="margin-bottom:var(--space-4)">${panesHTML(m)}</div>` : '';
      const top = `<section class="section"><div class="card"><div class="cols2">${repoHTML()}${ST.repo ? envHTML() : `<div class="ps"><h5>${L2('Environment', 'Môi trường')}</h5><p class="text-sm text-subtle" style="margin:0">${L2('Checked after the repository is chosen.', 'Kiểm tra sau khi chọn repository.')}</p></div>`}</div></div></section>`;
      if (ST.plan === 'repo') return live + top;
      if (ST.plan === 'drafting') return live + top + `<div class="card"><div class="empty"><span class="spinner"></span><div>${L2('The master is writing scaffolding-plan.md…', 'Master đang viết scaffolding-plan.md…')}</div></div></div>`;
      return live + top + planDocHTML();
    }

    /* ====================================================================== stage: build */
    function taskListHTML() {
      return `<section class="card"><div class="ph"><h4>${L2('Tasks', 'Task')}</h4><span class="text-xs text-subtle">${TASKS.filter(x => x.state === 'done').length}/${TASKS.length}</span></div>
        ${TASKS.map((tk, i) => `<div class="tl-row is-${tk.state}">${tk.state === 'done' ? '<i data-lucide="check-circle-2"></i>' : tk.state === 'running' ? '<span class="spinner"></span>' : '<i data-lucide="circle-dashed"></i>'}
          <div class="grow" style="min-width:0"><b>Task ${i + 1}</b><code>${esc(tk.c)}</code><small>${tk.subs.length} subagents${tk.sha ? ` · <span class="sha">${tk.sha}</span>` : ''}</small></div></div>`).join('')}</section>`;
    }
    function runbarHTML() {
      const done = TASKS.filter(x => x.state === 'done').length, cur = TASKS.findIndex(x => x.state === 'running');
      const n = RUN.agents.filter(a => a.role === 'sub' && a.status !== 'done' && a.status !== 'stopped').length;
      const text = ST.paused != null ? L2(`Paused before Task ${ST.paused + 1}`, `Tạm dừng trước Task ${ST.paused + 1}`) : cur >= 0 ? L2(`Task ${cur + 1} of ${TASKS.length} · ${n} subagents working`, `Task ${cur + 1}/${TASKS.length} · ${n} subagent đang làm`) : L2('Starting…', 'Đang khởi động…');
      const pause = ST.paused != null ? `<button class="btn btn-primary btn-sm" data-act="resume"><i data-lucide="play"></i>${L2('Resume', 'Chạy tiếp')}</button>`
        : `<button class="btn ${ST.pauseAfter ? 'btn-soft' : 'btn-secondary'} btn-sm" data-act="pause"><i data-lucide="pause"></i>${ST.pauseAfter ? L2('Pausing after this task', 'Sẽ dừng sau task này') : L2('Pause after this task', 'Dừng sau task này')}</button>`;
      return `<div class="runbar"><div class="grow"><b>${text}</b><div class="sub">${L2('Worktree', 'Worktree')} <span class="mono">.procheck\\worktrees\\scaffold</span> · <span class="mono">${esc((ST.repo && ST.repo.branch) || 'scaffold/initial')}</span></div></div>
        <div class="progress"><span style="width:${done / TASKS.length * 100}%"></span></div><span class="text-xs text-subtle">${done}/${TASKS.length}</span>${pause}
        <div class="msg-master"><input class="input" data-msg="master" placeholder="${esc(L2('Message the master, e.g. use pnpm, not npm', 'Nhắn master, ví dụ: dùng pnpm, không dùng npm'))}"><button class="btn btn-secondary btn-sm" data-act="send" data-name="master"><i data-lucide="send"></i></button></div></div>`;
    }
    function historyHTML() {
      const rows = TASKS.flatMap((tk, i) => tk.subs.map((s, k) => `<tr><td class="mono">${agentName(s.id)}</td><td>Task ${i + 1} · ${s.id}</td><td><span class="chips">${s.owns.map(o => `<span class="own">${esc(o)}</span>`).join('')}</span></td><td class="mono">sonnet</td><td>${4 + (i * 3 + k * 5) % 11} min</td><td><span class="badge badge-success">DONE</span></td><td><a href="javascript:void(0)" data-act="report-static" data-id="${s.id}">${L2('Report', 'Report')}</a></td></tr>`)).join('');
      return `<section class="card"><div class="ph"><h4>${L2('Agents that ran', 'Các agent đã chạy')}</h4><span class="text-xs text-subtle">${L2(`master (opus) + ${TASKS.reduce((n, x) => n + x.subs.length, 0)} subagents · ${D.dur}`, `master (opus) + ${TASKS.reduce((n, x) => n + x.subs.length, 0)} subagent · ${D.dur}`)}</span></div>
        <div class="table-wrap" style="border:0;border-radius:0"><table class="table"><thead><tr><th>Agent</th><th>Subtask</th><th>${L2('Owned', 'Sở hữu')}</th><th>Model</th><th>${L2('Time', 'Thời gian')}</th><th>${L2('Result', 'Kết quả')}</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></section>`;
    }
    function renderBuild() {
      if (ST.plan !== 'approved') return `<div class="card"><div class="empty"><span class="empty-icon"><i data-lucide="lock"></i></span><div><b style="color:var(--fg-strong)">${L2('Build starts after the plan is approved', 'Dựng khung bắt đầu sau khi kế hoạch được duyệt')}</b></div><button class="btn btn-secondary btn-sm" data-act="tab" data-tab="plan">${L2('Go to Plan', 'Sang Kế hoạch')}</button></div></div>`;
      if (isDone() && !RUN.agents.length) return `<div class="build">${taskListHTML()}${historyHTML()}</div>`;
      const list = RUN.agents.filter(a => a.role === 'master' || a.role === 'sub');
      const inBuild = ST.stage === 'build' ? runbarHTML() : '';
      return `<div class="build">${taskListHTML()}<div style="min-width:0">${inBuild}${panesHTML(list)}</div></div>`;
    }

    /* ====================================================================== stage: verify */
    function dodTableHTML() {
      const res = r => r.res === 'pass' ? `<span class="res-pass row gap-2"><i data-lucide="check-circle-2" class="icon-sm"></i>Pass</span>` : r.res === 'fail' ? `<span class="res-fail row gap-2"><i data-lucide="x-circle" class="icon-sm"></i>Fail</span>` : r.res === 'run' ? '<span class="spinner" style="width:12px;height:12px"></span>' : '<span class="text-faint">—</span>';
      return `<div class="table-wrap"><table class="table"><thead><tr><th style="width:36px">#</th><th>${L2('Criterion', 'Tiêu chí')}</th><th>${L2('How to verify', 'Cách kiểm chứng')}</th><th style="width:90px">${L2('Result', 'Kết quả')}</th></tr></thead>
        <tbody>${D.dod.map((r, i) => `<tr><td class="text-subtle">${i + 1}</td><td>${esc(r.c)}</td><td><code>${esc(r.how)}</code></td><td>${res(r)}</td></tr>`).join('')}</tbody></table></div>`;
    }
    function handoffHTML() {
      const all = D.dod.every(r => r.res === 'pass');
      const merged = P.state.sdlc && P.state.sdlc.status !== 'locked';
      const row = (ok, label, d) => `<div class="chk ${ok ? 'ok' : 'todo'}"><i data-lucide="${ok ? 'check-circle-2' : 'circle-dashed'}"></i><div class="grow">${label}${d ? `<small>${d}</small>` : ''}</div></div>`;
      return `<section class="section"><div class="section-title"><div><h3>${L2('Hand-off to Development', 'Bàn giao sang Phát triển')}</h3><div class="sub">${L2('Procheck never merges for you.', 'Procheck không bao giờ tự merge thay bạn.')}</div></div></div>
        <div class="card"><div class="hand"><div class="ps">
          ${row(ST.design === 'approved', L2('Architecture overview approved', 'Tổng quan kiến trúc đã duyệt'), D.design.ver)}
          ${row(TASKS.every(x => x.state === 'done'), L2('Every task committed', 'Mọi task đã commit'), `${TASKS.filter(x => x.state === 'done').length}/${TASKS.length}`)}
          ${row(all, L2('Every DoD row passes', 'Mọi dòng DoD đều đạt'), `${D.dod.filter(r => r.res === 'pass').length}/${D.dod.length}`)}
          ${row(merged, L2('Branch merged', 'Đã merge nhánh'), `scaffold/initial → ${esc((ST.repo && ST.repo.base) || 'main')}`)}</div>
          <div class="hand-cta">${merged ? `<span class="badge badge-success" style="align-self:flex-start"><i data-lucide="check"></i>${L2('Gate passed', 'Đã qua cổng')}</span><a class="btn btn-primary" href="${PC.href('development?p=' + P.id)}"><i data-lucide="kanban"></i>${L2('Open Development', 'Mở Phát triển')}</a>`
            : `<button class="btn btn-primary" data-act="merge" ${all ? '' : 'disabled'}><i data-lucide="git-merge"></i>${L2('Review and merge', 'Review và merge')}</button><button class="btn btn-secondary" disabled><i data-lucide="lock"></i>${L2('Open Development', 'Mở Phát triển')}</button>`}</div></div></div></section>`;
    }
    function renderVerify() {
      if (ST.verify === 'locked') return `<div class="alert alert-info stage-note"><i data-lucide="info"></i><span>${L2('The tester runs after the last task is committed. These are the rows it will check.', 'Tester chạy sau khi task cuối được commit. Đây là các dòng nó sẽ kiểm tra.')}</span></div><section class="section">${dodTableHTML()}</section>${handoffHTML()}`;
      const list = RUN.agents.filter(a => a.role === 'master' || a.role === 'tester' || a.role === 'fixer');
      return `${list.length ? `<div style="margin-bottom:var(--space-4)">${panesHTML(list)}</div>` : ''}<section class="section">${dodTableHTML()}</section>${handoffHTML()}`;
    }

    /* ====================================================================== render */
    const BODY = { design: renderDesign, plan: renderPlan, build: renderBuild, verify: renderVerify };
    function render() {
      const status = SC.status;
      if (status === 'locked' || !D) { renderLocked(); setAssistant(); return; }
      $('lockedRoot').classList.add('hidden'); $('mainRoot').classList.remove('hidden');
      const kept = PC.agents.keptInputs();
      $('mainRoot').innerHTML = headerHTML() + stripHTML() + BODY[ST.tab]();
      PC.agents.restoreInputs(kept);
      PC.refresh($('mainRoot'));
      sig = signature();
      setAssistant();
    }
    function setAssistant() {
      const vi = PC.lang === 'vi';
      if (SC.status === 'locked' || !D) {
        PC.assistant.setContext([{ icon: 'lock', label: vi ? 'Scaffolding đã khoá' : 'Scaffolding locked' }]);
        PC.assistant.setSuggestions(vi ? ['Còn thiếu gì để mở khoá?', 'Tóm tắt giai đoạn Khởi tạo'] : ['What is missing to unlock this?', 'Summarize Initial phase']);
        return;
      }
      const blocked = RUN.agents.filter(a => a.status === 'blocked').length;
      PC.assistant.setContext([{ icon: 'blocks', label: 'Scaffolding · ' + STAGE_NAME[ST.stage === 'done' ? 'verify' : ST.stage]() }, { icon: 'bot', label: (vi ? 'Agent: ' : 'Agents: ') + RUN.agents.length }].concat(blocked ? [{ icon: 'hand', label: vi ? blocked + ' cần bạn' : blocked + ' needs you' }] : []));
      const b = RUN.agents.find(a => a.status === 'blocked');
      const sugg = { design: [L2('What will the architect ask me?', 'Architect sẽ hỏi tôi gì?'), L2('Summarize the client documents', 'Tóm tắt tài liệu khách hàng')], plan: [L2('Summarize the plan', 'Tóm tắt kế hoạch'), L2('Which subtasks could conflict?', 'Subtask nào có thể đụng nhau?')], build: [L2('What are the agents doing?', 'Các agent đang làm gì?'), L2('Summarize the commits so far', 'Tóm tắt các commit tới giờ')], verify: [L2('Which DoD rows failed and why?', 'Dòng DoD nào lỗi và vì sao?'), L2('Summarize the scaffolding', 'Tóm tắt kết quả scaffolding')] }[ST.tab];
      PC.assistant.setSuggestions(b ? [L2(`Is the command ${b.name} wants to run safe?`, `Lệnh ${b.name} muốn chạy có an toàn không?`)].concat(sugg) : sugg);
    }

    /* ====================================================================== actions */
    function answerBlock(a, i) { PC.agents.answer(a, i); render(); }
    function sendTo(name) {
      const input = document.querySelector(`[data-msg="${name}"]`), text = input ? input.value.trim() : '';
      const a = byName(name);
      if (!text || !a) return;
      input.value = '';
      PC.agents.send(a, text);
      PC.toast(L2(`Sent to ${name}`, `Đã gửi cho ${name}`), { icon: 'send' });
      drawTerms();
    }
    function interrupt(a) { PC.agents.interrupt(a); render(); }
    function stopAgent(a) { PC.agents.stop(a); say('t-warn', L2(`  ${a.name} was stopped by the user.`, `  ${a.name} bị người dùng dừng.`)); render(); }
    function restartAgent(a) {
      const s = TASKS[a.task] && TASKS[a.task].subs.find(x => x.id === a.subtask);
      a.lines = [['t-dim', '[procheck] ' + L2('restarted with the same brief', 'chạy lại với cùng brief')]];
      a.script = s ? subScript(a.task + 1, Object.assign({}, s, { block: null })) : a.script; a.idx = 0; a.status = 'working'; a.held = false; a.t0 = Date.now();
      say('t-dim', L2(`  ${a.name} restarted by the user.`, `  ${a.name} được người dùng chạy lại.`));
      render();
    }
    function showDoc(title, body) { PC.modal({ title, width: 640, body: `<pre class="tree-code" style="max-height:420px;white-space:pre-wrap">${esc(body)}</pre>`, actions: [{ label: L2('Close', 'Đóng'), kind: 'secondary' }] }); }
    function briefText(id) {
      const tk = TASKS.find(x => x.subs.some(s => s.id === id)), s = tk.subs.find(x => x.id === id);
      return `# Subtask ${id} (Task ${TASKS.indexOf(tk) + 1}: \`${tk.c}\`)\n\n${s.d}\n\n- Owns: ${s.owns.join(', ')}\n- Do not touch anything else. Do not run git write commands; the master commits.\n- Build your own part before finishing.\n- Write your report to reports\\subtask-${id}.md, then reply DONE.`;
    }
    function reportText(id) {
      const s = TASKS.flatMap(x => x.subs).find(x => x.id === id);
      return `# Report — subtask ${id}\n\n## Created\n${s.owns.map(o => '- ' + o).join('\n')}\n\n## Verified\n- ${s.check || 'build of the owned directories'} → ${s.ok || 'OK'}\n\n## Notes for the master\n- Nothing changed outside the owned directories.`;
    }
    function createRepo(path) {
      ST.repo = { path, kind: 'new', base: 'main', branch: 'scaffold/initial' };
      const m = master(); if (m) m.script.forEach(x => { if (x.l) x.l = [x.l[0], x.l[1].replace('{repo}', path)]; });
      PC.toast(L2('Repository ready at ', 'Repository sẵn sàng tại ') + `<span class="mono">${esc(path)}</span>`, { tone: 'success', icon: 'folder-plus' });
      render();
    }
    function recheckEnv() {
      ST.env = 'checking'; render();
      setTimeout(() => { D.env.forEach(r => { if (r[3] !== 'ok') { r[3] = 'ok'; r[2] = r[4]; } }); ST.env = 'checked'; render(); }, 1400);
    }
    function requestPlanChanges() {
      PC.modal({ title: L2('Request changes to the plan', 'Yêu cầu sửa kế hoạch'), width: 520,
        body: `<textarea class="textarea" id="rcNote" placeholder="${esc(L2('What should the agent change?', 'Agent cần sửa gì?'))}"></textarea>`,
        actions: [{ label: t('common.cancel'), kind: 'secondary' }, { label: L2('Send to agent', 'Gửi cho agent'), kind: 'primary', icon: 'send', onClick: applyPlanChanges }] });
    }
    function applyPlanChanges() {
      const note = ($('rcNote') && $('rcNote').value.trim()) || L2('(no note)', '(không ghi chú)');
      const a = master();
      ST.plan = 'drafting';
      a.script.splice(a.idx, 0, ln('t-cmd', '> ' + note), ln('t-info', '● Edit  scaffolding-plan.md'), { act: () => { ST.plan = 'review'; } });
      a.status = 'working';
      render();
    }
    function openTab(tab, redraw = true) { ST.tab = tab; ST.focus = null; PC.setSub(tab); if (redraw) render(); }
    function act(a, el) {
      const name = el.dataset.name, ag = name ? byName(name) : null;
      const map = {
        'tab': () => { if (el.getAttribute('aria-disabled')) return; openTab(el.dataset.tab); },
        'terminal': () => PC.toast(L2('Opened Windows Terminal at ', 'Đã mở Windows Terminal tại ') + `<span class="mono">${esc(repoPath())}</span>`, { icon: 'terminal' }),
        'vscode': () => PC.toast(L2('Opening in VS Code: ', 'Đang mở bằng VS Code: ') + `<span class="mono">${esc(repoPath())}</span>`, { icon: 'code' }),
        'focus': () => { ST.focus = ST.focus === name ? null : name; render(); },
        'answer': () => answerBlock(ag, +el.dataset.i),
        'send': () => sendTo(name),
        'esc': () => interrupt(ag),
        'stop': () => stopAgent(ag),
        'restart': () => restartAgent(ag),
        'brief': () => showDoc('subtask-' + ag.subtask + '.md', briefText(ag.subtask)),
        'report': () => showDoc('reports\\subtask-' + ag.subtask + '.md', reportText(ag.subtask)),
        'report-static': () => showDoc('reports\\subtask-' + el.dataset.id + '.md', reportText(el.dataset.id)),
        'pause': () => { ST.pauseAfter = !ST.pauseAfter; render(); },
        'resume': resumeRun,
        'in-add': openInputPicker,
        'in-upload': chooseFiles,
        'in-remove': () => { ST.inputs = ST.inputs.filter(k => k !== el.dataset.key); render(); },
        'design-start': () => { startDesign(); render(); },
        'design-answer': () => { D.design.questions.forEach((q, i) => { const c = document.querySelector(`input[name="q${i}"]:checked`); ST.answers[i] = c && c.value !== 'other' ? +c.value : 0; }); ST.design = 'drafting'; render(); },
        'design-approve': () => { ST.design = 'approved'; D.design.history[D.design.history.length - 1][2] = 'Approved'; RUN.agents = []; ST.stage = 'plan'; PC.toast(L2('Architecture overview approved', 'Đã duyệt tổng quan kiến trúc'), { tone: 'success', icon: 'shield-check' }); render(); },
        'plan-start': () => { startPlan(); render(); },
        'plan-changes': requestPlanChanges,
        'plan-approve': () => { ST.plan = 'approved'; ST.planVer = 'Approved'; ST.stage = 'build'; openTab('build', false); PC.toast(L2('Plan approved. The master starts Task 1.', 'Đã duyệt kế hoạch. Master bắt đầu Task 1.'), { tone: 'success', icon: 'play' }); render(); },
        'open-plan': () => showDoc('scaffolding-plan.md', TASKS.map((x, i) => `### - [${x.state === 'done' ? 'x' : ' '}] Task ${i + 1}: \`${x.c}\`\n${x.subs.map(s => `| ${s.id} | ${s.d} | ${s.owns.join(', ')} |`).join('\n')}\n**Verify:** \`${x.verify}\``).join('\n\n')),
        'repo-create': () => createRepo(P.dir + '\\' + D.newRepo),
        'repo-link': () => createRepo(D.linkRepo),
        'recheck': recheckEnv,
        'merge': () => PC.toast(L2('Opens the diff of scaffold/initial for your review before merging.', 'Mở diff của scaffold/initial để bạn review trước khi merge.'), { icon: 'git-merge' }),
      };
      if (map[a]) map[a]();
    }
    document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (el) act(el.dataset.act, el); });
    document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset && e.target.dataset.msg) sendTo(e.target.dataset.msg); });
    document.addEventListener('change', e => { if (e.target.name && /^q\d+$/.test(e.target.name)) ST.answers[+e.target.name.slice(1)] = e.target.value === 'other' ? 'other' : +e.target.value; });
    const dropZone = e => e.target.closest && e.target.closest('[data-in-drop]');
    const dragHasFiles = e => e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files');
    document.addEventListener('dragover', e => { const z = dropZone(e); if (z && dragHasFiles(e)) { e.preventDefault(); z.classList.add('is-over'); } });
    document.addEventListener('dragleave', e => { const z = dropZone(e); if (z && !z.contains(e.relatedTarget)) z.classList.remove('is-over'); });
    document.addEventListener('drop', e => { const z = dropZone(e); if (z && dragHasFiles(e)) { e.preventDefault(); z.classList.remove('is-over'); addUploaded(Array.from(e.dataTransfer.files)); } });
    PC.onReady(() => { initState(); render(); setInterval(tick, 800); });
    document.addEventListener('pc:lang', render);
    document.addEventListener('pc:route', e => { if (!D) return; ST.tab = tabFromRoute(e.detail); ST.focus = null; render(); });
  
  },
});
