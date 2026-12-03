PC.screen('new-project', {
  shell: 'home',
  nav: route => (route.params.get('mode') === 'open' ? 'open-project' : 'new-project'),
  crumb: route => (route.params.get('mode') === 'open' ? 'np.open.title' : 'np.title'),
  assistant: 'closed',
  css: `
    /* ===== New / open project — enterprise, flat. Page-only styles, semantic tokens only ===== */
    .canvas { container-type: inline-size; }
    .wrap-np { max-width: 1120px; margin: 0 auto; }

    /* stepper: a strip at the top of the wizard panel */
    .wiz-steps { padding: 12px var(--space-6); border-bottom: 1px solid var(--border-default); }
    .stepper .step { background: none; border: 0; padding: 0; cursor: pointer; font: inherit; font-size: var(--text-sm); font-weight: var(--weight-medium); color: var(--fg-subtle); display: inline-flex; align-items: center; gap: 8px; }
    .stepper .step.is-current { color: var(--fg-strong); }
    .stepper .step.is-done { color: var(--fg-default); }
    .stepper .step:hover .step-label { color: var(--fg-strong); }
    .stepper .step.is-current .step-index { box-shadow: none; }

    /* layout */
    .wiz { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: var(--space-6); align-items: start; }
    .aside { position: sticky; top: var(--space-4); }
    .np-panel { border: 1px solid var(--border-default); border-radius: var(--radius-lg); background: var(--bg-surface); overflow: hidden; }
    .sec-head { padding: var(--space-4) var(--space-6) 0; }
    .sec-head h4 { font-size: var(--text-md); margin: 0; }
    .sec-head p { margin: 2px 0 0; font-size: var(--text-sm); color: var(--fg-muted); }
    .sec { padding: var(--space-5) var(--space-6); display: flex; flex-direction: column; gap: var(--space-5); }
    .sec + .sec { border-top: 1px solid var(--border-subtle); }
    .sec-head + .sec { padding-top: var(--space-4); }
    .wiz-foot { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding: 10px var(--space-6); border-top: 1px solid var(--border-default); background: var(--bg-surface-2); }
    .fgrid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: var(--space-4); }
    .s2 { grid-column: span 2; } .s3 { grid-column: span 3; } .s4 { grid-column: span 4; } .s6 { grid-column: 1 / -1; }
    .req { color: var(--danger-fg); margin-left: 2px; }
    .ferr { display: none; font-size: var(--text-xs); color: var(--danger-fg); align-items: center; gap: 4px; }
    .ferr svg { width: 12px; height: 12px; }
    .field.has-error .ferr { display: flex; }
    .field.has-error .input { border-color: var(--danger); }
    .field.has-error .input:focus { box-shadow: 0 0 0 3px color-mix(in srgb, var(--danger) 25%, transparent); }
    .sub-title { display: flex; align-items: baseline; justify-content: space-between; gap: var(--space-3); margin-bottom: var(--space-2); }
    .sub-title h5 { font-size: var(--text-sm); font-weight: var(--weight-semibold); margin: 0; display: inline-flex; align-items: center; gap: var(--space-2); }
    /* plain note line (no tinted box) */
    .note-line { display: flex; gap: var(--space-2); align-items: flex-start; font-size: var(--text-xs); color: var(--fg-muted); line-height: 1.55; }
    .note-line > svg { width: 14px; height: 14px; flex-shrink: 0; margin-top: 2px; color: var(--fg-subtle); }
    .note-line.ok > svg { color: var(--success-fg); }
    .note-line.warn > svg { color: var(--warning-fg); }
    .note-line code { font-size: 11px; }

    /* project directory + tree (plain, no inner box) */
    .dir-row { display: flex; gap: var(--space-2); }
    .ptree-head { display: flex; align-items: center; gap: 8px; padding: 6px 0; font-family: var(--font-mono); font-size: 12px; color: var(--fg-strong); font-weight: var(--weight-medium); }
    .ptree-head svg { width: 14px; height: 14px; color: var(--fg-subtle); flex-shrink: 0; }
    .ptree-head .badge { font-family: var(--font-sans); flex-shrink: 0; }
    .tbody { position: relative; margin: 2px 0 4px 6px; border-left: 1px solid var(--border-default); }
    .tnode { position: relative; display: grid; grid-template-columns: 16px minmax(0, 232px) minmax(0, 1fr); align-items: center; gap: 10px; padding: 4px 8px 4px 18px; font-size: var(--text-xs); }
    .tnode::before { content: ""; position: absolute; left: 0; top: 50%; width: 10px; border-top: 1px solid var(--border-default); }
    .tnode svg { width: 14px; height: 14px; color: var(--fg-subtle); }
    .tnode .tp { font-family: var(--font-mono); font-size: 11.5px; color: var(--fg-default); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .tnode.is-hidden .tp { color: var(--fg-muted); }
    .tnode .td { color: var(--fg-subtle); }
    .tnode:hover { background: var(--bg-hover); }
    .repo-quick { display: flex; align-items: center; gap: var(--space-2); flex-wrap: wrap; margin-top: 2px; }
    .repo-quick code { font-size: 11px; }

    /* selectable options: flat tiles, nothing boxed inside */
    .opts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-3); }
    .opts.two { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .opt { position: relative; display: flex; flex-direction: column; gap: var(--space-2); padding: var(--space-4); border: 1px solid var(--border-default); border-radius: var(--radius-md); background: var(--bg-surface); cursor: pointer; text-align: left; transition: border-color var(--dur-fast), background var(--dur-fast); }
    .opt:hover { border-color: var(--border-strong); }
    .opt:focus-visible { outline: none; box-shadow: var(--shadow-focus); }
    .opt.is-selected { border-color: var(--brand); background: color-mix(in srgb, var(--brand) 5%, var(--bg-surface)); box-shadow: inset 0 0 0 1px var(--brand); }
    .opt .tick { position: absolute; top: 14px; right: 14px; width: 16px; height: 16px; border-radius: 50%; border: 1.5px solid var(--border-strong); display: flex; align-items: center; justify-content: center; color: transparent; background: var(--bg-surface); }
    .opt .tick svg { width: 10px; height: 10px; stroke-width: 3.5; }
    .opt.is-selected .tick { background: var(--brand); border-color: var(--brand); color: var(--fg-on-brand); }
    .opt-top { display: flex; align-items: center; gap: var(--space-2); padding-right: 24px; }
    .opt-ico { display: inline-flex; flex-shrink: 0; }
    .opt-ico svg { width: 16px; height: 16px; }
    .opt-ico.initial { color: var(--brand-fg); } .opt-ico.release { color: var(--accent-purple); } .opt-ico.sdlc { color: var(--accent-teal-fg); }
    .opt h4 { font-size: var(--text-md); margin: 0; }
    .opt p { margin: 0; font-size: var(--text-sm); color: var(--fg-muted); line-height: 1.5; }
    .opt .tags { margin-top: auto; padding-top: var(--space-1); font-size: var(--text-xs); color: var(--fg-subtle); line-height: 1.5; }
    .opt .tags .tag { display: inline; height: auto; padding: 0; border: 0; background: none; border-radius: 0; font-size: inherit; color: inherit; }
    .opt .tags .tag + .tag::before { content: " · "; color: var(--fg-faint); }
    .opt-row.is-disabled, .field.is-disabled { opacity: .55; pointer-events: none; }
    .opt-skip { display: none; align-items: center; gap: 5px; font-size: var(--text-xs); color: var(--fg-subtle); font-weight: var(--weight-medium); }
    .opt-skip svg { width: 12px; height: 12px; }
    .opt.is-skipped .opt-skip { display: inline-flex; }
    .opt.is-skipped { background: var(--bg-surface-2); }
    .opt.is-skipped h4, .opt.is-skipped p { color: var(--fg-subtle); }

    /* phase plan: one ruled row of three columns */
    .pv { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-5); }
    .pv .bar { height: 4px; border-radius: 1px; background: var(--bg-surface-3); margin-bottom: 6px; position: relative; overflow: hidden; }
    .pv .bar i { position: absolute; inset: 0; }
    .pv b { display: block; font-size: var(--text-xs); color: var(--fg-default); font-weight: var(--weight-semibold); }
    .pv span { font-size: var(--text-2xs); color: var(--fg-subtle); }
    .pv .is-start span { color: var(--brand-fg); font-weight: var(--weight-semibold); }
    .pv .is-skipped b { color: var(--fg-subtle); text-decoration: line-through; }
    .pv .is-skipped .bar { background: repeating-linear-gradient(135deg, var(--bg-surface-3) 0 4px, transparent 4px 8px); }
    .pv-note { display: flex; align-items: flex-start; gap: var(--space-2); margin: var(--space-3) 0 0; font-size: var(--text-xs); color: var(--fg-muted); }
    .pv-note svg { width: 14px; height: 14px; flex-shrink: 0; margin-top: 1px; color: var(--fg-subtle); }

    /* files: ruled rows, plain glyphs */
    .dropzone { padding: var(--space-5); }
    .dz-ico { display: inline-flex; color: var(--fg-subtle); }
    .dz-ico svg { width: 22px; height: 22px; }
    .dropzone.is-over .dz-ico, .dropzone:hover .dz-ico { color: var(--brand-fg); }
    .flist { display: flex; flex-direction: column; border-top: 1px solid var(--border-subtle); }
    .fitem { display: flex; align-items: center; gap: var(--space-3); padding: 8px 0; border-bottom: 1px solid var(--border-subtle); }
    .fitem .file-tile { width: 16px; height: 16px; background: none !important; color: var(--fg-subtle) !important; }
    .fitem .file-tile svg { width: 16px; height: 16px; }
    .fitem .fname { font-size: var(--text-sm); font-weight: var(--weight-medium); color: var(--fg-default); }
    .fitem .fmeta { font-size: var(--text-xs); color: var(--fg-subtle); }
    .fitem .progress { width: 120px; height: 4px; }
    .flist-empty { padding: var(--space-4) 0; font-size: var(--text-sm); color: var(--fg-subtle); border-bottom: 1px solid var(--border-subtle); }

    /* ai */
    .cli-card { gap: var(--space-3); }
    .cli-top { display: flex; align-items: center; gap: var(--space-3); padding-right: 24px; }
    .cli-logo { display: inline-flex; color: var(--fg-muted); flex-shrink: 0; }
    .cli-logo svg { width: 20px; height: 20px; }
    .opt.is-selected .cli-logo { color: var(--brand-fg); }
    .cli-meta { display: flex; flex-direction: column; gap: 4px; font-size: var(--text-xs); color: var(--fg-subtle); }
    .cli-model { display: flex; flex-direction: column; gap: 4px; font-size: var(--text-xs); color: var(--fg-subtle); font-weight: var(--weight-medium); }
    .cli-model .select { width: 100%; }
    .home-t { font-size: var(--text-sm); font-weight: var(--weight-semibold); color: var(--fg-strong); }
    #home-code { border: 0; margin-top: 8px; padding: 8px 12px; }
    .rev { display: flex; flex-direction: column; border-top: 1px solid var(--border-subtle); }
    .rev-item { display: flex; align-items: flex-start; gap: var(--space-3); padding: 8px 0; border-bottom: 1px solid var(--border-subtle); font-size: var(--text-sm); }
    .rev-item > svg { color: var(--success-fg); margin-top: 2px; }
    .rev-item .k { width: 150px; flex-shrink: 0; color: var(--fg-subtle); }
    .rev-item .v { min-width: 0; color: var(--fg-default); word-break: break-word; }
    .rev-item .v code { font-size: 11.5px; }

    /* summary aside: one panel, tip is its last section */
    .sum-head { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-4); border-bottom: 1px solid var(--border-default); }
    .sum-head .project-avatar { width: 36px; height: 36px; }
    .sum-rows { padding: 0 var(--space-4); }
    .sum-row { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding: 9px 0; border-bottom: 1px solid var(--border-subtle); font-size: var(--text-xs); }
    .sum-row:last-child { border-bottom: 0; }
    .sum-row .k { display: inline-flex; align-items: center; gap: 6px; color: var(--fg-subtle); white-space: nowrap; }
    .sum-row .k svg { width: 13px; height: 13px; }
    .sum-row .v { color: var(--fg-default); font-weight: var(--weight-medium); text-align: right; min-width: 0; }
    .tip-line { padding: 12px var(--space-4); border-top: 1px solid var(--border-default); background: var(--bg-surface-2); }

    /* open existing project */
    .open-wrap { max-width: 860px; margin: 0 auto; }
    .recent-list { display: flex; flex-direction: column; border-top: 1px solid var(--border-subtle); }
    .recent-item { display: flex; align-items: center; gap: var(--space-3); padding: 8px var(--space-2); border: 0; border-bottom: 1px solid var(--border-subtle); background: transparent; text-align: left; cursor: pointer; width: 100%; font: inherit; color: inherit; }
    .recent-item:hover { background: var(--bg-hover); }
    .recent-item.is-picked { background: color-mix(in srgb, var(--brand) 7%, var(--bg-surface)); box-shadow: inset 2px 0 0 var(--brand); }
    .recent-item .project-avatar { width: 26px; height: 26px; font-size: 10px; }
    .recent-item .rp { font-family: var(--font-mono); font-size: 11.5px; color: var(--fg-subtle); }
    .detect { display: flex; flex-direction: column; gap: var(--space-4); }
    .detect-head { display: flex; align-items: center; gap: var(--space-3); flex-wrap: wrap; }
    .detect-head .project-avatar { width: 36px; height: 36px; font-size: 13px; }
    .detect-phases { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-5); }
    .detect-phases .dp-h { display: flex; justify-content: space-between; font-size: var(--text-xs); margin-bottom: 6px; color: var(--fg-muted); font-weight: var(--weight-medium); }
    .detect-phases .dp-h b { color: var(--fg-default); font-variant-numeric: tabular-nums; }
    .facts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 var(--space-6); border-top: 1px solid var(--border-subtle); }
    .fact { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding: 8px 0; border-bottom: 1px solid var(--border-subtle); font-size: var(--text-xs); }
    .fact .k { color: var(--fg-subtle); white-space: nowrap; }
    .fact .v { color: var(--fg-default); font-weight: var(--weight-medium); min-width: 0; text-align: right; }
    .fact .v.mono { font-size: 11px; font-weight: 400; }
    .checks { display: flex; flex-direction: column; gap: 6px; }
    .checks .ck { display: flex; align-items: flex-start; gap: var(--space-2); font-size: var(--text-sm); color: var(--fg-default); }
    .checks .ck svg { margin-top: 2px; width: 15px; height: 15px; flex-shrink: 0; }
    .checks .ck.ok svg { color: var(--success-fg); } .checks .ck.info svg { color: var(--fg-subtle); }
    .checks .ck code { font-size: 11.5px; }
    .kicker-l { font-size: var(--text-2xs); font-weight: var(--weight-semibold); text-transform: uppercase; letter-spacing: var(--tracking-kicker, .06em); color: var(--fg-subtle); }

    /* creating modal */
    .cstep { display: flex; align-items: flex-start; gap: var(--space-3); padding: 8px 0; font-size: var(--text-sm); color: var(--fg-faint); transition: color var(--dur-base); }
    .cstep .ci { width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 1px; }
    .cstep .ci i.pend { width: 8px; height: 8px; border-radius: 50%; background: var(--border-strong); }
    .cstep.is-run { color: var(--fg-strong); font-weight: var(--weight-medium); }
    .cstep.is-done { color: var(--fg-default); }
    .cstep.is-done .ci { color: var(--success); }
    .cstep small { display: block; font-family: var(--font-mono); font-size: 11px; color: var(--fg-subtle); font-weight: 400; margin-top: 1px; }

    @container (max-width: 980px) {
      .wiz { grid-template-columns: minmax(0, 1fr); }
      .aside { position: static; }
    }
    @container (max-width: 760px) {
      .opts, .opts.two { grid-template-columns: minmax(0, 1fr); }
      .s2, .s3, .s4 { grid-column: 1 / -1; }
      .stepper .step-label { display: none; }
      .stepper .step.is-current .step-label { display: inline; }
      .sec, .sec-head, .wiz-foot, .wiz-steps { padding-left: var(--space-4); padding-right: var(--space-4); }
      .rev-item .k { width: 100px; }
      .tnode { grid-template-columns: 16px minmax(0, 1fr); } .tnode .td { display: none; }
      .facts { grid-template-columns: minmax(0, 1fr); } .detect-phases, .pv { grid-template-columns: minmax(0, 1fr); gap: var(--space-3); }
    }
  `,
  html: `
  <main class="canvas"><div class="canvas-inner"><div class="wrap-np">

    <div class="page-head">
      <div style="min-width:0;flex:1 1 420px">
        <div class="crumbs text-xs text-subtle row gap-2" style="margin-bottom:6px"><a href="#/home" class="text-subtle" data-i18n="shell.home"></a><i data-lucide="chevron-right" class="icon-sm"></i><span id="h-crumb" data-i18n="np.title"></span></div>
        <h1 id="h-h1" data-i18n="np.h1"></h1>
        <div class="meta"><span id="h-sub" data-i18n="np.sub"></span></div>
      </div>
      <div class="actions"><a class="btn btn-ghost" href="#/home"><i data-lucide="x"></i><span data-i18n="common.cancel"></span></a></div>
    </div>

    <div id="new-flow">
    <div class="wiz">
      <div class="np-panel" id="wizard">
        <div class="wiz-steps"><div class="stepper" id="stepper"></div></div>

        <!-- STEP 1 · Basics -->
        <section data-panel="1">
          <div class="sec-head"><h4 data-i18n="np.s1.t"></h4><p data-i18n="np.s1.d"></p></div>
          <div class="sec">
            <div class="fgrid">
              <div class="field s4" id="f-name">
                <label class="label" for="name"><span data-i18n="np.name"></span><span class="req">*</span></label>
                <input class="input" id="name" autocomplete="off" data-i18n-placeholder="np.name.ph">
                <div class="ferr"><i data-lucide="alert-circle"></i><span data-i18n="np.err.name"></span></div>
              </div>
              <div class="field s2">
                <label class="label" for="code" data-i18n="np.code"></label>
                <input class="input mono" id="code" maxlength="6" autocomplete="off" placeholder="LP" style="text-transform:uppercase">
                <div class="hint" data-i18n="np.code.h"></div>
              </div>
              <div class="field s3">
                <label class="label" for="client" data-i18n="np.client"></label>
                <input class="input" id="client" autocomplete="off" data-i18n-placeholder="np.client.ph">
              </div>
              <div class="field s3">
                <label class="label" for="industry" data-i18n="np.industry"></label>
                <select class="select" id="industry">
                  <option value="fintech" data-i18n="np.ind.fintech"></option>
                  <option value="retail" data-i18n="np.ind.retail"></option>
                  <option value="health" data-i18n="np.ind.health"></option>
                  <option value="logistics" data-i18n="np.ind.logistics"></option>
                  <option value="mfg" data-i18n="np.ind.mfg"></option>
                  <option value="edu" data-i18n="np.ind.edu"></option>
                  <option value="other" data-i18n="np.ind.other"></option>
                </select>
              </div>
              <div class="field s6">
                <label class="label" for="desc" data-i18n="np.desc"></label>
                <textarea class="textarea" id="desc" data-i18n-placeholder="np.desc.ph"></textarea>
                <div class="hint" data-i18n="np.desc.h"></div>
              </div>
            </div>
            <div class="field" id="f-dir">
              <label class="label" for="dir"><span data-i18n="np.dir"></span><span class="req">*</span></label>
              <div class="dir-row">
                <div class="input-group grow"><i data-lucide="folder"></i><input class="input mono" id="dir" autocomplete="off" spellcheck="false" data-i18n-placeholder="np.dir.ph"></div>
                <button class="btn btn-secondary" id="dir-browse" type="button"><i data-lucide="folder-open"></i><span data-i18n="np.browse"></span></button>
              </div>
              <div class="ferr"><i data-lucide="alert-circle"></i><span id="dir-err"></span></div>
              <div class="hint" data-i18n="np.dir.h"></div>
            </div>
          </div>
          <div class="sec">
            <div>
              <div class="sub-title"><h5 data-i18n="np.tree.title"></h5><span class="text-xs text-subtle" data-i18n="np.tree.sub"></span></div>
              <div class="ptree" id="ptree"></div>
            </div>
            <div class="note-line"><i data-lucide="hard-drive"></i><div class="grow" data-i18n-html="np.tree.note"></div></div>
          </div>
        </section>

        <!-- STEP 2 · Starting phase -->
        <section data-panel="2" class="hidden">
          <div class="sec-head"><h4 data-i18n="np.s2.t"></h4><p data-i18n="np.s2.d"></p></div>
          <div class="sec">
            <div class="opts" id="phases" role="radiogroup">
              <div class="opt is-selected" role="radio" tabindex="0" aria-checked="true" data-phase="initial">
                <span class="tick"><i data-lucide="check"></i></span>
                <div class="opt-top"><span class="opt-ico initial"><i data-lucide="compass"></i></span><h4 data-i18n="np.phase.initial.t"></h4></div>
                <p data-i18n="np.phase.initial.d"></p>
                <span class="opt-skip"><i data-lucide="skip-forward"></i><span data-i18n="np.phase.skipped"></span></span>
                <div class="tags"><span class="tag" data-i18n="np.tag.notes"></span><span class="tag">BRD</span><span class="tag" data-i18n="np.tag.scope"></span><span class="tag" data-i18n="np.tag.estimate"></span><span class="tag">SOW</span></div>
              </div>
              <div class="opt" role="radio" tabindex="0" aria-checked="false" data-phase="release">
                <span class="tick"><i data-lucide="check"></i></span>
                <div class="opt-top"><span class="opt-ico release"><i data-lucide="rocket"></i></span><h4 data-i18n="np.phase.release.t"></h4></div>
                <p data-i18n="np.phase.release.d"></p>
                <span class="opt-skip"><i data-lucide="skip-forward"></i><span data-i18n="np.phase.skipped"></span></span>
                <div class="tags"><span class="tag" data-i18n="np.tag.arch"></span><span class="tag" data-i18n="np.tag.scaffold"></span><span class="tag">Infra</span><span class="tag">CI/CD</span></div>
              </div>
              <div class="opt" role="radio" tabindex="0" aria-checked="false" data-phase="sdlc">
                <span class="tick"><i data-lucide="check"></i></span>
                <div class="opt-top"><span class="opt-ico sdlc"><i data-lucide="infinity"></i></span><h4 data-i18n="np.phase.sdlc.t"></h4></div>
                <p data-i18n="np.phase.sdlc.d"></p>
                <span class="opt-skip"><i data-lucide="skip-forward"></i><span data-i18n="np.phase.skipped"></span></span>
                <div class="tags"><span class="tag">Kanban</span><span class="tag">Worktree</span><span class="tag" data-i18n="np.tag.evidence"></span><span class="tag">Pull request</span></div>
              </div>
            </div>
          </div>
          <div class="sec">
            <div>
              <div class="sub-title"><h5 data-i18n="np.pv.title"></h5></div>
              <div class="pv" id="pv"></div>
              <p class="pv-note hidden" id="pvNote"><i data-lucide="skip-forward"></i><span></span></p>
            </div>
            <div class="fgrid">
              <div class="field s3" id="method-field">
                <label class="label" for="method" data-i18n="np.method"></label>
                <select class="select" id="method">
                  <option value="scrum" data-i18n="np.method.scrum"></option>
                  <option value="kanban" data-i18n="np.method.kanban"></option>
                  <option value="hybrid" data-i18n="np.method.hybrid"></option>
                </select>
              </div>
              <div class="field s3" style="justify-content:flex-end"><div class="hint" id="method-hint" style="padding-bottom:8px"></div></div>
            </div>
          </div>
        </section>

        <!-- STEP 3 · Sources -->
        <section data-panel="3" class="hidden">
          <div class="sec-head"><h4 data-i18n="np.s3.t"></h4><p data-i18n="np.s3.d"></p></div>
          <div class="sec">
            <div class="dropzone" id="dz" tabindex="0" role="button">
              <span class="dz-ico"><i data-lucide="upload-cloud"></i></span>
              <b style="font-size:var(--text-sm);color:var(--fg-default)" data-i18n="np.drop.t"></b>
              <span class="text-xs" data-i18n="np.drop.d"></span>
              <input type="file" id="file-input" multiple class="hidden" accept=".pdf,.doc,.docx,.xlsx,.xls,.md,.txt,.vtt,.srt,.mp3,.wav,.m4a">
            </div>
            <div>
              <div class="sub-title"><h5 data-i18n="np.files.title"></h5></div>
              <div class="flist" id="flist"></div>
            </div>
          </div>
          <div class="sec">
            <div class="field" id="f-repo">
              <div class="sub-title" style="margin-bottom:0"><h5 class="label" data-i18n="np.repo.title"></h5><span class="badge" id="repo-badge"></span></div>
              <div class="row">
                <div class="input-group grow"><i data-lucide="folder-git-2"></i><input class="input mono" id="repo" autocomplete="off" data-i18n-placeholder="np.repo.ph"></div>
                <button class="btn btn-secondary" id="browse" type="button"><i data-lucide="folder-open"></i><span data-i18n="np.repo.browse"></span></button>
              </div>
              <div class="repo-quick"><button class="btn btn-ghost btn-sm" id="repo-inside" type="button"><i data-lucide="corner-down-right"></i><span id="repo-inside-t"></span></button><span class="hint" data-i18n="np.repo.or"></span></div>
              <div class="ferr"><i data-lucide="alert-circle"></i><span data-i18n="np.repo.err"></span></div>
              <div class="hint" id="repo-hint"></div>
              <div id="repo-ok"></div>
            </div>
          </div>
        </section>

        <!-- STEP 4 · AI setup -->
        <section data-panel="4" class="hidden">
          <div class="sec-head"><h4 data-i18n="np.s4.t"></h4><p data-i18n="np.s4.d"></p></div>
          <div class="sec">
            <div>
              <div class="sub-title"><h5 data-i18n="np.ai.cli"></h5></div>
              <div class="opts two" id="clis" role="radiogroup"></div>
            </div>
          </div>
          <div class="sec">
            <div class="note-line" style="font-size:var(--text-sm)">
              <i data-lucide="shield-check"></i>
              <div class="grow" style="min-width:0">
                <div class="home-t" data-i18n="np.ai.home.t"></div>
                <div class="text-sm text-muted" style="margin-top:2px" data-i18n-html="np.ai.home.d"></div>
                <div class="code" id="home-code"></div>
              </div>
            </div>
          </div>
          <div class="sec">
            <div>
              <div class="sub-title"><h5 data-i18n="np.rev.title"></h5><span class="badge badge-success"><i data-lucide="check"></i><span data-i18n="np.rev.ready"></span></span></div>
              <div class="rev" id="review"></div>
            </div>
          </div>
        </section>

        <div class="wiz-foot">
          <button class="btn btn-ghost" id="back" type="button"><i data-lucide="arrow-left"></i><span data-i18n="np.back"></span></button>
          <div class="row">
            <span class="text-xs text-subtle" id="step-of"></span>
            <button class="btn btn-primary" id="next" type="button"><span data-i18n="np.next"></span><i data-lucide="arrow-right"></i></button>
            <button class="btn btn-ai is-primary hidden" id="create" type="button"><i data-lucide="sparkles"></i><span data-i18n="np.create"></span></button>
          </div>
        </div>
      </div>

      <aside class="aside">
        <div class="np-panel">
          <div class="sum-head" id="sum-head"></div>
          <div class="sum-rows" id="sum-rows"></div>
          <div class="tip-line note-line"><i data-lucide="lightbulb"></i><span id="tip"></span></div>
        </div>
      </aside>
    </div>
    </div><!-- /new-flow -->

    <!-- OPEN EXISTING PROJECT (?mode=open) -->
    <div id="open-flow" class="open-wrap hidden">
      <div class="np-panel">
        <div class="sec-head"><h4 data-i18n="np.open.s.t"></h4><p data-i18n="np.open.s.d"></p></div>
        <div class="sec">
          <div class="field">
            <label class="label" for="o-path" data-i18n="np.open.path"></label>
            <div class="dir-row">
              <div class="input-group grow"><i data-lucide="folder"></i><input class="input mono" id="o-path" autocomplete="off" spellcheck="false" data-i18n-placeholder="np.open.ph"></div>
              <button class="btn btn-secondary" id="o-browse" type="button"><i data-lucide="folder-open"></i><span data-i18n="np.browse"></span></button>
            </div>
            <div class="hint" data-i18n="np.open.h"></div>
          </div>
          <div>
            <div class="sub-title"><h5 data-i18n="np.open.recent"></h5><span class="text-xs text-subtle" data-i18n="np.open.recent.h"></span></div>
            <div class="recent-list" id="o-recent"></div>
          </div>
        </div>
        <div class="sec" id="o-result"></div>
        <div class="wiz-foot">
          <a class="btn btn-ghost" href="#/new-project"><i data-lucide="folder-plus"></i><span data-i18n="np.open.create"></span></a>
          <div class="row">
            <a class="btn btn-ghost" href="#/home" data-i18n="common.cancel"></a>
            <button class="btn btn-primary" id="o-open" type="button" disabled><i data-lucide="folder-open"></i><span data-i18n="np.open.btn"></span></button>
          </div>
        </div>
      </div>
    </div>

  </div></div></main>
`,
  mount(route) {
    PC.i18n.extend({
      en: {
        'np.title': 'New project', 'np.h1': 'Create a new project',
        'np.sub': 'Set up your project in four steps. Everything is stored in the directory you choose — change it later in Project settings.',
        'np.s1': 'Basics', 'np.s2': 'Starting phase', 'np.s3': 'Sources', 'np.s4': 'AI setup',
        'np.s1.t': 'Project basics', 'np.s1.d': 'Tell Procheck what you are building and where the project lives on disk.',
        'np.s2.t': 'Where does this project start?', 'np.s2.d': 'Pick the phase to begin with. Phases before it are skipped: they stay disabled and have no artifacts.',
        'np.s3.t': 'Sources', 'np.s3.d': 'Give the Assistant material to work from and, if needed, connect an existing repository.',
        'np.s4.t': 'AI setup', 'np.s4.d': 'Choose which CLI tool powers the Assistant and how the agent is allowed to work.',
        'np.name': 'Project name', 'np.name.ph': 'e.g. Lotus Pay — Merchant Portal', 'np.err.name': 'Project name is required.',
        'np.code': 'Project code', 'np.code.h': 'Used for task keys, e.g. LP-142.',
        'np.client': 'Client', 'np.client.ph': 'e.g. Lotus Financial Group',
        'np.industry': 'Industry',
        'np.ind.fintech': 'Fintech & Banking', 'np.ind.retail': 'Retail & E-commerce', 'np.ind.health': 'Healthcare', 'np.ind.logistics': 'Logistics & Supply chain', 'np.ind.mfg': 'Manufacturing', 'np.ind.edu': 'Education', 'np.ind.other': 'Other',
        'np.desc': 'Description', 'np.desc.ph': 'What problem does this project solve? Who are the users?', 'np.desc.h': 'The Assistant reads this as project context for every chat.',
        'np.dir': 'Project directory', 'np.dir.ph': 'D:\\Projects\\my-project', 'np.browse': 'Browse',
        'np.dir.h': 'Procheck creates this folder if needed and keeps all project data inside it. Suggested from the project name — edit freely.',
        'np.dir.err.empty': 'Choose a project directory.', 'np.dir.err.bad': 'Enter a full path, for example D:\\Projects\\my-project.', 'np.dir.picked': 'Folder selected',
        'np.tree.title': 'What Procheck will create', 'np.tree.sub': 'inside your project directory', 'np.tree.new': 'New',
        'np.tree.note': 'Application-level data — settings, CLI registrations, logs and cache — stays in <code>%LOCALAPPDATA%\\Procheck</code> and is never written into your project.',
        'np.t.0': 'Project manifest: name, client, phase, linked repo', 'np.t.1': 'Uploaded documents (inputs)', 'np.t.2': 'Generated & edited artifacts with versions', 'np.t.3': 'Tasks, plans, review evidence',
        'np.t.4': 'Git repository with the project source code', 'np.t.5': 'Text extracted from sources (transcripts, OCR, parsed data) that the CLI reads', 'np.t.6': 'Assistant chat history', 'np.t.7': 'Agent run logs & evidence', 'np.t.8': 'CLI profile per tool: settings, MCP, instructions', 'np.t.9': 'Git worktrees created by agents', 'np.t.10': 'Project-level overrides (CLI, model, harness)',
        'np.phase.initial.t': 'Initial phase', 'np.phase.initial.d': 'Start with discovery. Upload existing documents; the Assistant consults the initial-phase process and the AI drafts meeting notes, BRD, scope, estimates and SOW.',
        'np.phase.release.t': 'Scaffolding', 'np.phase.release.d': 'Design the architecture and bootstrap the product. Link a repository and AI builds the scaffolding, repo structure, infra and pipelines.',
        'np.phase.sdlc.t': 'Development', 'np.phase.sdlc.d': 'Run delivery on a Kanban board. Pick a task and plan the solution; the agent works in a git worktree, self-verifies end to end, and you review before a PR.',
        'np.tag.notes': 'Meeting notes', 'np.tag.scope': 'Scope', 'np.tag.estimate': 'Estimate', 'np.tag.arch': 'Architecture', 'np.tag.scaffold': 'Scaffolding', 'np.tag.evidence': 'E2E evidence',
        'np.pv.title': 'Phase plan', 'np.pv.skipped': 'Skipped', 'np.phase.skipped': 'Skipped — no artifacts', 'np.pv.note.one': 'The Initial phase is skipped: no meeting notes, BRD, scope, estimate or SOW are created, and it stays disabled in this project.', 'np.pv.note.many': 'Initial and Scaffolding are skipped: none of their artifacts are created, and both stay disabled in this project.', 'np.pv.start': 'Start here', 'np.pv.next': 'Upcoming',
        'np.method': 'Methodology', 'np.method.scrum': 'Scrum', 'np.method.kanban': 'Kanban', 'np.method.hybrid': 'Waterfall hybrid',
        'np.method.scrum.d': 'Sprints with a backlog and ceremonies. Board columns: Backlog, Sprint, In progress, Review, Done.',
        'np.method.kanban.d': 'Continuous flow with WIP limits. Board columns: To do, In progress, Review, Done.',
        'np.method.hybrid.d': 'Upfront scope and estimates (waterfall), delivered in iterative sprints.',
        'np.method.na': 'Available when you start from Development. You can set it later in project settings.', 'np.method.none': 'Not set',
        'np.drop.t': 'Drop documents here or click to browse', 'np.drop.d': 'PDF, DOCX, XLSX, Markdown or audio transcripts (VTT, SRT, TXT) · up to 50 MB each',
        'np.files.title': 'Uploaded documents', 'np.files.empty': 'No documents yet. You can also add them later from Sources.',
        'np.file.uploading': 'Uploading… {p}%', 'np.file.ready': 'Ready to index', 'np.file.remove': 'Remove',
        'np.repo.title': 'Linked repository', 'np.repo.opt': 'Optional', 'np.repo.req': 'Required',
        'np.repo.ph': 'D:\\src\\my-project', 'np.repo.browse': 'Browse', 'np.repo.inside': 'Use {p}', 'np.repo.or': 'or browse to a repository anywhere on this PC.',
        'np.repo.hint.opt': 'Optional for Initial and Scaffolding. No git repository yet? Skip it — Scaffolding can initialize one, or you can link it later. It can sit inside the project directory or anywhere else.',
        'np.repo.hint.req': 'Required for Development. The agent works in git worktrees of this repository.',
        'np.repo.err': 'Connect a local repository to start from this phase.',
        'np.repo.ok': 'Git repository detected · branch main · clean working tree', 'np.repo.picked': 'Folder selected',
        'np.ai.cli': 'CLI tool', 'np.ai.signed': 'Signed in · shared', 'np.ai.model': 'Model', 'np.ai.default': 'Default', 'np.ai.version': 'v{v}',
        'np.ai.home.t': 'Procheck sign-in, project-only context',
        'np.ai.home.d': 'No new sign-in needed: the CLI uses the sign-in made once in App settings, kept in Procheck’s CLI home (<code>%LOCALAPPDATA%\\Procheck\\cli\\&lt;cli&gt;</code>), apart from your own profile. Procheck runs it in the project directory with this project’s profile (settings, MCP servers, instructions), so context and sessions never mix between projects. Profile: <code>&lt;project dir&gt;\\.procheck\\cli\\&lt;cli&gt;</code>',
        'np.rev.title': 'Review summary', 'np.rev.ready': 'Ready to create',
        'np.rev.folder': 'Project directory', 'np.rev.registry': 'Registered in', 'np.rev.home': 'CLI profile', 'np.rev.docs': 'Documents to index', 'np.rev.assistant': 'Assistant', 'np.rev.repo': 'Repository',
        'np.rev.docs.v': '{n} documents', 'np.rev.assistant.v': '{cli} · {model} · {phase} process',
        'np.sum.untitled': 'Untitled project', 'np.sum.client': 'No client yet',
        'np.sum.phase': 'Phase', 'np.sum.method': 'Methodology', 'np.sum.docs': 'Documents', 'np.sum.repo': 'Repository', 'np.sum.ai': 'Assistant', 'np.sum.dir': 'Directory',
        'np.sum.none': 'Not connected', 'np.sum.docs.v': '{n} files',
        'np.tip.1': 'Tip: add your kickoff transcript and the signed proposal — the Assistant will use them to draft the BRD and scope.',
        'np.tip.2': 'Tip: starting at Scaffolding suits a project whose requirements live elsewhere — add those documents as sources in the next step.',
        'np.tip.3': 'Tip: an existing repository lets the agent read your conventions before it scaffolds or implements anything.',
        'np.tip.4': 'Tip: you can switch CLI tool or model per task later, in Project settings.',
        'np.back': 'Back', 'np.next': 'Next', 'np.create': 'Create project', 'np.step.of': 'Step {a} of {b}',
        'np.create.title': 'Creating project…', 'np.create.s1': 'Create project directory structure', 'np.create.s2': 'Write procheck.json', 'np.create.s3': 'Register in %LOCALAPPDATA%\\Procheck\\projects.json', 'np.create.s4': 'Write project CLI profile', 'np.create.s5': 'Index sources',
        'np.create.done': 'Project ready. Opening…', 'np.create.toast': 'Project created',
        'np.open.title': 'Open project folder', 'np.open.h1': 'Open an existing project',
        'np.open.sub': 'Pick a folder that already contains procheck.json — a project you created earlier, restored from a backup or moved to another drive.',
        'np.open.s.t': 'Choose a project folder', 'np.open.s.d': 'Procheck looks for procheck.json in this folder.',
        'np.open.path': 'Project folder', 'np.open.ph': 'D:\\Projects\\my-project', 'np.open.h': 'Paste a path or browse. Nothing is changed until you press Open project.',
        'np.open.recent': 'Recently used folders', 'np.open.recent.h': 'Click one to fill the path.',
        'np.open.empty.t': 'No folder selected yet', 'np.open.empty.d': 'Browse for a folder, paste a path, or pick one from the list above.',
        'np.open.nf.t': 'No Procheck project in this folder', 'np.open.nf.d': 'procheck.json was not found here. Pick the folder that contains it, or create a new project instead.',
        'np.open.found': 'procheck.json detected', 'np.open.norepo': 'Not linked', 'np.open.picked': 'Folder selected',
        'np.open.f.dir': 'Directory', 'np.open.f.repo': 'Linked repository', 'np.open.f.art': 'Artifacts', 'np.open.f.tasks': 'Tasks', 'np.open.f.upd': 'Last modified', 'np.open.f.ai': 'AI',
        'np.open.c.title': 'What happens when you open it',
        'np.open.c.manifest': 'procheck.json is valid (schema v1)', 'np.open.c.dirs': '<code>sources\\</code>, <code>artifacts\\</code> and <code>board\\</code> found',
        'np.open.c.settings': 'Project overrides found in <code>.procheck\\settings.json</code>',
        'np.open.c.reg': 'Added to <code>%LOCALAPPDATA%\\Procheck\\projects.json</code> so it shows up in your project list',
        'np.open.c.home.ok': 'CLI profile found in <code>.procheck\\cli\\claude</code> · uses the Procheck CLI sign-in', 'np.open.c.home.new': 'CLI profile will be written to <code>.procheck\\cli\\claude</code> · uses the Procheck CLI sign-in',
        'np.open.btn': 'Open project', 'np.open.create': 'Create a new project instead',
        'np.upd.min': '12 min ago', 'np.upd.h': '2 h ago',
        'np.as.s1': 'Which phase should I start from?', 'np.as.s2': 'Suggest a project code', 'np.as.s3': 'Draft a description from my notes',
        'np.as.ctx': 'New project'
      },
      vi: {
        'np.title': 'Dự án mới', 'np.h1': 'Tạo dự án mới',
        'np.sub': 'Thiết lập dự án qua bốn bước. Mọi dữ liệu được lưu trong thư mục bạn chọn — có thể đổi sau trong Cài đặt dự án.',
        'np.s1': 'Cơ bản', 'np.s2': 'Giai đoạn bắt đầu', 'np.s3': 'Nguồn', 'np.s4': 'Thiết lập AI',
        'np.s1.t': 'Thông tin cơ bản', 'np.s1.d': 'Cho Procheck biết bạn đang xây dựng gì và dự án nằm ở đâu trên máy.',
        'np.s2.t': 'Dự án bắt đầu từ đâu?', 'np.s2.d': 'Chọn giai đoạn để bắt đầu. Các giai đoạn trước đó sẽ bị bỏ qua: bị tắt và không có tài liệu nào.',
        'np.s3.t': 'Nguồn dữ liệu', 'np.s3.d': 'Cung cấp tài liệu để Trợ lý làm việc và kết nối repository có sẵn nếu cần.',
        'np.s4.t': 'Thiết lập AI', 'np.s4.d': 'Chọn công cụ CLI chạy Trợ lý và những gì agent được phép làm.',
        'np.name': 'Tên dự án', 'np.name.ph': 'VD: Lotus Pay — Merchant Portal', 'np.err.name': 'Vui lòng nhập tên dự án.',
        'np.code': 'Mã dự án', 'np.code.h': 'Dùng làm mã task, ví dụ LP-142.',
        'np.client': 'Khách hàng', 'np.client.ph': 'VD: Lotus Financial Group',
        'np.industry': 'Lĩnh vực',
        'np.ind.fintech': 'Fintech & Ngân hàng', 'np.ind.retail': 'Bán lẻ & Thương mại điện tử', 'np.ind.health': 'Y tế', 'np.ind.logistics': 'Logistics & Chuỗi cung ứng', 'np.ind.mfg': 'Sản xuất', 'np.ind.edu': 'Giáo dục', 'np.ind.other': 'Khác',
        'np.desc': 'Mô tả', 'np.desc.ph': 'Dự án giải quyết vấn đề gì? Người dùng là ai?', 'np.desc.h': 'Trợ lý đọc phần này làm ngữ cảnh dự án trong mọi cuộc trò chuyện.',
        'np.dir': 'Thư mục dự án', 'np.dir.ph': 'D:\\Projects\\du-an-cua-toi', 'np.browse': 'Chọn thư mục',
        'np.dir.h': 'Procheck tạo thư mục này nếu chưa có và lưu toàn bộ dữ liệu dự án bên trong. Gợi ý theo tên dự án — bạn có thể sửa tuỳ ý.',
        'np.dir.err.empty': 'Hãy chọn thư mục dự án.', 'np.dir.err.bad': 'Nhập đường dẫn đầy đủ, ví dụ D:\\Projects\\du-an-cua-toi.', 'np.dir.picked': 'Đã chọn thư mục',
        'np.tree.title': 'Procheck sẽ tạo những gì', 'np.tree.sub': 'bên trong thư mục dự án', 'np.tree.new': 'Mới',
        'np.tree.note': 'Dữ liệu cấp ứng dụng — cài đặt, đăng ký CLI, log và cache — vẫn nằm ở <code>%LOCALAPPDATA%\\Procheck</code> và không bao giờ được ghi vào dự án của bạn.',
        'np.t.0': 'Tệp mô tả dự án: tên, khách hàng, giai đoạn, repo liên kết', 'np.t.1': 'Tài liệu tải lên (đầu vào)', 'np.t.2': 'Tài liệu do AI tạo và chỉnh sửa, có phiên bản', 'np.t.3': 'Task, kế hoạch, bằng chứng review',
        'np.t.4': 'Git repository chứa mã nguồn dự án', 'np.t.5': 'Văn bản trích từ nguồn (transcript, OCR, dữ liệu đã phân tích) để CLI đọc', 'np.t.6': 'Lịch sử chat với Trợ lý', 'np.t.7': 'Log và bằng chứng các lượt chạy agent', 'np.t.8': 'CLI profile cho từng công cụ: settings, MCP, chỉ dẫn', 'np.t.9': 'Git worktree do agent tạo', 'np.t.10': 'Ghi đè ở cấp dự án (CLI, model, harness)',
        'np.phase.initial.t': 'Giai đoạn khởi tạo', 'np.phase.initial.d': 'Bắt đầu từ khảo sát. Tải lên tài liệu có sẵn; Trợ lý tư vấn theo quy trình khởi tạo và AI soạn biên bản họp, BRD, phạm vi, ước lượng và SOW.',
        'np.phase.release.t': 'Scaffolding', 'np.phase.release.d': 'Thiết kế kiến trúc và dựng nền tảng sản phẩm. Liên kết repository để AI tạo scaffolding, cấu trúc repo, hạ tầng và pipeline.',
        'np.phase.sdlc.t': 'Phát triển', 'np.phase.sdlc.d': 'Vận hành phát triển trên bảng Kanban. Chọn task và lên giải pháp; agent làm việc trong git worktree, tự kiểm thử end-to-end và bạn review trước khi tạo PR.',
        'np.tag.notes': 'Biên bản họp', 'np.tag.scope': 'Phạm vi', 'np.tag.estimate': 'Ước lượng', 'np.tag.arch': 'Kiến trúc', 'np.tag.scaffold': 'Scaffolding', 'np.tag.evidence': 'Bằng chứng e2e',
        'np.pv.title': 'Kế hoạch các giai đoạn', 'np.pv.skipped': 'Bỏ qua', 'np.phase.skipped': 'Bỏ qua — không có tài liệu', 'np.pv.note.one': 'Giai đoạn Khởi tạo bị bỏ qua: không tạo biên bản họp, BRD, phạm vi, ước lượng hay SOW, và giai đoạn này bị tắt trong dự án.', 'np.pv.note.many': 'Khởi tạo và Scaffolding bị bỏ qua: không tạo tài liệu nào của hai giai đoạn này, và cả hai bị tắt trong dự án.', 'np.pv.start': 'Bắt đầu tại đây', 'np.pv.next': 'Sắp tới',
        'np.method': 'Phương pháp', 'np.method.scrum': 'Scrum', 'np.method.kanban': 'Kanban', 'np.method.hybrid': 'Waterfall kết hợp',
        'np.method.scrum.d': 'Làm theo sprint với backlog và các buổi họp Scrum. Cột bảng: Backlog, Sprint, Đang làm, Review, Xong.',
        'np.method.kanban.d': 'Luồng liên tục với giới hạn WIP. Cột bảng: Cần làm, Đang làm, Review, Xong.',
        'np.method.hybrid.d': 'Chốt phạm vi và ước lượng từ đầu (waterfall), triển khai theo các sprint lặp.',
        'np.method.na': 'Chỉ áp dụng khi bắt đầu từ Phát triển. Bạn có thể thiết lập sau trong cài đặt dự án.', 'np.method.none': 'Chưa thiết lập',
        'np.drop.t': 'Kéo thả tài liệu vào đây hoặc bấm để chọn', 'np.drop.d': 'PDF, DOCX, XLSX, Markdown hoặc bản ghi âm (VTT, SRT, TXT) · tối đa 50 MB mỗi file',
        'np.files.title': 'Tài liệu đã tải lên', 'np.files.empty': 'Chưa có tài liệu. Bạn cũng có thể thêm sau trong mục Nguồn.',
        'np.file.uploading': 'Đang tải lên… {p}%', 'np.file.ready': 'Sẵn sàng lập chỉ mục', 'np.file.remove': 'Xoá',
        'np.repo.title': 'Repository liên kết', 'np.repo.opt': 'Tuỳ chọn', 'np.repo.req': 'Bắt buộc',
        'np.repo.ph': 'D:\\src\\du-an-cua-toi', 'np.repo.browse': 'Chọn thư mục', 'np.repo.inside': 'Dùng {p}', 'np.repo.or': 'hoặc chọn repository ở bất kỳ đâu trên máy.',
        'np.repo.hint.opt': 'Không bắt buộc với giai đoạn khởi tạo và Scaffolding. Chưa có git repository? Cứ bỏ qua — Scaffolding có thể khởi tạo repo, hoặc bạn liên kết sau. Repo có thể nằm trong thư mục dự án hoặc ở nơi khác.',
        'np.repo.hint.req': 'Bắt buộc với Phát triển. Agent làm việc trong các git worktree của repository này.',
        'np.repo.err': 'Hãy kết nối repository cục bộ để bắt đầu từ giai đoạn này.',
        'np.repo.ok': 'Đã nhận diện git repository · nhánh main · working tree sạch', 'np.repo.picked': 'Đã chọn thư mục',
        'np.ai.cli': 'Công cụ CLI', 'np.ai.signed': 'Đã đăng nhập · dùng chung', 'np.ai.model': 'Mô hình', 'np.ai.default': 'Mặc định', 'np.ai.version': 'v{v}',
        'np.ai.home.t': 'Đăng nhập của Procheck, ngữ cảnh riêng dự án',
        'np.ai.home.d': 'Không cần đăng nhập lại: CLI dùng phiên đăng nhập đã thực hiện một lần trong Cài đặt ứng dụng, lưu trong home CLI của Procheck (<code>%LOCALAPPDATA%\\Procheck\\cli\\&lt;cli&gt;</code>), tách khỏi profile của bạn. Procheck chạy CLI trong thư mục dự án với profile của dự án (settings, MCP server, chỉ dẫn), nên ngữ cảnh và phiên làm việc không lẫn giữa các dự án. Profile: <code>&lt;thư mục dự án&gt;\\.procheck\\cli\\&lt;cli&gt;</code>',
        'np.rev.title': 'Tóm tắt xem lại', 'np.rev.ready': 'Sẵn sàng tạo',
        'np.rev.folder': 'Thư mục dự án', 'np.rev.registry': 'Đăng ký tại', 'np.rev.home': 'CLI profile', 'np.rev.docs': 'Tài liệu sẽ lập chỉ mục', 'np.rev.assistant': 'Trợ lý', 'np.rev.repo': 'Repository',
        'np.rev.docs.v': '{n} tài liệu', 'np.rev.assistant.v': '{cli} · {model} · quy trình {phase}',
        'np.sum.untitled': 'Dự án chưa đặt tên', 'np.sum.client': 'Chưa có khách hàng',
        'np.sum.phase': 'Giai đoạn', 'np.sum.method': 'Phương pháp', 'np.sum.docs': 'Tài liệu', 'np.sum.repo': 'Repository', 'np.sum.ai': 'Trợ lý', 'np.sum.dir': 'Thư mục',
        'np.sum.none': 'Chưa kết nối', 'np.sum.docs.v': '{n} file',
        'np.tip.1': 'Mẹo: thêm bản ghi cuộc họp kickoff và đề xuất đã ký — Trợ lý sẽ dùng chúng để soạn BRD và phạm vi.',
        'np.tip.2': 'Mẹo: bắt đầu từ Scaffolding phù hợp khi yêu cầu đã có sẵn ở nơi khác — hãy thêm các tài liệu đó làm nguồn ở bước sau.',
        'np.tip.3': 'Mẹo: có repository sẵn giúp agent đọc quy ước của bạn trước khi tạo scaffolding hay triển khai.',
        'np.tip.4': 'Mẹo: sau này bạn có thể đổi công cụ CLI hoặc mô hình cho từng task trong Cài đặt dự án.',
        'np.back': 'Quay lại', 'np.next': 'Tiếp theo', 'np.create': 'Tạo dự án', 'np.step.of': 'Bước {a}/{b}',
        'np.create.title': 'Đang tạo dự án…', 'np.create.s1': 'Tạo cấu trúc thư mục dự án', 'np.create.s2': 'Ghi procheck.json', 'np.create.s3': 'Đăng ký vào %LOCALAPPDATA%\\Procheck\\projects.json', 'np.create.s4': 'Ghi CLI profile của dự án', 'np.create.s5': 'Lập chỉ mục nguồn',
        'np.create.done': 'Dự án đã sẵn sàng. Đang mở…', 'np.create.toast': 'Đã tạo dự án',
        'np.open.title': 'Mở thư mục dự án', 'np.open.h1': 'Mở dự án có sẵn',
        'np.open.sub': 'Chọn thư mục đã có procheck.json — dự án bạn tạo trước đó, khôi phục từ bản sao lưu hoặc đã chuyển sang ổ đĩa khác.',
        'np.open.s.t': 'Chọn thư mục dự án', 'np.open.s.d': 'Procheck sẽ tìm procheck.json trong thư mục này.',
        'np.open.path': 'Thư mục dự án', 'np.open.ph': 'D:\\Projects\\du-an-cua-toi', 'np.open.h': 'Dán đường dẫn hoặc chọn thư mục. Chưa có gì thay đổi cho đến khi bạn bấm Mở dự án.',
        'np.open.recent': 'Thư mục dùng gần đây', 'np.open.recent.h': 'Bấm vào một mục để điền đường dẫn.',
        'np.open.empty.t': 'Chưa chọn thư mục', 'np.open.empty.d': 'Chọn thư mục, dán đường dẫn hoặc chọn từ danh sách phía trên.',
        'np.open.nf.t': 'Thư mục này không có dự án Procheck', 'np.open.nf.d': 'Không tìm thấy procheck.json ở đây. Hãy chọn thư mục chứa tệp này, hoặc tạo dự án mới.',
        'np.open.found': 'Đã tìm thấy procheck.json', 'np.open.norepo': 'Chưa liên kết', 'np.open.picked': 'Đã chọn thư mục',
        'np.open.f.dir': 'Thư mục', 'np.open.f.repo': 'Repository liên kết', 'np.open.f.art': 'Tài liệu', 'np.open.f.tasks': 'Task', 'np.open.f.upd': 'Sửa lần cuối', 'np.open.f.ai': 'AI',
        'np.open.c.title': 'Điều gì xảy ra khi mở',
        'np.open.c.manifest': 'procheck.json hợp lệ (schema v1)', 'np.open.c.dirs': 'Có <code>sources\\</code>, <code>artifacts\\</code> và <code>board\\</code>',
        'np.open.c.settings': 'Có ghi đè cấp dự án trong <code>.procheck\\settings.json</code>',
        'np.open.c.reg': 'Được thêm vào <code>%LOCALAPPDATA%\\Procheck\\projects.json</code> để hiện trong danh sách dự án',
        'np.open.c.home.ok': 'Đã có CLI profile trong <code>.procheck\\cli\\claude</code> · dùng phiên đăng nhập CLI của Procheck', 'np.open.c.home.new': 'CLI profile sẽ được ghi vào <code>.procheck\\cli\\claude</code> · dùng phiên đăng nhập CLI của Procheck',
        'np.open.btn': 'Mở dự án', 'np.open.create': 'Tạo dự án mới',
        'np.upd.min': '12 phút trước', 'np.upd.h': '2 giờ trước',
        'np.as.s1': 'Nên bắt đầu từ giai đoạn nào?', 'np.as.s2': 'Gợi ý mã dự án', 'np.as.s3': 'Soạn mô tả từ ghi chú của tôi',
        'np.as.ctx': 'Dự án mới'
      }
    });

    (function () {
      const D = PC.data;
      const $ = id => document.getElementById(id);
      const OPEN = route.params.get('mode') === 'open';
      if (OPEN) {
        $('h-crumb').dataset.i18n = 'np.open.title'; $('h-h1').dataset.i18n = 'np.open.h1'; $('h-sub').dataset.i18n = 'np.open.sub';
        $('new-flow').classList.add('hidden'); $('open-flow').classList.remove('hidden');
      }
      const CLI_ICON = { claude: 'bot-message-square', codex: 'terminal-square' };
      const MODELS = { claude: ['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-haiku-5-5', 'claude-fable-5-2'], codex: ['gpt-6-luna', 'gpt-5.6-terra', 'gpt-5.6-luna'] };
      const SAMPLES = [
        { name: 'Kickoff-meeting-transcript.vtt', size: 184 * 1024 },
        { name: 'Merchant-BRD-v2.docx', size: 1.2 * 1024 * 1024 },
        { name: 'Pricing-estimates.xlsx', size: 86 * 1024 },
      ];
      let fid = 0;
      const mkFile = (name, size, p) => ({ id: ++fid, name, size, p: p == null ? 0 : p });
      const S = {
        step: 1, name: '', code: '', codeTouched: false, client: '', industry: 'fintech', desc: '',
        dir: 'D:\\Projects\\my-project', dirTouched: false, phase: 'initial', method: 'scrum',
        files: [mkFile(SAMPLES[0].name, SAMPLES[0].size, 100), mkFile(SAMPLES[1].name, SAMPLES[1].size, 100), mkFile(SAMPLES[2].name, SAMPLES[2].size, 38)],
        repo: '', cli: D.cli[0].id, model: D.cli[0].model, models: Object.fromEntries(D.cli.map(c => [c.id, c.model])),
      };

      /* ---------------- helpers ---------------- */
      const deburr = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
      const head = n => String(n).split(/\s+[—–-]\s+/)[0];
      const slug = () => deburr(head(S.name)).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'my-project';
      const codeFrom = n => { const w = deburr(head(n)).split(/[^A-Za-z0-9]+/).filter(Boolean); return w.slice(0, 4).map(x => x[0]).join('').toUpperCase().slice(0, 6); };
      const code = () => S.code || codeFrom(S.name) || 'PRJ';
      const fmtSize = b => b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
      const extOf = n => (n.split('.').pop() || '').toLowerCase();
      function ftype(n) {
        const e = extOf(n);
        if (e === 'pdf') return { c: 'pdf', i: 'file-text' };
        if (e === 'doc' || e === 'docx') return { c: 'doc', i: 'file-text' };
        if (e === 'xls' || e === 'xlsx') return { c: 'sheet', i: 'file-spreadsheet' };
        if (e === 'md') return { c: 'md', i: 'file-code' };
        if (['vtt', 'srt', 'txt', 'mp3', 'wav', 'm4a'].includes(e)) return { c: 'audio', i: 'audio-lines' };
        return { c: '', i: 'file' };
      }
      const needRepo = () => S.phase === 'sdlc';
      const cliObj = () => D.cli.find(c => c.id === S.cli) || D.cli[0];
      const defaultDir = () => 'D:\\Projects\\' + slug();
      const dirPath = () => S.dir.trim().replace(/[\\/]+$/, '') || defaultDir();
      const homeRoot = () => dirPath() + '\\.procheck\\cli';   // project CLI profiles (no credentials)
      const repoInside = () => dirPath() + '\\repository';
      const REGISTRY = '%LOCALAPPDATA%\\Procheck\\projects.json';

      /* ---------------- renderers ---------------- */
      function renderStepper() {
        const keys = ['np.s1', 'np.s2', 'np.s3', 'np.s4'];
        $('stepper').innerHTML = keys.map((k, i) => {
          const n = i + 1, cls = n < S.step ? 'is-done' : n === S.step ? 'is-current' : '';
          return `<button type="button" class="step ${cls}" data-go="${n}"><span class="step-index">${n < S.step ? '<i data-lucide="check" style="width:13px;height:13px;stroke-width:3"></i>' : n}</span><span class="step-label">${PC.t(k)}</span></button>` + (n < 4 ? `<span class="step-line ${n < S.step ? 'is-done' : ''}"></span>` : '');
        }).join('');
        $('step-of').textContent = PC.t('np.step.of', { a: S.step, b: 4 });
      }

      function renderTree() {
        const items = D.storage.project.items;
        $('ptree').innerHTML = `<div class="ptree-head"><i data-lucide="folder-open"></i><span class="truncate" title="${PC.esc(dirPath())}">${PC.esc(dirPath())}\\</span><span class="badge badge-outline">${PC.t('np.tree.new')}</span></div><div class="tbody">` +
          items.map((it, i) => { const path = it.path.replace('<cli>', S.cli); return `<div class="tnode ${path.startsWith('.procheck') ? 'is-hidden' : ''}"><i data-lucide="${PC.storageIcon(path)}"></i><span class="tp" title="${PC.esc(path)}">${PC.esc(path)}</span><span class="td">${PC.t('np.t.' + i)}</span></div>`; }).join('') + '</div>';
        PC.refresh($('ptree'));
      }

      function renderPhases() {
        const order = ['initial', 'release', 'sdlc'], idx = order.indexOf(S.phase);
        document.querySelectorAll('#phases .opt').forEach(o => { const on = o.dataset.phase === S.phase; o.classList.toggle('is-selected', on); o.classList.toggle('is-skipped', order.indexOf(o.dataset.phase) < idx); o.setAttribute('aria-checked', on); });
        const col = { initial: 'var(--phase-initial)', release: 'var(--phase-release)', sdlc: 'var(--phase-sdlc)' };
        $('pv').innerHTML = order.map((k, i) => {
          const st = i < idx ? 'skipped' : i === idx ? 'start' : 'next';
          return `<div class="is-${st}"><div class="bar"><i style="width:${st === 'start' ? '12%' : '0%'};background:${col[k]}"></i></div><b>${PC.t('phase.' + k)}</b><span>${PC.t('np.pv.' + st)}</span></div>`;
        }).join('');
        $('pvNote').classList.toggle('hidden', !idx);
        $('pvNote').querySelector('span').textContent = idx ? PC.t(idx > 1 ? 'np.pv.note.many' : 'np.pv.note.one') : '';
      }

      const methodApplies = () => S.phase === 'sdlc';

      function renderMethod() {
        const on = methodApplies();
        $('method').disabled = !on;
        $('method-field').classList.toggle('is-disabled', !on);
        $('method-hint').textContent = PC.t(on ? 'np.method.' + S.method + '.d' : 'np.method.na');
      }

      function renderFiles() {
        const f = $('flist');
        if (!S.files.length) { f.innerHTML = `<div class="flist-empty">${PC.t('np.files.empty')}</div>`; return; }
        f.innerHTML = S.files.map(x => {
          const t = ftype(x.name), done = x.p >= 100;
          return `<div class="fitem"><span class="file-tile ${t.c}"><i data-lucide="${t.i}"></i></span>
            <div class="grow"><div class="fname truncate">${PC.esc(x.name)}</div><div class="fmeta">${fmtSize(x.size)} · ${done ? `<span class="text-success">${PC.t('np.file.ready')}</span>` : PC.t('np.file.uploading', { p: Math.floor(x.p) })}</div></div>
            ${done ? '<i data-lucide="check-circle-2" class="text-success"></i>' : `<div class="progress"><span style="width:${x.p}%"></span></div>`}
            <button type="button" class="btn btn-ghost btn-icon btn-sm" data-rmf="${x.id}" data-i18n-tip="np.file.remove"><i data-lucide="x"></i></button></div>`;
        }).join('');
        PC.refresh(f);
      }

      function renderRepo() {
        const req = needRepo();
        const b = $('repo-badge'); b.className = 'badge ' + (req ? 'badge-warning' : 'badge-outline'); b.textContent = PC.t(req ? 'np.repo.req' : 'np.repo.opt');
        $('repo-hint').textContent = PC.t(req ? 'np.repo.hint.req' : 'np.repo.hint.opt');
        $('repo-inside-t').textContent = PC.t('np.repo.inside', { p: repoInside() });
        $('repo-ok').innerHTML = S.repo.trim() ? `<div class="note-line ok" style="margin-top:4px"><i data-lucide="git-branch"></i><span>${PC.t('np.repo.ok')}</span></div>` : '';
        if (S.repo.trim()) $('f-repo').classList.remove('has-error');
        PC.refresh($('repo-ok'));
      }

      function modelOptions(c) {
        const list = MODELS[c.id] || [c.model];
        return list.map(m => `<option value="${m}" ${m === S.models[c.id] ? 'selected' : ''}>${m}${m === c.model ? ' · ' + PC.t('np.ai.default') : ''}</option>`).join('');
      }
      function cliCard(c) {
        const on = c.id === S.cli;
        return `<div class="opt cli-card ${on ? 'is-selected' : ''}" role="radio" tabindex="0" aria-checked="${on}" data-cli="${c.id}">
          <span class="tick"><i data-lucide="check"></i></span>
          <div class="cli-top"><span class="cli-logo"><i data-lucide="${CLI_ICON[c.id] || 'terminal'}" class="icon-lg"></i></span>
            <div><h4 style="font-size:var(--text-md)">${PC.esc(c.name)}</h4><div class="row gap-2 text-xs text-subtle"><span class="dot dot-success"></span><span>${PC.t('cli.connected')}</span><span>·</span><span>${PC.t('np.ai.version', { v: c.version })}</span></div></div></div>
          <label class="cli-model"><span>${PC.t('np.ai.model')}</span><select class="select" data-model-for="${c.id}">${modelOptions(c)}</select></label>
          <div class="cli-meta"><span>${PC.t('np.ai.signed')}</span></div>
        </div>`;
      }
      function renderClis() {
        $('clis').innerHTML = D.cli.map(cliCard).join('');
        PC.refresh($('clis'));
      }
      function selectCli(id, model) {
        S.cli = id;
        if (model) S.models[id] = model;
        S.model = S.models[id];
        renderClis(); renderHome(); renderReview(); renderSummary(); setAssistant();
      }
      function renderHome() { $('home-code').textContent = `cd ${dirPath()}\n${S.cli === 'codex' ? 'codex' : 'claude'} ${PC.cliFlags(S.cli, { dir: dirPath() }).split(' --').join(' \\\n    --')}`; }

      function renderReview() {
        const c = cliObj(), ready = S.files.length;
        const rows = [
          ['np.rev.folder', `<code>${PC.esc(dirPath())}</code>`],
          ['np.rev.registry', `<code>${REGISTRY}</code>`],
          ['np.rev.home', `<code>${PC.esc(homeRoot() + '\\' + S.cli)}</code>`],
          ['np.rev.docs', PC.t('np.rev.docs.v', { n: ready })],
          ['np.rev.repo', S.repo.trim() ? `<code>${PC.esc(S.repo.trim())}</code>` : PC.t('np.sum.none')],
          ['np.rev.assistant', PC.esc(PC.t('np.rev.assistant.v', { cli: c.name, model: S.model, phase: PC.t('phase.' + S.phase) }))],
        ];
        $('review').innerHTML = rows.map(r => `<div class="rev-item"><i data-lucide="check-circle-2" class="icon-sm"></i><span class="k">${PC.t(r[0])}</span><span class="v">${r[1]}</span></div>`).join('');
        PC.refresh($('review'));
      }

      function renderSummary() {
        const c = cliObj();
        $('sum-head').innerHTML = `<div class="project-avatar" style="background:var(--gradient-brand)">${PC.esc(code().slice(0, 3))}</div>
          <div class="grow"><div class="${S.name.trim() ? '' : 'text-faint'}" style="font-size:var(--text-sm);font-weight:600;color:${S.name.trim() ? 'var(--fg-strong)' : ''}">${PC.esc(S.name.trim() || PC.t('np.sum.untitled'))}</div><div class="text-xs text-subtle truncate">${PC.esc(S.client.trim() || PC.t('np.sum.client'))}</div></div>`;
        const row = (icon, k, v) => `<div class="sum-row"><span class="k"><i data-lucide="${icon}"></i>${PC.t(k)}</span><span class="v">${v}</span></div>`;
        $('sum-rows').innerHTML =
          row('folder', 'np.sum.dir', `<span class="mono truncate" style="display:inline-block;max-width:160px;font-size:11px;vertical-align:bottom" title="${PC.esc(dirPath())}">${PC.esc(dirPath())}</span>`) +
          row('route', 'np.sum.phase', `<span class="phase-chip phase-${S.phase === 'release' ? 'release' : S.phase}">${PC.t('phase.' + S.phase)}</span>`) +
          row('workflow', 'np.sum.method', methodApplies() ? PC.t('np.method.' + S.method) : `<span class="text-faint">${PC.t('np.method.none')}</span>`) +
          row('files', 'np.sum.docs', PC.t('np.sum.docs.v', { n: S.files.length })) +
          row('folder-git-2', 'np.sum.repo', S.repo.trim() ? `<span class="mono truncate" style="display:inline-block;max-width:150px;font-size:11px;vertical-align:bottom" title="${PC.esc(S.repo.trim())}">${PC.esc(S.repo.trim())}</span>` : `<span class="text-faint">${PC.t('np.sum.none')}</span>`) +
          row('cpu', 'np.sum.ai', `${PC.esc(c.name)}<div class="mono text-subtle" style="font-size:10.5px;font-weight:400">${PC.esc(S.model)}</div>`);
        $('tip').textContent = PC.t('np.tip.' + S.step);
        PC.refresh($('sum-head').parentElement);
      }

      function renderStatic() {
        renderStepper(); renderTree(); renderPhases(); renderMethod(); renderFiles(); renderRepo(); renderClis(); renderHome(); renderReview(); renderSummary();
        PC.refresh(document.querySelector('.canvas'));
      }

      /* ---------------- navigation ---------------- */
      function validate(n) {
        if (n === 1) {
          let ok = true;
          if (!S.name.trim()) { $('f-name').classList.add('has-error'); ok = false; }
          const d = S.dir.trim();
          if (!(/^[A-Za-z]:[\\/]/.test(d) || /^\\\\/.test(d))) { $('dir-err').textContent = PC.t(d ? 'np.dir.err.bad' : 'np.dir.err.empty'); $('f-dir').classList.add('has-error'); ok = false; }
          if (!ok) { ($('f-name').classList.contains('has-error') ? $('name') : $('dir')).focus(); return false; }
        }
        if (n === 3 && needRepo() && !S.repo.trim()) {
          $('f-repo').classList.add('has-error'); $('repo').focus(); return false;
        }
        return true;
      }
      function showStep(n) {
        S.step = n;
        document.querySelectorAll('[data-panel]').forEach(p => p.classList.toggle('hidden', +p.dataset.panel !== n));
        $('back').style.visibility = n === 1 ? 'hidden' : 'visible';
        $('next').classList.toggle('hidden', n === 4);
        $('create').classList.toggle('hidden', n !== 4);
        if (n === 4) { renderReview(); }
        renderStepper(); renderSummary();
        PC.refresh($('stepper'));
        const cv = document.querySelector('.canvas'); if (cv) cv.scrollTo({ top: 0, behavior: 'smooth' });
      }
      function go(n) {
        if (n < S.step) return showStep(n);
        for (let s = S.step; s < n; s++) { if (!validate(s)) { showStep(s); validate(s); return; } }
        showStep(n);
      }

      /* ---------------- uploads ---------------- */
      let ticker = null;
      function startTicker() {
        if (ticker) return;
        ticker = setInterval(() => {
          let active = false;
          S.files.forEach(f => { if (f.p < 100) { f.p = Math.min(100, f.p + 5 + Math.random() * 11); active = true; } });
          renderFiles(); renderSummary();
          if (!active) { clearInterval(ticker); ticker = null; }
        }, 260);
      }
      function addFiles(list) { list.forEach(f => S.files.push(mkFile(f.name, f.size || 50 * 1024, 0))); renderFiles(); renderSummary(); renderReview(); startTicker(); }

      /* ---------------- create ---------------- */
      const phasePath = id => D.phases.find(ph => ph.id === id).path;
      function openDemoProject() { PC.go(phasePath(S.phase) + '?p=' + D.newProject.demoByPhase[S.phase]); }

      function create() {
        const keys = ['np.create.s1', 'np.create.s2', 'np.create.s3', 'np.create.s4', 'np.create.s5'];
        const subs = [dirPath() + '\\', dirPath() + '\\procheck.json', REGISTRY, homeRoot() + '\\' + S.cli, PC.t('np.rev.docs.v', { n: S.files.length }) + ' → ' + dirPath() + '\\sources\\'];
        let cancelled = false; const timers = [];
        const m = PC.modal({
          title: PC.t('np.create.title'), width: 520,
          body: `<div class="progress progress-ai" style="margin:4px 0 12px"><span id="cprog" style="width:4%"></span></div>
            <div id="csteps">${keys.map((k, i) => `<div class="cstep" data-i="${i}"><span class="ci"><i class="pend"></i></span><span style="min-width:0"><span>${PC.t(k)}</span><small style="overflow-wrap:anywhere">${PC.esc(subs[i])}</small></span></div>`).join('')}</div>
            <div class="text-sm text-muted" id="cdone" style="margin-top:8px;min-height:20px"></div>`,
          onClose: () => { cancelled = true; timers.forEach(clearTimeout); }
        });
        const el = i => m.el.querySelector(`.cstep[data-i="${i}"]`);
        const run = i => {
          if (cancelled) return;
          if (i >= keys.length) {
            m.el.querySelector('#cprog').style.width = '100%';
            m.el.querySelector('#cdone').textContent = PC.t('np.create.done');
            timers.push(setTimeout(() => { if (!cancelled) openDemoProject(); }, 700));
            return;
          }
          const s = el(i); s.classList.add('is-run'); s.querySelector('.ci').innerHTML = '<span class="spinner"></span>';
          m.el.querySelector('#cprog').style.width = (8 + i * 18) + '%';
          timers.push(setTimeout(() => {
            if (cancelled) return;
            s.classList.remove('is-run'); s.classList.add('is-done'); s.querySelector('.ci').innerHTML = '<i data-lucide="check-circle-2"></i>';
            PC.refresh(s); run(i + 1);
          }, 650));
        };
        run(0);
      }

      /* ---------------- assistant ---------------- */
      function setAssistant() {
        PC.assistant.setContext([{ icon: 'plus', label: PC.t('np.as.ctx') }, { icon: 'cpu', label: S.model }]);
        PC.assistant.setSuggestions([PC.t('np.as.s1'), PC.t('np.as.s2'), PC.t('np.as.s3')]);
      }

      /* ---------------- wiring ---------------- */
      function wire() {
        $('name').addEventListener('input', e => {
          S.name = e.target.value; $('f-name').classList.toggle('has-error', false);
          if (!S.codeTouched) { S.code = codeFrom(S.name); $('code').value = S.code; }
          if (!S.dirTouched) { S.dir = defaultDir(); $('dir').value = S.dir; $('f-dir').classList.remove('has-error'); }
          renderTree(); renderRepo(); renderHome(); renderReview(); renderSummary();
        });
        $('dir').addEventListener('input', e => { S.dir = e.target.value; S.dirTouched = true; $('f-dir').classList.remove('has-error'); renderTree(); renderRepo(); renderHome(); renderReview(); renderSummary(); });
        $('dir-browse').addEventListener('click', () => { S.dir = 'D:\\Clients\\' + slug(); S.dirTouched = true; $('dir').value = S.dir; $('f-dir').classList.remove('has-error'); renderTree(); renderRepo(); renderHome(); renderReview(); renderSummary(); PC.toast(PC.t('np.dir.picked')); });
        $('repo-inside').addEventListener('click', () => { S.repo = repoInside(); $('repo').value = S.repo; renderRepo(); renderSummary(); renderReview(); });
        $('code').addEventListener('input', e => { S.codeTouched = true; S.code = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); e.target.value = S.code; renderSummary(); });
        $('client').addEventListener('input', e => { S.client = e.target.value; renderSummary(); });
        $('industry').addEventListener('change', e => { S.industry = e.target.value; });
        $('desc').addEventListener('input', e => { S.desc = e.target.value; });

        const pick = (el, fn) => {
          el.addEventListener('click', e => { if (e.target.closest('select')) return; const o = e.target.closest('.opt'); if (o && el.contains(o)) fn(o); });
          el.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('opt')) { e.preventDefault(); fn(e.target); } });
        };
        pick($('phases'), o => { S.phase = o.dataset.phase; renderPhases(); renderMethod(); renderRepo(); renderReview(); renderSummary(); });
        $('method').addEventListener('change', e => { S.method = e.target.value; renderMethod(); renderSummary(); });

        const dz = $('dz');
        dz.addEventListener('click', () => $('file-input').click());
        dz.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('file-input').click(); } });
        ['dragenter', 'dragover'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add('is-over'); }));
        ['dragleave', 'drop'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.remove('is-over'); }));
        dz.addEventListener('drop', e => { const fl = Array.from(e.dataTransfer && e.dataTransfer.files || []); if (fl.length) addFiles(fl); });
        $('file-input').addEventListener('change', e => { addFiles(Array.from(e.target.files)); e.target.value = ''; });
        $('flist').addEventListener('click', e => { const b = e.target.closest('[data-rmf]'); if (!b) return; S.files = S.files.filter(f => f.id !== +b.dataset.rmf); renderFiles(); renderSummary(); renderReview(); });

        $('repo').addEventListener('input', e => { S.repo = e.target.value; renderRepo(); renderSummary(); });
        $('browse').addEventListener('click', () => { S.repo = 'D:\\src\\' + slug(); $('repo').value = S.repo; renderRepo(); renderSummary(); PC.toast(PC.t('np.repo.picked')); });

        pick($('clis'), o => selectCli(o.dataset.cli));
        $('clis').addEventListener('change', e => { const s = e.target.closest('[data-model-for]'); if (s) selectCli(s.dataset.modelFor, s.value); });

        $('stepper').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(+b.dataset.go); });
        $('back').addEventListener('click', () => go(S.step - 1));
        $('next').addEventListener('click', () => go(S.step + 1));
        $('create').addEventListener('click', () => { for (let s = 1; s <= 3; s++) { if (!validate(s)) { showStep(s); validate(s); return; } } create(); });
      }

      /* ---------------- open existing project (?mode=open) ---------------- */
      const UPD_VI = { '12 min ago': '12 phút trước', '2 h ago': '2 giờ trước', 'Yesterday': 'Hôm qua', '3 days ago': '3 ngày trước', 'Last week': 'Tuần trước' };
      const O = { path: '' };
      const norm = v => v.trim().replace(/\//g, '\\').replace(/\\+$/, '').toLowerCase();
      const findProject = v => { const n = norm(v); return n ? D.projects.find(p => p.dir.toLowerCase() === n) : null; };
      function renderOpenRecent() {
        const cur = findProject(O.path);
        $('o-recent').innerHTML = D.projects.map(p => `<button type="button" class="recent-item ${cur && cur.id === p.id ? 'is-picked' : ''}" data-dir="${PC.esc(p.dir)}"><span class="project-avatar" style="background:${p.color}">${PC.esc(p.short)}</span><span class="grow"><span style="display:block;font-size:var(--text-sm);font-weight:600;color:var(--fg-strong)" class="truncate">${PC.esc(p.name)}</span><span class="rp truncate" style="display:block">${PC.esc(p.dir)}</span></span><span class="phase-chip phase-${p.phase}">${PC.t('phase.' + p.phase)}</span></button>`).join('');
      }
      function renderOpenResult() {
        const raw = O.path.trim(), p = findProject(raw), box = $('o-result');
        $('o-open').disabled = !p;
        if (!raw) { box.innerHTML = `<div class="empty" style="padding:var(--space-6) var(--space-4)"><div class="empty-icon"><i data-lucide="folder-search"></i></div><h4>${PC.t('np.open.empty.t')}</h4><div class="text-sm">${PC.t('np.open.empty.d')}</div></div>`; return; }
        if (!p) { box.innerHTML = `<div class="note-line warn" style="font-size:var(--text-sm)"><i data-lucide="alert-triangle"></i><div><b style="color:var(--fg-strong)">${PC.t('np.open.nf.t')}</b><div class="text-muted" style="margin-top:2px">${PC.t('np.open.nf.d')}</div></div></div>`; return; }
        const bars = D.phases.map(ph => `<div><div class="dp-h"><span style="color:${ph.color}">${PC.t('phase.' + ph.id)}</span><b>${p.progress[ph.id]}%</b></div><div class="progress"><span style="width:${p.progress[ph.id]}%;background:${ph.color}"></span></div></div>`).join('');
        const upd = PC.lang === 'vi' ? (UPD_VI[p.updated] || p.updated) : p.updated;
        const hasHome = p.tasks > 0;
        const fact = (k, v, mono) => `<div class="fact"><span class="k">${PC.t(k)}</span><span class="v ${mono ? 'mono truncate' : ''}">${v}</span></div>`;
        const ck = (cls, ico, t) => `<div class="ck ${cls}"><i data-lucide="${ico}"></i><span>${t}</span></div>`;
        box.innerHTML = `<div class="detect">
          <div class="detect-head"><div class="project-avatar" style="background:${p.color}">${PC.esc(p.short)}</div>
            <div class="grow" style="min-width:0"><div style="font-size:var(--text-md);font-weight:600;color:var(--fg-strong)">${PC.esc(p.name)}</div><div class="text-xs text-subtle">${PC.esc(p.client)}</div></div>
            <span class="phase-chip phase-${p.phase}">${PC.t('phase.' + p.phase)}</span>
            <span class="badge badge-success"><i data-lucide="check"></i>${PC.t('np.open.found')}</span></div>
          <div class="detect-phases">${bars}</div>
          <div class="facts">${fact('np.open.f.dir', PC.esc(p.dir), 1)}${fact('np.open.f.repo', p.repo ? PC.esc(p.repo) : `<span class="text-faint">${PC.t('np.open.norepo')}</span>`, !!p.repo)}${fact('np.open.f.art', p.artifacts)}${fact('np.open.f.tasks', p.tasks)}${fact('np.open.f.upd', PC.esc(upd))}${fact('np.open.f.ai', 'Claude Code · claude-opus-5-5')}</div>
          <div class="checks"><div class="kicker-l">${PC.t('np.open.c.title')}</div>
            ${ck('ok', 'check-circle-2', PC.t('np.open.c.manifest'))}${ck('ok', 'check-circle-2', PC.t('np.open.c.dirs'))}${hasHome ? ck('ok', 'check-circle-2', PC.t('np.open.c.settings')) : ''}
            ${ck('info', 'list-plus', PC.t('np.open.c.reg'))}${ck(hasHome ? 'ok' : 'info', hasHome ? 'check-circle-2' : 'wand-sparkles', PC.t(hasHome ? 'np.open.c.home.ok' : 'np.open.c.home.new'))}</div>
        </div>`;
      }
      function renderOpen() { renderOpenRecent(); renderOpenResult(); PC.refresh(document.querySelector('.canvas')); }
      function wireOpen() {
        $('o-path').addEventListener('input', e => { O.path = e.target.value; renderOpen(); });
        $('o-recent').addEventListener('click', e => { const b = e.target.closest('[data-dir]'); if (!b) return; O.path = b.dataset.dir; $('o-path').value = O.path; renderOpen(); });
        let bi = 0;
        $('o-browse').addEventListener('click', () => { const d = D.projects[(bi++ % (D.projects.length - 1)) + 1].dir; O.path = d; $('o-path').value = d; renderOpen(); PC.toast(PC.t('np.open.picked')); });
        $('o-open').addEventListener('click', () => { const p = findProject(O.path); if (!p) return; PC.go('overview?p=' + p.id); });
      }

      PC.onReady(() => {
        if (OPEN) {
          const pre = route.params.get('dir') || '';
          O.path = pre; $('o-path').value = pre;
          wireOpen(); renderOpen();
          PC.assistant.setContext([{ icon: 'folder-open', label: PC.t('np.open.title') }]);
          return;
        }
        $('dir').value = S.dir;
        wire(); renderStatic(); showStep(1); setAssistant(); startTicker();
      });
      document.addEventListener('pc:lang', () => { if (OPEN) renderOpen(); else { renderStatic(); renderStepper(); setAssistant(); } });
    })();
  
  },
});
