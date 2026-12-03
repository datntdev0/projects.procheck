(function () {
  const STAGES = [
    { id: 'design', icon: 'drafting-compass' },
    { id: 'implement', icon: 'hammer' },
    { id: 'verify', icon: 'flask-conical' },
    { id: 'gateway', icon: 'shield-check' },
    { id: 'review', icon: 'git-pull-request' },
    { id: 'devtest', icon: 'rocket' },
  ];
  const STAGE_IDS = STAGES.map(s => s.id);
  const TYPES = { feature: 'square-plus', bug: 'bug', chore: 'wrench' };
  const TYPE_ORDER = ['feature', 'bug', 'chore'];
  const PRI = { urgent: 'flame', high: 'signal-high', medium: 'signal-medium', low: 'signal-low' };
  const PRI_ORDER = ['urgent', 'high', 'medium', 'low'];
  const STATUS = {
    running: { icon: null, tone: 'running' },
    needs: { icon: 'hand', tone: 'needs' },
    failed: { icon: 'octagon-alert', tone: 'failed' },
    waiting: { icon: 'clock', tone: 'waiting' },
    paused: { icon: 'pause', tone: 'waiting' },
  };
  const ASK_ICONS = { question: 'message-circle-question', approve: 'file-check', permission: 'shield-alert', fix: 'wrench', review: 'git-pull-request', signoff: 'badge-check' };
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const QUEUE_PREVIEW = 8;
  const FEED_LIMIT = 6;
  const TICK_MS = 6000;
  const SIGNOFF_TICKS = 3;
  const DOT_LIMIT = 5;

  const EVENTS = {
    design: [
      { en: 'master read the linked artifacts', vi: 'master đã đọc các tài liệu liên kết' },
      { en: 'master is drafting the design', vi: 'master đang soạn thiết kế' },
    ],
    implement: [
      { en: 'a subagent finished its subtask', vi: 'một subagent đã xong subtask' },
      { en: 'master committed a plan task', vi: 'master đã commit một plan task' },
    ],
    verify: [
      { en: 'tester ran the e2e suite', vi: 'tester đã chạy bộ e2e' },
      { en: 'tester collected new evidence', vi: 'tester đã thu thập thêm bằng chứng' },
    ],
    gateway: [{ en: 'a gate rule passed', vi: 'một luật của cổng đã qua' }],
    review: [{ en: 'a CI check reported on the PR', vi: 'một CI check đã báo kết quả trên PR' }],
    devtest: [
      { en: 'dev-tester passed a smoke test on dev', vi: 'dev-tester đã qua một smoke test trên dev' },
      { en: 'dev-tester ran an acceptance test on dev', vi: 'dev-tester đã chạy một acceptance test trên dev' },
    ],
  };

  const S = {};

  const $ = id => document.getElementById(id);
  const T = (k, v) => PC.t(k, v);
  const esc = PC.esc;
  const bold = s => '<b>' + esc(s) + '</b>';
  const findItem = id => S.F.items.find(t => t.id === id);
  const stageIndex = t => STAGE_IDS.indexOf(t.stage);
  const isActive = t => stageIndex(t) >= 0;
  const usesWorktree = t => isActive(t) && t.stage !== 'devtest';
  const active = () => S.F.items.filter(isActive);
  const queued = () => S.F.items.filter(t => t.stage === 'queued').sort((a, b) => PRI_ORDER.indexOf(a.pri) - PRI_ORDER.indexOf(b.pri));
  const finished = () => S.F.items.filter(t => t.stage === 'done').sort((a, b) => (b.pr ? b.pr.n : 0) - (a.pr ? a.pr.n : 0));
  const asking = () => active().filter(t => t.ask).sort((a, b) => stageIndex(b) - stageIndex(a));
  const worktreesUsed = () => S.F.items.filter(usesWorktree).length;
  const freeWorktrees = () => Math.max(0, S.F.limits.features - worktreesUsed());
  const agentsLive = () => active().reduce((n, t) => n + (t.agents || 0), 0);
  const slugify = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').split('-').slice(0, 4).join('-');
  const branchOf = t => 'feature/' + t.id + '-' + (t.slug || slugify(t.title));
  const featurePath = (t, stage) => 'feature/' + (stage || t.stage) + '?id=' + t.id;
  const startPath = t => 'feature/design?id=' + t.id + '&start=1';
  const stageName = id => T('dev.stage.' + id);
  const overlapOf = t => active().find(a => a.labels.some(l => t.labels.includes(l)));
  const sharedLabels = (a, b) => a.labels.filter(l => b.labels.includes(l));
  const clock = minutesAgo => { const d = new Date(Date.now() - minutesAgo * 60000); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };

  function daysSince(iso) {
    return Math.max(0, Math.round((Date.parse(S.F.today) - Date.parse(iso)) / 86400000));
  }

  function sinceLabel(iso) {
    const n = daysSince(iso);
    return n ? T('dev.since.n', { n }) : T('dev.since.today');
  }

  function dateLabel(iso) {
    const [, m, d] = iso.split('-').map(Number);
    return PC.lang === 'vi' ? d + '/' + m : MONTHS[m - 1] + ' ' + d;
  }

  function parallelSafePair() {
    const picked = [];
    queued().forEach(t => {
      const clash = picked.some(p => sharedLabels(p, t).length) || overlapOf(t);
      if (!clash && picked.length < Math.min(2, freeWorktrees())) picked.push(t);
    });
    return picked;
  }

  const agentDots = n => `<span class="pl-dots" title="${T('dev.agents.n', { n })}">${'<i></i>'.repeat(Math.min(n, DOT_LIMIT))}<b>${n}</b></span>`;

  function statusChip(t) {
    const st = STATUS[t.status] || STATUS.waiting;
    const lead = st.icon ? `<i data-lucide="${st.icon}"></i>` : '<span class="spinner pl-spin"></span>';
    return `<span class="pl-chip tone-${st.tone}">${lead}${T('dev.status.' + t.status)}</span>`;
  }

  function cellExtras(t) {
    const bits = [];
    if (t.agents) bits.push(agentDots(t.agents));
    if (t.progress) bits.push(`<span class="pl-sub">${T('dev.plan.tasks', { d: t.progress.done, t: t.progress.total })}</span><div class="progress"><span style="width:${Math.round(100 * t.progress.done / t.progress.total)}%"></span></div>`);
    const checks = t.stage === 'verify' ? t.checks : t.stage === 'gateway' ? t.gate : null;
    if (checks) bits.push(`<span class="pl-sub">${T('dev.checks', { p: checks.passed, t: checks.total })}</span>`);
    if (t.pr) bits.push(`<span class="pl-sub pl-pr"><i data-lucide="git-pull-request"></i>#${t.pr.n}</span>`);
    return bits.join('');
  }

  function stageCell(t, i) {
    const cur = stageIndex(t);
    if (i < cur) return `<div class="pl-cell is-past"><i data-lucide="check"></i></div>`;
    if (i > cur) return `<div class="pl-cell is-future"><span></span></div>`;
    return `<div class="pl-cell is-now">${statusChip(t)}${cellExtras(t)}</div>`;
  }

  function pipelineRow(t) {
    const tone = STATUS[t.status] ? STATUS[t.status].tone : 'waiting';
    return `<a class="pl-row tone-${tone}" href="${PC.href(featurePath(t))}">
      <div class="pl-feat">
        <div class="pl-t"><span class="kc-type"><i data-lucide="${TYPES[t.type]}"></i></span><span class="mono pl-id">${t.id}</span><span class="pl-title">${esc(t.title)}</span></div>
        ${t.note ? `<div class="pl-note">${esc(PC.L(t.note))}</div>` : ''}
        <div class="pl-meta"><span class="mono"><i data-lucide="git-branch"></i>${esc(branchOf(t))}</span><span>${esc(sinceLabel(t.started))}</span></div>
      </div>${STAGES.map((s, i) => stageCell(t, i)).join('')}</a>`;
  }

  function pipelineHead() {
    const rows = active();
    const cells = STAGES.map(s => `<div class="pl-h"><i data-lucide="${s.icon}"></i><span>${stageName(s.id)}</span><em>${rows.filter(t => t.stage === s.id).length}</em></div>`).join('');
    return `<div class="pl-head"><div class="pl-h pl-h-feat">${T('dev.feature')}<em>${rows.length}</em></div>${cells}</div>`;
  }

  function firstRunPanel() {
    const steps = STAGES.map((s, i) => `<li><span class="n">${i + 1}</span><i data-lucide="${s.icon}"></i><b>${stageName(s.id)}</b><span>${T('dev.stage.' + s.id + '.d')}</span></li>`).join('');
    return `<div class="dv-first"><div class="dv-first-top"><i data-lucide="git-fork"></i><div><b>${T('dev.first.title')}</b><p>${T('dev.first.body', { n: S.F.limits.features })}</p></div></div><ol class="dv-steps">${steps}</ol></div>`;
  }

  function renderPipeline() {
    const rows = active();
    $('dvPipeline').innerHTML = `<div class="panel-head"><h4>${T('dev.pipeline')}</h4><span class="text-xs text-subtle">${rows.length ? T('dev.pipeline.sub', { n: rows.length }) : ''}</span></div>`
      + (rows.length ? `<div class="pl-scroll"><div class="pl">${pipelineHead()}${rows.map(pipelineRow).join('')}</div></div>` : firstRunPanel());
    PC.refresh($('dvPipeline'));
  }

  const iconButton = (t, extra) => `<a class="btn btn-ghost btn-icon btn-sm" href="${PC.href(featurePath(t))}" title="${esc(T('dev.open'))}"><i data-lucide="arrow-up-right"></i></a>${extra || ''}`;
  const actButton = (act, t, label, kind, icon, i) => `<button class="btn ${kind} btn-sm" data-act="${act}" data-id="${t.id}" ${i === undefined ? '' : `data-i="${i}"`}><i data-lucide="${icon}"></i>${label}</button>`;

  const ASK_ACTIONS = {
    question: t => t.ask.options.map((o, i) => actButton('answer', t, esc(PC.L(o)), 'btn-secondary', 'corner-down-right', i)).join('') + iconButton(t),
    approve: t => actButton('approve', t, T('dev.act.approve'), 'btn-primary', 'check') + `<a class="btn btn-secondary btn-sm" href="${PC.href(featurePath(t))}">${T('dev.act.openDesign')}</a>`,
    permission: t => actButton('allow', t, T('dev.act.allow'), 'btn-primary', 'check') + actButton('deny', t, T('dev.act.deny'), 'btn-secondary', 'x') + iconButton(t),
    fix: t => actButton('fix', t, T(t.stage === 'gateway' ? 'dev.act.fixGate' : 'dev.act.fix'), 'btn-primary', 'wrench') + iconButton(t),
    review: t => `<a class="btn btn-primary btn-sm" href="${PC.href(featurePath(t))}"><i data-lucide="git-pull-request"></i>${T('dev.act.review')}</a>`,
    signoff: t => actButton('signoff', t, T('dev.act.signoff'), 'btn-primary', 'badge-check') + iconButton(t),
  };

  function askDetail(t) {
    const note = t.note ? esc(PC.L(t.note)) : '';
    return t.ask.kind === 'permission' ? `${note}<code class="nd-cmd">${esc(t.ask.cmd)}</code>` : note;
  }

  function needRow(t) {
    return `<div class="nd-row" data-id="${t.id}">
      <span class="nd-ic"><i data-lucide="${ASK_ICONS[t.ask.kind]}"></i></span>
      <div class="nd-main">
        <div class="nd-t"><a class="mono pl-id" href="${PC.href(featurePath(t))}">${t.id}</a><b>${esc(t.title)}</b><span class="badge">${stageName(t.stage)}</span></div>
        <div class="nd-ask"><span class="nd-kind">${T('dev.ask.' + t.ask.kind)}</span>${askDetail(t)}</div>
      </div>
      <div class="nd-acts">${ASK_ACTIONS[t.ask.kind](t)}</div></div>`;
  }

  function renderNeeds() {
    const list = asking();
    $('dvNeeds').innerHTML = `<div class="panel-head"><h4>${T('dev.needs')}</h4><span class="badge ${list.length ? 'badge-warning' : ''}">${list.length}</span></div>`
      + (list.length ? list.map(needRow).join('') : `<div class="dv-empty"><i data-lucide="circle-check"></i>${T('dev.needs.none')}</div>`);
    PC.refresh($('dvNeeds'));
  }

  function capCell(icon, label, value, extra) {
    return `<div class="cap-cell"><div class="cap-l"><i data-lucide="${icon}"></i>${label}</div><div class="cap-v">${value}</div>${extra || ''}</div>`;
  }

  const meter = (used, limit) => `<div class="progress"><span style="width:${Math.min(100, Math.round(100 * used / limit))}%"></span></div>`;

  function renderCap() {
    const L = S.F.limits, wt = worktreesUsed(), ag = agentsLive(), need = asking().length;
    const devTest = active().filter(t => t.stage === 'devtest').length;
    $('dvCap').innerHTML = capCell('git-fork', T('dev.cap.worktrees'), `${wt}<small>/${L.features}</small>`, meter(wt, L.features) + (devTest ? `<div class="cap-s">${T('dev.cap.devtest', { n: devTest })}</div>` : ''))
      + capCell('bot', T('dev.cap.agents'), `${ag}<small>/${L.agents}</small>`, meter(ag, L.agents))
      + capCell('hand', T('dev.cap.needs'), `<span class="${need ? 'is-warn' : ''}">${need}</span>`, `<div class="cap-s">${T(need ? 'dev.cap.needs.some' : 'dev.cap.needs.none')}</div>`)
      + capCell('git-branch', T('dev.cap.base'), `<span class="mono cap-mono">${esc(S.F.base)}</span>`, `<div class="cap-s">${T('dev.cap.base.d')}</div>`)
      + capCell('server', T('dev.cap.env'), `<span class="cap-mono">${esc(S.F.devEnv.name)}</span>`, `<div class="cap-s mono">${esc(S.F.devEnv.url)}</div><div class="cap-s">${esc(PC.L(S.F.devEnv.last))}</div>`);
    PC.refresh($('dvCap'));
  }

  function renderHead() {
    const R = S.F.release;
    $('dvHead').innerHTML = `<div><span class="phase-chip phase-sdlc">${T('phase.sdlc')}</span><h1>${T('nav.development')}</h1>
        <div class="meta"><span><i data-lucide="rocket"></i><b>${esc(R.name)}</b></span><span><i data-lucide="target"></i>${esc(PC.L(R.goal))}</span><span><i data-lucide="calendar-check"></i>${T('dev.due', { d: dateLabel(R.due) })}</span></div></div>
      <div class="actions"><button class="btn btn-secondary" data-act="new"><i data-lucide="plus"></i>${T('dev.new')}</button>
        <button class="btn btn-primary" data-act="start-selected"><i data-lucide="play"></i>${T('dev.startFeatures')}</button></div>`;
    PC.refresh($('dvHead'));
  }

  function queueRow(t) {
    const clash = overlapOf(t);
    const hint = clash ? `<span class="qu-hint"><i data-lucide="triangle-alert"></i>${T('dev.overlap', { id: clash.id, labels: sharedLabels(clash, t).join(', ') })}</span>` : '';
    return `<label class="qu-row ${S.sel.has(t.id) ? 'is-sel' : ''}" data-id="${t.id}">
      <input type="checkbox" data-sel="${t.id}" ${S.sel.has(t.id) ? 'checked' : ''}>
      <div class="qu-main">
        <div class="qu-t"><span class="kc-type"><i data-lucide="${TYPES[t.type]}"></i></span><span class="mono pl-id">${t.id}</span><span class="pl-title">${esc(t.title)}</span></div>
        <div class="qu-meta"><span class="kc-pri pri-${t.pri}" title="${T('dev.pri.' + t.pri)}"><i data-lucide="${PRI[t.pri]}"></i>${T('dev.pri.' + t.pri)}</span>${t.labels.map(l => `<span class="tag">${esc(l)}</span>`).join('')}${t.art ? `<span class="qu-art"><i data-lucide="file-text"></i>${esc(t.art)}</span>` : ''}${hint}</div>
      </div>
      <button class="btn btn-secondary btn-sm" data-act="start-one" data-id="${t.id}"><i data-lucide="play"></i>${T('dev.start')}</button></label>`;
  }

  function suggestionBanner() {
    const pair = parallelSafePair();
    if (active().length || pair.length < 2) return '';
    const areas = pair.map(t => t.labels.join(', ')).join(' / ');
    return `<div class="alert alert-ai dv-suggest"><i data-lucide="sparkles"></i><span class="grow">${T('dev.suggest', { a: bold(pair[0].id), b: bold(pair[1].id), areas: esc(areas) })}</span>
      <button class="btn btn-primary btn-sm" data-act="start-suggested">${T('dev.suggest.cta', { n: pair.length })}</button></div>`;
  }

  function queueTools() {
    const n = S.sel.size;
    const free = T('dev.queue.free', { n: freeWorktrees(), m: S.F.limits.features });
    if (!n) return `<span class="text-xs text-subtle">${free}</span>`;
    return `<span class="text-xs text-subtle">${free}</span><button class="btn btn-ghost btn-sm" data-act="clear-sel">${T('dev.queue.clear')}</button>
      <button class="btn btn-primary btn-sm" data-act="start-selected"><i data-lucide="play"></i>${T('dev.startN', { n })}</button>`;
  }

  function renderQueue() {
    const list = queued();
    const shown = S.showAll ? list : list.slice(0, QUEUE_PREVIEW);
    const more = list.length > QUEUE_PREVIEW ? `<button class="btn btn-ghost btn-sm dv-more" data-act="more">${S.showAll ? T('dev.queue.less') : T('dev.queue.more', { n: list.length - QUEUE_PREVIEW })}</button>` : '';
    $('dvQueue').innerHTML = `<div class="panel-head"><h4>${T('dev.queue')} <span class="text-subtle">${list.length}</span></h4><div class="row gap-2">${queueTools()}</div></div>${suggestionBanner()}`
      + (list.length ? shown.map(queueRow).join('') + more : `<div class="dv-empty">${T('dev.queue.none')}</div>`);
    PC.refresh($('dvQueue'));
  }

  function doneRow(t) {
    return `<a class="dn-row" href="${PC.href(featurePath(t, 'review'))}"><span class="mono pl-id">${t.id}</span><span class="dn-title">${esc(t.title)}</span>
      <span class="badge badge-purple"><i data-lucide="git-merge"></i>#${t.pr.n}</span></a>`;
  }

  function renderDone() {
    const list = finished();
    $('dvDone').innerHTML = `<div class="panel-head"><h4>${T('dev.done')} <span class="text-subtle">${list.length}</span></h4></div>`
      + (list.length ? list.map(doneRow).join('') : `<div class="dv-empty">${T('dev.done.none')}</div>`);
    PC.refresh($('dvDone'));
  }

  function renderFeed() {
    $('dvFeed').innerHTML = `<div class="panel-head"><h4>${T('dev.feed')}</h4><span class="dot dot-pulse"></span></div>`
      + (S.feed.length ? S.feed.map(e => `<div class="fd-row"><span class="fd-t mono">${e.at}</span><span class="mono pl-id">${e.id}</span><span class="fd-x">${esc(PC.L(e.text))}</span></div>`).join('') : `<div class="dv-empty">${T('dev.feed.none')}</div>`);
  }

  function pushEvent(t, text, minutesAgo) {
    S.feed.unshift({ id: t.id, text, at: clock(minutesAgo || 0) });
    S.feed.length = Math.min(S.feed.length, FEED_LIMIT);
  }

  function seedFeed() {
    S.feed = [];
    active().filter(t => t.agents && t.note).reverse().forEach((t, i) => pushEvent(t, t.note, (i + 1) * 3));
  }

  function setAssistant() {
    const vi = PC.lang === 'vi';
    const n = active().length, need = asking().length, q = queued().length;
    const chips = [{ icon: 'git-fork', label: vi ? n + ' feature đang chạy' : n + ' features in flight' }];
    if (need) chips.push({ icon: 'hand', label: vi ? need + ' cần bạn' : need + ' need you' });
    chips.push({ icon: 'list-todo', label: vi ? q + ' trong hàng đợi' : q + ' queued' });
    PC.assistant.setContext(chips);
    const failed = active().find(t => t.status === 'failed');
    const list = n ? [vi ? 'Feature nào cần mình trước?' : 'What needs me first?'] : [vi ? 'Nên bắt đầu 2 feature nào trước?' : 'Which 2 features should I start first?'];
    if (failed) list.push(vi ? `Vì sao ${failed.id} bị lỗi?` : `Why did ${failed.id} fail?`);
    list.push(vi ? 'Feature nào chạy song song được?' : 'Which queued features can run in parallel?');
    PC.assistant.setSuggestions(list);
  }

  function renderAll() {
    renderHead(); renderCap(); renderNeeds(); renderPipeline(); renderQueue(); renderDone(); renderFeed(); setAssistant();
  }

  function resume(t, note) {
    t.status = 'running'; t.needs = 0; t.agents = Math.max(t.agents || 0, 1); delete t.ask; t.note = note;
  }

  const RESOLVE = {
    answer: (t, i) => { const o = t.ask.options[i]; resume(t, { en: `Answered "${o.en}" · master continuing the design`, vi: `Đã trả lời "${o.vi}" · master tiếp tục thiết kế` }); },
    approve: t => { resume(t, { en: 'Design approved · master spawning subagents', vi: 'Đã duyệt thiết kế · master đang tạo subagent' }); t.stage = 'implement'; t.agents = 2; t.progress = { done: 0, total: 3 }; },
    allow: t => resume(t, { en: 'Permission granted · subagent continuing', vi: 'Đã cấp quyền · subagent tiếp tục' }),
    deny: t => resume(t, { en: 'Permission denied · subagent will take another route', vi: 'Đã từ chối · subagent sẽ đi hướng khác' }),
    fix: t => resume(t, { en: 'Fixer agent is working on the failed checks', vi: 'Agent fixer đang xử lý các kiểm tra lỗi' }),
    signoff: t => { t.stage = 'done'; t.status = 'done'; t.agents = 0; t.needs = 0; delete t.ask; delete t.note; },
  };

  const RESOLVED_TEXT = {
    answer: 'dev.t.answered', approve: 'dev.t.approved', allow: 'dev.t.allowed', deny: 'dev.t.denied', fix: 'dev.t.fixing', signoff: 'dev.t.signed',
  };

  function resolveAsk(act, id, i) {
    const t = findItem(id);
    if (!t || !t.ask) return;
    RESOLVE[act](t, i);
    if (t.note) pushEvent(t, t.note);
    renderAll();
    PC.toast(T(RESOLVED_TEXT[act], { id: bold(t.id) }), { tone: 'success', icon: 'check-circle-2' });
  }

  function startFields(t) {
    Object.assign(t, {
      stage: 'design', status: 'running', agents: 1, needs: 0, cli: 'claude', started: S.F.today, slug: slugify(t.title),
      note: { en: 'Master is reading the spec and the linked artifacts', vi: 'Master đang đọc spec và các tài liệu liên kết' },
    });
  }

  function startItems(list) {
    if (!list.length) return;
    const free = freeWorktrees();
    if (list.length > free) {
      PC.toast(T('dev.t.limit', { free, n: S.F.limits.features }), { tone: 'warning', icon: 'shield-alert', duration: 3800 });
      return;
    }
    list.forEach(t => { startFields(t); S.sel.delete(t.id); pushEvent(t, { en: 'worktree created, master started', vi: 'đã tạo worktree, master đã bắt đầu' }); });
    renderAll();
    PC.toast(T('dev.t.started', { n: list.length, ids: list.map(t => bold(t.id)).join(', ') }), { tone: 'success', icon: 'play' });
  }

  function startOne(id) {
    const t = findItem(id);
    if (!t) return;
    if (!freeWorktrees()) { startItems([t]); return; }
    PC.go(startPath(t));
  }

  function startSelected() {
    if (!S.sel.size) {
      PC.toast(T('dev.t.pick'), { icon: 'info' });
      $('dvQueue').scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    startItems(queued().filter(t => S.sel.has(t.id)));
  }

  function toggleSelect(id, on) {
    if (on) S.sel.add(id); else S.sel.delete(id);
    renderQueue();
  }

  const modalValue = (ov, id) => ov.querySelector('#' + id).value;
  const options = (keys, label) => keys.map(k => `<option value="${k}">${label(k)}</option>`).join('');

  function createFeature(ov) {
    const title = modalValue(ov, 'nfTitle').trim();
    if (!title) {
      ov.querySelector('#nfTitle').classList.add('is-invalid'); ov.querySelector('#nfTitle').focus();
      PC.toast(T('dev.t.titlereq'), { tone: 'warning', icon: 'circle-alert' });
      return false;
    }
    const t = { id: S.F.prefix + '-' + S.F.nextId++, title, type: modalValue(ov, 'nfType'), pri: modalValue(ov, 'nfPri'), labels: ['new'], art: modalValue(ov, 'nfArt') || undefined, stage: 'queued' };
    S.F.items.push(t);
    renderAll();
    PC.toast(T('dev.t.created', { id: bold(t.id) }), { tone: 'success', icon: 'plus-circle' });
  }

  function newFeatureBody() {
    return `<div class="col gap-3" style="gap:14px">
      <div class="field"><label class="label">${T('dev.n.title')}</label><input class="input" id="nfTitle" placeholder="${esc(T('dev.n.title.ph'))}"></div>
      <div class="field"><label class="label">${T('dev.n.desc')}</label><textarea class="textarea" id="nfDesc" placeholder="${esc(T('dev.n.desc.ph'))}"></textarea></div>
      <div class="grid grid-3" style="gap:12px">
        <div class="field"><label class="label">${T('dev.n.type')}</label><select class="select" id="nfType">${options(TYPE_ORDER, k => T('dev.type.' + k))}</select></div>
        <div class="field"><label class="label">${T('dev.n.pri')}</label><select class="select" id="nfPri">${options(['medium', 'urgent', 'high', 'low'], k => T('dev.pri.' + k))}</select></div>
        <div class="field"><label class="label">${T('dev.n.art')}</label><select class="select" id="nfArt"><option value="">${T('dev.n.none')}</option>${S.F.artifacts.map(a => `<option>${esc(a)}</option>`).join('')}</select></div></div>
      <div class="field"><label class="label">${T('dev.n.ac')}</label><textarea class="textarea" id="nfAc" placeholder="${esc(T('dev.n.ac.ph'))}"></textarea></div></div>`;
  }

  function newFeature() {
    const m = PC.modal({
      title: T('dev.n.heading'), width: 600, body: newFeatureBody(),
      actions: [{ label: T('common.cancel'), kind: 'secondary' }, { label: T('dev.n.create'), kind: 'primary', icon: 'plus', onClick: createFeature }],
    });
    m.el.querySelector('#nfTitle').focus();
  }

  function onClick(e) {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const { act, id, i } = btn.dataset;
    if (act === 'new') newFeature();
    else if (act === 'start-selected') startSelected();
    else if (act === 'start-one') { e.preventDefault(); startOne(id); }
    else if (act === 'start-suggested') startItems(parallelSafePair());
    else if (act === 'clear-sel') { S.sel.clear(); renderQueue(); }
    else if (act === 'more') { S.showAll = !S.showAll; renderQueue(); }
    else resolveAsk(act, id, Number(i));
  }

  function onChange(e) {
    const box = e.target.closest('[data-sel]');
    if (box) toggleSelect(box.dataset.sel, box.checked);
  }

  function pickEvent(t) {
    const list = EVENTS[t.stage] || EVENTS.implement;
    return list[Math.floor(Math.random() * list.length)];
  }

  function advanceDevTest(t) {
    S.devTicks[t.id] = (S.devTicks[t.id] || 0) + 1;
    if (S.devTicks[t.id] < SIGNOFF_TICKS) return false;
    Object.assign(t, { status: 'needs', needs: 1, agents: 0, ask: { kind: 'signoff' }, note: { en: 'Smoke and acceptance tests passed on dev · ready for your sign-off', vi: 'Smoke và acceptance test trên dev đã qua · chờ bạn sign-off' } });
    pushEvent(t, t.note);
    return true;
  }

  function tick() {
    const running = active().filter(t => t.status === 'running' && t.agents);
    if (!running.length) return;
    const t = running[Math.floor(Math.random() * running.length)];
    const changed = running.filter(r => r.stage === 'devtest' && !r.ask).map(advanceDevTest).some(Boolean);
    if (changed) { renderAll(); return; }
    pushEvent(t, pickEvent(t));
    renderFeed();
  }

  function initState() {
    S.P = PC.project();
    S.F = PC.data.features[S.P.id];
    S.sel = new Set();
    S.showAll = false;
    S.devTicks = {};
    seedFeed();
  }

  function mount() {
    PC.i18n.extend(I18N);
    initState();
    document.addEventListener('click', onClick);
    document.addEventListener('change', onChange);
    document.addEventListener('pc:lang', renderAll);
    PC.onReady(() => { renderAll(); setInterval(tick, TICK_MS); });
  }

  const I18N = {
    en: {
      'dev.due': 'Due {d}', 'dev.new': 'New feature', 'dev.startFeatures': 'Start features', 'dev.start': 'Start', 'dev.startN': 'Start {n}', 'dev.open': 'Open feature', 'dev.feature': 'Feature',
      'dev.stage.design': 'Design', 'dev.stage.implement': 'Implement', 'dev.stage.verify': 'Verify', 'dev.stage.gateway': 'Gateway', 'dev.stage.review': 'PR & Review', 'dev.stage.devtest': 'Dev Test',
      'dev.stage.design.d': 'The master reads the spec and drafts the design and plan for your approval',
      'dev.stage.implement.d': 'Subagents build in parallel in the feature worktree',
      'dev.stage.verify.d': 'A tester checks every acceptance criterion and collects evidence',
      'dev.stage.gateway.d': 'Quality gate: build, lint, coverage, security scans, reviewer agent',
      'dev.stage.review.d': 'A pull request you review and merge yourself',
      'dev.stage.devtest.d': 'Deployed to dev, tested there, then your sign-off',
      'dev.status.running': 'Running', 'dev.status.needs': 'Needs you', 'dev.status.failed': 'Failed', 'dev.status.waiting': 'Waiting', 'dev.status.paused': 'Paused',
      'dev.agents.n': '{n} agents live', 'dev.plan.tasks': '{d}/{t} plan tasks', 'dev.checks': '{p}/{t} checks',
      'dev.since.today': 'started today', 'dev.since.n': 'started {n}d ago',
      'dev.cap.worktrees': 'Worktrees', 'dev.cap.devtest': '+{n} in Dev Test (worktree removed)', 'dev.cap.agents': 'Live agents',
      'dev.cap.needs': 'Need you', 'dev.cap.needs.some': 'See the inbox below', 'dev.cap.needs.none': 'Agents are not waiting for you',
      'dev.cap.base': 'Base branch', 'dev.cap.base.d': 'Every feature branches from here', 'dev.cap.env': 'Dev environment',
      'dev.needs': 'Needs you', 'dev.needs.none': 'Nothing is waiting for you. Agents will ask here when they need a decision.',
      'dev.ask.question': 'Question', 'dev.ask.approve': 'Approve design', 'dev.ask.permission': 'Permission', 'dev.ask.fix': 'Failed checks', 'dev.ask.review': 'Review PR', 'dev.ask.signoff': 'Sign off',
      'dev.act.approve': 'Approve', 'dev.act.openDesign': 'Open design', 'dev.act.allow': 'Allow', 'dev.act.deny': 'Deny', 'dev.act.fixGate': 'Fix gate', 'dev.act.fix': 'Send to fixer', 'dev.act.review': 'Review PR', 'dev.act.signoff': 'Sign off',
      'dev.pipeline': 'Pipeline', 'dev.pipeline.sub': '{n} features in flight, each in its own worktree',
      'dev.first.title': 'Features run in parallel, each in its own git worktree',
      'dev.first.body': 'Start a feature from the queue and Procheck creates a worktree and a branch from the base branch, then a master agent takes it through the six stages below. Up to {n} features can run at once without touching each other.',
      'dev.queue': 'Queue', 'dev.queue.free': '{n} of {m} worktrees free', 'dev.queue.clear': 'Clear', 'dev.queue.none': 'No features are queued. Add one with New feature.',
      'dev.queue.more': 'Show {n} more', 'dev.queue.less': 'Show fewer',
      'dev.overlap': 'Touches the same area as {id} ({labels})',
      'dev.suggest': 'Start {a} and {b} first: they touch different areas ({areas}), so they can run in parallel.', 'dev.suggest.cta': 'Start these {n}',
      'dev.done': 'Recently done', 'dev.done.none': 'No feature has been merged yet.',
      'dev.feed': 'Activity', 'dev.feed.none': 'Agent activity appears here.',
      'dev.pri.urgent': 'Urgent', 'dev.pri.high': 'High', 'dev.pri.medium': 'Medium', 'dev.pri.low': 'Low',
      'dev.type.feature': 'Feature', 'dev.type.bug': 'Bug', 'dev.type.chore': 'Chore',
      'dev.t.answered': 'Answer sent on {id}', 'dev.t.approved': 'Design approved on {id}: moving to Implement', 'dev.t.allowed': 'Permission granted on {id}', 'dev.t.denied': 'Permission denied on {id}',
      'dev.t.fixing': 'Fixer agent started on {id}', 'dev.t.signed': '{id} signed off and done',
      'dev.t.limit': 'Only {free} more worktree(s) free (limit {n}). Start fewer features or finish one first.', 'dev.t.started': 'Started {n}: {ids}. Each runs in its own worktree.',
      'dev.t.pick': 'Select features in the queue first', 'dev.t.created': '{id} added to the queue', 'dev.t.titlereq': 'Please enter a title',
      'dev.n.heading': 'New feature', 'dev.n.title': 'Title', 'dev.n.title.ph': 'e.g. Add retry to payout webhook', 'dev.n.desc': 'Description', 'dev.n.desc.ph': 'What problem does it solve? Add context for the agents.',
      'dev.n.type': 'Type', 'dev.n.pri': 'Priority', 'dev.n.art': 'Linked artifact / spec', 'dev.n.none': 'None', 'dev.n.ac': 'Acceptance criteria', 'dev.n.ac.ph': 'One criterion per line', 'dev.n.create': 'Add to queue',
    },
    vi: {
      'dev.due': 'Hạn {d}', 'dev.new': 'Feature mới', 'dev.startFeatures': 'Bắt đầu feature', 'dev.start': 'Bắt đầu', 'dev.startN': 'Bắt đầu {n}', 'dev.open': 'Mở feature', 'dev.feature': 'Feature',
      'dev.stage.design': 'Thiết kế', 'dev.stage.implement': 'Triển khai', 'dev.stage.verify': 'Kiểm chứng', 'dev.stage.gateway': 'Cổng chất lượng', 'dev.stage.review': 'PR & Review', 'dev.stage.devtest': 'Test trên dev',
      'dev.stage.design.d': 'Master đọc spec rồi soạn thiết kế và kế hoạch để bạn duyệt',
      'dev.stage.implement.d': 'Các subagent build song song trong worktree của feature',
      'dev.stage.verify.d': 'Tester kiểm tra từng tiêu chí chấp nhận và thu thập bằng chứng',
      'dev.stage.gateway.d': 'Cổng chất lượng: build, lint, độ phủ, quét bảo mật, agent reviewer',
      'dev.stage.review.d': 'Pull request để bạn review và tự merge',
      'dev.stage.devtest.d': 'Deploy lên dev, kiểm thử ở đó rồi bạn sign-off',
      'dev.status.running': 'Đang chạy', 'dev.status.needs': 'Cần bạn', 'dev.status.failed': 'Lỗi', 'dev.status.waiting': 'Đang chờ', 'dev.status.paused': 'Tạm dừng',
      'dev.agents.n': '{n} agent đang chạy', 'dev.plan.tasks': '{d}/{t} plan task', 'dev.checks': '{p}/{t} kiểm tra',
      'dev.since.today': 'bắt đầu hôm nay', 'dev.since.n': 'bắt đầu {n} ngày trước',
      'dev.cap.worktrees': 'Worktree', 'dev.cap.devtest': '+{n} đang Test trên dev (đã xoá worktree)', 'dev.cap.agents': 'Agent đang chạy',
      'dev.cap.needs': 'Cần bạn', 'dev.cap.needs.some': 'Xem hộp việc bên dưới', 'dev.cap.needs.none': 'Không agent nào đang chờ bạn',
      'dev.cap.base': 'Nhánh gốc', 'dev.cap.base.d': 'Mọi feature đều rẽ nhánh từ đây', 'dev.cap.env': 'Môi trường dev',
      'dev.needs': 'Cần bạn', 'dev.needs.none': 'Không có gì đang chờ bạn. Agent sẽ hỏi ở đây khi cần quyết định.',
      'dev.ask.question': 'Câu hỏi', 'dev.ask.approve': 'Duyệt thiết kế', 'dev.ask.permission': 'Cấp quyền', 'dev.ask.fix': 'Kiểm tra lỗi', 'dev.ask.review': 'Review PR', 'dev.ask.signoff': 'Sign-off',
      'dev.act.approve': 'Duyệt', 'dev.act.openDesign': 'Mở thiết kế', 'dev.act.allow': 'Cho phép', 'dev.act.deny': 'Từ chối', 'dev.act.fixGate': 'Sửa cổng', 'dev.act.fix': 'Giao fixer', 'dev.act.review': 'Review PR', 'dev.act.signoff': 'Sign-off',
      'dev.pipeline': 'Pipeline', 'dev.pipeline.sub': '{n} feature đang chạy, mỗi feature một worktree riêng',
      'dev.first.title': 'Các feature chạy song song, mỗi feature một git worktree riêng',
      'dev.first.body': 'Bắt đầu một feature từ hàng đợi, Procheck sẽ tạo worktree và nhánh từ nhánh gốc, rồi agent master đưa feature qua sáu giai đoạn bên dưới. Tối đa {n} feature chạy cùng lúc mà không đụng nhau.',
      'dev.queue': 'Hàng đợi', 'dev.queue.free': 'Còn {n}/{m} worktree trống', 'dev.queue.clear': 'Bỏ chọn', 'dev.queue.none': 'Hàng đợi trống. Thêm bằng nút Feature mới.',
      'dev.queue.more': 'Xem thêm {n}', 'dev.queue.less': 'Thu gọn',
      'dev.overlap': 'Cùng khu vực với {id} ({labels})',
      'dev.suggest': 'Nên bắt đầu {a} và {b} trước: hai feature này chạm vào khu vực khác nhau ({areas}) nên chạy song song được.', 'dev.suggest.cta': 'Bắt đầu {n} feature này',
      'dev.done': 'Mới hoàn thành', 'dev.done.none': 'Chưa có feature nào được merge.',
      'dev.feed': 'Hoạt động', 'dev.feed.none': 'Hoạt động của agent sẽ hiện ở đây.',
      'dev.pri.urgent': 'Khẩn cấp', 'dev.pri.high': 'Cao', 'dev.pri.medium': 'Trung bình', 'dev.pri.low': 'Thấp',
      'dev.type.feature': 'Tính năng', 'dev.type.bug': 'Lỗi', 'dev.type.chore': 'Việc phụ',
      'dev.t.answered': 'Đã gửi câu trả lời cho {id}', 'dev.t.approved': 'Đã duyệt thiết kế {id}: chuyển sang Triển khai', 'dev.t.allowed': 'Đã cấp quyền cho {id}', 'dev.t.denied': 'Đã từ chối quyền của {id}',
      'dev.t.fixing': 'Agent fixer đã bắt đầu với {id}', 'dev.t.signed': '{id} đã sign-off và hoàn thành',
      'dev.t.limit': 'Chỉ còn {free} worktree trống (giới hạn {n}). Hãy bắt đầu ít feature hơn hoặc hoàn thành một feature trước.', 'dev.t.started': 'Đã bắt đầu {n}: {ids}. Mỗi feature chạy trong worktree riêng.',
      'dev.t.pick': 'Hãy chọn feature trong hàng đợi trước', 'dev.t.created': 'Đã thêm {id} vào hàng đợi', 'dev.t.titlereq': 'Vui lòng nhập tiêu đề',
      'dev.n.heading': 'Feature mới', 'dev.n.title': 'Tiêu đề', 'dev.n.title.ph': 'Ví dụ: Thêm retry cho webhook chi trả', 'dev.n.desc': 'Mô tả', 'dev.n.desc.ph': 'Feature này giải quyết vấn đề gì? Thêm bối cảnh cho agent.',
      'dev.n.type': 'Loại', 'dev.n.pri': 'Độ ưu tiên', 'dev.n.art': 'Tài liệu / spec liên kết', 'dev.n.none': 'Không có', 'dev.n.ac': 'Tiêu chí chấp nhận', 'dev.n.ac.ph': 'Mỗi dòng một tiêu chí', 'dev.n.create': 'Thêm vào hàng đợi',
    },
  };

  const CSS = `
    .dv { display: flex; flex-direction: column; gap: var(--space-4); }
    .dv .page-head { margin-bottom: 0; }
    .dv .page-head h1 { margin: 6px 0 0; }
    .dv .page-head .meta b { color: var(--fg-strong); font-weight: var(--weight-semibold); }
    .dv .panel-head h4 { display: flex; align-items: center; gap: var(--space-2); }
    .dv-empty { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-4); font-size: var(--text-sm); color: var(--fg-subtle); }
    .dv-empty svg { width: 16px; height: 16px; color: var(--success-fg); flex-shrink: 0; }
    .mono { font-family: var(--font-mono); }

    .dv-cap { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); border: 1px solid var(--border-default); border-radius: var(--radius-lg); background: var(--bg-surface); }
    @media (max-width: 1100px) { .dv-cap { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    .cap-cell { padding: 11px var(--space-4) 12px; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
    .cap-cell + .cap-cell { border-left: 1px solid var(--border-subtle); }
    .cap-l { display: flex; align-items: center; gap: 6px; font-size: var(--text-xs); font-weight: var(--weight-medium); color: var(--fg-subtle); }
    .cap-l svg { width: 13px; height: 13px; }
    .cap-v { font-size: var(--text-xl); font-weight: var(--weight-semibold); color: var(--fg-strong); font-variant-numeric: tabular-nums; line-height: 1.2; }
    .cap-v small { font-size: var(--text-sm); font-weight: var(--weight-regular); color: var(--fg-subtle); }
    .cap-v .is-warn { color: var(--warning-fg); }
    .cap-mono { font-size: var(--text-md); }
    .cap-s { font-size: var(--text-xs); color: var(--fg-subtle); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .cap-cell .progress { margin-top: 2px; }

    .nd-row { display: flex; align-items: center; gap: var(--space-3); padding: 10px var(--space-4); border-top: 1px solid var(--border-subtle); box-shadow: inset 3px 0 0 var(--warning); }
    .nd-ic { width: 28px; height: 28px; border-radius: var(--radius-md); background: var(--warning-soft); color: var(--warning-fg); display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .nd-ic svg { width: 15px; height: 15px; }
    .nd-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
    .nd-t { display: flex; align-items: center; gap: var(--space-2); min-width: 0; font-size: var(--text-sm); }
    .nd-t b { font-weight: var(--weight-medium); color: var(--fg-strong); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .nd-ask { font-size: var(--text-xs); color: var(--fg-muted); display: flex; align-items: center; gap: var(--space-2); flex-wrap: wrap; }
    .nd-kind { font-weight: var(--weight-semibold); color: var(--warning-fg); }
    .nd-cmd { font-size: 11px; }
    .nd-acts { display: flex; align-items: center; gap: 6px; flex-shrink: 0; flex-wrap: wrap; justify-content: flex-end; }
    .pl-id { font-size: 11px; font-weight: 500; color: var(--fg-subtle); text-decoration: none !important; flex-shrink: 0; }
    a.pl-id:hover { color: var(--brand-fg); }

    .pl-scroll { overflow-x: auto; }
    .pl { min-width: 1020px; }
    .pl-head, .pl-row { display: grid; grid-template-columns: minmax(320px, 2fr) repeat(6, minmax(104px, 1fr)); }
    .pl-head { background: var(--bg-surface-2); border-bottom: 1px solid var(--border-default); }
    .pl-h { display: flex; align-items: center; gap: 6px; padding: 8px var(--space-3); font-size: var(--text-xs); font-weight: var(--weight-semibold); color: var(--fg-muted); min-width: 0; }
    .pl-h svg { width: 14px; height: 14px; color: var(--fg-subtle); flex-shrink: 0; }
    .pl-h span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .pl-h em { font-style: normal; font-weight: var(--weight-medium); color: var(--fg-subtle); font-variant-numeric: tabular-nums; margin-left: auto; }
    .pl-h-feat { padding-left: var(--space-4); }
    .pl-row { color: inherit; text-decoration: none !important; border-bottom: 1px solid var(--border-subtle); transition: background var(--dur-fast); }
    .pl-row:last-child { border-bottom: 0; }
    .pl-row:hover { background: var(--bg-hover); }
    .pl-row.tone-needs { box-shadow: inset 3px 0 0 var(--warning); }
    .pl-row.tone-failed { box-shadow: inset 3px 0 0 var(--danger); }
    .pl-feat { padding: 10px var(--space-3) 10px var(--space-4); display: flex; flex-direction: column; gap: 4px; min-width: 0; }
    .pl-t { display: flex; align-items: center; gap: 6px; min-width: 0; }
    .pl-title { font-size: var(--text-sm); font-weight: var(--weight-medium); color: var(--fg-strong); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .pl-note { font-size: var(--text-xs); color: var(--fg-muted); line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .tone-needs .pl-note { color: var(--warning-fg); }
    .tone-failed .pl-note { color: var(--danger-fg); }
    .pl-meta { display: flex; align-items: center; gap: var(--space-3); font-size: 10.5px; color: var(--fg-subtle); min-width: 0; }
    .pl-meta .mono { display: inline-flex; align-items: center; gap: 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
    .pl-meta svg { width: 11px; height: 11px; flex-shrink: 0; }
    .pl-meta span:last-child { white-space: nowrap; }
    .pl-cell { padding: 10px var(--space-3); display: flex; flex-direction: column; align-items: flex-start; gap: 5px; justify-content: center; min-width: 0; border-left: 1px solid var(--border-subtle); }
    .pl-cell.is-past { align-items: center; color: var(--success-fg); }
    .pl-cell.is-past svg { width: 15px; height: 15px; }
    .pl-cell.is-future { align-items: center; }
    .pl-cell.is-future span { width: 5px; height: 5px; border-radius: 50%; background: var(--border-default); }
    .pl-cell.is-now { background: var(--bg-surface-2); }
    .pl-chip { display: inline-flex; align-items: center; gap: 5px; height: 20px; padding: 0 7px; border-radius: var(--radius-xs); font-size: 11px; font-weight: var(--weight-medium); white-space: nowrap; }
    .pl-chip svg { width: 12px; height: 12px; }
    .pl-chip.tone-running { background: var(--bg-active); color: var(--brand-fg); }
    .pl-chip.tone-needs { background: var(--warning-soft); color: var(--warning-fg); }
    .pl-chip.tone-failed { background: var(--danger-soft); color: var(--danger-fg); }
    .pl-chip.tone-waiting { background: var(--bg-surface-3); color: var(--fg-muted); }
    .pl-spin { width: 11px; height: 11px; border-width: 1.5px; }
    .pl-dots { display: inline-flex; align-items: center; gap: 3px; font-size: 10.5px; color: var(--fg-subtle); }
    .pl-dots i { width: 6px; height: 6px; border-radius: 50%; background: var(--accent-teal); }
    .pl-dots b { font-weight: var(--weight-medium); margin-left: 2px; font-variant-numeric: tabular-nums; }
    .pl-sub { font-size: 10.5px; color: var(--fg-subtle); }
    .pl-pr { display: inline-flex; align-items: center; gap: 4px; font-weight: var(--weight-medium); color: var(--fg-muted); }
    .pl-pr svg { width: 11px; height: 11px; }
    .pl-cell .progress { width: 100%; height: 3px; }

    .dv-first { padding: var(--space-4); display: flex; flex-direction: column; gap: var(--space-4); }
    .dv-first-top { display: flex; gap: var(--space-3); align-items: flex-start; }
    .dv-first-top > svg { width: 20px; height: 20px; color: var(--brand-fg); flex-shrink: 0; margin-top: 2px; }
    .dv-first-top b { font-size: var(--text-md); color: var(--fg-strong); }
    .dv-first-top p { margin: 4px 0 0; font-size: var(--text-sm); color: var(--fg-muted); max-width: 820px; line-height: 1.5; }
    .dv-steps { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); border: 1px solid var(--border-default); border-radius: var(--radius-md); }
    @media (max-width: 1100px) { .dv-steps { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    .dv-steps li { padding: 10px var(--space-3); display: flex; flex-direction: column; gap: 4px; font-size: var(--text-xs); color: var(--fg-muted); line-height: 1.4; min-width: 0; }
    .dv-steps li + li { border-left: 1px solid var(--border-subtle); }
    .dv-steps .n { font-size: 10.5px; font-weight: var(--weight-semibold); color: var(--fg-faint); }
    .dv-steps svg { width: 16px; height: 16px; color: var(--brand-fg); }
    .dv-steps b { font-size: var(--text-sm); color: var(--fg-strong); }

    .dv-lower { display: grid; grid-template-columns: minmax(0, 1.7fr) minmax(280px, 1fr); gap: var(--space-4); align-items: start; }
    @media (max-width: 1100px) { .dv-lower { grid-template-columns: minmax(0, 1fr); } }
    .dv-aside { display: flex; flex-direction: column; gap: var(--space-4); }
    .dv-suggest { margin: var(--space-3) var(--space-4); align-items: center; }
    .dv-suggest > svg { color: var(--brand-fg); flex-shrink: 0; }
    .qu-row { display: flex; align-items: center; gap: var(--space-3); padding: 9px var(--space-4); border-top: 1px solid var(--border-subtle); cursor: pointer; }
    .qu-row:hover { background: var(--bg-hover); }
    .qu-row.is-sel { background: var(--bg-active); }
    .qu-row input { accent-color: var(--brand); width: 16px; height: 16px; margin: 0; flex-shrink: 0; }
    .qu-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 5px; }
    .qu-t { display: flex; align-items: center; gap: 6px; min-width: 0; }
    .qu-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; font-size: var(--text-xs); color: var(--fg-subtle); }
    .qu-meta .tag { height: 18px; font-size: 10px; padding: 0 5px; border-radius: var(--radius-xs); }
    .qu-art { display: inline-flex; align-items: center; gap: 4px; }
    .qu-art svg, .qu-hint svg { width: 12px; height: 12px; }
    .qu-hint { display: inline-flex; align-items: center; gap: 4px; color: var(--warning-fg); }
    .kc-type { display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; color: var(--fg-subtle); }
    .kc-type svg { width: 14px; height: 14px; }
    .kc-pri { display: inline-flex; align-items: center; gap: 4px; font-size: var(--text-2xs); font-weight: var(--weight-medium); }
    .kc-pri svg { width: 14px; height: 14px; }
    .pri-urgent { color: var(--danger-fg); } .pri-high { color: var(--warning-fg); } .pri-medium { color: var(--info-fg); } .pri-low { color: var(--fg-faint); }
    .dv-more { margin: 6px var(--space-4) 10px; }

    .dn-row { display: flex; align-items: center; gap: var(--space-3); padding: 9px var(--space-4); border-top: 1px solid var(--border-subtle); color: inherit; text-decoration: none !important; }
    .dn-row:hover { background: var(--bg-hover); }
    .dn-title { flex: 1; min-width: 0; font-size: var(--text-sm); color: var(--fg-default); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .fd-row { display: flex; align-items: baseline; gap: var(--space-2); padding: 7px var(--space-4); border-top: 1px solid var(--border-subtle); font-size: var(--text-xs); }
    .fd-t { color: var(--fg-faint); font-size: 10.5px; flex-shrink: 0; }
    .fd-x { color: var(--fg-muted); min-width: 0; line-height: 1.4; }
  `;

  const HTML = () => `<main class="canvas">
    <div class="canvas-inner dv">
      <header class="page-head" id="dvHead"></header>
      <div class="dv-cap" id="dvCap"></div>
      <section class="card" id="dvNeeds"></section>
      <section class="card" id="dvPipeline"></section>
      <div class="dv-lower">
        <section class="card" id="dvQueue"></section>
        <div class="dv-aside">
          <section class="card" id="dvDone"></section>
          <section class="card" id="dvFeed"></section>
        </div>
      </div>
    </div>
  </main>`;

  PC.screen('development', { shell: 'project', assistant: 'closed', crumb: 'nav.development', css: CSS, html: HTML, mount });
})();
