(function () {
  const L2 = (en, vi) => PC.L({ en, vi });
  const P2 = (en, vi) => ({ en, vi });
  const esc = PC.esc;
  const ln = PC.agents.line;
  const $ = id => document.getElementById(id);
  const clone = o => JSON.parse(JSON.stringify(o));
  const md = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  const sha = () => Math.random().toString(16).slice(2, 9);
  const hashSha = s => Array.from(s).reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(16).padStart(7, '0').slice(0, 7);
  const slugify = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  const pad2 = n => String(n).padStart(2, '0');
  const T0 = Date.now();
  const clockNow = () => new Date(new Date(PC.now).getTime() + Date.now() - T0);
  const dayOf = d => d.getDate() + ' ' + d.toLocaleString('en-GB', { month: 'short' });
  const nowStr = () => { const d = clockNow(); return (F.today ? dayOf(new Date(F.today + 'T00:00:00')) : defaults().today || dayOf(d)) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()); };
  const isoDay = () => { const d = clockNow(); return F.today || d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); };
  const icon = (name, cls) => `<i data-lucide="${name}"${cls ? ` class="${cls}"` : ''}></i>`;
  const SESSIONS = {};

  const STAGES = ['design', 'implement', 'verify', 'gateway', 'review', 'devtest'];
  const ORDER = ['queued'].concat(STAGES, 'done');
  const STAGE_NAME = { queued: P2('Queued', 'Đang chờ'), design: P2('Design', 'Thiết kế'), implement: P2('Implement', 'Hiện thực'), verify: P2('Verify', 'Kiểm chứng'), gateway: P2('Gateway', 'Cổng chất lượng'), review: P2('PR & Review', 'PR & Review'), devtest: P2('Dev Test', 'Dev Test'), done: P2('Done', 'Hoàn tất') };
  const stageName = k => PC.L(STAGE_NAME[k]);
  const DEFAULT_TAB = { queued: 'design', design: 'design', implement: 'implement', verify: 'verify', gateway: 'gateway', review: 'review', devtest: 'devtest', done: 'devtest' };
  const CLI = { claude: { name: 'Claude Code', master: ['opus', 'sonnet'], sub: ['sonnet', 'haiku'] }, codex: { name: 'Codex', master: ['gpt-6-luna', 'gpt-6-luna-mini'], sub: ['gpt-6-luna-mini', 'gpt-6-luna'] } };
  const CHECK_NAME = { unit: P2('Unit tests', 'Unit test'), e2e: P2('E2E', 'E2E'), lint: P2('Lint', 'Lint'), type: P2('Typecheck', 'Typecheck'), build: P2('Build', 'Build') };
  const RULE_NAME = { build: P2('Build', 'Build'), lint: P2('Lint + typecheck', 'Lint + typecheck'), coverage: P2('Coverage on new code ≥ 80%', 'Độ phủ code mới ≥ 80%'), sast: P2('SAST', 'SAST'), secrets: P2('Secrets scan', 'Quét secret'), deps: P2('Dependency audit', 'Kiểm tra thư viện'), reviewer: P2('Reviewer agent', 'Agent reviewer') };
  const VERIFY_KINDS = ['unit', 'e2e'];
  const TYPE_ICON = { feature: 'square-plus', bug: 'bug', chore: 'wrench' };
  const TYPE_NAME = { feature: P2('Feature', 'Tính năng'), bug: P2('Bug', 'Lỗi'), chore: P2('Chore', 'Việc kỹ thuật') };
  const PRI = { urgent: ['chevrons-up', 'danger'], high: ['chevron-up', 'warning'], medium: ['equal', ''], low: ['chevron-down', ''] };
  const PRI_NAME = { urgent: P2('Urgent', 'Khẩn cấp'), high: P2('High', 'Cao'), medium: P2('Medium', 'Trung bình'), low: P2('Low', 'Thấp') };
  const ART_KIND = { spec: ['file-text', 'doc', P2('Product spec', 'Đặc tả sản phẩm')], api: ['braces', 'md', P2('API contract', 'Hợp đồng API')], adr: ['file-check-2', 'md', P2('Architecture decision', 'Quyết định kiến trúc')], ui: ['layout-template', 'sheet', P2('UI design', 'Thiết kế giao diện')] };
  const STAGE_BADGE = { queued: 'badge-outline', design: 'badge-purple', implement: 'badge-teal', verify: 'badge-teal', gateway: 'badge-warning', review: 'badge-warning', devtest: 'badge-brand', done: 'badge-success' };
  const LIVE = ['working', 'waiting', 'blocked'];

  let P = null, F = null, FI = null, D = null, ST = null, RUN = null, TASKS = [], FILES = [], sig = '';

  const featureOf = id => F.items.find(t => t.id === id);
  const at = k => ORDER.indexOf(k);
  const reached = k => at(ST.stage) >= at(k);
  const passed = k => at(ST.stage) > at(k);
  function resolveFeature(route) {
    return featureOf(route.params.get('id')) || F.items.find(t => t.status === 'needs') || F.items.find(t => t.stage === 'queued') || F.items[0];
  }
  const defaults = () => (PC.data.featureDefaults || {})[P.id] || { run: { claude: { cli: 'claude', master: 'opus', sub: 'sonnet', parallel: 3, base: 'develop' } }, checks: [], gate: [], ci: [], devtest: { smoke: [], explore: [] }, prUrl: '{n}', today: '' };
  const devEnv = () => F.devEnv || { name: 'dev', url: 'https://dev.example', deploy: 'CI' };
  const devHost = () => devEnv().url.replace(/^https?:\/\//, '');
  const artKind = title => /^API/.test(title) ? 'api' : /^ADR/.test(title) ? 'adr' : /^UI/.test(title) ? 'ui' : 'spec';
  const relatedOf = fi => F.items.filter(t => t.id !== fi.id && t.labels.some(l => fi.labels.includes(l))).slice(0, 3).map(t => t.id);
  function genericTask(fi, done) {
    const c = (fi.type === 'bug' ? 'fix' : fi.type === 'chore' ? 'chore' : 'feat') + '(' + fi.labels[0] + '): ' + fi.title.charAt(0).toLowerCase() + fi.title.slice(1);
    return { c, d: fi.title + '.', verify: '', subs: [], state: done ? 'done' : 'pending', sha: done ? hashSha(fi.id) : null };
  }
  function fallbackDetail(fi) {
    const dd = defaults(), stage = fi.stage || 'queued', approved = at(stage) > at('design');
    const started = stage !== 'queued';
    return {
      stage, generic: true,
      run: clone(dd.run[fi.cli || 'claude'] || dd.run.claude),
      spec: { desc: [], points: [], ac: [], arts: fi.art ? [[fi.art, artKind(fi.art)]] : [], related: relatedOf(fi) },
      plan: { ver: approved ? 1 : 0, state: approved ? 'approved' : 'none', history: approved ? [['v1', '', 'Approved', '']] : [], design: { summary: `Implements **${fi.title}**${fi.art ? ' as described in ' + fi.art : ''}, in one commit on the feature branch.` }, tasks: [genericTask(fi, at(stage) > at('implement'))] },
      verify: {}, gate: {}, devtest: {},
      act: started ? [['created', '', fi.art || null], ['started', '', CLI[fi.cli || 'claude'].name]] : [['created', '', fi.art || null]],
    };
  }
  function detailOf(fi) {
    const own = ((PC.data.feature || {})[P.id] || {})[fi.id];
    const d = own ? clone(own) : fallbackDetail(fi);
    const dd = defaults();
    if (!own) d.stage = fi.stage || 'queued';
    d.verify = Object.assign({ checks: dd.checks.map(c => [c[0], c[1].replace('{tag}', fi.labels[0]), c[2]]), e2e: [], shots: [], media: [], fail: [], notes: {} }, d.verify);
    d.gate = Object.assign({ fail: {}, fixed: {}, findings: [] }, d.gate);
    d.devtest = Object.assign({}, dd.devtest, d.devtest);
    d.plan = Object.assign({ history: [], tasks: [] }, d.plan);
    d.run = Object.assign({}, dd.run[d.run.cli || 'claude'], d.run);
    d.prRemote = (d.review && d.review.pr && d.review.pr.remote) || [];
    return d;
  }
  const row = (kind, c, how, x) => Object.assign({ kind, c, how, detail: '', fail: '', bad: false, fixed: false, res: null }, x);
  function verifyRows() {
    const ac = D.spec.ac.map((a, i) => row('ac', a[0], a[1], { bad: D.verify.fail.includes(i), fail: D.verify.notes[i] || '' }));
    const checks = D.verify.checks.filter(c => VERIFY_KINDS.includes(c[0]));
    return ac.concat(checks.map((c, k) => row(c[0], PC.L(CHECK_NAME[c[0]]), c[1], { detail: c[2], bad: D.verify.fail.includes(ac.length + k), fail: D.verify.notes[ac.length + k] || '' })));
  }
  function gateRows() {
    const findings = D.gate.findings.length;
    return defaults().gate.map(g => row(g[0], PC.L(RULE_NAME[g[0]] || P2(g[0], g[0])), g[1], { ev: g[3], detail: g[0] === 'reviewer' ? `0 blocking · ${findings} notes` : (D.gate.fixed[g[0]] || g[2]), bad: !!D.gate.fail[g[0]], fail: D.gate.fail[g[0]] || '' }));
  }
  function devRows() {
    const fail = D.devtest.fail || [];
    const smoke = (D.devtest.smoke || []).map(s => row('smoke', s[0], `npx playwright test --project=${devEnv().name} -g "${s[0]}"`, { detail: s[1] + 's' }));
    return smoke.concat(D.spec.ac.map(a => row('ac', a[0], a[1] + ' · ' + devHost()))).map((r, i) => Object.assign(r, { bad: fail.includes(i) }));
  }
  function parseDiff(txt) {
    const files = [];
    let f = null, h = null;
    String(txt || '').split('\n').forEach(line => {
      if (line.startsWith('@@file ')) { const [p, st, a, d] = line.slice(7).split('|').map(s => s.trim()); f = { p, st, add: +a, del: +d, hunks: [], more: 0 }; files.push(f); h = null; }
      else if (line.startsWith('@@hunk ')) { const m = line.slice(7).match(/^-(\d+),(\d+) \+(\d+),(\d+) ?(.*)$/); h = { o: +m[1], n: +m[3], head: '@@ -' + m[1] + ',' + m[2] + ' +' + m[3] + ',' + m[4] + ' @@ ' + (m[5] || ''), l: [] }; f.hunks.push(h); }
      else if (line.startsWith('@@more ')) f.more = +line.slice(7);
      else if (h && line.length) h.l.push(line);
    });
    return files;
  }

  function newState() {
    const s = D.stage, past = k => at(s) > at(k);
    return {
      tab: null, stage: s, plan: D.plan.state, ver: D.plan.ver || 0, answers: {}, attempt: D.verify.attempt || FI.attempt || 1,
      verify: past('verify') ? 'pass' : 'locked', gate: past('gateway') ? 'pass' : 'locked', deploy: past('review') ? 'done' : 'none', dev: s === 'done' ? 'pass' : 'locked',
      pr: FI.pr ? clone(FI.pr) : null, wt: s !== 'queued' && !past('review'), fixBranch: false, explore: (D.devtest.explore || []).map(() => s === 'done'),
      paused: null, pauseAfter: false, focus: null, viewed: [], sel: 0, side: true, extra: [], fixes: [], seeding: false, synced: false,
    };
  }
  function prepareData() {
    const past = k => at(D.stage) > at(k);
    if (past('implement')) TASKS.forEach(t => { t.state = 'done'; t.sha = t.sha || hashSha(FI.id + t.c); });
    D.rows = verifyRows(); D.gateRows = gateRows(); D.devRows = devRows();
    if (past('verify')) D.rows.forEach(r => { r.res = 'pass'; r.fixed = true; });
    if (past('gateway')) D.gateRows.forEach(r => { r.res = 'pass'; r.fixed = true; });
    if (D.stage === 'done') D.devRows.forEach(r => { r.res = 'pass'; });
  }
  function openSession(route) {
    const key = P.id + ':' + FI.id;
    if (!SESSIONS[key]) {
      D = detailOf(FI); TASKS = D.plan.tasks; RUN = { agents: [] }; ST = newState();
      prepareData();
      SESSIONS[key] = { D, ST, RUN };
      seed();
    }
    const s = SESSIONS[key];
    D = s.D; ST = s.ST; RUN = s.RUN; TASKS = D.plan.tasks; FILES = parseDiff(D.review && D.review.diff);
    ST.tab = tabFromRoute(route);
    reconcile();
  }
  function reconcile() {
    const want = askOf();
    if (!want || (FI.ask && FI.ask.kind === want.kind) || !ST.synced) return;
    const blocked = RUN.agents.find(a => a.status === 'blocked');
    const resolve = { question: () => answerQuestions(true), approve: () => approvePlan(true), permission: () => blocked && PC.agents.answer(blocked, 0), fix: launchFixer, review: () => FI.pr && FI.pr.st === 'merged' && mergePr('squash', true), signoff: () => { ST.explore = ST.explore.map(() => true); signOff(true); } };
    resolve[want.kind]();
  }
  function askOf() {
    const blocked = RUN.agents.find(a => a.status === 'blocked');
    const q = (D.plan.questions || [])[0];
    if (ST.stage === 'design' && ST.plan === 'asking' && q) return { kind: 'question', options: q.opts.map(o => P2(o[0], o[0])) };
    if (ST.stage === 'design' && ST.plan === 'draft') return { kind: 'approve' };
    if (blocked) return { kind: 'permission', agent: blocked.name, cmd: blocked.block ? blocked.block.cmd : '' };
    if (ST.verify === 'failed' || ST.gate === 'failed') return { kind: 'fix' };
    if (ST.stage === 'review') return { kind: 'review' };
    if (ST.stage === 'devtest' && ST.dev === 'pass') return { kind: 'signoff' };
    return null;
  }
  const inUse = () => F.items.filter(t => t.id !== FI.id && at(t.stage || 'queued') >= at('design') && at(t.stage) <= at('review')).length;
  const worktreeFree = () => !F.limits || inUse() < F.limits.features;
  const tabFromRoute = r => STAGES.includes(r.sub) ? r.sub : DEFAULT_TAB[ST.stage];

  const byName = n => RUN.agents.find(a => a.name === n);
  const master = () => byName('master');
  const say = (cls, text) => { const m = master(); if (m) m.lines.push([cls, text]); };
  const agentName = id => 'sub' + id.replace('.', '-');
  const cliName = () => CLI[D.run.cli].name;
  const worktree = () => P.dir + '\\.procheck\\worktrees\\' + FI.id;
  const slug = () => FI.slug || slugify(FI.title);
  const branch = () => (ST.fixBranch ? 'fix/' : 'feature/') + FI.id + '-' + slug();
  const featDir = () => '.procheck\\features\\' + FI.id;
  const makeAgent = o => PC.agents.make(Object.assign({ kind: cliName(), model: D.run.sub }, o));
  const makeMaster = script => makeAgent({ name: 'master', role: 'master', model: D.run.master, script });
  const subsCount = () => TASKS.reduce((n, x) => n + x.subs.length, 0);
  const addEvent = (kind, arg, comment) => { if (!ST.seeding) ST.extra.push([kind, nowStr(), arg, comment]); };
  const toast = (msg, opts) => { if (!ST.seeding) PC.toast(msg, opts); };
  const passCount = rows => rows.filter(r => r.res === 'pass').length;
  const failing = r => r.bad && !r.fixed;

  function headLines() {
    return [ln('t-dim', `> /procheck-feature ${FI.id}  · ${cliName()} · ${D.run.master}`), ln('t-dim', `[procheck] worktree ${worktree()} · branch ${branch()} from ${D.run.base}`)];
  }
  function askItems() {
    const qs = D.plan.questions || [], dec = D.plan.decisions || [];
    if (qs.length) return [ln('t-info', '● procheck.ask_human  ' + L2(`${qs.length} question`, `${qs.length} câu hỏi`)), { act: () => { ST.plan = 'asking'; } }, { wait: () => ST.plan === 'drafting', label: L2('Waiting for your answer', 'Đang chờ bạn trả lời') }, ln('t-dim', '  ' + L2('answer received', 'đã nhận câu trả lời'))];
    if (dec.length) return [ln('t-info', '● procheck.ask_human  ' + L2(`${dec.length} questions`, `${dec.length} câu hỏi`)), ln('t-dim', '  ' + L2('answers received', 'đã nhận câu trả lời'))];
    return [];
  }
  function planScript() {
    const reads = D.plan.reads || D.spec.arts.map(a => 'artifacts\\' + slugify(a[0]) + '.md');
    return headLines().concat([ln('t-info', `● Read  ${featDir()}\\spec.md`)], reads.map(r => ln('t-info', '● Read  ' + r)), [ln('t-dim', L2('✻ Drafting the solution design…', '✻ Đang soạn thiết kế giải pháp…'))], askItems(), [
      ln('t-info', `● Write  ${featDir()}\\design.md  (Version: Draft)`),
      { act: publishDraft },
      ln('t-ok', L2(`  ✓ ${TASKS.length} tasks · ${subsCount()} subtasks · ${D.rows.length} checks`, `  ✓ ${TASKS.length} task · ${subsCount()} subtask · ${D.rows.length} mục kiểm tra`)),
      ln('t-info', L2('● Asked you to review the design.', '● Đã nhờ bạn duyệt thiết kế.')),
      { wait: () => ST.plan === 'approved', label: L2('Waiting for your approval', 'Đang chờ bạn duyệt') },
    ], buildStart());
  }
  const buildStart = () => TASKS.length ? taskFlow(0) : [{ act: startVerify }];
  function publishDraft() {
    ST.plan = 'draft';
    if (ST.seeding) return;
    ST.ver += 1;
    D.plan.history.push(['v' + ST.ver, nowStr(), 'Draft', '']);
    addEvent('plan', 'v' + ST.ver);
  }
  function subScript(n, s, k) {
    const brief = `${featDir()}\\briefs`;
    const out = k >= D.run.parallel ? [{ wait: () => canRun(n - 1, k), label: L2('Queued', 'Đang xếp hàng') }] : [];
    out.push(ln('t-dim', `> Read ${brief}\\_context.md, then ${brief}\\subtask-${s.id}.md, and carry out subtask ${s.id} exactly. Write your report to reports\\subtask-${s.id}.md, then reply DONE.`),
      ln('t-info', '● Read  briefs\\_context.md'), ln('t-info', `● Read  briefs\\subtask-${s.id}.md`), ln('t-info', `● Read  ${featDir()}\\design.md  §${n}`),
      ln('t-dim', `✻ ${L2('Working in', 'Đang làm trong')} ${s.owns[0]}…`));
    s.owns.forEach((o, i) => out.push(ln(i ? 't-warn' : 't-ok', `  ${i ? '~' : '+'} ${o}  (${2 + (i * 5 + n * 3) % 7} files)`)));
    if (s.block) out.push({ block: s.block });
    out.push(ln('t-cmd', '$ ' + (s.check || TASKS[n - 1].verify.split(' → ')[0] || 'npm test')), ln('t-dim', '  …'), ln('t-ok', '  ✓ ' + (s.ok || L2('passed', 'đạt'))));
    out.push(ln('t-info', `● Write reports\\subtask-${s.id}.md`), ln('t-ok', 'DONE'));
    return out;
  }
  const isRunning = s => { const a = byName(agentName(s.id)); return a && !['done', 'stopped'].includes(a.status); };
  const canRun = (i, k) => TASKS[i].subs.slice(0, k).filter(isRunning).length < D.run.parallel;
  function spawnSubs(i) {
    RUN.agents = RUN.agents.filter(a => a.role === 'master');
    TASKS[i].subs.forEach((s, k) => RUN.agents.push(makeAgent({ name: agentName(s.id), role: 'sub', subtask: s.id, owns: s.owns, task: i, script: subScript(i + 1, s, k) })));
  }
  const subsDone = i => TASKS[i].subs.every(s => ['done', 'stopped'].includes((byName(agentName(s.id)) || {}).status));
  function taskFlow(i) {
    const tk = TASKS[i];
    const spawn = tk.subs.length ? [
      ln('t-info', `● Write  briefs\\subtask-${tk.subs.map(s => s.id).join('.md, subtask-')}.md`),
      { act: () => spawnSubs(i) },
      ...tk.subs.map(s => ln('t-dim', `● procheck.agent_spawn ${agentName(s.id)} · ${D.run.cli} · ${D.run.sub} · owns ${s.owns.join(', ')}`)),
      ln('t-dim', `● procheck.agent_prompt × ${tk.subs.length} (${L2('parallel', 'song song')}, max ${D.run.parallel})`),
    ] : [ln('t-dim', L2('✻ Implementing in the worktree…', '✻ Đang hiện thực trong worktree…'))];
    return [{ act: () => { tk.state = 'running'; } }, ln('t-info', `▸ Task ${i + 1}/${TASKS.length}: ${tk.c}`), ...spawn, ...afterSubs(i)];
  }
  function afterSubs(i) {
    const tk = TASKS[i];
    const wait = tk.subs.length ? [ln('t-dim', `● procheck.agent_wait ${tk.subs.map(s => agentName(s.id)).join(' ')}`), { wait: () => subsDone(i), label: L2(`Waiting for ${tk.subs.length} agents`, `Đang chờ ${tk.subs.length} agent`) }, ln('t-info', '● Read  reports\\subtask-*.md')] : [];
    return wait.concat([ln('t-cmd', '$ ' + (tk.verify.split(' → ')[0] || 'npm test')), ln('t-ok', '  ✓ Verify passed'), { act: () => commitTask(i) }, { act: () => nextTask(i) }]);
  }
  function commitTask(i) {
    const tk = TASKS[i];
    tk.sha = tk.sha || sha(); tk.state = 'done';
    say('t-ok', `● procheck.run_commit → ${tk.sha} ${tk.c}`);
    addEvent('commit', `Task ${i + 1} · ${tk.sha}`);
  }
  function nextTask(i) {
    if (ST.pauseAfter) { ST.pauseAfter = false; ST.paused = i + 1; say('t-warn', L2(`⏸ Paused after Task ${i + 1}, as you asked.`, `⏸ Tạm dừng sau Task ${i + 1} theo yêu cầu của bạn.`)); master().status = 'idle'; return; }
    if (i + 1 < TASKS.length) master().script.push(...taskFlow(i + 1)); else startVerify();
  }
  function resumeRun() {
    const i = ST.paused; ST.paused = null;
    if (i == null) return;
    say('t-info', L2('▶ Resumed by you.', '▶ Bạn đã cho chạy tiếp.'));
    if (i < TASKS.length) master().script.push(...taskFlow(i)); else startVerify();
    master().status = 'working';
  }

  function rowItems(rows, all) {
    return rows.flatMap(r => {
      const k = all.indexOf(r) + 1, fail = failing(r);
      return [r.kind === 'ac' ? ln('t-info', `● AC ${k} · ${r.how}`) : ln('t-cmd', '$ ' + r.how),
        fail ? ln('t-err', '  ✗ Fail · ' + (r.fail || r.c)) : ln('t-ok', '  ✓ Pass · ' + r.c + (r.detail && r.kind !== 'ac' ? ' · ' + r.detail : '')),
        { act: () => { r.res = fail ? 'fail' : 'pass'; } }];
    });
  }
  function testerScript(rows, all, brief, out) {
    return [ln('t-dim', brief)].concat(rowItems(rows, all), [ln('t-info', `● Write ${featDir()}\\evidence\\${out}`), ln('t-ok', 'DONE')]);
  }
  function startVerify() {
    ST.stage = 'verify'; ST.verify = 'running';
    if (ST.tab === 'implement') openTab('verify', false);
    RUN.agents = RUN.agents.filter(a => a.role === 'master');
    say('t-info', L2('▸ All tasks committed. Spawning the tester.', '▸ Mọi task đã commit. Khởi chạy tester.'));
    runTester(D.rows);
  }
  function runTester(rows) {
    RUN.agents = RUN.agents.filter(a => a.role === 'master' || a.role === 'fixer');
    rows.forEach(r => { r.res = 'run'; });
    const brief = L2(`> Check every acceptance criterion with unit and e2e tests in the worktree. Save evidence to ${featDir()}\\evidence\\. Do not fix anything.`, `> Kiểm tra mọi tiêu chí chấp nhận bằng unit và e2e test trong worktree. Lưu bằng chứng vào ${featDir()}\\evidence\\. Không sửa gì.`);
    RUN.agents.push(makeAgent({ name: 'tester', role: 'tester', script: testerScript(rows, D.rows, brief, 'verify.md') }));
    say('t-dim', `● procheck.agent_spawn tester · ${D.run.cli} · ${D.run.sub}`);
    master().script.push({ wait: () => byName('tester').status === 'done', label: L2('Waiting for the tester', 'Đang chờ tester') }, { act: afterTester });
  }
  function afterTester() {
    const failed = D.rows.filter(r => r.res === 'fail');
    if (!failed.length) { finishVerify(); return; }
    ST.verify = 'failed';
    say('t-warn', L2(`  ${failed.length} checks failed. Waiting for you to launch the fixer.`, `  ${failed.length} mục kiểm tra lỗi. Đang chờ bạn khởi chạy fixer.`));
    addEvent('failed', passCount(D.rows) + '/' + D.rows.length);
    master().script.push({ wait: () => ST.verify === 'fixing', label: L2('Waiting for you', 'Đang chờ bạn') }, { act: () => runFixer(failed, 'fix-1', D.verify, () => runTester(failed)) });
  }
  function fixerScript(failed, src) {
    const lines = src.fix || [`● Read  ${featDir()}\\evidence\\verify.md`].concat(TASKS.slice(-1).flatMap(t => t.subs.slice(0, 1).map(s => '  ~ ' + s.owns[0])));
    return [ln('t-dim', L2(`> Fix the ${failed.length} failing checks. Touch only what the failure needs.`, `> Sửa ${failed.length} mục kiểm tra lỗi. Chỉ chạm vào phần lỗi cần.`))]
      .concat(lines.map(l => ln(l.trim().startsWith('~') || l.trim().startsWith('+') ? 't-warn' : 't-info', l)), [ln('t-cmd', '$ ' + (src.fixCmd || failed[0].how)), ln('t-ok', '  ✓ ' + L2('passed', 'đạt')), ln('t-ok', 'DONE')]);
  }
  function runFixer(failed, name, src, then) {
    failed.forEach(r => { r.fixed = true; });
    RUN.agents.push(makeAgent({ name, role: 'fixer', script: fixerScript(failed, src) }));
    say('t-dim', `● procheck.agent_spawn ${name} · ${D.run.cli} · ${D.run.sub}`);
    master().script.push({ wait: () => byName(name).status === 'done', label: L2('Waiting for the fixer', 'Đang chờ fixer') },
      { act: () => { const s = sha(); ST.fixes.push({ c: 'fix: make the failing checks pass', sha: s, kind: 'fixer' }); say('t-ok', `● procheck.run_commit → ${s} fix: make the failing checks pass`); addEvent('commit', 'Fixer · ' + s); } },
      { act: then });
  }
  function launchFixer() {
    ensureMaster();
    if (ST.verify === 'failed') ST.verify = 'fixing';
    else if (ST.gate === 'failed') ST.gate = 'fixing';
    else return;
    addEvent('fixer', null);
    render();
  }
  function finishVerify() {
    ST.verify = 'pass';
    say('t-ok', L2('✓ Every acceptance criterion passes. Running the quality gate.', '✓ Mọi tiêu chí đều đạt. Chạy cổng chất lượng.'));
    addEvent('verified', passCount(D.rows) + '/' + D.rows.length);
    startGateway();
  }

  function startGateway() {
    ST.stage = 'gateway'; ST.gate = 'running';
    if (ST.tab === 'verify') openTab('gateway', false);
    RUN.agents = RUN.agents.filter(a => a.role === 'master');
    say('t-info', L2(`▸ Quality gate · ${D.gateRows.length} rules`, `▸ Cổng chất lượng · ${D.gateRows.length} quy tắc`));
    runGate(D.gateRows);
  }
  function reviewerScript(r) {
    const f = D.gate.findings;
    return [ln('t-dim', L2('> Review the diff against the repo conventions and design.md. Report findings with file:line. Do not change code.', '> Review diff theo quy ước của repo và design.md. Báo cáo kèm file:line. Không sửa code.')),
      ln('t-info', `● Read  ${featDir()}\\design.md`), ln('t-info', '● Read  CONVENTIONS.md'), ln('t-info', `● Bash  git diff ${D.run.base}...HEAD --stat  (${FILES.length || TASKS.length * 3} files)`), ln('t-dim', L2('✻ Reviewing…', '✻ Đang review…'))]
      .concat(f.map(x => ln(x[0] === 'blocking' ? 't-err' : 't-warn', `  ${x[0]} · ${x[1]}  ${x[2]}`)), [ln('t-info', `● Write ${featDir()}\\evidence\\review.md`), { act: () => { r.res = 'pass'; } }, ln('t-ok', L2(`DONE · 0 blocking · ${f.length} notes`, `DONE · 0 chặn · ${f.length} ghi chú`))]);
  }
  function runGate(rows) {
    rows.forEach(r => { r.res = 'run'; });
    const rev = rows.find(r => r.kind === 'reviewer');
    if (rev) { RUN.agents.push(makeAgent({ name: 'reviewer', role: 'reviewer', script: reviewerScript(rev) })); say('t-dim', `● procheck.agent_spawn reviewer · ${D.run.cli} · ${D.run.master}`); }
    master().script.push(...rowItems(rows.filter(r => r.kind !== 'reviewer'), D.gateRows), { wait: () => !byName('reviewer') || byName('reviewer').status === 'done', label: L2('Waiting for the reviewer', 'Đang chờ reviewer') }, { act: afterGate });
  }
  function afterGate() {
    const failed = D.gateRows.filter(r => r.res === 'fail');
    if (!failed.length) { finishGate(); return; }
    ST.gate = 'failed';
    say('t-warn', L2(`  Gate failed: ${failed.map(r => r.c).join(', ')}. No PR is opened.`, `  Cổng lỗi: ${failed.map(r => r.c).join(', ')}. Chưa mở PR.`));
    addEvent('gatefail', passCount(D.gateRows) + '/' + D.gateRows.length);
    master().script.push({ wait: () => ST.gate === 'fixing', label: L2('Waiting for you', 'Đang chờ bạn') }, { act: () => runFixer(failed, 'fix-gate', D.gate, () => runGate(failed)) });
  }
  function finishGate() {
    const reopen = !!ST.pr;
    ST.gate = 'pass'; ST.stage = 'review';
    addEvent('gate', passCount(D.gateRows) + '/' + D.gateRows.length);
    if (!reopen) { ST.pr = { n: F.nextPr, st: 'open' }; F.nextPr += 1; }
    say('t-cmd', `$ git push ${reopen ? '' : '-u '}origin ${branch()}`);
    say('t-ok', reopen ? L2(`● PR #${ST.pr.n} updated with the new commits`, `● PR #${ST.pr.n} đã cập nhật commit mới`) : `● procheck.pr_create → #${ST.pr.n} ${prTitle()}  (base ${D.run.base})`);
    addEvent(reopen ? 'pushed' : 'pr', String(ST.pr.n));
    if (ST.tab === 'gateway') openTab('review', false);
    toast(L2(`Gate passed · PR #${ST.pr.n} is waiting for your review`, `Đã qua cổng · PR #${ST.pr.n} đang chờ bạn review`), { tone: 'success', icon: 'git-pull-request' });
  }
  function ensureMaster() {
    if (master()) return master();
    const m = makeMaster([]);
    m.lines = headLines().map(x => x.l).concat([['t-dim', L2(`[procheck] resumed session · attempt ${ST.attempt}`, `[procheck] tiếp tục phiên · lần ${ST.attempt}`)]]);
    m.status = 'idle';
    RUN.agents.unshift(m);
    return m;
  }

  function mergePr(method, quiet) {
    const m = ensureMaster();
    ST.pr.st = 'merged'; ST.pr.method = method; ST.wt = false; ST.stage = 'devtest'; ST.deploy = 'running'; ST.dev = 'locked';
    D.devRows.forEach(r => { r.res = null; });
    RUN.agents = [m];
    addEvent('merged', String(ST.pr.n));
    m.script.push(...deployItems());
    m.status = 'working'; m.held = false;
    if (quiet === true) return;
    openTab('devtest', false);
    PC.toast(L2(`PR #${ST.pr.n} merged into ${D.run.base}. The worktree is removed.`, `Đã merge PR #${ST.pr.n} vào ${D.run.base}. Worktree đã được xoá.`), { tone: 'success', icon: 'git-merge' });
    render();
  }
  function deployItems() {
    const env = devEnv(), b = D.devtest.build || '#1';
    return [ln('t-ok', `● PR #${ST.pr.n} merged into ${D.run.base} (${ST.pr.method || 'squash'})`), ln('t-dim', `[procheck] git worktree remove ${worktree()}`),
      ln('t-info', `● CI · ${env.deploy} · ${b} on ${D.run.base}`), ln('t-dim', '  build ✓  test ✓  image pushed'), ln('t-dim', `  deploying to ${env.url} …`),
      { wait: () => true, label: '' }, ln('t-ok', `  ✓ ${b} live on ${env.name}`), { act: deployed }];
  }
  function deployed() {
    ST.deploy = 'done';
    addEvent('deployed', D.devtest.build || '#1');
    runDevTester();
  }
  function runDevTester() {
    ST.dev = 'running';
    D.devRows.forEach(r => { r.res = 'run'; });
    const brief = L2(`> Run the smoke tests and the acceptance tests of ${FI.id} against ${devEnv().url} with Playwright. Save evidence to ${featDir()}\\evidence\\dev\\.`, `> Chạy smoke test và test chấp nhận của ${FI.id} trên ${devEnv().url} bằng Playwright. Lưu bằng chứng vào ${featDir()}\\evidence\\dev\\.`);
    RUN.agents.push(makeAgent({ name: 'dev-tester', role: 'tester', dev: true, script: testerScript(D.devRows, D.devRows, brief, 'dev\\report.md') }));
    say('t-dim', `● procheck.agent_spawn dev-tester · ${D.run.cli} · ${D.run.sub} · ${devHost()}`);
    master().script.push({ wait: () => byName('dev-tester').status === 'done', label: L2('Waiting for the dev tester', 'Đang chờ dev tester') }, { act: afterDev });
  }
  function afterDev() {
    const failed = D.devRows.filter(r => r.res === 'fail');
    ST.dev = failed.length ? 'failed' : 'pass';
    addEvent(failed.length ? 'devfail' : 'devpass', passCount(D.devRows) + '/' + D.devRows.length);
    say(failed.length ? 't-err' : 't-ok', failed.length ? L2(`✗ ${failed.length} tests failed on ${devEnv().name}.`, `✗ ${failed.length} test lỗi trên ${devEnv().name}.`) : L2('✓ Green on dev. Waiting for your exploratory check and sign-off.', '✓ Trên dev đều đạt. Chờ bạn kiểm tra thăm dò và ký duyệt.'));
    toast(failed.length ? L2(`${FI.id} failed on dev`, `${FI.id} lỗi trên dev`) : L2(`${FI.id} is green on dev · sign off when you are happy`, `${FI.id} đạt trên dev · hãy ký duyệt khi bạn hài lòng`), { tone: failed.length ? 'danger' : 'success', icon: failed.length ? 'circle-x' : 'badge-check' });
  }
  function signOff(quiet) {
    if (ST.dev !== 'pass' || ST.explore.some(x => !x)) return;
    ST.stage = 'done';
    addEvent('signoff', null);
    if (quiet === true) return;
    PC.toast(L2(`${FI.id} is done`, `${FI.id} đã hoàn tất`), { tone: 'success', icon: 'party-popper' });
    render();
  }

  function fastForward(done) {
    for (let i = 0; i < 800 && !done(); i++) RUN.agents.slice().forEach(PC.agents.step);
  }
  const ago = (a, min) => { a.t0 = Date.now() - min * 60000; };
  function seedMaster(script, note) {
    const m = makeMaster(script);
    m.lines = headLines().map(x => x.l).concat([['t-ok', note]]);
    RUN.agents = [m];
    return m;
  }
  function seed() {
    const s = D.stage;
    if (D.generic || !['design', 'implement', 'verify', 'gateway', 'devtest'].includes(s)) return;
    ST.seeding = true;
    if (s === 'design') {
      RUN.agents = [makeMaster(planScript())];
      fastForward(() => master().status === 'waiting');
      ago(master(), ST.plan === 'asking' ? 3 : 26);
    } else if (s === 'implement' || s === 'verify') {
      seedMaster(taskFlow(0), L2(`● Design v${ST.ver} approved by you. Starting the implementation.`, `● Bạn đã duyệt thiết kế v${ST.ver}. Bắt đầu hiện thực.`));
      fastForward(s === 'implement' ? () => RUN.agents.some(a => a.status === 'blocked') : () => ST.verify === 'failed');
    } else if (s === 'gateway') {
      seedMaster([], L2(`● ${TASKS.length} tasks committed · Verify ${D.rows.length}/${D.rows.length}`, `● Đã commit ${TASKS.length} task · Kiểm chứng ${D.rows.length}/${D.rows.length}`));
      startGateway();
      fastForward(() => ST.gate === 'failed');
    } else {
      seedMaster([], L2(`● PR #${ST.pr.n} merged into ${D.run.base}`, `● Đã merge PR #${ST.pr.n} vào ${D.run.base}`));
      runDevTester();
      fastForward(() => passCount(D.devRows) >= 2);
    }
    ago(master(), s === 'design' ? (ST.plan === 'asking' ? 3 : 26) : 40);
    RUN.agents.filter(a => a.role !== 'master').forEach((a, k) => ago(a, 4 - k));
    ST.seeding = false;
  }

  function startMaster(cfg) {
    Object.assign(D.run, cfg);
    D.run.started = nowStr();
    FI.started = isoDay();
    ST.stage = 'design'; ST.plan = 'drafting'; ST.wt = true;
    RUN.agents = [makeMaster(planScript())];
    addEvent('started', cliName() + ' · ' + D.run.master);
    openTab('design', false);
    PC.toast(L2(`Worktree created on ${branch()}. The master is drafting the design.`, `Đã tạo worktree trên ${branch()}. Master đang soạn thiết kế.`), { tone: 'success', icon: 'git-branch-plus' });
    render();
  }
  function answerQuestions(quiet) {
    (D.plan.questions || []).forEach((q, i) => { const c = quiet === true ? null : document.querySelector(`input[name="pq${i}"]:checked`); ST.answers[i] = c && c.value !== 'other' ? +c.value : (FI.ask && FI.ask.answer) || 0; });
    D.plan.decisions = (D.plan.decisions || []).concat((D.plan.questions || []).map((q, i) => [q.q, q.opts.map(o => o[0]), ST.answers[i] || 0]));
    D.plan.questions = [];
    ST.plan = 'drafting';
    addEvent('answered', null);
    if (quiet !== true) render();
  }
  function approvePlan(quiet) {
    ensureMaster();
    if (!master().script.slice(master().idx).some(x => x.wait)) master().script.push(...buildStart());
    ST.plan = 'approved'; ST.stage = 'implement';
    const last = D.plan.history[D.plan.history.length - 1];
    if (last) last[2] = 'Approved';
    addEvent('approved', 'v' + ST.ver);
    if (quiet === true) return;
    openTab('implement', false);
    PC.toast(L2(`Design v${ST.ver} approved. The master starts Task 1.`, `Đã duyệt thiết kế v${ST.ver}. Master bắt đầu Task 1.`), { tone: 'success', icon: 'play' });
    render();
  }
  function revisePlan(note) {
    const m = ensureMaster();
    const last = D.plan.history[D.plan.history.length - 1];
    if (last) { last[2] = 'Changes requested'; last[3] = note; }
    ST.plan = 'drafting';
    addEvent('changes', 'design', note);
    m.script.splice(m.idx, 0, ln('t-cmd', '> ' + note), ln('t-info', `● Edit  ${featDir()}\\design.md`), { act: publishDraft }, ln('t-ok', L2('  ✓ design revised', '  ✓ đã sửa thiết kế')));
    m.status = 'working'; m.held = false;
    render();
  }
  function applyFeedback(note, reopen) {
    ST.attempt += 1;
    if (reopen) { ST.fixBranch = true; ST.pr = null; ST.deploy = 'none'; ST.dev = 'locked'; ST.explore = ST.explore.map(() => false); D.devRows.forEach(r => { r.res = null; }); }
    const m = ensureMaster();
    ST.stage = 'implement'; ST.verify = 'locked'; ST.gate = 'locked'; ST.wt = true;
    D.rows.concat(D.gateRows).forEach(r => { r.res = null; });
    RUN.agents = [m];
    addEvent(reopen ? 'reopened' : 'changes', reopen ? branch() : 'review', note);
    const edits = (D.review && D.review.rerun) || TASKS.slice(0, 2).map(t => '~ ' + (t.subs[0] ? t.subs[0].owns[0] : FI.labels[0]));
    const fix = { c: reopen ? 'fix: problem found on dev' : 'fix: address review feedback', sha: null, kind: reopen ? 'dev' : 'review' };
    ST.fixes.push(fix);
    const intro = reopen ? [ln('t-dim', `[procheck] worktree ${worktree()} · branch ${branch()} from ${D.run.base}`)] : [];
    m.script.push(...intro, ln('t-cmd', '> ' + note.split('\n')[0]), ln('t-info', L2(`● Attempt ${ST.attempt} · applying your feedback in the ${reopen ? 'new' : 'same'} worktree`, `● Lần ${ST.attempt} · áp dụng phản hồi của bạn trong worktree ${reopen ? 'mới' : 'cũ'}`)),
      ...edits.map(e => ln('t-warn', '  ' + e)), ln('t-cmd', '$ ' + ((TASKS[TASKS.length - 1] || { verify: '' }).verify.split(' → ')[0] || 'npm test')), ln('t-ok', '  ✓ Verify passed'),
      { act: () => { fix.sha = sha(); say('t-ok', `● procheck.run_commit → ${fix.sha} ${fix.c}`); addEvent('commit', L2('Fix', 'Sửa') + ' · ' + fix.sha); } }, { act: startVerify });
    m.status = 'working'; m.held = false;
    openTab('implement', false);
    PC.toast(reopen ? L2(`Reopened as a fix on ${branch()}`, `Đã mở lại để sửa trên ${branch()}`) : L2('Feedback sent. The master applies it in the same worktree.', 'Đã gửi phản hồi. Master áp dụng trong cùng worktree.'), { icon: 'rotate-cw' });
    render();
  }

  function itemStatus() {
    if (ST.stage === 'queued') return null;
    if (ST.stage === 'done') return 'done';
    if (ST.paused != null) return 'paused';
    if ([ST.verify, ST.gate, ST.dev].includes('failed')) return 'failed';
    return needsCount() ? 'needs' : 'running';
  }
  function needsCount() {
    const blocked = RUN.agents.filter(a => a.status === 'blocked').length;
    const waits = (ST.stage === 'design' && ['asking', 'draft'].includes(ST.plan)) || ST.stage === 'review' || (ST.stage === 'devtest' && ST.dev === 'pass');
    return blocked + (waits ? 1 : 0);
  }
  function setField(k, v) { if (v == null) delete FI[k]; else FI[k] = v; }
  function syncItem() {
    const live = RUN.agents.filter(a => LIVE.includes(a.status)).length, gateOn = reached('gateway') && ST.gate !== 'locked';
    FI.stage = ST.stage;
    setField('status', itemStatus());
    setField('agents', ST.stage === 'queued' || ST.stage === 'done' ? null : live);
    setField('needs', needsCount() || null);
    setField('progress', ST.stage === 'implement' ? { done: TASKS.filter(x => x.state === 'done').length, total: TASKS.length } : null);
    setField('attempt', ST.stage === 'verify' || ST.attempt > 1 ? ST.attempt : null);
    setField('checks', ST.stage === 'verify' && ST.verify !== 'running' ? { passed: passCount(D.rows), total: D.rows.length } : null);
    setField('gate', gateOn ? { passed: passCount(D.gateRows), total: D.gateRows.length } : null);
    setField('pr', ST.pr ? { n: ST.pr.n, st: ST.pr.st } : null);
    setField('cli', ST.stage === 'queued' ? FI.cli : D.run.cli);
    setField('branch', ST.wt ? branch() : null);
    setField('note', ST.stage === 'queued' ? null : statusPair()[0]);
    setField('ask', askOf());
  }

  function statusPair() {
    const blocked = RUN.agents.find(a => a.status === 'blocked');
    if (ST.stage === 'queued') return [P2('Queued', 'Đang chờ'), 'outline', 'circle-dashed'];
    if (blocked) return [P2(`${blocked.name} asks for your permission`, `${blocked.name} xin phép bạn`), 'warning', 'hand'];
    if (ST.paused != null) return [P2(`Paused before Task ${ST.paused + 1}`, `Tạm dừng trước Task ${ST.paused + 1}`), 'outline', 'pause'];
    if (ST.stage === 'design') return { asking: [P2('The master asks you a question', 'Master hỏi bạn'), 'warning', 'message-circle-question'], draft: [P2(`Design v${ST.ver} is ready for your approval`, `Thiết kế v${ST.ver} đang chờ bạn duyệt`), 'warning', 'file-clock'] }[ST.plan] || [P2('The master is drafting the design', 'Master đang soạn thiết kế'), 'brand', null];
    if (ST.stage === 'implement') { const i = TASKS.findIndex(x => x.state === 'running'); return [i >= 0 ? P2(`Implementing Task ${i + 1} of ${TASKS.length}`, `Đang hiện thực Task ${i + 1}/${TASKS.length}`) : P2('Implementing', 'Đang hiện thực'), 'brand', null]; }
    if (ST.stage === 'verify') return { failed: [P2(`Verify failed: ${passCount(D.rows)} of ${D.rows.length} pass`, `Kiểm chứng lỗi: đạt ${passCount(D.rows)}/${D.rows.length}`), 'danger', 'circle-x'], fixing: [P2('The fixer is working on failed checks', 'Fixer đang sửa các mục lỗi'), 'brand', null] }[ST.verify] || [P2('The tester is verifying', 'Tester đang kiểm chứng'), 'brand', null];
    if (ST.stage === 'gateway') return { failed: [P2(`Gate failed: ${passCount(D.gateRows)} of ${D.gateRows.length} rules pass`, `Cổng lỗi: đạt ${passCount(D.gateRows)}/${D.gateRows.length} quy tắc`), 'danger', 'shield-x'], fixing: [P2('The fixer is working on the gate', 'Fixer đang sửa lỗi cổng'), 'brand', null] }[ST.gate] || [P2('Running the quality gate', 'Đang chạy cổng chất lượng'), 'brand', null];
    if (ST.stage === 'review') return [P2(`PR #${ST.pr.n} is waiting for your review`, `PR #${ST.pr.n} đang chờ bạn review`), 'warning', 'eye'];
    if (ST.stage === 'devtest') return { failed: [P2('Failed on dev', 'Lỗi trên dev'), 'danger', 'circle-x'], pass: [P2('Green on dev · waiting for your sign-off', 'Đạt trên dev · chờ bạn ký duyệt'), 'warning', 'clipboard-check'] }[ST.dev] || [ST.deploy === 'running' ? P2(`Deploying to ${devEnv().name}`, `Đang deploy lên ${devEnv().name}`) : P2(`Testing on ${devHost()}`, `Đang test trên ${devHost()}`), 'brand', null];
    return [P2('Done · signed off', 'Hoàn tất · đã ký duyệt'), 'success', 'circle-check-big'];
  }
  function badgeHTML(s) {
    const lead = s[2] ? icon(s[2]) : '<span class="dot dot-pulse tk-pulse"></span>';
    return `<span class="badge ${s[1] === 'outline' ? 'badge-outline' : 'badge-' + s[1]} tk-status">${lead}<span class="truncate">${esc(PC.L(s[0]))}</span></span>`;
  }
  const btn = (actName, ic, label, kind, extra) => `<button class="btn ${kind || 'btn-primary'}" data-act="${actName}" ${extra || ''}>${icon(ic)}${label}</button>`;
  const signBtn = () => btn('signoff', 'clipboard-check', L2('Sign off', 'Ký duyệt'), '', ST.dev === 'pass' && ST.explore.every(Boolean) ? '' : `disabled title="${esc(L2('Finish the dev tests and the exploratory checklist first', 'Hoàn tất test trên dev và danh sách kiểm tra thăm dò trước'))}"`);
  function primaryHTML() {
    if (ST.stage === 'queued') return btn('start', 'play', L2('Start', 'Bắt đầu'));
    if (ST.stage === 'design' && ST.plan === 'draft') return btn('plan-changes', 'message-square-diff', L2('Request changes', 'Yêu cầu sửa'), 'btn-secondary') + btn('plan-approve', 'check', L2('Approve design', 'Duyệt thiết kế'));
    if (ST.stage === 'design' && ST.plan === 'asking') return btn('goto-design', 'message-circle-question', L2('Answer the question', 'Trả lời câu hỏi'));
    const blocked = RUN.agents.find(a => a.status === 'blocked');
    if (blocked) return btn('goto-implement', 'hand', L2(`Review ${blocked.name}'s request`, `Xem yêu cầu của ${blocked.name}`));
    if (ST.verify === 'failed') return btn('fixer', 'wrench', L2('Launch fixer', 'Khởi chạy fixer'));
    if (ST.gate === 'failed') return btn('fixer', 'wrench', L2('Send to fixer', 'Gửi cho fixer'));
    if (ST.stage === 'review') return btn('changes', 'message-square-warning', L2('Request changes', 'Yêu cầu sửa'), 'btn-secondary') + btn('merge', 'git-merge', L2(`Merge PR #${ST.pr.n}`, `Merge PR #${ST.pr.n}`));
    if (ST.stage === 'devtest' && ST.dev === 'failed') return btn('reopen', 'rotate-ccw', L2('Reopen as fix', 'Mở lại để sửa'));
    if (ST.stage === 'devtest' && ST.dev === 'pass') return btn('reopen', 'rotate-ccw', L2('Reopen as fix', 'Mở lại để sửa'), 'btn-secondary') + signBtn();
    if (ST.stage === 'done' && ST.pr) return btn('view-pr', 'git-pull-request', L2(`View PR #${ST.pr.n}`, `Xem PR #${ST.pr.n}`), 'btn-secondary');
    return '';
  }
  function headerHTML() {
    const dis = ST.wt ? '' : `disabled title="${esc(ST.stage === 'queued' ? L2('The worktree is created when you start the feature', 'Worktree được tạo khi bạn bắt đầu') : L2('The worktree was removed after the merge', 'Worktree đã được xoá sau khi merge'))}"`;
    const pri = PRI[FI.pri] || PRI.medium;
    return `<a class="tk-back" href="#/development?p=${P.id}">${icon('arrow-left')}${L2('Development', 'Phát triển')}${F.release ? ' · ' + esc(F.release.name) : ''}</a>
      <header class="tk-head"><div class="tk-head-main">
        <div class="tk-kick"><span class="tk-id">${FI.id}</span>${badgeHTML(statusPair())}
          <span class="badge badge-outline">${icon(TYPE_ICON[FI.type] || 'square')}${TYPE_NAME[FI.type] ? PC.L(TYPE_NAME[FI.type]) : esc(FI.type)}</span>
          <span class="badge ${pri[1] ? 'badge-' + pri[1] : 'badge-outline'}">${icon(pri[0])}${PRI_NAME[FI.pri] ? PC.L(PRI_NAME[FI.pri]) : esc(FI.pri)}</span>
          ${ST.attempt > 1 ? `<span class="badge badge-outline">${L2(`Attempt ${ST.attempt}`, `Lần ${ST.attempt}`)}</span>` : ''}</div>
        <h1>${esc(FI.title)}</h1></div>
        <div class="actions">
          <button class="btn btn-ghost btn-icon" data-act="side" title="${L2('Details and activity', 'Chi tiết và hoạt động')}">${icon(ST.side ? 'panel-right-close' : 'panel-right-open')}</button>
          <button class="btn btn-secondary" data-act="vscode" ${dis}>${icon('code')}${L2('Open in VS Code', 'Mở bằng VS Code')}</button>
          <button class="btn btn-secondary" data-act="terminal" ${dis}>${icon('terminal')}${L2('Open in terminal', 'Mở trong terminal')}</button>
          ${primaryHTML()}</div></header>`;
  }

  function stageInfo(k) {
    const blocked = RUN.agents.filter(a => a.status === 'blocked').length, doneTasks = TASKS.filter(x => x.state === 'done').length;
    const past = passed(k);
    if (k === 'design') {
      if (ST.stage === 'queued') return { st: 'current', badge: [L2('Not started', 'Chưa bắt đầu'), ''], meta: D.spec.ac.length ? L2(`${D.spec.ac.length} acceptance criteria`, `${D.spec.ac.length} tiêu chí chấp nhận`) : (FI.art || L2('No criteria yet', 'Chưa có tiêu chí')) };
      const m = { drafting: [ST.ver ? L2('Revising', 'Đang sửa') : L2('Master drafting', 'Master đang soạn'), 'brand'], asking: [L2('Your answer needed', 'Cần bạn trả lời'), 'warning'], draft: [L2('Review the design', 'Duyệt thiết kế'), 'warning'], approved: [L2('Approved', 'Đã duyệt'), 'success'] }[ST.plan];
      const ver = ST.ver ? `design.md · ${ST.plan === 'approved' ? 'Approved' : 'Draft'} v${ST.ver}` : 'design.md';
      return { st: past ? 'done' : 'current', badge: m, meta: ver + (TASKS.length && ST.ver ? ' · ' + (TASKS.length === 1 ? L2('1 task', '1 task') : L2(`${TASKS.length} tasks`, `${TASKS.length} task`)) : '') };
    }
    if (!reached(k)) return { st: 'locked', meta: { implement: L2('After the design is approved', 'Sau khi thiết kế được duyệt'), verify: L2('After the last task', 'Sau task cuối'), gateway: L2('After Verify passes', 'Sau khi kiểm chứng đạt'), review: L2('Opens when the gate passes', 'Mở khi qua cổng'), devtest: L2('After the merge', 'Sau khi merge') }[k] };
    if (k === 'implement') {
      const badge = past ? [L2('Done', 'Xong'), 'success'] : blocked ? [L2(`${blocked} needs you`, `${blocked} cần bạn`), 'warning'] : ST.paused != null ? [L2('Paused', 'Tạm dừng'), ''] : [ST.attempt > 1 ? L2(`Attempt ${ST.attempt}`, `Lần ${ST.attempt}`) : L2('Running', 'Đang chạy'), 'brand'];
      return { st: past ? 'done' : 'current', badge, meta: L2(`${doneTasks} of ${TASKS.length} tasks committed`, `Đã commit ${doneTasks}/${TASKS.length} task`) };
    }
    if (k === 'verify') {
      const badge = past ? [L2('All pass', 'Đạt hết'), 'success'] : ST.verify === 'failed' ? [L2(`Failed · attempt ${ST.attempt}`, `Lỗi · lần ${ST.attempt}`), 'danger'] : ST.verify === 'fixing' ? [L2('Fixer running', 'Fixer đang chạy'), 'brand'] : [L2('Tester running', 'Tester đang chạy'), 'brand'];
      return { st: past ? 'done' : 'current', badge, meta: L2(`${passCount(D.rows)} of ${D.rows.length} checks pass`, `Đạt ${passCount(D.rows)}/${D.rows.length} mục`) };
    }
    if (k === 'gateway') {
      const badge = past ? [L2('Passed', 'Đã qua'), 'success'] : ST.gate === 'failed' ? [L2('Failed', 'Lỗi'), 'danger'] : ST.gate === 'fixing' ? [L2('Fixer running', 'Fixer đang chạy'), 'brand'] : [L2('Running', 'Đang chạy'), 'brand'];
      return { st: past ? 'done' : 'current', badge, meta: L2(`${passCount(D.gateRows)} of ${D.gateRows.length} rules pass`, `Đạt ${passCount(D.gateRows)}/${D.gateRows.length} quy tắc`) };
    }
    if (k === 'review') {
      const badge = past ? [L2('Merged', 'Đã merge'), 'success'] : [icon('eye') + L2('You', 'Bạn'), 'warning'];
      return { st: past ? 'done' : 'current', badge, meta: ST.pr ? `PR #${ST.pr.n} → ${D.run.base}` : '' };
    }
    if (ST.stage === 'done') return { st: 'done', badge: [L2('Signed off', 'Đã ký duyệt'), 'success'], meta: devHost() };
    const badge = { failed: [L2('Failed on dev', 'Lỗi trên dev'), 'danger'], pass: [L2('Sign off', 'Ký duyệt'), 'warning'], running: [L2('Testing', 'Đang test'), 'brand'] }[ST.dev] || [L2('Deploying', 'Đang deploy'), 'brand'];
    return { st: 'current', badge, meta: devHost() };
  }
  function stripHTML() {
    return `<nav class="stg tk-stg">${STAGES.map((k, i) => {
      const s = stageInfo(k);
      const num = s.st === 'done' ? icon('check') : s.st === 'locked' ? icon('lock') : i + 1;
      const badge = s.st !== 'done' && s.badge && s.badge[0] ? `<span class="badge ${s.badge[1] ? 'badge-' + s.badge[1] : 'badge-outline'}">${s.badge[0]}</span>` : '';
      return `<button class="is-${s.st} ${ST.tab === k ? 'is-active' : ''}" data-act="tab" data-tab="${k}"><span class="top"><span class="num">${num}</span><b>${stageName(k)}</b>${badge}</span><span class="meta">${esc(s.meta)}</span></button>`;
    }).join('')}</nav>`;
  }

  const copyBtn = v => `<button class="btn btn-ghost btn-icon btn-sm" data-act="copy" data-v="${esc(v)}" title="${L2('Copy', 'Sao chép')}">${icon('copy')}</button>`;
  const prUrl = n => defaults().prUrl.replace('{n}', n);
  function workspaceHTML() {
    const later = t => `<dd class="st"><span class="text-subtle">${t}</span></dd>`;
    const path = (label, v) => `<dt class="st">${label}</dt>` + (ST.wt ? `<dd class="st"><code title="${esc(v)}">${esc(v)}</code>${copyBtn(v)}</dd>` : later(ST.stage === 'queued' ? L2('Created at start', 'Tạo khi bắt đầu') : L2('Removed after the merge', 'Đã xoá sau khi merge')));
    const pr = ST.pr ? `<dt>PR</dt><dd><a href="javascript:void(0)" data-act="view-pr" class="mono">#${ST.pr.n}</a><span class="badge ${ST.pr.st === 'merged' ? 'badge-purple' : 'badge-success'}">${ST.pr.st === 'merged' ? L2('Merged', 'Đã merge') : L2('Open', 'Đang mở')}</span></dd>` : '';
    const dev = reached('devtest') && ST.deploy === 'done' ? `<dt>${L2('Dev URL', 'URL dev')}</dt><dd><a class="truncate mono" href="javascript:void(0)" data-act="dev-open">${esc(devHost())}</a></dd>` : '';
    return `${path(L2('Branch', 'Nhánh'), branch() + ' ← ' + D.run.base)}${path('Worktree', worktree())}${pr || dev ? '<span class="kv-sep"></span>' : ''}${pr}${dev}`;
  }
  function detailsHTML() {
    const started = ST.stage !== 'queued', pri = PRI[FI.pri] || PRI.medium;
    const later = `<span class="text-subtle">${L2('Chosen when you start', 'Chọn khi bạn bắt đầu')}</span>`;
    const cli = started ? `<span class="avatar avatar-sm avatar-ai">${icon('bot')}</span><span class="truncate">${cliName()}</span>` : later;
    const models = started ? `<span class="truncate">master ${esc(D.run.master)} · ${L2('subagents', 'subagent')} ${esc(D.run.sub)} ×${D.run.parallel}</span>` : later;
    const spec = FI.art || (D.spec.arts[0] && D.spec.arts[0][0]);
    return `<section class="card"><div class="card-header"><span class="tk-h">${L2('Details', 'Chi tiết')}</span></div><dl class="kv tk-kv">
      <dt>${L2('Stage', 'Giai đoạn')}</dt><dd><span class="badge ${STAGE_BADGE[ST.stage]}">${stageName(ST.stage)}</span></dd>
      <dt>${L2('Type', 'Loại')}</dt><dd>${icon(TYPE_ICON[FI.type] || 'square')}${TYPE_NAME[FI.type] ? PC.L(TYPE_NAME[FI.type]) : esc(FI.type)}</dd>
      <dt>${L2('Priority', 'Ưu tiên')}</dt><dd class="${pri[1] ? 'pri-' + pri[1] : ''}">${icon(pri[0])}${PRI_NAME[FI.pri] ? PC.L(PRI_NAME[FI.pri]) : ''}</dd>
      <dt>CLI</dt><dd>${cli}</dd>
      <dt>${L2('Models', 'Model')}</dt><dd>${models}</dd>
      <dt>${L2('Linked spec', 'Spec liên kết')}</dt><dd>${spec ? `<a class="truncate" href="#/artifacts?p=${P.id}">${esc(spec)}</a>` : '<span class="text-subtle">—</span>'}</dd>
      <span class="kv-sep"></span>${workspaceHTML()}
    </dl></section>`;
  }

  const EV = {
    created: ['me', a => a ? L2(`<b>You</b> added the feature from <b>${esc(a)}</b>`, `<b>Bạn</b> đã thêm tính năng từ <b>${esc(a)}</b>`) : L2('<b>You</b> added the feature', '<b>Bạn</b> đã thêm tính năng')],
    started: ['me', a => L2(`<b>You</b> started the master · ${esc(a)}`, `<b>Bạn</b> đã khởi chạy master · ${esc(a)}`)],
    asked: ['agent', a => L2(`<b>Master</b> asked you ${esc(a)} question(s)`, `<b>Master</b> đã hỏi bạn ${esc(a)} câu`)],
    answered: ['me', () => L2('<b>You</b> answered the master', '<b>Bạn</b> đã trả lời master')],
    plan: ['agent', a => L2(`<b>Master</b> wrote design <b>${esc(a)}</b>`, `<b>Master</b> đã viết thiết kế <b>${esc(a)}</b>`)],
    comment: ['me', a => a ? L2(`<b>You</b> commented on <span class="mono">${esc(a)}</span>`, `<b>Bạn</b> đã bình luận ở <span class="mono">${esc(a)}</span>`) : L2('<b>You</b> commented', '<b>Bạn</b> đã bình luận')],
    reply: ['agent', () => L2('<b>Master</b> replied', '<b>Master</b> đã trả lời')],
    changes: ['me', a => a === 'design' ? L2('<b>You</b> requested changes to the design', '<b>Bạn</b> đã yêu cầu sửa thiết kế') : L2('<b>You</b> requested changes on the PR', '<b>Bạn</b> đã yêu cầu sửa PR')],
    approved: ['me', a => L2(`<b>You</b> approved design <b>${esc(a)}</b>`, `<b>Bạn</b> đã duyệt thiết kế <b>${esc(a)}</b>`)],
    commit: ['agent', a => L2(`<b>Master</b> committed ${esc(a)}`, `<b>Master</b> đã commit ${esc(a)}`)],
    verified: ['agent', a => L2(`<b>Tester</b>: ${esc(a)} checks pass`, `<b>Tester</b>: đạt ${esc(a)} mục`)],
    failed: ['agent', a => L2(`<b>Tester</b>: only ${esc(a)} checks pass — verify failed`, `<b>Tester</b>: chỉ đạt ${esc(a)} mục — kiểm chứng lỗi`)],
    fixer: ['me', () => L2('<b>You</b> launched the fixer', '<b>Bạn</b> đã khởi chạy fixer')],
    gate: ['agent', a => L2(`<b>Gate</b> passed · ${esc(a)} rules`, `<b>Cổng</b> đã qua · ${esc(a)} quy tắc`)],
    gatefail: ['agent', a => L2(`<b>Gate</b> failed · ${esc(a)} rules pass — no PR opened`, `<b>Cổng</b> lỗi · đạt ${esc(a)} quy tắc — chưa mở PR`)],
    pr: ['agent', a => L2(`<b>Master</b> pushed the branch and opened <b>PR #${esc(a)}</b>`, `<b>Master</b> đã push nhánh và mở <b>PR #${esc(a)}</b>`)],
    pushed: ['agent', a => L2(`<b>Master</b> pushed new commits to <b>PR #${esc(a)}</b>`, `<b>Master</b> đã push commit mới lên <b>PR #${esc(a)}</b>`)],
    merged: ['me', a => L2(`<b>You</b> merged <b>PR #${esc(a)}</b>; the worktree was removed`, `<b>Bạn</b> đã merge <b>PR #${esc(a)}</b>; worktree đã được xoá`)],
    deployed: ['agent', a => L2(`<b>CI</b> deployed ${esc(a)} to ${esc(devEnv().name)}`, `<b>CI</b> đã deploy ${esc(a)} lên ${esc(devEnv().name)}`)],
    devpass: ['agent', a => L2(`<b>Dev tester</b>: ${esc(a)} pass on ${esc(devHost())}`, `<b>Dev tester</b>: đạt ${esc(a)} trên ${esc(devHost())}`)],
    devfail: ['agent', a => L2(`<b>Dev tester</b>: only ${esc(a)} pass on ${esc(devHost())}`, `<b>Dev tester</b>: chỉ đạt ${esc(a)} trên ${esc(devHost())}`)],
    signoff: ['me', () => L2('<b>You</b> signed off · <b>done</b>', '<b>Bạn</b> đã ký duyệt · <b>hoàn tất</b>')],
    reopened: ['me', a => L2(`<b>You</b> reopened it as a fix on <span class="mono">${esc(a)}</span>`, `<b>Bạn</b> đã mở lại để sửa trên <span class="mono">${esc(a)}</span>`)],
  };
  function eventHTML(e) {
    const def = EV[e[0]] || EV.comment;
    const av = def[0] === 'me' ? `<span class="avatar av-me">${PC.data.user.initials}</span>` : `<span class="avatar avatar-ai">${icon('bot')}</span>`;
    return `<div class="ev">${av}<div class="ev-b"><div>${def[1](e[2])}</div>${e[1] ? `<div class="ev-t">${esc(e[1])}</div>` : ''}${e[3] ? `<div class="ev-c">${esc(e[3]).replace(/\n/g, '<br>')}</div>` : ''}</div></div>`;
  }
  function activityHTML() {
    const items = D.act.concat(ST.extra);
    return `<section class="card tk-act"><div class="card-header"><span class="tk-h">${L2('Activity', 'Hoạt động')}</span><span class="badge">${items.length}</span></div>
      <div class="ac-list" id="acList">${items.map(eventHTML).join('')}</div>
      <div class="ac-compose"><textarea class="textarea" id="acText" placeholder="${esc(L2('Write a comment… (Ctrl+Enter)', 'Viết bình luận… (Ctrl+Enter)'))}"></textarea>
        <div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn btn-primary btn-sm" data-act="comment">${icon('send')}${L2('Comment', 'Bình luận')}</button></div></div></section>`;
  }

  const card = (title, sub, body, ic) => `<section class="card"><div class="ph">${ic ? icon(ic, 'icon-sm text-subtle') : ''}<h4>${title}</h4>${sub ? `<span class="text-xs text-subtle">${sub}</span>` : ''}</div>${body}</section>`;
  const lockedHTML = (title, sub, act) => `<div class="card"><div class="empty"><span class="empty-icon">${icon('lock')}</span><div><b class="tk-strong">${title}</b>${sub ? `<div class="text-sm">${sub}</div>` : ''}</div>${act || ''}</div></div>`;
  const resIcon = r => !r ? '' : r.res === 'pass' ? icon('check-circle-2', 'res-pass') : r.res === 'fail' ? icon('x-circle', 'res-fail') : r.res === 'run' ? '<span class="spinner tk-spin"></span>' : '';
  function startCardHTML() {
    if (ST.stage !== 'queued') return '';
    if (!worktreeFree()) return `<div class="alert alert-warning stage-note">${icon('triangle-alert')}<div class="grow"><b>${L2('No free worktree', 'Không còn worktree trống')}</b><div class="text-xs">${fullText()}</div></div><a class="btn btn-secondary btn-sm" href="#/development?p=${P.id}">${icon('layout-dashboard')}${L2('Open Development', 'Mở Phát triển')}</a></div>`;
    return `<div class="alert alert-ai stage-note">${icon('sparkles')}<div class="grow"><b>${L2('Ready to start', 'Sẵn sàng bắt đầu')}</b><div class="text-xs text-muted">${L2(`Procheck creates a worktree on ${esc(branch())} from ${esc(D.run.base)} and starts the master agent. It reads this spec, the linked artifacts and the code, may ask you a question, then writes design.md for your approval. No code is written before you approve.`, `Procheck tạo worktree trên ${esc(branch())} từ ${esc(D.run.base)} và khởi chạy agent master. Master đọc spec này, tài liệu liên kết và code, có thể hỏi bạn, rồi viết design.md để bạn duyệt. Chưa có dòng code nào trước khi bạn duyệt.`)}</div></div><button class="btn btn-primary btn-sm" data-act="start">${icon('play')}${L2('Start', 'Bắt đầu')}</button></div>`;
  }
  function descHTML() {
    const s = D.spec;
    if (!s.desc.length && !s.points.length) return `<div class="tk-none">${L2(`No description yet. ${FI.art ? `The feature comes from <b>${esc(FI.art)}</b>; the master reads it when you start.` : 'The master works from the title and the code.'}`, `Chưa có mô tả. ${FI.art ? `Tính năng đến từ <b>${esc(FI.art)}</b>; master sẽ đọc khi bạn bắt đầu.` : 'Master làm từ tiêu đề và code.'}`)}</div>`;
    return `<div class="tk-prose">${s.desc.map(p => `<p>${md(p)}</p>`).join('')}${s.points.length ? `<ul>${s.points.map(p => `<li>${md(p)}</li>`).join('')}</ul>` : ''}</div>`;
  }
  function acHTML() {
    const ac = D.spec.ac;
    if (!ac.length) return `<div class="tk-none">${L2('No acceptance criteria yet. The master proposes them in design.md; the tester checks each one.', 'Chưa có tiêu chí chấp nhận. Master đề xuất trong design.md; tester kiểm tra từng tiêu chí.')}</div>`;
    return ac.map((a, i) => `<div class="ac-item"><span class="ac-n">${i + 1}</span><div class="grow"><p>${esc(a[0])}</p><small>${L2('Checked by', 'Kiểm tra bằng')} ${esc(a[1])}</small></div>${resIcon(D.rows[i])}</div>`).join('');
  }
  function artsHTML() {
    if (!D.spec.arts.length) return `<div class="tk-none">${L2('No linked artifacts.', 'Không có tài liệu liên kết.')}</div>`;
    return D.spec.arts.map(a => { const k = ART_KIND[a[1]] || ART_KIND.spec; return `<a class="art-row" href="#/artifacts?p=${P.id}"><span class="file-tile ${k[1]}">${icon(k[0])}</span><div class="grow"><b>${esc(a[0])}</b><small>${PC.L(k[2])}</small></div>${icon('arrow-up-right', 'icon-sm text-faint')}</a>`; }).join('');
  }
  function relatedHTML() {
    const rel = D.spec.related.map(featureOf).filter(Boolean);
    if (!rel.length) return `<div class="tk-none">${L2('No related features.', 'Không có tính năng liên quan.')}</div>`;
    return rel.map(t => `<a class="art-row" href="#/feature?id=${t.id}&p=${P.id}"><span class="tk-rid">${t.id}</span><div class="grow"><b>${esc(t.title)}</b></div><span class="badge ${STAGE_BADGE[t.stage] || 'badge-outline'}">${stageName(t.stage || 'queued')}</span></a>`).join('');
  }
  function specHTML() {
    return startCardHTML() + `<div class="tk-grid2"><div class="col-stack">${card(L2('Description', 'Mô tả'), '', `<div class="ps">${descHTML()}</div>`)}${card(L2('Acceptance criteria', 'Tiêu chí chấp nhận'), D.spec.ac.length ? L2('The tester checks each one', 'Tester kiểm tra từng tiêu chí') : '', acHTML())}</div>
      <div class="col-stack">${card(L2('Linked artifacts', 'Tài liệu liên kết'), '', artsHTML())}${card(L2('Related features', 'Tính năng liên quan'), '', relatedHTML())}</div></div>`;
  }

  const ROLE = { master: P2('Master · designs and commits', 'Master · thiết kế và commit'), tester: P2('Tester · verifies only', 'Tester · chỉ kiểm chứng'), fixer: P2('Fixer · failing checks', 'Fixer · mục lỗi'), reviewer: P2('Reviewer · conventions + design', 'Reviewer · quy ước + thiết kế'), dev: P2(`Dev tester · runs on dev`, 'Dev tester · chạy trên dev') };
  const roleLabel = a => a.role === 'sub' ? 'Subtask ' + a.subtask : PC.L(a.dev ? ROLE.dev : ROLE[a.role]);
  const panesHTML = list => list.length ? `<div class="tk-panes">${PC.agents.panes(list, { focus: ST.focus, role: roleLabel })}</div>` : '';
  function questionsHTML() {
    const qs = D.plan.questions || [];
    return `<section class="card tk-gap"><div class="ph">${icon('message-circle-question', 'icon-sm text-subtle')}<h4>${L2('The master asks you', 'Master hỏi bạn')}</h4><span class="text-xs text-subtle">${L2('Recommendation first', 'Khuyến nghị đứng đầu')}</span>
        <div class="acts"><button class="btn btn-primary btn-sm" data-act="answer-plan">${icon('send')}${L2('Send answer', 'Gửi câu trả lời')}</button></div></div>
      ${qs.map((q, i) => `<div class="dq"><div class="q"><span class="n">${i + 1}.</span>${esc(q.q)}</div>${q.opts.map((o, k) => `<label class="opt"><input type="radio" name="pq${i}" value="${k}" ${(ST.answers[i] == null ? k === 0 : ST.answers[i] === k) ? 'checked' : ''}><span>${esc(o[0])}${k === 0 ? `<span class="rec">${L2('Recommended', 'Khuyến nghị')}</span>` : ''}<small>${esc(o[1])}</small></span></label>`).join('')}
        <label class="opt"><input type="radio" name="pq${i}" value="other"><span>${L2('Other…', 'Khác…')}</span></label></div>`).join('')}</section>`;
  }
  const TONE = { brand: 'dg-brand', teal: 'dg-teal', purple: 'dg-purple' };
  function archSvg(a) {
    const n = a.top.length, bw = 160, gap = (752 - n * bw) / Math.max(1, n - 1), x = i => 14 + i * (bw + gap);
    const boxSvg = (bx, by, b) => `<rect class="dg-box ${TONE[b[2]] || ''}" x="${bx}" y="${by}" width="${bw}" height="50" rx="8"/><text class="dg-t" x="${bx + bw / 2}" y="${by + 21}" text-anchor="middle">${esc(b[0])}</text><text class="dg-s" x="${bx + bw / 2}" y="${by + 36}" text-anchor="middle">${esc(b[1])}</text>`;
    const top = a.top.map((b, i) => boxSvg(x(i), 22, b) + (i < n - 1 ? `<path class="dg-line" d="M${x(i) + bw} 47 H${x(i + 1) - 2}" marker-end="url(#tkar)"/>${b[3] ? `<text class="dg-lbl" x="${x(i) + bw + gap / 2}" y="14" text-anchor="middle">${esc(b[3])}</text>` : ''}` : '')).join('');
    const bottom = (a.bottom || []).map(b => { const cx = x(b[3]) + bw / 2; return boxSvg(x(b[3]), 128, b) + `<path class="dg-line ${b[5] ? '' : 'dg-dash'}" d="${b[5] ? `M${cx} 128 V74` : `M${cx} 72 V126`}" marker-end="url(#tkar)"/>${b[4] ? `<text class="dg-lbl" x="${cx + 8}" y="104">${esc(b[4])}</text>` : ''}`; }).join('');
    const h = a.bottom && a.bottom.length ? 192 : 84;
    return `<svg viewBox="0 0 780 ${h}" role="img" aria-label="architecture" class="tk-arch"><defs><marker id="tkar" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L8 4 L0 8 z" class="dg-head"/></marker></defs>${top}${bottom}</svg>`;
  }
  const METHOD = { POST: 'm-post', GET: 'm-get', DELETE: 'm-del', ALL: 'm-all', PUT: 'm-post', PATCH: 'm-post' };
  function designHTML(g) {
    if (!g) return '';
    const api = g.api ? `<div class="ps flush"><h5>${icon('plug')}${L2('API contract', 'Hợp đồng API')}</h5><div class="table-wrap flat"><table class="table"><thead><tr><th>${L2('Method', 'Phương thức')}</th><th>Endpoint</th><th>${L2('Purpose', 'Mục đích')}</th><th>${L2('Response', 'Phản hồi')}</th></tr></thead><tbody>
      ${g.api.map(r => `<tr><td><span class="m-pill ${METHOD[r[0]] || 'm-get'}">${r[0]}</span></td><td><code>${esc(r[1])}</code></td><td class="text-muted">${esc(r[2])}</td><td><code>${esc(r[3])}</code></td></tr>`).join('')}</tbody></table></div></div>` : '';
    const model = g.model ? `<div class="ps flush"><h5>${icon('database')}${L2('Data model', 'Mô hình dữ liệu')} <code class="tk-h5code">${esc(g.model.name)}</code></h5><div class="table-wrap flat"><table class="table"><thead><tr><th>${L2('Column', 'Cột')}</th><th>${L2('Type', 'Kiểu')}</th><th>${L2('Constraints / notes', 'Ràng buộc / ghi chú')}</th></tr></thead><tbody>
      ${g.model.rows.map(r => `<tr><td><code>${esc(r[0])}</code></td><td><code class="text-brand">${esc(r[1])}</code></td><td class="text-muted">${esc(r[2])}</td></tr>`).join('')}</tbody></table></div></div>` : '';
    return `<div class="ps"><h5>${icon('lightbulb')}${L2('Solution design', 'Thiết kế giải pháp')}</h5><p class="tk-p">${md(g.summary)}</p></div>
      ${g.arch ? `<div class="ps"><h5>${icon('network')}${L2('Architecture', 'Kiến trúc')}</h5>${archSvg(g.arch)}</div>` : ''}
      ${g.comps ? `<div class="ps"><h5>${icon('boxes')}${L2('Components', 'Thành phần')}</h5><div class="pl-comps">${g.comps.map(c => `<div class="pl-card"><span class="file-tile">${icon(c.icon)}</span><div><b>${esc(c.n)}</b><code>${esc(c.p)}</code><p>${esc(c.d)}</p></div></div>`).join('')}</div></div>` : ''}
      ${api}${model}`;
  }
  const taskIcon = st => st === 'done' ? icon('check-circle-2') : st === 'running' ? '<span class="spinner"></span>' : icon('circle-dashed');
  const ownsChips = owns => `<span class="chips">${owns.map(o => `<span class="own">${esc(o)}</span>`).join('')}</span>`;
  function taskBlockHTML(tk, i) {
    const subs = tk.subs.length ? `<div class="table-wrap"><table class="table"><thead><tr><th style="width:64px">Subtask</th><th>${L2('Description', 'Mô tả')}</th><th>${L2('Owns', 'Sở hữu')}</th></tr></thead>
      <tbody>${tk.subs.map(s => `<tr><td class="mono">${s.id}</td><td>${esc(s.d)}</td><td>${ownsChips(s.owns)}</td></tr>`).join('')}</tbody></table></div>` : '';
    return `<div class="task is-${tk.state}"><div class="task-h">${taskIcon(tk.state)}<span class="tn">Task ${i + 1}</span><code>${esc(tk.c)}</code>${tk.sha ? `<span class="sha">${tk.sha}</span>` : ''}</div>
      <p>${esc(tk.d)}</p>${subs}${tk.verify ? `<div class="vfy"><b>Verify</b><code>${esc(tk.verify)}</code></div>` : ''}</div>`;
  }
  function historyRowsHTML() {
    const h = D.plan.history.filter(x => x[1]);
    if (!h.length) return '';
    return `<div class="ps"><h5>${icon('history')}${L2('Versions', 'Phiên bản')}</h5>${h.map(x => `<div class="hist"><span class="v">${x[0]}</span><div class="grow">${esc(x[2])} · ${esc(x[1])}${x[3] ? `<small>${esc(x[3])}</small>` : ''}</div></div>`).join('')}</div>`;
  }
  function decisionsHTML() {
    const dec = D.plan.decisions || [];
    if (!dec.length) return '';
    return `<div class="ps"><h5>${icon('list-checks')}${L2('Decisions you made', 'Quyết định của bạn')}</h5>${dec.map(d => `<div class="hist"><span class="v">${icon('check', 'icon-sm')}</span><div class="grow">${esc(d[0])} <b>${esc(d[1][d[2]])}</b>${d[1].length > 1 ? `<small>${L2('Not chosen', 'Không chọn')}: ${d[1].filter((o, k) => k !== d[2]).map(esc).join(' · ')}</small>` : ''}</div></div>`).join('')}</div>`;
  }
  function planDocHTML() {
    const ok = ST.plan === 'approved', draft = ST.plan === 'draft';
    const open = `<button class="btn btn-ghost btn-sm" data-act="open-plan">${icon('arrow-up-right')}${L2('Open', 'Mở')}</button>`;
    const acts = draft ? open + `<button class="btn btn-secondary btn-sm" data-act="plan-changes">${icon('message-square-diff')}${L2('Request changes', 'Yêu cầu sửa')}</button><button class="btn btn-primary btn-sm" data-act="plan-approve">${icon('check')}${L2('Approve design', 'Duyệt thiết kế')}</button>` : open;
    const ver = ST.ver ? `<span class="badge ${ok ? 'badge-success' : 'badge-warning'}">Version: ${ok ? 'Approved' : 'Draft'} v${ST.ver}</span>` : '';
    return `<section class="card"><div class="ph">${icon('list-tree', 'icon-sm text-subtle')}<h4>design.md</h4>${ver}<span class="text-xs text-subtle">${L2(`Drafted by the master · ${cliName()} · ${esc(D.run.master)}`, `Master soạn · ${cliName()} · ${esc(D.run.master)}`)}</span><div class="acts">${acts}</div></div>
        ${designHTML(D.plan.design)}
        <div class="ps flush"><h5>${icon('list-ordered')}${L2('Implementation plan', 'Kế hoạch triển khai')}<span class="tk-h5sub">${L2('One commit per task · subtasks run in parallel and own disjoint directories', 'Mỗi task một commit · subtask chạy song song và sở hữu thư mục không giao nhau')}</span></h5>
          ${TASKS.map(taskBlockHTML).join('')}</div>
        ${decisionsHTML()}${historyRowsHTML()}</section>`;
  }
  function renderDesign() {
    const spec = `<div class="col-stack">${specHTML()}</div>`;
    if (ST.stage === 'queued') return spec + `<div class="tk-gap">${lockedHTML(L2('design.md is written after you start', 'design.md được viết sau khi bạn bắt đầu'), L2('Solution design, then the implementation plan with subtasks and their owned directories.', 'Thiết kế giải pháp, rồi kế hoạch triển khai với các subtask và thư mục chúng sở hữu.'), '')}</div>`;
    const live = ST.plan !== 'approved' ? panesHTML(RUN.agents.filter(a => a.role === 'master')) : '';
    const doc = ST.plan === 'drafting' && !ST.ver ? `<div class="card"><div class="empty"><span class="spinner"></span><div>${L2('The master is reading the spec and the code, then writes design.md…', 'Master đang đọc spec và code, rồi viết design.md…')}</div></div></div>`
      : ST.plan === 'asking' ? questionsHTML()
      : (ST.plan === 'drafting' ? `<div class="alert alert-ai stage-note"><span class="spinner"></span><div class="grow">${L2(`The master is revising the design (v${ST.ver + 1}) from your note.`, `Master đang sửa thiết kế (v${ST.ver + 1}) theo ghi chú của bạn.`)}</div></div>` : '') + planDocHTML();
    return spec + `<div class="tk-gap">${live}${doc}</div>`;
  }

  function taskListHTML() {
    const fixes = ST.fixes.map(f => `<div class="tl-row is-${f.sha ? 'done' : 'running'}">${f.sha ? icon('check-circle-2') : '<span class="spinner"></span>'}<div class="grow"><b>${f.kind === 'review' ? L2('Review fix', 'Sửa theo review') : f.kind === 'dev' ? L2('Dev fix', 'Sửa lỗi dev') : 'Fixer'}</b><code>${esc(f.c)}</code><small>master${f.sha ? ` · <span class="sha">${f.sha}</span>` : ''}</small></div></div>`).join('');
    return `<section class="card"><div class="ph"><h4>${L2('Plan tasks', 'Task trong kế hoạch')}</h4><span class="text-xs text-subtle">${TASKS.filter(x => x.state === 'done').length}/${TASKS.length}</span></div>
      ${TASKS.map((tk, i) => `<div class="tl-row is-${tk.state}">${taskIcon(tk.state)}<div class="grow"><b>Task ${i + 1}</b><code>${esc(tk.c)}</code><small>${tk.subs.length ? L2(`${tk.subs.length} subagents`, `${tk.subs.length} subagent`) : 'master'}${tk.sha ? ` · <span class="sha">${tk.sha}</span>` : ''}</small></div></div>`).join('')}${fixes}</section>`;
  }
  function runbarHTML() {
    const done = TASKS.filter(x => x.state === 'done').length, cur = TASKS.findIndex(x => x.state === 'running');
    const n = RUN.agents.filter(a => a.role === 'sub' && LIVE.includes(a.status)).length;
    const text = ST.attempt > 1 ? L2(`Attempt ${ST.attempt} · the master applies your feedback`, `Lần ${ST.attempt} · master áp dụng phản hồi của bạn`) : ST.paused != null ? L2(`Paused before Task ${ST.paused + 1}`, `Tạm dừng trước Task ${ST.paused + 1}`) : cur >= 0 ? (n ? L2(`Task ${cur + 1} of ${TASKS.length} · ${n} subagents working`, `Task ${cur + 1}/${TASKS.length} · ${n} subagent đang làm`) : L2(`Task ${cur + 1} of ${TASKS.length} · the master is writing the briefs`, `Task ${cur + 1}/${TASKS.length} · master đang viết brief`)) : L2('Starting…', 'Đang khởi động…');
    const pause = ST.paused != null ? `<button class="btn btn-primary btn-sm" data-act="resume">${icon('play')}${L2('Resume', 'Chạy tiếp')}</button>`
      : `<button class="btn ${ST.pauseAfter ? 'btn-soft' : 'btn-secondary'} btn-sm" data-act="pause" ${ST.attempt > 1 ? 'disabled' : ''}>${icon('pause')}${ST.pauseAfter ? L2('Pausing after this task', 'Sẽ dừng sau task này') : L2('Pause after this task', 'Dừng sau task này')}</button>`;
    return `<div class="runbar"><div class="grow"><b>${text}</b><div class="sub">Worktree <span class="mono">.procheck\\worktrees\\${FI.id}</span> · <span class="mono">${esc(branch())}</span></div></div>
      <div class="progress"><span style="width:${done / Math.max(1, TASKS.length) * 100}%"></span></div><span class="text-xs text-subtle">${done}/${TASKS.length}</span>${pause}
      <div class="msg-master"><input class="input" data-msg="master" placeholder="${esc(L2('Message the master, e.g. keep the old endpoint working', 'Nhắn master, ví dụ: giữ endpoint cũ hoạt động'))}"><button class="btn btn-secondary btn-sm" data-act="send" data-name="master">${icon('send')}</button></div></div>`;
  }
  function ranHTML() {
    const rows = TASKS.flatMap((tk, i) => tk.subs.map((s, k) => `<tr><td class="mono">${agentName(s.id)}</td><td>Task ${i + 1} · ${s.id}</td><td>${ownsChips(s.owns)}</td><td class="mono">${esc(D.run.sub)}</td><td>${3 + (i * 3 + k * 5) % 9} min</td><td><span class="badge badge-success">DONE</span></td><td><a href="javascript:void(0)" data-act="report-static" data-id="${s.id}">Report</a></td></tr>`)).join('');
    const body = rows ? `<div class="table-wrap flat"><table class="table"><thead><tr><th>Agent</th><th>Subtask</th><th>${L2('Owned', 'Sở hữu')}</th><th>Model</th><th>${L2('Time', 'Thời gian')}</th><th>${L2('Result', 'Kết quả')}</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`
      : `<div class="ps"><div class="tk-none">${L2('The master implemented this feature alone: one commit, no subagents.', 'Master tự hiện thực tính năng này: một commit, không có subagent.')}</div></div>`;
    return `<section class="card"><div class="ph"><h4>${L2('Agents that ran', 'Các agent đã chạy')}</h4><span class="text-xs text-subtle">master (${esc(D.run.master)}) + ${subsCount()} subagents${D.run.started ? ' · ' + L2('started', 'bắt đầu') + ' ' + esc(D.run.started) : ''}</span></div>${body}</section>`;
  }
  function renderImplement() {
    if (!reached('implement')) return lockedHTML(L2('Implementation starts after the design is approved', 'Hiện thực bắt đầu sau khi thiết kế được duyệt'), '', ST.stage === 'design' ? `<button class="btn btn-secondary btn-sm" data-act="tab" data-tab="design">${L2('Go to Design', 'Sang Thiết kế')}</button>` : '');
    const list = ST.stage === 'implement' ? RUN.agents.filter(a => a.role === 'master' || a.role === 'sub') : [];
    const side = list.length ? runbarHTML() + panesHTML(list) : ranHTML();
    return `<div class="build tk-build">${taskListHTML()}<div class="col-stack">${side}</div></div>`;
  }

  function resultHTML(r) {
    if (r.res === 'pass') return `<span class="res-pass row gap-2">${icon('check-circle-2', 'icon-sm')}Pass</span>${r.kind !== 'ac' && r.detail && r.detail !== 'Passed' ? `<small class="tk-det">${esc(r.detail)}</small>` : ''}`;
    if (r.res === 'fail') return `<span class="res-fail row gap-2">${icon('x-circle', 'icon-sm')}Fail</span>${r.fail ? `<small class="tk-det res-fail">${esc(r.fail)}</small>` : ''}`;
    if (r.res === 'run') return '<span class="spinner tk-spin"></span>';
    return '<span class="text-faint">—</span>';
  }
  const KIND_TAG = { ac: 'AC', smoke: 'Smoke' };
  function rowsTableHTML(rows, o) {
    const ev = r => r.ev ? `<td><a href="javascript:void(0)" class="mono text-xs" data-act="media" data-v="${esc(r.ev)}">${esc(r.ev)}</a></td>` : '';
    const label = r => KIND_TAG[r.kind] ? `<span class="tk-kind">${KIND_TAG[r.kind]}</span>${esc(r.c)}` : r.ev ? `<b class="tk-rule">${esc(r.c)}</b>` : `<span class="tk-kind">${esc(r.c)}</span>`;
    const tr = (r, i) => `<tr class="${r.res === 'fail' ? 'tk-failrow' : ''}"><td class="text-subtle">${i + 1}</td><td>${label(r)}</td><td>${r.kind === 'ac' ? esc(r.how) : `<code>${esc(r.how)}</code>`}</td><td>${resultHTML(r)}</td>${o.ev ? ev(r) : ''}</tr>`;
    return `<section class="card"><div class="ph">${icon(o.icon, 'icon-sm text-subtle')}<h4>${o.title}</h4><span class="text-xs text-subtle">${o.sub}</span></div>
      <div class="table-wrap flat"><table class="table"><thead><tr><th style="width:36px">#</th><th>${o.what}</th><th>${o.how}</th><th style="width:220px">${L2('Result', 'Kết quả')}</th>${o.ev ? `<th>${L2('Evidence', 'Bằng chứng')}</th>` : ''}</tr></thead>
      <tbody>${rows.map(tr).join('')}</tbody></table></div></section>`;
  }
  const verifyTable = () => rowsTableHTML(D.rows, { icon: 'list-checks', title: L2('Results', 'Kết quả'), sub: L2(`${passCount(D.rows)} of ${D.rows.length} pass · attempt ${ST.attempt}`, `Đạt ${passCount(D.rows)}/${D.rows.length} · lần ${ST.attempt}`), what: L2('Criterion or test', 'Tiêu chí hoặc test'), how: L2('How it was checked', 'Cách kiểm tra') });
  function shotSvg(s) {
    const slot = (r, k) => {
      const y = 66 + k * 44, st = r[3], cls = st === 'err' ? 'sh-slot sh-err' : st === 'empty' ? 'sh-slot' : 'sh-slot solid';
      const inner = {
        empty: `<path d="M96 ${y + 22} v-9 m-4 4 l4 -4 l4 4" fill="none" class="sh-arrow"/><text class="sh-m" x="104" y="${y + 20}">${esc(r[1])}</text>`,
        upload: `<rect class="sh-brand-s" x="92" y="${y + 9}" width="12" height="16" rx="2"/><text class="sh-t" x="110" y="${y + 17}">${esc(r[1])}</text><text class="sh-m" x="110" y="${y + 24}">${esc(r[2])}</text><rect class="sh-track" x="92" y="${y + 29}" width="204" height="3" rx="1.5"/><rect class="sh-brand" x="92" y="${y + 29}" width="130" height="3" rx="1.5"/>`,
        err: `<text class="sh-errt" x="92" y="${y + 17}">${esc(r[1])}</text><text class="sh-m" x="92" y="${y + 26}">${esc(r[2])}</text>`,
        ok: `<rect class="sh-brand-s" x="92" y="${y + 9}" width="12" height="16" rx="2"/><text class="sh-t" x="110" y="${y + 20}">${esc(r[1])}</text>${r[2] ? `<rect class="sh-ok" x="242" y="${y + 11}" width="54" height="13" rx="6.5"/><text class="sh-okt" x="269" y="${y + 20}" text-anchor="middle">${esc(r[2])}</text>` : ''}`,
        scan: `<rect class="sh-brand-s" x="92" y="${y + 9}" width="12" height="16" rx="2"/><text class="sh-t" x="110" y="${y + 20}">${esc(r[1])}</text><rect class="sh-warn" x="242" y="${y + 11}" width="54" height="13" rx="6.5"/><text class="sh-warnt" x="269" y="${y + 20}" text-anchor="middle">${esc(r[2])}</text>`,
      }[st] || '';
      return `<text class="sh-t" x="92" y="${y - 5}">${esc(r[0])}</text><rect class="${cls}" x="88" y="${y}" width="212" height="36" rx="5"/>${inner}`;
    };
    return `<svg viewBox="0 0 320 200" role="img" aria-label="${esc(s.cap)}"><rect class="sh-win" x="0.5" y="0.5" width="319" height="199" rx="6"/><rect class="sh-bar" x="1" y="1" width="318" height="15" rx="5"/>
      <circle cx="9" cy="8.5" r="2.2" class="sh-r"/><circle cx="17" cy="8.5" r="2.2" class="sh-y"/><circle cx="25" cy="8.5" r="2.2" class="sh-g"/><rect class="sh-win" x="80" y="4" width="160" height="9" rx="4.5"/>
      <rect class="sh-side" x="1" y="16" width="70" height="183"/><rect class="sh-brand" x="9" y="24" width="14" height="14" rx="3"/><rect class="sh-ln" x="9" y="48" width="48" height="5" rx="2.5"/><rect class="sh-brand-s" x="9" y="60" width="54" height="9" rx="3"/><rect class="sh-ln" x="9" y="76" width="40" height="5" rx="2.5"/><rect class="sh-ln" x="9" y="88" width="44" height="5" rx="2.5"/>
      <text class="sh-h" x="88" y="34">${esc(s.h)}</text><text class="sh-m" x="88" y="44">${esc(s.sub)}</text>${s.rows.map(slot).join('')}
      ${s.cta ? `<rect class="sh-brand" x="232" y="186" width="68" height="11" rx="3"/><text class="sh-bt" x="266" y="194" text-anchor="middle">${esc(s.cta)}</text>` : ''}</svg>`;
  }
  function tilesHTML() {
    const tile = (label, value, sub, bad) => `<div class="rv-tile ${bad ? 'is-bad' : ''}"><span class="stat-label">${label}</span><span class="stat-value">${value}</span><span class="stat-delta">${esc(sub || '')}</span></div>`;
    const val = r => r.res === 'fail' ? icon('x-circle') + 'Fail' : r.res === 'pass' ? icon('check-circle-2') + esc((r.detail || '').split(' · ')[0] || 'Pass') : '—';
    const tiles = ['e2e', 'unit'].map(k => D.rows.find(r => r.kind === k)).filter(Boolean).map(r => tile(r.c, val(r), (r.detail || '').split(' · ').slice(1).join(' · '), r.res === 'fail'));
    tiles.push(tile(L2('Acceptance criteria', 'Tiêu chí'), D.spec.ac.length ? passCount(D.rows.filter(r => r.kind === 'ac')) + '/' + D.spec.ac.length : '—', ''));
    if (D.verify.cov) tiles.splice(1, 0, tile(L2('Coverage', 'Độ phủ'), `<span class="text-success">${esc(D.verify.cov[0])}</span>`, D.verify.cov[1]));
    if (passed('gateway')) tiles.push(tile(L2('Gate', 'Cổng'), icon('shield-check') + passCount(D.gateRows) + '/' + D.gateRows.length, L2('quality gate', 'cổng chất lượng')));
    return `<div class="stat-strip rv-tiles" style="--cols:${tiles.length}">${tiles.join('')}</div>`;
  }
  function e2eTableHTML() {
    const e = D.verify.e2e;
    if (!e.length) return `<div class="ps"><div class="tk-none">${L2('No end-to-end test list was saved for this feature.', 'Không có danh sách test e2e cho tính năng này.')}</div></div>`;
    const max = Math.max(...e.map(x => x[1])), failE2e = (D.rows.find(r => r.kind === 'e2e') || {}).res === 'fail';
    return `<div class="table-wrap flat"><table class="table"><thead><tr><th style="width:36px">#</th><th>${L2('E2E test', 'Test e2e')}</th><th>${L2('Status', 'Trạng thái')}</th><th>${L2('Duration', 'Thời lượng')}</th></tr></thead><tbody>
      ${e.map((x, i) => { const slow = x[1] > 10, bad = failE2e && i < 3 && i > 0; return `<tr class="${slow ? 'is-slow' : ''}"><td class="text-subtle mono">${i + 1}</td><td>${esc(x[0])}${slow ? ` <span class="badge badge-warning">${icon('timer')}${L2('Slow', 'Chậm')}</span>` : ''}</td>
        <td>${bad ? `<span class="badge badge-danger">${icon('x')}Fail</span>` : `<span class="badge badge-success">${icon('check')}${L2('Passed', 'Đạt')}</span>`}</td><td><div class="dur ${slow ? 'is-slow' : ''} ${bad ? 'is-fail' : ''}"><i style="width:${Math.max(6, Math.round(x[1] / max * 70))}px"></i>${x[1].toFixed(1)}s</div></td></tr>`; }).join('')}</tbody></table></div>`;
  }
  const mediaRowsHTML = media => media.map(m => `<div class="media-row"><span class="file-tile">${icon(m[0])}</span><div class="grow"><b>${esc(m[1])}</b><small>${esc(m[2])}</small></div><button class="btn btn-secondary btn-sm" data-act="media" data-v="${esc(m[1])}">${icon('external-link')}${L2('Open', 'Mở')}</button></div>`).join('');
  function mediaHTML() {
    const shots = D.verify.shots;
    const grid = shots.length ? `<div class="shots">${shots.map((s, i) => `<figure class="shot" data-shot="${i}">${shotSvg(s)}<figcaption><span>${esc(s.cap)}</span><span class="mono text-faint">#${i + 1}</span></figcaption></figure>`).join('')}</div>`
      : `<div class="ps"><div class="tk-none">${L2('No screenshots: this feature has no UI.', 'Không có ảnh chụp: tính năng này không có giao diện.')}</div></div>`;
    return `<div class="rv-media"><h5 class="tk-sec">${L2('Screenshots', 'Ảnh chụp màn hình')}<span class="badge">${shots.length}</span></h5>${grid}${mediaRowsHTML(D.verify.media)}</div>`;
  }
  const evidencePath = sub => P.dir + '\\' + featDir() + '\\evidence\\' + (sub || '');
  function evidenceHTML() {
    const full = D.verify.e2e.length || D.verify.shots.length || D.verify.media.length;
    return `<section class="card"><div class="ph">${icon('badge-check', 'icon-sm text-success')}<h4>${L2('Evidence', 'Bằng chứng')}</h4><span class="ev-path" title="${esc(evidencePath())}">${icon('folder-open')}${esc(evidencePath())}</span></div>
      ${tilesHTML()}${full ? `<div class="rv-split">${e2eTableHTML()}${mediaHTML()}</div>` : ''}</section>`;
  }
  function renderVerify() {
    if (!reached('verify')) return `<div class="alert alert-info stage-note">${icon('info')}<span>${L2('The tester runs after the last plan task is committed. These are the criteria and tests it will check in the worktree.', 'Tester chạy sau khi task cuối được commit. Đây là các tiêu chí và test nó sẽ kiểm tra trong worktree.')}</span></div>${verifyTable()}`;
    const list = ST.stage === 'verify' ? RUN.agents.filter(a => ['master', 'tester', 'fixer'].includes(a.role)) : [];
    const failed = ST.verify === 'failed' ? `<div class="alert alert-danger stage-note">${icon('circle-x')}<div class="grow"><b>${L2(`Verify failed on attempt ${ST.attempt}: ${passCount(D.rows)} of ${D.rows.length} pass`, `Kiểm chứng lỗi ở lần ${ST.attempt}: đạt ${passCount(D.rows)}/${D.rows.length}`)}</b><div class="text-xs">${L2('A fixer agent gets the failing rows and the tester report, changes only what the failures need, then the tester checks those rows again.', 'Agent fixer nhận các dòng lỗi và báo cáo của tester, chỉ sửa phần lỗi cần, rồi tester kiểm tra lại các dòng đó.')}</div></div><button class="btn btn-primary btn-sm" data-act="fixer">${icon('wrench')}${L2('Launch fixer', 'Khởi chạy fixer')}</button></div>` : '';
    return failed + panesHTML(list) + `<div class="col-stack">${verifyTable()}${ST.verify === 'pass' ? evidenceHTML() : ''}</div>`;
  }

  function findingsHTML() {
    const f = D.gate.findings, done = D.gateRows.find(r => r.kind === 'reviewer');
    const body = !done || done.res !== 'pass' ? `<div class="ps"><div class="tk-none">${L2('The reviewer agent reports here when it finishes.', 'Agent reviewer báo cáo ở đây khi xong.')}</div></div>`
      : f.length ? f.map(x => `<div class="fd-row"><span class="badge ${x[0] === 'blocking' ? 'badge-danger' : x[0] === 'note' ? 'badge-outline' : 'badge'}">${esc(x[0])}</span><div class="grow"><code>${esc(x[1])}</code><p>${esc(x[2])}</p></div></div>`).join('')
      : `<div class="ps"><div class="tk-none">${L2('No findings: the diff follows the conventions and the design.', 'Không có ghi chú: diff theo đúng quy ước và thiết kế.')}</div></div>`;
    return card(L2('Reviewer findings', 'Ghi chú của reviewer'), done && done.res === 'pass' ? L2(`0 blocking · ${f.length} notes`, `0 chặn · ${f.length} ghi chú`) : '', body, 'scan-search');
  }
  function renderGateway() {
    const table = rowsTableHTML(D.gateRows, { icon: 'shield-check', title: L2('Quality gate', 'Cổng chất lượng'), sub: L2(`${passCount(D.gateRows)} of ${D.gateRows.length} rules pass · must pass before the PR is opened`, `Đạt ${passCount(D.gateRows)}/${D.gateRows.length} quy tắc · phải đạt trước khi mở PR`), what: L2('Rule', 'Quy tắc'), how: L2('Tool', 'Công cụ'), ev: true });
    if (!reached('gateway')) return `<div class="alert alert-info stage-note">${icon('info')}<span>${L2('The gate runs after Verify passes. Rules are set per project in Project settings.', 'Cổng chạy sau khi kiểm chứng đạt. Quy tắc được đặt theo dự án trong Cài đặt dự án.')}</span></div>${table}`;
    const list = ST.stage === 'gateway' ? RUN.agents.filter(a => ['master', 'reviewer', 'fixer'].includes(a.role)) : [];
    const failed = D.gateRows.filter(r => r.res === 'fail');
    const alert = ST.gate === 'failed' ? `<div class="alert alert-danger stage-note">${icon('shield-x')}<div class="grow"><b>${L2(`Gate failed: ${failed.map(r => r.c).join(', ')}`, `Cổng lỗi: ${failed.map(r => r.c).join(', ')}`)}</b><div class="text-xs">${L2('No PR is opened. A fixer agent gets the gate report, fixes only those rules, then the gate re-runs them.', 'Chưa mở PR. Agent fixer nhận báo cáo của cổng, chỉ sửa các quy tắc đó, rồi cổng chạy lại.')}</div></div><button class="btn btn-primary btn-sm" data-act="fixer">${icon('wrench')}${L2('Send to fixer', 'Gửi cho fixer')}</button></div>` : '';
    const ok = ST.gate === 'pass' && ST.pr ? `<div class="alert alert-success stage-note">${icon('shield-check')}<div class="grow">${L2(`Every rule passes. The branch was pushed and PR #${ST.pr.n} opened.`, `Mọi quy tắc đều đạt. Nhánh đã được push và PR #${ST.pr.n} đã mở.`)}</div><button class="btn btn-secondary btn-sm" data-act="tab" data-tab="review">${L2('Go to PR', 'Sang PR')}</button></div>` : '';
    return alert + ok + panesHTML(list) + `<div class="col-stack">${table}${findingsHTML()}</div>`;
  }

  function diffHTML() {
    const f = FILES[ST.sel];
    if (!f) return '';
    let o = 0, n = 0;
    const rows = f.hunks.map(h => {
      o = h.o; n = h.n;
      const body = h.l.map(l => {
        const c = l[0], tx = esc(l.slice(1));
        if (c === '+') return `<div class="diff-line add"><span></span><span>${n++}</span><span>+${tx}</span></div>`;
        if (c === '-') return `<div class="diff-line del"><span>${o++}</span><span></span><span>-${tx}</span></div>`;
        return `<div class="diff-line"><span>${o++}</span><span>${n++}</span><span> ${tx}</span></div>`;
      }).join('');
      return `<div class="diff-line hunk"><span></span><span></span><span>${esc(h.head)}</span></div>${body}`;
    }).join('');
    return `<div class="diff"><div class="diff-header"><span class="st st-${f.st}">${f.st}</span><b class="mono truncate grow">${esc(f.p)}</b><span class="add-n">+${f.add}</span><span class="del-n">−${f.del}</span>
      <label class="checkbox text-xs"><input type="checkbox" data-viewed="${ST.sel}" ${ST.viewed.includes(ST.sel) ? 'checked' : ''}>${L2('Viewed', 'Đã xem')}</label></div>
      ${rows}${f.more ? `<div class="diff-more" data-act="fullfile">${L2(`Show ${f.more} more lines`, `Hiện thêm ${f.more} dòng`)}</div>` : ''}</div>`;
  }
  function treeHTML() {
    const dirs = {};
    FILES.forEach((f, i) => { const d = f.p.split('/').slice(0, -1).join('/'); (dirs[d] = dirs[d] || []).push(i); });
    return Object.keys(dirs).sort().map(d => `<div class="fv-dir">${icon('folder')}${esc(d)}</div>` + dirs[d].map(i => { const f = FILES[i]; return `<div class="fv-f ${i === ST.sel ? 'is-active' : ''} ${ST.viewed.includes(i) ? 'is-viewed' : ''}" data-file="${i}"><span class="st st-${f.st}">${f.st}</span><span class="nm">${esc(f.p.split('/').pop())}</span><span class="pm">+${f.add}${f.del ? ` <b>−${f.del}</b>` : ''}</span></div>`; }).join('')).join('');
  }
  function filesHTML() {
    if (!FILES.length) return `<section class="card"><div class="ph">${icon('file-diff', 'icon-sm text-subtle')}<h4>${L2('Changed files', 'File thay đổi')}</h4></div>
      <div class="empty tk-empty-sm"><div>${L2('The diff of this PR is on the remote.', 'Diff của PR này nằm trên remote.')}</div><button class="btn btn-secondary btn-sm" data-act="view-pr">${icon('external-link')}${L2('Open the PR', 'Mở PR')}</button></div></section>`;
    const add = FILES.reduce((a, f) => a + f.add, 0), del = FILES.reduce((a, f) => a + f.del, 0);
    return `<section class="card fv-panel"><div class="ph">${icon('file-diff', 'icon-sm text-subtle')}<h4>${L2('Changed files', 'File thay đổi')}</h4><span class="badge">${L2(`${FILES.length} files`, `${FILES.length} file`)}</span><span class="add-n">+${add}</span><span class="del-n">−${del}</span>
        <span class="acts text-xs text-subtle" id="viewedLbl">${L2(`${ST.viewed.length} / ${FILES.length} viewed`, `Đã xem ${ST.viewed.length}/${FILES.length}`)}</span></div>
      <div class="fv"><div class="fv-tree" id="fvTree">${treeHTML()}</div><div class="fv-diff" id="fvDiff">${diffHTML()}</div></div></section>`;
  }
  const summary = () => D.review ? D.review.summary : [`The agent implemented "${FI.title}" following the approved design.`, []];
  function summaryHTML() {
    const r = D.review, sum = summary();
    const notes = r && r.notes && r.notes.length ? `<div class="ps tk-notes"><h5>${icon('triangle-alert')}${L2('Notes for your review', 'Lưu ý khi bạn review')}</h5><ul class="bul">${r.notes.map(n => `<li>${md(n)}</li>`).join('')}</ul></div>` : '';
    return `<section class="card"><div class="ph">${icon('sparkles', 'icon-sm text-brand')}<h4>${L2('Agent summary', 'Tóm tắt của agent')}</h4><span class="text-xs text-subtle">master · ${cliName()} · ${esc(D.run.master)}${ST.attempt > 1 ? ' · ' + L2(`attempt ${ST.attempt}`, `lần ${ST.attempt}`) : ''}</span></div>
      <div class="ps"><div class="tk-prose"><p>${md(sum[0])}</p>${sum[1].length ? `<ul>${sum[1].map(b => `<li>${md(b)}</li>`).join('')}</ul>` : ''}</div></div>${notes}</section>`;
  }
  const prTitle = () => (D.review && D.review.pr && D.review.pr.title) || genericTask(FI).c + ' (' + FI.id + ')';
  function prBody() {
    const sum = summary();
    const gate = D.gateRows.map(x => `- ${x.c}: ${x.res === 'pass' ? 'pass' : x.res || 'pending'}${x.detail ? ' (' + x.detail + ')' : ''}`).join('\n');
    return `## ${FI.id} · ${FI.title}\n\n${sum[0].replace(/\*\*/g, '')}\n\n### Changes\n${sum[1].map(b => '- ' + b.replace(/\*\*/g, '')).join('\n') || '- See the commits'}\n\n### Evidence\n- Acceptance criteria: ${passCount(D.rows.filter(r => r.kind === 'ac'))}/${D.spec.ac.length} checked by the tester\n- ${evidencePath()}\n\n### Quality gate\n${gate}\n\nCloses ${FI.id}`;
  }
  function remoteHTML() {
    const list = D.prRemote;
    const who = c => c[1] === 'me' ? `<span class="avatar av-me">${PC.data.user.initials}</span>` : `<span class="avatar ${c[1] === 'bot' ? 'avatar-ai' : ''}">${icon(c[1] === 'bot' ? 'bot' : 'user')}</span>`;
    const body = list.length ? list.map(c => `<div class="rc">${who(c)}<div class="grow"><div class="rc-h"><b>${esc(c[0])}</b>${c[1] === 'owner' ? `<span class="badge badge-outline">${L2('code owner', 'code owner')}</span>` : ''}<span class="text-xs text-faint">${esc(c[2])}</span></div>${c[3] ? `<code class="rc-f">${esc(c[3])}</code>` : ''}<p>${esc(c[4])}</p></div></div>`).join('')
      : `<div class="tk-none">${L2('No comments on the PR yet.', 'Chưa có bình luận trên PR.')}</div>`;
    return `<div class="ps"><h5>${icon('messages-square')}${L2('Comments on the PR', 'Bình luận trên PR')}<span class="tk-h5sub">${L2('Pulled from the remote: CI bots, code owners and your own', 'Lấy từ remote: bot CI, code owner và của bạn')}</span></h5>${body}</div>`;
  }
  function prCardHTML() {
    const ci = (D.review && D.review.pr && D.review.pr.ci) || defaults().ci;
    const merged = ST.pr.st === 'merged';
    return `<section class="card"><div class="ph">${icon(merged ? 'git-merge' : 'git-pull-request', merged ? 'icon-sm text-purple' : 'icon-sm text-success')}<h4>PR #${ST.pr.n}</h4><span class="badge ${merged ? 'badge-purple' : 'badge-success'}">${merged ? L2('Merged', 'Đã merge') : L2('Open', 'Đang mở')}</span>
        <span class="text-sm truncate grow tk-prt">${esc(prTitle())}</span><div class="acts"><button class="btn btn-ghost btn-sm" data-act="view-pr">${icon('external-link')}${esc(prUrl(ST.pr.n).split('/').slice(0, 1).join(''))}</button></div></div>
      <div class="ps pr-meta"><span class="mono">${esc(branch())}</span>${icon('arrow-right', 'icon-sm text-faint')}<span class="mono">${esc(D.run.base)}</span><span class="text-xs text-subtle">· ${L2('opened by the master after the gate passed', 'master mở sau khi qua cổng')}${ST.attempt > 1 ? ' · ' + L2(`updated in attempt ${ST.attempt}`, `cập nhật ở lần ${ST.attempt}`) : ''}</span></div>
      <div class="ps"><h5>${icon('circle-check')}${L2('CI checks', 'Kiểm tra CI')}</h5><div class="ci-list">${ci.map(c => `<span class="ci">${icon('check-circle-2', 'res-pass')}<b>${esc(c[0])}</b><span class="text-xs text-subtle">${esc(c[1])}</span></span>`).join('')}</div></div>
      <details class="ps pr-desc"><summary>${L2('Description', 'Mô tả')} <span class="text-xs text-subtle">${L2('summary · evidence · gate report', 'tóm tắt · bằng chứng · báo cáo cổng')}</span></summary><pre class="tree-code tk-doc">${esc(prBody())}</pre></details>
      ${remoteHTML()}</section>`;
  }
  function reviewBarHTML() {
    if (ST.stage !== 'review') return '';
    return `<div class="rv-bar"><span class="avatar avatar-sm av-me">${PC.data.user.initials}</span><input class="input" id="rvInput" placeholder="${esc(L2('Comment on the PR…', 'Bình luận trên PR…'))}">
      <button class="btn btn-secondary" data-act="rv-comment">${icon('message-square')}${L2('Comment', 'Bình luận')}</button><button class="btn btn-secondary" data-act="changes">${icon('message-square-warning')}${L2('Request changes', 'Yêu cầu sửa')}</button><button class="btn btn-primary" data-act="merge">${icon('git-merge')}${L2(`Merge PR #${ST.pr.n}`, `Merge PR #${ST.pr.n}`)}</button></div>`;
  }
  function renderReview() {
    if (!reached('review') || !ST.pr) return lockedHTML(L2('The PR opens when the gate passes', 'PR được mở khi qua cổng'), L2('Then you review the diff, the evidence and the comments, and merge it yourself.', 'Sau đó bạn review diff, bằng chứng và bình luận, rồi tự merge.'), '');
    const again = ST.attempt > 1 && ST.stage === 'review' ? `<div class="alert alert-info stage-note">${icon('info')}<span>${L2(`Attempt ${ST.attempt} applied your feedback in the same worktree, passed Verify and the gate again, and pushed to PR #${ST.pr.n}.`, `Lần ${ST.attempt} đã áp dụng phản hồi trong cùng worktree, qua lại Kiểm chứng và cổng, rồi push lên PR #${ST.pr.n}.`)}</span></div>` : '';
    return again + `<div class="col-stack">${prCardHTML()}${summaryHTML()}${evidenceHTML()}${filesHTML()}</div>${reviewBarHTML()}`;
  }

  function deployHTML() {
    const env = devEnv(), st = { running: [L2('Deploying', 'Đang deploy'), 'badge-brand'], done: [L2('Live', 'Đang chạy'), 'badge-success'] }[ST.deploy] || ['—', 'badge-outline'];
    return `<section class="card"><div class="ph">${icon('rocket', 'icon-sm text-subtle')}<h4>${L2(`Deploy to ${env.name}`, `Deploy lên ${env.name}`)}</h4><span class="badge ${st[1]}">${st[0]}</span><div class="acts"><button class="btn btn-ghost btn-sm" data-act="dev-open" ${ST.deploy === 'done' ? '' : 'disabled'}>${icon('external-link')}${esc(devHost())}</button></div></div>
      <dl class="kv2 tk-deploy"><dt>${L2('Environment', 'Môi trường')}</dt><dd><code>${esc(env.url)}</code></dd><dt>Pipeline</dt><dd>${esc(env.deploy)}</dd><dt>Build</dt><dd><code>${esc(D.devtest.build || '#1')}</code> · ${esc(D.run.base)} @ <span class="sha">${esc(D.devtest.commit || hashSha(FI.id + 'merge'))}</span></dd><dt>PR</dt><dd>#${ST.pr ? ST.pr.n : '—'} · ${L2('merged', 'đã merge')}</dd></dl></section>`;
  }
  function exploreHTML() {
    const items = D.devtest.explore || [], dis = ST.dev === 'pass' && ST.stage === 'devtest' ? '' : 'disabled';
    return card(L2('Exploratory check', 'Kiểm tra thăm dò'), L2(`For you, on ${devHost()} · ${ST.explore.filter(Boolean).length}/${items.length}`, `Dành cho bạn, trên ${devHost()} · ${ST.explore.filter(Boolean).length}/${items.length}`),
      items.map((t, i) => `<label class="ex-row"><input type="checkbox" data-explore="${i}" ${ST.explore[i] ? 'checked' : ''} ${dis}><span>${esc(t)}</span></label>`).join(''), 'compass');
  }
  function signBarHTML() {
    if (ST.stage === 'done') return `<div class="rv-bar">${icon('circle-check-big', 'text-success')}<div class="grow tk-prline"><b>${L2('Signed off · done', 'Đã ký duyệt · hoàn tất')}</b><span class="mono">PR #${ST.pr ? ST.pr.n : ''} · ${esc(devHost())}</span></div><a class="btn btn-secondary" href="#/development?p=${P.id}">${icon('layout-dashboard')}${L2('Back to Development', 'Về Phát triển')}</a></div>`;
    if (ST.dev === 'failed') return `<div class="rv-bar">${icon('circle-x', 'text-danger')}<b class="grow">${L2('Failed on dev', 'Lỗi trên dev')}</b>${btn('reopen', 'rotate-ccw', L2('Reopen as fix', 'Mở lại để sửa'))}</div>`;
    if (ST.dev !== 'pass') return '';
    return `<div class="rv-bar">${icon('clipboard-check', 'text-subtle')}<b class="grow">${L2('Green on dev. Tick the exploratory checks, then sign off.', 'Đạt trên dev. Đánh dấu các mục kiểm tra thăm dò, rồi ký duyệt.')}</b>${btn('reopen', 'rotate-ccw', L2('Reopen as fix', 'Mở lại để sửa'), 'btn-secondary')}${signBtn()}</div>`;
  }
  function renderDevtest() {
    if (!reached('devtest')) return lockedHTML(L2('Dev Test starts after you merge', 'Dev Test bắt đầu sau khi bạn merge'), L2(`CI deploys ${D.run.base} to ${devHost()}; a dev tester runs the smoke and acceptance tests there, then you sign off.`, `CI deploy ${D.run.base} lên ${devHost()}; dev tester chạy smoke và test chấp nhận ở đó, rồi bạn ký duyệt.`), '');
    const list = ST.stage === 'devtest' ? RUN.agents.filter(a => a.role === 'master' || a.dev) : [];
    const table = rowsTableHTML(D.devRows, { icon: 'globe', title: L2(`Tests on ${devEnv().name}`, `Test trên ${devEnv().name}`), sub: L2(`${passCount(D.devRows)} of ${D.devRows.length} pass · ${devHost()}`, `Đạt ${passCount(D.devRows)}/${D.devRows.length} · ${devHost()}`), what: L2('Smoke or acceptance test', 'Smoke hoặc test chấp nhận'), how: L2('How it ran', 'Cách chạy') });
    const media = ST.dev === 'pass' || ST.stage === 'done' ? card(L2('Evidence on dev', 'Bằng chứng trên dev'), esc(evidencePath('dev\\')), mediaRowsHTML([['activity', L2('Playwright trace (dev)', 'Playwright trace (dev)'), 'dev-trace.zip'], ['video', L2('Screen recording', 'Quay màn hình'), 'dev-smoke.webm']]), 'badge-check') : '';
    return `<div class="col-stack">${deployHTML()}${panesHTML(list)}${table}${exploreHTML()}${media}</div>${signBarHTML()}`;
  }

  function modelOptions(list, cur) { return list.map(m => `<option ${m === cur ? 'selected' : ''}>${m}</option>`).join(''); }
  function runConfigBody(cfg) {
    const c = CLI[cfg.cli], busy = F.items.filter(t => !['queued', 'done'].includes(t.stage)).length;
    return `<p class="text-sm text-muted tk-mtop">${L2(`Procheck creates the worktree and starts the master. You approve the design before any code is written. ${busy} of ${F.limits ? F.limits.features : '—'} features are running in parallel.`, `Procheck tạo worktree và khởi chạy master. Bạn duyệt thiết kế trước khi có dòng code nào. Đang chạy song song ${busy}/${F.limits ? F.limits.features : '—'} tính năng.`)}</p>
      <div class="field"><label class="label">CLI</label><div class="segmented" id="rcCli">${Object.keys(CLI).map(k => `<button type="button" data-cli="${k}" class="${k === cfg.cli ? 'is-active' : ''}">${icon('bot')}${CLI[k].name}</button>`).join('')}</div></div>
      <div class="grid grid-2 tk-mgrid"><div class="field"><label class="label">${L2('Master model', 'Model của master')}</label><select class="select" id="rcMaster">${modelOptions(c.master, cfg.master)}</select><span class="hint">${L2('Designs, commits, talks to you', 'Thiết kế, commit, trao đổi với bạn')}</span></div>
        <div class="field"><label class="label">${L2('Subagent model', 'Model của subagent')}</label><select class="select" id="rcSub">${modelOptions(c.sub, cfg.sub)}</select><span class="hint">${L2('One per subtask, in parallel', 'Mỗi subtask một agent, song song')}</span></div>
        <div class="field"><label class="label">${L2('Max parallel subagents', 'Số subagent song song tối đa')}</label><select class="select" id="rcPar">${[1, 2, 3, 4, 6].map(n => `<option ${n === cfg.parallel ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        <div class="field"><label class="label">${L2('Base branch', 'Nhánh gốc')}</label><select class="select" id="rcBase">${['develop', 'main'].map(b => `<option ${b === cfg.base ? 'selected' : ''}>${b}</option>`).join('')}</select></div></div>
      <dl class="kv2 tk-preview"><dt>Worktree</dt><dd><code>${esc(worktree())}</code></dd><dt>${L2('Branch', 'Nhánh')}</dt><dd><code>${esc(branch())}</code> ← <code id="rcBaseLbl">${esc(cfg.base)}</code></dd><dt>${L2('Design file', 'File thiết kế')}</dt><dd><code>${esc(featDir())}\\design.md</code></dd></dl>`;
  }
  const readConfig = (el, cli) => ({ cli, master: el.querySelector('#rcMaster').value, sub: el.querySelector('#rcSub').value, parallel: +el.querySelector('#rcPar').value, base: el.querySelector('#rcBase').value });
  function onConfigClick(m, cfg, e) {
    const b = e.target.closest('[data-cli]');
    if (!b) return;
    Object.assign(cfg, readConfig(m.el, cfg.cli), { cli: b.dataset.cli, master: CLI[b.dataset.cli].master[0], sub: CLI[b.dataset.cli].sub[0] });
    m.el.querySelector('.modal-body').innerHTML = runConfigBody(cfg);
    PC.refresh(m.el);
  }
  function fullModal() {
    PC.modal({ title: L2('No free worktree', 'Không còn worktree trống'), width: 480, body: `<div class="alert alert-warning">${icon('triangle-alert')}<span>${fullText()}</span></div>`, actions: [{ label: L2('Close', 'Đóng'), kind: 'secondary' }, { label: L2('Open Development', 'Mở Phát triển'), kind: 'primary', icon: 'layout-dashboard', onClick: () => { location.hash = '#/development?p=' + P.id; } }] });
  }
  const fullText = () => L2(`All ${F.limits.features} worktrees are in use (Design to PR & Review). Merge or finish a feature, or raise the limit in Project settings, then start ${FI.id}.`, `Cả ${F.limits.features} worktree đều đang dùng (từ Thiết kế tới PR & Review). Hãy merge hoặc hoàn tất một tính năng, hoặc tăng giới hạn trong Cài đặt dự án, rồi bắt đầu ${FI.id}.`);
  function openRunConfig() {
    if (ST.stage !== 'queued') return;
    if (!worktreeFree()) { fullModal(); return; }
    const cfg = { cli: D.run.cli, master: D.run.master, sub: D.run.sub, parallel: D.run.parallel, base: D.run.base };
    const m = PC.modal({ title: L2(`Start ${FI.id}`, `Bắt đầu ${FI.id}`) + ' · ' + esc(FI.title), width: 600, body: runConfigBody(cfg),
      actions: [{ label: PC.t('common.cancel'), kind: 'ghost' }, { label: L2('Start the master', 'Khởi chạy master'), kind: 'primary', icon: 'play', onClick: ov => startMaster(readConfig(ov, cfg.cli)) }] });
    m.el.addEventListener('click', e => onConfigClick(m, cfg, e));
    m.el.addEventListener('change', e => { if (e.target.id === 'rcBase') m.el.querySelector('#rcBaseLbl').textContent = e.target.value; });
  }
  function noteModal(o) {
    const m = PC.modal({ title: o.title, width: 580,
      body: `<p class="text-sm text-muted tk-mtop">${o.sub}</p><div class="field"><label class="label">${o.label}</label><textarea class="textarea" id="noteText" placeholder="${esc(o.ph)}"></textarea></div>
        ${o.quick ? `<div class="tk-quick"><div class="text-xs text-subtle">${L2('Quick add', 'Thêm nhanh')}</div><div class="row gap-2 wrap">${o.quick.map(q => `<button type="button" class="btn btn-secondary btn-sm" data-q>${icon('plus')}${esc(q)}</button>`).join('')}</div></div>` : ''}
        <div class="kv-line">${o.foot}</div>`,
      actions: [{ label: PC.t('common.cancel'), kind: 'secondary' }, { label: o.send, kind: 'primary', icon: o.icon, onClick: ov => submitNote(ov, o.onSend) }] });
    m.el.addEventListener('click', e => { const q = e.target.closest('[data-q]'); if (q) appendQuick(m.el.querySelector('#noteText'), q.textContent.trim()); });
    m.el.querySelector('#noteText').focus();
  }
  function appendQuick(ta, text) { ta.value += (ta.value && !ta.value.endsWith('\n') ? '\n' : '') + '- ' + text; ta.focus(); }
  function submitNote(ov, onSend) {
    const ta = ov.querySelector('#noteText'), v = ta.value.trim();
    if (!v) { ta.focus(); PC.toast(L2('Describe what should change first', 'Hãy mô tả điều cần thay đổi trước'), { tone: 'warning', icon: 'circle-alert' }); return false; }
    onSend(v);
    return true;
  }
  const sessionLine = where => `<span class="text-xs text-subtle">${L2('Goes to', 'Gửi tới')}</span><span class="row gap-2">${icon('bot', 'icon-sm text-subtle')}<span class="text-sm">${L2(`the master · ${where} · ${cliName()} · ${esc(D.run.master)}`, `master · ${where} · ${cliName()} · ${esc(D.run.master)}`)}</span></span>`;
  function planChangesModal() {
    noteModal({ title: L2('Request changes to the design', 'Yêu cầu sửa thiết kế'), sub: L2(`The master revises design.md into v${ST.ver + 1}; you review it again.`, `Master sửa design.md thành v${ST.ver + 1}; bạn duyệt lại.`), label: L2('What should the master change?', 'Master cần sửa gì?'), ph: L2('e.g. split Task 2, keep the old endpoint…', 'ví dụ: tách Task 2, giữ endpoint cũ…'), foot: sessionLine(L2('same worktree and session', 'cùng worktree và phiên')), send: L2('Send to the master', 'Gửi cho master'), icon: 'send', onSend: revisePlan });
  }
  function reviewChangesModal() {
    noteModal({ title: L2('Request changes', 'Yêu cầu chỉnh sửa'), sub: L2(`The master addresses your feedback with new commits in the same worktree (attempt ${ST.attempt + 1}), then Verify and the gate run again and the PR is updated.`, `Master xử lý phản hồi bằng commit mới trong cùng worktree (lần ${ST.attempt + 1}), rồi Kiểm chứng và cổng chạy lại và PR được cập nhật.`), label: L2('Feedback for the master', 'Phản hồi cho master'), ph: L2('Describe what should change…', 'Mô tả cần thay đổi điều gì…'),
      quick: [L2('Add Vietnamese copy for the error messages', 'Thêm bản tiếng Việt cho thông báo lỗi'), L2('Answer the code owner comment', 'Trả lời bình luận của code owner'), L2('Add a timeout state for slow responses', 'Thêm trạng thái timeout khi phản hồi chậm')], foot: sessionLine(L2('same worktree and session', 'cùng worktree và phiên')), send: L2('Send & re-run', 'Gửi & chạy lại'), icon: 'rotate-cw', onSend: v => applyFeedback(v, false) });
  }
  function reopenModal() {
    noteModal({ title: L2('Reopen as fix', 'Mở lại để sửa'), sub: L2(`Procheck creates a new worktree on fix/${FI.id}-${slug()} from ${D.run.base}. The master fixes what you describe, then it goes through Verify, the gate and a new PR (attempt ${ST.attempt + 1}).`, `Procheck tạo worktree mới trên fix/${FI.id}-${slug()} từ ${D.run.base}. Master sửa điều bạn mô tả, rồi đi qua Kiểm chứng, cổng và PR mới (lần ${ST.attempt + 1}).`), label: L2('What is wrong on dev?', 'Lỗi gì trên dev?'), ph: L2('Steps, what you expected, what happened…', 'Các bước, kết quả mong đợi, điều đã xảy ra…'), foot: sessionLine(L2('new fix worktree', 'worktree sửa lỗi mới')), send: L2('Reopen', 'Mở lại'), icon: 'rotate-ccw', onSend: v => applyFeedback(v, true) });
  }
  function mergeModal() {
    if (ST.stage !== 'review') return;
    PC.modal({ title: L2(`Merge PR #${ST.pr.n}`, `Merge PR #${ST.pr.n}`), width: 560,
      body: `<p class="text-sm text-muted tk-mtop">${esc(prTitle())}</p>
        <div class="field"><label class="label">${L2('Merge method', 'Cách merge')}</label><select class="select" id="mgMethod"><option value="squash">Squash and merge</option><option value="merge">Create a merge commit</option><option value="rebase">Rebase and merge</option></select></div>
        <dl class="kv2 tk-preview"><dt>${L2('Into', 'Vào')}</dt><dd><code>${esc(branch())}</code> → <code>${esc(D.run.base)}</code></dd><dt>${L2('Checks', 'Kiểm tra')}</dt><dd>${L2(`gate ${passCount(D.gateRows)}/${D.gateRows.length} · CI green`, `cổng ${passCount(D.gateRows)}/${D.gateRows.length} · CI xanh`)}</dd><dt>${L2('After merge', 'Sau merge')}</dt><dd>${L2(`the worktree is removed; CI deploys ${D.run.base} to ${devHost()} for Dev Test`, `worktree bị xoá; CI deploy ${D.run.base} lên ${devHost()} để Dev Test`)}</dd></dl>`,
      actions: [{ label: PC.t('common.cancel'), kind: 'secondary' }, { label: L2('Merge', 'Merge'), kind: 'primary', icon: 'git-merge', onClick: ov => mergePr(ov.querySelector('#mgMethod').value) }] });
  }
  function showDoc(title, body) { PC.modal({ title, width: 680, body: `<pre class="tree-code tk-doc">${esc(body)}</pre>`, actions: [{ label: L2('Close', 'Đóng'), kind: 'secondary' }] }); }
  function planMarkdown() {
    const g = D.plan.design;
    const design = g ? `## Solution design\n\n${g.summary.replace(/\*\*/g, '')}\n\n` + (g.comps || []).map(c => `- **${c.n}** (\`${c.p}\`): ${c.d}`).join('\n') + '\n\n' : '';
    return `# ${FI.id} · ${FI.title}\nVersion: ${ST.plan === 'approved' ? 'Approved' : 'Draft'} v${ST.ver || 1}\n\n${design}## Implementation plan\n\n` + TASKS.map((x, i) => `### - [${x.state === 'done' ? 'x' : ' '}] Task ${i + 1}: \`${x.c}\`\n${x.subs.map(s => `| ${s.id} | ${s.d} | ${s.owns.join(', ')} |`).join('\n')}\n**Verify:** \`${x.verify}\``).join('\n\n');
  }
  function briefText(id) {
    const tk = TASKS.find(x => x.subs.some(s => s.id === id)), s = tk.subs.find(x => x.id === id);
    return `# Subtask ${id} (Task ${TASKS.indexOf(tk) + 1}: \`${tk.c}\`)\n\n${s.d}\n\n- Owns: ${s.owns.join(', ')}\n- Do not touch anything else. Do not run git write commands; the master commits.\n- Run your own checks before finishing.\n- Write your report to reports\\subtask-${id}.md, then reply DONE.`;
  }
  function reportText(id) {
    const s = TASKS.flatMap(x => x.subs).find(x => x.id === id);
    return `# Report — subtask ${id}\n\n## Changed\n${s.owns.map(o => '- ' + o).join('\n')}\n\n## Verified\n- ${s.check || 'checks of the owned directories'} → ${s.ok || 'passed'}\n\n## Notes for the master\n- Nothing changed outside the owned directories.`;
  }

  const BODY = { design: renderDesign, implement: renderImplement, verify: renderVerify, gateway: renderGateway, review: renderReview, devtest: renderDevtest };
  function render() {
    const kept = PC.agents.keptInputs(), draft = $('acText') ? $('acText').value : '';
    $('tkRoot').innerHTML = headerHTML() + stripHTML() + `<div class="tk-layout ${ST.side ? '' : 'no-side'}"><div class="tk-main">${BODY[ST.tab]()}</div><aside class="tk-side">${detailsHTML()}${activityHTML()}</aside></div>`;
    PC.agents.restoreInputs(kept);
    if ($('acText')) $('acText').value = draft;
    if ($('acList')) $('acList').scrollTop = $('acList').scrollHeight;
    PC.refresh($('tkRoot'));
    if (ST.synced) syncItem();
    ST.synced = true;
    sig = signature();
    setAssistant();
  }
  const rowsSig = rows => rows.map(r => r.res || '-').join('');
  const signature = () => [ST.stage, ST.tab, ST.plan, ST.ver, ST.verify, ST.gate, ST.deploy, ST.dev, ST.paused, ST.focus, ST.attempt, ST.extra.length, RUN.agents.map(a => a.name + a.status + (a.wait || '')).join(','), TASKS.map(x => x.state).join(''), ST.fixes.map(f => f.sha).join(''), rowsSig(D.rows), rowsSig(D.gateRows), rowsSig(D.devRows)].join('|');
  function tick() {
    RUN.agents.slice().forEach(a => { if (a.role !== 'sub' || Math.random() < 0.75) PC.agents.step(a); });
    if (signature() !== sig) render(); else PC.agents.draw(RUN.agents);
  }
  function setAssistant() {
    const blocked = RUN.agents.find(a => a.status === 'blocked');
    PC.assistant.setContext([{ icon: 'git-branch', label: FI.id }, { icon: 'layers', label: stageName(ST.tab) }].concat(RUN.agents.length ? [{ icon: 'bot', label: L2('Agents: ', 'Agent: ') + RUN.agents.length }] : []));
    const sugg = { design: [L2('Is this spec ready for an agent?', 'Spec này đã sẵn sàng cho agent chưa?'), L2('Summarize the design', 'Tóm tắt thiết kế')], implement: [L2('What are the agents doing?', 'Các agent đang làm gì?'), L2('Summarize the commits so far', 'Tóm tắt các commit tới giờ')], verify: [L2('Why did the checks fail?', 'Vì sao các mục kiểm tra lỗi?'), L2('Summarize the evidence', 'Tóm tắt bằng chứng')], gateway: [L2('Explain the gate failures', 'Giải thích các lỗi của cổng'), L2('Is the SAST finding real?', 'Lỗi SAST có thật không?')], review: [L2('Explain this diff', 'Giải thích diff này'), L2('Answer the PR comments', 'Trả lời bình luận trên PR')], devtest: [L2('What should I check on dev?', 'Tôi nên kiểm tra gì trên dev?'), L2('Summarize the dev test run', 'Tóm tắt lần test trên dev')] }[ST.tab];
    PC.assistant.setSuggestions(blocked ? [L2(`Is the command ${blocked.name} wants to run safe?`, `Lệnh ${blocked.name} muốn chạy có an toàn không?`)].concat(sugg) : sugg);
  }
  function updateDiff() {
    $('fvTree').innerHTML = treeHTML(); $('fvDiff').innerHTML = diffHTML();
    $('viewedLbl').textContent = L2(`${ST.viewed.length} / ${FILES.length} viewed`, `Đã xem ${ST.viewed.length}/${FILES.length}`);
    PC.refresh($('fvTree')); PC.refresh($('fvDiff'));
  }

  function openTab(tab, redraw) { ST.tab = tab; ST.focus = null; PC.setSub(tab); if (redraw !== false) render(); }
  function sendTo(name) {
    const input = document.querySelector(`[data-msg="${name}"]`), text = input ? input.value.trim() : '';
    const a = byName(name);
    if (!text || !a) return;
    document.querySelectorAll(`[data-msg="${name}"]`).forEach(i => { i.value = ''; });
    PC.agents.send(a, text);
    PC.toast(L2(`Sent to ${name}`, `Đã gửi cho ${name}`), { icon: 'send' });
    PC.agents.draw(RUN.agents);
  }
  function addComment(text, onPr) {
    ST.extra.push(['comment', nowStr(), onPr ? 'PR #' + ST.pr.n : null, text]);
    if (onPr) D.prRemote.push([PC.data.user.name || L2('You', 'Bạn'), 'me', nowStr(), null, text]);
    render();
    PC.toast(onPr ? L2(`Comment posted on PR #${ST.pr.n}`, `Đã đăng bình luận lên PR #${ST.pr.n}`) : L2('Comment added', 'Đã thêm bình luận'), { icon: 'message-square' });
  }
  function commentFrom(id, onPr) {
    const el = $(id), v = el ? el.value.trim() : '';
    if (!v) { PC.toast(L2('Write a comment first', 'Hãy viết bình luận trước'), { tone: 'warning', icon: 'circle-alert' }); if (el) el.focus(); return; }
    el.value = '';
    addComment(v, onPr);
  }
  function stopAgent(a) { PC.agents.stop(a); say('t-warn', L2(`  ${a.name} was stopped by you.`, `  ${a.name} bị bạn dừng.`)); render(); }
  function restartAgent(a) {
    const s = TASKS[a.task] && TASKS[a.task].subs.find(x => x.id === a.subtask);
    a.lines = [['t-dim', '[procheck] ' + L2('restarted with the same brief', 'chạy lại với cùng brief')]];
    a.script = s ? subScript(a.task + 1, Object.assign({}, s, { block: null }), 0) : a.script; a.idx = 0; a.status = 'working'; a.held = false; a.t0 = Date.now();
    say('t-dim', L2(`  ${a.name} restarted by you.`, `  ${a.name} được bạn chạy lại.`));
    render();
  }
  function shotModal(i) { const s = D.verify.shots[i]; PC.modal({ title: esc(s.cap) + ' · #' + (i + 1), width: 760, body: `<div class="shot-lg">${shotSvg(s)}</div>`, actions: [{ label: L2('Close', 'Đóng'), kind: 'secondary' }] }); }
  function toggleViewed(el) {
    const i = +el.dataset.viewed;
    ST.viewed = el.checked ? ST.viewed.concat(i) : ST.viewed.filter(x => x !== i);
    updateDiff();
  }
  function act(name, el) {
    const ag = el.dataset.name ? byName(el.dataset.name) : null;
    const wtPath = `<span class="mono">${esc(worktree())}</span>`;
    const map = {
      'tab': () => openTab(el.dataset.tab),
      'side': () => { ST.side = !ST.side; render(); },
      'vscode': () => PC.toast(L2('Opening in VS Code: ', 'Đang mở bằng VS Code: ') + wtPath, { icon: 'code' }),
      'terminal': () => PC.toast(L2('Opened Windows Terminal at ', 'Đã mở Windows Terminal tại ') + wtPath, { icon: 'terminal' }),
      'copy': () => { try { navigator.clipboard.writeText(el.dataset.v); } catch (err) { console.warn(err); } PC.toast(L2('Copied', 'Đã sao chép'), { icon: 'copy' }); },
      'start': openRunConfig,
      'goto-design': () => openTab('design'),
      'goto-implement': () => openTab('implement'),
      'answer-plan': answerQuestions,
      'plan-approve': approvePlan,
      'plan-changes': planChangesModal,
      'open-plan': () => showDoc(featDir() + '\\design.md', planMarkdown()),
      'fixer': launchFixer,
      'changes': reviewChangesModal,
      'merge': mergeModal,
      'reopen': reopenModal,
      'signoff': signOff,
      'view-pr': () => PC.toast(prUrl(ST.pr ? ST.pr.n : F.nextPr), { icon: 'external-link' }),
      'dev-open': () => PC.toast(L2('Opening ', 'Đang mở ') + esc(devEnv().url), { icon: 'external-link' }),
      'focus': () => { ST.focus = ST.focus === el.dataset.name ? null : el.dataset.name; render(); },
      'answer': () => { PC.agents.answer(ag, +el.dataset.i); render(); },
      'send': () => sendTo(el.dataset.name),
      'esc': () => { PC.agents.interrupt(ag); render(); },
      'stop': () => stopAgent(ag),
      'restart': () => restartAgent(ag),
      'brief': () => showDoc('briefs\\subtask-' + ag.subtask + '.md', briefText(ag.subtask)),
      'report': () => showDoc('reports\\subtask-' + ag.subtask + '.md', reportText(ag.subtask)),
      'report-static': () => showDoc('reports\\subtask-' + el.dataset.id + '.md', reportText(el.dataset.id)),
      'pause': () => { ST.pauseAfter = !ST.pauseAfter; render(); },
      'resume': () => { resumeRun(); render(); },
      'comment': () => commentFrom('acText', false),
      'rv-comment': () => commentFrom('rvInput', true),
      'media': () => PC.toast(L2('Opening ', 'Đang mở ') + esc(el.dataset.v) + '…', { icon: 'external-link' }),
      'fullfile': () => PC.toast(L2('Loading the full file…', 'Đang tải toàn bộ file…'), { icon: 'file-code-2' }),
    };
    if (map[name]) map[name]();
  }
  function onClick(e) {
    const file = e.target.closest('[data-file]');
    if (file) { ST.sel = +file.dataset.file; updateDiff(); return; }
    const sh = e.target.closest('[data-shot]');
    if (sh) { shotModal(+sh.dataset.shot); return; }
    const el = e.target.closest('[data-act]');
    if (el && !el.disabled && $('tkRoot') && ($('tkRoot').contains(el) || el.closest('.modal'))) act(el.dataset.act, el);
  }
  function onKey(e) {
    if (e.key !== 'Enter' || !e.target.dataset) return;
    if (e.target.dataset.msg) sendTo(e.target.dataset.msg);
    else if (e.target.id === 'rvInput') commentFrom('rvInput', true);
    else if (e.target.id === 'acText' && (e.ctrlKey || e.metaKey)) commentFrom('acText', false);
  }
  function onChange(e) {
    const d = e.target.dataset || {};
    if (d.viewed != null) toggleViewed(e.target);
    if (d.explore != null) { ST.explore[+d.explore] = e.target.checked; render(); }
    if (e.target.name && /^pq\d+$/.test(e.target.name)) ST.answers[+e.target.name.slice(2)] = e.target.value === 'other' ? 'other' : +e.target.value;
  }
  function onRoute(e) { ST.tab = tabFromRoute(e.detail); ST.focus = null; render(); }
  function ready(route) {
    openSession(route);
    if (!route.sub) PC.setSub(ST.tab);
    render();
    setInterval(tick, 500);
    if (route.params.get('start') === '1') openRunConfig();
  }

  PC.screen('feature', {
    shell: 'project', nav: 'development', crumb: route => route.params.get('id') || 'nav.feature', assistant: 'closed',
    css: `
    .canvas-inner.tk { max-width: 1320px; container-type: inline-size; container-name: tk; }
    .tk-back { display: inline-flex; align-items: center; gap: 6px; font-size: var(--text-xs); color: var(--fg-subtle); text-decoration: none; }
    .tk-back:hover { color: var(--brand-fg); }
    .tk-back svg { width: 14px; height: 14px; }
    .tk-head { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--space-3) var(--space-6); flex-wrap: wrap; margin: var(--space-2) 0 var(--space-4); }
    .tk-head-main { min-width: 0; flex: 1 1 420px; }
    .tk-kick { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-bottom: 4px; }
    .tk-kick .badge { height: 20px; }
    .tk-id { font-family: var(--font-mono); font-size: var(--text-sm); font-weight: var(--weight-semibold); color: var(--fg-muted); margin-right: 2px; }
    .tk-head h1 { margin: 0; }
    .tk-head .actions { display: flex; align-items: center; gap: var(--space-2); flex-wrap: wrap; }
    .tk-pulse { width: 6px; height: 6px; color: var(--brand); background: var(--brand); }
    .tk-layout { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: var(--space-4); align-items: start; }
    .tk-layout.no-side { grid-template-columns: minmax(0, 1fr); }
    .tk-layout.no-side .tk-side { display: none; }
    .tk-main { min-width: 0; container-type: inline-size; container-name: tkm; }
    .tk-side { position: sticky; top: var(--space-4); display: flex; flex-direction: column; gap: var(--space-4); min-width: 0; max-height: calc(100vh - var(--topbar-h, 56px) - 32px); }
    .tk-strong { color: var(--fg-strong); }
    .tk-none { font-size: var(--text-sm); color: var(--fg-subtle); padding: var(--space-3) var(--space-4); line-height: 1.5; }
    .ps .tk-none { padding: 0; }
    .tk-gap { margin-top: var(--space-4); }
    .tk-panes { margin-bottom: var(--space-4); }
    .tk-spin { width: 12px; height: 12px; }
    .tk-spin-on { border-top-color: var(--fg-on-brand); }
    .tk-h { font-size: var(--text-md); font-weight: var(--weight-semibold); color: var(--fg-strong); }
    .tk-grid2 { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: var(--space-4); align-items: start; }
    .tk-prose p, .tk-p { font-size: var(--text-sm); color: var(--fg-default); line-height: 1.65; margin: 0 0 8px; }
    .tk-prose p:last-child, .tk-p { margin-bottom: 0; }
    .tk-prose ul { margin: 0; padding-left: 18px; font-size: var(--text-sm); color: var(--fg-muted); line-height: 1.75; }
    .col-stack { display: flex; flex-direction: column; gap: var(--space-4); min-width: 0; }
    .stage-note { margin-bottom: var(--space-4); }
    .tk-main .ps h5 { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
    .tk-main .ps h5 svg { width: 13px; height: 13px; flex-shrink: 0; }
    .ps.flush { padding: var(--space-4) 0 0; }
    .ps.flush > h5 { padding: 0 var(--space-4); }
    .ps.flush .table-wrap.flat, .table-wrap.flat { border: 0; border-radius: 0; }
    .ps.flush .table { border-top: 1px solid var(--border-subtle); }
    .ps.flush .task { border-top: 1px solid var(--border-subtle); }
    .tk-h5code { font-weight: 400; text-transform: none; letter-spacing: 0; background: none; padding: 0; margin-left: 4px; }
    .tk-h5sub { flex-basis: 100%; text-transform: none; letter-spacing: 0; font-weight: 400; }

    .ac-item { display: flex; gap: 10px; align-items: flex-start; padding: 10px var(--space-4); border-top: 1px solid var(--border-subtle); }
    .ph + .ac-item { border-top: 0; }
    .ac-item .ac-n { width: 18px; flex-shrink: 0; font-size: var(--text-xs); font-weight: var(--weight-semibold); color: var(--fg-subtle); padding-top: 1px; font-variant-numeric: tabular-nums; }
    .ac-item p { margin: 0; font-size: var(--text-sm); line-height: 1.5; color: var(--fg-default); }
    .ac-item small { display: block; font-size: var(--text-xs); color: var(--fg-subtle); margin-top: 2px; }
    .ac-item > svg { width: 16px; height: 16px; flex-shrink: 0; margin-top: 2px; }
    .art-row { display: flex; align-items: center; gap: 10px; padding: 9px var(--space-4); border-top: 1px solid var(--border-subtle); color: inherit; text-decoration: none !important; min-width: 0; }
    .ph + .art-row { border-top: 0; }
    .art-row:hover { background: var(--bg-hover); }
    .art-row .grow { min-width: 0; }
    .art-row b { font-size: var(--text-sm); font-weight: var(--weight-medium); color: var(--fg-strong); display: block; line-height: 1.35; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .art-row small { font-size: var(--text-xs); color: var(--fg-subtle); }
    .art-row .file-tile, .media-row .file-tile, .pl-card .file-tile { width: 18px; height: 18px; background: none !important; color: var(--fg-subtle) !important; }
    .art-row .file-tile svg, .media-row .file-tile svg, .pl-card .file-tile svg { width: 16px; height: 16px; }
    .tk-rid { font-family: var(--font-mono); font-size: 12px; font-weight: var(--weight-semibold); color: var(--brand-fg); white-space: nowrap; }

    .tk-kv { padding: 12px var(--space-4) 14px; grid-template-columns: 82px minmax(0, 1fr); gap: 9px var(--space-3); font-size: var(--text-sm); }
    .tk-kv dt { font-size: var(--text-xs); color: var(--fg-subtle); padding-top: 2px; }
    .tk-kv dd { display: flex; align-items: center; gap: 6px; min-width: 0; }
    .tk-kv dd > svg { width: 14px; height: 14px; color: var(--fg-subtle); flex-shrink: 0; }
    .tk-kv dd.pri-warning > svg { color: var(--warning-fg); } .tk-kv dd.pri-danger > svg { color: var(--danger-fg); }
    .tk-kv dd code { font-size: 11.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; flex: 1; background: none; padding: 0; color: var(--fg-default); }
    .tk-kv dd a { min-width: 0; }
    .tk-kv .btn-icon { width: 22px; height: 22px; flex-shrink: 0; }
    .tk-kv .avatar { width: 20px; height: 20px; border-width: 0; }
    .tk-kv .avatar svg { width: 11px; height: 11px; }
    .tk-kv dt.st, .tk-kv dd.st { grid-column: 1 / -1; }
    .tk-kv dd.st { margin-top: -7px; }
    .tk-kv .kv-sep { grid-column: 1 / -1; height: 1px; background: var(--border-subtle); margin: 2px 0; }
    .tk-act { display: flex; flex-direction: column; min-height: 0; flex: 1 1 auto; overflow: hidden; }
    .ac-list { padding-top: var(--space-3); flex: 1; overflow: auto; min-height: 120px; }
    .ev { position: relative; display: flex; gap: 10px; padding: 0 var(--space-4) var(--space-3); }
    .ev::before { content: ""; position: absolute; left: calc(var(--space-4) + 10px); top: 22px; bottom: 0; width: 1px; background: var(--border-subtle); }
    .ev:last-child::before { display: none; }
    .ev .avatar { width: 20px; height: 20px; font-size: 8.5px; border-width: 0; z-index: 1; }
    .ev .avatar svg { width: 11px; height: 11px; }
    .av-me { background: var(--gradient-brand); }
    .ev-b { min-width: 0; font-size: var(--text-xs); color: var(--fg-muted); line-height: 1.5; }
    .ev-b b { color: var(--fg-default); font-weight: var(--weight-semibold); }
    .ev-t { font-size: 10.5px; color: var(--fg-faint); }
    .ev-c { margin-top: 4px; padding: 2px 0 2px 10px; border-left: 2px solid var(--border-default); color: var(--fg-default); font-size: var(--text-xs); line-height: 1.55; }
    .ac-compose { padding: var(--space-3) var(--space-4); border-top: 1px solid var(--border-default); background: var(--bg-surface-2); border-radius: 0 0 var(--radius-lg) var(--radius-lg); }
    .ac-compose .textarea { min-height: 52px; font-size: var(--text-xs); }

    .pl-comps { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); border-top: 1px solid var(--border-subtle); margin: var(--space-2) calc(-1 * var(--space-4)) calc(-1 * var(--space-4)); }
    .pl-card { padding: 12px var(--space-4); display: flex; gap: 10px; min-width: 0; }
    .pl-comps .pl-card:nth-child(2n) { border-left: 1px solid var(--border-subtle); }
    .pl-comps .pl-card:nth-child(n+3) { border-top: 1px solid var(--border-subtle); }
    .pl-card .file-tile { margin-top: 1px; }
    .pl-card b { font-size: var(--text-sm); font-weight: var(--weight-semibold); display: block; color: var(--fg-strong); }
    .pl-card code { font-size: 11px; color: var(--fg-subtle); background: none; padding: 0; }
    .pl-card p { font-size: var(--text-xs); color: var(--fg-muted); margin: 4px 0 0; line-height: 1.55; }
    .tk-arch { width: 100%; max-width: 820px; height: auto; display: block; }
    .dg-box { fill: var(--bg-surface); stroke: var(--border-strong); stroke-width: 1; }
    .dg-brand { fill: var(--brand-soft); stroke: var(--brand); }
    .dg-teal { fill: var(--accent-teal-soft); stroke: var(--accent-teal); }
    .dg-purple { fill: var(--accent-purple-soft); stroke: var(--accent-purple); }
    .dg-t { fill: var(--fg-default); font: 600 11px var(--font-sans); }
    .dg-s { fill: var(--fg-subtle); font: 400 9.5px var(--font-mono); }
    .dg-line { stroke: var(--fg-faint); stroke-width: 1.4; fill: none; }
    .dg-dash { stroke-dasharray: 4 3; }
    .dg-lbl { fill: var(--fg-subtle); font: 500 9.5px var(--font-sans); }
    .dg-head { fill: var(--fg-faint); }
    .m-pill { display: inline-block; min-width: 52px; text-align: center; font-family: var(--font-mono); font-size: 10.5px; font-weight: 600; padding: 2px 6px; border-radius: var(--radius-xs); }
    .m-post { background: var(--success-soft); color: var(--success-fg); } .m-get { background: var(--info-soft); color: var(--info-fg); } .m-del { background: var(--danger-soft); color: var(--danger-fg); } .m-all { background: var(--bg-surface-3); color: var(--fg-muted); }
    .hist { display: flex; gap: 10px; align-items: flex-start; padding: 7px 0; font-size: var(--text-sm); }
    .hist + .hist { border-top: 1px solid var(--border-subtle); }
    .hist .v { font-family: var(--font-mono); font-size: 11.5px; color: var(--fg-muted); width: 26px; flex-shrink: 0; padding-top: 1px; }
    .hist .v svg { color: var(--success-fg); }
    .hist small { display: block; font-size: var(--text-xs); color: var(--fg-subtle); }

    .tk-build { grid-template-columns: 270px minmax(0, 1fr); }
    .tk-build .runbar { margin-bottom: 0; }
    .tk-build .tk-panes { margin-bottom: 0; }
    .table td .chips { gap: 4px; }

    .tk-kind { font-size: 10.5px; font-weight: var(--weight-semibold); color: var(--fg-subtle); margin-right: 6px; text-transform: uppercase; letter-spacing: .03em; }
    .tk-det { display: block; font-size: var(--text-xs); color: var(--fg-subtle); margin-top: 2px; }
    .tk-det.res-fail { color: var(--danger-fg); }
    .tk-failrow td { background: var(--danger-soft); }
    .rv-tiles { border: 0; border-bottom: 1px solid var(--border-default); border-radius: 0; background: transparent; }
    .rv-tile .stat-value { font-size: var(--text-xl); display: flex; align-items: center; gap: 6px; font-weight: var(--weight-semibold); color: var(--fg-strong); }
    .rv-tile .stat-value svg { color: var(--success-fg); width: 16px; height: 16px; }
    .rv-tile .stat-delta { font-size: var(--text-xs); color: var(--fg-subtle); font-weight: var(--weight-regular); }
    .rv-tile.is-bad .stat-value, .rv-tile.is-bad .stat-value svg { color: var(--danger-fg); }
    .rv-split { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); align-items: stretch; }
    .rv-split > .table-wrap { overflow-x: auto; }
    .rv-media { border-left: 1px solid var(--border-default); min-width: 0; }
    .tk-sec { display: flex; align-items: center; gap: 6px; font-size: var(--text-xs); font-weight: var(--weight-semibold); color: var(--fg-subtle); text-transform: uppercase; letter-spacing: .04em; margin: 0; padding: 12px var(--space-4) 0; }
    .dur { display: flex; align-items: center; gap: 8px; font-family: var(--font-mono); font-size: 11.5px; color: var(--fg-muted); }
    .dur i { display: block; height: 4px; border-radius: 1px; background: var(--brand-soft-2, var(--brand-soft)); }
    .dur.is-slow i { background: var(--warning); } .dur.is-slow { color: var(--warning-fg); font-weight: 600; }
    .dur.is-fail i { background: var(--danger); } .dur.is-fail { color: var(--danger-fg); }
    .table tr.is-slow td { background: var(--warning-soft); }
    .shots { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); padding: var(--space-3) var(--space-4) var(--space-4); }
    .shot { margin: 0; border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); overflow: hidden; background: var(--bg-surface); cursor: zoom-in; }
    .shot:hover { border-color: var(--brand); }
    .shot svg { width: 100%; height: auto; display: block; }
    .shot figcaption { padding: 5px 8px; font-size: var(--text-xs); color: var(--fg-muted); border-top: 1px solid var(--border-subtle); display: flex; justify-content: space-between; gap: 6px; }
    .shot-lg svg { width: 100%; height: auto; border: 1px solid var(--border-default); border-radius: var(--radius-md); }
    .sh-win { fill: var(--bg-surface); stroke: var(--border-default); } .sh-bar { fill: var(--bg-surface-3); } .sh-side { fill: var(--bg-surface-2); }
    .sh-r { fill: var(--danger); } .sh-y { fill: var(--warning); } .sh-g { fill: var(--success); }
    .sh-ln { fill: var(--border-default); } .sh-brand { fill: var(--brand); } .sh-brand-s { fill: var(--brand-soft); } .sh-arrow { stroke: var(--fg-faint); stroke-width: 1.2; }
    .sh-slot { fill: var(--bg-surface-2); stroke: var(--border-strong); stroke-dasharray: 3 2; } .sh-slot.solid { stroke-dasharray: none; fill: var(--bg-surface); }
    .sh-err { stroke: var(--danger); stroke-dasharray: none; fill: var(--danger-soft); } .sh-errt { fill: var(--danger-fg); font: 500 6.5px var(--font-sans); }
    .sh-ok { fill: var(--success-soft); } .sh-okt { fill: var(--success-fg); font: 600 6px var(--font-sans); } .sh-warn { fill: var(--warning-soft); } .sh-warnt { fill: var(--warning-fg); font: 600 6px var(--font-sans); }
    .sh-t { fill: var(--fg-default); font: 500 7px var(--font-sans); } .sh-h { fill: var(--fg-strong); font: 600 9px var(--font-sans); } .sh-m { fill: var(--fg-subtle); font: 400 6px var(--font-sans); } .sh-bt { fill: var(--fg-on-brand); font: 600 7px var(--font-sans); }
    .sh-track { fill: var(--bg-surface-3); }
    .media-row { display: flex; align-items: center; gap: 10px; padding: 9px var(--space-4); border-top: 1px solid var(--border-subtle); }
    .media-row .grow { min-width: 0; }
    .media-row b { font-size: var(--text-sm); font-weight: var(--weight-medium); display: block; color: var(--fg-strong); line-height: 1.3; }
    .media-row small { color: var(--fg-subtle); font-size: var(--text-xs); }
    .ev-path { display: inline-flex; align-items: center; gap: 6px; max-width: 100%; min-width: 0; margin-left: auto; font-family: var(--font-mono); font-size: 11px; color: var(--fg-subtle); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .ev-path svg { width: 13px; height: 13px; flex-shrink: 0; }
    .tk-notes h5 { color: var(--warning-fg); }

    .fv { display: grid; grid-template-columns: 240px minmax(0, 1fr); min-height: 420px; }
    .fv-tree { border-right: 1px solid var(--border-default); padding: 6px; overflow: auto; max-height: 640px; }
    .fv-dir { font-family: var(--font-mono); font-size: 10.5px; color: var(--fg-subtle); padding: 8px 8px 3px; display: flex; align-items: center; gap: 5px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
    .fv-dir svg { width: 12px; height: 12px; flex-shrink: 0; }
    .fv-f { display: flex; align-items: center; gap: 6px; height: 26px; padding: 0 8px 0 20px; border-radius: var(--radius-sm); cursor: pointer; font-size: 12px; font-family: var(--font-mono); color: var(--fg-default); }
    .fv-f:hover { background: var(--bg-hover); } .fv-f.is-active { background: var(--bg-active); color: var(--brand-fg); }
    .fv-f .nm { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .fv-f.is-viewed .nm { color: var(--fg-faint); text-decoration: line-through; }
    .fv-f .st, .diff-header .st { width: 14px; height: 14px; border-radius: 2px; font-size: 9px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .st-A { background: var(--success-soft); color: var(--success-fg); } .st-M { background: var(--warning-soft); color: var(--warning-fg); }
    .fv-f .pm { font-size: 10px; color: var(--success-fg); } .fv-f .pm b { color: var(--danger-fg); font-weight: 500; }
    .fv-diff { min-width: 0; overflow: auto; max-height: 640px; }
    .fv-diff .diff { min-width: 560px; border: 0; border-radius: 0; }
    .diff-header .checkbox { margin-left: 8px; }
    .diff-line.hunk { background: var(--brand-soft); } .diff-line.hunk > span:last-child { color: var(--brand-fg); }
    .diff-line > span:last-child { padding-left: 8px; }
    .diff-more { padding: 8px 12px; text-align: center; font-family: var(--font-sans); font-size: var(--text-xs); color: var(--brand-fg); background: var(--bg-surface-2); border-top: 1px solid var(--border-default); cursor: pointer; }
    .diff-more:hover { background: var(--brand-soft); }
    .add-n { color: var(--success-fg); font-family: var(--font-mono); font-size: 11.5px; } .del-n { color: var(--danger-fg); font-family: var(--font-mono); font-size: 11.5px; }
    .tk-empty-sm { padding: var(--space-6); }
    .rv-bar { position: sticky; bottom: 12px; z-index: 5; margin-top: var(--space-4); display: flex; align-items: center; gap: var(--space-3); padding: 8px 10px 8px 14px; background: var(--bg-surface); border: 1px solid var(--border-strong); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); flex-wrap: wrap; }
    .rv-bar .input { flex: 1; min-width: 160px; }
    .rv-bar .avatar { border-width: 0; }
    .tk-prline { min-width: 0; display: flex; flex-direction: column; }
    .tk-prline b { font-size: var(--text-sm); color: var(--fg-strong); }
    .tk-prline .mono { font-size: 11px; color: var(--fg-subtle); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

    .tk-mtop { margin: 0 0 var(--space-4); }
    .tk-mtop2 { margin-top: 14px; }
    .tk-mgrid { gap: 12px; margin-top: 14px; }
    .tk-preview { margin-top: var(--space-4); padding-top: var(--space-3); border-top: 1px solid var(--border-subtle); }
    .tk-preview code { font-size: 11.5px; }
    .tk-quick { margin-top: 12px; display: flex; flex-direction: column; gap: 6px; }
    .kv-line { display: grid; grid-template-columns: 70px 1fr; gap: var(--space-2); align-items: center; margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--border-subtle); }
    .tk-prbody { min-height: 190px; font-family: var(--font-mono); font-size: 12px; line-height: 1.55; }
    .tk-ro { background: var(--bg-surface-2); }
    .tk-ro code { font-size: 11px; }
    .tk-doc { max-height: 460px; white-space: pre-wrap; }
    .succ { text-align: center; padding: var(--space-6) var(--space-4); }
    .succ .big { width: 40px; height: 40px; color: var(--success-fg); display: flex; align-items: center; justify-content: center; margin: 0 auto var(--space-3); }
    .succ .big svg { width: 32px; height: 32px; }
    .succ h3 { margin: 0 0 6px; }
    .succ .pr-line { padding: 10px 0 0; margin-top: 12px; border-top: 1px solid var(--border-subtle); text-align: left; display: flex; flex-direction: column; gap: 6px; }

    .tk-status { max-width: 360px; }
    .tk-stg { --stg-n: 6; }
    .tk-stg .meta { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .text-purple { color: var(--accent-purple); }
    .fd-row { display: flex; gap: 10px; align-items: flex-start; padding: 10px var(--space-4); border-top: 1px solid var(--border-subtle); }
    .ph + .fd-row { border-top: 0; }
    .fd-row .badge { flex-shrink: 0; min-width: 64px; justify-content: center; }
    .fd-row code { font-size: 11.5px; background: none; padding: 0; color: var(--fg-muted); word-break: break-all; }
    .fd-row p { margin: 2px 0 0; font-size: var(--text-sm); color: var(--fg-default); line-height: 1.5; }
    .tk-rule { font-weight: var(--weight-medium); color: var(--fg-strong); }
    .tk-prt { min-width: 0; color: var(--fg-default); }
    .pr-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 12px; }
    .pr-meta .mono { color: var(--fg-default); }
    .ci-list { display: flex; flex-wrap: wrap; gap: 6px 18px; }
    .ci { display: inline-flex; align-items: center; gap: 6px; font-size: var(--text-sm); }
    .ci b { font-weight: var(--weight-medium); color: var(--fg-strong); }
    .ci svg { width: 14px; height: 14px; }
    .pr-desc summary { cursor: pointer; font-size: var(--text-sm); font-weight: var(--weight-semibold); color: var(--fg-strong); }
    .pr-desc pre { margin-top: 10px; }
    .rc { display: flex; gap: 10px; padding: 10px 0; }
    .rc + .rc { border-top: 1px solid var(--border-subtle); }
    .rc .avatar { width: 24px; height: 24px; flex-shrink: 0; border-width: 0; font-size: 9px; }
    .rc .avatar svg { width: 12px; height: 12px; }
    .rc-h { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: var(--text-sm); }
    .rc-h b { color: var(--fg-strong); font-weight: var(--weight-semibold); }
    .rc-f { display: inline-block; margin-top: 4px; font-size: 11px; }
    .rc p { margin: 4px 0 0; font-size: var(--text-sm); color: var(--fg-default); line-height: 1.55; }
    .ex-row { display: flex; gap: 10px; align-items: flex-start; padding: 10px var(--space-4); border-top: 1px solid var(--border-subtle); font-size: var(--text-sm); cursor: pointer; }
    .ph + .ex-row { border-top: 0; }
    .ex-row input { margin-top: 3px; }
    .tk-deploy { padding: 12px var(--space-4) 14px; }
    .tk-deploy code { font-size: 11.5px; }

    @container tk (max-width: 1020px) {
      .tk-layout { grid-template-columns: minmax(0, 1fr); }
      .tk-side { position: static; max-height: none; display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); align-items: start; }
      .tk-act { max-height: 520px; }
    }
    @container tkm (max-width: 760px) {
      .tk-grid2, .rv-split, .fv, .tk-build { grid-template-columns: minmax(0, 1fr); }
      .rv-media { border-left: 0; border-top: 1px solid var(--border-default); }
      .fv-tree { border-right: 0; border-bottom: 1px solid var(--border-default); max-height: 240px; }
      .pl-comps { grid-template-columns: minmax(0, 1fr); }
      .pl-comps .pl-card:nth-child(2n) { border-left: 0; } .pl-comps .pl-card:nth-child(n+2) { border-top: 1px solid var(--border-subtle); }
    }
    `,
    html: `<main class="canvas"><div class="canvas-inner tk" id="tkRoot"></div></main>`,
    mount(route) {
      P = PC.project(); F = PC.data.features[P.id]; FI = resolveFeature(route);
      document.addEventListener('click', onClick);
      document.addEventListener('keydown', onKey);
      document.addEventListener('change', onChange);
      document.addEventListener('pc:route', onRoute);
      document.addEventListener('pc:lang', render);
      PC.onReady(() => ready(route));
    },
  });
})();
