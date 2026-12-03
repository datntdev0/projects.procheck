PC.screen('overview', {
  shell: 'project',
  crumb: 'nav.overview',
  css: `
    /* ===== Project overview — page-only styles, tokens only ===== */
    .ph-c-initial { --ph: var(--phase-initial); --ph-fg: var(--brand-fg); --ph-soft: var(--brand-soft); --ph-on: var(--fg-on-brand); }
    .ph-c-release { --ph: var(--phase-release); --ph-fg: var(--accent-purple); --ph-soft: var(--accent-purple-soft); --ph-on: var(--fg-on-brand); }
    .ph-c-sdlc { --ph: var(--phase-sdlc); --ph-fg: var(--accent-teal-fg); --ph-soft: var(--accent-teal-soft); --ph-on: var(--gray-950); }

    /* Page head (flat: no hero panel, no gradient) */
    .ws-hero { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--space-4) var(--space-6); flex-wrap: wrap;
      padding-bottom: var(--space-4); margin-bottom: var(--space-5); border-bottom: 1px solid var(--border-default); }
    .ws-hero-main { display: flex; gap: var(--space-3); min-width: 0; flex: 1 1 520px; align-items: flex-start; }
    .ws-av { width: 40px; height: 40px; font-size: 14px; }
    .ws-hero h1 { margin: 0 0 4px; }
    .ws-meta { display: flex; align-items: center; gap: 4px var(--space-4); flex-wrap: wrap; font-size: var(--text-sm); color: var(--fg-muted); }
    .ws-meta > span { display: inline-flex; align-items: center; gap: 6px; min-width: 0; }
    .ws-meta svg { color: var(--fg-subtle); width: 14px; height: 14px; }
    .ws-meta .state-l { font-weight: var(--weight-medium); color: var(--fg-default); }
    .ws-meta .sep { width: 1px; height: 14px; background: var(--border-default); }
    .ws-path code { font-size: 12px; color: var(--fg-default); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
    .ws-path .btn { --_h: 22px; padding: 0 6px; font-size: var(--text-xs); }
    .ws-path .btn.btn-icon { width: 22px; padding: 0; }
    .ws-actions { display: flex; gap: var(--space-2); flex-wrap: wrap; align-items: center; }

    /* Workflow: one panel, three phase columns divided by rules (no card per phase, no boxes inside) */
    .flow { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin-bottom: var(--space-8);
      border: 1px solid var(--border-default); border-radius: var(--radius-lg); background: var(--bg-surface); overflow: hidden; }
    .ph-card { display: flex; flex-direction: column; gap: var(--space-3); padding: var(--space-4); position: relative; min-width: 0; }
    .ph-card + .ph-card { border-left: 1px solid var(--border-default); }
    .ph-card::before { content: ""; position: absolute; inset: 0 0 auto 0; height: 2px; background: var(--ph); opacity: 0; }
    .ph-card.is-current::before, .ph-card.is-done::before { opacity: 1; }
    .ph-card.is-done::before { opacity: .45; }
    .ph-card.is-locked { background: var(--bg-surface-2); }
    .ph-top { display: flex; align-items: center; gap: var(--space-2); }
    .ph-ic { display: inline-flex; color: var(--ph-fg); flex-shrink: 0; }
    .ph-ic svg { width: 18px; height: 18px; }
    .ph-card.is-locked .ph-ic { color: var(--fg-faint); }
    .ph-kicker { display: block; font-size: var(--text-2xs); font-weight: var(--weight-semibold); letter-spacing: var(--tracking-kicker); text-transform: uppercase; color: var(--fg-subtle); }
    .ph-top .grow { min-width: 0; } .ph-top .badge { flex-shrink: 0; } .ph-name { display: block; font-size: var(--text-md); font-weight: var(--weight-semibold); color: var(--fg-strong); line-height: 1.3; }
    .ph-card.is-locked .ph-name { color: var(--fg-muted); }
    .ph-desc { font-size: var(--text-sm); color: var(--fg-muted); line-height: 1.5; }
    .ph-card.is-locked .ph-desc { color: var(--fg-subtle); }
    .ph-prog { display: flex; align-items: center; gap: var(--space-3); font-size: var(--text-xs); color: var(--fg-subtle); }
    .ph-prog .progress { flex: 1; } .ph-prog .progress > span { background: var(--ph); }
    .ph-prog b { color: var(--fg-default); font-variant-numeric: tabular-nums; font-weight: var(--weight-semibold); white-space: nowrap; }
    .pcs { list-style: none; margin: 0; padding: var(--space-2) 0 0; display: flex; flex-direction: column; border-top: 1px solid var(--border-subtle); }
    .pcs li { display: grid; grid-template-columns: 16px minmax(0, 1fr) auto; gap: 10px; align-items: center; padding: 4px 0; font-size: var(--text-sm); }
    .pcs .n { width: 16px; height: 16px; display: inline-flex; align-items: center; justify-content: center; color: var(--fg-faint); }
    .pcs .n svg { width: 14px; height: 14px; }
    .pcs .lb { color: var(--fg-muted); min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .pcs .sx { font-size: var(--text-2xs); color: var(--fg-subtle); white-space: nowrap; }
    .pcs li.done .n { color: var(--success-fg); }
    .pcs li.done .lb { color: var(--fg-default); }
    .pcs li.active .n { color: var(--ph-fg); }
    .pcs li.active .lb { color: var(--fg-strong); font-weight: var(--weight-semibold); }
    .pcs li.active .sx { color: var(--ph-fg); font-weight: var(--weight-medium); }
    .pcs li.review .n { color: var(--warning-fg); }
    .pcs li.review .lb { color: var(--fg-strong); font-weight: var(--weight-semibold); }
    .pcs li.review .sx { color: var(--warning-fg); font-weight: var(--weight-medium); }
    .pcs li.skipped .lb { color: var(--fg-subtle); text-decoration: line-through; }
    .ph-card.is-locked .pcs li .lb { color: var(--fg-subtle); }
    .pcs .spin-i { animation: spin 1.4s linear infinite; }
    /* notes are plain lines separated by a rule, not boxes */
    .ph-notes { display: flex; flex-direction: column; gap: 6px; padding-top: var(--space-2); border-top: 1px solid var(--border-subtle); }
    .ph-note { display: flex; gap: var(--space-2); font-size: var(--text-xs); color: var(--fg-muted); line-height: 1.5; }
    .ph-note svg { width: 14px; height: 14px; flex-shrink: 0; margin-top: 2px; color: var(--fg-subtle); }
    .ph-note b { color: var(--fg-default); font-weight: var(--weight-semibold); }
    .ph-note.warn svg, .ph-note.warn b { color: var(--warning-fg); }
    .ph-foot { display: flex; justify-content: space-between; align-items: center; gap: var(--space-2); font-size: var(--text-xs); color: var(--fg-subtle); flex-wrap: wrap; }
    .ph-foot b { color: var(--fg-default); font-weight: var(--weight-semibold); }
    .ph-cta { display: block; margin-top: auto; padding-top: var(--space-2); }
    .ph-cta .btn { text-decoration: none !important; }

    /* Metrics */
    .metrics { scroll-margin-top: var(--space-4); margin-bottom: var(--space-8); }
    .metrics-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-4); margin-bottom: var(--space-3); flex-wrap: wrap; }
    .metrics-head h3 { font-size: var(--text-md); }
    .metrics-head .btn { text-decoration: none !important; }
    .mgrid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: var(--space-3); }
    /* the four metric figures share one strip; wide/side panels below are single-level panels */
    .mstrip { grid-column: span 12; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); border: 1px solid var(--border-default); border-radius: var(--radius-lg); background: var(--bg-surface); overflow: hidden; }
    .mt { padding: var(--space-4); display: flex; flex-direction: column; gap: var(--space-3); min-width: 0; border-left: 1px solid var(--border-subtle); margin-left: -1px; }
    .mt-wide { grid-column: span 8; padding: 0; gap: 0; }
    .mt-side { grid-column: span 4; padding: 0; gap: 0; }
    .mt-head { display: flex; align-items: center; gap: var(--space-2); font-size: var(--text-xs); font-weight: var(--weight-medium); color: var(--fg-subtle); }
    .mt-head .kpi-ic svg { width: 14px; height: 14px; }
    .mt-body { display: flex; align-items: center; gap: var(--space-4); }
    .mt .stat-value { font-size: 22px; line-height: 1.2; }
    .mt .stat-value small { font-size: var(--text-sm); font-weight: var(--weight-regular); color: var(--fg-subtle); letter-spacing: 0; }
    .mt .note { font-size: var(--text-xs); color: var(--fg-subtle); line-height: 1.5; }
    .mt .note b { color: var(--fg-default); font-weight: var(--weight-semibold); }
    .mt .delta-ok { color: var(--success-fg); font-weight: var(--weight-medium); display: inline-flex; align-items: center; gap: 4px; }
    .mt .delta-warn { color: var(--warning-fg); font-weight: var(--weight-medium); display: inline-flex; align-items: center; gap: 4px; }
    .mt .mini-empty { font-size: var(--text-xs); color: var(--fg-subtle); line-height: 1.5; }
    .mt .mini-empty a { font-weight: var(--weight-medium); }
    .ring { position: relative; width: 56px; height: 56px; flex-shrink: 0; }
    .ring svg { width: 56px; height: 56px; transform: rotate(-90deg); }
    .ring b { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: var(--text-xs); color: var(--fg-strong); font-variant-numeric: tabular-nums; }
    .vbars { display: flex; align-items: flex-end; gap: 8px; height: 48px; }
    .vbars div { flex: 1; border-radius: 1px 1px 0 0; background: var(--brand-soft-2); min-height: 4px; }
    .vbars div.is-cur { background: var(--brand); }
    .vbars-l { display: flex; gap: 8px; font-size: 9.5px; color: var(--fg-faint); margin-top: 4px; }
    .vbars-l span { flex: 1; text-align: center; }
    .mt-spark { width: 100%; height: 36px; color: var(--accent-teal); }
    .mt-spark polyline { vector-effect: non-scaling-stroke; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
    .mt-spark circle { fill: var(--bg-surface); stroke: currentColor; stroke-width: 2; }
    .split { display: flex; height: 6px; border-radius: 1px; overflow: hidden; background: var(--bg-surface-3); gap: 2px; }
    .split i { display: block; height: 100%; }
    .split .c-claude { background: var(--accent-purple); }
    .split .c-codex { background: var(--accent-teal); }
    .split .c-ok { background: var(--success); } .split .c-open { background: var(--warning); } .split .c-block { background: var(--danger); }
    .legend-d { display: flex; gap: var(--space-3); flex-wrap: wrap; font-size: var(--text-2xs); color: var(--fg-subtle); }
    .legend-d span { display: inline-flex; align-items: center; gap: 5px; }
    .legend-d i { width: 8px; height: 8px; border-radius: 50%; display: inline-block; }
    .split-row { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; gap: var(--space-3); align-items: center; font-size: var(--text-sm); padding: 8px 0; }
    .split-row + .split-row { border-top: 1px solid var(--border-subtle); }
    .split-row .amt { font-weight: var(--weight-semibold); color: var(--fg-strong); font-variant-numeric: tabular-nums; }
    .split-row .runs { font-size: var(--text-xs); color: var(--fg-subtle); min-width: 56px; text-align: right; }
    .mt-locked { grid-column: span 12; display: flex; align-items: center; gap: var(--space-3); padding: 4px 0; font-size: var(--text-sm); color: var(--fg-subtle); }
    .mt-locked + .mt-locked { margin-top: calc(-1 * var(--space-3)); }
    .mt-locked svg { width: 16px; height: 16px; color: var(--fg-faint); flex-shrink: 0; }
    .mt-locked b { color: var(--fg-muted); font-weight: var(--weight-semibold); }
    .mt-locked .gate { margin-left: auto; font-size: var(--text-xs); color: var(--fg-faint); text-align: right; }
    .chk { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
    .chk li { display: flex; gap: 8px; align-items: flex-start; font-size: var(--text-sm); color: var(--fg-default); }
    .chk svg { width: 15px; height: 15px; margin-top: 2px; flex-shrink: 0; }
    .chk .ok svg { color: var(--success-fg); } .chk .bad svg { color: var(--danger-fg); }
    .chips { display: flex; gap: 6px; flex-wrap: wrap; }
    .chip { display: inline-flex; align-items: center; height: 22px; padding: 0 8px; border-radius: var(--radius-xs); background: var(--bg-surface-2); border: 1px solid var(--border-default); font-size: var(--text-xs); color: var(--fg-default); font-weight: var(--weight-medium); }

    /* Lower grid */
    .cols { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: var(--space-4); align-items: start; }
    .cols > div { display: flex; flex-direction: column; gap: var(--space-4); min-width: 0; }
    .card-title { display: flex; align-items: center; gap: var(--space-2); font-size: var(--text-md); font-weight: var(--weight-semibold); color: var(--fg-strong); }
    .card-title svg { color: var(--fg-subtle); }
    .link-more { font-size: var(--text-xs); font-weight: var(--weight-medium); display: inline-flex; align-items: center; gap: 4px; }
    .rows { display: flex; flex-direction: column; }
    .rrow { display: flex; align-items: center; gap: var(--space-3); padding: 10px var(--space-4); color: inherit; text-decoration: none !important; }
    .rrow + .rrow { border-top: 1px solid var(--border-subtle); }
    .rows .file-tile { width: 18px; height: 18px; background: none !important; color: var(--fg-subtle) !important; }
    a.rrow:hover { background: var(--bg-hover); }
    .rrow .ttl { font-size: var(--text-sm); font-weight: var(--weight-medium); color: var(--fg-strong); }
    .rrow .sub { font-size: var(--text-xs); color: var(--fg-subtle); display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .r-ic { width: 18px; height: 18px; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; color: var(--fg-subtle); align-self: flex-start; margin-top: 1px; }
    .r-ic svg { width: 16px; height: 16px; }
    .r-ic.running { color: var(--brand-fg); }
    .r-ic.review { color: var(--warning-fg); }
    .r-ic.failed { color: var(--danger-fg); }
    .r-ic.ok { color: var(--success-fg); }
    .r-ic.info { color: var(--info-fg); }
    .r-ic .spin-i { animation: spin 1.2s linear infinite; }
    .run .bar { display: flex; align-items: center; gap: 8px; margin-top: 6px; }
    .run .bar .progress { flex: 1; height: 5px; }
    .run .bar b { font-size: var(--text-xs); font-variant-numeric: tabular-nums; color: var(--fg-default); width: 34px; text-align: right; }
    .progress.teal > span { background: var(--accent-teal); }
    .progress.purple > span { background: var(--accent-purple); }
    .run-id { font-family: var(--font-mono); font-size: var(--text-2xs); color: var(--fg-subtle); }
    .cli-b { height: 18px; padding: 0 5px; border-radius: var(--radius-xs); font-size: var(--text-2xs); font-weight: var(--weight-semibold); display: inline-flex; align-items: center; gap: 4px; border: 1px solid var(--border-default); color: var(--fg-muted); }
    .ph-dot { width: 7px; height: 7px; border-radius: 50%; display: inline-block; background: var(--ph); }
    .art-chip { display: inline-flex; align-items: center; gap: 4px; max-width: 100%; height: 22px; padding: 0 4px; border-radius: var(--radius-xs); border: 0; background: none; color: var(--fg-link) !important; font-size: var(--text-xs); color: var(--fg-default); text-decoration: none !important; font-weight: var(--weight-medium); }
    .art-chip:hover { text-decoration: underline !important; }
    .art-chip svg { width: 13px; height: 13px; }
    .card .empty { padding: var(--space-8) var(--space-6); }
    .card .empty h4 { color: var(--fg-strong); margin: 0; }
    .card .empty .text-sm { max-width: 380px; }

    /* Burndown */
    .bd { padding: var(--space-4) var(--space-5) var(--space-5); }
    .bd svg { width: 100%; height: auto; overflow: visible; }
    .bd .grid-l { stroke: var(--border-subtle); stroke-width: 1; }
    .bd .axis-t { fill: var(--fg-subtle); font-size: 10px; font-family: var(--font-sans); }
    .bd .ideal { stroke: var(--fg-faint); stroke-width: 1.5; stroke-dasharray: 4 4; fill: none; }
    .bd .actual { stroke: var(--brand); stroke-width: 2.4; fill: none; stroke-linecap: round; stroke-linejoin: round; }
    .bd .area { fill: var(--brand-soft); }
    .bd .proj { stroke: var(--accent-teal); stroke-width: 1.8; stroke-dasharray: 2 4; fill: none; stroke-linecap: round; }
    .bd .pt { fill: var(--bg-surface); stroke: var(--brand); stroke-width: 2; }
    .bd .today-l { stroke: var(--accent-purple); stroke-width: 1; stroke-dasharray: 3 3; }
    .bd .today-t { fill: var(--accent-purple); font-size: 10px; font-weight: 600; }
    .legend { display: flex; gap: var(--space-4); flex-wrap: wrap; font-size: var(--text-xs); color: var(--fg-muted); margin-top: var(--space-2); }
    .legend i { display: inline-block; width: 14px; height: 0; border-top: 2px solid; margin-right: 6px; vertical-align: middle; }
    .legend .l-a { border-color: var(--brand); } .legend .l-i { border-color: var(--fg-faint); border-top-style: dashed; } .legend .l-p { border-color: var(--accent-teal); border-top-style: dotted; }
    .bd-head { display: flex; align-items: baseline; gap: var(--space-3); margin-bottom: var(--space-2); }
    .bd-head .big { font-size: var(--text-2xl); font-weight: var(--weight-semibold); color: var(--fg-strong); }

    .dec { display: grid; grid-template-columns: 44px minmax(0, 1fr) auto; gap: var(--space-3); align-items: start; padding: 10px var(--space-4); }
    .dec + .dec { border-top: 1px solid var(--border-subtle); }
    .dec-date { text-align: left; line-height: 1.15; }
    .dec-date b { display: block; font-size: var(--text-md); color: var(--fg-strong); }
    .dec-date span { font-size: var(--text-2xs); color: var(--fg-subtle); text-transform: uppercase; letter-spacing: .05em; }
    .dec.is-pending .dec-date b { color: var(--warning-fg); }
    .dec .ttl { font-size: var(--text-sm); font-weight: var(--weight-medium); color: var(--fg-strong); }
    .dec .sub { font-size: var(--text-xs); color: var(--fg-subtle); margin-top: 2px; }
    .risk { padding: 10px var(--space-4); display: grid; grid-template-columns: 16px minmax(0, 1fr) auto; gap: var(--space-3); align-items: start; }
    .risk + .risk { border-top: 1px solid var(--border-subtle); }
    .risk-ic { display: inline-flex; margin-top: 2px; }
    .risk-ic svg { width: 15px; height: 15px; }
    .risk-ic.high { color: var(--danger-fg); } .risk-ic.med { color: var(--warning-fg); } .risk-ic.low { color: var(--fg-subtle); }
    .risk .ttl { font-size: var(--text-sm); font-weight: var(--weight-medium); color: var(--fg-strong); }
    .risk .sub { font-size: var(--text-xs); color: var(--fg-muted); margin-top: 2px; }
    .risk .sub b { color: var(--fg-subtle); font-weight: var(--weight-medium); }

    /* canvas width depends on whether the Assistant panel is open, so respond to the container, not the viewport */
    .canvas-inner { container-type: inline-size; container-name: pg; }
    @container pg (max-width: 780px) { .cols { grid-template-columns: minmax(0, 1fr); } .mstrip { grid-template-columns: repeat(2, minmax(0, 1fr)); } .mt { border-bottom: 1px solid var(--border-subtle); } .mt-wide, .mt-side { grid-column: span 12; } }
    @container pg (max-width: 700px) { .flow { grid-template-columns: minmax(0, 1fr); } .ph-card + .ph-card { border-left: 0; border-top: 1px solid var(--border-default); } }
    @container pg (max-width: 560px) { .mstrip { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  `,
  html: `
  <main class="canvas"><div class="canvas-inner">

    <!-- Project header -->
    <section class="ws-hero">
      <div class="ws-hero-main">
        <div class="project-avatar ws-av" id="ws-av"></div>
        <div class="grow">
          <h1 id="ws-name"></h1>
          <div class="ws-meta">
            <span><i data-lucide="building-2"></i><span id="ws-client"></span></span>
            <span id="ws-phase"></span>
            <span class="ws-path" data-i18n-tip="ws.dir"><i data-lucide="folder"></i><code id="ws-dir"></code>
              <button class="btn btn-ghost btn-icon btn-sm" id="ws-copy" data-i18n-tip="ws.copy"><i data-lucide="copy" class="icon-sm"></i></button>
              <button class="btn btn-ghost btn-sm" id="ws-reveal"><span data-i18n="ws.reveal"></span></button></span>
            <span class="ws-path" id="ws-repo-wrap" data-i18n-tip="ws.repo"><i data-lucide="folder-git-2"></i><code id="ws-repo"></code>
              <button class="btn btn-ghost btn-icon btn-sm" id="ws-copy-repo" data-i18n-tip="ws.copy"><i data-lucide="copy" class="icon-sm"></i></button></span>
          </div>
        </div>
      </div>
      <div class="ws-actions">
        <button class="btn btn-secondary" id="btn-export"><i data-lucide="package-open"></i><span data-i18n="ws.export"></span><i data-lucide="chevron-down" class="icon-sm"></i></button>
        <button class="btn btn-secondary" id="btn-vscode"><i data-lucide="code-2"></i><span data-i18n="ws.vscode"></span></button>
        <button class="btn btn-ai is-primary" id="btn-ask"><i data-lucide="sparkles"></i><span data-i18n="ws.ask"></span></button>
      </div>
    </section>

    <!-- Workflow -->
    <div class="section-title"><h3 data-i18n="ws.flow.title"></h3><span class="text-xs text-subtle" data-i18n="ws.flow.hint"></span></div>
    <section class="flow" id="ws-timeline"></section>

    <!-- Phase metrics -->
    <section class="metrics" id="metrics">
      <div class="metrics-head">
        <div class="row gap-3"><h3 data-i18n="ws.metrics.title"></h3><span class="text-xs text-subtle" id="ws-metrics-sub"></span></div>
        <a class="btn btn-secondary btn-sm" id="ws-metrics-cta" href="#/board"></a>
      </div>
      <div class="mgrid" id="ws-metrics"></div>
    </section>

    <!-- Lower panels -->
    <section class="cols">
      <div>
        <div class="card" id="ws-runs"></div>
        <div class="card" id="ws-arts"></div>
      </div>
      <div>
        <div class="card" id="ws-risks"></div>
        <div class="card" id="ws-decisions"></div>
      </div>
    </section>

  </div></main>
`,
  mount(route) {
    PC.i18n.extend({
      en: {
        'ws.kicker': 'Project overview', 'ws.export': 'Export pack', 'ws.vscode': 'Open in VS Code', 'ws.ask': 'Ask assistant',
        'ws.dir': 'Project directory', 'ws.repo': 'Repository', 'ws.copy': 'Copy path', 'ws.copied': 'Path copied to clipboard',
        'ws.reveal': 'Reveal in Explorer', 'ws.reveal.toast': 'Revealing {path} in Explorer…',
        'ws.export.pdf': 'Full pack (PDF)', 'ws.export.docx': 'Client pack (DOCX)', 'ws.export.zip': 'All artifacts (Markdown .zip)',
        'ws.export.start': 'Exporting {n} artifacts…', 'ws.export.done': 'Export pack is ready in Downloads',
        'ws.vscode.toast': 'Opening {path} in VS Code…',
        'ws.flow.title': 'Project workflow', 'ws.flow.hint': 'Each phase has its own screen',
        'ws.state.ready': 'Ready to start', 'ws.cta.begin': 'Start phase', 'ws.in.title': 'Inputs from Initial phase', 'ws.in.hint': 'Approved and frozen', 'ws.m.inputs': 'Approved inputs', 'ws.m.inputs.note': 'Initial documents ready', 'ws.m.adr.none': 'No architecture drafted yet', 'ws.m.steps.ready': 'Starts once a repository is set', 'ws.repo.none': 'Not connected', 'ws.repo.none.t': 'No repository yet', 'ws.repo.none.d': 'Greenfield project: connect an empty folder or let Procheck create a new git repository.', 'ws.repo.connect': 'Set up repository', 'ws.repo.none.s': 'Greenfield · nothing to analyse',
        'ws.state.skipped': 'Skipped', 'ws.step.skipped': 'Skipped', 'ws.cta.skipped': 'Why it is skipped', 'ws.skipped.note': 'The project started at {x}: this phase has no artifacts and stays disabled.', 'ws.in.src': 'Client documents', 'ws.in.src.hint': 'The only inputs · Initial skipped', 'ws.m.src': 'Client documents', 'ws.m.src.note': 'No BRD or SOW · Initial skipped',
        'ws.phase.n': 'Phase {n}', 'ws.state.done': 'Completed', 'ws.state.active': 'In progress', 'ws.state.locked': 'Locked',
        'ws.steps.count': '{done}/{total} steps', 'ws.pct': '{n}%',
        'ws.step.done': 'Done', 'ws.step.active': 'In progress', 'ws.step.review': 'In review', 'ws.step.todo': 'Planned',
        'ws.phase.initial.desc': 'Discover the client\'s needs, define scope, estimate and get the SOW signed.',
        'ws.phase.release.desc': 'Design the architecture, link the repo and let the agent generate scaffolding, pipelines and infra.',
        'ws.phase.sdlc.desc': 'Many features in parallel, one worktree each: design, implement, verify, gateway, PR & review, then test on dev.',
        'ws.cur': 'Current step', 'ws.next': 'Next action', 'ws.done.on': 'Completed {d}', 'ws.gate': 'Gate', 'ws.prev.prog': '{x} · {n}% complete', 'ws.prev.locked': '{x} · locked',
        'ws.cta.done': 'Review phase', 'ws.cta.go': 'Continue phase', 'ws.cta.locked': 'See what unlocks it', 'ws.cta.start': 'Open phase',
        'ws.arch': 'Architecture', 'ws.arch.sum': '{a}/{b} decisions approved', 'ws.arch.wait': '{n} awaiting your approval',
        'ws.metrics.title': 'Phase metrics',
        'ws.metrics.sub.initial': 'Initial phase · discovery & scoping', 'ws.metrics.sub.release': 'Scaffolding phase · architecture & generation', 'ws.metrics.sub.sdlc': 'Development · sprint {n} · day {d} of {t}',
        'ws.metrics.open.initial': 'Open Initial phase', 'ws.metrics.open.release': 'Open Scaffolding', 'ws.metrics.open.sdlc': 'Open Development',
        'ws.locked.m': '{x} metrics appear when this phase starts',
        'ws.m.disc': 'Discovery', 'ws.m.disc.sub': '{a} of {b} meetings analysed', 'ws.m.disc.note': '{m} meetings · {s} sources',
        'ws.m.q': 'Questions', 'ws.m.q.open': 'open', 'ws.m.q.ans': 'Answered', 'ws.m.q.nb': 'Open', 'ws.m.q.bl': 'Blocking', 'ws.m.q.empty': 'No questions yet. Questions are raised when insights are extracted from meetings and sources.', 'ws.m.q.go': 'Extract insights',
        'ws.m.req': 'Requirements', 'ws.m.req.empty': 'No requirements yet — they are captured once insights are extracted and the BRD is drafted.', 'ws.m.req.sub': 'captured · BRD {s}',
        'ws.m.appr': 'Artifacts approved', 'ws.m.appr.sub': 'of 5 in the Initial pipeline',
        'ws.pipe.title': 'Initial artifact pipeline', 'ws.pipe.hint': 'Approve all five to unlock Scaffolding',
        'ws.meet.title': 'Meetings', 'ws.meet.ins': 'Insights extracted', 'ws.meet.none': 'Not analysed', 'ws.meet.add': 'Add meeting',
        'ws.m.adr': 'Architecture decisions', 'ws.m.adr.note': '{n} awaiting your approval', 'ws.m.steps': 'Scaffolding steps', 'ws.m.steps.note': 'Step {a} of {b} running',
        'ws.m.live': 'Live agent run', 'ws.m.live.note': '{id} · {step} · {cli}', 'ws.m.live.note2': 'branch {b} · {m} min',
        'ws.m.wait': 'Waiting on you', 'ws.m.wait.sub': 'approval blocks the dev-container step',
        'ws.adr.title': 'Architecture decisions', 'ws.repo.title': 'Repository', 'ws.repo.existing': 'Existing repository', 'ws.repo.branch': 'branch {b} · {c}', 'ws.repo.clean': 'clean',
        'ws.m.progress': 'Sprint progress', 'ws.m.points': '{a} of {b} pts done', 'ws.sprint.day': 'Sprint {n} · day {d} of {t}',
        'ws.m.velocity': 'Velocity', 'ws.m.velocity.sub': 'pts per sprint · avg of last 3',
        'ws.m.success': 'Agent success rate', 'ws.m.review': 'Avg review time',
        'ws.m.cost': 'Agent spend', 'ws.m.cost.sub': 'last 30 days · {n} runs', 'ws.m.runs': '{n} runs',
        'ws.rel.title': 'Release {v} readiness', 'ws.rel.sub': 'Blocking items before the release candidate can be cut',
        'ws.health.title': 'Agent run health', 'ws.health.failed': 'Failed', 'ws.health.running': 'Running', 'ws.health.review': 'Awaiting review', 'ws.health.go': 'Open agent runs',
        'ws.runs.title': 'Active work', 'ws.runs.all': 'All features', 'ws.runs.agent': 'Agent', 'ws.runby': 'Run by',
        'ws.b.running': 'Running', 'ws.b.review': 'Ready for review', 'ws.b.failed': 'Failed', 'ws.b.blocking': 'Blocking', 'ws.b.todo': 'Waiting', 'ws.b.ready': 'Ready', 'ws.b.draft': 'Draft', 'ws.b.notanalysed': 'Not analysed', 'ws.b.changes': 'Changes requested', 'ws.b.approval': 'Needs approval', 'ws.b.inreview': 'In review',
        'ws.arts.title': 'Recent artifacts', 'ws.arts.all': 'View all', 'ws.st.approved': 'Approved', 'ws.st.review': 'In review', 'ws.st.draft': 'Draft', 'ws.st.in_review': 'In review', 'ws.st.not_started': 'Not started', 'ws.st.awaiting': 'Awaiting approval',
        'ws.by.assistant': 'Assistant', 'ws.you': 'You',
        'ws.arts.empty.t': 'No artifacts yet', 'ws.arts.empty.d': 'Nothing has been generated. Start with meeting notes from your intro call — the Assistant drafts them from the transcript.', 'ws.arts.empty.cta': 'Generate meeting notes', 'ws.src.title': 'Sources in this project',
        'ws.burn.title': 'Sprint {n} burndown', 'ws.burn.remaining': 'pts remaining', 'ws.burn.behind': '{n} pts behind ideal', 'ws.burn.ontrack': 'On track',
        'ws.burn.ideal': 'Ideal', 'ws.burn.actual': 'Actual', 'ws.burn.proj': 'Projection', 'ws.burn.today': 'Today', 'ws.burn.axis': 'Sprint day',
        'ws.dec.title': 'Decisions log', 'ws.dec.all': 'All decisions', 'ws.dec.pending': 'Pending',
        'ws.dec.empty.cta': 'Extract insights', 'ws.dec.empty.t': 'No decisions logged yet', 'ws.dec.empty.d': 'Decisions are captured from meeting insights and architecture records. Extract insights from your intro call to log the first ones.',
        'ws.risk.title': 'Risks', 'ws.risk.high': 'High', 'ws.risk.med': 'Medium', 'ws.risk.low': 'Low', 'ws.risk.add': 'Add risk', 'ws.risk.mit': 'Mitigation',
        'ws.risk.toast': 'Risk register entry drafted by the Assistant',
        'ws.risk.empty.t': 'No risks recorded', 'ws.risk.empty.d': 'The risk register fills in as discovery progresses. Ask the Assistant to propose early risks from the RFP.',
        'ws.t.now': 'just now', 'ws.t.min': '{n} min ago', 'ws.t.hour': '{n} h ago', 'ws.t.day': '{n} d ago', 'ws.t.week': '{n} w ago',
        'ws.greet': 'Hi, I have the {name} overview in context. How can I help?',
      },
      vi: {
        'ws.kicker': 'Tổng quan dự án', 'ws.export': 'Xuất gói tài liệu', 'ws.vscode': 'Mở bằng VS Code', 'ws.ask': 'Hỏi trợ lý',
        'ws.dir': 'Thư mục dự án', 'ws.repo': 'Repository', 'ws.copy': 'Sao chép đường dẫn', 'ws.copied': 'Đã sao chép đường dẫn',
        'ws.reveal': 'Mở trong Explorer', 'ws.reveal.toast': 'Đang mở {path} trong Explorer…',
        'ws.export.pdf': 'Gói đầy đủ (PDF)', 'ws.export.docx': 'Gói gửi khách hàng (DOCX)', 'ws.export.zip': 'Toàn bộ tài liệu (Markdown .zip)',
        'ws.export.start': 'Đang xuất {n} tài liệu…', 'ws.export.done': 'Gói tài liệu đã sẵn sàng trong Downloads',
        'ws.vscode.toast': 'Đang mở {path} trong VS Code…',
        'ws.flow.title': 'Quy trình dự án', 'ws.flow.hint': 'Mỗi giai đoạn có màn hình riêng',
        'ws.state.ready': 'Sẵn sàng bắt đầu', 'ws.cta.begin': 'Bắt đầu giai đoạn', 'ws.in.title': 'Đầu vào từ giai đoạn Khởi tạo', 'ws.in.hint': 'Đã duyệt và chốt', 'ws.m.inputs': 'Đầu vào đã duyệt', 'ws.m.inputs.note': 'Tài liệu Khởi tạo đã sẵn sàng', 'ws.m.adr.none': 'Chưa soạn kiến trúc', 'ws.m.steps.ready': 'Bắt đầu khi đã có repository', 'ws.repo.none': 'Chưa kết nối', 'ws.repo.none.t': 'Chưa có repository', 'ws.repo.none.d': 'Dự án xây mới: kết nối một thư mục trống hoặc để Procheck tạo git repository mới.', 'ws.repo.connect': 'Thiết lập repository', 'ws.repo.none.s': 'Xây mới · không có mã để phân tích',
        'ws.state.skipped': 'Đã bỏ qua', 'ws.step.skipped': 'Bỏ qua', 'ws.cta.skipped': 'Vì sao bị bỏ qua', 'ws.skipped.note': 'Dự án bắt đầu từ {x}: giai đoạn này không có tài liệu và bị tắt.', 'ws.in.src': 'Tài liệu khách hàng', 'ws.in.src.hint': 'Đầu vào duy nhất · đã bỏ qua Khởi tạo', 'ws.m.src': 'Tài liệu khách hàng', 'ws.m.src.note': 'Không có BRD hay SOW · đã bỏ qua Khởi tạo',
        'ws.phase.n': 'Giai đoạn {n}', 'ws.state.done': 'Hoàn thành', 'ws.state.active': 'Đang thực hiện', 'ws.state.locked': 'Đang khoá',
        'ws.steps.count': '{done}/{total} bước', 'ws.pct': '{n}%',
        'ws.step.done': 'Xong', 'ws.step.active': 'Đang làm', 'ws.step.review': 'Đang review', 'ws.step.todo': 'Dự kiến',
        'ws.phase.initial.desc': 'Khảo sát nhu cầu khách hàng, chốt phạm vi, ước lượng và ký SOW.',
        'ws.phase.release.desc': 'Thiết kế kiến trúc, liên kết repo và để agent sinh scaffolding, pipeline, hạ tầng.',
        'ws.phase.sdlc.desc': 'Nhiều feature song song, mỗi feature một worktree: thiết kế, triển khai, kiểm chứng, gateway, PR & review, rồi test trên dev.',
        'ws.cur': 'Bước hiện tại', 'ws.next': 'Việc tiếp theo', 'ws.done.on': 'Hoàn thành {d}', 'ws.gate': 'Điều kiện mở', 'ws.prev.prog': '{x} · hoàn thành {n}%', 'ws.prev.locked': '{x} · đang khoá',
        'ws.cta.done': 'Xem lại giai đoạn', 'ws.cta.go': 'Tiếp tục giai đoạn', 'ws.cta.locked': 'Xem điều kiện mở khoá', 'ws.cta.start': 'Mở giai đoạn',
        'ws.arch': 'Kiến trúc', 'ws.arch.sum': 'Đã duyệt {a}/{b} quyết định', 'ws.arch.wait': '{n} đang chờ bạn duyệt',
        'ws.metrics.title': 'Chỉ số theo giai đoạn',
        'ws.metrics.sub.initial': 'Giai đoạn Khởi tạo · khảo sát & chốt phạm vi', 'ws.metrics.sub.release': 'Giai đoạn Scaffolding · kiến trúc & sinh mã', 'ws.metrics.sub.sdlc': 'Phát triển · sprint {n} · ngày {d} / {t}',
        'ws.metrics.open.initial': 'Mở giai đoạn Khởi tạo', 'ws.metrics.open.release': 'Mở Scaffolding', 'ws.metrics.open.sdlc': 'Mở Phát triển',
        'ws.locked.m': 'Chỉ số {x} sẽ xuất hiện khi giai đoạn này bắt đầu',
        'ws.m.disc': 'Khảo sát', 'ws.m.disc.sub': 'Đã phân tích {a}/{b} cuộc họp', 'ws.m.disc.note': '{m} cuộc họp · {s} tài liệu nguồn',
        'ws.m.q': 'Câu hỏi', 'ws.m.q.open': 'đang mở', 'ws.m.q.ans': 'Đã trả lời', 'ws.m.q.nb': 'Đang mở', 'ws.m.q.bl': 'Blocking', 'ws.m.q.empty': 'Chưa có câu hỏi. Câu hỏi được tạo khi trích ý chính từ cuộc họp và tài liệu nguồn.', 'ws.m.q.go': 'Trích ý chính',
        'ws.m.req': 'Yêu cầu', 'ws.m.req.empty': 'Chưa có yêu cầu — sẽ được ghi nhận sau khi trích ý chính và soạn BRD.', 'ws.m.req.sub': 'đã ghi nhận · BRD {s}',
        'ws.m.appr': 'Tài liệu đã duyệt', 'ws.m.appr.sub': 'trên 5 tài liệu của giai đoạn Khởi tạo',
        'ws.pipe.title': 'Chuỗi tài liệu giai đoạn Khởi tạo', 'ws.pipe.hint': 'Duyệt đủ 5 tài liệu để mở khoá Scaffolding',
        'ws.meet.title': 'Cuộc họp', 'ws.meet.ins': 'Đã trích ý chính', 'ws.meet.none': 'Chưa phân tích', 'ws.meet.add': 'Thêm cuộc họp',
        'ws.m.adr': 'Quyết định kiến trúc', 'ws.m.adr.note': '{n} đang chờ bạn duyệt', 'ws.m.steps': 'Các bước scaffolding', 'ws.m.steps.note': 'Đang chạy bước {a}/{b}',
        'ws.m.live': 'Agent đang chạy', 'ws.m.live.note': '{id} · {step} · {cli}', 'ws.m.live.note2': 'nhánh {b} · {m} phút',
        'ws.m.wait': 'Đang chờ bạn', 'ws.m.wait.sub': 'việc duyệt này đang chặn bước dev container',
        'ws.adr.title': 'Quyết định kiến trúc', 'ws.repo.title': 'Repository', 'ws.repo.existing': 'Repository có sẵn', 'ws.repo.branch': 'nhánh {b} · {c}', 'ws.repo.clean': 'sạch',
        'ws.m.progress': 'Tiến độ sprint', 'ws.m.points': 'Hoàn thành {a}/{b} điểm', 'ws.sprint.day': 'Sprint {n} · ngày {d} / {t}',
        'ws.m.velocity': 'Velocity', 'ws.m.velocity.sub': 'điểm mỗi sprint · TB 3 sprint gần nhất',
        'ws.m.success': 'Tỷ lệ agent thành công', 'ws.m.review': 'Thời gian review trung bình',
        'ws.m.cost': 'Chi phí agent', 'ws.m.cost.sub': '30 ngày qua · {n} lượt chạy', 'ws.m.runs': '{n} lượt chạy',
        'ws.rel.title': 'Mức sẵn sàng của release {v}', 'ws.rel.sub': 'Các mục chặn trước khi cắt release candidate',
        'ws.health.title': 'Sức khoẻ lượt chạy agent', 'ws.health.failed': 'Thất bại', 'ws.health.running': 'Đang chạy', 'ws.health.review': 'Chờ review', 'ws.health.go': 'Mở lượt chạy agent',
        'ws.runs.title': 'Việc đang thực hiện', 'ws.runs.all': 'Tất cả feature', 'ws.runs.agent': 'Agent', 'ws.runby': 'Chạy bởi',
        'ws.b.running': 'Đang chạy', 'ws.b.review': 'Chờ review', 'ws.b.failed': 'Thất bại', 'ws.b.blocking': 'Blocking', 'ws.b.todo': 'Đang chờ', 'ws.b.ready': 'Sẵn sàng', 'ws.b.draft': 'Bản nháp', 'ws.b.notanalysed': 'Chưa phân tích', 'ws.b.changes': 'Cần chỉnh sửa', 'ws.b.approval': 'Cần duyệt', 'ws.b.inreview': 'Đang review',
        'ws.arts.title': 'Tài liệu gần đây', 'ws.arts.all': 'Xem tất cả', 'ws.st.approved': 'Đã duyệt', 'ws.st.review': 'Đang review', 'ws.st.draft': 'Bản nháp', 'ws.st.in_review': 'Đang review', 'ws.st.not_started': 'Chưa bắt đầu', 'ws.st.awaiting': 'Chờ duyệt',
        'ws.by.assistant': 'Trợ lý', 'ws.you': 'Bạn',
        'ws.arts.empty.t': 'Chưa có tài liệu nào', 'ws.arts.empty.d': 'Chưa có gì được tạo. Hãy bắt đầu bằng biên bản họp từ intro call — Trợ lý soạn từ transcript.', 'ws.arts.empty.cta': 'Tạo biên bản họp', 'ws.src.title': 'Tài liệu nguồn của dự án',
        'ws.burn.title': 'Burndown Sprint {n}', 'ws.burn.remaining': 'điểm còn lại', 'ws.burn.behind': 'Chậm {n} điểm so với lý tưởng', 'ws.burn.ontrack': 'Đúng tiến độ',
        'ws.burn.ideal': 'Lý tưởng', 'ws.burn.actual': 'Thực tế', 'ws.burn.proj': 'Dự báo', 'ws.burn.today': 'Hôm nay', 'ws.burn.axis': 'Ngày sprint',
        'ws.dec.title': 'Nhật ký quyết định', 'ws.dec.all': 'Tất cả quyết định', 'ws.dec.pending': 'Chờ duyệt',
        'ws.dec.empty.cta': 'Trích ý chính', 'ws.dec.empty.t': 'Chưa có quyết định nào', 'ws.dec.empty.d': 'Quyết định được ghi lại từ ý chính cuộc họp và các bản ghi kiến trúc. Hãy trích ý chính từ intro call để ghi quyết định đầu tiên.',
        'ws.risk.title': 'Rủi ro', 'ws.risk.high': 'Cao', 'ws.risk.med': 'Trung bình', 'ws.risk.low': 'Thấp', 'ws.risk.add': 'Thêm rủi ro', 'ws.risk.mit': 'Giảm thiểu',
        'ws.risk.toast': 'Trợ lý đã soạn mục mới cho sổ rủi ro',
        'ws.risk.empty.t': 'Chưa ghi nhận rủi ro', 'ws.risk.empty.d': 'Sổ rủi ro sẽ đầy dần khi khảo sát tiến triển. Hãy nhờ Trợ lý đề xuất các rủi ro sớm từ RFP.',
        'ws.t.now': 'vừa xong', 'ws.t.min': '{n} phút trước', 'ws.t.hour': '{n} giờ trước', 'ws.t.day': '{n} ngày trước', 'ws.t.week': '{n} tuần trước',
        'ws.greet': 'Chào bạn, mình đang nắm tổng quan dự án {name}. Mình giúp gì được cho bạn?',
      }
    });

    (function () {
      const $ = (s, r) => (r || document).querySelector(s);
      const L = (en, vi) => ({ en, vi });
      const T = o => (o && typeof o === 'object') ? (o[PC.lang] || o.en) : o;
      const esc = PC.esc;
      const p = PC.project();
      const S = p.state;
      const ORDER = ['initial', 'release', 'sdlc'];
      const PHASE_PATH = { initial: 'initial', release: 'scaffolding', sdlc: 'development' };
      const PHASE_ICON = { initial: 'compass', release: 'blocks', sdlc: 'infinity' };
      const SK = { initial: 'initial', release: 'scaffolding', sdlc: 'sdlc' };
      const fmtDate = (iso, yr) => new Intl.DateTimeFormat(PC.lang === 'vi' ? 'vi-VN' : 'en-GB', yr ? { day: '2-digit', month: 'short', year: 'numeric' } : { day: '2-digit', month: 'short' }).format(new Date(iso));
      const rel = (unit, n) => PC.t('ws.t.' + unit, { n });
      const shortName = () => p.name.split(' — ')[0];
      const U = path => PC.href(path + (path.includes('?') ? '&' : '?') + 'p=' + p.id);
      const cliB = c => `<span class="cli-b ${c === 'codex' ? 'codex' : ''}"><i data-lucide="terminal" class="icon-sm"></i>${c === 'codex' ? 'Codex' : 'Claude Code'}</span>`;

      const D = PC.data.overview[p.id];

      /* ====================================================================
         Derived phase structure (from state)
         ==================================================================== */
      const INIT_STEPS = [['discovery', L('Discovery', 'Khảo sát')], ['requirements', L('Requirements (BRD)', 'Yêu cầu (BRD)')], ['scope', L('Scope & MVP', 'Phạm vi & MVP')], ['estimation', L('Estimation', 'Ước lượng')], ['signoff', L('SOW sign-off', 'Ký duyệt SOW')]];
      const SC_STEPS = [['structure', L('Repository structure', 'Cấu trúc repository')], ['skeleton', L('Project skeleton', 'Khung dự án')], ['iac', L('Infrastructure (IaC)', 'Hạ tầng (IaC)')], ['cicd', L('CI/CD pipelines', 'Pipeline CI/CD')], ['devcontainer', L('Dev container', 'Dev container')], ['linttest', L('Lint & test config', 'Cấu hình lint & test')]];
      const SDLC_TODO = [['todo', L('Design', 'Thiết kế')], ['todo', L('Implement', 'Triển khai')], ['todo', L('Verify', 'Kiểm chứng')], ['todo', L('Gateway', 'Gateway')], ['todo', L('PR & Review', 'PR & Review')], ['todo', L('Dev Test', 'Dev Test')]];
      const STMAP = { done: 'done', in_progress: 'active', running: 'active', in_review: 'review', not_started: 'todo', pending: 'todo' };
      const status = id => PC.phaseStatus(id);
      const prevOf = id => id === 'release' ? 'initial' : 'release';

      function stepsOf(id) {
        const st = status(id);
        if (st === 'skipped') return (id === 'initial' ? INIT_STEPS : SC_STEPS).map(([, t]) => ({ s: 'skipped', t }));
        if (id === 'initial') return INIT_STEPS.map(([k, t]) => ({ s: st === 'done' ? 'done' : (STMAP[S.initial.steps && S.initial.steps[k]] || 'todo'), t }));
        if (id === 'release') return SC_STEPS.map(([k, t]) => ({ s: st === 'done' ? 'done' : (st === 'locked' ? 'todo' : (STMAP[S.scaffolding.steps && S.scaffolding.steps[k]] || 'todo')), t }));
        const src = st === 'locked' ? SDLC_TODO : (D.sdlcSteps || SDLC_TODO);
        return src.map(([s, t]) => ({ s, t }));
      }
      const doneOf = id => stepsOf(id).filter(s => s.s === 'done').length;
      function phaseInfo(id) {
        if (id === 'initial') { const k = S.initial.step; const cur = INIT_STEPS.find(x => x[0] === k); return { cur: cur && cur[1], next: S.initial.next }; }
        if (id === 'release') { const k = Object.keys(S.scaffolding.steps || {}).find(x => S.scaffolding.steps[x] === 'running'); const cur = SC_STEPS.find(x => x[0] === k); return Object.assign({ cur: cur && L(cur[1].en + ' · ' + S.scaffolding.run.progress + '%', cur[1].vi + ' · ' + S.scaffolding.run.progress + '%') }, D.phase && D.phase.release); }
        return (D.phase && D.phase.sdlc) || {};
      }
      const pctOf = id => p.progress[id];
      const completedOn = id => (S[SK[id]] || {}).completedOn;
      const archAwaiting = () => ((S.scaffolding.architecture) || []).filter(a => a.status === 'awaiting_approval').length;

      /* ---------- hero ---------- */
      function renderHero() {
        const av0 = $('#ws-av'); av0.style.background = p.color; av0.textContent = p.short;
        $('#ws-name').textContent = p.name;
        $('#ws-client').textContent = p.client;
        $('#ws-phase').innerHTML = `<span class="phase-chip phase-${p.phase}">${PC.t('phase.' + p.phase)}</span><span class="state-l">${esc(PC.L(S.label))}</span>`;
        $('#ws-dir').textContent = p.dir; $('#ws-dir').title = p.dir;
        $('#ws-repo').textContent = p.repo || '—'; $('#ws-repo').title = p.repo || '';
        $('#ws-repo-wrap').classList.toggle('hidden', !p.repo);
      }

      /* ---------- phase cards ---------- */
      const NODE = { done: 'check', active: 'loader-circle', review: 'eye', todo: 'circle', skipped: 'minus' };
      function renderTimeline() {
        const el = $('#ws-timeline'); let html = '';
        ORDER.forEach((id, i) => {
          const st = status(id), steps = stepsOf(id), info = phaseInfo(id), locked = st === 'locked', skipped = st === 'skipped', done = st === 'done', ready = st === 'not_started', current = st === 'in_progress' || ready;
          const badge = done ? `<span class="badge badge-success"><i data-lucide="check"></i>${PC.t('ws.state.done')}</span>`
            : locked ? `<span class="badge badge-outline"><i data-lucide="lock"></i>${PC.t('ws.state.locked')}</span>`
            : skipped ? `<span class="badge badge-outline"><i data-lucide="skip-forward"></i>${PC.t('ws.state.skipped')}</span>`
            : ready ? `<span class="badge badge-brand"><i data-lucide="circle-play"></i>${PC.t('ws.state.ready')}</span>`
            : `<span class="badge badge-teal"><span class="dot dot-pulse"></span>${PC.t('ws.state.active')}</span>`;
          let mid = '';
          if (st === 'in_progress') {
            mid = `<div class="ph-prog"><div class="progress"><span style="width:${pctOf(id)}%"></span></div><b>${PC.t('ws.pct', { n: pctOf(id) })}</b></div>`;
          }
          const list = `<ul class="pcs">${steps.map(s => `<li class="${s.s}"><span class="n"><i data-lucide="${NODE[s.s]}" ${s.s === 'active' ? 'class="spin-i"' : ''}></i></span><span class="lb">${T(s.t)}</span><span class="sx">${s.s === 'done' && !locked ? '' : PC.t('ws.step.' + s.s)}</span></li>`).join('')}</ul>`;
          let extra = '';
          if (id === 'release' && !locked && (S.scaffolding.architecture || []).length) {
            const a = S.scaffolding.architecture, ok = a.filter(x => x.status === 'approved').length, w = archAwaiting();
            extra += `<div class="ph-note ${w ? 'warn' : ''}"><i data-lucide="scale"></i><span><b>${PC.t('ws.arch')}</b> · ${PC.t('ws.arch.sum', { a: ok, b: a.length })}${w ? ` · ${PC.t('ws.arch.wait', { n: w })}` : ''}</span></div>`;
          }
          if (skipped) extra += `<div class="ph-note"><i data-lucide="skip-forward"></i><span>${PC.t('ws.skipped.note', { x: PC.t('phase.' + p.phase) })}</span></div>`;
          if (current) {
            if (info.cur) extra += `<div class="ph-note"><i data-lucide="crosshair"></i><span><b>${PC.t('ws.cur')}</b> · ${T(info.cur)}</span></div>`;
            if (info.next) extra += `<div class="ph-note"><i data-lucide="arrow-right-circle"></i><span><b>${PC.t('ws.next')}</b> · ${T(info.next)}</span></div>`;
          }
          if (locked) {
            const pv = prevOf(id), pvLocked = status(pv) === 'locked';
            extra += `<div class="ph-note gate"><i data-lucide="lock"></i><span><b>${PC.t('ws.gate')}</b> · ${T(S[SK[id]].gate)}<br>${pvLocked ? PC.t('ws.prev.locked', { x: PC.t('phase.' + pv) }) : PC.t('ws.prev.prog', { x: PC.t('phase.' + pv), n: pctOf(pv) })}</span></div>`;
          }
          const foot = done ? `<span class="ph-foot"><span>${completedOn(id) ? PC.t('ws.done.on', { d: fmtDate(completedOn(id), true) }) : ''}</span><b>${PC.t('ws.steps.count', { done: doneOf(id), total: steps.length })}</b></span>`
            : locked || skipped ? '' : `<span class="ph-foot"><span></span><b>${PC.t('ws.steps.count', { done: doneOf(id), total: steps.length })}</b></span>`;
          const cta = done ? PC.t('ws.cta.done') : locked ? PC.t('ws.cta.locked') : skipped ? PC.t('ws.cta.skipped') : ready ? PC.t('ws.cta.begin') : PC.t('ws.cta.go');
          html += `<div class="ph-card ph-c-${id} ${current ? 'is-current' : ''} ${locked || skipped ? 'is-locked' : ''} ${done ? 'is-done' : ''}" data-phase="${id}" id="phase-${id}">
            <div class="ph-top"><span class="ph-ic"><i data-lucide="${locked ? 'lock' : skipped ? 'skip-forward' : PHASE_ICON[id]}"></i></span>
              <span class="grow"><span class="ph-kicker">${PC.t('ws.phase.n', { n: i + 1 })}</span><span class="ph-name">${PC.t('phase.' + id)}</span></span>${badge}</div>
            <div class="ph-desc">${PC.t('ws.phase.' + id + '.desc')}</div>
            ${mid}${list}${extra ? `<div class="ph-notes">${extra}</div>` : ''}${foot}
            <div class="ph-cta"><a class="btn ${current ? 'btn-primary' : 'btn-secondary'} btn-sm" href="${U(PHASE_PATH[id])}"><span>${cta}</span><i data-lucide="arrow-right" class="icon-sm"></i></a></div>
          </div>`;
        });
        el.innerHTML = html; PC.refresh(el);
      }

      /* ---------- metric helpers ---------- */
      const ring = (pct, col) => { const r = 31, c = 2 * Math.PI * r; return `<div class="ring"><svg viewBox="0 0 72 72"><circle cx="36" cy="36" r="${r}" fill="none" stroke="var(--bg-surface-3)" stroke-width="7"/><circle cx="36" cy="36" r="${r}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(c * pct / 100).toFixed(1)} ${c.toFixed(1)}"/></svg><b>${Math.round(pct)}%</b></div>`; };
      const tile = (icon, tone, label, body) => `<div class="mt"><div class="mt-head">${label}</div>${body}</div>`;
      const stBadge = st => { const k = st === 'review' ? 'in_review' : st; return `<span class="badge ${st === 'approved' ? 'badge-success' : (st === 'in_review' || st === 'review' || st === 'awaiting' || st === 'awaiting_approval') ? 'badge-warning' : st === 'draft' ? 'badge-outline' : 'badge-outline'}" style="min-width:76px;justify-content:center">${PC.t('ws.st.' + (st === 'awaiting_approval' ? 'awaiting' : k))}</span>`; };
      const ART_NAMES = { 'meeting-notes': L('Meeting notes', 'Biên bản họp'), brd: L('Business requirements (BRD)', 'Yêu cầu nghiệp vụ (BRD)'), scope: L('Scope & MVP boundary', 'Phạm vi & ranh giới MVP'), estimation: L('Estimation', 'Ước lượng'), sow: L('Statement of work (SOW)', 'Statement of Work (SOW)') };
      const ART_ICONS = { 'meeting-notes': 'mic', brd: 'file-text', scope: 'target', estimation: 'calculator', sow: 'file-signature' };
      const lockedSlim = id => `<div class="mt-locked"><i data-lucide="lock"></i><span>${PC.t('ws.locked.m', { x: '<b>' + PC.t('phase.' + id) + '</b>' })}</span><span class="gate">${T(S[SK[id]].gate)}</span></div>`;

      /* ---------- metrics: Initial ---------- */
      function metricsInitial() {
        const I = S.initial, q = I.questions, mt = I.meetings, analysed = mt.filter(m => m.insights).length;
        const arts = ART_NAMES && ['meeting-notes', 'brd', 'scope', 'estimation', 'sow'].map(id => Object.assign({ id, status: 'not_started' }, (I.artifacts || []).find(a => a.id === id)));
        const approved = arts.filter(a => a.status === 'approved').length;
        const brd = arts.find(a => a.id === 'brd');
        const discPct = mt.length ? Math.round(analysed / mt.length * 100) : 0;
        const qBody = q.total === 0
          ? `<div class="mini-empty">${PC.t('ws.m.q.empty')} <a href="${U('initial/discovery')}">${PC.t('ws.m.q.go')} →</a></div>`
          : `<div class="stat"><span class="stat-value">${q.open} <small>${PC.t('ws.m.q.open')}</small></span><span class="note"><b>${q.blocking}</b> ${PC.t('ws.m.q.bl').toLowerCase()} · ${q.total} total</span></div>
             <div class="split"><i class="c-ok" style="width:${(q.total - q.open) / q.total * 100}%"></i><i class="c-open" style="width:${(q.open - q.blocking) / q.total * 100}%"></i><i class="c-block" style="width:${q.blocking / q.total * 100}%"></i></div>
             <div class="legend-d"><span><i style="background:var(--success)"></i>${PC.t('ws.m.q.ans')} ${q.total - q.open}</span><span><i style="background:var(--warning)"></i>${PC.t('ws.m.q.nb')} ${q.open - q.blocking}</span><span><i style="background:var(--danger)"></i>${PC.t('ws.m.q.bl')} ${q.blocking}</span></div>`;
        const reqBody = I.requirements === 0
          ? `<div class="stat"><span class="stat-value" style="color:var(--fg-faint)">0</span></div><div class="mini-empty">${PC.t('ws.m.req.empty')}</div>`
          : `<div class="stat"><span class="stat-value">${I.requirements}</span><span class="note">${PC.t('ws.m.req.sub', { s: brd ? brd.version : '—' })}${brd && brd.status !== 'approved' ? ' (' + PC.t('ws.st.' + brd.status) + ')' : ''}</span></div>`;
        const pipe = `<div class="card-header"><span class="card-title"><i data-lucide="workflow"></i>${PC.t('ws.pipe.title')}<span class="badge ${approved ? 'badge-success' : ''}">${approved}/5</span></span><span class="text-xs text-subtle">${PC.t('ws.pipe.hint')}</span></div>
          <div class="rows">${arts.map(a => `<a class="rrow" href="${U('artifacts/' + a.id)}"><span class="file-tile"><i data-lucide="${ART_ICONS[a.id]}"></i></span><div class="grow"><div class="ttl">${T(ART_NAMES[a.id])}</div></div>${a.version ? `<span class="badge badge-outline">${a.version}</span>` : ''}${stBadge(a.status)}</a>`).join('')}</div>`;
        const meet = `<div class="card-header"><span class="card-title"><i data-lucide="mic"></i>${PC.t('ws.meet.title')}<span class="badge">${mt.length}</span></span><a class="link-more" href="${U('initial/discovery')}">${PC.t('ws.meet.add')}<i data-lucide="plus" class="icon-sm"></i></a></div>
          <div class="rows">${mt.map(m => `<a class="rrow" href="${U('initial/discovery')}"><span class="r-ic ${m.insights ? 'ok' : 'review'}"><i data-lucide="${m.insights ? 'check' : 'sparkles'}"></i></span><div class="grow"><div class="ttl">${esc(m.title)}</div><div class="sub">${fmtDate(m.date)} · ${m.kind}</div></div><span class="badge ${m.insights ? 'badge-success' : 'badge-warning'}">${PC.t(m.insights ? 'ws.meet.ins' : 'ws.meet.none')}</span></a>`).join('')}</div>`;
        return tile('compass', '', PC.t('ws.m.disc'), `<div class="mt-body">${ring(discPct, 'var(--phase-initial)')}<div class="note"><b>${PC.t('ws.m.disc.sub', { a: analysed, b: mt.length })}</b><br>${PC.t('ws.m.disc.note', { m: mt.length, s: I.sources.length })}</div></div>`)
          + tile('circle-help', q.blocking ? 'danger' : 'muted', PC.t('ws.m.q'), qBody)
          + tile('list-checks', I.requirements ? 'purple' : 'muted', PC.t('ws.m.req'), reqBody)
          + tile('file-check', approved ? 'success' : 'muted', PC.t('ws.m.appr'), `<div class="mt-body">${ring(approved / 5 * 100, 'var(--success)')}<div class="note"><b>${approved} / 5</b><br>${PC.t('ws.m.appr.sub')}</div></div>`)
          + `<div class="card mt-wide">${pipe}</div><div class="card mt-side">${meet}</div>`
          + lockedSlim('release') + lockedSlim('sdlc');
      }

      /* ---------- metrics: Scaffolding ---------- */
      function initialInputsHTML(inputs) {
        return `<div class="card-header"><span class="card-title"><i data-lucide="file-check"></i>${PC.t('ws.in.title')}<span class="badge badge-success">${inputs.length}</span></span><span class="text-xs text-subtle">${PC.t('ws.in.hint')}</span></div>
          <div class="rows">${inputs.map(a => `<a class="rrow" href="${U('artifacts/' + a.id)}"><span class="file-tile"><i data-lucide="${a.icon}"></i></span><div class="grow"><div class="ttl">${T(a.title)}</div></div><span class="badge badge-outline">${a.v}</span>${stBadge(a.st)}</a>`).join('')}</div>`;
      }
      function sourceInputsHTML(names) {
        return `<div class="card-header"><span class="card-title"><i data-lucide="paperclip"></i>${PC.t('ws.in.src')}<span class="badge">${names.length}</span></span><span class="text-xs text-subtle">${PC.t('ws.in.src.hint')}</span></div>
          <div class="rows">${names.map(n => `<a class="rrow" href="${U('sources')}"><span class="file-tile"><i data-lucide="${/\.xlsx?$/i.test(n) ? 'sheet' : 'file-text'}"></i></span><div class="grow"><div class="ttl truncate">${esc(n)}</div></div><span class="badge badge-outline">${PC.lang === 'vi' ? 'Nguồn' : 'Source'}</span></a>`).join('')}</div>`;
      }
      function metricsScaffoldingStart() {
        const stp = Object.keys(S.scaffolding.steps || {}), fromInitial = status('initial') !== 'skipped';
        const inputs = fromInitial ? D.arts.filter(a => a.ph === 'initial') : D.sources;
        const ins = fromInitial ? initialInputsHTML(inputs) : sourceInputsHTML(inputs);
        const repo = `<div class="card-header"><span class="card-title"><i data-lucide="folder-git-2"></i>${PC.t('ws.repo.title')}</span><span class="badge badge-warning">${PC.t('ws.repo.none')}</span></div>
          <div class="empty"><div class="empty-icon"><i data-lucide="folder-plus"></i></div><h4>${PC.t('ws.repo.none.t')}</h4><div class="text-sm">${PC.t('ws.repo.none.d')}</div>
            <a class="btn btn-primary btn-sm" href="${U('scaffolding/plan')}" style="text-decoration:none"><i data-lucide="folder-git-2"></i>${PC.t('ws.repo.connect')}</a></div>`;
        return tile('scale', 'muted', PC.t('ws.m.adr'), `<div class="stat"><span class="stat-value" style="color:var(--fg-faint)">0</span></div><div class="mini-empty">${PC.t('ws.m.adr.none')}</div>`)
          + tile('blocks', 'muted', PC.t('ws.m.steps'), `<div class="mt-body">${ring(0, 'var(--phase-release)')}<div class="note"><b>0 / ${stp.length}</b><br>${PC.t('ws.m.steps.ready')}</div></div>`)
          + tile('folder-git-2', 'warning', PC.t('ws.repo.title'), `<div class="stat"><span class="stat-value" style="color:var(--warning-fg)">${PC.t('ws.repo.none')}</span></div><div class="mini-empty">${PC.t('ws.repo.none.s')}</div>`)
          + (fromInitial ? tile('file-check', 'success', PC.t('ws.m.inputs'), `<div class="mt-body">${ring(100, 'var(--success)')}<div class="note"><b>${inputs.length} / ${inputs.length}</b><br>${PC.t('ws.m.inputs.note')}</div></div>`)
            : tile('paperclip', 'muted', PC.t('ws.m.src'), `<div class="stat"><span class="stat-value">${inputs.length}</span></div><div class="mini-empty">${PC.t('ws.m.src.note')}</div>`))
          + `<div class="card mt-wide">${ins}</div><div class="card mt-side">${repo}</div>`
          + lockedSlim('sdlc');
      }
      function metricsScaffolding() {
        if (status('release') === 'not_started') return metricsScaffoldingStart();
        const sc = S.scaffolding, arch = sc.architecture, ok = arch.filter(a => a.status === 'approved').length, w = archAwaiting(), awaitingId = (arch.find(a => a.status === 'awaiting_approval') || { id: '' }).id.toUpperCase();
        const stp = Object.values(sc.steps), sdone = stp.filter(x => x === 'done').length, run = sc.run;
        const cur = SC_STEPS.find(x => x[0] === run.step);
        const adr = `<div class="card-header"><span class="card-title"><i data-lucide="scale"></i>${PC.t('ws.adr.title')}<span class="badge ${w ? 'badge-warning' : 'badge-success'}">${ok}/${arch.length}</span></span><a class="link-more" href="${U('scaffolding/design')}">${PC.t('ws.dec.all')}<i data-lucide="arrow-right" class="icon-sm"></i></a></div>
          <div class="rows">${arch.map(a => `<a class="rrow" href="${U('scaffolding/design')}"><span class="file-tile"><i data-lucide="${a.id === 'c4' ? 'network' : 'git-pull-request-arrow'}"></i></span><div class="grow"><div class="ttl">${a.title ? a.id.toUpperCase() + ' · ' + esc(a.title) : T(D.archTitles[a.id])}</div></div>${stBadge(a.status)}</a>`).join('')}</div>`;
        const repo = `<div class="card-header"><span class="card-title"><i data-lucide="folder-git-2"></i>${PC.t('ws.repo.title')}</span><span class="badge badge-purple">${PC.t('ws.repo.existing')}</span></div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:var(--space-3)"><code class="text-xs" style="word-break:break-all">${esc(sc.repo.path)}</code>
            <div class="text-xs text-subtle">${PC.t('ws.repo.branch', { b: '<b>' + esc(sc.repo.branch) + '</b>', c: PC.t('ws.repo.clean') })}</div>
            <div class="chips">${sc.repo.stack.map(s => `<span class="chip">${esc(s)}</span>`).join('')}</div></div>`;
        return tile('scale', w ? 'warning' : 'success', PC.t('ws.m.adr'), `<div class="mt-body">${ring(ok / arch.length * 100, 'var(--phase-release)')}<div class="note"><b>${ok} / ${arch.length}</b><br>${PC.t('ws.m.adr.note', { n: w })}</div></div>`)
          + tile('blocks', 'purple', PC.t('ws.m.steps'), `<div class="mt-body">${ring(sdone / stp.length * 100, 'var(--phase-release)')}<div class="note"><b>${sdone} / ${stp.length}</b><br>${PC.t('ws.m.steps.note', { a: sdone + 1, b: stp.length })}</div></div>`)
          + tile('bot', 'teal', PC.t('ws.m.live'), `<div class="stat"><span class="stat-value"><span data-run-pct="${run.id}">${run.progress}</span>%</span><span class="note">${PC.t('ws.m.live.note', { id: '<b>' + run.id + '</b>', step: cur ? T(cur[1]) : '', cli: run.agent === 'codex' ? 'Codex' : 'Claude Code' })}</span></div>
              <div class="progress purple"><span data-run="${run.id}" style="width:${run.progress}%"></span></div><div class="note">${PC.t('ws.m.live.note2', { b: esc(run.branch), m: run.startedMin })}</div>`)
          + tile('hand', 'warning', PC.t('ws.m.wait'), `<div class="stat"><span class="stat-value">${w}</span><span class="note">${PC.t('ws.m.wait.sub')}</span></div><a class="btn btn-secondary btn-sm" href="${U('scaffolding/design')}" style="align-self:flex-start;text-decoration:none">${awaitingId} <i data-lucide="arrow-right" class="icon-sm"></i></a>`)
          + `<div class="card mt-wide">${adr}</div><div class="card mt-side">${repo}</div>`
          + lockedSlim('sdlc');
      }

      /* ---------- metrics: SDLC ---------- */
      function reviewSpark(d) {
        const w = 200, h = 36, mn = Math.min(...d) - 10, mx = Math.max(...d) + 10;
        const pts = d.map((v, i) => [(i / (d.length - 1) * (w - 12) + 6), (h - 5 - (v - mn) / (mx - mn) * (h - 10))]);
        const l = pts[pts.length - 1];
        return `<svg class="mt-spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ')}"/><circle cx="${l[0].toFixed(1)}" cy="${l[1].toFixed(1)}" r="3.5"/></svg>`;
      }
      function burndownCard(sp, B) {
        const W = 640, H = 210, l = 34, r = 12, t = 18, b = 28, MAX = sp.points, DY = sp.days;
        const x = d => l + (W - l - r) * d / DY, y = v => t + (H - t - b) * (1 - v / MAX);
        const act = B.actual.map((v, d) => [x(d), y(v)]);
        const line = act.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' ');
        const area = line + ` L${x(sp.day).toFixed(1)} ${y(0)} L${x(0)} ${y(0)} Z`;
        const grid = [0, 1, 2, 3].map(i => Math.round(MAX * i / 3)).map(v => `<line class="grid-l" x1="${l}" x2="${W - r}" y1="${y(v)}" y2="${y(v)}"/><text class="axis-t" x="${l - 6}" y="${y(v) + 3}" text-anchor="end">${v}</text>`).join('');
        const xs = [0, 2, 4, 6, 8, 10].map(d => `<text class="axis-t" x="${x(d)}" y="${H - 8}" text-anchor="middle">${d}</text>`).join('');
        const last = B.actual[sp.day], ideal = MAX * (1 - sp.day / DY), behind = Math.round(last - ideal);
        const proj = `M${x(sp.day)} ${y(last)} L${x(DY)} ${y(B.projected)}`;
        return `<div class="card-header"><span class="card-title"><i data-lucide="trending-down"></i>${PC.t('ws.burn.title', { n: sp.n })}</span>${behind > 0 ? `<span class="badge badge-warning"><i data-lucide="clock-alert"></i>${PC.t('ws.burn.behind', { n: behind })}</span>` : `<span class="badge badge-success"><i data-lucide="check"></i>${PC.t('ws.burn.ontrack')}</span>`}</div>
          <div class="bd"><div class="bd-head"><span class="big">${last}</span><span class="text-sm text-muted">${PC.t('ws.burn.remaining')}</span></div>
          <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${PC.t('ws.burn.title', { n: sp.n })}">
            ${grid}${xs}
            <path class="area" d="${area}" opacity=".7"/>
            <line class="ideal" x1="${x(0)}" y1="${y(MAX)}" x2="${x(DY)}" y2="${y(0)}"/>
            <path class="proj" d="${proj}"/>
            <line class="today-l" x1="${x(sp.day)}" x2="${x(sp.day)}" y1="${t - 2}" y2="${y(0)}"/>
            <text class="today-t" x="${x(sp.day)}" y="${t - 6}" text-anchor="middle">${PC.t('ws.burn.today')}</text>
            <path class="actual" d="${line}"/>
            ${act.map((q, i) => `<circle class="pt" cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${i === sp.day ? 4 : 2.5}"><title>${PC.t('ws.burn.axis')} ${i}: ${B.actual[i]}</title></circle>`).join('')}
          </svg>
          <div class="legend"><span><i class="l-a"></i>${PC.t('ws.burn.actual')}</span><span><i class="l-i"></i>${PC.t('ws.burn.ideal')}</span><span><i class="l-p"></i>${PC.t('ws.burn.proj')}</span><span class="text-subtle" style="margin-left:auto">${PC.t('ws.burn.axis')}</span></div></div>`;
      }
      function spendCard(SP) {
        const total = SP.reduce((a, s) => a + s.amt, 0), runs = SP.reduce((a, s) => a + s.runs, 0);
        return `<div class="card-header"><span class="card-title"><i data-lucide="wallet"></i>${PC.t('ws.m.cost')}</span></div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:var(--space-4)">
            <div class="stat"><span class="stat-value">$${total.toFixed(2)}</span><span class="note">${PC.t('ws.m.cost.sub', { n: runs })}</span></div>
            <div class="split">${SP.map(s => `<i class="c-${s.id}" style="width:${(s.amt / total * 100).toFixed(1)}%"></i>`).join('')}</div>
            <div>${SP.map(s => `<div class="split-row">${cliB(s.id)}<span class="amt">$${s.amt.toFixed(2)}</span><span class="runs">${PC.t('ws.m.runs', { n: s.runs })}</span></div>`).join('')}</div>
          </div>`;
      }
      function shippedBars(weeks) {
        if (!weeks.length) return `<span class="note">${PC.t('ws.dev.empty')}</span>`;
        const mx = Math.max(...weeks, 1);
        return `<div><div class="vbars">${weeks.map((v, i) => `<div class="${i === weeks.length - 1 ? 'is-cur' : ''}" style="height:${Math.max(8, v / mx * 100)}%" title="W${i + 1}: ${v}"></div>`).join('')}</div><div class="vbars-l">${weeks.map((v, i) => `<span>W${i + 1}</span>`).join('')}</div></div>`;
      }
      function leadBars(M) {
        if (!M.stages.length) return `<span class="note">${T(M.note)}</span>`;
        const mx = Math.max(...M.stages.map(x => x[1]));
        return M.stages.map(([n, h]) => `<div class="split-row"><span>${T(n)}</span><span style="display:block;flex:1;height:8px;border-radius:4px;background:var(--bg-surface-3)"><i style="display:block;height:100%;border-radius:4px;background:var(--accent-teal);width:${(h / mx * 100).toFixed(0)}%"></i></span><span class="amt">${h}h</span></div>`).join('');
      }
      function metricsSdlc() {
        const F = S.sdlc.features, M = D.devM, pct = Math.round(F.done / F.total * 100);
        const shipped = M.shipped.weeks.reduce((a, b) => a + b, 0);
        return tile('git-merge', '', PC.t('ws.dev.progress'), `<div class="mt-body">${ring(pct, 'var(--brand)')}<div class="note">${PC.t('ws.dev.counts', { a: F.done, b: F.total, c: F.inflight, d: F.queued })}</div></div>`)
          + tile('bar-chart-3', 'purple', PC.t('ws.dev.shipped'), `<div class="stat"><span class="stat-value">${shipped}</span><span class="note">${T(M.shipped.note)}</span></div>${shippedBars(M.shipped.weeks)}`)
          + tile('shield-check', 'teal', PC.t('ws.dev.gate'), M.gate.pct == null ? `<span class="note">${T(M.gate.note)}</span>` : `<div class="mt-body">${ring(M.gate.pct, 'var(--accent-teal)')}<div class="note">${T(M.gate.note)}</div></div>`)
          + tile('timer', 'success', PC.t('ws.dev.lead'), M.leadTime.total ? `<div class="stat"><span class="stat-value">${M.leadTime.total}</span><span class="note">${T(M.leadTime.note)}</span></div>` : `<span class="note">${T(M.leadTime.note)}</span>`)
          + `<div class="card mt-wide"><div class="card-header"><span class="card-title"><i data-lucide="timer"></i>${PC.t('ws.dev.lead')}</span></div><div class="card-body">${leadBars(M.leadTime)}</div></div>`
          + `<div class="card mt-side">${M.spend.reduce((a, x) => a + x.amt, 0) ? spendCard(M.spend) : `<div class="card-body"><span class="note">${PC.t('ws.dev.empty')}</span></div>`}</div>`;
      }

      function renderMetrics() {
        const ph = p.phase, F = S.sdlc && S.sdlc.features;
        $('#ws-metrics-sub').textContent = ph === 'sdlc' ? PC.t('ws.dev.sub', { a: F.inflight, b: F.queued }) : PC.t('ws.metrics.sub.' + ph);
        const cta = $('#ws-metrics-cta');
        cta.setAttribute('href', U(PHASE_PATH[ph]));
        cta.innerHTML = `<i data-lucide="${ph === 'sdlc' ? 'git-fork' : PHASE_ICON[ph]}" class="icon-sm"></i><span>${PC.t('ws.metrics.open.' + ph)}</span><i data-lucide="arrow-up-right" class="icon-sm"></i>`;
        const mg = $('#ws-metrics');
        mg.innerHTML = ph === 'initial' ? metricsInitial() : ph === 'release' ? metricsScaffolding() : metricsSdlc();
        // group the leading figure tiles into one strip
        const tiles = [...mg.children].filter(c => c.classList.contains('mt'));
        if (tiles.length) { const strip = document.createElement('div'); strip.className = 'mstrip'; mg.insertBefore(strip, tiles[0]); tiles.forEach(t => strip.appendChild(t)); }
        PC.refresh($('#metrics'));
      }

      /* ---------- lower panels ---------- */
      const BTONE = { review: 'warning', failed: 'danger', teal: 'teal', warning: 'warning', danger: 'danger', outline: 'outline', success: 'success' };
      function renderRuns() {
        const running = D.work.filter(w => w.live).length;
        $('#ws-runs').innerHTML = `<div class="card-header"><span class="card-title"><i data-lucide="bot"></i>${PC.t('ws.runs.title')}${running ? `<span class="badge badge-teal"><span class="dot dot-pulse"></span>${running}</span>` : `<span class="badge">${D.work.length}</span>`}</span><a class="link-more" href="${U('development')}">${PC.t('ws.runs.all')}<i data-lucide="arrow-right" class="icon-sm"></i></a></div>
          <div class="rows">${D.work.map(w => `<a class="rrow ${w.pct != null ? 'run' : ''}" href="${U(w.to)}"><span class="r-ic ${w.tone === 'todo' ? '' : w.tone}"><i data-lucide="${w.ic}" ${w.live ? 'class="spin-i"' : ''}></i></span>
            <div class="grow"><div class="row gap-2"><span class="run-id">${w.id}</span>${w.agent ? `<span class="text-xs text-subtle">${PC.t('ws.runby')}</span>${cliB(w.agent)}` : ''}</div>
              <div class="ttl" style="margin-top:2px">${T(w.title)}</div><div class="sub">${T(w.sub)}</div>
              ${w.pct != null ? `<div class="bar"><div class="progress ${w.cls || 'purple'}"><span data-run="${w.id}" style="width:${w.pct}%"></span></div><b data-run-pct="${w.id}">${w.pct}%</b></div>` : ''}</div>
            <span class="badge badge-${BTONE[w.badge[0]] || 'outline'}">${PC.t(w.badge[1])}</span></a>`).join('')}</div>`;
        PC.refresh($('#ws-runs'));
      }
      const artsEmpty = () => D.artsEmpty || { t: PC.t('ws.arts.empty.t'), d: PC.t('ws.arts.empty.d'), cta: PC.t('ws.arts.empty.cta'), to: 'artifacts' };
      function renderArts() {
        const el = $('#ws-arts');
        const head = `<div class="card-header"><span class="card-title"><i data-lucide="files"></i>${PC.t('ws.arts.title')}</span><a class="link-more" href="${U('artifacts')}">${PC.t('ws.arts.all')}<i data-lucide="arrow-right" class="icon-sm"></i></a></div>`;
        if (!D.arts.length) {
          const E = artsEmpty();
          el.innerHTML = head + `<div class="empty"><div class="empty-icon"><i data-lucide="file-plus-2"></i></div><h4>${T(E.t)}</h4><div class="text-sm">${T(E.d)}</div>
              <a class="btn btn-primary btn-sm" href="${U(E.to)}" style="text-decoration:none"><i data-lucide="sparkles"></i>${T(E.cta)}</a></div>
            ${D.sources && D.sources.length ? `<div style="padding:0 var(--space-3) var(--space-3)"><div class="kicker" style="padding:var(--space-2) var(--space-3)">${PC.t('ws.src.title')}</div><div class="rows" style="padding:0">${D.sources.map(s => `<a class="rrow" href="${U('artifacts')}"><span class="file-tile"><i data-lucide="${/\.xlsx?$/i.test(s) ? 'sheet' : 'file-text'}"></i></span><div class="grow"><div class="ttl truncate">${esc(s)}</div></div><span class="badge badge-outline">${PC.lang === 'vi' ? 'Nguồn' : 'Source'}</span></a>`).join('')}</div></div>` : ''}`;
        } else {
          el.innerHTML = head + `<div class="rows">${D.arts.map(a => `<a class="rrow ph-c-${a.ph}" href="${U('artifacts/' + a.id)}">
            <span class="file-tile"><i data-lucide="${a.icon}"></i></span>
            <div class="grow"><div class="ttl truncate">${T(a.title)}</div><div class="sub"><span class="ph-dot"></span>${PC.t('phase.' + a.ph)}<span class="text-faint">·</span>${a.ai ? PC.t('ws.by.assistant') : PC.t('ws.you')}<span class="text-faint">·</span>${rel(a.t[0], a.t[1])}</div></div>
            <span class="badge badge-outline">${a.v}</span>${stBadge(a.st)}</a>`).join('')}</div>`;
        }
        PC.refresh(el);
      }
      function renderRisks() {
        $('#ws-risks').innerHTML = `<div class="card-header"><span class="card-title"><i data-lucide="shield-alert"></i>${PC.t('ws.risk.title')}<span class="badge">${D.risks.length}</span></span><button class="btn btn-ghost btn-sm" id="risk-add"><i data-lucide="plus"></i>${PC.t('ws.risk.add')}</button></div>
          ${D.risks.length ? `<div class="rows">${D.risks.map(r => `<div class="risk"><span class="risk-ic ${r.sev}"><i data-lucide="${r.sev === 'high' ? 'flame' : r.sev === 'med' ? 'triangle-alert' : 'info'}"></i></span>
            <div class="grow"><div class="ttl">${T(r.t)}</div><div class="sub"><b>${PC.t('ws.risk.mit')}:</b> ${T(r.mit)}</div></div>
            <span class="badge ${r.sev === 'high' ? 'badge-danger' : r.sev === 'med' ? 'badge-warning' : ''}">${PC.t('ws.risk.' + r.sev)}</span></div>`).join('')}</div>`
          : `<div class="empty"><div class="empty-icon"><i data-lucide="shield-check"></i></div><h4>${PC.t('ws.risk.empty.t')}</h4><div class="text-sm">${PC.t('ws.risk.empty.d')}</div></div>`}`;
        PC.refresh($('#ws-risks'));
        $('#risk-add').onclick = () => PC.toast(PC.t('ws.risk.toast'), { icon: 'sparkles' });
      }
      function renderDecisions() {
        $('#ws-decisions').innerHTML = `<div class="card-header"><span class="card-title"><i data-lucide="scale"></i>${PC.t('ws.dec.title')}</span>${D.decisions.length ? `<a class="link-more" href="${U('artifacts')}">${PC.t('ws.dec.all')}<i data-lucide="arrow-right" class="icon-sm"></i></a>` : ''}</div>
          ${D.decisions.length ? `<div class="rows">${D.decisions.map(d => { const dt = new Date(d.date); return `<div class="dec ${d.pending ? 'is-pending' : ''}">
            <div class="dec-date"><b>${String(dt.getDate()).padStart(2, '0')}</b><span>${new Intl.DateTimeFormat(PC.lang === 'vi' ? 'vi-VN' : 'en-GB', { month: 'short' }).format(dt)}</span></div>
            <div><div class="ttl">${T(d.t)}</div><div class="sub">${T(d.note)}</div></div>
            ${d.pending ? `<span class="badge badge-warning">${PC.t('ws.dec.pending')}</span>` : `<a class="art-chip" href="${U(d.to || 'artifacts/' + d.art)}"><i data-lucide="link-2"></i>${T(d.chip)}</a>`}</div>`; }).join('')}</div>`
          : `<div class="empty"><div class="empty-icon"><i data-lucide="scale"></i></div><h4>${PC.t('ws.dec.empty.t')}</h4><div class="text-sm">${PC.t('ws.dec.empty.d')}</div>
              <a class="btn btn-secondary btn-sm" href="${U('initial/discovery')}" style="text-decoration:none"><i data-lucide="sparkles"></i>${PC.t('ws.dec.empty.cta')}</a></div>`}`;
        PC.refresh($('#ws-decisions'));
      }

      /* ---------- assistant bridge ---------- */
      function setAssistantContext() {
        PC.assistant.setContext([{ icon: 'folder', label: shortName() }, { icon: 'layout-dashboard', label: PC.t('nav.overview') }, { icon: 'flag', label: PC.L(S.label) }]);
        PC.assistant.setSuggestions(D.suggest[PC.lang === 'vi' ? 1 : 0]);
      }

      function renderAll() { renderHero(); renderTimeline(); renderMetrics(); renderRuns(); renderArts(); renderRisks(); renderDecisions(); setAssistantContext(); }

      /* ---------- simulated live progress (running agent runs only) ---------- */
      const LIVE = {};
      D.work.filter(w => w.live).forEach(w => { LIVE[w.id] = w.pct; });
      setInterval(() => {
        Object.keys(LIVE).forEach(id => {
          if (LIVE[id] < 96) LIVE[id] = Math.min(96, LIVE[id] + (Math.random() < .6 ? 1 : 2));
          document.querySelectorAll(`[data-run="${id}"]`).forEach(s => { s.style.width = LIVE[id] + '%'; });
          document.querySelectorAll(`[data-run-pct="${id}"]`).forEach(n => { n.textContent = n.tagName === 'B' ? LIVE[id] + '%' : LIVE[id]; });
        });
      }, 3500);

      function scrollToSection(section) {
        const target = ORDER.includes(section) ? $('#phase-' + section) : section === 'metrics' ? $('#metrics') : null;
        if (target) setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: section === 'metrics' ? 'start' : 'center' }), 120);
      }

      PC.onReady(() => {
        renderAll();
        const copy = txt => { try { navigator.clipboard && navigator.clipboard.writeText(txt); } catch (err) { /* ignore */ } PC.toast(PC.t('ws.copied')); };
        $('#ws-copy').onclick = e => { e.preventDefault(); copy(p.dir); };
        $('#ws-copy-repo').onclick = e => { e.preventDefault(); copy(p.repo || ''); };
        $('#ws-reveal').onclick = () => PC.toast(PC.t('ws.reveal.toast', { path: `<span class="mono">${esc(p.dir)}</span>` }), { icon: 'folder-open' });
        $('#btn-vscode').onclick = () => PC.toast(PC.t('ws.vscode.toast', { path: `<span class="mono">${esc(p.repo || p.dir)}</span>` }), { icon: 'code-2' });
        $('#btn-ask').onclick = () => { PC.assistant.open(); setAssistantContext(); const ta = document.querySelector('#pc-composer textarea'); if (ta) ta.focus(); };
        $('#btn-export').onclick = e => {
          const a = e.currentTarget;
          PC.popover(a, [['pdf', 'file-text'], ['docx', 'file-type-2'], ['zip', 'file-archive']].map(x => `<button class="menu-item" data-v="${x[0]}"><i data-lucide="${x[1]}"></i><span>${PC.t('ws.export.' + x[0])}</span></button>`).join(''), () => {
            PC.toast(PC.t('ws.export.start', { n: S.counts.artifacts }), { icon: 'loader-circle', tone: 'info' });
            setTimeout(() => PC.toast(PC.t('ws.export.done'), { tone: 'success' }), 1500);
          });
        };
        scrollToSection(route.sub);
        document.addEventListener('pc:route', e => scrollToSection(e.detail.sub));
      });
      document.addEventListener('pc:lang', () => { renderAll(); });
    })();
  
  },
});
