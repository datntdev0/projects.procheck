PC.screen('project-settings', {
  shell: 'project',
  crumb: 'nav.project_settings',
  assistant: 'closed',
  css: `
    /* ===== Project settings — page-only styles, tokens only (enterprise, flat) ===== */
    .canvas { container-type: inline-size; scroll-behavior: smooth; }
    code { font-size: .92em; background: var(--code-bg); padding: 1px 5px; border-radius: var(--radius-xs); border: 1px solid var(--border-subtle); font-family: var(--font-mono); }

    /* ---------- Page head ---------- */
    .page-head, .set-wrap { max-width: 1120px; margin-left: auto; margin-right: auto; }
    .ps-main { display: flex; gap: var(--space-3); align-items: flex-start; min-width: 0; flex: 1 1 520px; }
    .ps-main .project-avatar { width: 40px; height: 40px; font-size: 14px; }
    .ps-main .kicker { display: block; margin-bottom: 2px; }
    .page-head .meta code { font-size: 12px; color: var(--fg-default); overflow-wrap: anywhere; }
    .page-head .meta .k { color: var(--fg-subtle); }

    /* ---------- Layout: flat sub-nav + one panel per settings group ---------- */
    .set-wrap { display: grid; grid-template-columns: 200px minmax(0, 1fr); gap: var(--space-8); align-items: start; }
    .set-nav { position: sticky; top: var(--space-4); }
    .set-nav a { position: relative; display: flex; align-items: center; gap: 10px; min-height: 30px; padding: 5px 10px; line-height: 1.35; border-radius: var(--radius-sm); color: var(--fg-muted); font-size: var(--text-sm); text-decoration: none !important; }
    .set-nav a svg { width: 15px; height: 15px; color: var(--fg-subtle); }
    .set-nav a:hover { background: var(--bg-hover); color: var(--fg-default); }
    .set-nav a.is-active { background: var(--bg-active); color: var(--fg-strong); font-weight: var(--weight-medium); }
    .set-nav a.is-active::before { content: ""; position: absolute; left: 0; top: 6px; bottom: 6px; width: 2px; background: var(--brand); }
    .set-nav a.is-active svg { color: var(--brand-fg); }
    .set-nav a.danger, .set-nav a.danger svg { color: var(--danger-fg); }
    .set-nav a.danger.is-active::before { background: var(--danger); }
    .set-nav .sp { height: 1px; background: var(--border-subtle); margin: 8px 6px; }
    .set-nav .ap-link { padding: 10px 10px 0; font-size: var(--text-xs); color: var(--fg-subtle); line-height: 1.5; }
    .set-nav .ap-link a { display: inline; height: auto; padding: 0; color: var(--fg-link); font-size: inherit; }
    .set-nav .ap-link a:hover { background: none; text-decoration: underline; }
    .sec { scroll-margin-top: var(--space-4); margin-bottom: var(--space-6); }
    .sec > .card { overflow: hidden; }
    .sec-t { min-width: 0; }
    .sec-t h2 { font-size: 13.5px; font-weight: var(--weight-semibold); line-height: 1.4; letter-spacing: 0; }
    .sec-t p { margin: 1px 0 0; color: var(--fg-subtle); font-size: var(--text-xs); line-height: 1.5; max-width: 680px; }
    .sec .panel-head { padding-top: 10px; padding-bottom: 10px; }
    /* Sub-group label inside a panel (ruled band, no box) */
    .sgroup { padding: 7px var(--space-4); background: var(--bg-surface-2); border-top: 1px solid var(--border-subtle); border-bottom: 1px solid var(--border-subtle); font-size: var(--text-2xs); font-weight: var(--weight-semibold); text-transform: uppercase; letter-spacing: .08em; color: var(--fg-subtle); }

    /* Setting row: label + hint left, control right, ruled */
    .srow { display: flex; align-items: center; justify-content: space-between; gap: var(--space-6); padding: 10px var(--space-4); }
    .srow + .srow { border-top: 1px solid var(--border-subtle); }
    .srow.stack { flex-direction: column; align-items: stretch; gap: var(--space-2); }
    .sinfo { min-width: 0; }
    .slabel { font-size: var(--text-sm); font-weight: var(--weight-medium); color: var(--fg-strong); }
    .sdesc { font-size: var(--text-xs); color: var(--fg-subtle); margin-top: 2px; max-width: 520px; line-height: 1.5; }
    .sctl { display: flex; align-items: center; gap: var(--space-2); flex-shrink: 0; }
    .sctl .input, .sctl .select { width: 300px; }
    .sctl .select.sm { width: 200px; }
    .sctl .input.sm { width: 90px; }
    .note-row { display: flex; align-items: flex-start; gap: var(--space-2); padding: 9px var(--space-4); background: var(--bg-surface-2); border-top: 1px solid var(--border-subtle); border-bottom: 1px solid var(--border-subtle); font-size: var(--text-xs); color: var(--fg-muted); line-height: 1.55; }
    .note-row:last-child { border-bottom: 0; }
    .note-row svg { margin-top: 1px; color: var(--fg-subtle); }
    /* Read-only path: plain mono text, no box */
    .ro { display: inline-flex; align-items: center; gap: 6px; font-family: var(--font-mono); font-size: 12px; color: var(--fg-default); min-width: 0; max-width: 380px; }
    .ro span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .ro svg { color: var(--fg-faint); width: 13px; height: 13px; flex-shrink: 0; }
    .ro.wide { max-width: 100%; }
    input[type="range"] { accent-color: var(--brand); width: 180px; }
    .range-val { min-width: 24px; text-align: right; font-weight: var(--weight-semibold); color: var(--fg-strong); font-variant-numeric: tabular-nums; }

    /* Options: radio rows divided by rules (no cards) */
    .opts { display: flex; flex-direction: column; }
    .opt { position: relative; display: grid; grid-template-columns: 16px minmax(0, 1fr); column-gap: var(--space-3); row-gap: 2px; align-items: start; padding: 10px var(--space-4); cursor: pointer; text-align: left; }
    .opt + .opt { border-top: 1px solid var(--border-subtle); }
    .opt:hover { background: var(--bg-hover); }
    .opt:focus-visible { box-shadow: inset var(--shadow-focus); border-radius: 0; }
    .opt .tick { grid-row: 1 / span 2; margin-top: 2px; width: 16px; height: 16px; border-radius: 50%; border: 1.5px solid var(--border-strong); display: flex; align-items: center; justify-content: center; background: var(--bg-surface); color: transparent; }
    .opt .tick svg { display: none; }
    .opt.is-selected .tick { border-color: var(--brand); border-width: 5px; }
    .opt b { font-size: var(--text-sm); color: var(--fg-strong); font-weight: var(--weight-medium); }
    .opt .d { font-size: var(--text-xs); color: var(--fg-subtle); line-height: 1.5; }
    .opt .d code { font-size: 11px; }
    .override { padding: 10px var(--space-4) 14px 44px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-4); border-top: 1px solid var(--border-subtle); }
    .override.is-off { display: none; }

    /* Phase picker: one row of columns divided by rules */
    .phases { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); border-top: 1px solid var(--border-subtle); }
    .ph { position: relative; cursor: pointer; border: 0; padding: 10px var(--space-4); background: var(--bg-surface); display: flex; flex-direction: column; gap: 6px; text-align: left; }
    .ph + .ph { border-left: 1px solid var(--border-subtle); }
    .ph:hover { background: var(--bg-hover); }
    .ph.is-selected { background: var(--bg-active); }
    .ph.is-selected::before { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 2px; background: var(--_c); }
    .ph .h { display: flex; align-items: center; gap: 8px; font-size: var(--text-sm); font-weight: var(--weight-semibold); color: var(--fg-strong); }
    .ph .h svg { color: var(--fg-subtle); width: 14px; height: 14px; }
    .ph .bar { height: 3px; border-radius: 2px; background: var(--border-default); overflow: hidden; }
    .ph .bar i { display: block; height: 100%; background: var(--_c); }
    .ph .m { font-size: var(--text-2xs); color: var(--fg-subtle); display: flex; justify-content: space-between; }

    /* ---------- Customization: one panel; each step is a ruled section ---------- */
    .cz-tabs { padding: 0 var(--space-3); }
    .cz-tabs .tab .count { margin-left: 2px; }
    .fl-bar { display: flex; align-items: center; gap: var(--space-2); flex-wrap: wrap; padding: 8px var(--space-4); border-bottom: 1px solid var(--border-subtle); background: var(--bg-surface-2); }
    .cz-prompt { display: flex; flex-direction: column; gap: var(--space-2); padding: 12px var(--space-4) 14px; }
    .cz-steps-h { display: flex; align-items: baseline; gap: var(--space-3); flex-wrap: wrap; padding: 8px var(--space-4); background: var(--bg-surface-2); border-top: 1px solid var(--border-default); border-bottom: 1px solid var(--border-default); }
    .cz-steps-h .slabel { font-size: var(--text-xs); text-transform: uppercase; letter-spacing: .06em; font-weight: var(--weight-semibold); color: var(--fg-muted); }
    .fstep + .fstep { border-top: 1px solid var(--border-default); }
    .fstep.is-off > summary .fs-t, .fstep.is-off > summary .fs-n { opacity: .5; }
    .fs-off { display: inline-flex; align-items: center; gap: 8px; font-size: var(--text-xs); color: var(--fg-muted); flex-shrink: 0; }
    .fs-skip { padding: 8px var(--space-4) 8px 52px; font-size: var(--text-xs); color: var(--fg-subtle); border-bottom: 1px solid var(--border-subtle); }
    .fstep > summary { list-style: none; display: flex; align-items: center; gap: 12px; padding: 10px var(--space-4); cursor: pointer; }
    .fstep > summary::-webkit-details-marker { display: none; }
    .fstep > summary:hover { background: var(--bg-hover); }
    .fstep[open] > summary { border-bottom: 1px solid var(--border-subtle); }
    .fs-n { width: 24px; flex-shrink: 0; font-family: var(--font-mono); font-size: var(--text-xs); font-weight: var(--weight-semibold); color: var(--fg-subtle); font-variant-numeric: tabular-nums; }
    .fs-t { flex: 1; min-width: 0; }
    .fs-t b { display: block; font-size: var(--text-sm); color: var(--fg-strong); font-weight: var(--weight-semibold); }
    .fs-t small { display: block; font-size: var(--text-xs); color: var(--fg-subtle); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .fstep > summary .chev { color: var(--fg-subtle); transition: transform var(--dur-fast); }
    .fstep[open] > summary .chev { transform: rotate(180deg); }
    .fs-sec { padding: 12px var(--space-4) 12px 52px; }
    .fs-sec + .fs-sec { border-top: 1px solid var(--border-subtle); }
    .fs-sec-h { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--space-3); margin-bottom: 8px; }
    .textarea.instr { min-height: 120px; line-height: 1.6; font-size: var(--text-sm); }
    /* Artifact list: table-like rows */
    .fa-list { border-top: 1px solid var(--border-subtle); }
    .fa { display: grid; grid-template-columns: 18px minmax(0, 1fr) minmax(0, 1.1fr) auto; gap: 6px var(--space-3); align-items: center; padding: 6px 0; border-bottom: 1px solid var(--border-subtle); }
    .fa > svg { width: 16px; height: 16px; color: var(--fg-subtle); }
    .fa.is-over { background: var(--brand-soft); }
    .fa-file { display: flex; align-items: center; gap: 6px; min-width: 0; font-size: var(--text-xs); }
    .fa-file > svg { width: 14px; height: 14px; flex-shrink: 0; color: var(--fg-subtle); }
    .fa-file .nm { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--fg-default); font-family: var(--font-mono); }
    .fa-file .sz { color: var(--fg-subtle); white-space: nowrap; margin-right: auto; }
    .fa-attach { justify-self: start; }
    .fa-none { padding: 10px 0; font-size: var(--text-xs); color: var(--fg-faint); border-bottom: 1px solid var(--border-subtle); }
    @container (max-width: 860px) { .fa { grid-template-columns: 18px minmax(0, 1fr) auto; } .fa .fa-file, .fa .fa-attach { grid-column: 2 / -1; grid-row: 2; } .fs-sec, .fs-skip { padding-left: var(--space-4); } }

    /* prompts */
    .textarea.prompt { font-family: var(--font-mono); font-size: 12px; line-height: 1.65; min-height: 170px; }

    /* ---------- Isolation ---------- */
    .iso-layers { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); border-bottom: 1px solid var(--border-default); }
    .iso-layer { padding: 12px var(--space-4); display: flex; flex-direction: column; gap: 4px; min-width: 0; }
    .iso-layer + .iso-layer { border-left: 1px solid var(--border-subtle); }
    .iso-layer .h { display: flex; align-items: center; gap: 8px; font-size: var(--text-sm); font-weight: var(--weight-semibold); color: var(--fg-strong); }
    .iso-layer .h svg { width: 14px; height: 14px; color: var(--fg-subtle); }
    .iso-layer .h .badge { margin-left: auto; }
    .iso-layer p { font-size: var(--text-xs); color: var(--fg-subtle); line-height: 1.55; margin: 0; }
    .home-row { display: flex; align-items: flex-start; gap: var(--space-3); padding: 10px var(--space-4); }
    .home-row + .home-row { border-top: 1px solid var(--border-subtle); }
    .home-row > svg { color: var(--fg-muted); margin-top: 2px; }
    .prof-files { display: flex; flex-wrap: wrap; gap: 4px 6px; margin-top: 6px; }
    .prof-files code { font-size: 11px; color: var(--fg-muted); }
    .signin { display: flex; align-items: center; gap: 6px; font-size: var(--text-xs); color: var(--fg-subtle); margin-top: 2px; }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .chip { display: inline-flex; align-items: center; gap: 4px; height: 24px; padding: 0 4px 0 8px; border-radius: var(--radius-sm); background: var(--bg-surface-2); border: 1px solid var(--border-default); font-family: var(--font-mono); font-size: 11.5px; color: var(--fg-default); }
    .chip button { border: 0; background: transparent; color: var(--fg-subtle); width: 18px; height: 18px; border-radius: var(--radius-xs); display: inline-flex; align-items: center; justify-content: center; cursor: pointer; padding: 0; }
    .chip button:hover { background: var(--bg-hover); color: var(--danger-fg); }
    .inline-add { display: flex; gap: var(--space-2); max-width: 360px; }
    .env-wrap { padding: 0 var(--space-4) 14px; }
    .env-wrap .code { line-height: 1.75; }
    .env-wrap .c-k { color: var(--brand-fg); } .env-wrap .c-d { color: var(--fg-faint); } .env-wrap .c-ok { color: var(--success-fg); } .env-wrap .c-no { color: var(--danger-fg); }

    /* ---------- Storage ---------- */
    .st-total { display: flex; align-items: baseline; gap: 10px; padding: 12px var(--space-4) 0; }
    .st-bar { display: flex; height: 6px; border-radius: var(--radius-xs); overflow: hidden; background: var(--bg-surface-3); gap: 2px; margin: 10px var(--space-4) 0; }
    .st-bar i { display: block; height: 100%; }
    .st-tree { margin: 12px var(--space-4) 10px 22px; border-left: 1px solid var(--border-strong); }
    .st-tree + .srow { border-top: 1px solid var(--border-subtle); }
    .znode { position: relative; display: grid; grid-template-columns: 14px minmax(0, 1fr) auto; gap: 2px 10px; align-items: start; padding: 6px 8px 6px 18px; }
    .znode::before { content: ""; position: absolute; left: 0; top: 15px; width: 10px; border-top: 1px solid var(--border-strong); }
    .znode > svg { width: 14px; height: 14px; color: var(--fg-subtle); margin-top: 1px; }
    .znode .zp { font-family: var(--font-mono); font-size: 11.5px; color: var(--fg-default); display: flex; align-items: center; gap: 8px; min-width: 0; }
    .znode .zp i { width: 8px; height: 8px; border-radius: 2px; flex-shrink: 0; }
    .znode .zd { grid-column: 2; font-size: var(--text-xs); color: var(--fg-subtle); }
    .znode .zs { font-size: 11px; color: var(--fg-muted); font-variant-numeric: tabular-nums; }
    .znode:hover { background: var(--bg-hover); }

    /* ---------- Danger ---------- */
    .danger-card { border-color: color-mix(in srgb, var(--danger) 35%, var(--border-default)); }
    .danger-card .panel-head { border-bottom-color: color-mix(in srgb, var(--danger) 25%, var(--border-default)); }
    .danger-card .panel-head h2 { color: var(--danger-fg); }

    /* ---------- Save bar (floating layer) ---------- */
    .savebar { position: sticky; bottom: 16px; z-index: 15; max-width: 560px; margin: 0 auto; display: flex; align-items: center; gap: var(--space-3); padding: 8px 10px 8px 14px; border-radius: var(--radius-md); background: var(--bg-inverse); color: var(--fg-inverse); box-shadow: var(--shadow-lg); font-size: var(--text-sm); transition: opacity var(--dur-base), transform var(--dur-base) var(--ease-out); }
    .savebar.is-off { opacity: 0; transform: translateY(12px); pointer-events: none; }
    .savebar .grow { display: flex; align-items: center; gap: 8px; }
    .savebar .btn-ghost { color: var(--fg-inverse); opacity: .8; } .savebar .btn-ghost:hover { background: rgba(127,127,127,.2); opacity: 1; }

    @container (max-width: 980px) {
      .override, .phases, .iso-layers { grid-template-columns: minmax(0, 1fr); }
      .ph + .ph { border-left: 0; border-top: 1px solid var(--border-subtle); }
      .iso-layer + .iso-layer { border-left: 0; border-top: 1px solid var(--border-subtle); }
      .override { padding-left: var(--space-4); }
    }
    @container (max-width: 860px) {
      .set-wrap { grid-template-columns: minmax(0, 1fr); gap: var(--space-4); }
      .set-nav { position: static; display: flex; flex-wrap: wrap; gap: 2px; border-bottom: 1px solid var(--border-default); padding-bottom: var(--space-2); }
      .set-nav .sp, .set-nav .ap-link { display: none; }
      .set-nav a { white-space: nowrap; }
      .set-nav a.is-active::before { display: none; }
      .srow { flex-direction: column; align-items: stretch; gap: var(--space-2); }
      .sctl { flex-wrap: wrap; } .sctl .input, .sctl .select, .sctl .select.sm { width: 100%; }
    }
  `,
  html: `
  <main class="canvas" id="canvas"><div class="canvas-inner">

    <!-- ============ Page head ============ -->
    <header class="page-head" id="head"></header>

    <div class="set-wrap">
      <nav class="set-nav" aria-label="Project settings" id="setnav">
        <a href="#/project-settings/general" data-sec="general"><i data-lucide="sliders-horizontal"></i><span data-i18n="ps.n.general"></span></a>
        <a href="#/project-settings/workflow" data-sec="workflow"><i data-lucide="route"></i><span data-i18n="ps.n.workflow"></span></a>
        <a href="#/project-settings/customize" data-sec="customize"><i data-lucide="wand-sparkles"></i><span data-i18n="ps.n.cz"></span></a>
        <a href="#/project-settings/ai" data-sec="ai"><i data-lucide="sparkles"></i><span data-i18n="ps.n.ai"></span></a>
        <a href="#/project-settings/isolation" data-sec="isolation"><i data-lucide="shield-check"></i><span data-i18n="ps.n.isolation"></span></a>
        <a href="#/project-settings/harness" data-sec="harness"><i data-lucide="bot"></i><span data-i18n="ps.n.harness"></span></a>
        <a href="#/project-settings/export" data-sec="export"><i data-lucide="download"></i><span data-i18n="ps.n.export"></span></a>
        <a href="#/project-settings/storage" data-sec="storage"><i data-lucide="hard-drive"></i><span data-i18n="ps.n.storage"></span></a>
        <div class="sp"></div>
        <a href="#/project-settings/danger" data-sec="danger" class="danger"><i data-lucide="triangle-alert"></i><span data-i18n="ps.n.danger"></span></a>
        <div class="ap-link"><span data-i18n="ps.defaults"></span> <a href="#/settings" data-i18n="nav.app_settings"></a></div>
      </nav>

      <div id="content">

        <!-- General -->
        <section class="sec" id="general" data-sec="general">
          <div class="card">
            <div class="panel-head"><div class="sec-t"><h2 data-i18n="ps.n.general"></h2><p data-i18n="ps.general.d"></p></div></div>
            <div class="srow"><div class="sinfo"><div class="slabel" data-i18n="ps.g.name"></div></div><div class="sctl"><input class="input" id="f-name"></div></div>
            <div class="srow"><div class="sinfo"><div class="slabel" data-i18n="ps.g.client"></div></div><div class="sctl"><input class="input" id="f-client"></div></div>
            <div class="srow"><div class="sinfo"><div class="slabel" data-i18n="ps.g.code"></div><div class="sdesc" data-i18n="ps.g.code.d"></div></div><div class="sctl"><input class="input mono sm" id="f-code" maxlength="6" style="text-transform:uppercase"></div></div>
            <div class="srow stack"><div class="sinfo"><div class="slabel" data-i18n="ps.g.desc"></div><div class="sdesc" data-i18n="ps.g.desc.d"></div></div><textarea class="textarea" id="f-desc" data-i18n-placeholder="ps.g.desc.ph"></textarea></div>
            <div class="srow"><div class="sinfo"><div class="slabel" data-i18n="ps.g.dir"></div><div class="sdesc" data-i18n="ps.g.dir.d"></div></div>
              <div class="sctl"><div class="ro"><i data-lucide="lock"></i><span data-bind="dir"></span></div><button class="btn btn-secondary btn-sm" data-act="move"><i data-lucide="folder-output"></i><span data-i18n="ps.g.move"></span></button></div></div>
            <div class="srow"><div class="sinfo"><div class="slabel" data-i18n="ps.g.repo"></div><div class="sdesc" data-i18n="ps.g.repo.d"></div></div>
              <div class="sctl"><div class="ro"><i data-lucide="folder-git-2"></i><span data-bind="repo"></span></div><button class="btn btn-secondary btn-sm" data-act="repo"><i data-lucide="folder-open"></i><span data-i18n="ps.change"></span></button></div></div>
          </div>
        </section>

        <!-- Workflow -->
        <section class="sec" id="workflow" data-sec="workflow">
          <div class="card">
            <div class="panel-head"><div class="sec-t"><h2 data-i18n="ps.n.workflow"></h2><p data-i18n="ps.workflow.d"></p></div></div>
            <div class="srow stack" style="padding-bottom:0"><div class="sinfo"><div class="slabel" data-i18n="ps.w.phase"></div><div class="sdesc" data-i18n="ps.w.phase.d"></div></div></div>
            <div class="phases" id="phases" style="margin-top:8px"></div>
            <div class="srow" style="border-top:1px solid var(--border-subtle)"><div class="sinfo"><div class="slabel" data-i18n="ps.w.method"></div><div class="sdesc" data-i18n="ps.w.method.d"></div></div>
              <div class="sctl"><select class="select sm"><option data-i18n="ps.m.scrum"></option><option data-i18n="ps.m.kanban"></option><option data-i18n="ps.m.hybrid"></option></select></div></div>
            <div class="srow"><div class="sinfo"><div class="slabel" data-i18n="ps.w.sprint"></div><div class="sdesc" data-i18n="ps.w.sprint.d"></div></div>
              <div class="sctl"><div class="segmented" id="sprint"><button data-v="1" data-i18n="ps.w.1"></button><button data-v="2" class="is-active" data-i18n="ps.w.2"></button><button data-v="3" data-i18n="ps.w.3"></button><button data-v="4" data-i18n="ps.w.4"></button></div></div></div>
            <div class="sgroup reg-t" data-i18n="ps.gates"></div>
            <div class="srow"><div class="sinfo"><div class="slabel" data-i18n="ps.gate1"></div><div class="sdesc" data-i18n="ps.gate1.d"></div></div><div class="sctl"><label class="switch"><input type="checkbox" checked></label></div></div>
            <div class="srow"><div class="sinfo"><div class="slabel" data-i18n="ps.gate2"></div><div class="sdesc" data-i18n="ps.gate2.d"></div></div><div class="sctl"><label class="switch"><input type="checkbox" checked></label></div></div>
            <div class="srow"><div class="sinfo"><div class="slabel" data-i18n="ps.gate3"></div><div class="sdesc" data-i18n="ps.gate3.d"></div></div><div class="sctl"><label class="switch"><input type="checkbox" checked></label></div></div>
          </div>
        </section>

        <!-- Customization: per phase, how the Assistant works (phase prompt + steps with instructions and artifacts) -->
        <section class="sec" id="customize" data-sec="customize">
          <div class="card cz-card">
            <div class="panel-head"><div class="sec-t"><h2 data-i18n="ps.n.cz"></h2><p data-i18n="ps.cz.d"></p></div></div>
            <div class="tabs cz-tabs" role="tablist" id="czTabs"></div>
            <div class="fl-bar"><span class="text-xs text-subtle" id="fl-sum"></span><span class="grow"></span>
              <button class="btn btn-ghost btn-sm" data-act="fl-reset"><i data-lucide="rotate-ccw"></i><span data-i18n="ps.fl.reset"></span></button>
              <a class="btn btn-secondary btn-sm" id="czOpen"><i data-lucide="external-link"></i><span id="czOpenL"></span></a></div>
            <div class="cz-prompt">
              <div class="row between"><div class="sinfo"><div class="slabel" data-i18n="ps.cz.prompt"></div><div class="sdesc" data-i18n-html="ps.cz.prompt.d"></div></div>
                <button type="button" class="btn btn-ghost btn-sm" data-act="prompt-reset" id="czPromptReset"><i data-lucide="rotate-ccw"></i><span data-i18n="ps.fl.instr.reset"></span></button></div>
              <textarea class="textarea prompt" id="czPrompt" spellcheck="false"></textarea>
            </div>
            <div class="cz-steps-h"><span class="slabel" id="czStepsT"></span><span class="sdesc" id="czStepsD" style="margin:0"></span></div>
            <div id="flow"></div>
          </div>
          <input type="file" id="fl-file" hidden>
        </section>

        <!-- AI overrides -->
        <section class="sec" id="ai" data-sec="ai">
          <div class="card">
            <div class="panel-head"><div class="sec-t"><h2 data-i18n="ps.n.ai"></h2><p data-i18n="ps.ai.d"></p></div></div>
            <div class="opts" id="ai-mode" role="radiogroup">
              <div class="opt is-selected" role="radio" tabindex="0" aria-checked="true" data-v="default"><span class="tick"><i data-lucide="check"></i></span><b data-i18n="ps.ai.use"></b><span class="d" id="ai-default-d"></span></div>
              <div class="opt" role="radio" tabindex="0" aria-checked="false" data-v="override"><span class="tick"><i data-lucide="check"></i></span><b data-i18n="ps.ai.over"></b><span class="d" data-i18n="ps.ai.over.d"></span></div>
            </div>
            <div class="override is-off" id="ai-over">
              <div class="field"><label class="label" data-i18n="ps.ai.cli"></label><select class="select" id="ov-cli"></select></div>
              <div class="field"><label class="label" data-i18n="ps.ai.model"></label><select class="select" id="ov-model"></select></div>
            </div>
          </div>
        </section>

        <!-- Isolation -->
        <section class="sec" id="isolation" data-sec="isolation">
          <div class="card">
            <div class="panel-head"><div class="sec-t"><h2 data-i18n="ps.n.isolation"></h2><p data-i18n="ps.iso.d"></p></div></div>
            <div class="iso-layers">
              <div class="iso-layer"><div class="h"><i data-lucide="key-round"></i><span data-i18n="ps.iso.l1"></span><span class="badge badge-outline" data-i18n="ps.iso.shared"></span></div><p data-i18n-html="ps.iso.l1.d"></p></div>
              <div class="iso-layer"><div class="h"><i data-lucide="folder-lock"></i><span data-i18n="ps.iso.l2"></span><span class="badge badge-success" data-i18n="ps.iso.per"></span></div><p data-i18n-html="ps.iso.l2.d"></p></div>
              <div class="iso-layer"><div class="h"><i data-lucide="history"></i><span data-i18n="ps.iso.l3"></span><span class="badge badge-success" data-i18n="ps.iso.per"></span></div><p data-i18n-html="ps.iso.l3.d"></p></div>
            </div>
            <div id="homes"></div>
            <div class="note-row"><i data-lucide="key-round" class="icon-sm"></i><span data-i18n-html="ps.iso.note"></span></div>
            <div class="srow"><div class="sinfo"><div class="slabel" data-i18n="ps.iso.global"></div><div class="sdesc" data-i18n-html="ps.iso.global.d"></div></div><div class="sctl"><label class="switch"><input type="checkbox" id="iso-global" checked></label></div></div>
            <div class="srow"><div class="sinfo"><div class="slabel" data-i18n="ps.iso.fs"></div><div class="sdesc" data-i18n-html="ps.iso.fs.d"></div></div><div class="sctl"><label class="switch"><input type="checkbox" id="iso-fs" checked></label></div></div>
            <div class="srow"><div class="sinfo"><div class="slabel" data-i18n="ps.iso.sess"></div><div class="sdesc" data-i18n-html="ps.iso.sess.d"></div></div><div class="sctl"><label class="switch"><input type="checkbox" checked disabled></label></div></div>
            <div class="srow stack"><div class="sinfo"><div class="slabel" data-i18n="ps.env"></div><div class="sdesc" data-i18n="ps.env.d"></div></div>
              <div class="chips" id="envchips"></div>
              <div class="inline-add"><input class="input mono" id="env-in" placeholder="VARIABLE_NAME" style="text-transform:uppercase"><button class="btn btn-secondary" data-act="env-add"><i data-lucide="plus"></i><span data-i18n="ps.add"></span></button></div></div>
            <div class="srow stack" style="padding-bottom:8px"><div class="row between"><div class="sinfo"><div class="slabel" data-i18n="ps.env.prev"></div></div><div class="segmented" id="env-cli"></div></div></div>
            <div class="env-wrap"><div class="code" id="envprev"></div></div>
          </div>
        </section>

        <!-- Agent harness -->
        <section class="sec" id="harness" data-sec="harness">
          <div class="card">
            <div class="panel-head"><div class="sec-t"><h2 data-i18n="ps.n.harness"></h2><p data-i18n="ps.harness.d"></p></div></div>
            <div class="srow"><div class="sinfo"><div class="slabel" data-i18n="ps.h.par"></div><div class="sdesc" data-i18n="ps.h.par.d"></div></div><div class="sctl"><input type="range" min="1" max="6" value="3" id="par"><span class="range-val" id="par-v">3</span></div></div>
            <div class="srow"><div class="sinfo"><div class="slabel" data-i18n="ps.h.root"></div><div class="sdesc"><span data-i18n="ps.h.root.d"></span> <code data-bind="worktrees"></code></div></div><div class="sctl"><input class="input mono" id="wt-root" value=".procheck\\worktrees"></div></div>
            <div class="srow"><div class="sinfo"><div class="slabel" data-i18n="ps.h.e2e"></div><div class="sdesc" data-i18n="ps.h.e2e.d"></div></div><div class="sctl"><input class="input mono" value="npm run e2e"></div></div>
            <div class="srow"><div class="sinfo"><div class="slabel" data-i18n="ps.h.appr"></div><div class="sdesc" data-i18n="ps.h.appr.d"></div></div><div class="sctl"><label class="switch"><input type="checkbox" checked></label></div></div>
            <div class="srow"><div class="sinfo"><div class="slabel" data-i18n="ps.h.target"></div><div class="sdesc" data-i18n="ps.h.target.d"></div></div><div class="sctl"><input class="input mono sm" value="main"></div></div>
            <div class="srow"><div class="sinfo"><div class="slabel" data-i18n="ps.h.branch"></div><div class="sdesc"><span data-i18n="ps.h.branch.d"></span> <code id="branch-ex"></code></div></div><div class="sctl"><input class="input mono" id="branch" value="agent/&lt;id&gt;-&lt;slug&gt;"></div></div>
          </div>
        </section>

        <!-- Export defaults -->
        <section class="sec" id="export" data-sec="export">
          <div class="card">
            <div class="panel-head"><div class="sec-t"><h2 data-i18n="ps.n.export"></h2><p data-i18n="ps.export.d"></p></div></div>
            <div class="opts three" id="fmt" role="radiogroup">
              <div class="opt is-selected" role="radio" tabindex="0" data-v="docx"><span class="tick"><i data-lucide="check"></i></span><b>Word (.docx)</b><span class="d" data-i18n="ps.fmt.docx"></span></div>
              <div class="opt" role="radio" tabindex="0" data-v="pdf"><span class="tick"><i data-lucide="check"></i></span><b>PDF</b><span class="d" data-i18n="ps.fmt.pdf"></span></div>
              <div class="opt" role="radio" tabindex="0" data-v="md"><span class="tick"><i data-lucide="check"></i></span><b>Markdown</b><span class="d" data-i18n="ps.fmt.md"></span></div>
            </div>
            <div class="srow" style="border-top:1px solid var(--border-default)"><div class="sinfo"><div class="slabel" data-i18n="ps.ex.dest"></div><div class="sdesc" data-i18n="ps.ex.dest.d"></div></div><div class="sctl"><div class="ro"><i data-lucide="folder-output"></i><span data-bind="export"></span></div><button class="btn btn-secondary btn-sm" data-act="browse"><i data-lucide="folder-open"></i><span data-i18n="ps.change"></span></button></div></div>
            <div class="srow"><div class="sinfo"><div class="slabel" data-i18n="ps.ex.cover"></div><div class="sdesc" data-i18n="ps.ex.cover.d"></div></div><div class="sctl"><label class="switch"><input type="checkbox" checked></label></div></div>
            <div class="srow"><div class="sinfo"><div class="slabel" data-i18n="ps.ex.ver"></div><div class="sdesc" data-i18n="ps.ex.ver.d"></div></div><div class="sctl"><label class="switch"><input type="checkbox" checked></label></div></div>
          </div>
        </section>

        <!-- Storage -->
        <section class="sec" id="storage" data-sec="storage">
          <div class="card">
            <div class="panel-head"><div class="sec-t"><h2 data-i18n="ps.n.storage"></h2><p data-i18n="ps.storage.d"></p></div></div>
            <div class="st-total"><span class="stat-value" id="st-total">648 MB</span><span class="text-xs text-subtle"><span data-i18n="ps.st.in"></span> <code data-bind="dir"></code></span></div>
            <div class="st-bar" id="st-bar"></div>
            <div class="st-tree" id="st-tree"></div>
            <div class="srow"><div class="sinfo"><div class="slabel" data-i18n="ps.st.chat"></div><div class="sdesc" data-i18n="ps.st.chat.d"></div></div><div class="sctl"><span class="text-xs text-muted" id="chat-size">6 MB · 38 chats</span><button class="btn btn-secondary btn-sm" data-act="clear-chats"><i data-lucide="trash-2"></i><span data-i18n="ps.st.chat.clear"></span></button></div></div>
            <div class="srow"><div class="sinfo"><div class="slabel" data-i18n="ps.st.runs"></div><div class="sdesc" data-i18n="ps.st.runs.d"></div></div><div class="sctl"><span class="text-sm text-muted" data-i18n="ps.st.older"></span><input class="input sm" type="number" min="1" value="30" id="runs-days" style="width:78px"><span class="text-sm text-muted" data-i18n="ps.st.days"></span><button class="btn btn-secondary btn-sm" data-act="clear-runs"><i data-lucide="eraser"></i><span data-i18n="ps.st.runs.clear"></span></button></div></div>
          </div>
        </section>

        <!-- Danger zone -->
        <section class="sec" id="danger" data-sec="danger">
          <div class="card danger-card">
            <div class="panel-head"><div class="sec-t"><h2 data-i18n="ps.n.danger"></h2><p data-i18n="ps.danger.d"></p></div></div>
            <div class="srow"><div class="sinfo"><div class="slabel" data-i18n="ps.d.remove"></div><div class="sdesc" data-i18n-html="ps.d.remove.d"></div></div><div class="sctl"><button class="btn btn-secondary" data-act="remove"><i data-lucide="list-x"></i><span data-i18n="ps.d.remove.btn"></span></button></div></div>
            <div class="srow"><div class="sinfo"><div class="slabel" style="color:var(--danger-fg)" data-i18n="ps.d.delete"></div><div class="sdesc" data-i18n-html="ps.d.delete.d"></div></div><div class="sctl"><button class="btn btn-danger" data-act="delete"><i data-lucide="trash-2"></i><span data-i18n="ps.d.delete.btn"></span></button></div></div>
          </div>
        </section>

      </div>
    </div>

    <div class="savebar is-off" id="savebar">
      <span class="grow"><i data-lucide="circle-dot" class="icon-sm" style="color:var(--warning)"></i><span data-i18n="ps.unsaved"></span></span>
      <button class="btn btn-ghost btn-sm" data-act="discard" data-i18n="ps.discard"></button>
      <button class="btn btn-primary btn-sm" data-act="save" data-i18n="common.save"></button>
    </div>

  </div></main>
`,
  mount(route) {
    PC.i18n.extend({
      en: {
        'ps.n.cz': 'Customization', 'ps.cz.d': 'How the Assistant works in each phase of this project: a phase prompt, then the steps with your own instructions and the documents each step produces. Leave anything as it is to use the Procheck default.',
        'ps.cz.prompt': 'Phase prompt', 'ps.cz.prompt.d': 'Sent to the Assistant with every task in this phase. Use <code>{project}</code>, <code>{client}</code> and <code>{phase}</code> as placeholders.',
        'ps.cz.steps.initial': 'Steps', 'ps.cz.steps.initial.d': 'The steps of the Initial phase, in order. A step is done when its artifacts are approved.',
        'ps.cz.steps.release': 'Steps', 'ps.cz.steps.release.d': 'What the scaffold sets up in the linked repository, in order. Turn off a step the project does not need.',
        'ps.cz.steps.sdlc': 'Task stages', 'ps.cz.steps.sdlc.d': 'Every task in Development goes through these stages. Turn off a stage to skip it for every task.',
        'ps.cz.arts.d.initial': 'Name what this step produces. Attach any document as its template, or leave it empty and the Assistant chooses a structure.',
        'ps.cz.arts.d.release': 'Documents written next to the code (the code itself goes to the repository). Attach any document as its template.',
        'ps.cz.arts.d.sdlc': 'Documents attached to each task at this stage. Attach any document as its template.',
        'ps.cz.open.initial': 'Open Initial phase', 'ps.cz.open.release': 'Open Scaffolding', 'ps.cz.open.sdlc': 'Open Development',
        'ps.cz.on': 'On', 'ps.cz.skipped': 'Off', 'ps.cz.skipped_d': 'Skipped for this project', 'ps.cz.skip_note': 'This step is turned off. Your instructions and artifacts are kept and come back when you turn it on.',
        'ps.cz.custom': 'Custom instructions',
        'ps.fl.reset': 'Reset to Procheck default', 'ps.fl.sum': '{a} artifacts · {t} with a template',
        'ps.fl.reset.t': 'Reset {ph} to the Procheck default?', 'ps.fl.reset.d': 'The phase prompt and the instructions go back to the default text, every step is turned on and gets its default artifacts without a template. Documents already generated are kept.', 'ps.fl.reset.done': '{ph} reset to the Procheck default',
                                        'ps.fl.count': '{n} artifact(s)', 'ps.fl.instr': 'Instructions for the Assistant', 'ps.fl.instr.d': 'Free text. What is this step for, what should the Assistant look at, what should the output look like?', 'ps.fl.instr.reset': 'Use default text',
        'ps.fl.arts': 'Artifacts', 'ps.fl.arts.d': 'Name what this step produces. Attach any document as its template, or leave it empty and the Assistant chooses a structure.',
        'ps.fl.name_ph': 'Artifact name', 'ps.fl.attach': 'Attach template', 'ps.fl.replace': 'Replace', 'ps.fl.rmfile': 'Remove template', 'ps.fl.add': 'Add artifact', 'ps.fl.rm': 'Remove artifact',
        'ps.fl.none': 'No artifacts — this step only guides the Assistant.', 'ps.fl.attached': 'Template attached: {f}',
        'ps.kicker': 'Project settings',        'ps.kicker': 'Project settings', 'ps.stored': 'Stored in', 'ps.pdir': 'Project directory', 'ps.reveal': 'Reveal', 'ps.copy': 'Copy path', 'ps.copied': 'Path copied',
        'ps.defaults': 'Defaults for every project come from', 'ps.unsaved': 'Unsaved changes', 'ps.discard': 'Discard', 'ps.saved': 'Saved to .procheck\\settings.json', 'ps.discarded': 'Changes discarded',
        'ps.n.general': 'General', 'ps.n.workflow': 'Workflow', 'ps.n.ai': 'AI overrides', 'ps.n.isolation': 'Isolation', 'ps.n.harness': 'Agent harness', 'ps.n.export': 'Export defaults', 'ps.n.storage': 'Storage', 'ps.n.danger': 'Danger zone',
        'ps.change': 'Change', 'ps.add': 'Add', 'ps.reset': 'Reset to default', 'ps.nonerepo': 'Not linked',
        'ps.general.d': 'Identity of the project and where it lives on disk.',
        'ps.g.name': 'Project name', 'ps.g.client': 'Client', 'ps.g.code': 'Project code', 'ps.g.code.d': 'Prefix for task keys, e.g. LP-142.', 'ps.g.desc': 'Description', 'ps.g.desc.d': 'The Assistant reads this as context in every chat.', 'ps.g.desc.ph': 'What problem does this project solve? Who are the users?',
        'ps.g.dir': 'Project directory', 'ps.g.dir.d': 'Where all project data is stored. Read-only here — use Move to relocate it.', 'ps.g.move': 'Move…',
        'ps.g.repo': 'Linked repository', 'ps.g.repo.d': 'The git repository agents work in. It can be inside the project directory or anywhere else.',
        'ps.move.t': 'Move project directory', 'ps.move.d': 'Procheck moves the whole directory, then updates <code>procheck.json</code> and the entry in <code>%LOCALAPPDATA%\\Procheck\\projects.json</code>. Close any agent runs first.', 'ps.move.to': 'New location', 'ps.move.btn': 'Move project', 'ps.moved': 'Project moved. Registry updated.',
        'ps.repo.picked': 'Repository linked',
        'ps.workflow.d': 'Where the project is in its lifecycle and how delivery is run.',
        'ps.w.phase': 'Current phase', 'ps.w.phase.d': 'Moving the phase changes which screen is your main working view — earlier work is kept.',
        'ps.w.method': 'Methodology', 'ps.w.method.d': 'Controls the board columns in the Development phase.', 'ps.m.scrum': 'Scrum', 'ps.m.kanban': 'Kanban', 'ps.m.hybrid': 'Waterfall hybrid',
        'ps.w.sprint': 'Sprint length', 'ps.w.sprint.d': 'Used by Scrum and hybrid projects.', 'ps.w.1': '1 week', 'ps.w.2': '2 weeks', 'ps.w.3': '3 weeks', 'ps.w.4': '4 weeks',
        'ps.ph.done': 'Done', 'ps.ph.prog': 'In progress', 'ps.ph.todo': 'Not started', 'ps.ph.cur': 'Current',
        'ps.gates': 'Phase gates',
        'ps.gate1': 'Scope sign-off before Scaffolding', 'ps.gate1.d': 'Requires the approved scope and estimate artifacts before the phase can advance.',
        'ps.gate2': 'Architecture approval before Development', 'ps.gate2.d': 'The scaffolding plan must be reviewed and marked approved.',
        'ps.gate3': 'Green e2e before a task can reach review', 'ps.gate3.d': 'Agents must pass the e2e command before handing a task over.',
        'ps.ai.d': 'Follow the app-wide default, or pin a CLI and model for this project only.',
        'ps.ai.use': 'Use app default', 'ps.ai.default': 'Claude Code · claude-opus-5-5', 'ps.ai.over': 'Override for this project', 'ps.ai.over.d': 'Pick a different CLI tool or model. Saved only in this project’s settings.json.',
        'ps.ai.cli': 'CLI tool', 'ps.ai.model': 'Model',
                'ps.iso.d': 'Sign in to each CLI once and every project reuses it. What is isolated per project is the context the CLI sees: working directory, profile, instructions, tools and sessions.',
        'ps.iso.l1': 'Sign-in', 'ps.iso.l1.d': 'Procheck’s CLI home in application data (<code>cli\\&lt;cli&gt;</code>, via <code>CLAUDE_CONFIG_DIR</code> / <code>CODEX_HOME</code>), signed in once in App settings. Shared by every project and kept apart from your own CLI profile.',
        'ps.iso.l2': 'Context', 'ps.iso.l2.d': 'Working directory, settings, MCP servers and instructions come from this project’s CLI profile — nothing from other projects.',
        'ps.iso.l3': 'Sessions', 'ps.iso.l3.d': 'Chats and agent runs only resume CLI sessions recorded in this project (<code>.procheck\\chats</code>, <code>.procheck\\runs</code>).',
        'ps.iso.shared': 'Shared', 'ps.iso.per': 'Per project',
        'ps.iso.note': 'Sign-in belongs to the CLI and is shown in App settings. Signing in or out there applies to every project. The project profile holds no credentials, so it is safe to keep next to the project.',
        'ps.prof.signed': 'Signed in · shared', 'ps.prof.sub': 'Subscription', 'ps.prof.key': 'API key',
        'ps.home.ready': 'Ready', 'ps.home.reset': 'Reset profile', 'ps.home.reset.t': 'Reset CLI profile?', 'ps.home.reset.d': 'Regenerates <code>{p}</code> from the app defaults and this project’s settings. Your CLI sign-in, chat history and artifacts are not affected.', 'ps.home.done': 'CLI profile regenerated',
        'ps.iso.global': 'Ignore the shared CLI-home config', 'ps.iso.global.d': 'Instructions, memory, MCP servers and plugins set in Procheck’s CLI home (shared by all projects) are not loaded. Only this project’s profile applies. Your personal CLI profile is never loaded either way.',
        'ps.iso.fs': 'Limit file access to the project', 'ps.iso.fs.d': 'The CLI can only read and write the project directory, the linked repository and agent worktrees.',
        'ps.iso.sess': 'Project-scoped sessions', 'ps.iso.sess.d': 'Always on. <code>--resume</code> only offers session ids saved in this project.',
        'ps.env': 'Environment variable allowlist', 'ps.env.d': 'Only these variables are passed from your system into the CLI, plus the CLI home Procheck sets. Everything else, including API keys, is dropped.', 'ps.env.prev': 'Resolved launch for', 'ps.env.inh': 'inherited', 'ps.env.nopass': 'not passed', 'ps.env.signin': 'inherited · unchanged', 'ps.env.home': 'Procheck CLI home · sign-in',
        'ps.env.c.cwd': 'working directory', 'ps.env.c.cmd': 'command', 'ps.env.c.env': 'environment',
        'ps.harness.d': 'How agents implement tasks in this project. Overrides the app defaults.',
        'ps.h.par': 'Max parallel worktrees', 'ps.h.par.d': 'How many agents can work at the same time.',
        'ps.h.root': 'Worktree root', 'ps.h.root.d': 'Relative to the project directory. Resolves to', 'ps.h.e2e': 'e2e command', 'ps.h.e2e.d': 'Run by the agent in the worktree to verify its work.',
        'ps.h.appr': 'Require approval before PR', 'ps.h.appr.d': 'Agents stop at review; only you can promote a task to a pull request.',
        'ps.h.target': 'PR target branch', 'ps.h.target.d': 'Pull requests are opened against this branch.', 'ps.h.branch': 'Branch naming', 'ps.h.branch.d': 'Pattern for agent branches. Example:',
        'ps.export.d': 'Defaults when you export artifacts from this project.', 'ps.fmt.docx': 'Editable, best for sharing with clients.', 'ps.fmt.pdf': 'Fixed layout for sign-off and archiving.', 'ps.fmt.md': 'Plain text that lives well in git.',
        'ps.ex.dest': 'Export folder', 'ps.ex.dest.d': 'Where exported files are written.', 'ps.ex.cover': 'Include cover page', 'ps.ex.cover.d': 'Add project name, client and version on the first page.', 'ps.ex.ver': 'Add version to file name', 'ps.ex.ver.d': 'e.g. Merchant-BRD-v3.docx',
        'ps.storage.d': 'What this project currently stores in its directory.', 'ps.st.in': 'in',
        'ps.t.0': 'Project manifest', 'ps.t.1': 'Uploaded documents (inputs)', 'ps.t.2': 'Generated & edited artifacts with versions', 'ps.t.3': 'Tasks, plans, review evidence', 'ps.t.4': 'Git repository (source code)', 'ps.t.5': 'Text extracted from sources (transcripts, OCR, parsed data) for the CLI', 'ps.t.6': 'Assistant chat history', 'ps.t.7': 'Agent run logs & evidence', 'ps.t.8': 'CLI profile per tool: settings, MCP, instructions', 'ps.t.9': 'Git worktrees created by agents', 'ps.t.10': 'Project-level overrides',
        'ps.st.chat': 'Chat history', 'ps.st.chat.d': 'Assistant conversations saved in .procheck\\chats.', 'ps.st.chat.clear': 'Clear history', 'ps.st.chat.t': 'Clear all chat history?', 'ps.st.chat.td': 'Deletes every saved Assistant conversation for this project. Artifacts are not affected.', 'ps.st.chat.done': 'Chat history cleared',
        'ps.st.runs': 'Agent run logs', 'ps.st.runs.d': 'Free space by deleting old run logs and evidence from .procheck\\runs.', 'ps.st.older': 'Older than', 'ps.st.days': 'days', 'ps.st.runs.clear': 'Clear logs', 'ps.st.runs.done': 'Cleared run logs older than {n} days · freed 96 MB',
        'ps.danger.d': 'These actions affect how the project is registered or stored on disk.',
        'ps.d.remove': 'Remove from Procheck', 'ps.d.remove.d': 'Keeps every file. Only deletes this project’s entry from <code>%LOCALAPPDATA%\\Procheck\\projects.json</code>. You can open the directory again later.', 'ps.d.remove.btn': 'Remove from list',
        'ps.d.remove.t': 'Remove “{n}” from Procheck?', 'ps.d.remove.td': 'The directory <code>{p}</code> stays exactly as it is. Only the registry entry is removed.', 'ps.d.removed': 'Removed from projects.json',
        'ps.d.delete': 'Delete project directory', 'ps.d.delete.d': 'Permanently deletes the directory and everything in it — sources, artifacts, board, chats and runs. This cannot be undone.', 'ps.d.delete.btn': 'Delete directory…',
        'ps.d.delete.t': 'Delete project directory?', 'ps.d.delete.td': 'This permanently deletes <code>{p}</code> and all of its contents. Type the project id <b>{id}</b> to confirm.', 'ps.d.delete.confirm': 'Delete permanently', 'ps.d.deleted': 'Project directory deleted (prototype)'
      },
      vi: {
        'ps.n.cz': 'Tuỳ chỉnh', 'ps.cz.d': 'Cách Trợ lý làm việc ở từng giai đoạn của dự án: một prompt cho giai đoạn, rồi các bước với hướng dẫn của bạn và tài liệu mà mỗi bước tạo ra. Để nguyên phần nào thì dùng mặc định của Procheck.',
        'ps.cz.prompt': 'Prompt của giai đoạn', 'ps.cz.prompt.d': 'Gửi kèm cho Trợ lý ở mọi tác vụ trong giai đoạn này. Dùng <code>{project}</code>, <code>{client}</code> và <code>{phase}</code> làm biến thay thế.',
        'ps.cz.steps.initial': 'Các bước', 'ps.cz.steps.initial.d': 'Các bước của giai đoạn khởi tạo theo thứ tự. Một bước hoàn thành khi tài liệu của nó được duyệt.',
        'ps.cz.steps.release': 'Các bước', 'ps.cz.steps.release.d': 'Những gì bộ khung thiết lập trong repository đã liên kết, theo thứ tự. Tắt bước nào dự án không cần.',
        'ps.cz.steps.sdlc': 'Các chặng của task', 'ps.cz.steps.sdlc.d': 'Mọi task ở giai đoạn Phát triển đều đi qua các chặng này. Tắt một chặng để bỏ qua nó cho mọi task.',
        'ps.cz.arts.d.initial': 'Đặt tên cho những gì bước này tạo ra. Đính kèm tài liệu bất kỳ làm template, hoặc để trống và Trợ lý tự chọn cấu trúc.',
        'ps.cz.arts.d.release': 'Tài liệu viết kèm mã nguồn (mã nguồn nằm trong repository). Đính kèm tài liệu bất kỳ làm template.',
        'ps.cz.arts.d.sdlc': 'Tài liệu gắn vào mỗi task ở chặng này. Đính kèm tài liệu bất kỳ làm template.',
        'ps.cz.open.initial': 'Mở giai đoạn khởi tạo', 'ps.cz.open.release': 'Mở Scaffolding', 'ps.cz.open.sdlc': 'Mở Phát triển',
        'ps.cz.on': 'Bật', 'ps.cz.skipped': 'Tắt', 'ps.cz.skipped_d': 'Bỏ qua cho dự án này', 'ps.cz.skip_note': 'Bước này đang tắt. Hướng dẫn và tài liệu của bạn vẫn được giữ và quay lại khi bật.',
        'ps.cz.custom': 'Hướng dẫn riêng',
        'ps.fl.reset': 'Khôi phục mặc định Procheck', 'ps.fl.sum': '{a} tài liệu · {t} có template',
        'ps.fl.reset.t': 'Khôi phục {ph} về mặc định Procheck?', 'ps.fl.reset.d': 'Prompt của giai đoạn và các hướng dẫn quay về nội dung mặc định, mọi bước được bật lại với tài liệu mặc định, không có template. Các tài liệu đã tạo vẫn được giữ.', 'ps.fl.reset.done': 'Đã khôi phục {ph} về mặc định Procheck',
                                        'ps.fl.count': '{n} tài liệu', 'ps.fl.instr': 'Hướng dẫn cho Trợ lý', 'ps.fl.instr.d': 'Viết tự do. Bước này để làm gì, Trợ lý cần xem gì, kết quả nên trông thế nào?', 'ps.fl.instr.reset': 'Dùng nội dung mặc định',
        'ps.fl.arts': 'Tài liệu', 'ps.fl.arts.d': 'Đặt tên cho những gì bước này tạo ra. Đính kèm tài liệu bất kỳ làm template, hoặc để trống và Trợ lý tự chọn cấu trúc.',
        'ps.fl.name_ph': 'Tên tài liệu', 'ps.fl.attach': 'Đính kèm template', 'ps.fl.replace': 'Thay file', 'ps.fl.rmfile': 'Gỡ template', 'ps.fl.add': 'Thêm tài liệu', 'ps.fl.rm': 'Gỡ tài liệu',
        'ps.fl.none': 'Chưa có tài liệu — bước này chỉ để hướng dẫn Trợ lý.', 'ps.fl.attached': 'Đã đính kèm template: {f}',
        'ps.kicker': 'Cài đặt dự án',        'ps.kicker': 'Cài đặt dự án', 'ps.stored': 'Lưu tại', 'ps.pdir': 'Thư mục dự án', 'ps.reveal': 'Mở thư mục', 'ps.copy': 'Sao chép đường dẫn', 'ps.copied': 'Đã sao chép đường dẫn',
        'ps.defaults': 'Giá trị mặc định cho mọi dự án nằm ở', 'ps.unsaved': 'Có thay đổi chưa lưu', 'ps.discard': 'Bỏ thay đổi', 'ps.saved': 'Đã lưu vào .procheck\\settings.json', 'ps.discarded': 'Đã bỏ các thay đổi',
        'ps.n.general': 'Chung', 'ps.n.workflow': 'Quy trình', 'ps.n.ai': 'Ghi đè AI', 'ps.n.isolation': 'Cô lập', 'ps.n.harness': 'Agent harness', 'ps.n.export': 'Mặc định xuất tệp', 'ps.n.storage': 'Lưu trữ', 'ps.n.danger': 'Vùng nguy hiểm',
        'ps.change': 'Đổi', 'ps.add': 'Thêm', 'ps.reset': 'Về mặc định', 'ps.nonerepo': 'Chưa liên kết',
        'ps.general.d': 'Thông tin nhận diện dự án và vị trí lưu trên ổ đĩa.',
        'ps.g.name': 'Tên dự án', 'ps.g.client': 'Khách hàng', 'ps.g.code': 'Mã dự án', 'ps.g.code.d': 'Tiền tố của mã task, ví dụ LP-142.', 'ps.g.desc': 'Mô tả', 'ps.g.desc.d': 'Trợ lý đọc phần này làm ngữ cảnh trong mọi cuộc chat.', 'ps.g.desc.ph': 'Dự án giải quyết vấn đề gì? Người dùng là ai?',
        'ps.g.dir': 'Thư mục dự án', 'ps.g.dir.d': 'Nơi lưu toàn bộ dữ liệu dự án. Chỉ đọc ở đây — dùng Di chuyển để đổi vị trí.', 'ps.g.move': 'Di chuyển…',
        'ps.g.repo': 'Repository liên kết', 'ps.g.repo.d': 'Git repository mà agent làm việc trong đó. Có thể nằm trong thư mục dự án hoặc ở nơi khác.',
        'ps.move.t': 'Di chuyển thư mục dự án', 'ps.move.d': 'Procheck di chuyển toàn bộ thư mục, sau đó cập nhật <code>procheck.json</code> và mục trong <code>%LOCALAPPDATA%\\Procheck\\projects.json</code>. Hãy dừng các lượt chạy agent trước.', 'ps.move.to': 'Vị trí mới', 'ps.move.btn': 'Di chuyển dự án', 'ps.moved': 'Đã di chuyển dự án. Đã cập nhật danh sách.',
        'ps.repo.picked': 'Đã liên kết repository',
        'ps.workflow.d': 'Dự án đang ở đâu trong vòng đời và cách vận hành việc triển khai.',
        'ps.w.phase': 'Giai đoạn hiện tại', 'ps.w.phase.d': 'Đổi giai đoạn sẽ đổi màn hình làm việc chính — công việc trước đó vẫn được giữ.',
        'ps.w.method': 'Phương pháp', 'ps.w.method.d': 'Quyết định các cột của bảng ở giai đoạn Phát triển.', 'ps.m.scrum': 'Scrum', 'ps.m.kanban': 'Kanban', 'ps.m.hybrid': 'Waterfall kết hợp',
        'ps.w.sprint': 'Độ dài sprint', 'ps.w.sprint.d': 'Áp dụng cho dự án Scrum và kết hợp.', 'ps.w.1': '1 tuần', 'ps.w.2': '2 tuần', 'ps.w.3': '3 tuần', 'ps.w.4': '4 tuần',
        'ps.ph.done': 'Hoàn tất', 'ps.ph.prog': 'Đang thực hiện', 'ps.ph.todo': 'Chưa bắt đầu', 'ps.ph.cur': 'Hiện tại',
        'ps.gates': 'Cổng giữa các giai đoạn',
        'ps.gate1': 'Chốt phạm vi trước khi sang Scaffolding', 'ps.gate1.d': 'Cần có tài liệu phạm vi và ước lượng đã duyệt thì mới chuyển giai đoạn.',
        'ps.gate2': 'Duyệt kiến trúc trước khi sang Phát triển', 'ps.gate2.d': 'Kế hoạch scaffolding phải được review và đánh dấu đã duyệt.',
        'ps.gate3': 'e2e đạt trước khi task sang review', 'ps.gate3.d': 'Agent phải chạy đạt lệnh e2e trước khi bàn giao task.',
        'ps.ai.d': 'Dùng mặc định chung của ứng dụng, hoặc cố định CLI và model riêng cho dự án này.',
        'ps.ai.use': 'Dùng mặc định của ứng dụng', 'ps.ai.default': 'Claude Code · claude-opus-5-5', 'ps.ai.over': 'Ghi đè cho dự án này', 'ps.ai.over.d': 'Chọn công cụ CLI hoặc model khác. Chỉ lưu trong settings.json của dự án.',
        'ps.ai.cli': 'Công cụ CLI', 'ps.ai.model': 'Model',
                'ps.iso.d': 'Đăng nhập mỗi CLI một lần, mọi dự án dùng chung. Phần được cô lập theo dự án là ngữ cảnh mà CLI nhìn thấy: thư mục làm việc, profile, chỉ dẫn, công cụ và phiên làm việc.',
        'ps.iso.l1': 'Đăng nhập', 'ps.iso.l1.d': 'Thư mục home CLI của Procheck trong dữ liệu ứng dụng (<code>cli\\&lt;cli&gt;</code>, qua <code>CLAUDE_CONFIG_DIR</code> / <code>CODEX_HOME</code>), đăng nhập một lần trong Cài đặt ứng dụng. Dùng chung cho mọi dự án và tách khỏi profile CLI của bạn.',
        'ps.iso.l2': 'Ngữ cảnh', 'ps.iso.l2.d': 'Thư mục làm việc, settings, MCP server và chỉ dẫn lấy từ CLI profile của dự án này — không lẫn từ dự án khác.',
        'ps.iso.l3': 'Phiên làm việc', 'ps.iso.l3.d': 'Chat và lượt chạy agent chỉ tiếp tục các phiên CLI được ghi trong dự án này (<code>.procheck\\chats</code>, <code>.procheck\\runs</code>).',
        'ps.iso.shared': 'Dùng chung', 'ps.iso.per': 'Theo dự án',
        'ps.iso.global': 'Bỏ qua cấu hình dùng chung trong home CLI', 'ps.iso.global.d': 'Chỉ dẫn, memory, MCP server và plugin đặt trong home CLI của Procheck (dùng chung cho mọi dự án) không được nạp. Chỉ áp dụng profile của dự án. Profile CLI cá nhân của bạn không bao giờ được nạp.',
        'ps.iso.fs': 'Giới hạn truy cập tệp trong dự án', 'ps.iso.fs.d': 'CLI chỉ được đọc/ghi thư mục dự án, repository liên kết và worktree của agent.',
        'ps.iso.sess': 'Phiên làm việc theo dự án', 'ps.iso.sess.d': 'Luôn bật. <code>--resume</code> chỉ đưa ra các session id đã lưu trong dự án này.',
        'ps.prof.signed': 'Đã đăng nhập · dùng chung', 'ps.prof.sub': 'Gói thuê bao', 'ps.prof.key': 'API key',
        'ps.env.signin': 'kế thừa · không đổi', 'ps.env.home': 'home CLI của Procheck · đăng nhập', 'ps.env.c.cwd': 'thư mục làm việc', 'ps.env.c.cmd': 'lệnh', 'ps.env.c.env': 'môi trường',
        'ps.iso.note': 'Đăng nhập thuộc về CLI và hiển thị trong Cài đặt ứng dụng. Đăng nhập hoặc đăng xuất ở đó áp dụng cho mọi dự án. Profile của dự án không chứa thông tin xác thực nên có thể lưu cạnh dự án.',
        'ps.home.ready': 'Sẵn sàng', 'ps.home.reset': 'Tạo lại profile', 'ps.home.reset.t': 'Tạo lại CLI profile?', 'ps.home.reset.d': 'Tạo lại <code>{p}</code> từ mặc định của ứng dụng và cài đặt dự án. Đăng nhập CLI, lịch sử chat và tài liệu không bị ảnh hưởng.', 'ps.home.done': 'Đã tạo lại CLI profile',
        'ps.env': 'Danh sách biến môi trường được phép', 'ps.env.d': 'Chỉ các biến này được chuyển từ hệ thống vào CLI. Mọi biến khác bị loại bỏ.', 'ps.env.prev': 'Môi trường sau khi áp dụng cho', 'ps.env.inh': 'kế thừa', 'ps.env.nopass': 'không chuyển',
        'ps.harness.d': 'Cách agent thực hiện task trong dự án này. Ghi đè mặc định của ứng dụng.',
        'ps.h.par': 'Số worktree song song tối đa', 'ps.h.par.d': 'Số agent có thể làm việc cùng lúc.',
        'ps.h.root': 'Thư mục gốc của worktree', 'ps.h.root.d': 'Tính từ thư mục dự án. Đường dẫn thực tế:', 'ps.h.e2e': 'Lệnh e2e', 'ps.h.e2e.d': 'Agent chạy trong worktree để tự kiểm chứng.',
        'ps.h.appr': 'Yêu cầu duyệt trước khi tạo PR', 'ps.h.appr.d': 'Agent dừng ở bước review; chỉ bạn mới đưa task lên pull request.',
        'ps.h.target': 'Nhánh đích của PR', 'ps.h.target.d': 'Pull request được mở vào nhánh này.', 'ps.h.branch': 'Quy tắc đặt tên nhánh', 'ps.h.branch.d': 'Mẫu tên nhánh của agent. Ví dụ:',
        'ps.export.d': 'Mặc định khi xuất tài liệu của dự án này.', 'ps.fmt.docx': 'Chỉnh sửa được, hợp để gửi khách hàng.', 'ps.fmt.pdf': 'Bố cục cố định để ký duyệt và lưu trữ.', 'ps.fmt.md': 'Văn bản thuần, phù hợp lưu trong git.',
        'ps.ex.dest': 'Thư mục xuất', 'ps.ex.dest.d': 'Nơi ghi các tệp đã xuất.', 'ps.ex.cover': 'Thêm trang bìa', 'ps.ex.cover.d': 'Thêm tên dự án, khách hàng và phiên bản ở trang đầu.', 'ps.ex.ver': 'Thêm phiên bản vào tên tệp', 'ps.ex.ver.d': 'VD: Merchant-BRD-v3.docx',
        'ps.storage.d': 'Những gì dự án này đang lưu trong thư mục của nó.', 'ps.st.in': 'trong',
        'ps.t.0': 'Tệp mô tả dự án', 'ps.t.1': 'Tài liệu tải lên (đầu vào)', 'ps.t.2': 'Tài liệu do AI tạo và chỉnh sửa, có phiên bản', 'ps.t.3': 'Task, kế hoạch, bằng chứng review', 'ps.t.4': 'Git repository (mã nguồn)', 'ps.t.5': 'Văn bản trích từ nguồn (transcript, OCR, dữ liệu đã phân tích) cho CLI', 'ps.t.6': 'Lịch sử chat với Trợ lý', 'ps.t.7': 'Log và bằng chứng các lượt chạy agent', 'ps.t.8': 'CLI profile cho từng công cụ: settings, MCP, chỉ dẫn', 'ps.t.9': 'Git worktree do agent tạo', 'ps.t.10': 'Ghi đè cấp dự án',
        'ps.st.chat': 'Lịch sử chat', 'ps.st.chat.d': 'Các cuộc trò chuyện với Trợ lý lưu trong .procheck\\chats.', 'ps.st.chat.clear': 'Xoá lịch sử', 'ps.st.chat.t': 'Xoá toàn bộ lịch sử chat?', 'ps.st.chat.td': 'Xoá mọi cuộc trò chuyện với Trợ lý đã lưu của dự án này. Tài liệu không bị ảnh hưởng.', 'ps.st.chat.done': 'Đã xoá lịch sử chat',
        'ps.st.runs': 'Log lượt chạy agent', 'ps.st.runs.d': 'Giải phóng dung lượng bằng cách xoá log và bằng chứng cũ trong .procheck\\runs.', 'ps.st.older': 'Cũ hơn', 'ps.st.days': 'ngày', 'ps.st.runs.clear': 'Xoá log', 'ps.st.runs.done': 'Đã xoá log cũ hơn {n} ngày · giải phóng 96 MB',
        'ps.danger.d': 'Các thao tác này ảnh hưởng đến cách dự án được đăng ký hoặc lưu trên ổ đĩa.',
        'ps.d.remove': 'Gỡ khỏi Procheck', 'ps.d.remove.d': 'Giữ nguyên mọi tệp. Chỉ xoá mục của dự án này trong <code>%LOCALAPPDATA%\\Procheck\\projects.json</code>. Bạn có thể mở lại thư mục sau.', 'ps.d.remove.btn': 'Gỡ khỏi danh sách',
        'ps.d.remove.t': 'Gỡ “{n}” khỏi Procheck?', 'ps.d.remove.td': 'Thư mục <code>{p}</code> được giữ nguyên. Chỉ mục đăng ký bị gỡ.', 'ps.d.removed': 'Đã gỡ khỏi projects.json',
        'ps.d.delete': 'Xoá thư mục dự án', 'ps.d.delete.d': 'Xoá vĩnh viễn thư mục và mọi thứ bên trong — nguồn, tài liệu, bảng, chat và lượt chạy. Không thể hoàn tác.', 'ps.d.delete.btn': 'Xoá thư mục…',
        'ps.d.delete.t': 'Xoá thư mục dự án?', 'ps.d.delete.td': 'Thao tác này xoá vĩnh viễn <code>{p}</code> cùng toàn bộ nội dung. Nhập mã dự án <b>{id}</b> để xác nhận.', 'ps.d.delete.confirm': 'Xoá vĩnh viễn', 'ps.d.deleted': 'Đã xoá thư mục dự án (bản mẫu)'
      }
    });

    (function () {
      const D = PC.data;
      const $ = id => document.getElementById(id);
      const tx = k => PC.t(k);
      const P = () => PC.project();
      const CLI_ICON = { claude: 'bot-message-square', codex: 'terminal-square' };
      const MODELS = { claude: ['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-haiku-5-5', 'claude-fable-5-2'], codex: ['gpt-6-luna', 'gpt-5.6-terra', 'gpt-5.6-luna'] };
      const PROJ_SIZES = [[0.003, '3 KB'], [86, '86 MB'], [41, '41 MB'], [12, '12 MB'], [236, '236 MB'], [18, '18 MB'], [6, '6 MB'], [148, '148 MB'], [22, '22 MB'], [94, '94 MB'], [0.001, '1 KB']];
      const TREE_COL = ['var(--fg-faint)', 'var(--brand)', 'var(--accent-purple)', 'var(--accent-teal)', 'var(--fg-muted)', 'var(--info)', 'var(--accent-sky)', 'var(--warning)', 'var(--accent-magenta)', 'var(--success)', 'var(--fg-faint)'];
      const WF = PC.workflow, Lx = o => PC.L(o);
      const S = { cz: 'initial', flows: {}, openStep: {}, aiMode: 'default', env: ['PATH', 'TEMP', 'TMP', 'SystemRoot', 'NODE_OPTIONS'], envCli: 'claude', isoGlobal: true, isoFs: true, phase: null, fmt: 'docx', dirty: false, chatsCleared: false };
      const LS = { get(k, d) { try { return localStorage.getItem('pc.' + k) || d; } catch (e) { return d; } } };
      const join = (a, b) => a.replace(/\\+$/, '') + '\\' + b;
      const code = p => p.short;
      const projectSettings = p => D.projectSettings.byProject[p.id] || {};

      function renderHead() {
        const p = P(), settings = join(p.dir, '.procheck\\settings.json');
        $('head').innerHTML = `<div class="ps-main"><div class="project-avatar" style="background:${p.color}">${PC.esc(p.short)}</div>
          <div style="min-width:0"><span class="kicker">${tx('ps.kicker')}</span><h1>${PC.esc(p.name)}</h1>
            <div class="meta">
              <span><i data-lucide="file-json"></i><span class="k">${tx('ps.stored')}</span><code>${PC.esc(settings)}</code></span>
              <span><i data-lucide="folder"></i><span class="k">${tx('ps.pdir')}</span><code>${PC.esc(p.dir)}</code></span>
            </div></div></div>
          <div class="actions"><button class="btn btn-secondary" data-act="reveal"><i data-lucide="folder-search"></i>${tx('ps.reveal')}</button><button class="btn btn-secondary" data-act="copy"><i data-lucide="copy"></i>${tx('ps.copy')}</button></div>`;
      }

      function bind() {
        const p = P();
        document.querySelectorAll('[data-bind]').forEach(el => {
          const k = el.dataset.bind;
          el.textContent = k === 'dir' ? p.dir : k === 'repo' ? (p.repo || tx('ps.nonerepo')) : k === 'worktrees' ? join(p.dir, ($('wt-root') ? $('wt-root').value : '.procheck\\worktrees')) : k === 'export' ? join(p.dir, 'artifacts\\export') : '';
        });
        $('ai-default-d').textContent = tx('ps.ai.default');
      }

      function fillForm() {
        const p = P();
        $('f-name').value = p.name; $('f-client').value = p.client; $('f-code').value = code(p);
        $('f-desc').value = projectSettings(p).description || '';
      }

      function renderPhases() {
        const p = P(); if (!S.phase) S.phase = p.phase;
        const cols = { initial: 'var(--phase-initial)', release: 'var(--phase-release)', sdlc: 'var(--phase-sdlc)' };
        $('phases').innerHTML = D.phases.map(ph => {
          const v = p.progress[ph.id], st = v >= 100 ? 'done' : v <= 0 ? 'todo' : 'prog';
          return `<button type="button" class="ph ${S.phase === ph.id ? 'is-selected' : ''}" style="--_c:${cols[ph.id]}" data-phase="${ph.id}">
            <span class="h"><i data-lucide="${ph.icon}"></i>${tx('phase.' + ph.id)}${S.phase === ph.id ? `<span class="badge badge-brand" style="margin-left:auto">${tx('ps.ph.cur')}</span>` : ''}</span>
            <span class="bar"><i style="width:${v}%"></i></span><span class="m"><span>${tx('ps.ph.' + st)}</span><b>${v}%</b></span></button>`;
        }).join('');
      }

      function renderOverride() {
        $('ai-over').classList.toggle('is-off', S.aiMode !== 'override');
        document.querySelectorAll('#ai-mode .opt').forEach(o => { const on = o.dataset.v === S.aiMode; o.classList.toggle('is-selected', on); o.setAttribute('aria-checked', on); });
        const cli = $('ov-cli').value || 'claude';
        $('ov-cli').innerHTML = D.cli.map(c => `<option value="${c.id}" ${c.id === cli ? 'selected' : ''}>${PC.esc(c.name)}</option>`).join('');
        $('ov-model').innerHTML = (MODELS[cli] || []).map(m => `<option>${m}</option>`).join('');
      }

      const AUTH = { claude: 'sub', codex: 'key' };
      function renderHomes() {
        $('homes').innerHTML = D.cli.map(c => {
          const path = PC.projectCli(c.id);
          const files = PC.cliProfileFiles(c.id).map(x => `<code>${PC.esc(x)}</code>`).join('');
          return `<div class="home-row"><i data-lucide="${CLI_ICON[c.id] || 'terminal'}"></i>
            <div class="grow" style="min-width:0"><div style="font-size:var(--text-sm);font-weight:600;color:var(--fg-strong)">${PC.esc(c.name)}</div>
              <div class="signin"><span class="dot dot-success"></span>${tx('ps.prof.signed')}<span>·</span>${tx(AUTH[c.id] === 'key' ? 'ps.prof.key' : 'ps.prof.sub')}</div>
              <div class="ro wide" style="margin-top:6px"><i data-lucide="folder-cog"></i><span title="${PC.esc(path)}">${PC.esc(path)}</span></div>
              <div class="prof-files">${files}</div></div>
            <span class="badge badge-success"><i data-lucide="check"></i>${tx('ps.home.ready')}</span>
            <button class="btn btn-ghost btn-sm" data-act="reset-home" data-id="${c.id}"><i data-lucide="rotate-ccw"></i>${tx('ps.home.reset')}</button></div>`;
        }).join('');
      }

      function renderEnv() {
        $('envchips').innerHTML = S.env.map(v => `<span class="chip">${PC.esc(v)}<button type="button" data-rm="${PC.esc(v)}" aria-label="remove"><i data-lucide="x" class="icon-sm"></i></button></span>`).join('');
        $('env-cli').innerHTML = D.cli.map(c => `<button class="${S.envCli === c.id ? 'is-active' : ''}" data-cli="${c.id}">${PC.esc(c.name)}</button>`).join('');
        const p = P(), cli = S.envCli;
        const L = (k, v, cls) => `<span class="c-k">${k}</span>=<span class="${cls || ''}">${PC.esc(v)}</span>`;
        const C = t => `<span class="c-d"># ${PC.esc(t)}</span>`;
        const bin = cli === 'codex' ? 'codex' : 'claude';
        const flags = PC.cliFlags(cli, p, { global: !S.isoGlobal }).split(' --').map((x, i) => (i ? '  --' : '') + x);
        if (S.isoFs && p.repo) flags.push('  --add-dir ' + p.repo);
        const lines = [
          C(tx('ps.env.c.cwd')), PC.esc(p.dir), '',
          C(tx('ps.env.c.cmd')), PC.esc(bin + ' ' + flags.join(' \\\n')), '',
          C(tx('ps.env.c.env')),
          L(PC.cliEnv(cli), PC.esc(PC.cliHome(cli)) + '  <' + tx('ps.env.home') + '>', 'c-ok'),
          L('HOME', '<' + tx('ps.env.signin') + '>', 'c-d'), L('USERPROFILE', '<' + tx('ps.env.signin') + '>', 'c-d'), L('APPDATA', '<' + tx('ps.env.inh') + '>', 'c-d'),
          ...S.env.map(v => L(v, '<' + tx('ps.env.inh') + '>', 'c-d')),
          L(cli === 'claude' ? 'ANTHROPIC_API_KEY' : 'OPENAI_API_KEY', '<' + tx('ps.env.nopass') + '>', 'c-no')
        ];
        $('envprev').innerHTML = lines.join('\n');
        PC.refresh($('envchips'));
      }

      function renderStorage() {
        const total = PROJ_SIZES.reduce((a, x) => a + x[0], 0);
        $('st-total').textContent = Math.round(total) + ' MB';
        $('st-bar').innerHTML = PROJ_SIZES.map((x, i) => x[0] > 1 ? `<i style="width:${(x[0] / total) * 100}%;background:${TREE_COL[i]}"></i>` : '').join('');
        $('st-tree').innerHTML = D.storage.project.items.map((it, i) => {
          const size = S.chatsCleared && i === 6 ? '0 KB' : PROJ_SIZES[i][1];
          return `<div class="znode"><i data-lucide="${PC.storageIcon(it.path)}"></i><span class="zp"><i style="background:${TREE_COL[i]}"></i>${PC.esc(it.path.replace('<cli>', '*'))}</span><span class="zs">${size}</span><span class="zd">${tx('ps.t.' + i)}</span></div>`;
        }).join('');
        $('chat-size').textContent = S.chatsCleared ? '0 KB · 0' : '6 MB · 38 chats';
      }

      /* ---------------- Customization: per phase, a phase prompt and steps with free-text instructions + artifacts ---------------- */
      const CZ = ['initial', 'release', 'sdlc'];
      const PHREF = { initial: 'initial/overview', release: 'scaffolding', sdlc: 'development' };
      const ph = () => WF.phase(S.cz);
      const flow = (k = S.cz) => { if (!S.flows[k]) S.flows[k] = WF.phase(k).get(P().id); return S.flows[k]; };
      function renderTabs() {
        $('czTabs').innerHTML = CZ.map(k => { const d = D.phases.find(x => x.id === k), f = flow(k), W = WF.phase(k);
          const n = W.STEPS.filter(sk => !f.steps[sk].off).length;
          return `<button type="button" role="tab" class="tab ${S.cz === k ? 'is-active' : ''}" aria-selected="${S.cz === k}" data-cz="${k}"><i data-lucide="${d.icon}" class="icon-sm"></i>${tx('phase.' + k)}<span class="count">${n}</span></button>`; }).join('');
      }
      function renderFlow() {
        const W = ph(), F = flow(), open = S.openStep[S.cz];
        const all = W.STEPS.flatMap(sk => F.steps[sk].arts);
        renderTabs();
        $('fl-sum').textContent = PC.t('ps.fl.sum', { a: all.length, t: all.filter(a => a.file).length });
        $('czOpen').href = PC.href(PHREF[S.cz]); $('czOpenL').textContent = tx('ps.cz.open.' + S.cz);
        if (document.activeElement !== $('czPrompt')) $('czPrompt').value = W.prompt(F);
        $('czPromptReset').style.display = F.prompt == null ? 'none' : '';
        $('czStepsT').textContent = tx('ps.cz.steps.' + S.cz); $('czStepsD').textContent = tx('ps.cz.steps.' + S.cz + '.d');
        $('flow').innerHTML = W.STEPS.map((sk, i) => {
          const st = F.steps[sk];
          const rows = st.arts.map((a, n) => `<div class="fa" data-row="${sk}|${n}"><i data-lucide="${W.artIcon(a)}"></i>
              <input class="input" data-aname="${sk}|${n}" value="${PC.esc(a.name || (W.SEED[a.id] ? W.artName(a) : ''))}" placeholder="${PC.esc(tx('ps.fl.name_ph'))}">
              ${a.file ? `<div class="fa-file"><i data-lucide="file-badge"></i><span class="nm" title="${PC.esc(a.file.name)}">${PC.esc(a.file.name)}</span><span class="sz">${PC.esc(a.file.size || '')}</span>
                  <button type="button" class="btn btn-ghost btn-sm btn-icon" data-act="fa-pick" data-s="${sk}" data-n="${n}" data-i18n-tip="ps.fl.replace"><i data-lucide="replace"></i></button>
                  <button type="button" class="btn btn-ghost btn-sm btn-icon" data-act="fa-unfile" data-s="${sk}" data-n="${n}" data-i18n-tip="ps.fl.rmfile"><i data-lucide="x"></i></button></div>`
                : `<button type="button" class="btn btn-secondary btn-sm fa-attach" data-act="fa-pick" data-s="${sk}" data-n="${n}"><i data-lucide="paperclip"></i>${tx('ps.fl.attach')}</button>`}
              <button type="button" class="btn btn-ghost btn-sm btn-icon" data-act="fa-rm" data-s="${sk}" data-n="${n}" data-i18n-tip="ps.fl.rm"><i data-lucide="trash-2"></i></button></div>`).join('');
          const toggle = W.optional ? `<label class="fs-off"><span>${tx(st.off ? 'ps.cz.skipped' : 'ps.cz.on')}</span><span class="switch"><input type="checkbox" data-off="${sk}" ${st.off ? '' : 'checked'}></span></label>` : '';
          return `<details class="fstep ${st.off ? 'is-off' : ''}" ${open === sk ? 'open' : ''} data-step="${sk}">
            <summary><span class="fs-n">${String(i + 1).padStart(2, '0')}</span><span class="fs-t"><b>${PC.esc(Lx(W.STEP_META[sk].name))}</b><small>${st.off ? tx('ps.cz.skipped_d') : PC.esc(PC.t('ps.fl.count', { n: st.arts.length })) + (st.arts.length ? ' · ' + st.arts.map(a => PC.esc(W.artName(a))).join(', ') : '')}</small></span>
              ${st.instr != null ? `<span class="tag">${tx('ps.cz.custom')}</span>` : ''}${toggle}<i data-lucide="chevron-down" class="chev"></i></summary>
            ${st.off ? `<div class="fs-skip">${tx('ps.cz.skip_note')}</div>` : ''}
            <div class="fs-sec"><div class="fs-sec-h"><div class="sinfo"><div class="slabel">${tx('ps.fl.instr')}</div><div class="sdesc">${tx('ps.fl.instr.d')}</div></div>
                ${st.instr != null ? `<button type="button" class="btn btn-ghost btn-sm" data-act="instr-reset" data-s="${sk}"><i data-lucide="rotate-ccw"></i>${tx('ps.fl.instr.reset')}</button>` : ''}</div>
              <textarea class="textarea instr" data-instr="${sk}" spellcheck="false">${PC.esc(W.instr(F, sk))}</textarea></div>
            <div class="fs-sec"><div class="fs-sec-h"><div class="sinfo"><div class="slabel">${tx('ps.fl.arts')}</div><div class="sdesc">${tx('ps.cz.arts.d.' + S.cz)}</div></div>
                <button type="button" class="btn btn-secondary btn-sm" data-act="fa-add" data-s="${sk}"><i data-lucide="plus"></i>${tx('ps.fl.add')}</button></div>
              <div class="fa-list">${rows || `<div class="fa-none">${tx('ps.fl.none')}</div>`}</div></div>
          </details>`;
        }).join('');
        PC.refresh($('czTabs')); PC.refresh($('flow')); PC.refresh($('czPromptReset').parentElement);
      }
      const flowDirty = sk => { if (sk) S.openStep[S.cz] = sk; setDirty(true); renderFlow(); };
      function attach(sk, n, f) {
        if (!f) return;
        flow().steps[sk].arts[n].file = { name: f.name, size: WF.fileSize(f), updated: '2026-11-26' };
        flowDirty(sk); PC.toast(PC.t('ps.fl.attached', { f: PC.esc(f.name) }), { icon: 'paperclip' });
      }
      function setCz(k) { if (!CZ.includes(k)) return; S.cz = k; renderFlow(); }

      function renderBranchExample() {
        const example = projectSettings(P()).branchExample, v = $('branch').value.replace(/&lt;/g, '<').replace(/&gt;/g, '>');
        $('branch-ex').textContent = v.replace('<id>', example.id).replace('<slug>', example.slug);
      }

      function sectionOf(sub) {
        const m = sub.match(/^customize-(\w+)$/);
        if (m && CZ.includes(m[1])) return { id: 'customize', cz: m[1] };
        if (sub === 'initial-flow') return { id: 'customize', cz: 'initial' };
        return { id: sub, cz: null };
      }
      function applySub(sub, delay) {
        const target = sectionOf(sub || '');
        if (target.cz && target.cz !== S.cz) setCz(target.cz);
        const el = sub && document.getElementById(target.id);
        if (el && el.classList.contains('sec')) setTimeout(() => el.scrollIntoView(), delay);
      }

      function renderAll() { renderHead(); bind(); renderPhases(); renderFlow(); renderOverride(); renderHomes(); renderEnv(); renderStorage(); PC.refresh(document.querySelector('.canvas')); }

      function setDirty(v) { S.dirty = v; $('savebar').classList.toggle('is-off', !v); }
      function spy() {
        const cv = $('canvas'), top = cv.getBoundingClientRect().top + 90; let cur = 'general';
        document.querySelectorAll('.sec').forEach(s => { if (s.getBoundingClientRect().top <= top) cur = s.id; });
        if (cv.scrollTop + cv.clientHeight >= cv.scrollHeight - 4) cur = 'danger';
        document.querySelectorAll('#setnav a').forEach(a => a.classList.toggle('is-active', a.dataset.sec === cur));
      }

      function dlgMove() {
        const p = P();
        PC.modal({ title: tx('ps.move.t'), width: 520,
          body: `<p class="text-sm text-muted">${tx('ps.move.d')}</p><div class="field" style="margin-top:12px"><label class="label">${tx('ps.move.to')}</label><div class="row"><input class="input mono" value="${PC.esc(p.dir.replace(/[^\\]+$/, '') + 'archive\\' + p.dir.split('\\').pop())}"><button class="btn btn-secondary" type="button"><i data-lucide="folder-open"></i></button></div></div>`,
          actions: [{ label: tx('common.cancel'), kind: 'ghost' }, { label: tx('ps.move.btn'), kind: 'primary', icon: 'folder-output', onClick: () => PC.toast(tx('ps.moved'), { icon: 'folder-output' }) }] });
      }
      function dlgRemove() {
        const p = P();
        PC.modal({ title: tx('ps.d.remove.t').replace('{n}', PC.esc(p.name.split(' — ')[0])), width: 480, body: `<p class="text-sm text-muted">${tx('ps.d.remove.td').replace('{p}', PC.esc(p.dir))}</p>`,
          actions: [{ label: tx('common.cancel'), kind: 'ghost' }, { label: tx('ps.d.remove.btn'), kind: 'danger', icon: 'list-x', onClick: () => { PC.toast(tx('ps.d.removed'), { icon: 'list-x' }); setTimeout(() => PC.go('home'), 900); } }] });
      }
      function dlgDelete() {
        const p = P();
        const m = PC.modal({ title: tx('ps.d.delete.t'), width: 500,
          body: `<div class="alert alert-danger" style="margin-bottom:12px"><i data-lucide="triangle-alert"></i><div class="text-sm">${tx('ps.d.delete.td').replace('{p}', PC.esc(p.dir)).replace('{id}', PC.esc(p.id))}</div></div><input class="input mono" id="del-in" autocomplete="off" placeholder="${PC.esc(p.id)}">`,
          actions: [{ label: tx('common.cancel'), kind: 'ghost' }, { label: tx('ps.d.delete.confirm'), kind: 'danger', icon: 'trash-2', onClick: ov => { if (ov.querySelector('#del-in').value.trim() !== p.id) return false; PC.toast(tx('ps.d.deleted'), { icon: 'trash-2', tone: 'danger' }); setTimeout(() => PC.go('home'), 900); } }] });
        const btn = m.el.querySelector('.modal-footer .btn-danger'), inp = m.el.querySelector('#del-in');
        btn.disabled = true; inp.addEventListener('input', () => { btn.disabled = inp.value.trim() !== p.id; }); inp.focus();
      }
      function dlgConfirm(title, body, label, icon, fn) {
        PC.modal({ title, width: 460, body: `<p class="text-sm text-muted">${body}</p>`, actions: [{ label: tx('common.cancel'), kind: 'ghost' }, { label, kind: 'danger', icon, onClick: fn }] });
      }

      function wire() {
        document.addEventListener('click', e => {
          const a = e.target.closest('[data-act]'); if (!a) return;
          const act = a.dataset.act, p = P();
          if (act === 'reveal') PC.toast(PC.esc(p.dir), { icon: 'folder-search' });
          else if (act === 'copy') { try { navigator.clipboard.writeText(p.dir); } catch (er) {} PC.toast(tx('ps.copied'), { icon: 'copy' }); }
          else if (act === 'move') dlgMove();
          else if (act === 'repo' || act === 'browse') { PC.toast(tx('ps.repo.picked'), { icon: 'folder-open' }); setDirty(true); }
          else if (act === 'remove') dlgRemove();
          else if (act === 'delete') dlgDelete();
          else if (act === 'reset-home') { const c = D.cli.find(x => x.id === a.dataset.id); dlgConfirm(tx('ps.home.reset.t'), tx('ps.home.reset.d').replace('{p}', PC.esc(PC.projectCli(c.id))), tx('ps.home.reset'), 'rotate-ccw', () => PC.toast(tx('ps.home.done'), { icon: 'rotate-ccw' })); }
          else if (act === 'env-add') { const v = $('env-in').value.trim().toUpperCase().replace(/[^A-Z0-9_]/g, ''); if (v && !S.env.includes(v)) { S.env.push(v); renderEnv(); setDirty(true); } $('env-in').value = ''; }
          else if (act === 'clear-chats') dlgConfirm(tx('ps.st.chat.t'), tx('ps.st.chat.td'), tx('ps.st.chat.clear'), 'trash-2', () => { S.chatsCleared = true; renderStorage(); PC.refresh($('st-tree')); PC.toast(tx('ps.st.chat.done')); });
          else if (act === 'clear-runs') PC.toast(tx('ps.st.runs.done').replace('{n}', $('runs-days').value || 30), { icon: 'eraser' });
          else if (act === 'save') { Object.keys(S.flows).forEach(k => WF.phase(k).save(p.id, S.flows[k])); setDirty(false); PC.toast(tx('ps.saved')); }
          else if (act === 'fl-reset') dlgConfirm(PC.t('ps.fl.reset.t', { ph: tx('phase.' + S.cz) }), tx('ps.fl.reset.d'), tx('ps.fl.reset'), 'rotate-ccw', () => { S.flows[S.cz] = ph().defaults(); flowDirty(); PC.toast(PC.t('ps.fl.reset.done', { ph: tx('phase.' + S.cz) }), { icon: 'rotate-ccw' }); });
          else if (act === 'prompt-reset') { flow().prompt = null; $('czPrompt').value = ph().prompt(flow()); flowDirty(); }
          else if (act === 'instr-reset') { flow().steps[a.dataset.s].instr = null; flowDirty(a.dataset.s); }
          else if (act === 'fa-add') { const arts = flow().steps[a.dataset.s].arts; arts.push({ id: 'a-' + Date.now(), name: '', file: null }); flowDirty(a.dataset.s); const ins = document.querySelectorAll('[data-aname^="' + a.dataset.s + '|"]'); if (ins.length) ins[ins.length - 1].focus(); }
          else if (act === 'fa-rm') { flow().steps[a.dataset.s].arts.splice(+a.dataset.n, 1); flowDirty(a.dataset.s); }
          else if (act === 'fa-unfile') { flow().steps[a.dataset.s].arts[+a.dataset.n].file = null; flowDirty(a.dataset.s); }
          else if (act === 'fa-pick') { S.pickFor = [a.dataset.s, +a.dataset.n]; $('fl-file').click(); }
          else if (act === 'discard') { fillForm(); S.flows = {}; renderFlow(); setDirty(false); PC.toast(tx('ps.discarded'), { icon: 'undo-2' }); }
        });
        $('content').addEventListener('input', e => { if (e.target.closest('.card')) setDirty(true); if (e.target.id === 'wt-root') bind(); });
        $('content').addEventListener('change', e => { if (e.target.closest('.card')) setDirty(true); });
        $('czPrompt').addEventListener('input', e => { flow().prompt = e.target.value; $('czPromptReset').style.display = ''; setDirty(true); });
        $('czTabs').addEventListener('click', e => { const b = e.target.closest('[data-cz]'); if (b) { setCz(b.dataset.cz); PC.setSub('customize-' + b.dataset.cz); } });
        $('flow').addEventListener('input', e => {
          const el = e.target;
          if (el.dataset.instr) { flow().steps[el.dataset.instr].instr = el.value; setDirty(true); }
          else if (el.dataset.aname) { const [sk, n] = el.dataset.aname.split('|'); flow().steps[sk].arts[+n].name = el.value; setDirty(true); }
        });
        $('fl-file').addEventListener('change', e => { const f = e.target.files[0]; if (f && S.pickFor) attach(S.pickFor[0], S.pickFor[1], f); e.target.value = ''; });
        $('flow').addEventListener('dragover', e => { const r = e.target.closest('.fa'); if (!r) return; e.preventDefault(); document.querySelectorAll('.fa.is-over').forEach(x => x !== r && x.classList.remove('is-over')); r.classList.add('is-over'); });
        $('flow').addEventListener('dragleave', e => { const r = e.target.closest('.fa'); if (r && !r.contains(e.relatedTarget)) r.classList.remove('is-over'); });
        $('flow').addEventListener('drop', e => { const r = e.target.closest('.fa'); if (!r) return; e.preventDefault(); r.classList.remove('is-over'); const [sk, n] = r.dataset.row.split('|'); attach(sk, +n, e.dataTransfer.files[0]); });
        $('flow').addEventListener('toggle', e => { if (e.target.open) S.openStep[S.cz] = e.target.dataset.step; }, true);
        $('flow').addEventListener('change', e => { const el = e.target; if (!el.dataset.off) return; flow().steps[el.dataset.off].off = !el.checked; flowDirty(); });
        $('phases').addEventListener('click', e => { const b = e.target.closest('[data-phase]'); if (!b) return; S.phase = b.dataset.phase; renderPhases(); PC.refresh($('phases')); setDirty(true); });
        const pick = (el, fn) => { el.addEventListener('click', e => { const o = e.target.closest('.opt'); if (o && el.contains(o)) fn(o); }); el.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('opt')) { e.preventDefault(); fn(e.target); } }); };
        pick($('ai-mode'), o => { S.aiMode = o.dataset.v; renderOverride(); setDirty(true); });
        pick($('fmt'), o => { S.fmt = o.dataset.v; document.querySelectorAll('#fmt .opt').forEach(x => x.classList.toggle('is-selected', x === o)); setDirty(true); });
        $('ov-cli').addEventListener('change', () => { const cli = $('ov-cli').value; $('ov-model').innerHTML = (MODELS[cli] || []).map(m => `<option>${m}</option>`).join(''); });
        $('envchips').addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (!b) return; S.env = S.env.filter(v => v !== b.dataset.rm); renderEnv(); setDirty(true); });
        $('env-cli').addEventListener('click', e => { const b = e.target.closest('[data-cli]'); if (!b) return; S.envCli = b.dataset.cli; renderEnv(); });
        $('iso-global').addEventListener('change', e => { S.isoGlobal = e.target.checked; renderEnv(); });
        $('iso-fs').addEventListener('change', e => { S.isoFs = e.target.checked; renderEnv(); });
        $('env-in').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); document.querySelector('[data-act="env-add"]').click(); } });
        $('par').addEventListener('input', e => { $('par-v').textContent = e.target.value; });
        $('sprint').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; document.querySelectorAll('#sprint button').forEach(x => x.classList.toggle('is-active', x === b)); setDirty(true); });
        $('branch').addEventListener('input', renderBranchExample);
        $('setnav').addEventListener('click', e => { const a = e.target.closest('a[data-sec]'); if (!a) return; e.preventDefault(); document.getElementById(a.dataset.sec).scrollIntoView({ behavior: 'smooth', block: 'start' }); PC.setSub(a.dataset.sec); });
        $('canvas').addEventListener('scroll', spy, { passive: true });
      }

      PC.onReady(() => {
        S.openStep = { initial: 'discovery', release: 'structure', sdlc: 'design' };
        const initial = sectionOf(route.sub);
        if (initial.cz) S.cz = initial.cz;
        $('branch').value = 'agent/<id>-<slug>';
        fillForm(); wire(); renderAll(); renderBranchExample(); spy();
        applySub(route.sub, 60);
        PC.assistant.setContext([{ icon: 'sliders-horizontal', label: PC.t('nav.project_settings') }, { icon: 'folder', label: P().dir }]);
      });
      document.addEventListener('pc:lang', renderAll);
      document.addEventListener('pc:route', e => applySub(e.detail.sub, 0));
    })();
  
  },
});
