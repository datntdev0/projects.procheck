PC.screen('home', {
  shell: 'home',
  crumb: 'home.title',
  css: `
    /* ===== All projects — enterprise, flat. Page-only styles, semantic tokens only ===== */
    .canvas { container-type: inline-size; }
    .phc-initial { --ph: var(--phase-initial); --ph-fg: var(--brand-fg); }
    .phc-release { --ph: var(--phase-release); --ph-fg: var(--accent-purple); }
    .phc-sdlc { --ph: var(--phase-sdlc); --ph-fg: var(--accent-teal-fg); }

    /* Page head: title, meta line, actions — no hero panel */
    .page-head h1 { margin: 0; }
    .page-head .meta { max-width: 720px; }
    .page-head .actions .btn { text-decoration: none !important; }

    /* Shared flat panel */
    .pnl { border: 1px solid var(--border-default); border-radius: var(--radius-lg); background: var(--bg-surface); overflow: hidden; }
    .blk { margin-bottom: var(--space-6); }

    /* Stats: one strip */
    #stats { margin-bottom: var(--space-6); }
    #stats .stat-sub b.bad { color: var(--danger-fg); }

    /* Lifecycle: one panel, three ruled columns */
    .life { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .life-c { position: relative; display: flex; align-items: center; gap: var(--space-3); padding: 12px var(--space-4); text-align: left; cursor: pointer; font: inherit; color: inherit; border: 0; background: transparent; min-width: 0; }
    .life-c + .life-c { border-left: 1px solid var(--border-subtle); }
    .life-c:hover { background: var(--bg-hover); }
    .life-c::before { content: ""; position: absolute; inset: 0 0 auto 0; height: 2px; background: var(--ph); opacity: 0; }
    .life-c.is-on { background: color-mix(in srgb, var(--ph) 7%, var(--bg-surface)); }
    .life-c.is-on::before { opacity: 1; }
    .life-ic { display: inline-flex; color: var(--ph-fg); flex-shrink: 0; }
    .life-ic svg { width: 16px; height: 16px; }
    .life-n { font-size: 22px; font-weight: var(--weight-semibold); color: var(--fg-strong); font-variant-numeric: tabular-nums; line-height: 1; min-width: 18px; }
    .life-t { display: block; font-size: var(--text-sm); font-weight: var(--weight-semibold); color: var(--fg-strong); }
    .life-d { display: block; font-size: var(--text-2xs); color: var(--fg-subtle); }
    .life-av { margin-left: auto; display: flex; flex-shrink: 0; }
    .life-av .project-avatar { width: 22px; height: 22px; border-radius: var(--radius-sm); font-size: 9px; border: 2px solid var(--bg-surface); margin-left: -6px; }

    /* Continue: one panel, columns divided by rules */
    .cont { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1.9fr) auto; align-items: stretch; color: inherit; text-decoration: none !important; }
    .cont:hover { background: var(--bg-hover); }
    .cont > * { padding: var(--space-4); min-width: 0; }
    .cont > * + * { border-left: 1px solid var(--border-subtle); }
    .cont .project-avatar { width: 36px; height: 36px; font-size: 13px; }
    .cont-name { font-size: var(--text-md); font-weight: var(--weight-semibold); color: var(--fg-strong); line-height: 1.3; }
    .cont-last { display: flex; align-items: flex-start; gap: 6px; margin-top: var(--space-3); font-size: var(--text-xs); color: var(--fg-subtle); line-height: 1.5; }
    .cont-last svg { width: 14px; height: 14px; margin-top: 2px; flex-shrink: 0; }
    .cont-phases { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-5); align-content: center; }
    .cont-go { display: flex; align-items: center; }
    .cph .cph-head { display: flex; align-items: center; gap: 6px; font-size: var(--text-xs); font-weight: var(--weight-semibold); color: var(--fg-default); margin-bottom: 8px; }
    .cph .cph-head svg { width: 14px; height: 14px; }
    .cph .cph-meta { display: flex; justify-content: space-between; margin-top: 6px; font-size: var(--text-2xs); color: var(--fg-subtle); }
    .cph .cph-meta b { color: var(--fg-default); font-weight: var(--weight-semibold); font-variant-numeric: tabular-nums; }

    /* Needs your attention: rows in one panel */
    .att { display: grid; grid-template-columns: 16px minmax(0, 170px) minmax(0, 1fr) 84px auto; gap: var(--space-4); align-items: center; padding: 9px var(--space-4); color: inherit; text-decoration: none !important; }
    .att + .att { border-top: 1px solid var(--border-subtle); }
    .att:hover { background: var(--bg-hover); }
    .att-ic { display: inline-flex; }
    .att-ic svg { width: 16px; height: 16px; }
    .att-ic.danger { color: var(--danger-fg); } .att-ic.warning { color: var(--warning-fg); } .att-ic.info { color: var(--info-fg); }
    .att-proj { display: flex; align-items: center; gap: 6px; min-width: 0; font-size: var(--text-xs); color: var(--fg-default); font-weight: var(--weight-medium); }
    .att-proj .project-avatar { width: 16px; height: 16px; border-radius: var(--radius-xs); font-size: 7px; flex-shrink: 0; }
    .att-id { font-family: var(--font-mono); font-size: var(--text-2xs); color: var(--fg-subtle); flex-shrink: 0; }
    .att-title { font-size: var(--text-sm); font-weight: var(--weight-semibold); color: var(--fg-strong); }
    .att-meta { font-size: var(--text-xs); color: var(--fg-subtle); }
    .att-main { min-width: 0; display: flex; align-items: baseline; gap: var(--space-3); }
    .att-main .att-meta { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
    .att-main .att-title { white-space: nowrap; flex-shrink: 0; }
    .att-ago { font-size: var(--text-xs); color: var(--fg-faint); text-align: right; white-space: nowrap; }
    .att-cta { font-size: var(--text-xs); font-weight: var(--weight-medium); color: var(--fg-link); display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; }
    .att-cta svg { width: 12px; height: 12px; }

    /* All projects */
    .toolbar { display: flex; align-items: center; gap: var(--space-2); flex-wrap: wrap; margin-bottom: var(--space-3); }
    .toolbar .search { flex: 1 1 200px; min-width: 160px; }
    .toolbar .select { width: 176px; }
    .tabs.filter { margin-bottom: var(--space-3); }
    .view-btn { width: 30px; padding: 0 !important; justify-content: center; }
    .pname { font-size: var(--text-sm); font-weight: var(--weight-semibold); color: var(--fg-strong); line-height: 1.3; }
    .pclient { font-size: var(--text-xs); color: var(--fg-subtle); }
    .seg { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3px; }
    .seg > span { height: 4px; border-radius: 1px; background: var(--bg-surface-3); position: relative; overflow: hidden; }
    .seg > span > i { position: absolute; inset: 0 auto 0 0; }
    .seg-labels { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3px; margin-top: 4px; font-size: var(--text-2xs); color: var(--fg-subtle); font-weight: var(--weight-medium); }
    .seg-labels span { display: flex; flex-direction: column; }
    .seg-labels b { color: var(--fg-default); font-weight: var(--weight-semibold); font-variant-numeric: tabular-nums; }
    .seg-labels svg { width: 10px; height: 10px; vertical-align: -1px; color: var(--fg-faint); }
    .seg-labels .is-lock { color: var(--fg-faint); }
    .seg-labels.compact span { flex-direction: row; }
    .pstate { display: flex; align-items: center; gap: 6px; font-size: var(--text-xs); color: var(--fg-muted); min-width: 0; }
    .pstate .sd { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; background: var(--ph); }
    .phase-chip { white-space: nowrap; }
    .pdir { display: flex; align-items: center; gap: 6px; min-width: 0; font-family: var(--font-mono); font-size: 11px; color: var(--fg-muted); }
    .pdir svg { width: 13px; height: 13px; color: var(--fg-subtle); flex-shrink: 0; }
    .upd { display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; font-size: var(--text-xs); color: var(--fg-subtle); }
    .upd svg, .pcount svg { width: 12px; height: 12px; }
    .pcount { display: inline-flex; align-items: center; gap: 4px; font-size: var(--text-xs); color: var(--fg-subtle); }
    .att-flag { display: inline-flex; align-items: center; gap: 4px; }
    .clamp2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }

    /* list (default): a dense table of ruled rows */
    .prow, .plist-head { display: grid; grid-template-columns: minmax(0, 2.1fr) minmax(0, 1.4fr) minmax(0, 1.3fr) 104px minmax(0, 1.5fr) 92px; gap: var(--space-4); align-items: center; }
    .plist-head { padding: 0 var(--space-4); height: 34px; background: var(--bg-surface-2); border-bottom: 1px solid var(--border-default); font-size: var(--text-xs); font-weight: var(--weight-semibold); color: var(--fg-muted); }
    .prow { padding: 9px var(--space-4); color: inherit; text-decoration: none !important; }
    .prow + .prow { border-top: 1px solid var(--border-subtle); }
    .prow:hover { background: var(--bg-hover); }
    .prow .project-avatar { width: 28px; height: 28px; font-size: 11px; }
    .pdir-inline { display: none; margin-top: 2px; font-size: 10.5px; color: var(--fg-subtle); }
    .pdir-inline svg { width: 11px; height: 11px; }
    .prow .c-upd, .plist-head .c-upd { text-align: right; justify-content: flex-end; }
    .plist-foot { display: flex; align-items: center; gap: 6px; padding: 9px var(--space-4); border-top: 1px solid var(--border-subtle); font-size: var(--text-sm); color: var(--fg-link); text-decoration: none !important; font-weight: var(--weight-medium); }
    .plist-foot:hover { background: var(--bg-hover); }
    .plist-foot svg { width: 14px; height: 14px; }

    /* grid: one panel, cells divided by rules (no card per project) */
    .pgrid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .pcell { display: flex; flex-direction: column; gap: var(--space-3); padding: var(--space-4); color: inherit; text-decoration: none !important; min-width: 0; box-shadow: 1px 0 0 var(--border-subtle), 0 1px 0 var(--border-subtle); }
    .pcell:hover { background: var(--bg-hover); }
    .pcell .project-avatar { width: 32px; height: 32px; font-size: 12px; }
    .pcell .pfoot { display: flex; align-items: center; gap: var(--space-3); margin-top: auto; }
    .pcell.new-cell { align-items: center; justify-content: center; text-align: center; gap: var(--space-2); color: var(--fg-subtle); min-height: 150px; }
    .pcell.new-cell svg { width: 18px; height: 18px; color: var(--fg-link); }
    .pcell.new-cell:hover b { color: var(--fg-link); }

    .spin-i, svg.spin-i { animation: spin 1.2s linear infinite; }

    @container (max-width: 1080px) {
      .prow, .plist-head { grid-template-columns: minmax(0, 2fr) minmax(0, 1.4fr) minmax(0, 1.3fr) 104px 88px; }
      .prow > .c-dir, .plist-head > .c-dir { display: none; }
      .pdir-inline { display: flex; }
      .pgrid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .att { grid-template-columns: 16px minmax(0, 1fr) 72px auto; }
      .att-proj { grid-column: 2; grid-row: 1; }
      .att-main { grid-column: 2; grid-row: 2; }
      .att-ic { grid-row: 1 / span 2; align-self: start; margin-top: 2px; }
      .att-ago { grid-column: 3; grid-row: 1 / span 2; }
      .att-cta { grid-column: 4; grid-row: 1 / span 2; }
    }
    @container (max-width: 900px) {
      .cont { grid-template-columns: minmax(0, 1fr) auto; }
      .cont-phases { grid-column: 1 / -1; grid-row: 2; border-left: 0 !important; border-top: 1px solid var(--border-subtle); }
    }
    @container (max-width: 760px) {
      #stats { --cols: 2; }
      #stats > :nth-child(3) { border-left: 0; }
      #stats > :nth-child(n+3) { border-top: 1px solid var(--border-subtle); }
      .life { grid-template-columns: minmax(0, 1fr); }
      .life-c + .life-c { border-left: 0; border-top: 1px solid var(--border-subtle); }
      .pgrid { grid-template-columns: minmax(0, 1fr); }
      .prow, .plist-head { grid-template-columns: minmax(0, 2fr) minmax(0, 1.4fr) minmax(0, 1.2fr); }
      .prow > .c-att, .prow > .c-upd, .plist-head > .c-att, .plist-head > .c-upd { display: none; }
      .att-main { flex-direction: column; gap: 0; }
      .att-ago { display: none; }
    }
  `,
  html: `
  <main class="canvas"><div class="canvas-inner">

    <!-- Page head -->
    <header class="page-head">
      <div style="min-width:0;flex:1 1 420px">
        <h1 id="greet"></h1>
        <div class="meta"><span id="hero-sub"></span></div>
      </div>
      <div class="actions">
        <button class="btn btn-secondary" id="qa-recent" type="button" data-i18n-tip="home.qa.recent.d"><i data-lucide="history"></i><span data-i18n="home.qa.recent"></span><i data-lucide="chevron-down" class="icon-sm"></i></button>
        <a class="btn btn-secondary" href="#/new-project?mode=open" data-i18n-tip="home.qa.import.d"><i data-lucide="folder-open"></i><span data-i18n="home.qa.import"></span></a>
        <a class="btn btn-primary" href="#/new-project" data-i18n-tip="home.qa.new.d"><i data-lucide="plus"></i><span data-i18n="home.qa.new"></span></a>
      </div>
    </header>

    <!-- Stats: one strip -->
    <section class="stat-strip" id="stats" style="--cols:4"></section>

    <!-- Lifecycle at a glance -->
    <div class="section-head"><h3 data-i18n="home.life.title"></h3><span class="sub" data-i18n="home.life.hint"></span></div>
    <section class="pnl life blk" id="life"></section>

    <!-- Continue -->
    <div class="section-head"><h3 data-i18n="home.cont.title"></h3></div>
    <a class="pnl cont blk" id="cont" href="#/overview"></a>

    <!-- Needs your attention -->
    <div class="section-head"><h3><span data-i18n="home.att.title"></span><span class="badge badge-warning" id="att-count">0</span></h3></div>
    <section class="pnl blk" id="attention"></section>

    <!-- All projects -->
    <section>
      <div class="section-head"><h3><span data-i18n="home.proj.title"></span> <span class="text-faint" id="proj-count" style="font-weight:400"></span></h3></div>
      <div class="toolbar">
        <div class="input-group search"><i data-lucide="search"></i><input class="input" id="q" type="search" data-i18n-placeholder="home.search.ph" autocomplete="off"></div>
        <select class="select" id="sort" aria-label="Sort">
          <option value="recent" data-i18n="home.sort.recent"></option>
          <option value="name" data-i18n="home.sort.name"></option>
          <option value="progress" data-i18n="home.sort.progress"></option>
        </select>
        <div class="segmented" id="view">
          <button class="view-btn is-active" data-view="list" data-i18n-tip="home.view.list"><i data-lucide="list" class="icon-sm"></i></button>
          <button class="view-btn" data-view="grid" data-i18n-tip="home.view.grid"><i data-lucide="layout-grid" class="icon-sm"></i></button>
        </div>
      </div>
      <div class="tabs filter" id="filters"></div>
      <div id="projects"></div>
    </section>

  </div></main>
`,
  mount(route) {
    PC.i18n.extend({
      en: {
        'home.title': 'Projects',
        'home.kicker': 'All projects',
        'home.greet.morning': 'Good morning', 'home.greet.afternoon': 'Good afternoon', 'home.greet.evening': 'Good evening',
        'home.hero.sub': '{a} items need your attention across {b} projects, and {c} agent runs are active. Pick up where you left off, or start something new.',
        'home.life.title': 'Lifecycle at a glance', 'home.life.hint': 'Click a phase to filter projects',
        'home.life.initial': 'Discovery, scope & SOW', 'home.life.release': 'Architecture & repo setup', 'home.life.sdlc': 'Parallel features, agents & PRs',
        'home.life.n1': '{n} project', 'home.life.nn': '{n} projects',
        'home.att.n': '{n} need you', 'home.locked': 'Locked',
        'home.att.rvw': 'Review changes', 'home.att.resolve': 'Resolve questions', 'home.att.approve': 'Review ADR', 'home.att.extract': 'Extract insights', 'home.att.setup': 'Set up repository',
        'home.qa.new': 'New project', 'home.qa.new.d': 'From documents, a transcript or an existing repo',
        'home.qa.import': 'Open project folder', 'home.qa.import.d': 'Pick a folder that already has procheck.json',
        'home.qa.recent': 'Open recent', 'home.qa.recent.d': 'Jump back into a project you used lately',
        'home.stat.projects': 'Active projects', 'home.stat.artifacts': 'Artifacts', 'home.stat.runs': 'Agent runs active', 'home.stat.prs': 'Needs your attention',
        'home.stat.projects.d': '{a} Initial · {b} Scaffolding · {c} Development', 'home.stat.artifacts.d': 'across all projects', 'home.stat.runs.d': '{n} failed — needs a look', 'home.stat.prs.d': 'across {n} projects',
        'home.cont.title': 'Continue where you left off',
        'home.cont.last': 'Last opened',
        'home.cont.btn': 'Continue',
        'home.st.done': 'Done', 'home.st.progress': 'In progress', 'home.st.todo': 'Not started',
        'home.proj.title': 'All projects',
        'home.search.ph': 'Search projects or clients…',
        'home.sort.recent': 'Recently updated', 'home.sort.name': 'Name (A–Z)', 'home.sort.progress': 'Most progress',
        'home.view.grid': 'Grid view', 'home.view.list': 'List view',
        'home.f.all': 'All',
        'home.card.new': 'Create a new project', 'home.card.new.d': 'Initial, Scaffolding or Development — stored in a folder you choose',
        'home.norepo': 'No repository linked',
        'home.col.project': 'Project', 'home.col.phase': 'Phase & state', 'home.col.att': 'Attention', 'home.col.progress': 'Progress', 'home.col.dir': 'Project directory', 'home.col.updated': 'Updated',
        'home.empty.t': 'No projects match', 'home.empty.d': 'Try another search term or clear the phase filter.', 'home.empty.clear': 'Clear filters',
        'home.att.title': 'Needs your attention', 'home.att.review': 'Review changes',
        'home.ago.min': '{n} min ago', 'home.ago.h': '{n} h ago', 'home.ago.d': '{n} d ago',
        'home.recent.label': 'Recent projects',
        'home.as.ctx.ws': 'All projects', 'home.as.ctx.n': '{n} projects', 'home.as.ctx.review': '{n} need you',
        'home.as.s1': 'Start a new project from a meeting transcript', 'home.as.s2': 'Which features need my review?', 'home.as.s3': 'Summarize this week\'s agent runs',
        'home.as.hello': '<p>Hi 👋 This is your projects overview — I can see <b>{n} projects</b>, <b>{a} items</b> needing your attention and <b>{c} agent runs</b> active.</p><p>Want me to start a new project from a meeting transcript or a folder of documents?</p>'
      },
      vi: {
        'home.title': 'Dự án',
        'home.kicker': 'Tất cả dự án',
        'home.greet.morning': 'Chào buổi sáng', 'home.greet.afternoon': 'Chào buổi chiều', 'home.greet.evening': 'Chào buổi tối',
        'home.hero.sub': 'Có {a} việc cần bạn xử lý trên {b} dự án, và {c} lượt chạy agent đang hoạt động. Tiếp tục công việc dang dở hoặc bắt đầu một dự án mới.',
        'home.life.title': 'Vòng đời dự án', 'home.life.hint': 'Bấm vào một giai đoạn để lọc dự án',
        'home.life.initial': 'Khảo sát, phạm vi & SOW', 'home.life.release': 'Kiến trúc & thiết lập repo', 'home.life.sdlc': 'Feature song song, agent & PR',
        'home.life.n1': '{n} dự án', 'home.life.nn': '{n} dự án',
        'home.att.n': '{n} việc cần bạn', 'home.locked': 'Đang khoá',
        'home.att.rvw': 'Xem thay đổi', 'home.att.resolve': 'Xử lý câu hỏi', 'home.att.approve': 'Xem ADR', 'home.att.extract': 'Trích ý chính', 'home.att.setup': 'Thiết lập repository',
        'home.qa.new': 'Tạo dự án mới', 'home.qa.new.d': 'Từ tài liệu, bản ghi họp hoặc repo có sẵn',
        'home.qa.import': 'Mở thư mục dự án', 'home.qa.import.d': 'Chọn thư mục đã có procheck.json',
        'home.qa.recent': 'Mở gần đây', 'home.qa.recent.d': 'Quay lại dự án bạn vừa làm việc',
        'home.stat.projects': 'Dự án đang chạy', 'home.stat.artifacts': 'Tài liệu', 'home.stat.runs': 'Lượt chạy agent đang hoạt động', 'home.stat.prs': 'Cần bạn xử lý',
        'home.stat.projects.d': '{a} Khởi tạo · {b} Scaffolding · {c} Phát triển', 'home.stat.artifacts.d': 'trên tất cả dự án', 'home.stat.runs.d': '{n} lỗi — cần xem lại', 'home.stat.prs.d': 'trên {n} dự án',
        'home.cont.title': 'Tiếp tục nơi bạn đã dừng',
        'home.cont.last': 'Mở gần nhất',
        'home.cont.btn': 'Tiếp tục',
        'home.st.done': 'Hoàn tất', 'home.st.progress': 'Đang thực hiện', 'home.st.todo': 'Chưa bắt đầu',
        'home.proj.title': 'Tất cả dự án',
        'home.search.ph': 'Tìm dự án hoặc khách hàng…',
        'home.sort.recent': 'Cập nhật gần nhất', 'home.sort.name': 'Tên (A–Z)', 'home.sort.progress': 'Tiến độ cao nhất',
        'home.view.grid': 'Dạng lưới', 'home.view.list': 'Dạng danh sách',
        'home.f.all': 'Tất cả',
        'home.card.new': 'Tạo dự án mới', 'home.card.new.d': 'Khởi tạo, Scaffolding hoặc Phát triển — lưu trong thư mục bạn chọn',
        'home.norepo': 'Chưa liên kết repository',
        'home.col.project': 'Dự án', 'home.col.phase': 'Giai đoạn & trạng thái', 'home.col.att': 'Cần xử lý', 'home.col.progress': 'Tiến độ', 'home.col.dir': 'Thư mục dự án', 'home.col.updated': 'Cập nhật',
        'home.empty.t': 'Không có dự án phù hợp', 'home.empty.d': 'Thử từ khoá khác hoặc bỏ bộ lọc giai đoạn.', 'home.empty.clear': 'Xoá bộ lọc',
        'home.att.title': 'Cần bạn xử lý', 'home.att.review': 'Xem thay đổi',
        'home.ago.min': '{n} phút trước', 'home.ago.h': '{n} giờ trước', 'home.ago.d': '{n} ngày trước',
        'home.recent.label': 'Dự án gần đây',
        'home.as.ctx.ws': 'Tất cả dự án', 'home.as.ctx.n': '{n} dự án', 'home.as.ctx.review': '{n} việc cần bạn',
        'home.as.s1': 'Tạo dự án mới từ bản ghi cuộc họp', 'home.as.s2': 'Feature nào đang chờ tôi review?', 'home.as.s3': 'Tóm tắt các lượt chạy agent tuần này',
        'home.as.hello': '<p>Chào bạn 👋 Đây là tổng quan các dự án — mình thấy <b>{n} dự án</b>, <b>{a} việc</b> cần bạn xử lý và <b>{c} lượt chạy agent</b> đang hoạt động.</p><p>Bạn muốn mình tạo dự án mới từ bản ghi cuộc họp hoặc một thư mục tài liệu không?</p>'
      }
    });

    (function () {
      const D = PC.data;
      const H = D.home;
      const PHASES = ['initial', 'release', 'sdlc'];
      const PH_COLOR = { initial: 'var(--phase-initial)', release: 'var(--phase-release)', sdlc: 'var(--phase-sdlc)' };
      const PH_ICON = { initial: 'compass', release: 'blocks', sdlc: 'infinity' };
      const UPD_VI = { '12 min ago': '12 phút trước', '2 h ago': '2 giờ trước', 'Yesterday': 'Hôm qua', '3 days ago': '3 ngày trước', 'Last week': 'Tuần trước' };
      const state = { q: '', phase: 'all', sort: 'recent', view: 'list' };
      try { const v = localStorage.getItem('pc.home.layout'); if (v === 'grid' || v === 'list') state.view = v; } catch (e) {}
      const $ = id => document.getElementById(id);
      const L = (en, vi) => ({ en, vi });
      const byId = id => D.projects.find(p => p.id === id);
      const hrefTo = (id, route) => PC.href(route + '?p=' + id);
      const overall = p => Math.round((p.progress.initial + p.progress.release + p.progress.sdlc) / 3);
      const updText = p => PC.lang === 'vi' ? (UPD_VI[p.updated] || p.updated) : p.updated;
      const pst = (k, p) => PC.phaseStatus(k, p);
      const NO_PCT_ICON = { locked: 'lock', skipped: 'skip-forward' };
      const noPct = (k, p) => NO_PCT_ICON[pst(k, p)];
      const segVal = (k, p) => noPct(k, p) ? `<b class="is-lock" title="${pst(k, p) === 'skipped' ? PC.t('phase.skipped') : PC.t('home.locked')}"><i data-lucide="${noPct(k, p)}"></i></b>` : `<b>${p.progress[k]}%</b>`;
      const segBars = p => `<div class="seg">${PHASES.map(k => `<span><i style="width:${noPct(k, p) ? 0 : p.progress[k]}%;background:${PH_COLOR[k]}"></i></span>`).join('')}</div>`;
      const segLabels = p => PHASES.map(k => `<span>${PC.t('phase.' + k)} ${segVal(k, p)}</span>`).join('');
      const segPct = p => PHASES.map(k => `<span title="${PC.t('phase.' + k)}">${segVal(k, p)}</span>`).join('');
      const agoKey = u => u === 'hour' ? 'h' : u === 'day' ? 'd' : u;

      const attOf = id => H.attention.filter(a => a.project === id);
      const projectsNeedingYou = () => new Set(H.attention.map(a => a.project)).size;
      const phasePath = p => D.phases.find(ph => ph.id === p.phase).path;
      const failedRuns = () => D.projects.reduce((s, p) => s + (((p.state.sdlc || {}).runs || {}).failed || 0), 0);
      const runsActive = () => D.projects.reduce((s, p) => s + p.state.counts.runs, 0);

      function renderHero() {
        const h = new Date().getHours();
        const k = h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening';
        $('greet').textContent = PC.t('home.greet.' + k);
        $('hero-sub').textContent = PC.t('home.hero.sub', { a: H.attention.length, b: projectsNeedingYou(), c: runsActive() });
      }

      function renderStats() {
        const art = D.projects.reduce((s, p) => s + p.state.counts.artifacts, 0);
        const cnt = k => D.projects.filter(p => p.phase === k).length;
        const failed = failedRuns();
        const items = [
          { k: 'projects', v: D.projects.length, d: PC.t('home.stat.projects.d', { a: cnt('initial'), b: cnt('release'), c: cnt('sdlc') }) },
          { k: 'artifacts', v: art, d: PC.t('home.stat.artifacts.d') },
          { k: 'runs', v: runsActive(), d: failed ? `<b class="bad">${PC.t('home.stat.runs.d', { n: failed })}</b>` : PC.t('home.stat.runs.d', { n: failed }) },
          { k: 'prs', v: H.attention.length, d: PC.t('home.stat.prs.d', { n: projectsNeedingYou() }) },
        ];
        $('stats').innerHTML = items.map(s => `<div><span class="stat-label">${PC.t('home.stat.' + s.k)}</span><span class="stat-value">${s.v}</span><span class="stat-sub">${s.d}</span></div>`).join('');
      }

      function renderLife() {
        let html = '';
        PHASES.forEach(k => {
          const list = D.projects.filter(p => p.phase === k);
          html += `<button type="button" class="life-c phc-${k} ${state.phase === k ? 'is-on' : ''}" data-life="${k}" aria-pressed="${state.phase === k}">
            <span class="life-ic"><i data-lucide="${PH_ICON[k]}"></i></span>
            <span class="life-n">${list.length}</span>
            <span style="min-width:0"><span class="life-t">${PC.t('phase.' + k)}</span><span class="life-d">${PC.t('home.life.' + k)}</span></span>
            <span class="life-av">${list.map(p => `<span class="project-avatar" style="background:${p.color}" title="${PC.esc(p.name)}">${PC.esc(p.short)}</span>`).join('')}</span></button>`;
        });
        $('life').innerHTML = html;
      }

      function renderContinue() {
        const p = PC.project();
        const ph = D.phases.map(ph => {
          const st = pst(ph.id, p), none = noPct(ph.id, p), v = none ? 0 : p.progress[ph.id];
          const lab = st === 'done' ? PC.t('home.st.done') : st === 'locked' ? PC.t('home.locked') : st === 'skipped' ? PC.t('phase.skipped') : PC.t('home.st.progress');
          return `<div class="cph"><div class="cph-head" style="color:${ph.color}"><i data-lucide="${none || ph.icon}"></i><span style="color:var(--fg-default)">${PC.t('phase.' + ph.id)}</span></div>
            <div class="progress"><span style="width:${v}%;background:${ph.color}"></span></div>
            <div class="cph-meta"><span>${lab}</span><b>${none ? '—' : v + '%'}</b></div></div>`;
        }).join('');
        $('cont').setAttribute('href', hrefTo(p.id, phasePath(p)));
        $('cont').innerHTML = `<div>
            <div class="row gap-3"><div class="project-avatar" style="background:${p.color}">${PC.esc(p.short)}</div>
              <div class="grow" style="min-width:0"><div class="cont-name truncate">${PC.esc(p.name)}</div><div class="text-xs text-subtle truncate">${PC.esc(p.client)}</div></div></div>
            <div class="cont-last"><i data-lucide="eye"></i><span><b style="font-weight:600;color:var(--fg-default)">${PC.t('home.cont.last')}</b> · ${PC.esc(PC.L(p.state.label))}<br>${PC.esc(PC.L(H.last[p.id]))}</span></div>
          </div>
          <div class="cont-phases">${ph}</div>
          <div class="cont-go"><span class="btn btn-secondary">${PC.t('home.cont.btn')} <i data-lucide="arrow-right"></i></span></div>`;
      }

      function renderFilters() {
        const counts = { all: D.projects.length };
        PHASES.forEach(k => counts[k] = D.projects.filter(p => p.phase === k).length);
        const tabs = ['all'].concat(PHASES);
        $('filters').innerHTML = tabs.map(k => `<button class="tab ${state.phase === k ? 'is-active' : ''}" data-phase="${k}">${k === 'all' ? PC.t('home.f.all') : PC.t('phase.' + k)}<span class="count">${counts[k]}</span></button>`).join('');
      }

      function filtered() {
        const q = state.q.trim().toLowerCase();
        let list = D.projects.map((p, i) => Object.assign({ _i: i }, p)).filter(p => (state.phase === 'all' || p.phase === state.phase) && (!q || (p.name + ' ' + p.client + ' ' + p.id + ' ' + PC.L(p.state.label)).toLowerCase().includes(q)));
        if (state.sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
        else if (state.sort === 'progress') list.sort((a, b) => overall(b) - overall(a));
        else list.sort((a, b) => a._i - b._i);
        return list;
      }

      const phc = p => 'phc-' + p.phase;
      const attBadge = p => { const l = attOf(p.id); return l.length ? `<span class="badge ${l.some(a => a.tone === 'danger') ? 'badge-danger' : 'badge-warning'} att-flag"><i data-lucide="bell-ring" class="icon-sm"></i>${PC.t('home.att.n', { n: l.length })}</span>` : ''; };

      function cardHTML(p) {
        return `<a class="pcell" href="${hrefTo(p.id, 'overview')}" data-id="${p.id}">
          <div class="row gap-3" style="align-items:flex-start">
            <div class="project-avatar" style="background:${p.color}">${PC.esc(p.short)}</div>
            <div class="grow" style="min-width:0"><div class="pname clamp2">${PC.esc(p.name)}</div><div class="pclient truncate">${PC.esc(p.client)}</div></div>
            ${attBadge(p)}
          </div>
          <div class="pstate ${phc(p)}"><span class="phase-chip phase-${p.phase}">${PC.t('phase.' + p.phase)}</span><span class="truncate">${PC.esc(PC.L(p.state.label))}</span></div>
          <div>${segBars(p)}<div class="seg-labels">${segLabels(p)}</div></div>
          <div class="pfoot"><span class="pdir grow" title="${PC.esc(p.dir)}"><i data-lucide="folder"></i><span class="truncate">${PC.esc(p.dir)}</span></span><span class="pcount"><i data-lucide="files"></i>${p.state.counts.artifacts}</span><span class="upd"><i data-lucide="clock"></i>${PC.esc(updText(p))}</span></div>
        </a>`;
      }
      function rowHTML(p) {
        return `<a class="prow" href="${hrefTo(p.id, 'overview')}" data-id="${p.id}">
          <div class="row gap-3" style="min-width:0"><div class="project-avatar" style="background:${p.color}">${PC.esc(p.short)}</div>
            <div class="grow" style="min-width:0"><div class="pname truncate">${PC.esc(p.name)}</div><div class="pclient truncate">${PC.esc(p.client)}</div><div class="pdir pdir-inline" title="${PC.esc(p.dir)}"><i data-lucide="folder"></i><span class="truncate">${PC.esc(p.dir)}</span></div></div></div>
          <div style="min-width:0"><span class="phase-chip phase-${p.phase}">${PC.t('phase.' + p.phase)}</span><div class="pstate ${phc(p)}" style="margin-top:3px"><span class="truncate">${PC.esc(PC.L(p.state.label))}</span></div></div>
          <div>${segBars(p)}<div class="seg-labels compact">${segPct(p)}</div></div>
          <div class="c-att">${attBadge(p) || '<span class="text-faint text-xs">—</span>'}</div>
          <div class="c-dir pdir" title="${PC.esc(p.dir)}"><i data-lucide="folder"></i><span class="truncate">${PC.esc(p.dir)}</span></div>
          <div class="c-upd upd">${PC.esc(updText(p))}</div>
        </a>`;
      }

      function renderProjects() {
        const list = filtered();
        $('proj-count').textContent = list.length + '/' + D.projects.length;
        let html;
        if (!list.length) {
          html = `<div class="pnl"><div class="empty"><div class="empty-icon"><i data-lucide="search-x"></i></div><h4>${PC.t('home.empty.t')}</h4><div class="text-sm">${PC.t('home.empty.d')}</div><button class="btn btn-secondary btn-sm" id="clear-f">${PC.t('home.empty.clear')}</button></div></div>`;
        } else if (state.view === 'grid') {
          html = `<div class="pnl pgrid">${list.map(cardHTML).join('')}<a class="pcell new-cell" href="#/new-project"><i data-lucide="plus"></i><b class="text-sm" style="color:var(--fg-default)">${PC.t('home.card.new')}</b><span class="text-xs">${PC.t('home.card.new.d')}</span></a></div>`;
        } else {
          html = `<div class="pnl plist"><div class="plist-head"><span>${PC.t('home.col.project')}</span><span>${PC.t('home.col.phase')}</span><span>${PC.t('home.col.progress')}</span><span class="c-att">${PC.t('home.col.att')}</span><span class="c-dir">${PC.t('home.col.dir')}</span><span class="c-upd">${PC.t('home.col.updated')}</span></div>${list.map(rowHTML).join('')}<a class="plist-foot" href="#/new-project"><i data-lucide="plus"></i>${PC.t('home.card.new')}</a></div>`;
        }
        $('projects').innerHTML = html;
        document.querySelectorAll('#view button').forEach(b => b.classList.toggle('is-active', b.dataset.view === state.view));
        PC.refresh($('projects'));
      }

      function renderAttention() {
        $('att-count').textContent = H.attention.length;
        $('attention').innerHTML = H.attention.map(a => { const p = byId(a.project); return `<a class="att" href="${hrefTo(a.project, a.route)}">
          <span class="att-ic ${a.tone}"><i data-lucide="${a.icon}"></i></span>
          <span class="att-proj"><span class="project-avatar" style="background:${p.color}">${PC.esc(p.short)}</span><span class="truncate">${PC.esc(p.name.split(' — ')[0])}</span><span class="att-id">${a.id}</span></span>
          <span class="att-main"><span class="att-title">${PC.L(a.title)}</span><span class="att-meta">${PC.L(a.meta)}</span></span>
          <span class="att-ago">${PC.t('home.ago.' + agoKey(a.ago[0]), { n: a.ago[1] })}</span>
          <span class="att-cta">${PC.t(a.cta)} <i data-lucide="arrow-right"></i></span>
        </a>`; }).join('');
        PC.refresh($('attention'));
      }

      function setAssistant(forceSeed) {
        const A = PC.assistant;
        A.setContext([{ icon: 'layout-grid', label: PC.t('home.as.ctx.ws') }, { icon: 'folder', label: PC.t('home.as.ctx.n', { n: D.projects.length }) }, { icon: 'eye', label: PC.t('home.as.ctx.review', { n: H.attention.length }) }]);
        A.setSuggestions([PC.t('home.as.s1'), PC.t('home.as.s2'), PC.t('home.as.s3')]);
        if (forceSeed || (A.msgs && A.msgs.length <= 1)) {
          const now = new Date(); const time = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
          A.seed([{ role: 'ai', time, text: PC.t('home.as.hello', { n: D.projects.length, a: H.attention.length, c: runsActive() }) }]);
        }
      }

      function openRecent(anchor) {
        const cur = PC.data.currentProjectId;
        const order = [cur].concat(D.projects.map(p => p.id).filter(id => id !== cur));
        const html = `<div class="menu-label">${PC.t('home.recent.label')}</div>` + order.slice(0, 5).map(id => { const p = byId(id); return `<button class="menu-item" data-v="${p.id}"><span class="project-avatar" style="width:22px;height:22px;border-radius:6px;font-size:9px;background:${p.color}">${PC.esc(p.short)}</span><span class="truncate" style="max-width:190px">${PC.esc(p.name)}</span></button>`; }).join('');
        PC.popover(anchor, html, id => { PC.setProject(id); PC.go('overview?p=' + id); });
      }

      function refreshPhase() { renderLife(); renderFilters(); renderProjects(); PC.refresh($('life')); }
      function renderAll() { renderHero(); renderStats(); renderLife(); renderContinue(); renderFilters(); renderProjects(); renderAttention(); PC.refresh(document.querySelector('.canvas')); }

      PC.onReady(() => {
        renderAll(); setAssistant(true);
        $('q').addEventListener('input', e => { state.q = e.target.value; renderProjects(); });
        $('sort').addEventListener('change', e => { state.sort = e.target.value; renderProjects(); });
        $('view').addEventListener('click', e => { const b = e.target.closest('[data-view]'); if (!b) return; state.view = b.dataset.view; try { localStorage.setItem('pc.home.layout', state.view); } catch (err) {} renderProjects(); });
        $('filters').addEventListener('click', e => { const b = e.target.closest('[data-phase]'); if (!b) return; state.phase = b.dataset.phase; refreshPhase(); });
        $('life').addEventListener('click', e => { const b = e.target.closest('[data-life]'); if (!b) return; state.phase = state.phase === b.dataset.life ? 'all' : b.dataset.life; refreshPhase(); });
        $('projects').addEventListener('click', e => { if (e.target.closest('#clear-f')) { state.q = ''; state.phase = 'all'; $('q').value = ''; refreshPhase(); } });
        $('qa-recent').addEventListener('click', e => openRecent(e.currentTarget));
      });
      document.addEventListener('pc:lang', () => { renderAll(); setAssistant(false); });
    })();
  
  },
});
