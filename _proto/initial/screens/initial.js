PC.screen('initial', {
  shell: 'project',
  crumb: 'nav.initial',
  css: `
    /* ---- Initial phase page (tokens only) ---- */
    .canvas-inner { container-type: inline-size; }
    /* file references are plain links with a glyph, not bordered chips */
    .src-chip { display: inline-flex; align-items: center; gap: 5px; height: 22px; padding: 0; border: 0; border-radius: var(--radius-xs); background: none; font: inherit; font-size: var(--text-xs); font-weight: var(--weight-medium); color: var(--fg-link); text-decoration: none !important; cursor: pointer; max-width: 100%; }
    .src-chip:hover { text-decoration: underline !important; }
    .src-chip svg { color: var(--fg-subtle); width: 13px; height: 13px; flex-shrink: 0; }
    .src-chip span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .rq { display: inline-flex; align-items: center; height: 18px; padding: 0 6px; border-radius: var(--radius-xs); font-family: var(--font-mono); font-size: 10.5px; font-weight: 600; background: var(--brand-soft); color: var(--brand-fg); white-space: nowrap; }
    .mono-sm { font-family: var(--font-mono); font-size: 11.5px; }

    .page-header > div:first-child { flex: 1 1 420px; min-width: 0; }
    .page-header .subtitle { max-width: 560px; }

    /* sticky phase tabs */
    .ph-tabs { position: sticky; top: 0; z-index: 6; flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; margin: 0 calc(var(--space-8) * -1) var(--space-6); padding: 0 var(--space-8); background: color-mix(in srgb, var(--bg-canvas) 92%, transparent); backdrop-filter: blur(8px); }
    .ph-tabs::-webkit-scrollbar { display: none; }
    .ph-tabs .tab { flex-shrink: 0; height: 42px; }
    .ph-tabs .tab:hover { color: var(--fg-default); }
    .ph-tabs .tab .count.is-danger { background: var(--danger-soft); color: var(--danger-fg); }
    .ph-tabs .tab .count.is-ok { background: var(--success-soft); color: var(--success-fg); }
    .ph-tabs .tab .count.is-warn { background: var(--warning-soft); color: var(--warning-fg); }
    @media (max-width: 1080px) { .ph-tabs { margin: 0 calc(var(--space-4) * -1) var(--space-6); padding: 0 var(--space-4); } }
    .tab-panel[hidden] { display: none; }
    .tab-panel > .section:last-child { margin-bottom: 0; }

    /* discovery */
    .dx { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 16px; padding: 0 0 var(--space-3); margin-bottom: var(--space-4); border-bottom: 1px solid var(--border-subtle); }
    .dx-t { font-size: var(--text-2xs); font-weight: var(--weight-semibold); text-transform: uppercase; letter-spacing: .06em; color: var(--fg-subtle); margin-right: 4px; }
    .dx-c { display: inline-flex; align-items: center; gap: 6px; font-size: var(--text-xs); color: var(--fg-default); }
    .dx-c svg { width: 14px; height: 14px; flex-shrink: 0; }
    .dx-c.is-ok svg { color: var(--success); }
    .dx-c.is-fail svg { color: var(--danger); }
    .dx-c.is-warn svg { color: var(--warning); }
    .dx-c.is-todo svg { color: var(--fg-faint); }
    .dx-c small { color: var(--fg-subtle); }
    /* discovery outputs: meeting notes + discovery report */
    /* one panel, one column per artifact divided by rules (wrapped columns get a top rule) */
    .d-outs { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); margin-bottom: var(--space-5); border: 1px solid var(--border-default); border-radius: var(--radius-lg); background: var(--bg-surface); overflow: hidden; }
    .d-outs[hidden] { display: none; }
    .d-inh { font-size: var(--text-xs); font-weight: 600; letter-spacing: .04em; text-transform: uppercase; color: var(--fg-subtle); margin-bottom: var(--space-2); }
    .do { display: flex; flex-direction: column; gap: 10px; padding: var(--space-4); min-width: 0; box-shadow: -1px 0 0 var(--border-default), 0 -1px 0 var(--border-default); }
    .do-h { display: flex; align-items: flex-start; gap: 10px; }
    .do-ic { display: inline-flex; color: var(--fg-subtle); flex-shrink: 0; margin-top: 2px; }
    .do-ic svg { width: 16px; height: 16px; }
    .do-h .grow { min-width: 0; }
    .do-h b { display: block; }
    .do-path { font-family: var(--font-mono); font-size: var(--text-xs); color: var(--fg-subtle); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .do-d { font-size: var(--text-sm); color: var(--fg-muted); margin: 0; }
    .do-stats { display: flex; flex-wrap: wrap; gap: 6px 14px; font-size: var(--text-xs); color: var(--fg-muted); }
    .do-stats span { display: inline-flex; align-items: center; gap: 5px; }
    .do-stats svg { width: 13px; height: 13px; }
    .do-stats b { color: var(--fg-default); }
    .do-out { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 0; font-size: var(--text-xs); color: var(--fg-subtle); }
    .do-out > span { display: inline-flex; align-items: center; gap: 4px; }
    .do-out > span:not(:last-child)::after { content: "\\00B7"; margin: 0 6px; color: var(--fg-faint); }
    .do-cov { display: flex; flex-direction: column; gap: 4px; font-size: var(--text-xs); }
    .do-cov div { display: flex; align-items: center; gap: 6px; min-width: 0; }
    .do-cov div span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .do-cov svg { width: 13px; height: 13px; flex-shrink: 0; }
    .do-cov .is-in svg { color: var(--success); }
    .do-cov .is-out { color: var(--warning-fg); }
    .do-note { display: flex; align-items: flex-start; gap: 6px; font-size: var(--text-xs); color: var(--warning-fg); }
    .do-note svg { width: 13px; height: 13px; flex-shrink: 0; margin-top: 2px; }
    .do-acts { display: flex; flex-wrap: wrap; gap: 6px; margin-top: auto; padding-top: 10px; border-top: 1px solid var(--border-subtle); }
    /* document preview */
    .pv-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 8px 12px; margin-bottom: var(--space-4); border-radius: var(--radius-md); background: var(--bg-surface-2); font-size: var(--text-xs); color: var(--fg-muted); }
    .pv-bar .mono { overflow-wrap: anywhere; }
    .pv { max-height: min(62vh, 640px); overflow: auto; padding-right: 4px; font-size: var(--text-sm); line-height: 1.6; }
    .pv h3 { font-size: var(--text-lg); margin: 0 0 4px; }
    .pv h4 { font-size: var(--text-md); margin: var(--space-5) 0 4px; padding-top: var(--space-3); border-top: 1px solid var(--border-subtle); }
    .pv h4:first-of-type { border-top: 0; padding-top: 0; }
    .pv h5 { font-size: var(--text-sm); margin: var(--space-3) 0 2px; color: var(--fg-default); }
    .pv ul { margin: 0; padding-left: 20px; }
    .pv li { margin: 2px 0; }
    .pv .muted, .pv .pv-meta { color: var(--fg-subtle); }
    .pv .pv-meta { font-size: var(--text-xs); }
    .pv table { width: 100%; border-collapse: collapse; font-size: var(--text-xs); margin-top: 4px; }
    .pv th, .pv td { text-align: left; padding: 5px 8px; border-bottom: 1px solid var(--border-subtle); vertical-align: top; }
    .pv th { color: var(--fg-subtle); font-weight: 600; }
    .cite { display: inline-flex; align-items: center; gap: 3px; margin-left: 4px; padding: 0 6px; border-radius: var(--radius-xs); background: var(--bg-surface-2); border: 1px solid var(--border-subtle); font-size: 11px; color: var(--fg-muted); white-space: nowrap; vertical-align: 1px; }
    .pv .pv-warn { display: flex; gap: 6px; align-items: flex-start; color: var(--warning-fg); }
    .pv .pv-warn svg { width: 14px; height: 14px; flex-shrink: 0; margin-top: 3px; }
    .d-bar { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); flex-wrap: wrap; margin-bottom: var(--space-3); }
    .d-bar .select { height: 30px; font-size: var(--text-xs); width: auto; }
    .card[hidden] { display: none; }
    .doc-row { display: grid; grid-template-columns: 18px minmax(0, 1fr) auto; gap: 4px var(--space-3); padding: 12px var(--space-4); border-bottom: 1px solid var(--border-subtle); align-items: start; }
    .doc-row:last-child { border-bottom: 0; }
    .doc-ic { display: inline-flex; color: var(--fg-subtle); margin-top: 2px; }
    .doc-ic svg { width: 16px; height: 16px; }
    .doc-row.is-pend { box-shadow: inset 3px 0 0 var(--warning); }
    .doc-row.is-pend .doc-ic { color: var(--warning-fg); }
    .doc-h { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .doc-h b { font-size: var(--text-sm); font-weight: var(--weight-semibold); color: var(--fg-strong); overflow-wrap: anywhere; }
    .doc-meta { margin-top: 3px; font-size: var(--text-xs); color: var(--fg-subtle); }
    .doc-sum { margin: 6px 0 0; font-size: var(--text-sm); color: var(--fg-muted); line-height: 1.45; }
    .cf-note { display: flex; gap: 6px; align-items: flex-start; margin-top: 4px; font-size: var(--text-xs); color: var(--warning-fg); }
    .cf-note svg { width: 13px; height: 13px; flex-shrink: 0; margin-top: 1px; }
    /* findings register: a table of ruled rows (ID · type · finding · status) */
    .fd-row { display: grid; grid-template-columns: 48px 104px minmax(0, 1fr) 132px; gap: 4px var(--space-3); padding: 10px var(--space-4); border-bottom: 1px solid var(--border-subtle); align-items: start; }
    .fd-row:last-child { border-bottom: 0; }
    .fd-row.fd-th { padding-top: 8px; padding-bottom: 8px; background: var(--bg-surface-2); border-radius: var(--radius-lg) var(--radius-lg) 0 0; font-size: var(--text-2xs); font-weight: var(--weight-semibold); text-transform: uppercase; letter-spacing: .05em; color: var(--fg-subtle); }
    .fd-row .q-id { padding-top: 2px; }
    .fd-ty .badge { margin-top: 1px; }
    .fd-tx { font-size: var(--text-sm); color: var(--fg-strong); line-height: 1.45; }
    .fd-row .q-act { justify-content: flex-start; }
    .cf > :nth-child(3) { grid-column: 2; justify-self: start; }
    .cf { display: grid; grid-template-columns: 14px minmax(0, 1fr); gap: 4px 8px; align-items: start; margin-top: 6px; font-size: var(--text-xs); color: var(--fg-default); }
    .cf > svg { width: 14px; height: 14px; color: var(--warning-fg); flex-shrink: 0; margin-top: 1px; }
    .cf b { color: var(--warning-fg); font-weight: var(--weight-semibold); }
    @container (max-width: 640px) { .fd-row { grid-template-columns: 44px minmax(0, 1fr) auto; } .fd-row .fd-ty { grid-column: 2; grid-row: 1; } .fd-row .fd-main { grid-column: 2 / -1; } .fd-row .q-act { grid-column: 3; grid-row: 1; justify-content: flex-end; } .fd-row.fd-th { display: none; } }
    @container (max-width: 560px) { .doc-row { grid-template-columns: minmax(0, 1fr); } .doc-row .doc-ic { display: none; } }

    /* step artifacts (overview stepper) */
    .ph-arts { display: flex; flex-direction: column; gap: 3px; }
    .ph-art { display: flex; align-items: center; gap: 6px; font-size: var(--text-xs); color: var(--fg-muted); text-decoration: none !important; min-width: 0; border-radius: var(--radius-xs); }
    .ph-art:hover { color: var(--brand-fg); }
    .ph-art span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .ph-art svg { width: 12px; height: 12px; flex-shrink: 0; color: var(--fg-faint); }
    .ph-art.is-primary { color: var(--fg-strong); font-weight: var(--weight-semibold); }
    .ph-art.is-approved svg { color: var(--success); }
    .ph-art.is-review svg, .ph-art.is-stale svg { color: var(--warning); }
    .ph-art.is-draft svg { color: var(--brand); }


    /* milestones */
    /* figures: one stat strip (cells divided by rules) */
    .kpis { --cols: 4; margin-bottom: var(--space-4); overflow: hidden; }
    .stat-strip.kpis > .kpi { border-left: 0; box-shadow: -1px 0 0 var(--border-subtle), 0 -1px 0 var(--border-subtle); }
    @container (max-width: 760px) { .kpis { --cols: 2; } }
    .kpi .stat-value { font-size: 20px; }
    .kpi small { display: block; font-size: var(--text-xs); color: var(--fg-subtle); margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    /* notice: flat bar with a tone stripe */
    .ms-note { display: flex; gap: 10px; align-items: center; padding: 10px var(--space-4); margin-bottom: var(--space-4); border-radius: var(--radius-lg); border: 1px solid var(--border-default); border-left: 3px solid var(--info); background: var(--bg-surface); font-size: var(--text-sm); color: var(--fg-muted); }
    .ms-note > svg { color: var(--brand-fg); flex-shrink: 0; width: 16px; height: 16px; }
    .ms-note { flex-wrap: nowrap; }
    .ms-note .grow { min-width: 0; }
    .ms-track { display: flex; height: 6px; border-radius: var(--radius-xs); overflow: hidden; gap: 2px; margin-bottom: 6px; background: var(--bg-surface-3); }
    .ms-track i { display: block; height: 100%; background: var(--border-strong); }
    .ms-track i.is-done { background: var(--success); }
    .ms-track i.is-current { background: var(--brand); }
    .ms-track i.is-at_risk { background: var(--warning); }
    .ms-track i.is-draft { background: var(--border-strong); }
    .ms-track-leg { display: flex; justify-content: space-between; gap: 8px; font-size: var(--text-2xs); color: var(--fg-subtle); margin-bottom: var(--space-4); font-variant-numeric: tabular-nums; }
    .ms-list { display: flex; flex-direction: column; }
    .ms-row { display: grid; grid-template-columns: 28px minmax(0, 1fr) auto; gap: 4px var(--space-4); padding: var(--space-4); border-bottom: 1px solid var(--border-subtle); }
    .ms-row:last-child { border-bottom: 0; }
    .ms-rail { display: flex; flex-direction: column; align-items: center; }
    .ms-dot { width: 24px; height: 24px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; border: 1px solid var(--border-strong); background: var(--bg-surface); color: var(--fg-subtle); font-size: 10px; font-weight: 600; font-family: var(--font-mono); flex-shrink: 0; }
    .ms-dot svg { width: 14px; height: 14px; }
    .ms-row.is-done .ms-dot { border-color: var(--success); color: var(--success-fg); }
    .ms-row.is-current .ms-dot { border-color: var(--brand); color: var(--brand-fg); }
    .ms-row.is-at_risk .ms-dot { border-color: var(--warning); color: var(--warning-fg); }
    .ms-row.is-draft .ms-dot { border-style: dashed; }
    .ms-rail i { flex: 1; width: 1px; margin-top: 6px; background: var(--border-default); }
    .ms-row.is-done .ms-rail i { background: var(--success); }
    .ms-row:last-child .ms-rail i { display: none; }
    .ms-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .ms-head h5 { font-size: var(--text-md); }
    .ms-head .ms-id { font-family: var(--font-mono); font-size: var(--text-xs); font-weight: var(--weight-semibold); color: var(--fg-subtle); }
    .ms-desc { margin: 4px 0 0; font-size: var(--text-sm); color: var(--fg-muted); line-height: 1.45; }
    .ms-meta { display: flex; gap: 6px 14px; flex-wrap: wrap; margin-top: 8px; font-size: var(--text-xs); color: var(--fg-subtle); }
    .ms-meta span { display: inline-flex; align-items: center; gap: 5px; }
    .ms-meta svg { width: 12px; height: 12px; }
    .ms-scope { display: flex; gap: 2px 0; flex-wrap: wrap; margin-top: 8px; font-size: var(--text-xs); color: var(--fg-default); }
    .ms-scope > span:not(:last-child)::after { content: "\\00B7"; margin: 0 8px; color: var(--fg-faint); }
    .ms-acc { margin-top: 8px; font-size: var(--text-sm); line-height: 1.45; color: var(--fg-default); }
    .ms-acc b { font-size: var(--text-2xs); text-transform: uppercase; letter-spacing: .06em; color: var(--fg-subtle); margin-right: 8px; font-weight: var(--weight-semibold); }
    .ms-row.is-done .ms-acc b { color: var(--success-fg); }
    .ms-date { text-align: right; white-space: nowrap; display: flex; flex-direction: column; align-items: flex-end; gap: 2px; }
    .ms-date b { font-size: var(--text-sm); font-weight: var(--weight-semibold); color: var(--fg-strong); font-variant-numeric: tabular-nums; }
    .ms-date s { font-size: var(--text-xs); color: var(--fg-faint); }
    .ms-date .badge { margin-top: 4px; }
    @container (max-width: 560px) { .ms-row { grid-template-columns: 30px minmax(0, 1fr); } .ms-date { grid-column: 2; align-items: flex-start; text-align: left; } }

    /* estimation */
    .es-grid { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: var(--space-4); align-items: start; }
    @container (max-width: 860px) { .es-grid { grid-template-columns: minmax(0, 1fr); } }
    .es-col { display: flex; flex-direction: column; gap: var(--space-4); min-width: 0; }
    .ea { display: grid; grid-template-columns: minmax(0, 1fr) 76px 44px; gap: 6px var(--space-3); align-items: center; padding: 10px var(--space-4); border-bottom: 1px solid var(--border-subtle); }
    .ea:last-child { border-bottom: 0; }
    .ea .nm { font-size: var(--text-sm); color: var(--fg-default); min-width: 0; }
    .ea .h { text-align: right; font-size: var(--text-sm); font-weight: var(--weight-semibold); color: var(--fg-strong); font-variant-numeric: tabular-nums; }
    .ea .pc { text-align: right; font-size: var(--text-xs); color: var(--fg-subtle); font-variant-numeric: tabular-nums; }
    .ea .bar { grid-column: 1 / -1; height: 4px; border-radius: 1px; background: var(--bg-surface-3); overflow: hidden; }
    .ea .bar span { display: block; height: 100%; border-radius: inherit; background: var(--brand); }
    .ea.is-total { border-top: 1px solid var(--border-default); }
    .ea.is-total .nm { font-weight: var(--weight-semibold); color: var(--fg-strong); }
    .rng { padding: var(--space-4); }
    .rng-bar { position: relative; height: 8px; border-radius: var(--radius-xs); background: var(--bg-surface-3); margin: 12px 0 8px; }
    .rng-bar .span { position: absolute; top: 0; bottom: 0; border-radius: var(--radius-xs); background: color-mix(in srgb, var(--brand) 30%, transparent); }
    .rng-bar .pin { position: absolute; top: -4px; width: 3px; height: 18px; border-radius: 2px; background: var(--brand); transform: translateX(-50%); }
    .rng-leg { display: flex; justify-content: space-between; gap: 8px; font-size: var(--text-xs); color: var(--fg-subtle); font-variant-numeric: tabular-nums; }
    .rng-leg b { color: var(--fg-strong); font-weight: var(--weight-semibold); }
    .tm { display: flex; align-items: center; gap: 10px; padding: 9px var(--space-4); border-bottom: 1px solid var(--border-subtle); font-size: var(--text-sm); }
    .tm:last-child { border-bottom: 0; }
    .tm .n { margin-left: auto; font-weight: var(--weight-semibold); color: var(--fg-strong); font-variant-numeric: tabular-nums; }
    .tm-ic { width: 16px; height: 16px; color: var(--fg-subtle); display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .tm-ic svg { width: 15px; height: 15px; }
    .es-list { list-style: none; margin: 0; padding: var(--space-3) var(--space-4) var(--space-4); display: flex; flex-direction: column; gap: 8px; font-size: var(--text-sm); line-height: 1.45; }
    .es-list li { display: flex; gap: 8px; align-items: flex-start; }
    .es-list li svg { width: 14px; height: 14px; color: var(--fg-subtle); margin-top: 3px; flex-shrink: 0; }

    /* section header */
    .sh { display: flex; align-items: flex-end; justify-content: space-between; gap: var(--space-3); margin-bottom: var(--space-3); flex-wrap: wrap; }
    section.section { scroll-margin-top: 56px; }
    .sh .ttl { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .sh h3 { font-size: var(--text-md); }
    .sh .sub { font-size: var(--text-xs); color: var(--fg-subtle); margin-top: 2px; }

    /* phase banner: flat notice with a tone stripe, facts as a ruled line of key/values */
    .banner { display: flex; flex-direction: column; gap: var(--space-3); padding: 12px var(--space-4); border: 1px solid var(--border-default); border-left: 3px solid var(--_c); border-radius: var(--radius-lg); background: var(--bg-surface); margin-bottom: var(--space-5); }
    .banner.is-done { --_c: var(--success); --_cf: var(--success-fg); }
    .banner.is-reopen { --_c: var(--warning); --_cf: var(--warning-fg); }
    .banner-main { display: flex; gap: var(--space-3); align-items: center; flex-wrap: wrap; }
    .b-ic { display: inline-flex; color: var(--_cf); flex-shrink: 0; align-self: flex-start; margin-top: 1px; }
    .b-ic svg { width: 18px; height: 18px; }
    .b-txt { flex: 1 1 280px; min-width: 0; }
    .b-txt .h5 { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .b-txt p { margin: 2px 0 0; font-size: var(--text-sm); color: var(--fg-muted); }
    .facts { display: flex; gap: var(--space-3) var(--space-6); flex-wrap: wrap; padding-top: var(--space-3); border-top: 1px solid var(--border-subtle); }
    .fact { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
    .fact span { font-size: var(--text-2xs); color: var(--fg-subtle); font-weight: var(--weight-medium); text-transform: uppercase; letter-spacing: .05em; }
    .fact b { font-size: var(--text-sm); font-weight: var(--weight-semibold); color: var(--fg-strong); }

    /* phase steps: one panel, one ruled row per step (no card per step) */
    .ph-steps { border: 1px solid var(--border-default); border-radius: var(--radius-lg); background: var(--bg-surface); overflow: hidden; }
    .ph-step { position: relative; display: grid; grid-template-columns: 22px minmax(0, 1.6fr) minmax(0, 1fr) 96px 156px; gap: 4px var(--space-4); align-items: start; padding: 12px var(--space-4); min-width: 0; }
    .ph-step + .ph-step { border-top: 1px solid var(--border-subtle); }
    .ph-step.is-current::before, .ph-step.is-review::before { content: ""; position: absolute; inset: 0 auto 0 0; width: 2px; background: var(--brand); }
    .ph-step.is-stale::before { content: ""; position: absolute; inset: 0 auto 0 0; width: 2px; background: var(--warning); }
    .ph-dot { width: 22px; height: 22px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: var(--text-2xs); font-weight: var(--weight-semibold); border: 1px solid var(--border-strong); color: var(--fg-subtle); background: var(--bg-surface); flex-shrink: 0; font-variant-numeric: tabular-nums; }
    .is-done .ph-dot { border-color: var(--success); color: var(--success-fg); }
    .is-current .ph-dot, .is-review .ph-dot { border-color: var(--brand); color: var(--brand-fg); }
    .is-stale .ph-dot { border-color: var(--warning); color: var(--warning-fg); }
    .ph-dot svg { width: 13px; height: 13px; }
    .ph-main { min-width: 0; }
    .ph-name { font-size: var(--text-sm); font-weight: var(--weight-semibold); color: var(--fg-strong); line-height: 1.4; }
    .ph-desc { font-size: var(--text-xs); color: var(--fg-muted); line-height: 1.45; margin: 2px 0 0; }
    .ph-date { font-size: var(--text-2xs); color: var(--fg-subtle); margin-top: 4px; font-variant-numeric: tabular-nums; }
    .ph-arts { padding-top: 2px; }
    .ph-st { padding-top: 1px; }
    .ph-acts { display: flex; gap: 6px; justify-content: flex-end; }
    @container (max-width: 800px) {
      .ph-step { grid-template-columns: 22px minmax(0, 1fr) auto; }
      .ph-main { grid-column: 2; grid-row: 1; }
      .ph-st { grid-column: 3; grid-row: 1; justify-self: end; }
      .ph-arts { grid-column: 2; grid-row: 2; }
      .ph-acts { grid-column: 3; grid-row: 2; align-self: end; }
    }

    /* meetings timeline */
    .tl { display: flex; flex-direction: column; }
    .tl-item { display: grid; grid-template-columns: 56px minmax(0, 1fr); gap: var(--space-4); padding: var(--space-4); border-bottom: 1px solid var(--border-subtle); }
    .tl-item:last-child { border-bottom: 0; }
    .tl-date { display: flex; flex-direction: column; align-items: center; position: relative; padding-top: 2px; }
    .tl-date b { font-size: var(--text-xl); font-weight: var(--weight-semibold); color: var(--fg-strong); line-height: 1; letter-spacing: -0.02em; }
    .tl-date span { font-size: var(--text-2xs); color: var(--fg-subtle); text-transform: uppercase; letter-spacing: .06em; margin-top: 3px; text-align: center; }
    .tl-date i { flex: 1; width: 1px; background: var(--border-default); margin-top: 8px; }
    .tl-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .tl-head h5 { font-size: var(--text-md); }
    .tl-meta { display: flex; gap: 6px 14px; flex-wrap: wrap; margin-top: 4px; font-size: var(--text-xs); color: var(--fg-subtle); }
    .tl-meta span { display: inline-flex; align-items: center; gap: 5px; }
    .tl-meta svg { width: 12px; height: 12px; }
    .tl-files { display: flex; gap: 2px var(--space-4); flex-wrap: wrap; margin-top: 6px; }
    .tl-files .src-chip svg.kind-audio { color: var(--accent-magenta); }
    /* key points / digest: a plain disclosure line, no box */
    .pts { margin-top: 8px; padding-top: 8px; border-top: 1px solid var(--border-subtle); }
    .pts-head { display: inline-flex; align-items: center; gap: 6px; padding: 2px 0; border: 0; background: none; cursor: pointer; font: inherit; font-size: var(--text-xs); font-weight: var(--weight-semibold); color: var(--fg-muted); text-align: left; }
    .pts-head:hover { color: var(--fg-strong); }
    .pts-head .chev { transition: transform var(--dur-fast); }
    .pts-head.open .chev { transform: rotate(180deg); }
    .pts-list { padding: 6px 0 0; display: flex; flex-direction: column; gap: 6px; }
    .pt { display: flex; gap: 8px; align-items: flex-start; font-size: var(--text-sm); line-height: 1.45; }
    .pt .badge { flex-shrink: 0; margin-top: 1px; min-width: 70px; justify-content: center; }
    .pend { margin-top: 8px; padding-top: 8px; border-top: 1px solid var(--border-subtle); display: flex; align-items: center; gap: 10px; font-size: var(--text-xs); color: var(--fg-muted); flex-wrap: wrap; }
    .pend .grow { min-width: 160px; }
    .more-row { padding: 6px var(--space-4); border-top: 1px solid var(--border-subtle); display: flex; justify-content: center; }
    @container (max-width: 560px) { .tl-item { grid-template-columns: minmax(0, 1fr); gap: var(--space-2); } .tl-date { flex-direction: row; gap: 8px; align-items: baseline; } .tl-date i { display: none; } }

    /* questions */
    .q-row { display: grid; grid-template-columns: 52px minmax(0, 1fr) auto; gap: 4px var(--space-3); padding: 12px var(--space-4); border-bottom: 1px solid var(--border-subtle); align-items: start; }
    .q-row:last-child { border-bottom: 0; }
    .q-row:hover { background: var(--bg-hover); }
    .q-id { font-family: var(--font-mono); font-size: 11.5px; font-weight: 600; color: var(--fg-subtle); padding-top: 2px; }
    .q-text { font-size: var(--text-sm); font-weight: var(--weight-medium); color: var(--fg-strong); line-height: 1.45; }
    .q-meta { display: flex; gap: 6px 10px; flex-wrap: wrap; align-items: center; margin-top: 4px; font-size: var(--text-xs); color: var(--fg-subtle); }
    .q-meta > span { display: inline-flex; align-items: center; gap: 4px; }
    .q-meta svg { width: 12px; height: 12px; }
    .q-ans { grid-column: 2 / span 2; margin-top: 4px; font-size: var(--text-sm); color: var(--fg-default); line-height: 1.45; }
    .q-ans b { font-size: var(--text-2xs); text-transform: uppercase; letter-spacing: .06em; color: var(--success-fg); font-weight: var(--weight-semibold); margin-right: 8px; }
    .q-ans.is-assume b { color: var(--accent-purple); }
    .q-act { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; justify-content: flex-end; }
    .q-pend { grid-column: 2 / span 2; margin-top: 2px; display: flex; gap: 6px; }
    @container (max-width: 560px) { .q-row { grid-template-columns: minmax(0, 1fr) auto; } .q-id { grid-column: 1 / span 2; } .q-ans, .q-pend { grid-column: 1 / span 2; } }

    /* requirements */
    /* snapshot: one panel, three columns divided by rules */
    #reqCard { overflow: hidden; }
    .rq-grid { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr) minmax(0, 1.2fr); }
    @container (max-width: 860px) { .rq-grid { grid-template-columns: minmax(0, 1fr); } }
    .rq-col { padding: var(--space-4); min-width: 0; box-shadow: -1px 0 0 var(--border-default), 0 -1px 0 var(--border-default); }
    .rq-col h5 { font-size: var(--text-xs); text-transform: uppercase; letter-spacing: .06em; color: var(--fg-subtle); margin-bottom: var(--space-3); }
    .big-nums { display: flex; gap: var(--space-5); margin-bottom: var(--space-4); }
    .big-nums .stat-value { font-size: 22px; }
    .pbar { display: flex; height: 8px; border-radius: var(--radius-xs); overflow: hidden; gap: 2px; background: var(--bg-surface-3); }
    .pbar i { display: block; height: 100%; }
    .pbar-leg { display: flex; gap: var(--space-4); flex-wrap: wrap; margin-top: 8px; font-size: var(--text-xs); color: var(--fg-muted); }
    .pbar-leg span { display: inline-flex; align-items: center; gap: 6px; }
    .cov { display: flex; flex-direction: column; gap: 4px; margin-bottom: var(--space-3); }
    .cov .row { font-size: var(--text-xs); color: var(--fg-muted); justify-content: space-between; }
    .cov .row b { color: var(--fg-strong); font-variant-numeric: tabular-nums; }
    .cov .progress { height: 6px; }
    .cov .progress.ok > span { background: var(--success); }
    .cov .progress.warn > span { background: var(--warning); }
    .nfr { display: flex; gap: 10px; align-items: flex-start; padding: 8px 0; border-bottom: 1px solid var(--border-subtle); }
    .nfr:last-child { border-bottom: 0; padding-bottom: 0; }
    .nfr:first-of-type { padding-top: 0; }
    .nfr .tgt { margin-left: auto; font-size: var(--text-xs); font-weight: var(--weight-semibold); color: var(--brand-fg); white-space: nowrap; font-variant-numeric: tabular-nums; }
    .nfr .tx { font-size: var(--text-sm); line-height: 1.4; min-width: 0; }
    .nfr .tx small { display: block; font-size: var(--text-xs); color: var(--fg-subtle); }

    /* scope */
    /* scope board: one panel, columns divided by rules; items are small cards on the column background */
    .sc-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); border: 1px solid var(--border-default); border-radius: var(--radius-lg); background: var(--bg-surface-2); overflow: hidden; }
    .sc-grid.is-empty { display: block; background: var(--bg-surface); }
    @container (max-width: 760px) { .sc-grid { grid-template-columns: minmax(0, 1fr); } }
    .sc-col { display: flex; flex-direction: column; min-width: 0; box-shadow: -1px 0 0 var(--border-default), 0 -1px 0 var(--border-default); transition: background var(--dur-fast); }
    .sc-col.is-over { background: var(--brand-soft); }
    .sc-head { display: flex; align-items: center; gap: 8px; padding: 12px 12px 6px; }
    .sc-head b { font-size: var(--text-sm); font-weight: var(--weight-semibold); color: var(--fg-strong); }
    .sc-head .dot { width: 9px; height: 9px; }
    .sc-count { font-size: var(--text-2xs); font-weight: 600; padding: 1px 6px; border-radius: var(--radius-xs); background: var(--bg-surface-3); color: var(--fg-muted); }
    .sc-sub { padding: 0 12px 8px; font-size: var(--text-xs); color: var(--fg-subtle); }
    .sc-body { display: flex; flex-direction: column; gap: 6px; padding: 2px 8px 8px; flex: 1; min-height: 60px; }
    .sc-item { display: flex; gap: 6px; align-items: flex-start; padding: 8px 6px 8px 8px; background: var(--bg-surface); border: 1px solid var(--border-default); border-radius: var(--radius-sm); cursor: grab; }
    .sc-item:hover { border-color: var(--border-strong); }
    .sc-item.dragging { opacity: .35; }
    .sc-item > svg.grip { width: 14px; height: 14px; color: var(--fg-faint); margin-top: 2px; }
    .sc-item .tx { flex: 1; min-width: 0; font-size: var(--text-sm); line-height: 1.4; color: var(--fg-default); }
    .sc-item .tx .rqs { display: flex; gap: 4px; flex-wrap: wrap; margin-top: 4px; }
    .sc-add { display: flex; gap: 6px; padding: 0 8px 10px; }
    .sc-add .input { height: 30px; font-size: var(--text-xs); }
    .sc-empty { padding: var(--space-4) var(--space-2); text-align: center; font-size: var(--text-xs); color: var(--fg-faint); }
    .ar-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); margin-top: var(--space-3); }
    @container (max-width: 760px) { .ar-grid { grid-template-columns: minmax(0, 1fr); } }
    .li { display: flex; gap: 10px; align-items: flex-start; padding: 10px var(--space-4); border-bottom: 1px solid var(--border-subtle); font-size: var(--text-sm); line-height: 1.45; }
    .li:last-of-type { border-bottom: 0; }
    .li .id { font-family: var(--font-mono); font-size: 11px; font-weight: 600; color: var(--fg-subtle); padding-top: 2px; min-width: 32px; }
    .li .tx { flex: 1; min-width: 0; }
    .li .tx small { display: block; color: var(--fg-subtle); font-size: var(--text-xs); margin-top: 2px; }
    .li button.badge { border: 0; cursor: pointer; }
    #asmCard, #riskCard { display: flex; flex-direction: column; }
    .li-add { margin-top: auto; display: flex; gap: 6px; padding: 10px var(--space-4); border-top: 1px solid var(--border-subtle); }
    .li-add .input { height: 30px; font-size: var(--text-xs); }

    /* gate: one panel - head, checklist as ruled rows, hand-over + blockers section, action in the foot */
    .gate-ic { display: inline-flex; color: var(--fg-subtle); flex-shrink: 0; }
    .gate-ic svg { width: 16px; height: 16px; }
    .gate-list { display: flex; flex-direction: column; }
    .gk { display: flex; gap: 10px; align-items: flex-start; padding: 9px var(--space-4); font-size: var(--text-sm); }
    .gk + .gk { border-top: 1px solid var(--border-subtle); }
    .gk > svg { margin-top: 1px; width: 16px; height: 16px; flex-shrink: 0; }
    .gk .tx { flex: 1; min-width: 0; line-height: 1.4; }
    .gk small { display: block; font-size: var(--text-xs); color: var(--fg-subtle); }
    .gk .btn { margin: -3px 0; }
    .gk.ok > svg { color: var(--success-fg); }
    .gk.warn > svg { color: var(--warning-fg); }
    .gk.fail > svg { color: var(--danger-fg); }
    .gate-sec { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr); border-top: 1px solid var(--border-default); }
    .gate-sec.is-single { grid-template-columns: minmax(0, 1fr); }
    .gate-sec > div { padding: 12px var(--space-4); min-width: 0; display: flex; flex-direction: column; gap: 8px; }
    .gate-sec > div + div { border-left: 1px solid var(--border-subtle); }
    @container (max-width: 700px) { .gate-sec { grid-template-columns: minmax(0, 1fr); } .gate-sec > div + div { border-left: 0; border-top: 1px solid var(--border-subtle); } }
    .gate-k { font-size: var(--text-2xs); font-weight: var(--weight-semibold); color: var(--fg-subtle); text-transform: uppercase; letter-spacing: .06em; }
    .gate-in { display: flex; flex-direction: column; gap: 6px; font-size: var(--text-xs); color: var(--fg-muted); }
    .gate-in span { display: inline-flex; align-items: center; gap: 6px; }
    .gate-in svg { width: 13px; height: 13px; color: var(--fg-subtle); }
    .gate-foot { align-items: center; flex-wrap: wrap; }

    /* progress modal */
    .pg-list { display: flex; flex-direction: column; gap: 8px; margin-top: var(--space-3); }
    .pg-step { display: flex; align-items: center; gap: 10px; font-size: var(--text-sm); color: var(--fg-subtle); }
    .pg-step.is-run { color: var(--fg-strong); }
    .pg-step.is-done { color: var(--fg-muted); }
    .pg-ic { width: 20px; height: 20px; border-radius: 50%; border: 1.5px dashed var(--border-strong); display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .pg-step.is-run .pg-ic { border: 0; }
    .pg-step.is-done .pg-ic { border: 0; background: var(--success); color: var(--fg-on-brand); }
    .pg-ic svg { width: 12px; height: 12px; }
    .file-list { display: flex; flex-direction: column; gap: 6px; margin-top: var(--space-3); }
    .file-row { display: flex; align-items: center; gap: 10px; padding: 6px 10px; border: 1px solid var(--border-default); border-radius: var(--radius-md); font-size: var(--text-sm); }
    .file-row .nm { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .role-pick { display: flex; flex-wrap: wrap; gap: 6px; }
    .role-pick label { display: inline-flex; align-items: center; gap: 6px; height: 28px; padding: 0 10px; border: 1px solid var(--border-default); border-radius: var(--radius-full); font-size: var(--text-xs); cursor: pointer; background: var(--bg-surface); }
    .role-pick label:has(input:checked) { background: var(--brand-soft); border-color: var(--brand-soft-2); color: var(--brand-fg); }
    .role-pick input { accent-color: var(--brand); margin: 0; }
    .res-stats { display: grid; grid-template-columns: repeat(3, 1fr); margin: var(--space-3) 0; border: 1px solid var(--border-default); border-radius: var(--radius-md); }
    .res-stats > div { padding: 10px 12px; min-width: 0; }
    .res-stats > div + div { border-left: 1px solid var(--border-subtle); }
    .res-stats .stat-value { font-size: var(--text-xl); }
    .form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); }
    .modal .field + .field { margin-top: var(--space-3); }

    /* ---- lifecycle states: first-run, blockers, empty states ---- */
    .empty.is-compact { padding: var(--space-8) var(--space-6); }
    .src-strip { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-top: var(--space-3); }
    .src-strip .src-lbl { display: inline-flex; align-items: center; gap: 6px; font-size: var(--text-xs); font-weight: var(--weight-medium); color: var(--fg-subtle); margin-right: 4px; }
    .pend.is-hero { margin-top: 10px; padding: 4px 0 4px var(--space-3); border-top: 0; border-left: 3px solid var(--brand); gap: var(--space-4); flex-wrap: nowrap; align-items: flex-start; }
    .pend.is-hero .grow { min-width: 0; }
    .pend.is-hero .btn { flex-shrink: 0; }
    .pend-ic { display: inline-flex; color: var(--brand-fg); flex-shrink: 0; margin-top: 2px; }
    .pend-ic svg { width: 18px; height: 18px; }
    .pend.is-hero b { font-size: var(--text-md); color: var(--fg-strong); }
    @container (max-width: 640px) { .pend.is-hero { flex-wrap: wrap; } }
    .sugg { margin-top: 8px; padding-top: 4px; border-top: 1px solid var(--border-subtle); }
    .sugg-head { display: flex; align-items: center; gap: 8px; padding: 4px 0; font-size: var(--text-xs); color: var(--fg-muted); }
    .sugg-head b { font-weight: var(--weight-semibold); }
    .sugg-row { display: flex; align-items: center; gap: 10px; padding: 6px 0; font-size: var(--text-sm); line-height: 1.45; }
    .sugg-row + .sugg-row { border-top: 1px dashed var(--border-subtle); }
    .sugg-row .tx { flex: 1; min-width: 0; }
    .q-alert { display: flex; gap: 10px; align-items: flex-start; padding: 10px var(--space-4); border-bottom: 1px solid var(--border-default); box-shadow: inset 3px 0 0 var(--danger); font-size: var(--text-sm); color: var(--fg-strong); }
    .q-alert > svg { color: var(--danger-fg); flex-shrink: 0; width: 16px; height: 16px; margin-top: 2px; }
    .q-alert .btn { flex-shrink: 0; }
    .q-alert .text-xs { margin-top: 2px; }
    .q-row.is-blocking { box-shadow: inset 3px 0 0 var(--danger); }
    .dot-und { background: var(--fg-faint); }
    .sc-grid.has-und { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    @container (max-width: 1000px) { .sc-grid.has-und { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @container (max-width: 760px) { .sc-grid.has-und { grid-template-columns: minmax(0, 1fr); } }
    .sc-item .wait { margin-top: 4px; }
    .li-empty { color: var(--fg-faint); font-size: var(--text-xs); justify-content: center; padding: var(--space-5) var(--space-4); }
    .gk.todo > svg { color: var(--fg-faint); }
    .gate-why { display: flex; flex-direction: column; gap: 6px; font-size: var(--text-xs); color: var(--fg-muted); }
    .gate-why b { color: var(--danger-fg); font-weight: var(--weight-semibold); }
    .gate-why ul { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 4px; }
    .gate-why li { display: flex; gap: 6px; align-items: flex-start; line-height: 1.4; }
    .gate-why li svg { width: 13px; height: 13px; color: var(--danger-fg); margin-top: 1px; flex-shrink: 0; }
  `,
  html: `
  <main class="canvas">
    <div class="canvas-inner">

      <!-- Header -->
      <div class="page-header">
        <div>
          <span class="phase-chip phase-initial" data-i18n="phase.initial"></span>
          <h1 class="mt-2" data-i18n="in.title"></h1>
          <div class="subtitle" id="subtitle"></div>
        </div>
        <div class="row gap-2 wrap">
          <button class="btn btn-secondary" data-act="export-all"><i data-lucide="package"></i><span data-i18n="in.export_pkg"></span><i data-lucide="chevron-down" class="icon-sm"></i></button>
          <button class="btn btn-ai" data-act="ask-top"><i data-lucide="sparkles"></i><span data-i18n="in.ask"></span></button>
        </div>
      </div>

      <div class="tabs ph-tabs" id="phTabs" role="tablist"></div>

      <!-- ===== Tab: Overview ===== -->
      <div class="tab-panel" data-panel="overview" role="tabpanel">
      <div id="banner"></div>

      <!-- Phase progress -->
      <section class="section" id="s-steps">
        <div class="sh"><div class="ttl"><div><h3 data-i18n="in.s1.title"></h3><div class="sub" id="stepSub"></div></div></div>
          <div class="row gap-2 wrap"><a class="btn btn-ghost btn-sm" href="#/project-settings/customize-initial"><i data-lucide="settings-2"></i><span data-i18n="in.pl.config"></span></a><a class="btn btn-secondary btn-sm" href="#/artifacts"><i data-lucide="files"></i><span data-i18n="in.open_artifacts"></span></a></div></div>
        <div class="ph-steps" id="stepper"></div>
      </section>

      <!-- Gate approval -->
      <section class="section" id="s-gate">
        <div class="sh"><div class="ttl"><div><h3 data-i18n="in.s7.title"></h3><div class="sub" data-i18n="in.s7.sub"></div></div></div></div>
        <div class="card" id="gateCard"></div>
      </section>
      </div>

      <!-- ===== Tab: Discovery (meetings + client documents -> findings) ===== -->
      <div class="tab-panel" data-panel="discovery" role="tabpanel" hidden>
      <section class="section" id="s-disc">
        <div class="sh">
          <div class="ttl"><div><h3 data-i18n="in.d.title"></h3><div class="sub" id="discSub"></div></div></div>
          <div class="row gap-2 wrap">
            <button class="btn btn-secondary btn-sm" data-act="upload"><i data-lucide="upload"></i><span data-i18n="in.upload"></span></button>
            <button class="btn btn-secondary btn-sm" data-act="notes"><i data-lucide="notebook-pen"></i><span data-i18n="in.addnotes"></span></button>
            <button class="btn btn-secondary btn-sm" data-act="add-doc"><i data-lucide="file-plus-2"></i><span data-i18n="in.d.adddoc"></span></button>
            <button class="btn btn-ai btn-sm" data-act="extract"><i data-lucide="wand-sparkles"></i><span data-i18n="in.extract"></span></button>
          </div>
        </div>
        <div class="dx" id="discExit"></div>
        <div class="d-outs" id="discOuts"></div>
        <div class="d-inh" data-i18n="in.o.inputs"></div>
        <div class="d-bar"><div class="segmented" id="dView"></div><div class="row gap-2 wrap" id="dFilters"></div></div>
        <div class="card" id="meetCard"></div>
        <div class="card" id="docCard" hidden></div>
        <div class="card" id="findCard" hidden></div>
      </section>
      </div>

      <!-- ===== Tab: Clarifications ===== -->
      <div class="tab-panel" data-panel="clarifications" role="tabpanel" hidden>
      <section class="section" id="s-q">
        <div class="sh">
          <div class="ttl"><div><h3 data-i18n="in.s3.title"></h3><div class="sub" data-i18n="in.s3.sub"></div></div></div>
          <div class="row gap-2 wrap">
            <div class="segmented" id="qFilter"></div>
            <button class="btn btn-secondary btn-sm" data-act="q-add"><i data-lucide="plus"></i><span data-i18n="in.q.add"></span></button>
          </div>
        </div>
        <div class="card" id="qCard"></div>
      </section>
      </div>

      <!-- ===== Tab: Requirements (snapshot + scope decision) ===== -->
      <div class="tab-panel" data-panel="requirements" role="tabpanel" hidden>
      <section class="section" id="s-req">
        <div class="sh">
          <div class="ttl"><div><h3 data-i18n="in.s4.title"></h3><div class="sub" id="reqSub"></div></div></div>
          <div class="row gap-2 wrap">
            <button class="btn btn-secondary btn-sm" id="gapsBtn" data-act="gaps"><i data-lucide="scan-search"></i><span data-i18n="in.gaps"></span></button>
            <a class="btn btn-soft btn-sm" id="brdLink" href="#/artifacts/brd"><i data-lucide="file-text"></i><span id="openBrd"></span></a>
          </div>
        </div>
        <div class="card" id="reqCard"></div>
      </section>

      <!-- Scope decision -->
      <section class="section" id="s-scope">
        <div class="sh">
          <div class="ttl"><div><h3 data-i18n="in.s5.title"></h3><div class="sub" data-i18n="in.s5.sub"></div></div></div>
          <a class="btn btn-soft btn-sm" href="#/artifacts/scope"><i data-lucide="target"></i><span data-i18n="in.open_scope"></span></a>
        </div>
        <div class="sc-grid" id="scGrid"></div>
        <div class="ar-grid">
          <div class="card" id="asmCard"></div>
          <div class="card" id="riskCard"></div>
        </div>
      </section>
      </div>

      <!-- ===== Tab: Milestones ===== -->
      <div class="tab-panel" data-panel="milestones" role="tabpanel" hidden>
      <section class="section" id="s-ms">
        <div class="sh">
          <div class="ttl"><div><h3 data-i18n="in.ms.title"></h3><div class="sub" id="msSub"></div></div></div>
          <div class="row gap-2 wrap" id="msActs"></div>
        </div>
        <div id="msBody"></div>
      </section>
      </div>

      <!-- ===== Tab: Estimation ===== -->
      <div class="tab-panel" data-panel="estimation" role="tabpanel" hidden>
      <section class="section" id="s-est">
        <div class="sh">
          <div class="ttl"><div><h3 data-i18n="in.es.title"></h3><div class="sub" id="esSub"></div></div></div>
          <div class="row gap-2 wrap" id="esActs"></div>
        </div>
        <div id="esBody"></div>
      </section>
      </div>

    </div>
  </main>
`,
  mount(route) {
    PC.i18n.extend({
      en: {
        'in.q.gen_short': 'Generate questions', 'in.q.gen': 'Generate discovery questions with Assistant', 'in.r.draft_short': 'Draft requirements', 'in.r.draft': 'Draft requirements with Assistant',
        'in.r.draft_need': 'Extract insights from the meeting first. Requirements are drafted from them.',
        'in.m.hero.t': 'Insights not extracted yet', 'in.m.hero.d': 'The transcript is uploaded. Let the Assistant pull out pain points, decisions, requirement candidates and follow-up questions.',
        'in.m.sugg': 'Suggested questions', 'in.m.sugg_all': 'Add all to tracker', 'in.m.sugg_add': 'Add', 'in.m.sugg_added': 'Added', 'in.m.sources': 'Project sources ({n})',
        'in.q.empty.t': 'No questions yet', 'in.q.empty.d': 'Questions capture what is still unclear. Let the Assistant draft discovery questions from the sources and the meeting key points, or add your own.',
        'in.q.bsum': '{n} blocking question(s) hold up {what}', 'in.q.what.scope': 'Scope', 'in.q.what.requirements': 'Requirements', 'in.q.what.signoff': 'sign-off',
        'in.q.blocks.scope': 'Blocks Scope', 'in.q.blocks.requirements': 'Blocks Requirements', 'in.q.blocks.signoff': 'Blocks sign-off',
        'in.q.t.bulk': '{n} question(s) added to the tracker', 'in.q.gen_none': 'No suggestions available.', 'in.q.gen_src': 'Assistant · discovery questions',
        'in.gq.title': 'Drafting discovery questions', 'in.gq.sub': 'The Assistant reads your sources and meeting key points, then proposes questions the client can answer.',
        'in.gq.s1': 'Reading {n} source documents', 'in.gq.s2': 'Reading meeting key points', 'in.gq.s3': 'Drafting questions by topic', 'in.gq.s4': 'Adding to the tracker',
        'in.x.res.add': 'Add {n} question(s) to tracker',
        'in.s4.sub0': 'No requirements yet', 'in.s4.sub2': 'From BRD v{v} ({st}) · {n} requirements',
        'in.r.empty.t': 'No requirements yet', 'in.r.empty.d': 'Requirements are drafted from meeting insights and answered questions. Extract insights and collect answers first, then this snapshot fills in.',
        'in.sc.und': 'Undecided', 'in.sc.und.d': 'Needs a decision before the freeze', 'in.sc.wait': 'Waiting on {q}',
        'in.sc.empty.t': 'Scope fills in after requirements', 'in.sc.empty.d': 'Once requirements exist, each one is decided as in scope, later or out of scope. Items that wait for an answer are marked undecided.',
        'in.as.none': 'No assumptions recorded yet.', 'in.rk.none': 'No risks recorded yet.', 'in.as.not_started': 'Not started',
        'in.a.locked': 'Unlocks after {name} is approved',
        'in.gk.reason': '{name}: {s}', 'in.gk.scope_nu': '{a} in scope · {b} later · {c} out · {u} undecided', 'in.gk.und': '{n} scope item(s) still undecided', 'in.gk.scope_dec': 'Every scope item is decided', 'in.gk.q_none': 'No clarifications recorded yet',
        'in.r.nogaps': '<p>There are no requirements to compare yet. Extract insights from the meeting first, then I can draft the first requirements.</p>',
        'in.r.reqdraft': '<p>I can draft candidate requirements from the {n} key points of the intro call and the source documents, and create BRD v1 as a draft once the first questions are answered. Want me to start with the discovery questions?</p>',
        'in.role.opsdir': 'Operations Director', 'in.role.dispatch': 'Dispatch manager', 'in.role.cmo': 'Medical director', 'in.role.clinicops': 'Clinic operations lead', 'in.role.itsec': 'IT security & compliance lead',
        'in.role.omni': 'Head of omnichannel', 'in.role.storeops': 'Store operations lead', 'in.role.merch': 'Merchandising lead', 'in.role.itarch': 'Client enterprise architect', 'in.role.hrdir': 'HR director', 'in.role.payroll': 'Payroll & compensation lead', 'in.role.itlead': 'Internal IT lead',
        'in.title': 'Initial phase',
        'in.skip.sub': 'Skipped — {name} was created at a later phase.', 'in.skip.badge': 'Skipped', 'in.skip.title': 'This phase was skipped',
        'in.skip.text': 'The project started at {phase}, so the Initial phase has no meetings, requirements, scope, estimate or SOW, and none of its artifacts will be created. It stays disabled for this project.',
        'in.skip.go': 'Go to {phase}', 'in.skip.sources': 'Open client documents', 'in.skip.ctx': 'Initial phase skipped',
        'in.sub': 'Discovery cockpit for {client}: meetings, clarifications, requirements, scope and the proposal package.',
        'in.export_pkg': 'Export package', 'in.ask': 'Ask Assistant',
        'in.tab.overview': 'Overview', 'in.tab.meetings': 'Meetings', 'in.tab.clarifications': 'Clarifications', 'in.tab.requirements': 'Requirements', 'in.tab.milestones': 'Milestones', 'in.tab.estimation': 'Estimation',
        'in.tab.discovery': 'Discovery', 'in.s1.sub2': '{a} of {n} artifacts approved · saved to {dir}', 'in.gen.s_tpl': 'Following your template: {f}', 'in.t.generated_step': '{step}: {n} artifact(s) drafted — review and approve', 'in.a.tpl_file': 'Template: {f}', 'in.a.tpl_none': 'No template — the Assistant uses its own structure',
        'in.pl.config': 'Configure steps',
        'in.o.inputs': 'Inputs', 'in.o.other.d': 'Your own artifact. The AI drafts it with this step’s instructions and its template, if any.', 'in.o.none': 'None recorded.', 'in.o.open': 'Open in Artifacts', 'in.o.pv': 'Preview', 'in.o.pv_draft': 'Preview draft',
        'in.o.meeting.d': 'A factual record of each meeting, one section per meeting. Shared with the client after the meeting.',
        'in.o.disc.d': 'One synthesis across all meetings and client documents: what we learned, where it came from and what is still unclear. Requirements are built from it.',
        'in.o.n.s1': 'Attendees', 'in.o.n.s2': 'Discussion', 'in.o.n.s3': 'Decisions', 'in.o.n.s4': 'Action items',
        'in.o.n.cov': '{a} of {n} meetings in the notes', 'in.o.n.acts': '{n} decisions & actions', 'in.o.n.notyet': 'not in the notes yet', 'in.o.n.unread': 'not extracted yet',
        'in.o.n.unread_l': 'Not extracted yet. Run Extract insights and this meeting is added to the notes.', 'in.o.n.followup': '{n} follow-up question(s) suggested for the client', 'in.o.n.empty': 'No meeting has been processed yet.', 'in.o.n.stale': '{n} extracted meeting(s) not in the notes yet. Update to add them.',
        'in.o.r.s1': 'Summary', 'in.o.r.s2': 'Sources', 'in.o.r.s3': 'Findings by theme', 'in.o.r.s4': 'Conflicts', 'in.o.r.s5': 'Open questions', 'in.o.r.s6': 'Requirement candidates',
        'in.o.r.f': '{n} findings ({m} meetings · {d} documents)', 'in.o.r.cf': '{n} conflicts', 'in.o.r.oq': '{n} open questions', 'in.o.r.rq': '{n} requirement candidates',
        'in.o.r.pend': '{n} source(s) not extracted yet, so they are not in the report.', 'in.o.r.stale': 'New findings since this version. Update to include them.',
        'in.o.r.based': 'based on {n} sources', 'in.o.r.sum': 'Discovery covered {m} meeting(s) and {d} client document(s) and produced {f} findings. {cf} conflict(s) between sources were found and {q} question(s) are still open with the client.',
        'in.o.r.c_src': 'Source', 'in.o.r.c_type': 'Type', 'in.o.r.c_date': 'Date', 'in.o.r.c_f': 'Findings', 'in.o.r.noq': 'no clarification yet',
        'in.o.r.next': '{n} finding(s) read as requirements. The Requirements step turns them into the BRD.',
        'in.o.pv.fresh': 'Not generated yet. This preview shows what the AI would draft from the current sources.', 'in.o.pv.stale': 'Sources changed since this version', 'in.o.pv.tpl': 'Laid out with your template: {f}',
        'in.d.title': 'Discovery', 'in.d.sub': '{m} meetings · {d} documents · {f} findings · saved to {dir}',
        'in.d.v.meetings': 'Meetings', 'in.d.v.documents': 'Documents', 'in.d.v.findings': 'Findings', 'in.d.adddoc': 'Add documents',
        'in.d.exit': 'Exit criteria', 'in.d.c1': 'All sources analysed', 'in.d.c1.n': '{n} source(s) not analysed', 'in.d.c2': 'Findings reviewed', 'in.d.c2.n': '{n} to review',
        'in.d.c3': 'Every conflict has a clarification', 'in.d.c3.n': '{n} conflict(s) without a question', 'in.d.c4': 'Discovery report approved',
        'in.dk.rfp': 'RFP', 'in.dk.process': 'Process', 'in.dk.policy': 'Regulation', 'in.dk.data': 'Data', 'in.dk.spec': 'System spec', 'in.dk.image': 'Diagram',
        'in.d.from': 'From {r} · received {d}', 'in.d.an': 'Analysed', 'in.d.pend': 'Not analysed', 'in.d.analyse': 'Analyse', 'in.d.nf': '{n} findings', 'in.d.ncf': '{n} conflict(s)',
        'in.d.digest': 'Digest', 'in.d.none': 'No new findings — consistent with the meetings.', 'in.d.pend_d': 'Let the Assistant read it, extract findings with citations and check them against the meetings.',
        'in.d.empty.t': 'No client documents yet', 'in.d.empty.d': 'Add the RFPs, process descriptions, regulations, data samples or system specs the client sends. The Assistant extracts findings with citations and flags conflicts with what was said in meetings.',
        'in.pt.system': 'System', 'in.pt.rule': 'Business rule', 'in.pt.term': 'Term', 'in.pt.stake': 'Stakeholder',
        'in.f2.all': 'All sources', 'in.f2.meet': 'Meetings', 'in.f2.doc': 'Documents', 'in.f2.any': 'All', 'in.f2.cf_only': 'Conflicts', 'in.f2.rev': 'To review', 'in.f2.alltypes': 'All types',
        'in.f2.new': 'New', 'in.f2.review': 'Mark reviewed', 'in.f2.reviewed': 'Reviewed', 'in.f2.review_all': 'Mark all reviewed ({n})',
        'in.f2.cf': 'Conflict', 'in.f2.cf.wait': 'Waiting on {q}', 'in.f2.cf.ok': 'Resolved by {q}', 'in.f2.cf.ask': 'Create question',
        'in.f2.none': 'No findings in this filter.', 'in.f2.empty.t': 'No findings yet', 'in.f2.empty.d': 'Findings appear once meetings and documents are analysed. Each one links back to its source.',
        'in.f2.t.reviewed': '{n} finding(s) marked reviewed', 'in.f2.t.q': '{id} created from the conflict', 'in.f2.q_tpl': 'Sources disagree: "{a}" vs. "{b}". Which one is correct?',
        'in.ad.title': 'Add client documents', 'in.ad.formats': 'PDF, DOCX, XLSX, CSV, PNG, PPTX', 'in.ad.from': 'Received from', 'in.ad.auto': 'Analyse after upload', 'in.ad.t': '{n} document(s) added',
        'in.ad.gen_sum': 'Assistant summary of the document.', 'in.ad.gen1': 'Key facts detected — compare them with the meetings.',
        'in.x.res.cf': 'Conflicts', 'in.x.res.cf_h': 'Conflicts with earlier sources', 'in.x.res.stale': '{name} is now outdated, and {n} artifact(s) built on it too. Regenerate them to include the new findings.', 'in.x.res.review_f': 'Review findings',
        'in.ph.req': '{a}/{n} approved',
        'in.gk.art': '{name} approved', 'in.t.stale': 'Marked outdated: {names}',
        'in.a.findings': 'Findings register', 'in.a.findings.d': 'Every finding from meetings and documents, with citations',
        'in.a.disc': 'Discovery report', 'in.a.disc.d': 'Context, goals, current pains, constraints and open points',
        'in.a.stake': 'Stakeholder map', 'in.a.stake.d': 'Who decides, who uses, who is affected',
        'in.a.gloss': 'Glossary', 'in.a.gloss.d': 'Client terms and what they mean',
        'in.a.asis': 'As-is process map', 'in.a.asis.d': 'Current process and system landscape',
        'in.a.nfr': 'NFR catalogue', 'in.a.nfr.d': 'Quality targets with measurable thresholds',
        'in.a.storymap': 'User story map', 'in.a.storymap.d': 'Journeys broken into epics and stories',
        'in.a.tobe': 'To-be process', 'in.a.tobe.d': 'Target process once the solution is live',
        'in.a.srs': 'Software requirements spec', 'in.a.srs.d': 'Detailed functional specification',
        'in.a.risk': 'Risk register', 'in.a.risk.d': 'Risks with owner, impact and mitigation',
        'in.a.release': 'Release plan', 'in.a.release.d': 'What ships in which release',
        'in.a.plan': 'Milestone plan', 'in.a.plan.d': 'Delivery milestones with dates and acceptance',
        'in.a.team': 'Team plan', 'in.a.team.d': 'Roles, allocation and ramp-up',
        'in.a.proposal': 'Proposal deck', 'in.a.proposal.d': 'Commercial proposal presented to the client',
        'in.a.pricing': 'Pricing sheet', 'in.a.pricing.d': 'Rates, caps and payment schedule',
        'in.sn.findings': 'Findings', 'in.sn.disc': 'Discovery report', 'in.sn.stake': 'Stakeholders', 'in.sn.gloss': 'Glossary', 'in.sn.asis': 'As-is process', 'in.sn.nfr': 'NFRs', 'in.sn.storymap': 'Story map', 'in.sn.tobe': 'To-be process', 'in.sn.srs': 'SRS', 'in.sn.risk': 'Risks', 'in.sn.release': 'Release plan', 'in.sn.plan': 'Milestones', 'in.sn.team': 'Team plan', 'in.sn.proposal': 'Proposal', 'in.sn.pricing': 'Pricing',


        'in.ms.title': 'Delivery milestones', 'in.ms.sub': '{n} milestones · baseline from {src}', 'in.ms.sub_draft': '{n} proposed milestones · drafted from {src}', 'in.ms.sub0': 'No milestones yet',
        'in.ms.st.done': 'Done', 'in.ms.st.current': 'In progress', 'in.ms.st.planned': 'Planned', 'in.ms.st.at_risk': 'At risk', 'in.ms.st.draft': 'Proposed',
        'in.ms.k.next': 'Next milestone', 'in.ms.k.golive': 'Target go-live', 'in.ms.k.done': 'Completed', 'in.ms.k.risk': 'At risk', 'in.ms.k.none': 'None', 'in.ms.k.all_done': 'All milestones met', 'in.ms.k.in': 'in {n} days', 'in.ms.k.ago': '{n} days ago', 'in.ms.k.slip': 'Forecast slips {n} days',
        'in.ms.sprints': 'Sprints {s}', 'in.ms.sprint': 'Sprint {s}', 'in.ms.hours': '{h} h', 'in.ms.acc': 'Acceptance', 'in.ms.baseline': 'Baseline {d}', 'in.ms.forecast': 'Forecast',
        'in.ms.draft_note': 'Milestones are proposed by the Assistant from the draft scope. They become a baseline once the estimation and SOW are approved.',
        'in.ms.empty.t': 'Milestones come after scope and estimation', 'in.ms.empty.d': 'Once the scope is decided and effort is estimated, the Assistant proposes delivery milestones with dates, sprints and acceptance criteria. They go into the SOW.',
        'in.ms.gen': 'Propose milestones', 'in.ms.regen': 'Re-plan with Assistant', 'in.ms.open_sow': 'Open in SOW', 'in.ms.ask': 'Which milestone is most at risk, and why?',

        'in.es.title': 'Effort estimation', 'in.es.sub': 'Estimation v{v} ({st}) · {n} requirements covered', 'in.es.sub_rom': 'Preliminary range from the draft scope · not a commitment', 'in.es.sub0': 'Not estimated yet',
        'in.es.k.total': 'Total effort', 'in.es.k.team': 'Team', 'in.es.k.dur': 'Duration', 'in.es.k.model': 'Commercial model', 'in.es.k.people': '{n} people', 'in.es.k.sprints': '{n} sprints', 'in.es.k.weeks': '≈ {n} weeks',
        'in.es.range': 'Confidence range', 'in.es.range_d': 'Three-point estimate: optimistic · most likely · pessimistic', 'in.es.low': 'Optimistic', 'in.es.likely': 'Most likely', 'in.es.high': 'Pessimistic',
        'in.es.areas': 'Effort by area', 'in.es.area': 'Area', 'in.es.hours': 'Hours', 'in.es.share': 'Share', 'in.es.total': 'Total',
        'in.es.team': 'Team composition', 'in.es.agents': 'Coding agents under human review', 'in.es.asm': 'Estimation assumptions', 'in.es.cov': 'Requirements covered by estimation',
        'in.es.rom_note': 'This is a rough order of magnitude from scope v{v} (draft). The real estimation unlocks after the scope definition is approved.',
        'in.es.empty.t': 'Estimation comes after the scope decision', 'in.es.empty.d': 'Effort is sized for the agreed scope: hours per area, team, sprints and a confidence range. Decide the scope first, then let the Assistant draft the estimation.',
        'in.es.open': 'Open estimation', 'in.es.ask': 'Where is the estimation most uncertain?',
        'role.tl': 'Tech lead', 'role.eng': 'Engineer', 'role.fe': 'Frontend engineer', 'role.mob': 'Mobile engineer', 'role.qa': 'QA engineer', 'role.po': 'Product owner', 'role.ba': 'Business analyst',

        'in.b.done': 'Initial phase completed', 'in.b.done.sub': 'The proposal and SOW were signed off and the baseline is frozen. Scope changes after sign-off go through the change-request process.',
        'in.b.rebase': 'Re-baselined', 'in.b.rebase.sub': 'Change request {cr} was approved and the baseline was re-frozen. Scaffolding and Development keep running on the new baseline.',
        'in.b.reopen': 'Scope change in progress', 'in.b.reopen.sub': '{cr} reopened the Initial phase. The signed baseline stays valid until the updated artifacts are approved again.',
        'in.b.reopen_btn': 'Reopen scope change', 'in.b.discard': 'Discard change request', 'in.b.view_sow': 'View SOW', 'in.b.to_gate': 'Go to gate',
        'in.f.completed': 'Completed', 'in.f.contract': 'Contract', 'in.f.baseline': 'Baseline', 'in.f.crs': 'Change requests', 'in.f.duration': 'Duration', 'in.f.meetings': 'Meetings', 'in.f.reqs': 'Requirements',
        'in.f.duration.v': '{n} days', 'in.f.crs.v': '{n} applied', 'in.f.crs.v2': '{n} applied · 1 open', 'in.f.signoff': 'Sign-off', 'in.f.pending': 'Pending',

        'in.g.p1': 'Draft questions for next client meeting', 'in.g.p2': 'Find gaps in requirements', 'in.g.p3': 'What does Scaffolding need from this phase?',

        'in.s1.title': 'Phase progress', 'in.s1.sub': 'Five steps from first contact to a signed proposal. A step is done when its artifacts are approved.',
        'in.step.1': 'Discovery', 'in.step.1d': 'Meet the client, collect documents, write the meeting notes and the discovery report.',
        'in.step.2': 'Requirements', 'in.step.2d': 'Turn inputs into functional and non-functional requirements.',
        'in.step.3': 'Scope', 'in.step.3d': 'Decide what is in, out and later. Record assumptions and risks.',
        'in.step.4': 'Estimation', 'in.step.4d': 'Size the effort, team and duration for the agreed scope.',
        'in.step.5': 'Proposal & SOW sign-off', 'in.step.5d': 'Package the commercial proposal and get the SOW signed.',
        'in.st.done': 'Done', 'in.st.current': 'In progress', 'in.st.review': 'In review', 'in.st.todo': 'Not started', 'in.st.stale': 'Needs update',
        'in.as.draft': 'Draft', 'in.as.review': 'In review', 'in.as.approved': 'Approved',

        'in.s2.title': 'Client meetings & inputs', 'in.s2.sub': '{m} meetings · {f} files saved to {dir}',
        'in.upload': 'Upload transcript', 'in.addnotes': 'Add meeting notes', 'in.extract': 'Let Assistant analyse sources',
        'in.m.keypoints': 'Key points', 'in.m.pending': 'Transcript uploaded — insights not extracted yet.', 'in.m.extract_one': 'Extract insights',
        'in.m.more': 'Show earlier meetings ({n})', 'in.m.less': 'Show fewer', 'in.m.min': '{n} min', 'in.m.online': 'Online', 'in.m.open': 'Opening {f}…',
        'in.mt.kickoff': 'Kickoff', 'in.mt.workshop': 'Workshop', 'in.mt.interview': 'Interview', 'in.mt.review': 'Review', 'in.mt.signoff': 'Sign-off', 'in.mt.change': 'Change call', 'in.mt.other': 'Meeting',
        'in.pt.pain': 'Pain point', 'in.pt.decision': 'Decision', 'in.pt.constraint': 'Constraint', 'in.pt.action': 'Action', 'in.pt.req': 'Requirement', 'in.pt.assumption': 'Assumption',
        'in.role.sponsor': 'Client sponsor', 'in.role.finance': 'Finance Ops lead', 'in.role.compliance': 'Compliance officer', 'in.role.kms': 'KMS team', 'in.role.po': 'Product owner',
        'in.fk.audio': 'Recording', 'in.fk.transcript': 'Transcript', 'in.fk.notes': 'Notes', 'in.fk.doc': 'Document', 'in.fk.sheet': 'Spreadsheet',

        'in.s3.title': 'Open questions & clarifications', 'in.s3.sub': 'Every question links to a source meeting and, when answered, to a requirement.',
        'in.q.all': 'All', 'in.q.open': 'Open', 'in.q.answered': 'Answered', 'in.q.assumption': 'Assumption',
        'in.q.add': 'Add question', 'in.q.answer': 'Answer', 'in.q.assume': 'Assume', 'in.q.edit': 'Edit', 'in.q.blocking': 'Blocks sign-off', 'in.q.answer_lbl': 'Answer', 'in.q.assume_lbl': 'Assumption', 'in.q.from': 'From',
        'in.q.none': 'No questions in this filter.', 'in.q.waiting': 'Waiting for client',
        'in.q.m.add': 'Add question', 'in.q.m.edit': 'Answer question', 'in.q.m.q': 'Question', 'in.q.m.src': 'Source', 'in.q.m.req': 'Linked requirement', 'in.q.m.none': 'None',
        'in.q.m.ans': 'Answer or assumption', 'in.q.m.status': 'Resolution', 'in.q.m.block': 'This question blocks sign-off', 'in.q.m.other': 'Other source', 'in.q.m.ph': 'Write the answer you got from the client…', 'in.q.m.qph': 'What do we still need to clarify?',
        'in.q.m.st.open': 'Keep open', 'in.q.m.st.answered': 'Answered by client', 'in.q.m.st.assumption': 'Accept as assumption',
        'in.q.t.added': 'Question {id} added', 'in.q.t.saved': '{id} updated',

        'in.s4.title': 'Requirements snapshot', 'in.s4.sub': 'From BRD v{v} · {n} requirements',
        'in.open_brd': 'Open BRD v{v}', 'in.gaps': 'Find gaps',
        'in.r.by_type': 'By type', 'in.r.fr': 'Functional', 'in.r.nfr': 'Non-functional', 'in.r.by_pri': 'By priority', 'in.r.cov': 'Coverage', 'in.r.top': 'Top non-functional requirements',
        'in.p.must': 'Must', 'in.p.should': 'Should', 'in.p.could': 'Could',
        'in.r.c.src': 'Traced to a source', 'in.r.c.scope': 'Functional reqs in scope decision', 'in.r.c.est': 'Covered by estimation', 'in.r.c.q': 'Requirements with open questions',

        'in.s5.title': 'Scope decision', 'in.s5.sub': 'Drag items between lists, or use the menu on each item.',
        'in.open_scope': 'Open scope definition',
        'in.sc.in': 'In scope', 'in.sc.in.d': 'Delivered in release 1', 'in.sc.later': 'Later', 'in.sc.later.d': 'Release 2 or beyond', 'in.sc.out': 'Out of scope', 'in.sc.out.d': 'Not part of this engagement',
        'in.sc.add': 'Add item…', 'in.sc.empty': 'Drop items here', 'in.sc.move': 'Move to', 'in.sc.moved': 'Moved to "{to}"', 'in.sc.added': 'Added to "{to}"', 'in.sc.remove': 'Remove',
        'in.as.title': 'Assumptions', 'in.as.add': 'Add assumption…', 'in.as.validated': 'Validated', 'in.as.tovalidate': 'To validate',
        'in.rk.title': 'Risks', 'in.rk.add': 'Add risk…', 'in.rk.high': 'High', 'in.rk.med': 'Medium', 'in.rk.low': 'Low', 'in.rk.mit': 'Mitigation',

        'in.open_artifacts': 'Open artifacts',
        'in.a.meeting': 'Meeting notes', 'in.a.meeting.d': 'Structured notes of every client meeting',
        'in.a.brd': 'Business Requirements Doc', 'in.a.brd.d': 'Objectives, stakeholders, FR and NFR',
        'in.a.scope': 'Scope definition', 'in.a.scope.d': 'In, out, later, assumptions and risks',
        'in.a.est': 'Effort estimation', 'in.a.est.d': 'Hours, team and sprints for the agreed scope',
        'in.a.sow': 'SOW / Proposal', 'in.a.sow.d': 'Commercial proposal and signed statement of work',
        'in.a.gen': 'Generate with AI', 'in.a.upd': 'Update with AI', 'in.a.export': 'Export', 'in.a.open': 'Open',
        'in.sn.meeting': 'Meeting notes', 'in.sn.brd': 'BRD', 'in.sn.scope': 'Scope', 'in.sn.est': 'Estimation', 'in.sn.sow': 'SOW',
        'in.a.src.meeting': 'Kickoff, workshops, interviews', 'in.a.src.brd': 'Meeting notes, RFP, clarifications', 'in.a.src.scope': 'BRD, MoSCoW workshop', 'in.a.src.est': 'Scope, volume forecast', 'in.a.src.sow': 'Scope, estimation, RFP',
        'in.gen.title': 'Update with AI', 'in.gen.sub': 'The Assistant drafts a new version of {name} and keeps the previous one in history.',
        'in.gen.s1': 'Reading {n} sources and answered clarifications', 'in.gen.s2': 'Drafting sections', 'in.gen.s3': 'Cross-checking with related artifacts', 'in.gen.s4': 'Saving to {path}',
        'in.cli.line': 'Claude Code · profile {home}',
        'in.t.generated': '{name} v{v} drafted — review and approve', 'in.t.exported': 'Exported {f} to {dir}', 'in.t.exported_all': 'Exported {n} artifacts as {fmt} to {dir}',
        'in.exp.pkg.docx': 'Client package (DOCX)', 'in.exp.pkg.pdf': 'Client package (PDF)', 'in.exp.pkg.md': 'Markdown bundle', 'in.exp.pkg.pptx': 'Summary slides (PPTX)',

        'in.s7.title': 'Gate approval', 'in.s7.sub': 'The checklist the Assistant verifies before Scaffolding can start.',
        'in.gate.title': 'Finalize scope → start Scaffolding',
        'in.gate.sub': 'Freezes the baseline and hands it to the Scaffolding phase.',
        'in.gate.done_sub': 'Baseline frozen on {d}. Scaffolding is using it as input.',
        'in.gate.cta': 'Finalize scope → start Scaffolding', 'in.gate.cta_done': 'Open Scaffolding',
        'in.gate.blocked': 'The gate is blocked by {n} item(s):',
        'in.gate.passes': 'Passes to Scaffolding',
        'in.gate.in1': 'BRD, scope and NFRs', 'in.gate.in2': 'Assumptions and risks', 'in.gate.in3': 'Signed SOW and estimation',
        'in.gk.notes': 'Discovery notes approved', 'in.gk.brd': 'BRD approved', 'in.gk.scope': 'Scope definition approved', 'in.gk.est': 'Estimation approved', 'in.gk.sow': 'SOW / proposal signed off',
        'in.gk.q_blocking': 'No blocking clarifications', 'in.gk.q_open': 'Open questions resolved or assumed',
        'in.gk.q_blocking.fail': '{n} blocking question(s) open', 'in.gk.q_open.warn': '{n} non-blocking question(s) still open — carried as risks',
        'in.gk.scope_n': '{a} in scope · {b} later · {c} out', 'in.gk.ver': 'v{v}', 'in.gk.not_yet': 'Status: {s}',
        'in.fin.title': 'Finalize scope', 'in.fin.body': 'This freezes BRD v{brd}, scope definition v{scope} and SOW v{sow} as the project baseline and opens the Scaffolding phase.', 'in.fin.ok': 'Finalize and continue',
        'in.t.finalized': 'Baseline frozen — opening Scaffolding',

        'in.reopen.title': 'Reopen scope change', 'in.reopen.name': 'Change request title', 'in.reopen.reason': 'Reason', 'in.reopen.reason_ph': 'What did the client ask for, and why does it change the baseline?',
        'in.reopen.imp': 'Artifacts to revisit', 'in.reopen.warn': 'The project is already in Development. The board keeps running on the signed baseline; this change is tracked as a change request.', 'in.reopen.ok': 'Reopen scope change',
        'in.reopen.q': 'What is the effect of {cr} on estimation and the signed SOW?', 'in.t.reopened': '{cr} opened — BRD v{v} draft created', 'in.t.discarded': 'Change request discarded — baseline restored',

        'in.up.title': 'Upload transcript or recording', 'in.up.meeting': 'Meeting', 'in.up.new': 'New meeting…', 'in.up.mtitle': 'Meeting title', 'in.up.mtitle_ph': 'e.g. Weekly sync with Lotus',
        'in.up.drop': 'Drop files here or click to browse', 'in.up.formats': 'VTT, SRT, TXT, DOCX, PDF, M4A, MP3, MP4 — audio is transcribed locally by your connected CLI',
        'in.up.auto': 'Extract insights after upload', 'in.up.path': 'Saved to {dir}', 'in.up.need': 'Choose at least one file.', 'in.up.ok': 'Upload', 'in.up.t': '{n} file(s) added to "{m}"', 'in.up.untitled': 'Untitled meeting',
        'in.nt.title': 'Add meeting notes', 'in.nt.mtitle': 'Title', 'in.nt.date': 'Date', 'in.nt.type': 'Type', 'in.nt.attendees': 'Attendees (roles)', 'in.nt.body': 'Notes', 'in.nt.ph': 'Paste or type the notes. Markdown is supported.', 'in.nt.ok': 'Save notes', 'in.nt.need': 'Add a title and some notes.', 'in.nt.t': 'Meeting notes saved to {dir}',
        'in.x.title': 'Extracting insights', 'in.x.sub': 'The Assistant reads new transcripts, notes and client documents, extracts findings with citations and checks them against what is already known.',
        'in.x.s1': 'Reading {n} new source(s): transcripts, notes and documents', 'in.x.s2': 'Detecting decisions, pain points and constraints', 'in.x.s3': 'Matching against {v}', 'in.x.s4': 'Drafting follow-up questions',
        'in.x.none': 'All sources are already analysed.',
        'in.x.res.title': 'Insights ready', 'in.x.res.sub': 'Findings were added with citations to their source. Conflicts with earlier sources became clarification questions.', 'in.x.res.pts': 'Findings', 'in.x.res.req': 'Requirement candidates', 'in.x.res.q': 'Suggested questions', 'in.x.res.review': 'Review questions',
        'in.x.gen1': 'Follow-up actions detected — review them in the transcript.', 'in.x.gen2': '1 candidate requirement flagged for the BRD.',

        'in.ctx.sources': '{n} sources', 'in.ctx.meet': '{n} meetings',
        'in.sg1': 'Draft questions for next client meeting', 'in.sg2': 'Find gaps in requirements', 'in.sg3': 'Summarize latest meeting',
        'in.r.needs': '<p>For the Scaffolding phase I hand over:</p><ul><li><b>BRD v{v}</b> with FR and NFR as inputs for the technical solution</li><li>The <b>scope boundary</b> to size the repository and infra</li><li><b>Assumptions and risks</b> to become ADRs</li></ul><p>Open items: {n} non-blocking question(s).</p>',
        'in.r.ms': '<p><b>{id} · {name}</b> carries the most risk: forecast {fc} against a baseline of {d}.</p><p>{why}</p><p>I suggest confirming its acceptance criterion with the client now, and moving one non-critical deliverable to the next milestone if the slip grows.</p>',
        'in.r.ms_ok': '<p>No milestone is at risk right now. The next one is <b>{id} · {name}</b> on {d} ({n} h planned).</p><p>Watch its acceptance criterion: {acc}</p>',
        'in.r.ms_none': '<p>There are no milestones yet. Once the scope is approved and the effort is estimated, I can propose delivery milestones with dates, sprints and acceptance criteria.</p>',
        'in.r.est': '<p>The largest share of effort is <b>{area}</b> ({h} h, {pct}% of the total), and that is where the uncertainty sits. The range runs from {low} to {high} h, so the pessimistic case adds {up}% to the most likely estimate.</p><p>Answering the open clarifications linked to this area narrows the range the most.</p>',
        'in.r.est_none': '<p>There is no estimation yet. Once the scope definition is approved I can size the effort per area and propose a team and a confidence range.</p>',
        'in.r.default': '<p>Here is my read on the current state of the Initial phase: baseline BRD v{v}, {n} open question(s). Tell me where you want to go deeper.</p>',
      },
      vi: {
        'in.q.gen_short': 'Tạo câu hỏi', 'in.q.gen': 'Tạo câu hỏi discovery bằng Trợ lý', 'in.r.draft_short': 'Soạn yêu cầu', 'in.r.draft': 'Soạn yêu cầu bằng Trợ lý',
        'in.r.draft_need': 'Hãy trích insight từ cuộc họp trước. Yêu cầu được soạn từ đó.',
        'in.m.hero.t': 'Chưa trích xuất insight', 'in.m.hero.d': 'Transcript đã được tải lên. Hãy để Trợ lý rút ra vấn đề, quyết định, ứng viên yêu cầu và câu hỏi tiếp theo.',
        'in.m.sugg': 'Câu hỏi gợi ý', 'in.m.sugg_all': 'Thêm tất cả vào danh sách', 'in.m.sugg_add': 'Thêm', 'in.m.sugg_added': 'Đã thêm', 'in.m.sources': 'Nguồn của dự án ({n})',
        'in.q.empty.t': 'Chưa có câu hỏi nào', 'in.q.empty.d': 'Câu hỏi ghi lại những điều còn chưa rõ. Hãy để Trợ lý soạn câu hỏi discovery từ tài liệu nguồn và ý chính của cuộc họp, hoặc tự thêm câu hỏi của bạn.',
        'in.q.bsum': '{n} câu hỏi chặn đang giữ lại {what}', 'in.q.what.scope': 'Phạm vi', 'in.q.what.requirements': 'Yêu cầu', 'in.q.what.signoff': 'ký duyệt',
        'in.q.blocks.scope': 'Chặn Phạm vi', 'in.q.blocks.requirements': 'Chặn Yêu cầu', 'in.q.blocks.signoff': 'Chặn ký duyệt',
        'in.q.t.bulk': 'Đã thêm {n} câu hỏi vào danh sách theo dõi', 'in.q.gen_none': 'Chưa có gợi ý nào.', 'in.q.gen_src': 'Trợ lý · câu hỏi discovery',
        'in.gq.title': 'Đang soạn câu hỏi discovery', 'in.gq.sub': 'Trợ lý đọc tài liệu nguồn và ý chính của cuộc họp, rồi đề xuất các câu hỏi khách hàng có thể trả lời.',
        'in.gq.s1': 'Đọc {n} tài liệu nguồn', 'in.gq.s2': 'Đọc ý chính của cuộc họp', 'in.gq.s3': 'Soạn câu hỏi theo chủ đề', 'in.gq.s4': 'Thêm vào danh sách theo dõi',
        'in.x.res.add': 'Thêm {n} câu hỏi vào danh sách',
        'in.s4.sub0': 'Chưa có yêu cầu nào', 'in.s4.sub2': 'Từ BRD v{v} ({st}) · {n} yêu cầu',
        'in.r.empty.t': 'Chưa có yêu cầu nào', 'in.r.empty.d': 'Yêu cầu được soạn từ insight của cuộc họp và các câu hỏi đã trả lời. Hãy trích insight và thu thập câu trả lời trước, khi đó bảng tổng quan này sẽ được điền.',
        'in.sc.und': 'Chưa quyết định', 'in.sc.und.d': 'Cần quyết định trước khi chốt', 'in.sc.wait': 'Chờ {q}',
        'in.sc.empty.t': 'Phạm vi được điền sau khi có yêu cầu', 'in.sc.empty.d': 'Khi đã có yêu cầu, từng yêu cầu được quyết định là trong phạm vi, để sau hoặc ngoài phạm vi. Các mục đang chờ câu trả lời được đánh dấu là chưa quyết định.',
        'in.as.none': 'Chưa ghi nhận giả định nào.', 'in.rk.none': 'Chưa ghi nhận rủi ro nào.', 'in.as.not_started': 'Chưa bắt đầu',
        'in.a.locked': 'Mở khoá sau khi {name} được duyệt',
        'in.gk.reason': '{name}: {s}', 'in.gk.scope_nu': '{a} trong phạm vi · {b} để sau · {c} ngoài phạm vi · {u} chưa quyết định', 'in.gk.und': 'Còn {n} mục phạm vi chưa quyết định', 'in.gk.scope_dec': 'Mọi mục phạm vi đã được quyết định', 'in.gk.q_none': 'Chưa ghi nhận câu hỏi làm rõ nào',
        'in.r.nogaps': '<p>Chưa có yêu cầu nào để đối chiếu. Hãy trích insight từ cuộc họp trước, sau đó mình có thể soạn các yêu cầu đầu tiên.</p>',
        'in.r.reqdraft': '<p>Mình có thể soạn các yêu cầu ứng viên từ {n} ý chính của cuộc gọi giới thiệu và các tài liệu nguồn, rồi tạo BRD v1 bản nháp khi các câu hỏi đầu tiên đã có câu trả lời. Bạn muốn bắt đầu với các câu hỏi discovery không?</p>',
        'in.role.opsdir': 'Giám đốc vận hành', 'in.role.dispatch': 'Quản lý điều phối', 'in.role.cmo': 'Giám đốc y khoa', 'in.role.clinicops': 'Trưởng vận hành phòng khám', 'in.role.itsec': 'Trưởng bảo mật & tuân thủ CNTT',
        'in.role.omni': 'Trưởng bộ phận đa kênh', 'in.role.storeops': 'Trưởng vận hành cửa hàng', 'in.role.merch': 'Trưởng ngành hàng', 'in.role.itarch': 'Kiến trúc sư doanh nghiệp phía khách', 'in.role.hrdir': 'Giám đốc nhân sự', 'in.role.payroll': 'Trưởng tiền lương & phúc lợi', 'in.role.itlead': 'Trưởng CNTT nội bộ',
        'in.title': 'Giai đoạn khởi tạo',
        'in.skip.sub': 'Đã bỏ qua — {name} được tạo từ giai đoạn sau.', 'in.skip.badge': 'Đã bỏ qua', 'in.skip.title': 'Giai đoạn này đã được bỏ qua',
        'in.skip.text': 'Dự án bắt đầu từ {phase} nên giai đoạn Khởi tạo không có cuộc họp, yêu cầu, phạm vi, ước lượng hay SOW, và sẽ không tạo tài liệu nào của giai đoạn này. Giai đoạn bị tắt trong dự án.',
        'in.skip.go': 'Đến {phase}', 'in.skip.sources': 'Mở tài liệu khách hàng', 'in.skip.ctx': 'Đã bỏ qua Khởi tạo',
        'in.sub': 'Bảng điều khiển khám phá dự án cho {client}: họp khách hàng, làm rõ, yêu cầu, phạm vi và bộ hồ sơ đề xuất.',
        'in.export_pkg': 'Xuất bộ hồ sơ', 'in.ask': 'Hỏi Trợ lý',
        'in.tab.overview': 'Tổng quan', 'in.tab.meetings': 'Cuộc họp', 'in.tab.clarifications': 'Làm rõ', 'in.tab.requirements': 'Yêu cầu', 'in.tab.milestones': 'Mốc bàn giao', 'in.tab.estimation': 'Ước tính',
        'in.tab.discovery': 'Khám phá', 'in.s1.sub2': 'Đã duyệt {a}/{n} tài liệu · lưu tại {dir}', 'in.gen.s_tpl': 'Theo template của bạn: {f}', 'in.t.generated_step': '{step}: đã soạn {n} tài liệu — hãy xem lại và duyệt', 'in.a.tpl_file': 'Template: {f}', 'in.a.tpl_none': 'Không có template — Trợ lý tự đặt cấu trúc',
        'in.pl.config': 'Cấu hình các bước',
        'in.o.inputs': 'Đầu vào', 'in.o.other.d': 'Tài liệu do bạn thêm. AI soạn theo hướng dẫn của bước này và template của nó, nếu có.', 'in.o.none': 'Chưa ghi nhận.', 'in.o.open': 'Mở trong Tài liệu', 'in.o.pv': 'Xem trước', 'in.o.pv_draft': 'Xem trước bản nháp',
        'in.o.meeting.d': 'Ghi lại đúng những gì diễn ra ở từng cuộc họp, mỗi cuộc họp một mục. Gửi khách hàng sau buổi họp.',
        'in.o.disc.d': 'Một bản tổng hợp từ mọi cuộc họp và tài liệu khách hàng: đã biết gì, từ nguồn nào và còn gì chưa rõ. Yêu cầu được xây dựng từ đây.',
        'in.o.n.s1': 'Người tham dự', 'in.o.n.s2': 'Thảo luận', 'in.o.n.s3': 'Quyết định', 'in.o.n.s4': 'Việc cần làm',
        'in.o.n.cov': '{a}/{n} cuộc họp đã có biên bản', 'in.o.n.acts': '{n} quyết định & việc cần làm', 'in.o.n.notyet': 'chưa có trong biên bản', 'in.o.n.unread': 'chưa trích xuất',
        'in.o.n.unread_l': 'Chưa trích xuất. Chạy Trích xuất thông tin để thêm cuộc họp này vào biên bản.', 'in.o.n.followup': 'Gợi ý {n} câu hỏi tiếp theo cho khách hàng', 'in.o.n.empty': 'Chưa xử lý cuộc họp nào.', 'in.o.n.stale': '{n} cuộc họp đã trích xuất nhưng chưa có trong biên bản. Hãy cập nhật để bổ sung.',
        'in.o.r.s1': 'Tóm tắt', 'in.o.r.s2': 'Nguồn', 'in.o.r.s3': 'Phát hiện theo chủ đề', 'in.o.r.s4': 'Mâu thuẫn', 'in.o.r.s5': 'Câu hỏi còn mở', 'in.o.r.s6': 'Ứng viên yêu cầu',
        'in.o.r.f': '{n} phát hiện ({m} từ họp · {d} từ tài liệu)', 'in.o.r.cf': '{n} mâu thuẫn', 'in.o.r.oq': '{n} câu hỏi còn mở', 'in.o.r.rq': '{n} ứng viên yêu cầu',
        'in.o.r.pend': '{n} nguồn chưa trích xuất nên chưa có trong báo cáo.', 'in.o.r.stale': 'Có phát hiện mới sau phiên bản này. Hãy cập nhật để bổ sung.',
        'in.o.r.based': 'dựa trên {n} nguồn', 'in.o.r.sum': 'Giai đoạn khám phá đã đi qua {m} cuộc họp và {d} tài liệu khách hàng, rút ra {f} phát hiện. Có {cf} mâu thuẫn giữa các nguồn và {q} câu hỏi vẫn đang chờ khách hàng trả lời.',
        'in.o.r.c_src': 'Nguồn', 'in.o.r.c_type': 'Loại', 'in.o.r.c_date': 'Ngày', 'in.o.r.c_f': 'Phát hiện', 'in.o.r.noq': 'chưa có câu hỏi làm rõ',
        'in.o.r.next': '{n} phát hiện mang tính yêu cầu. Bước Yêu cầu sẽ chuyển chúng thành BRD.',
        'in.o.pv.fresh': 'Chưa được tạo. Bản xem trước cho thấy những gì AI sẽ soạn từ các nguồn hiện có.', 'in.o.pv.stale': 'Nguồn đã thay đổi sau phiên bản này', 'in.o.pv.tpl': 'Trình bày theo template của bạn: {f}',
        'in.d.title': 'Khám phá', 'in.d.sub': '{m} cuộc họp · {d} tài liệu · {f} phát hiện · lưu tại {dir}',
        'in.d.v.meetings': 'Cuộc họp', 'in.d.v.documents': 'Tài liệu', 'in.d.v.findings': 'Phát hiện', 'in.d.adddoc': 'Thêm tài liệu',
        'in.d.exit': 'Điều kiện hoàn thành', 'in.d.c1': 'Mọi nguồn đã được phân tích', 'in.d.c1.n': 'còn {n} nguồn chưa phân tích', 'in.d.c2': 'Phát hiện đã được rà soát', 'in.d.c2.n': 'còn {n} cần rà soát',
        'in.d.c3': 'Mọi mâu thuẫn đều có câu hỏi làm rõ', 'in.d.c3.n': '{n} mâu thuẫn chưa có câu hỏi', 'in.d.c4': 'Báo cáo khám phá đã được duyệt',
        'in.dk.rfp': 'RFP', 'in.dk.process': 'Quy trình', 'in.dk.policy': 'Quy định', 'in.dk.data': 'Dữ liệu', 'in.dk.spec': 'Đặc tả hệ thống', 'in.dk.image': 'Sơ đồ',
        'in.d.from': 'Từ {r} · nhận ngày {d}', 'in.d.an': 'Đã phân tích', 'in.d.pend': 'Chưa phân tích', 'in.d.analyse': 'Phân tích', 'in.d.nf': '{n} phát hiện', 'in.d.ncf': '{n} mâu thuẫn',
        'in.d.digest': 'Tóm lược', 'in.d.none': 'Không có phát hiện mới — khớp với các cuộc họp.', 'in.d.pend_d': 'Để Trợ lý đọc tài liệu, trích phát hiện kèm trích dẫn và đối chiếu với các cuộc họp.',
        'in.d.empty.t': 'Chưa có tài liệu nào từ khách hàng', 'in.d.empty.d': 'Thêm RFP, mô tả quy trình, quy định, dữ liệu mẫu hoặc đặc tả hệ thống mà khách hàng gửi. Trợ lý trích phát hiện kèm trích dẫn và đánh dấu chỗ mâu thuẫn với nội dung các cuộc họp.',
        'in.pt.system': 'Hệ thống', 'in.pt.rule': 'Quy tắc nghiệp vụ', 'in.pt.term': 'Thuật ngữ', 'in.pt.stake': 'Bên liên quan',
        'in.f2.all': 'Mọi nguồn', 'in.f2.meet': 'Cuộc họp', 'in.f2.doc': 'Tài liệu', 'in.f2.any': 'Tất cả', 'in.f2.cf_only': 'Mâu thuẫn', 'in.f2.rev': 'Cần rà soát', 'in.f2.alltypes': 'Mọi loại',
        'in.f2.new': 'Mới', 'in.f2.review': 'Đã rà soát', 'in.f2.reviewed': 'Đã rà soát', 'in.f2.review_all': 'Đánh dấu tất cả đã rà soát ({n})',
        'in.f2.cf': 'Mâu thuẫn', 'in.f2.cf.wait': 'Chờ {q}', 'in.f2.cf.ok': 'Đã giải quyết bởi {q}', 'in.f2.cf.ask': 'Tạo câu hỏi',
        'in.f2.none': 'Không có phát hiện nào trong bộ lọc này.', 'in.f2.empty.t': 'Chưa có phát hiện nào', 'in.f2.empty.d': 'Phát hiện xuất hiện khi cuộc họp và tài liệu được phân tích. Mỗi phát hiện liên kết về nguồn của nó.',
        'in.f2.t.reviewed': 'Đã rà soát {n} phát hiện', 'in.f2.t.q': 'Đã tạo {id} từ mâu thuẫn', 'in.f2.q_tpl': 'Các nguồn không khớp: "{a}" và "{b}". Thông tin nào đúng?',
        'in.ad.title': 'Thêm tài liệu khách hàng', 'in.ad.formats': 'PDF, DOCX, XLSX, CSV, PNG, PPTX', 'in.ad.from': 'Nhận từ', 'in.ad.auto': 'Phân tích sau khi tải lên', 'in.ad.t': 'Đã thêm {n} tài liệu',
        'in.ad.gen_sum': 'Tóm tắt tài liệu của Trợ lý.', 'in.ad.gen1': 'Phát hiện các dữ kiện chính — hãy đối chiếu với các cuộc họp.',
        'in.x.res.cf': 'Mâu thuẫn', 'in.x.res.cf_h': 'Mâu thuẫn với các nguồn trước', 'in.x.res.stale': '{name} giờ đã lỗi thời, kéo theo {n} tài liệu dựa trên nó. Hãy tạo lại để đưa các phát hiện mới vào.', 'in.x.res.review_f': 'Rà soát phát hiện',
        'in.ph.req': 'đã duyệt {a}/{n}',
        'in.gk.art': '{name} đã được duyệt', 'in.t.stale': 'Đã đánh dấu lỗi thời: {names}',
        'in.a.findings': 'Sổ phát hiện', 'in.a.findings.d': 'Mọi phát hiện từ cuộc họp và tài liệu, kèm trích dẫn',
        'in.a.disc': 'Báo cáo khám phá', 'in.a.disc.d': 'Bối cảnh, mục tiêu, vấn đề hiện tại, ràng buộc và điểm còn mở',
        'in.a.stake': 'Bản đồ các bên liên quan', 'in.a.stake.d': 'Ai quyết định, ai sử dụng, ai bị ảnh hưởng',
        'in.a.gloss': 'Bảng thuật ngữ', 'in.a.gloss.d': 'Thuật ngữ của khách hàng và ý nghĩa',
        'in.a.asis': 'Quy trình hiện tại', 'in.a.asis.d': 'Quy trình và bức tranh hệ thống hiện tại',
        'in.a.nfr': 'Danh mục NFR', 'in.a.nfr.d': 'Mục tiêu chất lượng với ngưỡng đo được',
        'in.a.storymap': 'User story map', 'in.a.storymap.d': 'Hành trình chia thành epic và story',
        'in.a.tobe': 'Quy trình tương lai', 'in.a.tobe.d': 'Quy trình mục tiêu khi giải pháp vận hành',
        'in.a.srs': 'Đặc tả yêu cầu phần mềm', 'in.a.srs.d': 'Đặc tả chức năng chi tiết',
        'in.a.risk': 'Sổ rủi ro', 'in.a.risk.d': 'Rủi ro kèm người phụ trách, ảnh hưởng và giảm thiểu',
        'in.a.release': 'Kế hoạch phát hành', 'in.a.release.d': 'Hạng mục nào ra ở release nào',
        'in.a.plan': 'Kế hoạch mốc bàn giao', 'in.a.plan.d': 'Các mốc bàn giao với ngày và tiêu chí nghiệm thu',
        'in.a.team': 'Kế hoạch đội ngũ', 'in.a.team.d': 'Vai trò, phân bổ và lộ trình tăng nhân sự',
        'in.a.proposal': 'Slide đề xuất', 'in.a.proposal.d': 'Đề xuất thương mại trình bày với khách hàng',
        'in.a.pricing': 'Bảng giá', 'in.a.pricing.d': 'Đơn giá, trần chi phí và lịch thanh toán',
        'in.sn.findings': 'Phát hiện', 'in.sn.disc': 'Báo cáo khám phá', 'in.sn.stake': 'Các bên liên quan', 'in.sn.gloss': 'Thuật ngữ', 'in.sn.asis': 'Quy trình hiện tại', 'in.sn.nfr': 'NFR', 'in.sn.storymap': 'Story map', 'in.sn.tobe': 'Quy trình tương lai', 'in.sn.srs': 'SRS', 'in.sn.risk': 'Rủi ro', 'in.sn.release': 'Phát hành', 'in.sn.plan': 'Mốc bàn giao', 'in.sn.team': 'Đội ngũ', 'in.sn.proposal': 'Đề xuất', 'in.sn.pricing': 'Bảng giá',


        'in.ms.title': 'Các mốc bàn giao', 'in.ms.sub': '{n} mốc · baseline từ {src}', 'in.ms.sub_draft': '{n} mốc đề xuất · soạn từ {src}', 'in.ms.sub0': 'Chưa có mốc nào',
        'in.ms.st.done': 'Hoàn thành', 'in.ms.st.current': 'Đang làm', 'in.ms.st.planned': 'Kế hoạch', 'in.ms.st.at_risk': 'Có rủi ro', 'in.ms.st.draft': 'Đề xuất',
        'in.ms.k.next': 'Mốc tiếp theo', 'in.ms.k.golive': 'Mục tiêu go-live', 'in.ms.k.done': 'Đã hoàn thành', 'in.ms.k.risk': 'Có rủi ro', 'in.ms.k.none': 'Không có', 'in.ms.k.all_done': 'Đã đạt mọi mốc', 'in.ms.k.in': 'còn {n} ngày', 'in.ms.k.ago': '{n} ngày trước', 'in.ms.k.slip': 'Dự báo trễ {n} ngày',
        'in.ms.sprints': 'Sprint {s}', 'in.ms.sprint': 'Sprint {s}', 'in.ms.hours': '{h} giờ', 'in.ms.acc': 'Tiêu chí nghiệm thu', 'in.ms.baseline': 'Baseline {d}', 'in.ms.forecast': 'Dự báo',
        'in.ms.draft_note': 'Các mốc do Trợ lý đề xuất từ bản nháp phạm vi. Chúng trở thành baseline khi ước tính và SOW được duyệt.',
        'in.ms.empty.t': 'Mốc bàn giao có sau phạm vi và ước tính', 'in.ms.empty.d': 'Khi phạm vi đã chốt và công sức đã được ước tính, Trợ lý sẽ đề xuất các mốc bàn giao với ngày, sprint và tiêu chí nghiệm thu. Các mốc này được đưa vào SOW.',
        'in.ms.gen': 'Đề xuất mốc bàn giao', 'in.ms.regen': 'Lập lại kế hoạch với Trợ lý', 'in.ms.open_sow': 'Mở trong SOW', 'in.ms.ask': 'Mốc nào rủi ro nhất, và vì sao?',

        'in.es.title': 'Ước tính công sức', 'in.es.sub': 'Ước tính v{v} ({st}) · phủ {n} yêu cầu', 'in.es.sub_rom': 'Khoảng sơ bộ từ bản nháp phạm vi · chưa phải cam kết', 'in.es.sub0': 'Chưa ước tính',
        'in.es.k.total': 'Tổng công sức', 'in.es.k.team': 'Đội ngũ', 'in.es.k.dur': 'Thời gian', 'in.es.k.model': 'Mô hình thương mại', 'in.es.k.people': '{n} người', 'in.es.k.sprints': '{n} sprint', 'in.es.k.weeks': '≈ {n} tuần',
        'in.es.range': 'Khoảng tin cậy', 'in.es.range_d': 'Ước tính ba điểm: lạc quan · khả năng cao nhất · bi quan', 'in.es.low': 'Lạc quan', 'in.es.likely': 'Khả năng cao nhất', 'in.es.high': 'Bi quan',
        'in.es.areas': 'Công sức theo hạng mục', 'in.es.area': 'Hạng mục', 'in.es.hours': 'Giờ', 'in.es.share': 'Tỷ lệ', 'in.es.total': 'Tổng',
        'in.es.team': 'Cơ cấu đội ngũ', 'in.es.agents': 'Coding agent dưới sự review của người', 'in.es.asm': 'Giả định của ước tính', 'in.es.cov': 'Yêu cầu đã có trong ước tính',
        'in.es.rom_note': 'Đây là ước lượng sơ bộ (ROM) từ phạm vi v{v} (bản nháp). Ước tính chính thức mở khoá sau khi định nghĩa phạm vi được duyệt.',
        'in.es.empty.t': 'Ước tính có sau khi quyết định phạm vi', 'in.es.empty.d': 'Công sức được định cỡ cho phạm vi đã thống nhất: giờ công theo hạng mục, đội ngũ, số sprint và khoảng tin cậy. Hãy quyết định phạm vi trước, rồi để Trợ lý soạn ước tính.',
        'in.es.open': 'Mở ước tính', 'in.es.ask': 'Ước tính đang bất định nhất ở đâu?',
        'role.tl': 'Tech lead', 'role.eng': 'Kỹ sư', 'role.fe': 'Kỹ sư frontend', 'role.mob': 'Kỹ sư mobile', 'role.qa': 'Kỹ sư QA', 'role.po': 'Product owner', 'role.ba': 'Business analyst',

        'in.b.done': 'Giai đoạn khởi tạo đã hoàn tất', 'in.b.done.sub': 'Đề xuất và SOW đã được ký, baseline được chốt. Thay đổi phạm vi sau khi ký sẽ đi theo quy trình change request.',
        'in.b.rebase': 'Đã chốt lại baseline', 'in.b.rebase.sub': 'Change request {cr} đã được duyệt và baseline được chốt lại. Scaffolding và Phát triển tiếp tục chạy trên baseline mới.',
        'in.b.reopen': 'Đang xử lý thay đổi phạm vi', 'in.b.reopen.sub': '{cr} đã mở lại giai đoạn khởi tạo. Baseline đã ký vẫn có hiệu lực cho đến khi các tài liệu cập nhật được duyệt lại.',
        'in.b.reopen_btn': 'Mở lại thay đổi phạm vi', 'in.b.discard': 'Huỷ change request', 'in.b.view_sow': 'Xem SOW', 'in.b.to_gate': 'Tới cổng chuyển giai đoạn',
        'in.f.completed': 'Hoàn tất', 'in.f.contract': 'Hợp đồng', 'in.f.baseline': 'Baseline', 'in.f.crs': 'Change request', 'in.f.duration': 'Thời gian', 'in.f.meetings': 'Cuộc họp', 'in.f.reqs': 'Yêu cầu',
        'in.f.duration.v': '{n} ngày', 'in.f.crs.v': 'đã áp dụng {n}', 'in.f.crs.v2': 'đã áp dụng {n} · 1 đang mở', 'in.f.signoff': 'Ký duyệt', 'in.f.pending': 'Đang chờ',

        'in.g.p1': 'Soạn câu hỏi cho buổi họp khách hàng tới', 'in.g.p2': 'Tìm lỗ hổng trong yêu cầu', 'in.g.p3': 'Scaffolding cần gì từ giai đoạn này?',

        'in.s1.title': 'Tiến độ giai đoạn', 'in.s1.sub': 'Năm bước từ lần gặp đầu tiên đến khi ký đề xuất. Một bước hoàn thành khi các tài liệu của nó được duyệt.',
        'in.step.1': 'Khám phá', 'in.step.1d': 'Gặp khách hàng, thu thập tài liệu, viết biên bản họp và báo cáo khám phá.',
        'in.step.2': 'Yêu cầu', 'in.step.2d': 'Chuyển đầu vào thành yêu cầu chức năng và phi chức năng.',
        'in.step.3': 'Phạm vi', 'in.step.3d': 'Quyết định điều gì thuộc, ngoài và để sau. Ghi nhận giả định và rủi ro.',
        'in.step.4': 'Ước tính', 'in.step.4d': 'Ước lượng công sức, đội ngũ và thời gian cho phạm vi đã chốt.',
        'in.step.5': 'Đề xuất & ký SOW', 'in.step.5d': 'Đóng gói đề xuất thương mại và ký SOW.',
        'in.st.done': 'Xong', 'in.st.current': 'Đang làm', 'in.st.review': 'Chờ duyệt', 'in.st.todo': 'Chưa bắt đầu', 'in.st.stale': 'Cần cập nhật',
        'in.as.draft': 'Bản nháp', 'in.as.review': 'Chờ duyệt', 'in.as.approved': 'Đã duyệt',

        'in.s2.title': 'Cuộc họp & đầu vào từ khách hàng', 'in.s2.sub': '{m} cuộc họp · {f} file lưu tại {dir}',
        'in.upload': 'Tải lên transcript', 'in.addnotes': 'Thêm biên bản họp', 'in.extract': 'Nhờ Trợ lý phân tích nguồn',
        'in.m.keypoints': 'Điểm chính', 'in.m.pending': 'Đã tải transcript — chưa trích xuất insight.', 'in.m.extract_one': 'Trích xuất insight',
        'in.m.more': 'Xem các cuộc họp trước đó ({n})', 'in.m.less': 'Thu gọn', 'in.m.min': '{n} phút', 'in.m.online': 'Trực tuyến', 'in.m.open': 'Đang mở {f}…',
        'in.mt.kickoff': 'Khởi động', 'in.mt.workshop': 'Workshop', 'in.mt.interview': 'Phỏng vấn', 'in.mt.review': 'Rà soát', 'in.mt.signoff': 'Ký duyệt', 'in.mt.change': 'Họp thay đổi', 'in.mt.other': 'Cuộc họp',
        'in.pt.pain': 'Vấn đề', 'in.pt.decision': 'Quyết định', 'in.pt.constraint': 'Ràng buộc', 'in.pt.action': 'Việc cần làm', 'in.pt.req': 'Yêu cầu', 'in.pt.assumption': 'Giả định',
        'in.role.sponsor': 'Bảo trợ phía khách', 'in.role.finance': 'Trưởng vận hành tài chính', 'in.role.compliance': 'Chuyên viên tuân thủ', 'in.role.kms': 'Đội KMS', 'in.role.po': 'Product owner',
        'in.fk.audio': 'Bản ghi âm', 'in.fk.transcript': 'Transcript', 'in.fk.notes': 'Biên bản', 'in.fk.doc': 'Tài liệu', 'in.fk.sheet': 'Bảng tính',

        'in.s3.title': 'Câu hỏi mở & làm rõ', 'in.s3.sub': 'Mỗi câu hỏi liên kết với cuộc họp nguồn và, khi đã trả lời, với một yêu cầu.',
        'in.q.all': 'Tất cả', 'in.q.open': 'Đang mở', 'in.q.answered': 'Đã trả lời', 'in.q.assumption': 'Giả định',
        'in.q.add': 'Thêm câu hỏi', 'in.q.answer': 'Trả lời', 'in.q.assume': 'Giả định', 'in.q.edit': 'Sửa', 'in.q.blocking': 'Chặn ký duyệt', 'in.q.answer_lbl': 'Trả lời', 'in.q.assume_lbl': 'Giả định', 'in.q.from': 'Từ',
        'in.q.none': 'Không có câu hỏi nào trong bộ lọc này.', 'in.q.waiting': 'Đang chờ khách hàng',
        'in.q.m.add': 'Thêm câu hỏi', 'in.q.m.edit': 'Trả lời câu hỏi', 'in.q.m.q': 'Câu hỏi', 'in.q.m.src': 'Nguồn', 'in.q.m.req': 'Yêu cầu liên quan', 'in.q.m.none': 'Không có',
        'in.q.m.ans': 'Câu trả lời hoặc giả định', 'in.q.m.status': 'Kết quả xử lý', 'in.q.m.block': 'Câu hỏi này chặn ký duyệt', 'in.q.m.other': 'Nguồn khác', 'in.q.m.ph': 'Ghi lại câu trả lời bạn nhận được từ khách hàng…', 'in.q.m.qph': 'Chúng ta còn cần làm rõ điều gì?',
        'in.q.m.st.open': 'Giữ mở', 'in.q.m.st.answered': 'Khách hàng đã trả lời', 'in.q.m.st.assumption': 'Chấp nhận như giả định',
        'in.q.t.added': 'Đã thêm câu hỏi {id}', 'in.q.t.saved': 'Đã cập nhật {id}',

        'in.s4.title': 'Tổng quan yêu cầu', 'in.s4.sub': 'Từ BRD v{v} · {n} yêu cầu',
        'in.open_brd': 'Mở BRD v{v}', 'in.gaps': 'Tìm lỗ hổng',
        'in.r.by_type': 'Theo loại', 'in.r.fr': 'Chức năng', 'in.r.nfr': 'Phi chức năng', 'in.r.by_pri': 'Theo độ ưu tiên', 'in.r.cov': 'Độ phủ', 'in.r.top': 'Yêu cầu phi chức năng chính',
        'in.p.must': 'Must', 'in.p.should': 'Should', 'in.p.could': 'Could',
        'in.r.c.src': 'Có nguồn truy vết', 'in.r.c.scope': 'Yêu cầu chức năng đã có quyết định phạm vi', 'in.r.c.est': 'Đã có trong ước tính', 'in.r.c.q': 'Yêu cầu còn câu hỏi mở',

        'in.s5.title': 'Quyết định phạm vi', 'in.s5.sub': 'Kéo thả giữa các danh sách, hoặc dùng menu trên từng mục.',
        'in.open_scope': 'Mở tài liệu phạm vi',
        'in.sc.in': 'Trong phạm vi', 'in.sc.in.d': 'Bàn giao ở release 1', 'in.sc.later': 'Để sau', 'in.sc.later.d': 'Release 2 trở đi', 'in.sc.out': 'Ngoài phạm vi', 'in.sc.out.d': 'Không thuộc hợp đồng này',
        'in.sc.add': 'Thêm mục…', 'in.sc.empty': 'Thả mục vào đây', 'in.sc.move': 'Chuyển tới', 'in.sc.moved': 'Đã chuyển sang "{to}"', 'in.sc.added': 'Đã thêm vào "{to}"', 'in.sc.remove': 'Xoá',
        'in.as.title': 'Giả định', 'in.as.add': 'Thêm giả định…', 'in.as.validated': 'Đã xác nhận', 'in.as.tovalidate': 'Cần xác nhận',
        'in.rk.title': 'Rủi ro', 'in.rk.add': 'Thêm rủi ro…', 'in.rk.high': 'Cao', 'in.rk.med': 'Trung bình', 'in.rk.low': 'Thấp', 'in.rk.mit': 'Giảm thiểu',

        'in.open_artifacts': 'Mở danh sách tài liệu',
        'in.a.meeting': 'Biên bản họp', 'in.a.meeting.d': 'Biên bản có cấu trúc của mọi cuộc họp khách hàng',
        'in.a.brd': 'Tài liệu yêu cầu nghiệp vụ', 'in.a.brd.d': 'Mục tiêu, các bên liên quan, FR và NFR',
        'in.a.scope': 'Định nghĩa phạm vi', 'in.a.scope.d': 'Trong, ngoài, để sau, giả định và rủi ro',
        'in.a.est': 'Ước tính công sức', 'in.a.est.d': 'Giờ công, đội ngũ và sprint cho phạm vi đã chốt',
        'in.a.sow': 'SOW / Đề xuất', 'in.a.sow.d': 'Đề xuất thương mại và SOW đã ký',
        'in.a.gen': 'Tạo bằng AI', 'in.a.upd': 'Cập nhật bằng AI', 'in.a.export': 'Xuất', 'in.a.open': 'Mở',
        'in.sn.meeting': 'Biên bản', 'in.sn.brd': 'BRD', 'in.sn.scope': 'Phạm vi', 'in.sn.est': 'Ước tính', 'in.sn.sow': 'SOW',
        'in.a.src.meeting': 'Họp khởi động, workshop, phỏng vấn', 'in.a.src.brd': 'Biên bản họp, RFP, các câu hỏi làm rõ', 'in.a.src.scope': 'BRD, workshop MoSCoW', 'in.a.src.est': 'Phạm vi, dự báo khối lượng', 'in.a.src.sow': 'Phạm vi, ước tính, RFP',
        'in.gen.title': 'Cập nhật bằng AI', 'in.gen.sub': 'Trợ lý soạn phiên bản mới của {name} và giữ lại phiên bản cũ trong lịch sử.',
        'in.gen.s1': 'Đọc {n} nguồn và các câu hỏi đã làm rõ', 'in.gen.s2': 'Soạn các mục', 'in.gen.s3': 'Đối chiếu với các tài liệu liên quan', 'in.gen.s4': 'Lưu vào {path}',
        'in.cli.line': 'Claude Code · profile {home}',
        'in.t.generated': 'Đã soạn {name} v{v} — hãy xem lại và duyệt', 'in.t.exported': 'Đã xuất {f} vào {dir}', 'in.t.exported_all': 'Đã xuất {n} tài liệu dạng {fmt} vào {dir}',
        'in.exp.pkg.docx': 'Bộ hồ sơ khách hàng (DOCX)', 'in.exp.pkg.pdf': 'Bộ hồ sơ khách hàng (PDF)', 'in.exp.pkg.md': 'Gói Markdown', 'in.exp.pkg.pptx': 'Slide tóm tắt (PPTX)',

        'in.s7.title': 'Phê duyệt cổng chuyển giai đoạn', 'in.s7.sub': 'Danh sách kiểm tra mà Trợ lý xác minh trước khi bắt đầu Scaffolding.',
        'in.gate.title': 'Chốt phạm vi → bắt đầu Scaffolding',
        'in.gate.sub': 'Chốt baseline và bàn giao cho giai đoạn Scaffolding.',
        'in.gate.done_sub': 'Baseline được chốt ngày {d}. Scaffolding đang dùng làm đầu vào.',
        'in.gate.cta': 'Chốt phạm vi → bắt đầu Scaffolding', 'in.gate.cta_done': 'Mở Scaffolding',
        'in.gate.blocked': 'Cổng đang bị chặn bởi {n} mục:',
        'in.gate.passes': 'Bàn giao cho Scaffolding',
        'in.gate.in1': 'BRD, phạm vi và NFR', 'in.gate.in2': 'Giả định và rủi ro', 'in.gate.in3': 'SOW đã ký và ước tính',
        'in.gk.notes': 'Biên bản khám phá đã được duyệt', 'in.gk.brd': 'BRD đã được duyệt', 'in.gk.scope': 'Định nghĩa phạm vi đã được duyệt', 'in.gk.est': 'Ước tính đã được duyệt', 'in.gk.sow': 'SOW / đề xuất đã được ký duyệt',
        'in.gk.q_blocking': 'Không còn câu hỏi làm rõ nào chặn', 'in.gk.q_open': 'Các câu hỏi mở đã được giải quyết hoặc chấp nhận giả định',
        'in.gk.q_blocking.fail': 'Còn {n} câu hỏi chặn chưa đóng', 'in.gk.q_open.warn': 'Còn {n} câu hỏi không chặn — được ghi nhận như rủi ro',
        'in.gk.scope_n': '{a} trong phạm vi · {b} để sau · {c} ngoài phạm vi', 'in.gk.ver': 'v{v}', 'in.gk.not_yet': 'Trạng thái: {s}',
        'in.fin.title': 'Chốt phạm vi', 'in.fin.body': 'Thao tác này chốt BRD v{brd}, định nghĩa phạm vi v{scope} và SOW v{sow} làm baseline của dự án, đồng thời mở giai đoạn Scaffolding.', 'in.fin.ok': 'Chốt và tiếp tục',
        'in.t.finalized': 'Đã chốt baseline — đang mở Scaffolding',

        'in.reopen.title': 'Mở lại thay đổi phạm vi', 'in.reopen.name': 'Tiêu đề change request', 'in.reopen.reason': 'Lý do', 'in.reopen.reason_ph': 'Khách hàng yêu cầu gì, và vì sao điều đó làm thay đổi baseline?',
        'in.reopen.imp': 'Tài liệu cần xem lại', 'in.reopen.warn': 'Dự án đã ở giai đoạn Phát triển. Bảng công việc vẫn chạy trên baseline đã ký; thay đổi này được theo dõi như một change request.', 'in.reopen.ok': 'Mở lại thay đổi phạm vi',
        'in.reopen.q': 'Ảnh hưởng của {cr} lên ước tính và SOW đã ký là gì?', 'in.t.reopened': 'Đã mở {cr} — tạo bản nháp BRD v{v}', 'in.t.discarded': 'Đã huỷ change request — khôi phục baseline',

        'in.up.title': 'Tải lên transcript hoặc bản ghi', 'in.up.meeting': 'Cuộc họp', 'in.up.new': 'Cuộc họp mới…', 'in.up.mtitle': 'Tên cuộc họp', 'in.up.mtitle_ph': 'vd. Họp định kỳ với Lotus',
        'in.up.drop': 'Thả file vào đây hoặc bấm để chọn', 'in.up.formats': 'VTT, SRT, TXT, DOCX, PDF, M4A, MP3, MP4 — âm thanh được CLI đã kết nối chuyển thành văn bản ngay trên máy',
        'in.up.auto': 'Trích xuất insight sau khi tải lên', 'in.up.path': 'Lưu tại {dir}', 'in.up.need': 'Hãy chọn ít nhất một file.', 'in.up.ok': 'Tải lên', 'in.up.t': 'Đã thêm {n} file vào "{m}"', 'in.up.untitled': 'Cuộc họp chưa đặt tên',
        'in.nt.title': 'Thêm biên bản họp', 'in.nt.mtitle': 'Tiêu đề', 'in.nt.date': 'Ngày', 'in.nt.type': 'Loại', 'in.nt.attendees': 'Người tham dự (vai trò)', 'in.nt.body': 'Nội dung', 'in.nt.ph': 'Dán hoặc nhập biên bản. Hỗ trợ Markdown.', 'in.nt.ok': 'Lưu biên bản', 'in.nt.need': 'Hãy nhập tiêu đề và nội dung.', 'in.nt.t': 'Đã lưu biên bản họp vào {dir}',
        'in.x.title': 'Đang trích xuất insight', 'in.x.sub': 'Trợ lý đọc transcript, biên bản và tài liệu khách hàng mới, trích phát hiện kèm trích dẫn và đối chiếu với những gì đã biết.',
        'in.x.s1': 'Đọc {n} nguồn mới: transcript, biên bản và tài liệu', 'in.x.s2': 'Nhận diện quyết định, vấn đề và ràng buộc', 'in.x.s3': 'Đối chiếu với {v}', 'in.x.s4': 'Soạn các câu hỏi tiếp theo',
        'in.x.none': 'Mọi nguồn đều đã được phân tích.',
        'in.x.res.title': 'Insight đã sẵn sàng', 'in.x.res.sub': 'Các phát hiện đã được thêm kèm trích dẫn nguồn. Mâu thuẫn với các nguồn trước đã thành câu hỏi làm rõ.', 'in.x.res.pts': 'Phát hiện', 'in.x.res.req': 'Ứng viên yêu cầu', 'in.x.res.q': 'Câu hỏi gợi ý', 'in.x.res.review': 'Xem câu hỏi',
        'in.x.gen1': 'Phát hiện các việc cần làm tiếp — xem trong transcript.', 'in.x.gen2': 'Có 1 ứng viên yêu cầu được đánh dấu cho BRD.',

        'in.ctx.sources': '{n} nguồn', 'in.ctx.meet': '{n} cuộc họp',
        'in.sg1': 'Soạn câu hỏi cho buổi họp khách hàng tới', 'in.sg2': 'Tìm lỗ hổng trong yêu cầu', 'in.sg3': 'Tóm tắt cuộc họp gần nhất',
        'in.r.needs': '<p>Cho giai đoạn Scaffolding, mình bàn giao:</p><ul><li><b>BRD v{v}</b> với FR và NFR làm đầu vào cho giải pháp kỹ thuật</li><li><b>Ranh giới phạm vi</b> để định cỡ repository và hạ tầng</li><li><b>Giả định và rủi ro</b> để chuyển thành ADR</li></ul><p>Còn tồn: {n} câu hỏi không chặn.</p>',
        'in.r.ms': '<p><b>{id} · {name}</b> đang rủi ro nhất: dự báo {fc} so với baseline {d}.</p><p>{why}</p><p>Mình đề xuất xác nhận tiêu chí nghiệm thu với khách hàng ngay, và dời một hạng mục không quan trọng sang mốc sau nếu độ trễ tăng.</p>',
        'in.r.ms_ok': '<p>Hiện chưa có mốc nào rủi ro. Mốc tiếp theo là <b>{id} · {name}</b> vào {d} ({n} giờ theo kế hoạch).</p><p>Hãy theo dõi tiêu chí nghiệm thu: {acc}</p>',
        'in.r.ms_none': '<p>Chưa có mốc bàn giao nào. Khi phạm vi được duyệt và công sức đã được ước tính, mình có thể đề xuất các mốc với ngày, sprint và tiêu chí nghiệm thu.</p>',
        'in.r.est': '<p>Phần công sức lớn nhất là <b>{area}</b> ({h} giờ, {pct}% tổng), và đây cũng là chỗ bất định nhất. Khoảng ước tính từ {low} đến {high} giờ, tức kịch bản bi quan cao hơn {up}% so với khả năng cao nhất.</p><p>Trả lời các câu hỏi làm rõ liên quan đến hạng mục này sẽ thu hẹp khoảng ước tính nhiều nhất.</p>',
        'in.r.est_none': '<p>Chưa có ước tính. Khi định nghĩa phạm vi được duyệt, mình có thể định cỡ công sức theo hạng mục, đề xuất đội ngũ và khoảng tin cậy.</p>',
        'in.r.default': '<p>Đánh giá của mình về giai đoạn khởi tạo hiện tại: baseline BRD v{v}, còn {n} câu hỏi mở. Bạn muốn đào sâu phần nào?</p>',
      }
    });

    /* ------------------------------------------------------------ helpers */
    const $ = id => document.getElementById(id);
    const t = (k, v) => PC.t(k, v);
    const esc = PC.esc;
    const P = PC.project();
    const DIR = P.dir;
    const CLIENT = P.client;
    const PNAME = P.name.split(' — ')[0];
    const TODAY = '2026-11-23';
    const tx = o => (o && typeof o === 'object') ? (o[PC.lang] || o.en) : o;
    const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    function fd(iso) { const [y, m, d] = iso.split('-').map(Number); return PC.lang === 'vi' ? d + ' thg ' + m + ', ' + y : d + ' ' + MON[m - 1] + ' ' + y; }
    function fdShort(iso) { const [, m, d] = iso.split('-').map(Number); return PC.lang === 'vi' ? d + ' thg ' + m : d + ' ' + MON[m - 1]; }
    function dm(iso) { const [, m, d] = iso.split('-').map(Number); return { d, m: PC.lang === 'vi' ? 'Thg ' + m : MON[m - 1] }; }
    const rqChip = id => `<span class="rq">${esc(id)}</span>`;
    const dirTxt = (sub) => esc(DIR + '\\' + sub);

    const pad2 = n => String(n).padStart(2, '0');
    const MT = { kickoff: ['flag', 'badge-brand'], workshop: ['presentation', 'badge-purple'], interview: ['messages-square', 'badge-teal'], review: ['clipboard-check', 'badge-warning'], signoff: ['file-signature', 'badge-success'], change: ['git-pull-request-arrow', 'badge-magenta'], other: ['users', ''] };
    const PT = { pain: 'badge-danger', decision: 'badge-success', constraint: 'badge-warning', action: 'badge-brand', req: 'badge-purple', assumption: 'badge-teal' };
    const FK = { audio: 'audio-lines', transcript: 'captions', notes: 'notebook-pen', doc: 'file-text', sheet: 'sheet' };
    /* steps and the project's step setup (instructions + artifacts with optional template files)
       live in assets/workflow.js and are edited in Project settings → Initial phase. */
    const WF = PC.workflow;
    const STEPS = WF.STEPS;
    const CFG = WF.get(P.id);
    const saveCfg = () => WF.save(P.id, CFG);
    const BSL = String.fromCharCode(92);
    const DEF_IDS = { meeting: 'meeting-notes', findings: 'findings-register', disc: 'discovery-report', brd: 'brd', nfr: 'nfr-catalogue', scope: 'scope', risk: 'risk-register', est: 'estimation', plan: 'milestone-plan', sow: 'sow', proposal: 'proposal' };
    const DK = { rfp: ['file-text'], process: ['workflow'], policy: ['scale'], data: ['sheet'], spec: ['file-code-2'], image: ['image'] };
    const DATA = PC.data.initial;
    const NS = DATA.blankArtifact;
    /* ------------------------------------------------------------- state */
    const D = DATA.datasets[P.id];
    const PL = DATA.plans[P.id];
    const IS = (P.state && P.state.initial) || {};
    const IDS = Object.assign({}, DEF_IDS, D.ids);
    const idOf = k => IDS[k] || k;
    /* every artifact of a step counts toward the step; there are no roles, dependencies or locks */
    const mkArt = (c, step) => ({ id: idOf(c.id), k: c.id, step, icon: WF.artIcon(c), req: true, primary: false, deps: [], cfg: c });
    const ARTS = [];
    STEPS.forEach((s, i) => CFG.steps[s].arts.forEach(c => ARTS.push(mkArt(c, i))));
    const REQS = D.reqs, NFRS = D.nfrs, ROLES = D.roles;
    const clone = o => JSON.parse(JSON.stringify(o));
    const S = {
      finalized: PC.phaseStatus('initial') === 'done', finalDate: IS.completedOn || null,
      rebaselined: false, reopened: false, cr: null, snap: null,
      tab: 'overview', qFilter: 'all', showAllMeet: false, openPts: new Set(),
      dview: 'meetings', ff: { src: 'all', type: 'all', only: '' }, fseq: 0, openDocs: new Set(),
      ms: clone(PL.ms), docs: clone(DATA.docs[P.id] || []),
      art: {}, q: clone(D.q), meet: clone(D.meet), sc: clone(D.sc), asm: clone(D.asm), risk: clone(D.risk),
      crs: D.crs,
    };
    /* sample projects: artifacts they started with carry their history; anything the user adds starts fresh.
       The five starter artifacts always keep a state, because other tabs read it even when the user removed one. */
    const INHERIT = { disc: 'meeting', nfr: 'brd', risk: 'scope', plan: 'est', proposal: 'sow' };
    const SEEDED = WF.seedIds(P.id);
    const seedState = k => { const v = D.arts[k] || D.arts[INHERIT[k]] || NS; return { st: v.st, v: v.v, date: v.date, stale: false }; };
    ARTS.forEach(a => { S.art[a.id] = SEEDED.has(a.k) ? seedState(a.k) : Object.assign({ stale: false }, NS); });
    Object.keys(WF.SEED).forEach(k => { if (!S.art[idOf(k)]) S.art[idOf(k)] = seedState(k); });
    S.meet.forEach(m => (m.pts || []).forEach(x => { if (x.ok == null) x.ok = true; }));
    S.docs.forEach(d => (d.f || []).forEach(x => { if (x.ok == null) x.ok = true; }));
    (function () { const m = S.meet.find(x => x.pts); if (m) S.openPts.add(m.id); })();
    const artById = id => ARTS.find(a => a.id === id);
    const artName = a => WF.artName(a.cfg);
    const artShort = artName;
    const stepGoal = i => t('in.step.' + (i + 1) + 'd');
    const slug = a => a.id;

    /* ----------------------------------------------------- derived values */
    const isOk = a => S.art[a.id].st === 'approved' && !S.art[a.id].stale;
    const reqArts = () => ARTS.slice().sort((x, y) => x.step - y.step);
    const stepArts = i => ARTS.filter(a => a.step === i);
    const unlocked = () => true;
    /* a new version of an artifact makes the approved artifacts of later steps outdated */
    const stepOfId = id => { const a = artById(id); if (a) return a.step; const k = Object.keys(WF.SEED).find(x => idOf(x) === id); return k ? STEPS.indexOf(WF.SEED[k].step) : STEPS.length; };
    const dependents = id => ARTS.filter(a => a.step > stepOfId(id));
    function markStale(id) { let n = 0; dependents(id).forEach(a => { const s = S.art[a.id]; if (s.st !== 'not_started' && !s.stale) { s.stale = true; n++; } }); return n; }
    function stepStatus(i) {
      const all = stepArts(i), req = all, p = all[0];
      if (!all.length) return i === 0 || stepStatus(i - 1) === 'done' ? 'done' : 'todo';
      if (req.every(isOk)) return 'done';
      if (req.some(a => S.art[a.id].stale)) return 'stale';
      if (p && S.art[p.id].st === 'review') return 'review';
      if (IS.steps && IS.steps[STEPS[i]] === 'in_progress') return 'current';
      return all.some(a => S.art[a.id].st !== 'not_started') || i === 0 || ['done', 'review'].includes(stepStatus(i - 1)) ? 'current' : 'todo';
    }
    const approvedCount = () => reqArts().filter(isOk).length;
    const pctDone = () => {
      const r = reqArts(); if (!r.length) return S.finalized ? 100 : 0;
      const calc = Math.round(r.reduce((n, a) => n + (S.art[a.id].stale ? .5 : ({ approved: 1, review: .6, draft: .3, not_started: 0 }[S.art[a.id].st] || 0)), 0) / r.length * 100);
      return S.finalized ? 100 : Math.max((P.progress && P.progress.initial) || 0, calc);
    };
    const qCount = st => S.q.filter(q => q.st === st).length;
    const blockingOpen = () => S.q.filter(q => q.st === 'open' && q.blocking).length;
    const nonBlockingOpen = () => S.q.filter(q => q.st === 'open' && !q.blocking).length;
    const nextStepName = () => { const i = STEPS.findIndex((k, n) => stepStatus(n) !== 'done'); return t('in.step.' + ((i < 0 ? 4 : i) + 1)); };
    const filesCount = () => S.meet.reduce((n, m) => n + m.files.length, 0);
    const srcCount = () => filesCount() + S.docs.length;
    const brdV = () => S.art.brd.v;
    const brdLabel = () => S.art.brd.st === 'not_started' ? t('in.a.brd') : 'BRD v' + S.art.brd.v;
    const recommended = () => { const a = reqArts().find(x => S.art[x.id].st === 'not_started'); return a ? a.id : null; };

    /* ------------------------------------------------ discovery: sources & findings */
    const pendingSources = () => S.meet.filter(m => !m.pts).length + S.docs.filter(d => !d.an).length;
    function allFindings() {
      const out = [];
      S.meet.slice().reverse().forEach(m => (m.pts || []).forEach(f => out.push({ f, src: 'meet', label: tx(m.title), date: m.date, icon: 'calendar-days' })));
      S.docs.forEach(d => (d.f || []).forEach(f => out.push({ f, src: 'doc', label: d.n, date: d.date, icon: DK[d.k][0] })));
      out.forEach(x => { if (!x.f.id) x.f.id = 'F-' + pad2(++S.fseq); });
      return out;
    }
    const toReview = () => allFindings().filter(x => !x.f.ok).length;
    const cfNoQ = () => allFindings().filter(x => x.f.cf && !x.f.cf.q).length;
    const discChecks = () => {
      const p = pendingSources(), r = toReview(), c = cfNoQ(), d = artById(IDS.disc);
      return [
        { k: p ? 'fail' : 'ok', block: !!p, label: t('in.d.c1'), detail: p ? t('in.d.c1.n', { n: p }) : '', reason: t('in.d.c1.n', { n: p }) },
        { k: r ? 'warn' : 'ok', block: false, label: t('in.d.c2'), detail: r ? t('in.d.c2.n', { n: r }) : '' },
        { k: c ? 'fail' : 'ok', block: !!c, label: t('in.d.c3'), detail: c ? t('in.d.c3.n', { n: c }) : '', reason: t('in.d.c3.n', { n: c }) },
        { k: d && isOk(d) ? 'ok' : 'todo', block: false, label: t('in.d.c4'), detail: '' },
      ];
    };
    const gateChecks = () => {
      const ck = [];
      reqArts().forEach(a => {
        const s = S.art[a.id], ok = isOk(a);
        const stTxt = s.stale ? t('in.st.stale') : t('in.as.' + s.st);
        const k = ok ? 'ok' : s.stale ? 'fail' : s.st === 'review' ? 'warn' : 'todo';
        let detail;
        if (ok) { const u = S.sc.und.length; detail = a.k === 'scope' ? t(u ? 'in.gk.scope_nu' : 'in.gk.scope_n', { a: S.sc.in.length, b: S.sc.later.length, c: S.sc.out.length, u }) : 'v' + s.v + ' · ' + fd(s.date); }
        else detail = t('in.gk.not_yet', { s: stTxt });
        ck.push({ k, block: !ok, label: t('in.gk.art', { name: artName(a) }), detail, reason: t('in.gk.reason', { name: artName(a), s: stTxt }), link: PC.href('artifacts/' + a.id) });
      });
      discChecks().slice(0, 3).forEach(c => ck.push(Object.assign({ go: 's-disc' }, c)));
      if (S.sc.und.length) { const m = t('in.gk.und', { n: S.sc.und.length }); ck.push({ k: 'fail', block: true, label: t('in.gk.scope_dec'), detail: m, reason: m, go: 's-scope' }); }
      const b = blockingOpen(), o = nonBlockingOpen();
      if (!S.q.length) {
        ck.push({ k: 'todo', block: false, label: t('in.gk.q_blocking'), detail: t('in.gk.q_none'), go: 's-q' });
        ck.push({ k: 'todo', block: false, label: t('in.gk.q_open'), detail: '', go: 's-q' });
      } else {
        ck.push({ k: b ? 'fail' : 'ok', block: !!b, label: t('in.gk.q_blocking'), detail: b ? t('in.gk.q_blocking.fail', { n: b }) : '', reason: t('in.gk.q_blocking.fail', { n: b }), go: 's-q' });
        ck.push({ k: o ? 'warn' : 'ok', block: false, label: t('in.gk.q_open'), detail: o ? t('in.gk.q_open.warn', { n: o }) : '', go: 's-q' });
      }
      return ck;
    };

    /* -------------------------------------------------------------- render */
    function renderSubtitle() { $('subtitle').textContent = t('in.sub', { client: CLIENT }); }
    /* ---------------------------------------------------------------- tabs */
    const TABS = [['overview', 'layout-dashboard'], ['discovery', 'compass'], ['clarifications', 'message-circle-question'], ['requirements', 'list-checks'], ['milestones', 'milestone'], ['estimation', 'calculator']];
    const fmtN = n => Number(n).toLocaleString(PC.lang === 'vi' ? 'vi-VN' : 'en-US');
    const kH = n => n >= 1000 ? (Math.round(n / 100) / 10).toLocaleString(PC.lang === 'vi' ? 'vi-VN' : 'en-US') + 'k h' : n + ' h';
    const daysBetween = (a, b) => Math.round((new Date(a) - new Date(b)) / 864e5);
    function tabCount(id) {
      if (id === 'overview') return [pctDone() + '%', pctDone() === 100 ? 'is-ok' : ''];
      if (id === 'discovery') return [S.meet.length + S.docs.length, pendingSources() || cfNoQ() ? 'is-danger' : toReview() ? 'is-warn' : ''];
      if (id === 'clarifications') { const o = qCount('open'); return S.q.length ? [o, blockingOpen() ? 'is-danger' : o ? 'is-warn' : 'is-ok'] : null; }
      if (id === 'requirements') return REQS.length ? [REQS.length, S.sc.und.length ? 'is-warn' : ''] : null;
      if (id === 'milestones') return S.ms.length ? [S.ms.length, S.ms.some(m => m.st === 'at_risk') ? 'is-warn' : ''] : null;
      if (id === 'estimation') return PL.est ? [(PL.est.rom ? '~' : '') + kH(PL.est.likely), ''] : null;
    }
    function renderNav() {
      $('phTabs').innerHTML = TABS.map(([id, ic]) => {
        const c = tabCount(id);
        return `<button class="tab ${S.tab === id ? 'is-active' : ''}" role="tab" aria-selected="${S.tab === id}" data-tab="${id}"><i data-lucide="${ic}" class="icon-sm"></i>${t('in.tab.' + id)}${c ? `<span class="count ${c[1]}">${esc(String(c[0]))}</span>` : ''}</button>`;
      }).join('');
      document.querySelectorAll('.tab-panel').forEach(p => { p.hidden = p.dataset.panel !== S.tab; });
      PC.refresh($('phTabs'));
      const act = $('phTabs').querySelector('.is-active'), bar = $('phTabs');
      if (act && (act.offsetLeft < bar.scrollLeft || act.offsetLeft + act.offsetWidth > bar.scrollLeft + bar.clientWidth)) bar.scrollLeft = act.offsetLeft - 16;
    }
    const tabOfSub = sub => { const id = sub === 'meetings' ? 'discovery' : sub; return TABS.some(x => x[0] === id) ? id : 'overview'; };
    function showTab(id, opts) {
      id = tabOfSub(id);
      const changed = S.tab !== id;
      S.tab = id; renderNav();
      if (changed && !(opts && opts.keepScroll)) { const c = document.querySelector('.canvas'); if (c) c.scrollTop = 0; }
    }
    function setTab(id, opts) { showTab(id, opts); PC.setSub(S.tab); }
    const openTab = id => PC.go('initial/' + id + (PC.route.query ? '?' + PC.route.query : ''));
    S.tab = tabOfSub(route.sub);

    /* ---------------------------------------------------------- milestones */
    const MS_IC = { done: 'check', current: null, planned: null, at_risk: 'triangle-alert', draft: null };
    const MS_BD = { done: 'badge-success', current: 'badge-brand', planned: '', at_risk: 'badge-warning', draft: 'badge-purple' };
    function renderMilestones() {
      const ms = S.ms, sow = S.art[IDS.sow];
      const draft = ms.length && ms.every(m => m.st === 'draft');
      $('msActs').innerHTML = ms.length
        ? `<button class="btn btn-ai btn-sm" data-act="g" data-g="ms"><i data-lucide="sparkles"></i>${t('in.ms.regen')}</button>${sow.st === 'not_started' ? '' : `<a class="btn btn-soft btn-sm" href="#/artifacts/${IDS.sow}"><i data-lucide="file-signature"></i>${t('in.ms.open_sow')}</a>`}`
        : '';
      if (!ms.length) {
        $('msSub').textContent = t('in.ms.sub0');
        const can = S.art[IDS.scope].st === 'approved';
        $('msBody').innerHTML = `<div class="card"><div class="empty is-compact"><div class="empty-icon"><i data-lucide="milestone"></i></div><div><div class="h5">${t('in.ms.empty.t')}</div><p class="text-sm text-muted" style="max-width:480px;margin:4px auto 0">${t('in.ms.empty.d')}</p></div>
          <div class="row gap-2 wrap" style="justify-content:center"><button class="btn btn-ai" data-act="g" data-g="ms" ${can ? '' : 'disabled'}><i data-lucide="sparkles"></i>${t('in.ms.gen')}</button></div>
          ${can ? '' : `<div class="text-xs text-subtle"><i data-lucide="lock" class="icon-sm" style="vertical-align:-3px"></i> ${t('in.a.locked', { name: t('in.a.scope') })}</div>`}</div></div>`;
        PC.refresh($('msActs')); PC.refresh($('msBody')); return;
      }
      const src = draft ? t('in.a.scope') + ' v' + S.art[IDS.scope].v : 'SOW v' + sow.v;
      $('msSub').textContent = t(draft ? 'in.ms.sub_draft' : 'in.ms.sub', { n: ms.length, src });
      const due = m => m.fc || m.date;
      const done = ms.filter(m => m.st === 'done').length;
      const risk = ms.filter(m => m.st === 'at_risk');
      const next = ms.find(m => m.st !== 'done');
      const last = ms[ms.length - 1];
      const rel = d => { const n = daysBetween(d, TODAY); return n >= 0 ? t('in.ms.k.in', { n }) : t('in.ms.k.ago', { n: -n }); };
      const kpi = (label, val, small) => `<div class="kpi"><span class="stat-label">${label}</span><div class="stat-value">${val}</div>${small ? `<small>${small}</small>` : ''}</div>`;
      const kpis = `<div class="stat-strip kpis">
        ${kpi(t('in.ms.k.next'), next ? esc(next.id) + ' · ' + fdShort(due(next)) : '—', next ? esc(tx(next.name)) + ' · ' + rel(due(next)) : t('in.ms.k.all_done'))}
        ${kpi(t('in.ms.k.golive'), fd(due(last)), last.fc ? t('in.ms.k.slip', { n: daysBetween(last.fc, last.date) }) : esc(tx(last.name)))}
        ${kpi(t('in.ms.k.done'), done + ' / ' + ms.length, fmtN(ms.filter(m => m.st === 'done').reduce((n, m) => n + m.h, 0)) + ' / ' + t('in.ms.hours', { h: fmtN(ms.reduce((n, m) => n + m.h, 0)) }))}
        ${kpi(t('in.ms.k.risk'), String(risk.length), risk.length ? risk.map(m => m.id + (m.fc ? ' · ' + t('in.ms.k.slip', { n: daysBetween(m.fc, m.date) }) : '')).join(', ') : t('in.ms.k.none'))}
      </div>`;
      const totalH = ms.reduce((n, m) => n + m.h, 0);
      const track = `<div class="ms-track">${ms.map(m => `<i class="is-${m.st}" style="width:${m.h / totalH * 100}%" title="${esc(m.id + ' · ' + tx(m.name))}"></i>`).join('')}</div>
        <div class="ms-track-leg">${ms.map(m => `<span>${esc(m.id)} · ${fdShort(due(m))}</span>`).join('')}</div>`;
      const note = draft ? `<div class="ms-note"><i data-lucide="sparkles"></i><span class="grow">${t('in.ms.draft_note')}</span></div>` : '';
      const rows = ms.map(m => {
        const dot = MS_IC[m.st] ? `<i data-lucide="${MS_IC[m.st]}"></i>` : esc(m.id);
        const sp = m.sp === '0' ? t('in.ms.sprint', { s: 0 }) : m.sp.includes('–') ? t('in.ms.sprints', { s: m.sp }) : t('in.ms.sprint', { s: m.sp });
        const dateHtml = m.fc ? `<s>${fd(m.date)}</s><b>${t('in.ms.forecast')} ${fd(m.fc)}</b>` : m.base ? `<b>${fd(m.date)}</b><s>${t('in.ms.baseline', { d: fd(m.base) })}</s>` : `<b>${fd(m.date)}</b>`;
        return `<div class="ms-row is-${m.st}">
          <div class="ms-rail"><span class="ms-dot">${dot}</span><i></i></div>
          <div style="min-width:0">
            <div class="ms-head"><span class="ms-id">${esc(m.id)}</span><h5>${esc(tx(m.name))}</h5></div>
            <p class="ms-desc">${esc(tx(m.d))}</p>
            <div class="ms-meta"><span><i data-lucide="repeat"></i>${sp}</span><span><i data-lucide="clock-3"></i>${t('in.ms.hours', { h: fmtN(m.h) })}</span></div>
            <div class="ms-scope">${m.del.map(x => `<span>${esc(tx(x))}</span>`).join('')}</div>
            <div class="ms-acc"><b>${t('in.ms.acc')}</b>${esc(tx(m.acc))}</div>
          </div>
          <div class="ms-date">${dateHtml}<span class="badge ${MS_BD[m.st]}">${t('in.ms.st.' + m.st)}</span></div>
        </div>`;
      }).join('');
      $('msBody').innerHTML = note + kpis + track + `<div class="card"><div class="ms-list">${rows}</div></div>`;
      PC.refresh($('msActs')); PC.refresh($('msBody'));
    }

    /* ---------------------------------------------------------- estimation */
    function renderEstimation() {
      const E = PL.est, a = S.art[IDS.est];
      if (!E) {
        $('esSub').textContent = t('in.es.sub0'); $('esActs').innerHTML = '';
        const can = !!artById(IDS.est);
        $('esBody').innerHTML = `<div class="card"><div class="empty is-compact"><div class="empty-icon"><i data-lucide="calculator"></i></div><div><div class="h5">${t('in.es.empty.t')}</div><p class="text-sm text-muted" style="max-width:480px;margin:4px auto 0">${t('in.es.empty.d')}</p></div>
          <div class="row gap-2 wrap" style="justify-content:center"><button class="btn btn-ai" data-act="gen" data-id="${IDS.est}" ${can ? '' : 'disabled'}><i data-lucide="sparkles"></i>${t('in.a.gen')}</button></div>
          ${can ? '' : `<div class="text-xs text-subtle"><i data-lucide="lock" class="icon-sm" style="vertical-align:-3px"></i> ${t('in.a.locked', { name: t('in.a.scope') })}</div>`}</div></div>`;
        PC.refresh($('esBody')); return;
      }
      const rom = !!E.rom && a.st === 'not_started';
      const n = REQS.length;
      $('esSub').textContent = rom ? t('in.es.sub_rom') : t('in.es.sub', { v: a.v, st: (a.stale ? t('in.st.stale') : t('in.as.' + a.st)).toLowerCase(), n: D.cov.est + ' / ' + n });
      $('esActs').innerHTML = rom
        ? `<button class="btn btn-secondary btn-sm" data-act="g" data-g="est"><i data-lucide="sparkles"></i>${t('in.es.ask')}</button><button class="btn btn-ai btn-sm" data-act="gen" data-id="${IDS.est}" ${artById(IDS.est) ? '' : 'disabled'}><i data-lucide="sparkles"></i>${t('in.a.gen')}</button>`
        : `<button class="btn btn-secondary btn-sm" data-act="g" data-g="est"><i data-lucide="scan-search"></i>${t('in.es.ask')}</button><button class="btn btn-ai btn-sm" data-act="gen" data-id="${IDS.est}"><i data-lucide="sparkles"></i>${t('in.a.upd')}</button><a class="btn btn-soft btn-sm" href="#/artifacts/${IDS.est}"><i data-lucide="calculator"></i>${t('in.es.open')}</a>`;
      const total = E.areas.reduce((s, x) => s + x[1], 0);
      const people = E.team.reduce((s, x) => s + x.n, 0);
      const kpi = (label, val, small) => `<div class="kpi"><span class="stat-label">${label}</span><div class="stat-value">${val}</div>${small ? `<small>${small}</small>` : ''}</div>`;
      const kpis = `<div class="stat-strip kpis">
        ${kpi(t('in.es.k.total'), (rom ? '~' : '') + t('in.ms.hours', { h: fmtN(E.likely) }), fmtN(E.low) + ' – ' + t('in.ms.hours', { h: fmtN(E.high) }))}
        ${kpi(t('in.es.k.team'), t('in.es.k.people', { n: people }), E.team.map(r => r.n + ' ' + t('role.' + r.k)).join(' · '))}
        ${kpi(t('in.es.k.dur'), t('in.es.k.sprints', { n: E.sprints }), t('in.es.k.weeks', { n: E.sprints * E.wk }))}
        ${kpi(t('in.es.k.model'), `<span style="font-size:var(--text-md)">${esc(tx(E.model))}</span>`, '')}
      </div>`;
      const note = rom ? `<div class="ms-note"><i data-lucide="sparkles"></i><span class="grow">${t('in.es.rom_note', { v: S.art[IDS.scope].v })}</span></div>` : '';
      const max = Math.max.apply(null, E.areas.map(x => x[1]));
      const areas = `<div class="card"><div class="card-header"><h5>${t('in.es.areas')}</h5><span class="text-xs text-subtle">${t('in.es.hours')} · ${t('in.es.share')}</span></div>
        ${E.areas.map(x => `<div class="ea"><span class="nm">${esc(tx(x[0]))}</span><span class="h">${fmtN(x[1])}</span><span class="pc">${Math.round(x[1] / total * 100)}%</span><div class="bar"><span style="width:${x[1] / max * 100}%"></span></div></div>`).join('')}
        <div class="ea is-total"><span class="nm">${t('in.es.total')}</span><span class="h">${fmtN(total)}</span><span class="pc">100%</span></div></div>`;
      const lo = E.low * 0.85, hi = E.high * 1.05, pos = v => ((v - lo) / (hi - lo) * 100).toFixed(1);
      const range = `<div class="card"><div class="card-header"><div><h5>${t('in.es.range')}</h5><div class="text-xs text-subtle">${t('in.es.range_d')}</div></div></div>
        <div class="rng"><div class="rng-bar"><span class="span" style="left:${pos(E.low)}%;right:${(100 - pos(E.high)).toFixed(1)}%"></span><span class="pin" style="left:${pos(E.likely)}%"></span></div>
          <div class="rng-leg"><span>${t('in.es.low')}<br><b>${fmtN(E.low)} h</b></span><span style="text-align:center">${t('in.es.likely')}<br><b>${fmtN(E.likely)} h</b></span><span style="text-align:right">${t('in.es.high')}<br><b>${fmtN(E.high)} h</b></span></div>
          ${rom ? '' : `<div class="cov" style="margin:var(--space-4) 0 0"><div class="row"><span>${t('in.es.cov')}</span><b>${D.cov.est} / ${n}</b></div><div class="progress ${D.cov.est >= n - 1 ? 'ok' : 'warn'}"><span style="width:${n ? Math.round(D.cov.est / n * 100) : 0}%"></span></div></div>`}
        </div></div>`;
      const RI = { tl: 'crown', eng: 'code-2', fe: 'layout-template', mob: 'smartphone', qa: 'bug', po: 'clipboard-list', ba: 'notebook-pen' };
      const team = `<div class="card"><div class="card-header"><h5>${t('in.es.team')}</h5><span class="badge">${t('in.es.k.people', { n: people })}</span></div>
        ${E.team.map(r => `<div class="tm"><span class="tm-ic"><i data-lucide="${RI[r.k] || 'user'}"></i></span><span>${t('role.' + r.k)}</span><span class="n">× ${r.n}</span></div>`).join('')}
        <div class="tm"><span class="tm-ic is-agent"><i data-lucide="bot"></i></span><span>${t('in.es.agents')}</span><span class="n text-xs text-muted" style="font-weight:var(--weight-medium)">Claude Code · Codex</span></div></div>`;
      const asm = `<div class="card"><div class="card-header"><h5>${t('in.es.asm')}</h5><span class="badge">${E.asm.length}</span></div>
        <ul class="es-list">${E.asm.map(x => `<li><i data-lucide="lightbulb"></i><span>${esc(tx(x))}</span></li>`).join('')}</ul></div>`;
      $('esBody').innerHTML = note + kpis + `<div class="es-grid"><div class="es-col">${areas}${asm}</div><div class="es-col">${range}${team}</div></div>`;
      PC.refresh($('esActs')); PC.refresh($('esBody'));
    }

    function renderBanner() {
      let cls, ic, title, sub, actions, facts;
      const crsN = S.crs;
      const nPend = pendingSources();
      if (S.reopened) {
        cls = 'is-reopen'; ic = 'git-pull-request-arrow'; title = t('in.b.reopen'); sub = t('in.b.reopen.sub', { cr: S.cr.id });
        actions = `<button class="btn btn-secondary btn-sm" data-act="discard"><i data-lucide="undo-2"></i>${t('in.b.discard')}</button><button class="btn btn-primary btn-sm" data-go="s-gate"><i data-lucide="arrow-down"></i>${t('in.b.to_gate')}</button>`;
        facts = [[t('in.f.baseline'), 'BRD v' + D.ver.brd + ' · ' + t('in.a.scope') + ' v' + D.ver.scope + ' · SOW v' + D.ver.sow], [t('in.f.crs'), t('in.f.crs.v2', { n: crsN })], [t('in.f.signoff'), t('in.f.pending')]];
      } else if (S.finalized) {
        cls = 'is-done'; ic = 'badge-check'; title = S.rebaselined ? t('in.b.rebase') : t('in.b.done');
        sub = S.rebaselined ? t('in.b.rebase.sub', { cr: S.rebaselined }) : t('in.b.done.sub');
        actions = `<a class="btn btn-secondary btn-sm" href="#/artifacts/${IDS.sow}"><i data-lucide="file-signature"></i>${t('in.b.view_sow')}</a><button class="btn btn-secondary btn-sm" data-act="reopen"><i data-lucide="rotate-ccw"></i>${t('in.b.reopen_btn')}</button>`;
        facts = [[t('in.f.completed'), fd(S.finalDate)], D.contract ? [t('in.f.contract'), D.contract] : null, [t('in.f.baseline'), 'BRD v' + brdV() + ' · ' + t('in.a.scope') + ' v' + S.art.scope.v + ' · SOW v' + S.art.sow.v], [t('in.f.meetings'), String(S.meet.length)], [t('in.f.reqs'), String(REQS.length)], [t('in.f.crs'), t('in.f.crs.v', { n: crsN })]].filter(Boolean);
      } else { $('banner').innerHTML = ''; return; }
      $('banner').innerHTML = `<div class="banner ${cls}">
        <div class="banner-main">
          <span class="b-ic"><i data-lucide="${ic}" class="icon-lg"></i></span>
          <div class="b-txt"><div class="h5">${title}</div><p>${sub}</p></div>
          <div class="row gap-2 wrap">${actions}</div>
        </div>
        <div class="facts">${facts.map(f => `<div class="fact"><span>${esc(f[0])}</span><b>${esc(f[1])}</b></div>`).join('')}</div>
      </div>`;
      PC.refresh($('banner'));
    }

    function renderStepper() {
      const badge = { done: 'badge-success', current: 'badge-brand', review: 'badge-warning', todo: '', stale: 'badge-warning' };
      const sic = { not_started: 'circle-dashed', draft: 'pencil', review: 'eye', approved: 'circle-check' };
      const rec = recommended(), gateOpen = S.finalized || gateChecks().every(c => !c.block);
      /* one primary action per view: the recommended step, unless the gate below is ready */
      const recStep = rec && !gateOpen ? artById(rec).step : -1;
      $('stepper').innerHTML = STEPS.map((k, i) => {
        const st = stepStatus(i), arts = stepArts(i), req = arts, p = arts[0];
        const dot = st === 'done' ? '<i data-lucide="check"></i>' : st === 'stale' ? '<i data-lucide="refresh-cw"></i>' : (i + 1);
        const list = arts.map(a => { const s = S.art[a.id], c = s.stale ? 'stale' : s.st;
          return `<a class="ph-art is-${c}" href="#/artifacts/${a.id}" title="${esc(artName(a) + ' · ' + (s.stale ? t('in.st.stale') : t('in.as.' + s.st)) + (s.v ? ' · v' + s.v : '') + ' · ' + (a.cfg.file ? t('in.a.tpl_file', { f: a.cfg.file.name }) : t('in.a.tpl_none')))}"><i data-lucide="${s.stale ? 'refresh-cw' : sic[s.st]}"></i><span>${esc(artShort(a))}</span></a>`; }).join('');
        return `<div class="ph-step is-${st}">
          <span class="ph-dot">${dot}</span>
          <div class="ph-main"><div class="ph-name">${t('in.step.' + (i + 1))}</div>
            <p class="ph-desc">${esc(stepGoal(i))}</p>
            <div class="ph-date">${arts.length ? t('in.ph.req', { a: req.filter(isOk).length, n: req.length }) : '—'}${st === 'done' && p ? ' · ' + fd(S.art[p.id].date) : ''}</div></div>
          <div class="ph-arts">${list}</div>
          <div class="ph-st"><span class="badge ${badge[st]}">${t('in.st.' + st)}</span></div>
          <div class="ph-acts">${arts.length ? (() => { const fresh = arts.every(a => S.art[a.id].st === 'not_started');
            return `<button class="btn btn-ai ${i === recStep ? 'is-primary' : ''} btn-sm" data-act="gen-step" data-step="${i}"><i data-lucide="sparkles"></i>${t(fresh ? 'in.a.gen' : 'in.a.upd')}</button>`; })() : ''}</div></div>`;
      }).join('');
      $('stepSub').textContent = t('in.s1.sub2', { a: approvedCount(), n: reqArts().length, dir: DIR + '\\artifacts' });
      PC.refresh($('stepper'));
    }

    function renderMeetings() {
      const list = S.showAllMeet ? S.meet : S.meet.slice(0, 4);
      const rows = list.map(m => {
        const [mi, mb] = MT[m.type] || MT.other;
        const d = dm(m.date);
        const files = m.files.map(f => {
          const ic = `<i data-lucide="${FK[f.k]}" class="${f.k === 'audio' ? 'kind-audio' : ''}"></i>`;
          const title = esc(DIR + '\\sources\\meetings\\' + f.n);
          return f.link ? `<a class="src-chip" href="#/artifacts/${f.link}" title="${title}">${ic}<span>${esc(f.n)}</span></a>` : `<button class="src-chip" data-act="openfile" data-n="${esc(f.n)}" title="${title}">${ic}<span>${esc(f.n)}</span></button>`;
        }).join('');
        let pts;
        if (m.pts) {
          const open = S.openPts.has(m.id);
          pts = `<div class="pts"><button class="pts-head ${open ? 'open' : ''}" data-act="pts" data-id="${m.id}"><i data-lucide="wand-sparkles" class="icon-sm text-brand"></i>${t('in.m.keypoints')} <span class="badge">${m.pts.length}</span><i data-lucide="chevron-down" class="chev icon-sm"></i></button>
            ${open ? `<div class="pts-list">${m.pts.map(p => `<div class="pt"><span class="badge ${PT[p.t]}">${t('in.pt.' + p.t)}</span><span>${esc(tx(p.tx))}</span></div>`).join('')}</div>` : ''}</div>`;
          if (m.sugg && m.sugg.length) {
            const left = m.sugg.filter(s => !s.added).length;
            pts += `<div class="sugg"><div class="sugg-head"><i data-lucide="lightbulb" class="icon-sm text-warning"></i><b>${t('in.m.sugg')}</b><span class="badge">${m.sugg.length}</span>${left ? `<button class="btn btn-soft btn-sm" style="margin-left:auto" data-act="sugg-all" data-id="${m.id}"><i data-lucide="list-plus"></i>${t('in.m.sugg_all')}</button>` : ''}</div>
              ${m.sugg.map((s, i) => `<div class="sugg-row"><span class="tx">${esc(tx(s.q))}${s.blocking ? ` <span class="badge badge-danger">${t(s.blocks ? 'in.q.blocks.' + s.blocks : 'in.q.blocking')}</span>` : ''}</span>${s.added ? `<span class="badge badge-success"><i data-lucide="check"></i>${t('in.m.sugg_added')}</span>` : `<button class="btn btn-secondary btn-sm" data-act="sugg-add" data-id="${m.id}" data-i="${i}"><i data-lucide="plus"></i>${t('in.m.sugg_add')}</button>`}</div>`).join('')}</div>`;
          }
        } else if (D.firstRun) {
          pts = `<div class="pend is-hero"><span class="pend-ic"><i data-lucide="wand-sparkles"></i></span><div class="grow"><b>${t('in.m.hero.t')}</b><div class="text-sm text-muted">${t('in.m.hero.d')}</div></div><button class="btn btn-ai is-primary" data-act="extract"><i data-lucide="wand-sparkles"></i>${t('in.m.extract_one')}</button></div>`;
        } else {
          pts = `<div class="pend"><i data-lucide="hourglass" class="icon-sm text-warning"></i><span class="grow">${t('in.m.pending')}</span><button class="btn btn-soft btn-sm" data-act="extract"><i data-lucide="wand-sparkles"></i>${t('in.m.extract_one')}</button></div>`;
        }
        return `<div class="tl-item">
          <div class="tl-date"><b>${d.d}</b><span>${d.m}</span><i></i></div>
          <div class="min-w-0" style="min-width:0">
            <div class="tl-head"><h5>${esc(tx(m.title))}</h5><span class="badge ${mb}"><i data-lucide="${mi}"></i>${t('in.mt.' + m.type)}</span></div>
            <div class="tl-meta"><span><i data-lucide="clock-3"></i>${t('in.m.min', { n: m.dur })}</span><span><i data-lucide="map-pin"></i>${m.where ? esc(m.where) : t('in.m.online')}</span><span><i data-lucide="users"></i>${m.roles.map(r => t('in.role.' + r)).join(' · ')}</span></div>
            <div class="tl-files">${files}</div>
            ${pts}
          </div></div>`;
      }).join('');
      const hidden = S.meet.length - 4;
      const more = hidden > 0 ? `<div class="more-row"><button class="btn btn-ghost btn-sm" data-act="more-meet"><i data-lucide="${S.showAllMeet ? 'chevrons-up' : 'chevrons-down'}"></i>${S.showAllMeet ? t('in.m.less') : t('in.m.more', { n: hidden })}</button></div>` : '';
      $('meetCard').innerHTML = `<div class="tl">${rows}</div>${more}`;
      PC.refresh($('meetCard'));
    }

    const meetById = id => S.meet.find(m => m.id === id);

    /* ------------------------------------------------------------ discovery */
    function renderDiscovery() {
      const all = allFindings();
      $('discSub').textContent = t('in.d.sub', { m: S.meet.length, d: S.docs.length, f: all.length, dir: DIR + '\\sources' });
      const ic = { ok: 'circle-check', fail: 'circle-x', warn: 'triangle-alert', todo: 'circle-dashed' };
      $('discExit').innerHTML = `<span class="dx-t">${t('in.d.exit')}</span>` + discChecks().map(c => `<span class="dx-c is-${c.k}"><i data-lucide="${ic[c.k]}"></i>${esc(c.label)}${c.detail ? ` <small>· ${esc(c.detail)}</small>` : ''}</span>`).join('');
      const pm = S.meet.filter(m => !m.pts).length, pd = S.docs.filter(d => !d.an).length, rv = all.filter(x => !x.f.ok).length;
      const views = [['meetings', S.meet.length, pm], ['documents', S.docs.length, pd], ['findings', all.length, rv]];
      $('dView').innerHTML = views.map(v => `<button data-act="dv" data-v="${v[0]}" class="${S.dview === v[0] ? 'is-active' : ''}">${t('in.d.v.' + v[0])} <span class="text-faint">${v[1]}</span>${v[2] ? `<span class="dot dot-warning" style="width:6px;height:6px" title="${v[2]}"></span>` : ''}</button>`).join('');
      $('meetCard').hidden = S.dview !== 'meetings'; $('docCard').hidden = S.dview !== 'documents'; $('findCard').hidden = S.dview !== 'findings';
      renderOutputs(); renderMeetings(); renderDocs(); renderFindings();
      PC.refresh($('discExit')); PC.refresh($('dView'));
    }
    /* ---- the two documents the Discovery step produces ---- */
    const artBadge = a => { const s = S.art[a.id];
      if (s.stale) return `<span class="badge badge-warning"><i data-lucide="refresh-cw"></i>${t('in.st.stale')}${s.v ? ' · v' + s.v : ''}</span>`;
      const tone = { approved: 'badge-success', review: 'badge-brand', draft: '', not_started: '' }[s.st] || '';
      return `<span class="badge ${tone}">${t('in.as.' + s.st)}${s.v ? ' · v' + s.v : ''}</span>`; };
    /* a meeting is in the notes when it was processed and the notes were (re)generated after it */
    const inNotes = (m, a) => !!(a && m.pts && S.art[a.id].st !== 'not_started' && m.date <= S.art[a.id].date);
    const discStats = () => { const all = allFindings();
      return { f: all.length, fm: all.filter(x => x.src === 'meet').length, fdoc: all.filter(x => x.src === 'doc').length, cf: all.filter(x => x.f.cf).length,
        oq: S.q.filter(q => q.st === 'open').length, rq: all.filter(x => x.f.t === 'req').length, src: S.meet.filter(m => m.pts).length + S.docs.filter(d => d.an).length }; };
    const OUT_SECS = { meeting: ['in.o.n.s1', 'in.o.n.s2', 'in.o.n.s3', 'in.o.n.s4'], disc: ['in.o.r.s1', 'in.o.r.s2', 'in.o.r.s3', 'in.o.r.s4', 'in.o.r.s5', 'in.o.r.s6'] };
    function outCard(a) {
      const k = a.k, known = !!OUT_SECS[k];
      const s = S.art[a.id], fresh = s.st === 'not_started';
      const outline = a.cfg.file ? `<span><i data-lucide="file-badge" class="icon-sm"></i>${esc(t('in.a.tpl_file', { f: a.cfg.file.name }))}</span>` : known ? OUT_SECS[k].map(x => `<span>${t(x)}</span>`).join('') : `<span>${t('in.a.tpl_none')}</span>`;
      let body;
      if (!known) body = '';
      else if (k === 'meeting') {
        const done = S.meet.filter(m => inNotes(m, a)).length;
        const list = S.meet.slice(0, 4).map(m => { const ok = inNotes(m, a);
          return `<div class="${ok ? 'is-in' : 'is-out'}"><i data-lucide="${ok ? 'circle-check' : 'circle-dashed'}"></i><span>${fdShort(m.date)} · ${esc(tx(m.title))}${ok ? '' : ' — ' + t(m.pts ? 'in.o.n.notyet' : 'in.o.n.unread')}</span></div>`; }).join('');
        body = `<div class="do-stats"><span><i data-lucide="calendar-days"></i>${t('in.o.n.cov', { a: done, n: S.meet.length })}</span><span><i data-lucide="list-checks"></i>${t('in.o.n.acts', { n: S.meet.reduce((n, m) => n + (m.pts || []).filter(p => p.t === 'decision' || p.t === 'action').length, 0) })}</span></div>
          ${s.stale && done < S.meet.filter(m => m.pts).length ? `<div class="do-note"><i data-lucide="refresh-cw"></i><span>${t('in.o.n.stale', { n: S.meet.filter(m => m.pts).length - done })}</span></div>` : ''}
          ${S.meet.length ? `<div class="do-cov">${list}${S.meet.length > 4 ? `<div class="text-subtle">${t('in.m.more', { n: S.meet.length - 4 })}</div>` : ''}</div>` : `<p class="do-d">${t('in.o.n.empty')}</p>`}`;
      } else {
        const st = discStats(), pend = pendingSources();
        body = `<div class="do-stats"><span><i data-lucide="list-tree"></i>${t('in.o.r.f', { n: st.f, m: st.fm, d: st.fdoc })}</span><span><i data-lucide="git-compare-arrows"></i>${t('in.o.r.cf', { n: st.cf })}</span><span><i data-lucide="message-circle-question"></i>${t('in.o.r.oq', { n: st.oq })}</span><span><i data-lucide="list-plus"></i>${t('in.o.r.rq', { n: st.rq })}</span></div>
          ${pend ? `<div class="do-note"><i data-lucide="hourglass"></i><span>${t('in.o.r.pend', { n: pend })}</span></div>` : s.stale ? `<div class="do-note"><i data-lucide="refresh-cw"></i><span>${t('in.o.r.stale')}</span></div>` : ''}`;
      }
      return `<div class="do">
        <div class="do-h"><span class="do-ic"><i data-lucide="${a.icon}"></i></span><div class="grow"><b>${esc(artName(a))}</b><div class="do-path" title="${esc(DIR + BSL + 'artifacts' + BSL + slug(a) + BSL)}">${esc('artifacts' + BSL + slug(a) + BSL)}${s.v ? 'v' + s.v + '.md' : ''}</div></div>${artBadge(a)}</div>
        <p class="do-d">${t(known ? 'in.o.' + k + '.d' : 'in.o.other.d')}</p>
        ${body}
        <div class="do-out">${outline}</div>
        <div class="do-acts">${known ? `<button class="btn btn-secondary btn-sm" data-act="out-pv" data-k="${k}"><i data-lucide="eye"></i>${t(fresh ? 'in.o.pv_draft' : 'in.o.pv')}</button>` : ''}${fresh ? '' : `<a class="btn btn-ghost btn-sm" href="#/artifacts/${a.id}"><i data-lucide="external-link"></i>${t('in.a.open')}</a>`}<button class="btn btn-ai btn-sm" style="margin-left:auto" data-act="gen" data-id="${a.id}"><i data-lucide="sparkles"></i>${t(fresh ? 'in.a.gen' : 'in.a.upd')}</button></div>
      </div>`;
    }
    function renderOutputs() {
      const html = stepArts(0).map(outCard).join('');
      $('discOuts').innerHTML = html; $('discOuts').hidden = !html;
      document.querySelector('.d-inh').hidden = !html;
      PC.refresh($('discOuts'));
    }
    const li = h => `<li>${h}</li>`;
    const none = () => `<li class="muted">${t('in.o.none')}</li>`;
    const ul = arr => `<ul>${arr.length ? arr.join('') : none()}</ul>`;
    function notesHtml(a) {
      const done = S.meet.filter(m => m.pts);
      if (!done.length) return `<p class="muted">${t('in.o.n.empty')}</p>`;
      return `<h3>${esc(artName(a))}</h3><div class="pv-meta">${esc(P.name.split(' — ')[0])} · ${t('in.o.n.cov', { a: done.length, n: S.meet.length })}</div>` + S.meet.map(m => {
        const head = `<h4>${esc(tx(m.title))} — ${fd(m.date)}</h4><div class="pv-meta">${t('in.m.min', { n: m.dur })} · ${m.where ? esc(m.where) : t('in.m.online')} · ${m.files.map(f => esc(f.n)).join(', ')}</div>`;
        if (!m.pts) return head + `<p class="pv-warn"><i data-lucide="hourglass"></i><span>${t('in.o.n.unread_l')}</span></p>`;
        const by = k => m.pts.filter(p => k.includes(p.t)).map(p => li(esc(tx(p.tx))));
        const sugg = (m.sugg || []).map(q => li(esc(tx(q.q))));
        return head + `<h5>${t('in.o.n.s1')}</h5>${ul(m.roles.map(r => li(t('in.role.' + r))))}
          <h5>${t('in.o.n.s2')}</h5>${ul(by(['pain', 'req', 'constraint', 'assumption', 'system', 'rule', 'term', 'stake']))}
          <h5>${t('in.o.n.s3')}</h5>${ul(by(['decision']))}
          <h5>${t('in.o.n.s4')}</h5>${ul(by(['action']).concat(sugg.length ? [li(t('in.o.n.followup', { n: sugg.length }))] : []))}`;
      }).join('');
    }
    function reportHtml(a) {
      const all = allFindings(), st = discStats();
      if (!all.length) return `<p class="muted">${t('in.f2.empty.d')}</p>`;
      const cite = x => `<span class="cite" title="${esc(x.label)}"><i data-lucide="${x.icon}" style="width:11px;height:11px"></i>${x.f.id} · ${esc(x.label.length > 28 ? x.label.slice(0, 27) + '…' : x.label)}</span>`;
      const ORDER = ['pain', 'req', 'constraint', 'decision', 'assumption', 'rule', 'system', 'stake', 'term', 'action'];
      const themes = ORDER.concat([...new Set(all.map(x => x.f.t))].filter(k => !ORDER.includes(k))).filter(k => all.some(x => x.f.t === k));
      const srcRows = S.meet.filter(m => m.pts).map(m => [tx(m.title), t('in.mt.' + m.type), m.date, m.pts.length])
        .concat(S.docs.filter(d => d.an).map(d => [d.n, t('in.dk.' + d.k), d.date, (d.f || []).length]));
      const cfs = all.filter(x => x.f.cf).map(x => { const q = x.f.cf.q && S.q.find(y => y.id === x.f.cf.q);
        return li(`${esc(tx(x.f.tx))}${cite(x)}<br><span class="muted">${esc(tx(x.f.cf.tx))}</span> — ${q ? (q.st === 'open' ? t('in.f2.cf.wait', { q: q.id }) : t('in.f2.cf.ok', { q: q.id })) : `<b>${t('in.o.r.noq')}</b>`}`); });
      const oqs = S.q.filter(q => q.st === 'open').map(q => li(`<b>${q.id}</b> ${esc(tx(q.q))}${q.blocking ? ` <span class="badge badge-danger">${t('in.q.blocking')}</span>` : ''}`));
      return `<h3>${esc(artName(a))}</h3><div class="pv-meta">${esc(P.name.split(' — ')[0])} · ${t('in.o.r.based', { n: st.src })}</div>
        <h4>1. ${t('in.o.r.s1')}</h4><p>${t('in.o.r.sum', { m: S.meet.filter(m => m.pts).length, d: S.docs.filter(d => d.an).length, f: st.f, cf: st.cf, q: st.oq })}</p>
        <h4>2. ${t('in.o.r.s2')}</h4><table><thead><tr><th>${t('in.o.r.c_src')}</th><th>${t('in.o.r.c_type')}</th><th>${t('in.o.r.c_date')}</th><th>${t('in.o.r.c_f')}</th></tr></thead><tbody>${srcRows.map(r => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${fdShort(r[2])}</td><td>${r[3]}</td></tr>`).join('')}</tbody></table>
        <h4>3. ${t('in.o.r.s3')}</h4>${themes.map(k => `<h5>${t('in.pt.' + k)} <span class="muted">(${all.filter(x => x.f.t === k).length})</span></h5>${ul(all.filter(x => x.f.t === k).map(x => li(esc(tx(x.f.tx)) + cite(x))))}`).join('')}
        <h4>4. ${t('in.o.r.s4')}</h4>${ul(cfs)}
        <h4>5. ${t('in.o.r.s5')}</h4>${ul(oqs)}
        <h4>6. ${t('in.o.r.s6')}</h4><p>${t('in.o.r.next', { n: st.rq })}</p>${ul(all.filter(x => x.f.t === 'req').map(x => li(esc(tx(x.f.tx)) + cite(x))))}`;
    }
    function previewOut(k) {
      const a = artById(IDS[k]); if (!a) return;
      const s = S.art[a.id], fresh = s.st === 'not_started';
      const bar = fresh ? `<i data-lucide="sparkles" class="icon-sm text-brand"></i><span class="grow">${t('in.o.pv.fresh')}</span>`
        : `${artBadge(a)}<span class="mono grow">${esc(DIR + BSL + 'artifacts' + BSL + slug(a) + BSL + 'v' + s.v + '.md')}</span><span>${fd(s.date)}</span>${s.stale ? `<span class="text-warning">${t('in.o.pv.stale')}</span>` : ''}`;
      const tpl = a.cfg.file ? `<div class="pv-bar"><i data-lucide="file-badge" class="icon-sm"></i><span>${esc(t('in.o.pv.tpl', { f: a.cfg.file.name }))}</span></div>` : '';
      PC.modal({
        title: esc(artName(a)), width: 780,
        body: `<div class="pv-bar">${bar}</div>${tpl}<div class="pv">${k === 'meeting' ? notesHtml(a) : reportHtml(a)}</div>`,
        actions: [{ label: t('common.close'), kind: 'secondary' }].concat(fresh ? [] : [{ label: t('in.o.open'), kind: 'secondary', icon: 'external-link', onClick: () => { PC.go('artifacts/' + a.id); } }])
          .concat([{ label: t(fresh ? 'in.a.gen' : 'in.a.upd'), kind: 'ai', icon: 'sparkles', onClick: () => { setTimeout(() => generate(a.id), 0); } }]),
      });
    }
    const fMini = f => `<div class="pt"><span class="badge ${PT[f.t] || ''}">${t('in.pt.' + f.t)}</span><span>${esc(tx(f.tx))}${f.cf ? `<span class="cf-note"><i data-lucide="git-compare-arrows"></i><span>${esc(tx(f.cf.tx))}${f.cf.q ? ' → ' + esc(f.cf.q) : ''}</span></span>` : ''}</span></div>`;
    function renderDocs() {
      if (!S.docs.length) {
        $('docCard').innerHTML = `<div class="empty is-compact"><div class="empty-icon"><i data-lucide="file-plus-2"></i></div><div><div class="h5">${t('in.d.empty.t')}</div><p class="text-sm text-muted" style="max-width:480px;margin:4px auto 0">${t('in.d.empty.d')}</p></div>
          <div class="row gap-2 wrap" style="justify-content:center"><button class="btn btn-secondary" data-act="add-doc"><i data-lucide="file-plus-2"></i>${t('in.d.adddoc')}</button></div></div>`;
        PC.refresh($('docCard')); return;
      }
      $('docCard').innerHTML = S.docs.map(d => {
        const nf = (d.f || []).length, ncf = (d.f || []).filter(f => f.cf).length, open = S.openDocs.has(d.n);
        const status = d.an ? `<span class="badge badge-success"><i data-lucide="check"></i>${t('in.d.an')}</span>` : `<span class="badge badge-warning"><i data-lucide="hourglass"></i>${t('in.d.pend')}</span>`;
        const meta = t('in.d.from', { r: t('in.role.' + d.from), d: fd(d.date) }) + (d.an ? ' · ' + t('in.d.nf', { n: nf }) : '');
        return `<div class="doc-row ${d.an ? '' : 'is-pend'}">
          <span class="doc-ic"><i data-lucide="${DK[d.k][0]}"></i></span>
          <div style="min-width:0"><div class="doc-h"><b>${esc(d.n)}</b><span class="tag">${t('in.dk.' + d.k)}</span>${status}${ncf ? `<span class="badge badge-warning"><i data-lucide="git-compare-arrows"></i>${t('in.d.ncf', { n: ncf })}</span>` : ''}</div>
            <div class="doc-meta">${esc(meta)}</div>
            <p class="doc-sum">${d.an ? esc(tx(d.sum)) : t('in.d.pend_d')}</p>
            ${d.an ? (nf ? `<div class="pts"><button class="pts-head ${open ? 'open' : ''}" data-act="doc-open" data-n="${esc(d.n)}"><i data-lucide="list-tree" class="icon-sm text-brand"></i>${t('in.d.digest')} <span class="badge">${nf}</span><i data-lucide="chevron-down" class="chev icon-sm"></i></button>${open ? `<div class="pts-list">${d.f.map(fMini).join('')}</div>` : ''}</div>` : `<div class="text-xs text-subtle mt-2">${t('in.d.none')}</div>`) : ''}
          </div>
          <div class="q-act">${d.an ? `<button class="btn btn-ghost btn-sm btn-icon" data-act="openfile" data-n="${esc(d.n)}" data-i18n-tip="in.a.open"><i data-lucide="external-link"></i></button>` : `<button class="btn btn-ai btn-sm" data-act="extract"><i data-lucide="wand-sparkles"></i>${t('in.d.analyse')}</button>`}</div>
        </div>`;
      }).join('');
      PC.refresh($('docCard'));
    }
    function cfState(cf) {
      const q = cf.q && S.q.find(x => x.id === cf.q);
      if (!q) return `<button class="btn btn-secondary btn-sm" data-act="f-q" data-id="__ID__"><i data-lucide="message-square-plus"></i>${t('in.f2.cf.ask')}</button>`;
      return q.st === 'open' ? `<span class="badge badge-warning"><i data-lucide="hourglass"></i>${t('in.f2.cf.wait', { q: q.id })}</span>` : `<span class="badge badge-success"><i data-lucide="check"></i>${t('in.f2.cf.ok', { q: q.id })}</span>`;
    }
    function renderFindings() {
      const all = allFindings(), f = S.ff;
      const types = [...new Set(all.map(x => x.f.t))];
      if (S.dview === 'findings' && all.length) {
        const rv = all.filter(x => !x.f.ok).length;
        $('dFilters').innerHTML = `<select class="select" id="ffType"><option value="all">${t('in.f2.alltypes')}</option>${types.map(k => `<option value="${k}" ${f.type === k ? 'selected' : ''}>${t('in.pt.' + k)}</option>`).join('')}</select>
          <div class="segmented">${['all', 'meet', 'doc'].map(k => `<button data-act="ff-src" data-v="${k}" class="${f.src === k ? 'is-active' : ''}">${t('in.f2.' + k)}</button>`).join('')}</div>
          <div class="segmented">${[['', 'in.f2.any'], ['cf', 'in.f2.cf_only'], ['rev', 'in.f2.rev']].map(k => `<button data-act="ff-only" data-v="${k[0]}" class="${f.only === k[0] ? 'is-active' : ''}">${t(k[1])}</button>`).join('')}</div>
          ${rv ? `<button class="btn btn-soft btn-sm" data-act="f-ok-all"><i data-lucide="check-check"></i>${t('in.f2.review_all', { n: rv })}</button>` : ''}`;
      } else $('dFilters').innerHTML = '';
      PC.refresh($('dFilters'));
      if (!all.length) {
        $('findCard').innerHTML = `<div class="empty is-compact"><div class="empty-icon"><i data-lucide="list-tree"></i></div><div><div class="h5">${t('in.f2.empty.t')}</div><p class="text-sm text-muted" style="max-width:460px;margin:4px auto 0">${t('in.f2.empty.d')}</p></div>
          <div class="row gap-2 wrap" style="justify-content:center"><button class="btn btn-ai" data-act="extract"><i data-lucide="wand-sparkles"></i>${t('in.extract')}</button></div></div>`;
        PC.refresh($('findCard')); return;
      }
      const list = all.filter(x => (f.src === 'all' || x.src === f.src) && (f.type === 'all' || x.f.t === f.type) && (f.only !== 'cf' || x.f.cf) && (f.only !== 'rev' || !x.f.ok))
        .sort((a, b) => (!!b.f.cf - !!a.f.cf) || (a.f.ok - b.f.ok) || b.date.localeCompare(a.date));
      const th = `<div class="fd-row fd-th"><span>ID</span><span>${t('in.o.r.c_type')}</span><span>${t('in.o.r.c_f')}</span><span></span></div>`;
      $('findCard').innerHTML = list.length ? th + list.map(x => `<div class="fd-row ${x.f.ok ? '' : 'is-new'}">
          <span class="q-id">${x.f.id}</span>
          <div class="fd-ty"><span class="badge ${PT[x.f.t] || ''}">${t('in.pt.' + x.f.t)}</span></div>
          <div class="fd-main" style="min-width:0"><div class="fd-tx">${esc(tx(x.f.tx))}</div>
            <div class="q-meta"><span><i data-lucide="${x.icon}"></i>${esc(x.label)} · ${fdShort(x.date)}</span>${x.f.ok ? '' : `<span class="badge badge-brand">${t('in.f2.new')}</span>`}</div>
            ${x.f.cf ? `<div class="cf"><i data-lucide="git-compare-arrows"></i><span style="min-width:0"><b>${t('in.f2.cf')}:</b> ${esc(tx(x.f.cf.tx))}</span>${cfState(x.f.cf).replace('__ID__', x.f.id)}</div>` : ''}</div>
          <div class="q-act">${x.f.ok ? `<span class="badge badge-success"><i data-lucide="check"></i>${t('in.f2.reviewed')}</span>` : `<button class="btn btn-soft btn-sm" data-act="f-ok" data-id="${x.f.id}"><i data-lucide="check"></i>${t('in.f2.review')}</button>`}</div>
        </div>`).join('') : `<div class="empty"><div class="empty-icon"><i data-lucide="circle-check"></i></div><div>${t('in.f2.none')}</div></div>`;
      PC.refresh($('findCard'));
    }
    const findingById = id => (allFindings().find(x => x.f.id === id) || {});
    function addDocsModal() {
      let files = [];
      const kindOfDoc = n => /rfp|request for/i.test(n) ? 'rfp' : /\.(xlsx|csv)$/i.test(n) ? 'data' : /\.(png|jpe?g)$/i.test(n) ? 'image' : /(spec|api|architecture)/i.test(n) ? 'spec' : /(circular|decree|policy|regulation|law)/i.test(n) ? 'policy' : 'process';
      const m = PC.modal({
        title: t('in.ad.title'), width: 560,
        body: `<div class="field"><div class="dropzone" id="aDrop"><i data-lucide="cloud-upload" class="icon-lg"></i><b>${t('in.up.drop')}</b><span class="hint">${t('in.ad.formats')}</span></div>
            <input type="file" id="aFile" multiple hidden accept=".pdf,.docx,.doc,.xlsx,.csv,.png,.jpg,.jpeg,.pptx,.md,.txt"><div class="file-list" id="aList"></div><div class="hint">${t('in.up.path', { dir: dirTxt('sources\\') })}</div></div>
          <div class="field"><label class="label">${t('in.ad.from')}</label><select class="select" id="aFrom">${ROLES.map(r => `<option value="${r}">${t('in.role.' + r)}</option>`).join('')}</select></div>
          <label class="checkbox mt-4"><input type="checkbox" id="aAuto" checked>${t('in.ad.auto')}</label>`,
        actions: [{ label: t('common.cancel'), kind: 'secondary' }, { label: t('in.up.ok'), kind: 'primary', icon: 'upload', onClick: ov => {
          if (!files.length) { const dz = ov.querySelector('#aDrop'); dz.style.borderColor = 'var(--danger)'; dz.querySelector('b').textContent = t('in.up.need'); return false; }
          const from = ov.querySelector('#aFrom').value;
          files.forEach(f => S.docs.unshift({ n: f.name, k: kindOfDoc(f.name), date: TODAY, from, an: false }));
          PC.toast(t('in.ad.t', { n: files.length }), { icon: 'file-plus-2' });
          S.dview = 'documents'; renderAll(); setTab('discovery');
          if (ov.querySelector('#aAuto').checked) setTimeout(extractInsights, 350);
        } }]
      });
      const input = m.el.querySelector('#aFile'), dz = m.el.querySelector('#aDrop'), list = m.el.querySelector('#aList');
      const draw = () => { list.innerHTML = files.map((f, i) => `<div class="file-row"><span class="file-tile md" style="width:26px;height:26px"><i data-lucide="${DK[kindOfDoc(f.name)][0]}" class="icon-sm"></i></span><span class="nm">${esc(f.name)}</span><span class="tag">${t('in.dk.' + kindOfDoc(f.name))}</span><span class="text-xs text-subtle">${esc(f.size)}</span><button class="btn btn-ghost btn-icon btn-sm" data-rm="${i}"><i data-lucide="x"></i></button></div>`).join(''); PC.refresh(list); list.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { files.splice(+b.dataset.rm, 1); draw(); }); };
      const add = fl => { [...fl].forEach(f => files.push({ name: f.name, size: sizeOf(f) })); dz.style.borderColor = ''; draw(); };
      dz.onclick = () => input.click();
      input.onchange = () => { add(input.files); input.value = ''; };
      dz.ondragover = e => { e.preventDefault(); dz.classList.add('is-over'); };
      dz.ondragleave = () => dz.classList.remove('is-over');
      dz.ondrop = e => { e.preventDefault(); dz.classList.remove('is-over'); add(e.dataTransfer.files); };
    }
    function qSource(q) {
      if (q.src) { const m = meetById(q.src); return `<span><i data-lucide="calendar-days"></i>${esc(tx(m.title))} · ${fdShort(m.date)}</span>`; }
      return `<span><i data-lucide="file-search"></i>${esc(tx(q.srcLabel))}</span>`;
    }
    function renderQuestions() {
      const f = S.qFilter;
      if (!S.q.length) {
        $('qFilter').innerHTML = '';
        $('qCard').innerHTML = `<div class="empty is-compact"><div class="empty-icon"><i data-lucide="message-square-plus"></i></div><div><div class="h5">${t('in.q.empty.t')}</div><p class="text-sm text-muted" style="max-width:460px;margin:4px auto 0">${t('in.q.empty.d')}</p></div>
          <div class="row gap-2 wrap" style="justify-content:center"><button class="btn btn-ai" data-act="genq"><i data-lucide="sparkles"></i>${t('in.q.gen')}</button><button class="btn btn-secondary" data-act="q-add"><i data-lucide="plus"></i>${t('in.q.add')}</button></div></div>`;
        PC.refresh($('qCard')); return;
      }
      const opts = [['all', S.q.length], ['open', qCount('open')], ['answered', qCount('answered')], ['assumption', qCount('assumption')]];
      $('qFilter').innerHTML = opts.map(o => `<button data-act="qf" data-f="${o[0]}" class="${f === o[0] ? 'is-active' : ''}">${t('in.q.' + o[0])} <span class="text-faint">${o[1]}</span></button>`).join('');
      const list = S.q.filter(q => f === 'all' || q.st === f);
      const stBadge = { open: 'badge-warning', answered: 'badge-success', assumption: 'badge-purple' };
      const stIcon = { open: 'circle-help', answered: 'circle-check', assumption: 'lightbulb' };
      const bo = S.q.filter(q => q.st === 'open' && q.blocking);
      const alertHtml = bo.length ? `<div class="q-alert"><i data-lucide="octagon-alert"></i><div class="grow"><b>${t('in.q.bsum', { n: bo.length, what: t('in.q.what.' + (bo[0].blocks || 'signoff')) })}</b><div class="text-xs text-muted">${esc(bo.map(q => q.id + ' · ' + tx(q.q)).join('  |  '))}</div></div><button class="btn btn-secondary btn-sm" data-act="g" data-g="questions"><i data-lucide="message-square-plus"></i>${t('in.g.p1')}</button></div>` : '';
      $('qCard').innerHTML = alertHtml + (list.length ? list.map(q => `<div class="q-row ${q.blocking && q.st === 'open' ? 'is-blocking' : ''}">
          <div class="q-id">${q.id}</div>
          <div style="min-width:0"><div class="q-text">${esc(tx(q.q))}</div>
            <div class="q-meta">${qSource(q)}${q.req ? `<span><i data-lucide="link-2"></i>${rqChip(q.req)}</span>` : ''}${q.blocking && q.st === 'open' ? `<span class="badge badge-danger"><i data-lucide="octagon-alert"></i>${t(q.blocks ? 'in.q.blocks.' + q.blocks : 'in.q.blocking')}</span>` : ''}</div></div>
          <div class="q-act"><span class="badge ${stBadge[q.st]}"><i data-lucide="${stIcon[q.st]}"></i>${t('in.q.' + q.st)}</span>
            ${q.st === 'open' ? `<button class="btn btn-soft btn-sm" data-act="q-answer" data-id="${q.id}">${t('in.q.answer')}</button>` : `<button class="btn btn-ghost btn-sm btn-icon" data-act="q-answer" data-id="${q.id}" data-i18n-tip="in.q.edit"><i data-lucide="pencil"></i></button>`}</div>
          ${q.a ? `<div class="q-ans ${q.st === 'assumption' ? 'is-assume' : ''}"><b>${t(q.st === 'assumption' ? 'in.q.assume_lbl' : 'in.q.answer_lbl')}</b>${esc(tx(q.a))}</div>` : ''}
        </div>`).join('') : `<div class="empty"><div class="empty-icon"><i data-lucide="circle-check"></i></div><div>${t('in.q.none')}</div></div>`);
      PC.refresh($('qFilter')); PC.refresh($('qCard'));
    }

    function renderReqs() {
      const n = REQS.length;
      $('gapsBtn').classList.toggle('hidden', !n);
      $('brdLink').classList.toggle('hidden', S.art.brd.st === 'not_started');
      if (!n) {
        $('reqSub').textContent = t('in.s4.sub0');
        $('reqCard').innerHTML = `<div class="empty is-compact"><div class="empty-icon"><i data-lucide="list-checks"></i></div><div><div class="h5">${t('in.r.empty.t')}</div><p class="text-sm text-muted" style="max-width:460px;margin:4px auto 0">${t('in.r.empty.d')}</p></div>
          <div class="row gap-2 wrap" style="justify-content:center"><button class="btn btn-secondary" data-act="draftreq"><i data-lucide="file-text"></i>${t('in.r.draft')}</button></div></div>`;
        PC.refresh($('reqCard')); return;
      }
      $('reqSub').textContent = S.art.brd.st === 'approved' ? t('in.s4.sub', { v: brdV(), n }) : t('in.s4.sub2', { v: brdV(), st: t('in.as.' + S.art.brd.st).toLowerCase(), n });
      $('openBrd').textContent = t('in.open_brd', { v: brdV() });
      const cnt = (key, val) => REQS.filter(r => r[key] === val).length;
      const fr = cnt('ty', 'fr'), nfr = cnt('ty', 'nfr');
      const pr = { must: cnt('p', 'must'), should: cnt('p', 'should'), could: cnt('p', 'could') };
      const scopedIds = new Set([].concat(S.sc.in, S.sc.later).flatMap(i => i.req));
      const frIn = D.cov.scopeFR != null ? D.cov.scopeFR : REQS.filter(r => r.ty === 'fr' && scopedIds.has(r.id)).length;
      const withQ = new Set(S.q.filter(q => q.st === 'open' && q.req).map(q => q.req)).size;
      const cov = (label, a, b, cls) => `<div class="cov"><div class="row"><span>${label}</span><b>${a} / ${b}</b></div><div class="progress ${cls || ''}"><span style="width:${b ? Math.round(a / b * 100) : 0}%"></span></div></div>`;
      $('reqCard').innerHTML = `<div class="rq-grid">
        <div class="rq-col"><h5>${t('in.r.by_type')}</h5>
          <div class="big-nums"><div class="stat"><span class="stat-value">${fr}</span><span class="stat-label">${t('in.r.fr')}</span></div><div class="stat"><span class="stat-value">${nfr}</span><span class="stat-label">${t('in.r.nfr')}</span></div></div>
          <h5>${t('in.r.by_pri')}</h5>
          <div class="pbar"><i style="width:${pr.must / n * 100}%;background:var(--brand)"></i><i style="width:${pr.should / n * 100}%;background:var(--accent-purple)"></i><i style="width:${pr.could / n * 100}%;background:var(--accent-teal)"></i></div>
          <div class="pbar-leg"><span><span class="dot dot-brand"></span>${t('in.p.must')} <b>${pr.must}</b></span><span><span class="dot dot-purple"></span>${t('in.p.should')} <b>${pr.should}</b></span><span><span class="dot dot-teal"></span>${t('in.p.could')} <b>${pr.could}</b></span></div></div>
        <div class="rq-col"><h5>${t('in.r.cov')}</h5>
          ${cov(t('in.r.c.src'), D.cov.src, n, D.cov.src === n ? 'ok' : 'warn')}${cov(t('in.r.c.scope'), frIn, fr, frIn === fr ? 'ok' : 'warn')}${cov(t('in.r.c.est'), D.cov.est, n, D.cov.est >= n - 1 ? 'ok' : 'warn')}
          <div class="row text-xs text-muted" style="justify-content:space-between"><span>${t('in.r.c.q')}</span><b class="${withQ ? 'text-warning' : 'text-success'}">${withQ}</b></div></div>
        <div class="rq-col"><h5>${t('in.r.top')}</h5>
          ${NFRS.map(r => `<div class="nfr">${rqChip(r.id)}<div class="tx">${esc(tx(r.tx))}<small>${esc(tx(r.cat))}</small></div><span class="tgt">${esc(r.tgt)}</span></div>`).join('')}</div>
      </div>`;
      PC.refresh($('reqCard'));
    }

    const SC_META = { und: ['dot-und', 'in.sc.und', 'in.sc.und.d'], in: ['dot-success', 'in.sc.in', 'in.sc.in.d', 'badge-success'], later: ['dot-warning', 'in.sc.later', 'in.sc.later.d'], out: ['dot-danger', 'in.sc.out', 'in.sc.out.d'] };
    function renderScope() {
      const total = ['und', 'in', 'later', 'out'].reduce((n, k) => n + S.sc[k].length, 0);
      const grid = $('scGrid');
      if (!total && !S.finalized) {
        grid.className = 'sc-grid is-empty';
        grid.innerHTML = `<div><div class="empty is-compact"><div class="empty-icon"><i data-lucide="target"></i></div><div><div class="h5">${t('in.sc.empty.t')}</div><p class="text-sm text-muted" style="max-width:480px;margin:4px auto 0">${t('in.sc.empty.d')}</p></div>
          <div class="row gap-2 wrap" style="justify-content:center"><span class="badge badge-success"><span class="dot dot-success"></span>${t('in.sc.in')}</span><span class="badge badge-warning"><span class="dot dot-warning"></span>${t('in.sc.later')}</span><span class="badge badge-danger"><span class="dot dot-danger"></span>${t('in.sc.out')}</span></div></div></div>`;
      } else {
        const cols = S.sc.und.length ? ['und', 'in', 'later', 'out'] : ['in', 'later', 'out'];
        grid.className = 'sc-grid' + (cols.length === 4 ? ' has-und' : '');
        grid.innerHTML = cols.map(k => {
          const items = S.sc[k];
          return `<div class="sc-col ${k === 'und' ? 'is-und' : ''}" data-col="${k}"><div class="sc-head"><span class="dot ${SC_META[k][0]}"></span><b>${t(SC_META[k][1])}</b><span class="sc-count">${items.length}</span></div>
          <div class="sc-sub">${t(SC_META[k][2])}</div>
          <div class="sc-body">${items.length ? items.map(i => {
            const wait = i.blockedBy && (S.q.find(q => q.id === i.blockedBy) || {}).st === 'open';
            return `<div class="sc-item" draggable="true" data-id="${i.id}"><i data-lucide="grip-vertical" class="grip"></i>
            <div class="tx">${esc(tx(i.tx))}${wait ? `<div class="wait"><span class="badge badge-danger"><i data-lucide="octagon-alert"></i>${t('in.sc.wait', { q: i.blockedBy })}</span></div>` : ''}${i.req.length ? `<div class="rqs">${i.req.map(rqChip).join('')}</div>` : ''}</div>
            <button class="btn btn-ghost btn-icon btn-sm" style="--_h:24px" data-act="sc-menu" data-id="${i.id}" data-i18n-tip="in.sc.move"><i data-lucide="more-horizontal"></i></button></div>`; }).join('') : `<div class="sc-empty">${t('in.sc.empty')}</div>`}</div>
          <div class="sc-add"><input class="input" data-add="${k}" placeholder="${esc(t('in.sc.add'))}"><button class="btn btn-secondary btn-sm btn-icon" data-act="sc-add" data-k="${k}"><i data-lucide="plus"></i></button></div></div>`;
        }).join('');
      }
      const none = k => `<div class="li li-empty">${t(k)}</div>`;
      $('asmCard').innerHTML = `<div class="card-header"><h5>${t('in.as.title')}</h5><span class="badge">${S.asm.filter(a => a.ok).length}/${S.asm.length}</span></div>
        ${S.asm.length ? S.asm.map(a => `<div class="li"><span class="id">${a.id}</span><div class="tx">${esc(tx(a.tx))}</div><button class="badge ${a.ok ? 'badge-success' : 'badge-warning'}" data-act="asm-toggle" data-id="${a.id}"><i data-lucide="${a.ok ? 'check' : 'help-circle'}"></i>${t(a.ok ? 'in.as.validated' : 'in.as.tovalidate')}</button></div>`).join('') : none('in.as.none')}
        <div class="li-add"><input class="input" data-addlist="asm" placeholder="${esc(t('in.as.add'))}"><button class="btn btn-secondary btn-sm btn-icon" data-act="list-add" data-l="asm"><i data-lucide="plus"></i></button></div>`;
      const sev = { high: 'badge-danger', med: 'badge-warning', low: '' };
      $('riskCard').innerHTML = `<div class="card-header"><h5>${t('in.rk.title')}</h5><span class="badge">${S.risk.length}</span></div>
        ${S.risk.length ? S.risk.map(r => `<div class="li"><span class="id">${r.id}</span><div class="tx">${esc(tx(r.tx))}${r.mit ? `<small><b>${t('in.rk.mit')}:</b> ${esc(tx(r.mit))}</small>` : ''}</div><span class="badge ${sev[r.sev]}">${t('in.rk.' + r.sev)}</span></div>`).join('') : none('in.rk.none')}
        <div class="li-add"><input class="input" data-addlist="risk" placeholder="${esc(t('in.rk.add'))}"><button class="btn btn-secondary btn-sm btn-icon" data-act="list-add" data-l="risk"><i data-lucide="plus"></i></button></div>`;
      PC.refresh($('scGrid')); PC.refresh($('asmCard')); PC.refresh($('riskCard'));
    }

    function renderGate() {
      const ck = gateChecks();
      const reasons = ck.filter(c => c.block);
      const icon = { ok: 'circle-check', warn: 'triangle-alert', fail: 'circle-x', todo: 'circle-dashed' };
      const ready = reasons.length === 0;
      const done = S.finalized;
      const nOk = ck.filter(c => c.k === 'ok').length;
      $('gateCard').innerHTML = `<div class="panel-head"><div class="row gap-3" style="align-items:flex-start"><span class="gate-ic" style="margin-top:2px"><i data-lucide="${done ? 'lock' : 'flag'}"></i></span><div><h4>${t('in.gate.title')}</h4><div class="text-xs text-subtle">${done ? t('in.gate.done_sub', { d: fd(S.finalDate) }) : t('in.gate.sub')}</div></div></div><span class="badge ${nOk === ck.length ? 'badge-success' : ''}">${nOk} / ${ck.length}</span></div>
        <div class="gate-list">${ck.map(c => `<div class="gk ${c.k}"><i data-lucide="${icon[c.k]}"></i><div class="tx">${esc(c.label)}${c.detail ? `<small>${esc(c.detail)}</small>` : ''}</div>${c.k !== 'ok' ? (c.link ? `<a class="btn btn-ghost btn-sm" href="${c.link}">${t('in.a.open')}</a>` : `<button class="btn btn-ghost btn-sm" data-go="${c.go}">${t('in.a.open')}</button>`) : ''}</div>`).join('')}</div>
        <div class="gate-sec ${!ready && !done ? '' : 'is-single'}">
          <div><div class="gate-k">${t('in.gate.passes')}</div>
            <div class="gate-in"><span><i data-lucide="file-text"></i>${t('in.gate.in1')}</span><span><i data-lucide="shield-alert"></i>${t('in.gate.in2')}</span><span><i data-lucide="file-signature"></i>${t('in.gate.in3')}</span></div></div>
          ${!ready && !done ? `<div class="gate-why"><b>${t('in.gate.blocked', { n: reasons.length })}</b><ul>${reasons.map(r => `<li><i data-lucide="x"></i><span>${esc(r.reason)}</span></li>`).join('')}</ul></div>` : ''}
        </div>
        <div class="panel-foot gate-foot">
          <a class="btn ${ready || done ? 'btn-primary' : 'btn-secondary is-disabled'}" href="${PC.href('scaffolding')}" data-act="gate-go" ${ready || done ? '' : 'aria-disabled="true"'}><i data-lucide="${done ? 'blocks' : 'rocket'}"></i>${t(done ? 'in.gate.cta_done' : 'in.gate.cta')}<i data-lucide="arrow-right"></i></a></div>`;
      PC.refresh($('gateCard'));
    }

    function renderAll() { renderSubtitle(); renderNav(); renderBanner(); renderStepper(); renderDiscovery(); renderQuestions(); renderReqs(); renderScope(); renderGate(); renderMilestones(); renderEstimation(); setAssistant(); }

    /* ----------------------------------------------------------- progress */
    function runProgress(o) {
      let i = 0, timer, finished = false;
      const body = `<p class="text-sm text-muted">${o.sub}</p>
        <div class="pg-list">${o.steps.map((s, n) => `<div class="pg-step" data-n="${n}"><span class="pg-ic"></span><span>${s}</span></div>`).join('')}</div>
        <div class="progress progress-ai mt-4"><span id="pgBar" style="width:0%"></span></div>
        <div class="hint mt-2 mono">${esc(t('in.cli.line', { home: PC.projectCli('claude') }))}</div>`;
      const m = PC.modal({ title: o.title, width: 540, body, actions: [{ label: t('common.cancel'), kind: 'secondary' }], onClose: () => { if (!finished) clearTimeout(timer); } });
      const paint = () => {
        m.el.querySelectorAll('.pg-step').forEach((el, n) => {
          const st = n < i ? 'done' : n === i ? 'run' : 'pend';
          el.className = 'pg-step ' + (st === 'pend' ? '' : 'is-' + st);
          el.querySelector('.pg-ic').innerHTML = st === 'done' ? '<i data-lucide="check"></i>' : st === 'run' ? '<span class="spinner"></span>' : '';
        });
        const bar = m.el.querySelector('#pgBar'); if (bar) bar.style.width = Math.round(i / o.steps.length * 100) + '%';
        PC.refresh(m.el);
      };
      const tick = () => {
        paint();
        if (i >= o.steps.length) { finished = true; setTimeout(() => { m.close(); o.onDone(); }, 250); return; }
        i++; timer = setTimeout(tick, o.delay || 750);
      };
      i = 0; tick();
    }

    /* ---------------------------------------------------------- insights */
    const bi = k => ({ en: PC.i18n.dict.en[k], vi: PC.i18n.dict.vi[k] });
    const nextQid = () => 'Q-' + String(S.q.reduce((x, y) => Math.max(x, +y.id.slice(2) || 0), 0) + 1).padStart(2, '0');
    function addSuggested(mid, only) {
      const m = meetById(mid); if (!m || !m.sugg) return 0; let n = 0;
      m.sugg.forEach((s, i) => {
        if (s.added || (only != null && only !== i)) return;
        S.q.push({ id: nextQid(), src: mid, st: 'open', blocking: !!s.blocking, blocks: s.blocks, req: s.req || null, q: s.q, a: null });
        s.added = true; n++;
      });
      return n;
    }
    function extractInsights() {
      const pm = S.meet.filter(m => !m.pts), pd = S.docs.filter(d => !d.an);
      if (!pm.length && !pd.length) { PC.toast(t('in.x.none'), { icon: 'info' }); return; }
      runProgress({
        title: t('in.x.title'), sub: t('in.x.sub'),
        steps: [t('in.x.s1', { n: pm.length + pd.length }), t('in.x.s2'), t('in.x.s3', { v: brdLabel() }), t('in.x.s4')],
        onDone() {
          let pts = 0, qs = 0, candTx = null; const cfs = [];
          pm.forEach(m => {
            const x = (D.x && D.x[m.id]) || {};
            m.pts = clone(x.pts || [{ t: 'action', tx: bi('in.x.gen1') }, { t: 'req', tx: bi('in.x.gen2') }]).map(f => Object.assign(f, { ok: false }));
            m.sugg = clone(x.sugg || []);
            pts += m.pts.length; qs += m.sugg.length; S.openPts.add(m.id);
            if (x.cand && !candTx) candTx = x.cand;
          });
          pd.forEach(d => {
            const x = d.x || { sum: bi('in.ad.gen_sum'), f: [{ t: 'req', tx: bi('in.ad.gen1') }] };
            d.an = true; d.sum = x.sum; d.f = clone(x.f).map(f => Object.assign(f, { ok: false }));
            pts += d.f.length; S.openDocs.add(d.n);
            d.f.forEach(f => {
              if (!f.cf) return;
              if (f.cf.qn && !f.cf.q) { const id = nextQid(); S.q.push({ id, srcLabel: { en: d.n, vi: d.n }, st: 'open', blocking: !!f.cf.blocking, blocks: f.cf.blocks, req: null, q: f.cf.qn, a: null }); f.cf.q = id; }
              cfs.push(f);
            });
          });
          /* new findings make the findings register and everything built on it outdated */
          const mn = artById(IDS.meeting); if (pm.length && mn && S.art[mn.id].st !== 'not_started') S.art[mn.id].stale = true;
          const fr = artById(IDS.findings) || artById(IDS.disc); let stale = 0;
          if (fr && S.art[fr.id].st !== 'not_started' && !S.art[fr.id].stale) { S.art[fr.id].stale = true; stale = 1 + markStale(fr.id); }
          renderAll();
          const toFindings = () => { S.dview = 'findings'; S.ff = { src: 'all', type: 'all', only: 'rev' }; renderDiscovery(); go('s-disc'); };
          PC.modal({
            title: t('in.x.res.title'), width: 540,
            body: `<p class="text-sm text-muted">${t('in.x.res.sub')}</p>
              <div class="res-stats"><div class="stat"><span class="stat-label">${t('in.x.res.pts')}</span><span class="stat-value">${pts}</span></div><div class="stat"><span class="stat-label">${t('in.x.res.cf')}</span><span class="stat-value">${cfs.length}</span></div><div class="stat"><span class="stat-label">${t('in.x.res.q')}</span><span class="stat-value">${qs}</span></div></div>
              ${cfs.length ? `<div class="alert alert-warning" style="margin-bottom:var(--space-3)"><i data-lucide="git-compare-arrows"></i><div class="text-sm"><b>${t('in.x.res.cf_h')}</b>${cfs.map(f => `<div class="mt-1">${esc(tx(f.tx))} — <span class="text-muted">${esc(tx(f.cf.tx))}</span> → <span class="rq">${esc(f.cf.q || '')}</span></div>`).join('')}</div></div>` : ''}
              ${stale ? `<div class="alert alert-info" style="margin-bottom:var(--space-3)"><i data-lucide="refresh-cw"></i><div class="text-sm">${t('in.x.res.stale', { name: esc(artName(fr)), n: stale - 1 })}</div></div>` : ''}
              ${candTx ? `<div class="alert alert-info"><i data-lucide="lightbulb"></i><div class="text-sm">${esc(tx(candTx))}</div></div>` : ''}`,
            actions: qs ? [{ label: t('in.x.res.review_f'), kind: 'secondary', onClick: toFindings }, { label: t('in.x.res.add', { n: qs }), kind: 'primary', icon: 'list-plus', onClick: () => { pm.forEach(m => addSuggested(m.id)); renderAll(); PC.toast(t('in.q.t.bulk', { n: qs }), { icon: 'message-square-plus' }); go('s-q'); } }]
              : [{ label: t('common.close'), kind: 'secondary' }, { label: t('in.x.res.review_f'), kind: 'primary', icon: 'list-checks', onClick: toFindings }]
          });
        }
      });
    }
    function generateQuestions() {
      if (!D.genQ || !D.genQ.length) { PC.toast(t('in.q.gen_none'), { icon: 'info' }); return; }
      runProgress({
        title: t('in.gq.title'), sub: t('in.gq.sub'),
        steps: [t('in.gq.s1', { n: S.docs.length }), t('in.gq.s2'), t('in.gq.s3'), t('in.gq.s4')],
        onDone() {
          D.genQ.forEach(g => S.q.push({ id: nextQid(), srcLabel: bi('in.q.gen_src'), st: 'open', blocking: false, req: g.req || null, q: g.q, a: null }));
          renderAll(); PC.toast(t('in.q.t.bulk', { n: D.genQ.length }), { icon: 'message-square-plus', tone: 'success' }); go('s-q');
        }
      });
    }
    function draftRequirements() {
      if (pendingSources()) { PC.toast(t('in.r.draft_need'), { icon: 'triangle-alert', tone: 'warning' }); return; }
      ask('reqdraft', t('in.r.draft'));
    }

    /* ------------------------------------------------------------- modals */
    const kindOf = n => /\.(m4a|mp3|wav|mp4|mov)$/i.test(n) ? 'audio' : /\.(xlsx|csv)$/i.test(n) ? 'sheet' : /\.(vtt|srt|txt)$/i.test(n) ? 'transcript' : 'doc';
    const sizeOf = f => f.size > 1048576 ? (f.size / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(f.size / 1024)) + ' KB';
    function meetOptions(sel) { return S.meet.map(m => `<option value="${m.id}" ${m.id === sel ? 'selected' : ''}>${fd(m.date)} · ${esc(tx(m.title))}</option>`).join('') + `<option value="__new">${t('in.up.new')}</option>`; }
    function uploadModal() {
      let files = [];
      const m = PC.modal({
        title: t('in.up.title'), width: 560,
        body: `<div class="field"><label class="label">${t('in.up.meeting')}</label><select class="select" id="uMeet">${meetOptions(S.meet[0].id)}</select></div>
          <div class="field hidden" id="uNewWrap"><label class="label">${t('in.up.mtitle')}</label><input class="input" id="uTitle" placeholder="${esc(t('in.up.mtitle_ph'))}"></div>
          <div class="field"><div class="dropzone" id="uDrop"><i data-lucide="cloud-upload" class="icon-lg"></i><b>${t('in.up.drop')}</b><span class="hint">${t('in.up.formats')}</span></div>
            <input type="file" id="uFile" multiple hidden accept=".vtt,.srt,.txt,.docx,.pdf,.m4a,.mp3,.mp4,.wav"><div class="file-list" id="uList"></div><div class="hint">${t('in.up.path', { dir: dirTxt('sources\\meetings\\') })}</div></div>
          <label class="checkbox mt-4"><input type="checkbox" id="uAuto" checked>${t('in.up.auto')}</label>`,
        actions: [{ label: t('common.cancel'), kind: 'secondary' }, { label: t('in.up.ok'), kind: 'primary', icon: 'upload', onClick: ov => {
          if (!files.length) { const dz = ov.querySelector('#uDrop'); dz.style.borderColor = 'var(--danger)'; dz.querySelector('b').textContent = t('in.up.need'); return false; }
          let mt = meetById(ov.querySelector('#uMeet').value);
          if (!mt) { mt = { id: 'mx' + Date.now(), date: TODAY, type: 'other', dur: 30, where: null, roles: ROLES.slice(0, 2), title: { en: ov.querySelector('#uTitle').value.trim() || t('in.up.untitled'), vi: ov.querySelector('#uTitle').value.trim() || t('in.up.untitled') }, files: [], pts: null }; S.meet.push(mt); S.meet.sort((a, b) => b.date.localeCompare(a.date)); }
          files.forEach(f => mt.files.push({ k: kindOf(f.name), n: f.name }));
          mt.pts = mt.pts || null;
          const auto = ov.querySelector('#uAuto').checked;
          PC.toast(t('in.up.t', { n: files.length, m: esc(tx(mt.title)) }), { icon: 'upload' });
          renderAll();
          if (auto) setTimeout(extractInsights, 350);
        } }]
      });
      const sel = m.el.querySelector('#uMeet'), input = m.el.querySelector('#uFile'), dz = m.el.querySelector('#uDrop'), list = m.el.querySelector('#uList');
      sel.onchange = () => m.el.querySelector('#uNewWrap').classList.toggle('hidden', sel.value !== '__new');
      const draw = () => { list.innerHTML = files.map((f, i) => `<div class="file-row"><span class="file-tile ${kindOf(f.name) === 'audio' ? 'audio' : 'md'}" style="width:26px;height:26px"><i data-lucide="${FK[kindOf(f.name)]}" class="icon-sm"></i></span><span class="nm">${esc(f.name)}</span><span class="text-xs text-subtle">${esc(f.size)}</span><button class="btn btn-ghost btn-icon btn-sm" data-rm="${i}"><i data-lucide="x"></i></button></div>`).join(''); PC.refresh(list); list.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { files.splice(+b.dataset.rm, 1); draw(); }); };
      const add = fl => { [...fl].forEach(f => files.push({ name: f.name, size: sizeOf(f) })); dz.style.borderColor = ''; draw(); };
      dz.onclick = () => input.click();
      input.onchange = () => { add(input.files); input.value = ''; };
      dz.ondragover = e => { e.preventDefault(); dz.classList.add('is-over'); };
      dz.ondragleave = () => dz.classList.remove('is-over');
      dz.ondrop = e => { e.preventDefault(); dz.classList.remove('is-over'); add(e.dataTransfer.files); };
    }
    function notesModal() {
      const m = PC.modal({
        title: t('in.nt.title'), width: 580,
        body: `<div class="field"><label class="label">${t('in.nt.mtitle')}</label><input class="input" id="nTitle"></div>
          <div class="form-grid" style="margin-top:var(--space-3)"><div class="field"><label class="label">${t('in.nt.date')}</label><input class="input" type="date" id="nDate" value="${TODAY}"></div>
            <div class="field"><label class="label">${t('in.nt.type')}</label><select class="select" id="nType">${['workshop', 'interview', 'review', 'kickoff', 'change', 'other'].map(k => `<option value="${k}">${t('in.mt.' + k)}</option>`).join('')}</select></div></div>
          <div class="field"><label class="label">${t('in.nt.attendees')}</label><div class="role-pick">${ROLES.map(r => `<label><input type="checkbox" value="${r}" ${ROLES.indexOf(r) < 2 ? 'checked' : ''}>${t('in.role.' + r)}</label>`).join('')}</div></div>
          <div class="field"><label class="label">${t('in.nt.body')}</label><textarea class="textarea" id="nBody" rows="5" placeholder="${esc(t('in.nt.ph'))}"></textarea><div class="hint" id="nHint">${t('in.up.path', { dir: dirTxt('sources\\meetings\\') })}</div></div>
          <label class="checkbox mt-4"><input type="checkbox" id="nAuto" checked>${t('in.up.auto')}</label>`,
        actions: [{ label: t('common.cancel'), kind: 'secondary' }, { label: t('in.nt.ok'), kind: 'primary', icon: 'save', onClick: ov => {
          const title = ov.querySelector('#nTitle').value.trim(), body = ov.querySelector('#nBody').value.trim();
          if (!title || !body) { ov.querySelector('#nHint').innerHTML = `<span class="text-danger">${t('in.nt.need')}</span>`; return false; }
          const roles = [...ov.querySelectorAll('.role-pick input:checked')].map(i => i.value);
          S.meet.push({ id: 'mx' + Date.now(), date: ov.querySelector('#nDate').value || TODAY, type: ov.querySelector('#nType').value, dur: 45, where: null, roles: roles.length ? roles : ['kms'], title: { en: title, vi: title }, files: [{ k: 'notes', n: title + '.md' }], pts: null });
          S.meet.sort((a, b) => b.date.localeCompare(a.date));
          PC.toast(t('in.nt.t', { dir: dirTxt('sources\\meetings') }), { icon: 'notebook-pen' });
          const auto = ov.querySelector('#nAuto').checked;
          renderAll(); if (auto) setTimeout(extractInsights, 350);
        } }]
      });
      m.el.querySelector('#nTitle').focus();
    }

    function reqOptions(sel) { return `<option value="">${t('in.q.m.none')}</option>` + REQS.map(r => `<option value="${r.id}" ${r.id === sel ? 'selected' : ''}>${r.id}</option>`).join(''); }
    function questionModal(id) {
      const q = id ? S.q.find(x => x.id === id) : null;
      const m = PC.modal({
        title: q ? t('in.q.m.edit') : t('in.q.m.add'), width: 560,
        body: `${q ? `<div class="alert alert-info" style="margin-bottom:var(--space-3)"><i data-lucide="circle-help"></i><div class="text-sm"><b>${q.id}</b> · ${esc(tx(q.q))}</div></div>`
          : `<div class="field"><label class="label">${t('in.q.m.q')}</label><textarea class="textarea" id="qText" rows="2" placeholder="${esc(t('in.q.m.qph'))}"></textarea></div>
             <div class="form-grid" style="margin-top:var(--space-3)"><div class="field"><label class="label">${t('in.q.m.src')}</label><select class="select" id="qSrc">${S.meet.map(mm => `<option value="${mm.id}">${esc(tx(mm.title))}</option>`).join('')}<option value="">${t('in.q.m.other')}</option></select></div>
             <div class="field"><label class="label">${t('in.q.m.req')}</label><select class="select" id="qReq">${reqOptions('')}</select></div></div>
             <label class="checkbox mt-4"><input type="checkbox" id="qBlock">${t('in.q.m.block')}</label>`}
          ${q ? `<div class="field"><label class="label">${t('in.q.m.ans')}</label><textarea class="textarea" id="qAns" rows="3" placeholder="${esc(t('in.q.m.ph'))}">${q.a ? esc(tx(q.a)) : ''}</textarea></div>
            <div class="form-grid" style="margin-top:var(--space-3)"><div class="field"><label class="label">${t('in.q.m.status')}</label><select class="select" id="qSt">${['answered', 'assumption', 'open'].map(s => `<option value="${s}" ${(q.st === 'open' ? 'answered' : q.st) === s ? 'selected' : ''}>${t('in.q.m.st.' + s)}</option>`).join('')}</select></div>
            <div class="field"><label class="label">${t('in.q.m.req')}</label><select class="select" id="qReq">${reqOptions(q.req)}</select></div></div>` : ''}`,
        actions: [{ label: t('common.cancel'), kind: 'secondary' }, { label: t('common.save'), kind: 'primary', icon: 'check', onClick: ov => {
          if (q) {
            const a = ov.querySelector('#qAns').value.trim(), st = ov.querySelector('#qSt').value;
            if (st !== 'open' && !a) { ov.querySelector('#qAns').classList.add('is-invalid'); return false; }
            q.a = a ? { en: a, vi: a } : null; q.st = st; q.req = ov.querySelector('#qReq').value || q.req;
            PC.toast(t('in.q.t.saved', { id: q.id }), { icon: 'circle-check' });
          } else {
            const text = ov.querySelector('#qText').value.trim();
            if (!text) { ov.querySelector('#qText').classList.add('is-invalid'); return false; }
            const n = S.q.reduce((x, y) => Math.max(x, +y.id.slice(2)), 0) + 1; const nid = 'Q-' + String(n).padStart(2, '0');
            const src = ov.querySelector('#qSrc').value;
            S.q.push({ id: nid, src: src || undefined, srcLabel: src ? undefined : { en: t('in.q.m.other'), vi: t('in.q.m.other') }, st: 'open', blocking: ov.querySelector('#qBlock').checked, req: ov.querySelector('#qReq').value || null, q: { en: text, vi: text }, a: null });
            PC.toast(t('in.q.t.added', { id: nid }), { icon: 'message-square-plus' });
          }
          renderAll();
        } }]
      });
      const f = m.el.querySelector('textarea'); f && f.focus();
    }

    function reopenModal() {
      const m = PC.modal({
        title: t('in.reopen.title'), width: 560,
        body: `<div class="alert alert-warning" style="margin-bottom:var(--space-4)"><i data-lucide="triangle-alert"></i><div class="text-sm">${t('in.reopen.warn')}</div></div>
          <div class="field"><label class="label">${t('in.reopen.name')}</label><div class="row gap-2"><span class="tag mono">${nextCr()}</span><input class="input" id="crTitle" value="${esc(tx(D.cr.title))}"></div></div>
          <div class="field"><label class="label">${t('in.reopen.reason')}</label><textarea class="textarea" id="crReason" rows="3" placeholder="${esc(t('in.reopen.reason_ph'))}"></textarea></div>
          <div class="field"><label class="label">${t('in.reopen.imp')}</label><div class="role-pick">${[artById(IDS.brd)].concat(dependents(IDS.brd)).map(a => `<label><input type="checkbox" checked disabled>${esc(artName(a))}</label>`).join('')}</div></div>`,
        actions: [{ label: t('common.cancel'), kind: 'secondary' }, { label: t('in.reopen.ok'), kind: 'primary', icon: 'rotate-ccw', onClick: ov => {
          S.snap = JSON.stringify({ art: S.art, finalized: S.finalized, finalDate: S.finalDate, rebaselined: S.rebaselined });
          S.cr = { id: nextCr(), title: ov.querySelector('#crTitle').value.trim() };
          S.reopened = true; S.finalized = false;
          S.art.brd = { st: 'review', v: S.art.brd.v + 1, date: TODAY, stale: false, gen: true };
          markStale(IDS.brd);
          S.q.push({ id: nextQid(), src: undefined, srcLabel: { en: S.cr.id, vi: S.cr.id }, st: 'open', blocking: true, cr: true, req: null, q: { en: t('in.reopen.q', { cr: S.cr.id }), vi: t('in.reopen.q', { cr: S.cr.id }) }, a: null });
          PC.toast(t('in.t.reopened', { cr: S.cr.id, v: S.art.brd.v }), { icon: 'git-pull-request-arrow', tone: 'warning' });
          renderAll();
        } }]
      });
      m.el.querySelector('#crReason').focus();
    }
    function discardCR() {
      const s = JSON.parse(S.snap);
      S.art = s.art; S.finalized = s.finalized; S.finalDate = s.finalDate; S.rebaselined = s.rebaselined;
      S.q = S.q.filter(q => !q.cr); S.reopened = false; S.cr = null; S.snap = null;
      PC.toast(t('in.t.discarded'), { icon: 'undo-2' }); renderAll();
    }

    function finalizeModal() {
      PC.modal({
        title: t('in.fin.title'), width: 500,
        body: `<p class="text-sm text-muted">${t('in.fin.body', { brd: S.art.brd.v, scope: S.art.scope.v, sow: S.art.sow.v })}</p>`,
        actions: [{ label: t('common.cancel'), kind: 'secondary' }, { label: t('in.fin.ok'), kind: 'primary', icon: 'rocket', onClick: () => {
          if (S.cr) { S.rebaselined = S.cr.id; S.crs += 1; }
          S.finalized = true; S.finalDate = TODAY; S.reopened = false; S.cr = null; S.snap = null;
          PC.toast(t('in.t.finalized'), { icon: 'lock', tone: 'success' }); renderAll();
          setTimeout(() => PC.go('scaffolding'), 900);
        } }]
      });
    }

    /* ---------------------------------------------------------- artifacts */
    const FMT = [['docx', 'file-type-2', 'DOCX'], ['pdf', 'file-text', 'PDF'], ['md', 'file-code-2', 'Markdown'], ['pptx', 'presentation', 'PPTX']];
    function exportAll(anchor) {
      PC.popover(anchor, FMT.map(f => `<button class="menu-item" data-v="${f[0]}"><i data-lucide="${f[1]}"></i><span>${t('in.exp.pkg.' + f[0])}</span></button>`).join(''), v => {
        PC.toast(t('in.t.exported_all', { n: ARTS.length, fmt: v.toUpperCase(), dir: '<span class="mono">' + dirTxt('artifacts\\exports') + '</span>' }), { icon: 'package-check' });
      });
    }
    function generate(id) {
      const a = artById(id), s = S.art[id], nv = s.v + 1;
      const path = DIR + '\\artifacts\\' + slug(a) + '\\v' + nv + '.md';
      runProgress({
        title: t('in.gen.title'), sub: t('in.gen.sub', { name: '<b>' + esc(artName(a)) + '</b>' }),
        steps: [t('in.gen.s1', { n: Math.max(3, srcCount()) }), t('in.gen.s2'), t('in.gen.s3'), t('in.gen.s4', { path: '<span class="mono">' + esc(path) + '</span>' })], delay: 800,
        onDone() {
          S.art[id] = { st: 'review', v: nv, date: TODAY, stale: false, gen: true };
          const n = markStale(id);
          PC.toast(t('in.t.generated', { name: esc(artName(a)), v: nv }), { icon: 'sparkles', tone: 'success' });
          if (n) setTimeout(() => PC.toast(t('in.t.stale', { n, names: dependents(id).filter(x => S.art[x.id].stale).map(artShort).join(', ') }), { icon: 'refresh-cw', tone: 'warning' }), 500);
          renderAll();
        }
      });
    }

    /* one AI run drafts (or updates) every artifact of the step, each from its own template */
    function generateStep(i) {
      const arts = stepArts(i); if (!arts.length) return;
      const names = arts.map(a => '<b>' + esc(artName(a)) + '</b>').join(', ');
      const tpls = arts.filter(a => a.cfg.file).map(a => a.cfg.file.name);
      runProgress({
        title: t('in.gen.title'), sub: t('in.gen.sub', { name: names }),
        steps: [t('in.gen.s1', { n: Math.max(3, srcCount()) }), tpls.length ? t('in.gen.s_tpl', { f: esc(tpls.join(', ')) }) : t('in.gen.s2'), t('in.gen.s3'), t('in.gen.s4', { path: '<span class="mono">' + esc(DIR + '\\artifacts\\') + '</span>' })], delay: 800,
        onDone() {
          arts.forEach(a => { const s = S.art[a.id]; S.art[a.id] = { st: 'review', v: s.v + 1, date: TODAY, stale: false, gen: true }; });
          const n = markStale(arts[0].id);
          PC.toast(t('in.t.generated_step', { step: t('in.step.' + (i + 1)), n: arts.length }), { icon: 'sparkles', tone: 'success' });
          if (n) setTimeout(() => PC.toast(t('in.t.stale', { n, names: dependents(arts[0].id).filter(x => S.art[x.id].stale).map(artShort).join(', ') }), { icon: 'refresh-cw', tone: 'warning' }), 500);
          renderAll();
        }
      });
    }

    /* -------------------------------------------------------- scope logic */
    function findItem(id) { for (const k of ['in', 'later', 'out']) { const i = S.sc[k].findIndex(x => x.id === id); if (i >= 0) return { k, i, item: S.sc[k][i] }; } }
    function moveItem(id, to, silent) {
      const f = findItem(id); if (!f || f.k === to) return;
      S.sc[f.k].splice(f.i, 1); S.sc[to].push(f.item);
      renderScope(); renderReqs(); renderGate(); renderNav();
      if (!silent) PC.toast(t('in.sc.moved', { to: t(SC_META[to][1]) }), { icon: 'move-right' });
    }
    function addScope(k, el) {
      const v = el.value.trim(); if (!v) return;
      S.sc[k].push({ id: 's' + Date.now(), tx: { en: v, vi: v }, req: [] }); el.value = '';
      renderScope(); renderGate(); PC.toast(t('in.sc.added', { to: t(SC_META[k][1]) }), { icon: 'plus' });
      const again = document.querySelector('[data-add="' + k + '"]'); if (again) again.focus();
    }
    function addList(l, el) {
      const v = el.value.trim(); if (!v) return;
      if (l === 'asm') S.asm.push({ id: 'A-' + String(S.asm.length + 1).padStart(2, '0'), tx: { en: v, vi: v }, ok: false });
      else S.risk.push({ id: 'R-' + String(S.risk.length + 1).padStart(2, '0'), sev: 'med', tx: { en: v, vi: v }, mit: null });
      renderScope();
      const again = document.querySelector('[data-addlist="' + l + '"]'); if (again) again.focus();
    }

    /* ---------------------------------------------------------- assistant */
    function setAssistant() {
      PC.assistant.setContext([{ icon: 'compass', label: t('phase.initial') }, { icon: 'file-text', label: brdLabel() }, { icon: 'paperclip', label: t('in.ctx.sources', { n: srcCount() }) }, { icon: 'mic', label: t('in.ctx.meet', { n: S.meet.length }) }]);
      PC.assistant.setSuggestions([t('in.sg1'), t('in.sg2'), t('in.sg3')]);
    }
    function ask(kind, label) {
      const now = new Date(); const time = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
      PC.assistant.open();
      PC.assistant.push({ role: 'user', time, text: esc(label) });
      const ai = D.ai || {};
      const html = kind === 'ms' ? msReply() : kind === 'est' ? estReply() : kind === 'gaps' ? (REQS.length ? tx(ai.gaps) : t('in.r.nogaps')) : kind === 'questions' ? tx(ai.questions) : kind === 'needs' ? t('in.r.needs', { v: brdV(), n: nonBlockingOpen() }) : kind === 'summ' ? tx(ai.summ) : kind === 'reqdraft' ? t('in.r.reqdraft', { n: (S.meet.find(m => m.pts) || { pts: [] }).pts.length }) : t('in.r.default', { v: brdV(), n: qCount('open') });
      PC.assistant.reply(html, { time });
    }
    function msReply() {
      if (!S.ms.length) return t('in.r.ms_none');
      const r = S.ms.find(m => m.st === 'at_risk');
      if (r) return t('in.r.ms', { id: r.id, name: esc(tx(r.name)), fc: fd(r.fc || r.date), d: fd(r.date), why: esc(tx(r.d)) });
      const n = S.ms.find(m => m.st !== 'done') || S.ms[S.ms.length - 1];
      return t('in.r.ms_ok', { id: n.id, name: esc(tx(n.name)), d: fd(n.date), n: fmtN(n.h), acc: esc(tx(n.acc)) });
    }
    function estReply() {
      const E = PL.est; if (!E) return t('in.r.est_none');
      const total = E.areas.reduce((s, x) => s + x[1], 0), top = E.areas.slice().sort((a, b) => b[1] - a[1])[0];
      return t('in.r.est', { area: esc(tx(top[0])), h: fmtN(top[1]), pct: Math.round(top[1] / total * 100), low: fmtN(E.low), high: fmtN(E.high), up: Math.round((E.high / E.likely - 1) * 100) });
    }
    const nextCr = () => 'CR-' + pad2(S.crs + 1);
    /* jump to a section: switch to the tab that holds it, then scroll unless it opens the tab */
    function go(id) {
      const el = $(id); if (!el) return;
      const panel = el.closest('.tab-panel');
      if (panel) setTab(panel.dataset.panel);
      if (!panel || panel.querySelector('.section') !== el) requestAnimationFrame(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }

    /* ------------------------------------------------------------- events */
    document.addEventListener('click', e => {
      const tb = e.target.closest('[data-tab]'); if (tb) { openTab(tb.dataset.tab); return; }
      const g = e.target.closest('[data-go]'); if (g) { go(g.dataset.go); return; }
      const a = e.target.closest('[data-act]'); if (!a) return;
      const id = a.dataset.id;
      switch (a.dataset.act) {
        case 'ask-top': ask('default', t('in.ask')); break;
        case 'g': ask(a.dataset.g, t({ questions: 'in.g.p1', gaps: 'in.g.p2', needs: 'in.g.p3', ms: 'in.ms.ask', est: 'in.es.ask' }[a.dataset.g])); break;
        case 'genq': generateQuestions(); break;
        case 'draftreq': draftRequirements(); break;
        case 'sugg-add': { const n = addSuggested(id, +a.dataset.i); renderAll(); if (n) PC.toast(t('in.q.t.bulk', { n }), { icon: 'message-square-plus' }); break; }
        case 'sugg-all': { const n = addSuggested(id); renderAll(); if (n) { PC.toast(t('in.q.t.bulk', { n }), { icon: 'message-square-plus' }); go('s-q'); } break; }
        case 'gaps': ask('gaps', t('in.g.p2')); break;
        case 'export-all': exportAll(a); break;
        case 'upload': uploadModal(); break;
        case 'notes': notesModal(); break;
        case 'extract': extractInsights(); break;
        case 'pts': S.openPts.has(id) ? S.openPts.delete(id) : S.openPts.add(id); renderMeetings(); break;
        case 'more-meet': S.showAllMeet = !S.showAllMeet; renderMeetings(); break;
        case 'openfile': PC.toast(t('in.m.open', { f: '<b>' + esc(a.dataset.n) + '</b>' }), { icon: 'file-text' }); break;
        case 'qf': S.qFilter = a.dataset.f; renderQuestions(); break;
        case 'q-add': questionModal(); break;
        case 'q-answer': questionModal(id); break;
        case 'sc-menu': { const f = findItem(id); PC.popover(a, `<div class="menu-label">${t('in.sc.move')}</div>` + ['in', 'later', 'out'].filter(k => k !== f.k).map(k => `<button class="menu-item" data-v="${k}"><span class="dot ${SC_META[k][0]}"></span><span>${t(SC_META[k][1])}</span></button>`).join('') + `<div class="menu-sep"></div><button class="menu-item" data-v="__rm"><i data-lucide="trash-2"></i><span>${t('in.sc.remove')}</span></button>`, v => { if (v === '__rm') { S.sc[f.k].splice(f.i, 1); renderScope(); renderReqs(); renderGate(); } else moveItem(id, v); }); break; }
        case 'sc-add': addScope(a.dataset.k, document.querySelector('[data-add="' + a.dataset.k + '"]')); break;
        case 'list-add': addList(a.dataset.l, document.querySelector('[data-addlist="' + a.dataset.l + '"]')); break;
        case 'asm-toggle': { const x = S.asm.find(i => i.id === id); x.ok = !x.ok; renderScope(); break; }
        case 'gen': generate(id); break;
        case 'gen-step': generateStep(+a.dataset.step); break;
        case 'add-doc': addDocsModal(); break;
        case 'dv': S.dview = a.dataset.v; renderDiscovery(); break;
        case 'out-pv': previewOut(a.dataset.k); break;
        case 'doc-open': { const n = a.dataset.n; S.openDocs.has(n) ? S.openDocs.delete(n) : S.openDocs.add(n); renderDocs(); break; }
        case 'ff-src': S.ff.src = a.dataset.v; renderFindings(); break;
        case 'ff-only': S.ff.only = a.dataset.v; renderFindings(); break;
        case 'f-ok': { const x = findingById(id); if (x.f) x.f.ok = true; renderAll(); break; }
        case 'f-ok-all': { const n = allFindings().filter(x => !x.f.ok).map(x => { x.f.ok = true; return 1; }).length; PC.toast(t('in.f2.t.reviewed', { n }), { icon: 'check-check', tone: 'success' }); renderAll(); break; }
        case 'f-q': { const x = findingById(id); if (!x.f) break; const qid = nextQid(); S.q.push({ id: qid, srcLabel: { en: x.label, vi: x.label }, st: 'open', blocking: true, blocks: 'scope', req: null, q: { en: t('in.f2.q_tpl', { a: tx(x.f.tx), b: tx(x.f.cf.tx) }), vi: t('in.f2.q_tpl', { a: tx(x.f.tx), b: tx(x.f.cf.tx) }) }, a: null }); x.f.cf.q = qid; PC.toast(t('in.f2.t.q', { id: qid }), { icon: 'message-square-plus' }); renderAll(); break; }
        case 'reopen': reopenModal(); break;
        case 'discard': discardCR(); break;
        case 'gate-go': if (a.classList.contains('is-disabled')) { e.preventDefault(); break; } if (!S.finalized) { e.preventDefault(); if (!a.classList.contains('is-disabled')) finalizeModal(); } break;
      }
    });
    document.addEventListener('change', e => { if (e.target.id === 'ffType') { S.ff.type = e.target.value; renderFindings(); } });
    document.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      const el = e.target; if (!el.matches) return;
      if (el.matches('[data-add]')) { e.preventDefault(); addScope(el.dataset.add, el); }
      else if (el.matches('[data-addlist]')) { e.preventDefault(); addList(el.dataset.addlist, el); }
    });
    /* drag & drop between scope lists */
    let dragId = null;
    document.addEventListener('dragstart', e => { const it = e.target.closest && e.target.closest('.sc-item'); if (!it) return; dragId = it.dataset.id; it.classList.add('dragging'); try { e.dataTransfer.setData('text/plain', dragId); e.dataTransfer.effectAllowed = 'move'; } catch (err) {} });
    document.addEventListener('dragend', () => { dragId = null; document.querySelectorAll('.sc-item.dragging').forEach(x => x.classList.remove('dragging')); document.querySelectorAll('.sc-col.is-over').forEach(x => x.classList.remove('is-over')); });
    document.addEventListener('dragover', e => { const c = e.target.closest && e.target.closest('.sc-col'); if (!c || !dragId) return; e.preventDefault(); document.querySelectorAll('.sc-col.is-over').forEach(x => { if (x !== c) x.classList.remove('is-over'); }); c.classList.add('is-over'); });
    document.addEventListener('drop', e => { const c = e.target.closest && e.target.closest('.sc-col'); if (!c || !dragId) return; e.preventDefault(); const id = dragId; dragId = null; moveItem(id, c.dataset.col); });

    const SKIPPED = PC.phaseStatus('initial') === 'skipped';
    function renderSkipped() {
      const phase = t('phase.' + P.phase);
      document.querySelector('.canvas-inner').innerHTML = `<div class="page-header"><div>
          <span class="phase-chip phase-initial">${t('phase.initial')}</span>
          <h1 class="mt-2">${t('in.title')} <span class="badge badge-outline" style="vertical-align:middle"><i data-lucide="skip-forward"></i>${t('in.skip.badge')}</span></h1>
          <div class="subtitle">${t('in.skip.sub', { name: esc(P.name) })}</div></div></div>
        <section class="card"><div class="empty">
          <span class="empty-icon"><i data-lucide="skip-forward"></i></span>
          <div><b style="color:var(--fg-strong)">${t('in.skip.title')}</b><div class="text-sm" style="max-width:520px;margin-top:4px">${t('in.skip.text', { phase })}</div></div>
          <div class="row gap-2 wrap" style="justify-content:center">
            <a class="btn btn-primary btn-sm" href="${PC.href((P.phase === 'sdlc' ? 'development' : 'scaffolding') + '?p=' + P.id)}"><i data-lucide="arrow-right"></i>${t('in.skip.go', { phase })}</a>
            <a class="btn btn-secondary btn-sm" href="#/sources?p=${P.id}"><i data-lucide="paperclip"></i>${t('in.skip.sources')}</a></div>
        </div></section>`;
      PC.refresh(document.querySelector('.canvas-inner'));
      PC.assistant.setContext([{ icon: 'skip-forward', label: t('in.skip.ctx') }, { icon: 'route', label: phase }]);
    }
    const renderPage = () => SKIPPED ? renderSkipped() : renderAll();

    PC.onReady(renderPage);
    document.addEventListener('pc:route', e => { if (!SKIPPED) showTab(e.detail.sub); });
    document.addEventListener('pc:lang', renderPage);
  
  },
});
