PC.screen('assistant', {
  shell: 'home',
  nav: 'chats',
  crumb: 'nav.chats.all',
  assistant: 'none',
  css: `
    /* ===== Assistant (full page) — page-only styles, semantic tokens only ===== */
    .ac-wrap { container-type: inline-size; container-name: ac; height: 100%; }
    .ac { height: 100%; display: flex; flex-direction: column; position: relative; overflow: hidden; }
    .ac > .conv { flex: 1; }

    .cli-b { height: 17px; padding: 0 5px; border-radius: var(--radius-xs); font-size: 9.5px; font-weight: var(--weight-semibold); display: inline-flex; align-items: center; background: none; border: 1px solid var(--border-default); color: var(--fg-muted); white-space: nowrap; }

    /* ---- conversation ---- */
    .conv { display: flex; flex-direction: column; min-width: 0; min-height: 0; background: var(--bg-surface); position: relative; }
    .conv-head { display: flex; align-items: center; gap: var(--space-3); padding: 10px var(--space-5); border-bottom: 1px solid var(--border-default); background: var(--bg-surface); }
    .conv-head h3 { font-size: var(--text-md); }
    .conv-head .sub { font-size: var(--text-xs); color: var(--fg-subtle); display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .conv-head .sub .phase-chip { height: 18px; font-size: 9px; }
    .thread { flex: 1; overflow: auto; min-height: 0; scroll-behavior: smooth; }
    .t-in { max-width: 760px; margin: 0 auto; padding: var(--space-6) var(--space-6) var(--space-4); display: flex; flex-direction: column; gap: var(--space-6); }
    .m { display: flex; gap: 12px; min-width: 0; }
    .m .avatar { width: 28px; height: 28px; margin-top: 2px; }
    .m-body { flex: 1; min-width: 0; font-size: 14px; line-height: 1.7; }
    .m-meta { display: flex; align-items: center; gap: 8px; font-size: var(--text-xs); color: var(--fg-faint); margin-bottom: 4px; }
    .m-meta b { color: var(--fg-strong); font-size: var(--text-sm); font-weight: var(--weight-semibold); }
    .m.user { justify-content: flex-end; }
    .m.user .m-body { flex: 0 1 auto; max-width: 86%; }
    .m.user .bubble { background: var(--bg-surface-2); border: 1px solid var(--border-default); color: var(--fg-default); border-radius: var(--radius-lg); padding: 8px 12px; white-space: pre-wrap; word-break: break-word; }
    .m.user .m-meta { justify-content: flex-end; }
    .u-chips { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 6px; justify-content: flex-end; }
    .md p { margin: 0 0 10px; } .md p:last-child { margin-bottom: 0; }
    .md ul, .md ol { margin: 0 0 10px; padding-left: 22px; } .md li { margin: 3px 0; } .md li::marker { color: var(--fg-faint); }
    .md code { font-size: 12px; padding: 1px 6px; border-radius: var(--radius-xs); background: var(--bg-surface-3); }
    .md table { width: 100%; border-collapse: collapse; font-size: var(--text-sm); margin: 4px 0 12px; border: 1px solid var(--border-default); display: table; }
    .md th { text-align: left; font-size: var(--text-xs); font-weight: 500; color: var(--fg-subtle); background: var(--bg-surface-2); padding: 8px 12px; border-bottom: 1px solid var(--border-default); }
    .md td { padding: 8px 12px; border-bottom: 1px solid var(--border-subtle); } .md tr:last-child td { border-bottom: 0; }
    .md h4 { margin: 14px 0 6px; }
    .caret::after { content: ""; display: inline-block; width: 7px; height: 15px; margin-left: 2px; vertical-align: -2px; background: var(--brand); border-radius: 1px; animation: caretb 1s steps(2) infinite; }
    @keyframes caretb { 50% { opacity: 0; } }
    .m-acts { display: flex; gap: 2px; margin-top: 8px; }
    .m-acts .btn { color: var(--fg-faint); }

    /* blocks */
    .blk { margin: 10px 0; }
    .tool { border: 1px solid var(--border-default); border-radius: var(--radius-md); background: var(--bg-surface); overflow: hidden; }
    .tool-h { display: flex; align-items: center; gap: 8px; width: 100%; border: 0; background: none; padding: 8px 12px; cursor: pointer; text-align: left; font-size: var(--text-xs); color: var(--fg-muted); }
    .tool-h:hover { background: var(--bg-hover); }
    .tool-h .l { font-weight: var(--weight-semibold); color: var(--fg-default); white-space: nowrap; }
    .tool-h code { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11px; color: var(--fg-subtle); background: none; padding: 0; }
    .tool-h .st { display: inline-flex; align-items: center; gap: 5px; color: var(--success-fg); font-weight: 500; white-space: nowrap; }
    .tool-h .chev { transition: transform var(--dur-fast); } .tool.is-open .chev { transform: rotate(180deg); }
    .tool-b { display: none; padding: 0 10px 10px; } .tool.is-open .tool-b { display: block; }
    .tool-b .terminal { white-space: pre-wrap; word-break: break-all; font-size: 11.5px; }
    .cites { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .cites .lbl { font-size: var(--text-2xs); font-weight: 600; text-transform: uppercase; letter-spacing: .06em; color: var(--fg-faint); margin-right: 2px; }
    .cite { display: inline-flex; align-items: center; gap: 6px; height: 22px; padding: 0 7px 0 6px; border-radius: var(--radius-xs); border: 1px solid var(--border-default); background: var(--bg-surface); font-size: var(--text-xs); color: var(--fg-muted); text-decoration: none !important; max-width: 100%; }
    .cite:hover { border-color: var(--brand); color: var(--brand-fg); }
    .cite svg { width: 12px; height: 12px; } .cite b { font-weight: 500; color: var(--fg-default); } .cite:hover b { color: inherit; }
    .acard { display: flex; align-items: center; gap: 12px; padding: 10px 12px; border: 1px solid var(--border-default); border-radius: var(--radius-md); background: var(--bg-surface); }
    /* plain glyphs, no colored icon tiles (rule 5) */
    .ac .file-tile, .cmp-menu .file-tile { background: none !important; border: 0 !important; color: var(--fg-subtle) !important; width: 18px; height: 18px; border-radius: 0; flex-shrink: 0; }
    .acard .t { font-size: var(--text-sm); font-weight: var(--weight-semibold); color: var(--fg-strong); line-height: 1.35; }
    .acard .s { font-size: var(--text-xs); color: var(--fg-subtle); display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .acard .acts { display: flex; gap: 6px; flex-shrink: 0; }
    .dif .diff { font-size: 11.5px; } .dif .diff-line { white-space: pre-wrap; word-break: break-word; grid-template-columns: 34px 34px 1fr; }
    .dif .diff-line > span:nth-child(-n+2) { white-space: nowrap; }
    .plan { border: 1px solid var(--border-default); border-radius: var(--radius-md); background: var(--bg-surface); overflow: hidden; }
    .plan-h { display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-bottom: 1px solid var(--border-subtle); font-size: var(--text-sm); font-weight: var(--weight-semibold); color: var(--fg-strong); }
    .plan-h .progress { width: 80px; margin-left: auto; height: 5px; } .plan-h .n { font-size: var(--text-xs); color: var(--fg-subtle); font-weight: 500; font-variant-numeric: tabular-nums; }
    .plan-i { display: flex; align-items: flex-start; gap: 10px; padding: 8px 14px; font-size: var(--text-sm); cursor: pointer; }
    .plan-i + .plan-i { border-top: 1px solid var(--border-subtle); }
    .plan-i:hover { background: var(--bg-hover); }
    .plan-i input { margin-top: 3px; accent-color: var(--brand); width: 15px; height: 15px; }
    .plan-i.done span { color: var(--fg-subtle); text-decoration: line-through; }
    .plan-f { display: flex; gap: 8px; padding: 10px 14px; border-top: 1px solid var(--border-subtle); background: var(--bg-surface-2); }
    .tool.running .st { color: var(--fg-subtle); }

    /* empty state */
    .hero { max-width: 760px; margin: 0 auto; padding: 12vh var(--space-6) var(--space-6); text-align: center; }
    .hero .orb { display: flex; justify-content: center; margin: 0 auto 12px; color: var(--brand-fg); }
    .hero .orb svg { width: 24px; height: 24px; }
    .hero h2 { margin-bottom: 6px; font-size: var(--text-xl); } .hero p { color: var(--fg-muted); }
    .sg-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1px; margin-top: var(--space-6); text-align: left; background: var(--border-subtle); border: 1px solid var(--border-default); border-radius: var(--radius-lg); overflow: hidden; }
    .sg { padding: 12px 14px; background: var(--bg-surface); cursor: pointer; display: flex; gap: 10px; align-items: flex-start; }
    .sg:hover { background: var(--bg-hover); }
    .sg .file-tile { margin-top: 1px; } .sg b { display: block; font-size: var(--text-sm); color: var(--fg-strong); font-weight: var(--weight-medium); } .sg span.d { font-size: var(--text-xs); color: var(--fg-subtle); }

    /* composer */
    .cmp-wrap { max-width: 760px; width: 100%; margin: 0 auto; padding: 0 var(--space-6) var(--space-4); position: relative; }
    .cmp { border: 1px solid var(--border-strong); border-radius: var(--radius-md); background: var(--bg-surface); transition: border-color var(--dur-fast), box-shadow var(--dur-fast); }
    .cmp:focus-within { border-color: var(--border-focus); box-shadow: var(--shadow-focus); }
    .cmp textarea { display: block; width: 100%; border: 0; outline: none; background: transparent; resize: none; padding: 14px 16px 6px; min-height: 52px; max-height: 200px; font-size: 14px; line-height: 1.6; }
    .cmp-chips { display: flex; gap: 6px; flex-wrap: wrap; padding: 10px 12px 0; }
    .chip { display: inline-flex; align-items: center; gap: 6px; height: 24px; padding: 0 4px 0 8px; border-radius: var(--radius-sm); background: var(--bg-surface-3); border: 1px solid var(--border-subtle); font-size: var(--text-xs); color: var(--fg-default); }
    .chip svg { width: 12px; height: 12px; color: var(--fg-subtle); }
    .chip button { border: 0; background: none; cursor: pointer; width: 16px; height: 16px; padding: 0; color: var(--fg-subtle); display: inline-flex; align-items: center; justify-content: center; border-radius: 4px; } .chip button:hover { background: var(--bg-hover); color: var(--fg-default); }
    .chip.static { padding-right: 8px; }
    .cmp-bar { display: flex; align-items: center; gap: 2px; padding: 4px 8px 8px; }
    .pill { height: 26px; padding: 0 8px; border: 0; border-radius: var(--radius-sm); background: var(--bg-surface-2); color: var(--fg-muted); font-size: var(--text-xs); font-weight: 500; display: inline-flex; align-items: center; gap: 6px; cursor: pointer; white-space: nowrap; }
    .pill:hover { background: var(--bg-surface-3); color: var(--fg-default); }
    .pill.mode-edit, .pill.mode-agent { color: var(--fg-default); box-shadow: inset 0 0 0 1px var(--border-strong); }
    .cmp-wrap .as-usage { width: 100%; margin: 0 0 6px; }
    .sendb { margin-left: 6px; width: 32px; height: 32px; border: 0; border-radius: var(--radius-md); background: var(--brand); color: var(--fg-on-brand); display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
    .sendb:hover { background: var(--brand-hover); } .sendb:disabled { background: var(--bg-surface-3); color: var(--fg-faint); cursor: default; }
    .sendb.stop { background: var(--fg-strong); color: var(--bg-surface); }
    .cmp-hint { text-align: center; font-size: var(--text-2xs); color: var(--fg-faint); margin-top: 8px; }
    .cmp-menu { position: absolute; left: var(--space-6); right: var(--space-6); bottom: calc(100% - 10px); z-index: 20; background: var(--bg-surface); border: 1px solid var(--border-default); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); padding: 6px; max-height: 300px; overflow: auto; animation: popIn var(--dur-fast) var(--ease-out); }
    .cmp-menu .mi { display: flex; align-items: center; gap: 12px; padding: 7px 10px; border-radius: var(--radius-sm); cursor: pointer; font-size: var(--text-sm); }
    .cmp-menu .mi.is-on, .cmp-menu .mi:hover { background: var(--bg-active); }
    .cmp-menu .mi code { font-weight: 600; color: var(--brand-fg); min-width: 82px; background: none; padding: 0; font-size: 12.5px; }
    .cmp-menu .mi .d { color: var(--fg-subtle); font-size: var(--text-xs); }

    /* ---- context pane ---- */
    .cx { padding: var(--space-4); border-bottom: 1px solid var(--border-subtle); }
    .cx-h { display: flex; align-items: center; justify-content: space-between; font-size: var(--text-2xs); font-weight: var(--weight-semibold); text-transform: uppercase; letter-spacing: .08em; color: var(--fg-subtle); margin-bottom: 10px; }
    .kv { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 4px 0; font-size: var(--text-sm); }
    .kv .k { color: var(--fg-subtle); font-size: var(--text-xs); } .kv .v { color: var(--fg-default); font-weight: 500; text-align: right; min-width: 0; }
    .path { display: flex; align-items: center; gap: 6px; padding: 6px 8px 6px 10px; border-radius: var(--radius-sm); background: var(--code-bg); border: 1px solid var(--border-subtle); font-family: var(--font-mono); font-size: 11px; color: var(--fg-default); }
    .path span { flex: 1; min-width: 0; overflow-wrap: anywhere; line-height: 1.45; }
    .note { font-size: var(--text-xs); color: var(--fg-subtle); margin-top: 8px; line-height: 1.5; display: flex; gap: 6px; }
    .note svg { width: 13px; height: 13px; margin-top: 2px; color: var(--success-fg); }
    .tokbar { display: flex; height: 6px; border-radius: 1px; overflow: hidden; background: var(--bg-surface-3); margin: 6px 0 10px; }
    .tokbar i { display: block; height: 100%; } .tokbar .a { background: var(--brand); } .tokbar .b { background: var(--accent-purple); } .tokbar .c { background: var(--accent-teal); }
    .dotk { width: 8px; height: 8px; border-radius: 2px; display: inline-block; margin-right: 6px; } .dotk.a { background: var(--brand); } .dotk.b { background: var(--accent-purple); } .dotk.c { background: var(--accent-teal); }
    .a-row { display: flex; align-items: center; gap: 8px; padding: 6px 8px; margin: 0 -8px; border-radius: var(--radius-md); font-size: var(--text-sm); }
    .a-row:hover { background: var(--bg-hover); } .a-row .file-tile { background: none !important; color: var(--fg-subtle) !important; width: 18px; height: 18px; }
    .a-row a { color: inherit; text-decoration: none !important; flex: 1; min-width: 0; } .a-row .x { opacity: 0; } .a-row:hover .x { opacity: 1; }

    @container ac (max-width: 860px) {
      .t-in, .cmp-wrap { padding-left: var(--space-4); padding-right: var(--space-4); }
      .sg-grid { grid-template-columns: minmax(0, 1fr); }
      .acard { flex-wrap: wrap; }
    }
    .h-title { display: inline-flex; align-items: center; gap: 4px; max-width: 100%; min-width: 0; padding: 2px 6px; margin: -2px -6px; border: 0; border-radius: var(--radius-sm); background: transparent; cursor: pointer; color: inherit; }
    .h-title:hover { background: var(--bg-hover); }
    .h-title svg { flex-shrink: 0; color: var(--fg-subtle); }
    .scope-pick { display: inline-flex; align-items: center; gap: 6px; height: 22px; padding: 0 6px 0 3px; border: 1px solid var(--border-default); border-radius: var(--radius-sm); background: var(--bg-surface); color: var(--fg-default); font-size: var(--text-2xs); font-weight: var(--weight-medium); cursor: pointer; max-width: 260px; }
    .scope-pick:hover { border-color: var(--brand); }
    .scope-pick svg { flex-shrink: 0; color: var(--fg-subtle); }
    .sc-av { width: 18px; height: 18px; border-radius: 5px; font-size: 7.5px; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; }
    .sc-av.none { background: var(--bg-surface-3); color: var(--fg-muted); } .sc-av.none svg { width: 11px; height: 11px; }
    .sc-item .count { margin-left: auto; padding-left: 12px; font-size: var(--text-2xs); color: var(--fg-faint); }
    .hist { display: flex; flex-direction: column; max-height: min(620px, calc(100vh - 140px)); margin: -6px; }
    .hist-top { display: flex; gap: 8px; align-items: center; padding: 10px; border-bottom: 1px solid var(--border-subtle); flex-shrink: 0; }
    .hist-scopes { display: flex; flex-wrap: wrap; gap: 6px; padding: 8px 10px; border-bottom: 1px solid var(--border-subtle); flex-shrink: 0; }
    .hf { display: inline-flex; align-items: center; gap: 6px; height: 26px; padding: 0 8px 0 4px; border: 1px solid var(--border-default); border-radius: var(--radius-sm); background: var(--bg-surface); font-size: var(--text-2xs); font-weight: var(--weight-medium); color: var(--fg-muted); cursor: pointer; white-space: nowrap; flex-shrink: 0; }
    .hf.all { padding-left: 8px; }
    .hf:hover { color: var(--fg-default); border-color: var(--fg-faint); }
    .hf.is-on { background: var(--brand-soft); border-color: var(--brand); color: var(--brand-fg); }
    .hf .n { color: var(--fg-faint); font-variant-numeric: tabular-nums; }
    .hist-list { flex: 1; overflow: auto; padding: 0 0 6px; }
    .hg { padding: 12px 12px 4px; border-bottom: 1px solid var(--border-subtle); font-size: var(--text-2xs); font-weight: var(--weight-semibold); text-transform: uppercase; letter-spacing: .08em; color: var(--fg-faint); }
    .hr { display: flex; align-items: center; gap: 10px; padding: 7px 12px; border-radius: 0; cursor: pointer; min-height: 46px; position: relative; }
    .hr + .hr { border-top: 1px solid var(--border-subtle); }
    .hr:hover { background: var(--bg-hover); }
    .hr.is-active { background: var(--brand-soft); }
    .hr.is-active::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: var(--brand); }
    .hr.is-active .hr-t { color: var(--brand-fg); }
    .hr > .sc-av { width: 22px; height: 22px; border-radius: var(--radius-sm); font-size: 8.5px; }
    .hr > .sc-av.none svg { width: 13px; height: 13px; }
    .hr-main { flex: 1; min-width: 0; }
    .hr-t { font-size: var(--text-sm); font-weight: var(--weight-medium); color: var(--fg-strong); display: flex; align-items: center; gap: 5px; }
    .hr-t svg { width: 12px; height: 12px; color: var(--fg-subtle); flex-shrink: 0; }
    .hr-s { font-size: var(--text-2xs); color: var(--fg-subtle); margin-top: 2px; }
    .hr-time { font-size: var(--text-2xs); color: var(--fg-faint); font-variant-numeric: tabular-nums; white-space: nowrap; }
    .hr-acts { display: none; gap: 2px; flex-shrink: 0; }
    .hr:hover .hr-acts, .hr.is-editing .hr-acts, .hr.is-confirm .hr-acts, .hr.is-moving .hr-acts { display: flex; }
    .hr:hover .hr-time, .hr.is-moving .hr-time { display: none; }
    .hr-acts .danger:hover { color: var(--danger-fg); }
    .hr.is-editing, .hr.is-confirm, .hr.is-moving { cursor: default; background: var(--bg-surface-2); flex-wrap: wrap; }
    .hr .input { height: 30px; }
    .hr-confirm { flex: 1; font-size: var(--text-xs); color: var(--danger-fg); }
    .hr-move { width: 100%; display: flex; flex-wrap: wrap; gap: 6px; padding: 2px 0 2px 32px; }
    .hist-empty { padding: var(--space-8) var(--space-3); text-align: center; color: var(--fg-subtle); font-size: var(--text-sm); }
    .ctx-pop { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); margin: -6px; max-height: calc(100vh - 220px); overflow: auto; }
    .ctx-pop > div { padding: 14px 16px; min-width: 0; }
    .ctx-pop > div + div { border-left: 1px solid var(--border-subtle); }
    .ctx-pop .cx-h { margin: 16px 0 6px; } .ctx-pop .cx-h:first-child { margin-top: 0; }
    .ctx-pop .kv { font-size: var(--text-xs); padding: 3px 0; }
    .ctx-pop .cx-warn .btn { white-space: nowrap; }
    @media (max-width: 900px) { .ctx-pop { grid-template-columns: minmax(0, 1fr); } .ctx-pop > div + div { border-left: 0; border-top: 1px solid var(--border-subtle); } }
    .gen-av { display: inline-flex; align-items: center; justify-content: center; background: var(--bg-surface-3); color: var(--fg-muted); }
    .gen-av svg { width: 14px; height: 14px; }
    .scope-b { display: inline-flex; align-items: center; gap: 4px; height: 18px; padding: 0 5px; border-radius: var(--radius-xs); background: var(--bg-surface-3); color: var(--fg-muted); font-size: 10px; font-weight: 600; }
    .scope-b svg { width: 11px; height: 11px; }
    .cx-sub { font-size: var(--text-2xs); color: var(--fg-faint); line-height: 1.5; margin-top: 6px; }
    .cx-warn { margin-top: 10px; padding: 8px 10px; border-radius: var(--radius-md); border: 1px solid var(--border-default); border-left: 3px solid var(--warning); background: var(--bg-surface); color: var(--fg-default); font-size: var(--text-xs); line-height: 1.45; display: flex; gap: 8px; align-items: flex-start; }
    .cx-warn svg { width: 14px; height: 14px; flex-shrink: 0; margin-top: 1px; color: var(--warning-fg); }
    .src { font-family: var(--font-mono); font-size: 10.5px; color: var(--fg-faint); margin-top: 6px; overflow-wrap: anywhere; }
    .tokbar .cr { background: var(--accent-teal); } .tokbar .nw { background: var(--brand); } .tokbar .ou { background: var(--accent-purple); }
    .dotk.cr { background: var(--accent-teal); } .dotk.nw { background: var(--brand); } .dotk.ou { background: var(--accent-purple); }
  `,
  html: `
  <main class="canvas"><div class="canvas-inner flush">
    <div class="ac-wrap"><div class="ac" id="ac">
      <section class="conv">
        <div class="conv-head" id="c-head"></div>
        <div class="thread" id="thread"></div>
        <div class="cmp-wrap" id="cmp-wrap">
          <button type="button" class="as-usage" id="b-usage"></button>
          <div class="cmp" id="cmp">
            <div class="cmp-chips hidden" id="cmp-chips"></div>
            <textarea id="ta" rows="1"></textarea>
            <div class="cmp-bar">
              <button class="btn btn-ghost btn-icon btn-sm" id="b-attach" data-i18n-tip="as.attach"><i data-lucide="paperclip"></i></button>
              <button class="btn btn-ghost btn-icon btn-sm" id="b-at" data-i18n-tip="as.mention"><i data-lucide="at-sign"></i></button>
              <button class="btn btn-ghost btn-icon btn-sm" id="b-slash" data-i18n-tip="ac.cmd.title"><i data-lucide="slash"></i></button>
              <button class="pill" id="b-mode"></button>
              <span style="flex:1"></span>
              <button class="pill" id="b-cli"></button>
              <button class="sendb" id="b-send" aria-label="send"><i data-lucide="arrow-up"></i></button>
            </div>
          </div>
          <div class="cmp-hint" data-i18n="ac.hint"></div>
          <input type="file" id="f-in" multiple hidden>
        </div>
      </section>
    </div></div>
  </div></main>
`,
  mount(route) {
    PC.i18n.extend({
      en: {
        'ac.search': 'Search chats…', 'ac.pinned': 'Pinned', 'ac.today': 'Today', 'ac.yesterday': 'Yesterday', 'ac.week': 'Last 7 days', 'ac.older': 'Older',
        'ac.msgs': '{n} msgs', 'ac.nomatch': 'No chats match your search.',
        'ac.pin': 'Pin chat', 'ac.unpin': 'Unpin', 'ac.rename': 'Rename', 'ac.delete': 'Delete',
        'ac.rename.title': 'Rename chat', 'ac.renamed': 'Chat renamed', 'ac.delete.title': 'Delete this chat?', 'ac.delete.body': 'The transcript and its CLI session reference will be removed from the project history. This cannot be undone.', 'ac.deleted': 'Chat deleted',
        'ac.newchat': 'New chat', 'ac.empty.title': 'What are we working on?', 'ac.empty.sub': 'Ask about {name}, edit an artifact, or let the agent do the work. Everything runs through your connected CLI.',
        'ac.saved': 'Saved to project history', 'ac.context': 'Context', 'ac.sessions': 'Chats',
        'ac.export': 'Export transcript', 'ac.export.md': 'Markdown (.md)', 'ac.export.json': 'JSON (.json)', 'ac.exported': 'Transcript exported as {f}',
        'ac.you': 'You', 'ac.assistant': 'Assistant', 'ac.copy': 'Copy', 'ac.copied': 'Copied to clipboard', 'ac.good': 'Good response', 'ac.thanks': 'Thanks for the feedback', 'ac.regen': 'Regenerate', 'ac.regen.toast': 'Regenerating with the same context…',
        'ac.sources': 'Sources', 'ac.tool.running': 'running', 'ac.tool.done': 'done',
        'ac.art.created': 'Created', 'ac.art.edited': 'Edited', 'ac.art.applied': 'Applied', 'ac.art.draft': 'Draft', 'ac.open': 'Open', 'ac.apply': 'Apply changes', 'ac.apply.toast': 'Changes applied — saved as a new artifact version', 'ac.proposed': 'proposed',
        'ac.plan.n': '{a}/{b} done', 'ac.plan.task': 'Open task', 'ac.plan.start': 'Start agent run', 'ac.plan.started': 'Agent run queued — a git worktree will be created',
        'ac.ph.ask': 'Ask anything about the project…', 'ac.ph.edit': 'Describe the change to make to the artifact…', 'ac.ph.agent': 'Describe the task for the agent…',
        'ac.mode.ask.d': 'Answers and analysis, no changes', 'ac.mode.edit.d': 'Propose tracked edits to artifacts', 'ac.mode.agent.d': 'Plan and run work in a worktree',
        'ac.stop': 'Stop generating', 'ac.hint': 'Enter to send · Shift+Enter for a new line · / for commands · @ to mention an artifact',
        'ac.attached': 'File attached', 'ac.cli.switched': 'Next messages run through {cli}', 'ac.cli.pick': 'Run with',
        'ac.cmd.title': 'Commands', 'ac.mention.title': 'Artifacts',
        'ac.cmd.summarize': 'Summarize documents or a thread', 'ac.cmd.brd': 'Draft or update the BRD', 'ac.cmd.stories': 'Write user stories with acceptance criteria', 'ac.cmd.estimate': 'Estimate effort and capacity',
        'ac.cmd.adr': 'Write an architecture decision record', 'ac.cmd.scaffold': 'Plan repo scaffolding & pipelines', 'ac.cmd.plan': 'Create a solution & implementation plan',
        'ac.ctx.phase': 'Phase', 'ac.ctx.project': 'Project', 'ac.ctx.attached': 'Attached artifacts', 'ac.ctx.add': 'Attach', 'ac.ctx.none': 'No artifacts attached to this chat.',
        'ac.ctx.runtime': 'Runtime', 'ac.ctx.home': 'Project CLI profile', 'ac.ctx.home.note': 'Uses your existing CLI sign-in, shared by every project. Settings, MCP servers, instructions and sessions come from this project only — your global CLI config is not loaded.', 'ac.ctx.copy': 'Copy',
        'ac.ctx.chat': 'Chat history', 'ac.ctx.chat.note': 'Saved in the project directory, next to your project data — never in application data.', 'ac.ctx.sid': 'CLI session', 'ac.ctx.cli': 'CLI', 'ac.ctx.model': 'Model', 'ac.ctx.tokens': 'Token usage', 'ac.ctx.in': 'Input', 'ac.ctx.out': 'Output', 'ac.ctx.cache': 'Cache read', 'ac.ctx.window': 'Context window', 'ac.ctx.cost': 'Est. cost',
        'ac.ctx.transcript': 'Transcript', 'ac.ctx.transcript.sub': 'Download the full conversation, including tool calls and artifact changes.',
        'ac.ctx.dir': 'Project directory', 'ac.ctx.pphase': 'Project phase', 'ac.isolated': 'project-scoped', 'ac.created': 'Started {t}', 'ac.messages': 'Messages',
        'ac.ph.gen': 'Ask anything — no project context…', 'ac.hint.gen': 'Enter to send · Shift+Enter for a new line', 'ac.ctx.totals': 'Chat totals', 'ac.ctx.scope': 'Scope', 'ac.quota.tip': 'Usage limits · {cli}',
        'ac.scope.project': '{n} chats in this project', 'ac.scope.gen': '{n} chats · no project context',
        'ac.scope.switch': 'Change context', 'ac.scope.projects': 'Projects', 'ac.scope.none': 'No project context', 'ac.hist': 'Chat history (Ctrl H)', 'ac.hist.q': 'Search all chats…', 'ac.hist.all': 'All', 'ac.hist.move': 'Change context', 'ac.hist.confirm': 'Delete this chat? This cannot be undone.', 'ac.scope.changed': 'Context changed to {p}',
        'ac.gen.saved': 'Saved to app history', 'ac.gen.empty.sub': 'This chat has no project, so no project files or artifacts are loaded. Pick a project next to the title to add one.',
        'ac.gen.dir': 'Working directory', 'ac.gen.home': 'App CLI profile', 'ac.gen.isolated': 'no project', 'ac.gen.home.note': 'Uses your existing CLI sign-in. No project directory, artifacts or project CLI profile is loaded.',
        'ac.gen.chat.note': 'Chats without a project are saved in application data, not in any project directory.',
        'ac.gen.delete.body': 'The transcript and its CLI session reference will be removed from the app history. This cannot be undone.',
        'ac.move': 'Move to project…', 'ac.move.title': 'Move to a project', 'ac.moved': 'Moved to {p} — the chat now uses that project’s context',
        'ac.gen.sg1': 'Compare two technologies', 'ac.gen.sg1.d': 'Trade-offs in a short table', 'ac.gen.sg1.p': 'Compare Spring Boot and NestJS for a small team building REST APIs.',
        'ac.gen.sg2': 'Draft a client e-mail', 'ac.gen.sg2.d': 'Clear, polite, short', 'ac.gen.sg2.p': 'Draft an e-mail asking a client to confirm the meeting agenda for Thursday.',
        'ac.gen.sg3': 'Explain a concept', 'ac.gen.sg3.d': 'With a simple example', 'ac.gen.sg3.p': 'Explain event sourcing with a simple example.',
        'ac.gen.sg4': 'Write a quick script', 'ac.gen.sg4.d': 'One-off helper, no project', 'ac.gen.sg4.p': 'Write a PowerShell script that renames photos by their date taken.',
      },
      vi: {
        'ac.search': 'Tìm cuộc trò chuyện…', 'ac.pinned': 'Đã ghim', 'ac.today': 'Hôm nay', 'ac.yesterday': 'Hôm qua', 'ac.week': '7 ngày qua', 'ac.older': 'Cũ hơn',
        'ac.msgs': '{n} tin', 'ac.nomatch': 'Không có cuộc trò chuyện phù hợp.',
        'ac.pin': 'Ghim', 'ac.unpin': 'Bỏ ghim', 'ac.rename': 'Đổi tên', 'ac.delete': 'Xoá',
        'ac.rename.title': 'Đổi tên cuộc trò chuyện', 'ac.renamed': 'Đã đổi tên', 'ac.delete.title': 'Xoá cuộc trò chuyện này?', 'ac.delete.body': 'Bản ghi và tham chiếu phiên CLI sẽ bị xoá khỏi lịch sử dự án. Không thể hoàn tác.', 'ac.deleted': 'Đã xoá cuộc trò chuyện',
        'ac.newchat': 'Chat mới', 'ac.empty.title': 'Hôm nay làm gì nhỉ?', 'ac.empty.sub': 'Hỏi về {name}, sửa một tài liệu hoặc giao việc cho agent. Mọi thứ chạy qua CLI bạn đã kết nối.',
        'ac.saved': 'Đã lưu vào lịch sử dự án', 'ac.context': 'Ngữ cảnh', 'ac.sessions': 'Trò chuyện',
        'ac.export': 'Xuất bản ghi', 'ac.export.md': 'Markdown (.md)', 'ac.export.json': 'JSON (.json)', 'ac.exported': 'Đã xuất bản ghi dạng {f}',
        'ac.you': 'Bạn', 'ac.assistant': 'Trợ lý', 'ac.copy': 'Sao chép', 'ac.copied': 'Đã sao chép', 'ac.good': 'Câu trả lời tốt', 'ac.thanks': 'Cảm ơn phản hồi của bạn', 'ac.regen': 'Tạo lại', 'ac.regen.toast': 'Đang tạo lại với cùng ngữ cảnh…',
        'ac.sources': 'Nguồn', 'ac.tool.running': 'đang chạy', 'ac.tool.done': 'xong',
        'ac.art.created': 'Đã tạo', 'ac.art.edited': 'Đã sửa', 'ac.art.applied': 'Đã áp dụng', 'ac.art.draft': 'Bản nháp', 'ac.open': 'Mở', 'ac.apply': 'Áp dụng thay đổi', 'ac.apply.toast': 'Đã áp dụng — lưu thành phiên bản tài liệu mới', 'ac.proposed': 'đề xuất',
        'ac.plan.n': 'Xong {a}/{b}', 'ac.plan.task': 'Mở task', 'ac.plan.start': 'Chạy agent', 'ac.plan.started': 'Đã xếp hàng lượt chạy agent — sẽ tạo git worktree',
        'ac.ph.ask': 'Hỏi bất cứ điều gì về dự án…', 'ac.ph.edit': 'Mô tả thay đổi cần thực hiện trên tài liệu…', 'ac.ph.agent': 'Mô tả công việc giao cho agent…',
        'ac.mode.ask.d': 'Trả lời và phân tích, không sửa gì', 'ac.mode.edit.d': 'Đề xuất chỉnh sửa có theo dõi', 'ac.mode.agent.d': 'Lập kế hoạch và thực thi trong worktree',
        'ac.stop': 'Dừng tạo', 'ac.hint': 'Enter để gửi · Shift+Enter xuống dòng · / để dùng lệnh · @ để nhắc tài liệu',
        'ac.attached': 'Đã đính kèm file', 'ac.cli.switched': 'Các tin nhắn tiếp theo sẽ chạy qua {cli}', 'ac.cli.pick': 'Chạy bằng',
        'ac.cmd.title': 'Lệnh', 'ac.mention.title': 'Tài liệu',
        'ac.cmd.summarize': 'Tóm tắt tài liệu hoặc một cuộc trao đổi', 'ac.cmd.brd': 'Soạn hoặc cập nhật BRD', 'ac.cmd.stories': 'Viết user story kèm tiêu chí chấp nhận', 'ac.cmd.estimate': 'Ước lượng effort và năng lực đội',
        'ac.cmd.adr': 'Viết bản ghi quyết định kiến trúc', 'ac.cmd.scaffold': 'Lập kế hoạch scaffolding repo & pipeline', 'ac.cmd.plan': 'Tạo giải pháp & kế hoạch triển khai',
        'ac.ctx.phase': 'Giai đoạn', 'ac.ctx.project': 'Dự án', 'ac.ctx.attached': 'Tài liệu đính kèm', 'ac.ctx.add': 'Đính kèm', 'ac.ctx.none': 'Chưa có tài liệu nào đính kèm.',
        'ac.ctx.runtime': 'Môi trường chạy', 'ac.ctx.home': 'CLI profile của dự án', 'ac.ctx.home.note': 'Dùng phiên đăng nhập CLI sẵn có, chung cho mọi dự án. Settings, MCP server, chỉ dẫn và phiên làm việc chỉ lấy từ dự án này — cấu hình CLI toàn cục không được nạp.', 'ac.ctx.copy': 'Sao chép',
        'ac.ctx.chat': 'Lịch sử chat', 'ac.ctx.chat.note': 'Lưu trong thư mục dự án, cạnh dữ liệu dự án — không lưu trong dữ liệu ứng dụng.', 'ac.ctx.sid': 'Phiên CLI', 'ac.ctx.cli': 'CLI', 'ac.ctx.model': 'Model', 'ac.ctx.tokens': 'Mức dùng token', 'ac.ctx.in': 'Đầu vào', 'ac.ctx.out': 'Đầu ra', 'ac.ctx.cache': 'Đọc từ cache', 'ac.ctx.window': 'Cửa sổ ngữ cảnh', 'ac.ctx.cost': 'Chi phí ước tính',
        'ac.ctx.transcript': 'Bản ghi', 'ac.ctx.transcript.sub': 'Tải toàn bộ cuộc trò chuyện, gồm các lệnh gọi công cụ và thay đổi tài liệu.',
        'ac.ctx.dir': 'Thư mục dự án', 'ac.ctx.pphase': 'Giai đoạn dự án', 'ac.isolated': 'theo dự án', 'ac.created': 'Bắt đầu {t}', 'ac.messages': 'Tin nhắn',
        'ac.ph.gen': 'Hỏi bất cứ điều gì — không có ngữ cảnh dự án…', 'ac.hint.gen': 'Enter để gửi · Shift+Enter xuống dòng', 'ac.ctx.totals': 'Tổng của chat', 'ac.ctx.scope': 'Phạm vi', 'ac.quota.tip': 'Hạn mức sử dụng · {cli}',
        'ac.scope.project': '{n} chat trong dự án này', 'ac.scope.gen': '{n} chat · không có ngữ cảnh dự án',
        'ac.scope.switch': 'Đổi ngữ cảnh', 'ac.scope.projects': 'Dự án', 'ac.scope.none': 'Không có ngữ cảnh dự án', 'ac.hist': 'Lịch sử chat (Ctrl H)', 'ac.hist.q': 'Tìm trong mọi chat…', 'ac.hist.all': 'Tất cả', 'ac.hist.move': 'Đổi ngữ cảnh', 'ac.hist.confirm': 'Xoá chat này? Không thể hoàn tác.', 'ac.scope.changed': 'Đã đổi ngữ cảnh sang {p}',
        'ac.gen.saved': 'Đã lưu vào lịch sử ứng dụng', 'ac.gen.empty.sub': 'Chat này không thuộc dự án nên không nạp file hay tài liệu nào. Chọn dự án cạnh tiêu đề để thêm ngữ cảnh.',
        'ac.gen.dir': 'Thư mục làm việc', 'ac.gen.home': 'CLI profile của ứng dụng', 'ac.gen.isolated': 'không dự án', 'ac.gen.home.note': 'Dùng phiên đăng nhập CLI sẵn có. Không nạp thư mục dự án, tài liệu hay CLI profile của dự án nào.',
        'ac.gen.chat.note': 'Chat không thuộc dự án được lưu trong dữ liệu ứng dụng, không nằm trong thư mục dự án nào.',
        'ac.gen.delete.body': 'Bản ghi và tham chiếu phiên CLI sẽ bị xoá khỏi lịch sử ứng dụng. Không thể hoàn tác.',
        'ac.move': 'Chuyển vào dự án…', 'ac.move.title': 'Chuyển vào một dự án', 'ac.moved': 'Đã chuyển vào {p} — chat sẽ dùng ngữ cảnh của dự án đó',
        'ac.gen.sg1': 'So sánh hai công nghệ', 'ac.gen.sg1.d': 'Đánh đổi trong một bảng ngắn', 'ac.gen.sg1.p': 'So sánh Spring Boot và NestJS cho một team nhỏ làm REST API.',
        'ac.gen.sg2': 'Soạn e-mail cho khách hàng', 'ac.gen.sg2.d': 'Rõ ràng, lịch sự, ngắn gọn', 'ac.gen.sg2.p': 'Soạn e-mail nhờ khách hàng xác nhận agenda buổi họp thứ Năm.',
        'ac.gen.sg3': 'Giải thích một khái niệm', 'ac.gen.sg3.d': 'Kèm ví dụ đơn giản', 'ac.gen.sg3.p': 'Giải thích event sourcing bằng một ví dụ đơn giản.',
        'ac.gen.sg4': 'Viết nhanh một script', 'ac.gen.sg4.d': 'Tiện ích dùng một lần, không cần dự án', 'ac.gen.sg4.p': 'Viết script PowerShell đổi tên ảnh theo ngày chụp.',
      }
    });

    (function () {
      const $ = (s, r) => (r || document).querySelector(s);
      const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
      const esc = PC.esc;
      const T = o => (o && typeof o === 'object') ? (o[PC.lang] || o.en) : o;
      const NOW = new Date('2026-11-23T11:40:00');
      const scopeProject = scope => scope === '__general' ? Object.assign({ name: PC.t('chat.general'), phase: null, artifacts: 0 }, PC.general) : PC.project(scope);
      let GEN = false, p = PC.project();
      const cliW = id => PC.data.cli.find(c => c.id === id).ctxWindow;   // at runtime: reported by the CLI after each reply
      const CLI = { claude: { name: 'Claude Code', model: 'claude-opus-5-5', win: cliW('claude'), ver: '2.4.1' }, codex: { name: 'Codex CLI', model: 'gpt-6-luna', win: cliW('codex'), ver: '0.48.0' } };
      let PROJ_DIR = p.dir;
      const homeOf = c => PC.projectCli(c, p);   // context profile — project: <project dir>\\.procheck\\cli\\<cli> · general: the CLI home %LOCALAPPDATA%\\Procheck\\cli\\<cli> (sign-in: PC.cliHome)
      const chatOf = s => (GEN ? PC.general.chats : PROJ_DIR + '\\.procheck\\chats') + '\\' + s.sid + '.jsonl';
      const phaseChip = ph => ph ? `<span class="phase-chip phase-${ph}">${PC.t('phase.' + ph)}</span>` : `<span class="scope-b"><i data-lucide="globe"></i>${PC.t('chat.general')}</span>`;
      const artOf = id => ARTL.find(a => a[0] === id);

      const tx = md => ({ t: 'tx', md });
      const tool = (label, cmd, out, dur) => ({ t: 'tool', label, cmd, out, dur });
      const cite = (...items) => ({ t: 'cite', items });
      const art = (id, title, icon, action, ver, sum, applied) => ({ t: 'art', id, title, icon, action, ver, sum, applied: !!applied });
      const dif = (file, from, lines) => ({ t: 'diff', file, from, lines });
      const plan = (title, items, actions) => ({ t: 'plan', title, items, actions });
      const U = (time, text, chips) => ({ role: 'user', time, text, chips: chips || [] });
      const A = (time, ...blocks) => ({ role: 'ai', time, blocks });
      const out = (...l) => l;
      const blocks = { tx, cite, art, dif, plan, tool, U, A, out };
      const D = PC.data.assistant;

      let ARTL = [];
      function useScope(scope) { GEN = scope === '__general'; p = scopeProject(scope); PROJ_DIR = p.dir; ARTL = D.artifacts[p.id] || []; }

      /* ===================== state & persistence ===================== */
      const SCOPES = PC.data.projects.map(x => x.id).concat('__general');
      const lsGet = scope => { try { const v = JSON.parse(localStorage.getItem(PC.chats.key(scope)) || 'null'); return Array.isArray(v) ? v : null; } catch (e) { return null; } };
      const lsSet = (scope, v) => { try { localStorage.setItem(PC.chats.key(scope), JSON.stringify(v)); } catch (e) { /* ignore */ } };
      const seedFor = scope => (D.sessions[scope] ? D.sessions[scope](scopeProject(scope).dir, blocks) : []);
      const loadScope = scope => (lsGet(scope) || seedFor(scope)).map(x => Object.assign(x, { scope }));
      const state = { sessions: [].concat(...SCOPES.map(loadScope)), cur: null, filter: 'all', q: '', mode: 'ask', menu: null, chips: [], stream: null, seq: 0, edit: null, confirm: null, moving: null };
      const save = () => SCOPES.forEach(sc => lsSet(sc, state.sessions.filter(x => x.scope === sc)));
      const S = () => state.sessions.find(s => s.id === state.cur);
      SCOPES.forEach(absorbInbox);
      // s.ctx = context-window snapshot of the LAST reply (recorded at end of turn), not the running chat total.
      //   cr = cache read, nw = new input (+ cache write), o = output.  s.tok = cumulative totals for the chat.
            const ctxSeed = s => { const w = CLI[s.cli].win, t = Math.min(w * .7, (s.tok.i + s.tok.o + s.tok.c) * .55); return { cr: Math.round(t * .78), nw: Math.round(t * .18), o: Math.round(t * .04), at: s.at }; };
      state.sessions.forEach(s => { if (!s.ctx) s.ctx = s.messages.length ? ctxSeed(s) : { cr: 0, nw: 0, o: 0, at: null }; });
      const ctxUsed = s => s.ctx.cr + s.ctx.nw + s.ctx.o;

      function absorbInbox(scope) {
        const inbox = PC.chats.inbox(scope); if (!inbox.length) return;
        inbox.slice().reverse().forEach(e => absorbEntry(scope, e));
        PC.chats.setInbox(scope, []); save();
      }
      function absorbEntry(scope, e) {
        let s = state.sessions.find(x => x.id === e.id);
        if (!s) { s = Object.assign(PC.chats.blank(e), { scope }); state.sessions.unshift(s); }
        s.messages.push(...e.messages); s.at = e.at;
      }

      /* ===================== helpers ===================== */
      const nowIso = () => '2026-11-23T' + hhmm(new Date());
      const hhmm = d => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
      const dayDiff = iso => { const a = new Date(iso), b = new Date(NOW); a.setHours(0, 0, 0, 0); b.setHours(0, 0, 0, 0); return Math.round((b - a) / 864e5); };
      const groupOf = s => s.pinned ? 'pinned' : (d => d <= 0 ? 'today' : d === 1 ? 'yesterday' : d <= 7 ? 'week' : 'older')(dayDiff(s.at));
      const timeLabel = s => { const d = dayDiff(s.at); const dt = new Date(s.at); return d <= 1 ? hhmm(dt) : new Intl.DateTimeFormat(PC.lang === 'vi' ? 'vi-VN' : 'en-GB', { day: '2-digit', month: 'short' }).format(dt); };
      const fmtK = n => n >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(n);
      const used = s => s.tok.i + s.tok.o + s.tok.c;
      const md = src => {
        const lines = String(src).replace(/\r/g, '').split('\n'); let o = '', i = 0;
        const inl = t => esc(t).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, '$1<i>$2</i>');
        while (i < lines.length) {
          const l = lines[i]; if (!l.trim()) { i++; continue; }
          if (l.startsWith('|') && lines[i + 1] && /^\|[\s:|-]+\|?$/.test(lines[i + 1])) { let j = i, rows = []; while (j < lines.length && lines[j].startsWith('|')) rows.push(lines[j++]); const sp = r => r.replace(/^\||\|$/g, '').split('|'); o += `<table><thead><tr>${sp(rows[0]).map(c => `<th>${inl(c.trim())}</th>`).join('')}</tr></thead><tbody>${rows.slice(2).map(r => `<tr>${sp(r).map(c => `<td>${inl(c.trim())}</td>`).join('')}</tr>`).join('')}</tbody></table>`; i = j; continue; }
          if (/^\d+\. /.test(l)) { let j = i, it = []; while (j < lines.length && /^\d+\. /.test(lines[j])) it.push(lines[j++].replace(/^\d+\. /, '')); o += '<ol>' + it.map(t => `<li>${inl(t)}</li>`).join('') + '</ol>'; i = j; continue; }
          if (/^- /.test(l)) { let j = i, it = []; while (j < lines.length && /^- /.test(lines[j])) it.push(lines[j++].slice(2)); o += '<ul>' + it.map(t => `<li>${inl(t)}</li>`).join('') + '</ul>'; i = j; continue; }
          let j = i, b = []; while (j < lines.length && lines[j].trim() && !/^(\||- |\d+\. )/.test(lines[j])) b.push(lines[j++]); if (!b.length) b.push(lines[j++]);
          o += `<p>${inl(b.join(' '))}</p>`; i = j;
        }
        return o;
      };

      /* ===================== block renderers ===================== */
      function toolHTML(b, running) {
        const cmd = `cd ${PROJ_DIR} && ${b.cmd} ${PC.cliFlags(b.cmd.startsWith('codex') ? 'codex' : 'claude', p)}`;
        return `<div class="tool blk ${running ? 'running' : ''}"><button class="tool-h" data-tool><i data-lucide="terminal" class="icon-sm"></i><span class="l">${esc(b.label)}</span><code>${esc(b.cmd)}</code>
          <span class="st">${running ? '<span class="spinner" style="width:12px;height:12px;border-width:1.5px"></span>' + PC.t('ac.tool.running') : '<i data-lucide="check" class="icon-sm"></i>' + esc(b.dur || '')}</span><i data-lucide="chevron-down" class="icon-sm chev"></i></button>
          <div class="tool-b"><div class="terminal"><span class="t-dim">$</span> <span class="t-cmd">${esc(cmd)}</span>\n${(b.out || []).map(l => `<span class="t-${l[0]}">${esc(l[1])}</span>`).join('\n')}</div></div></div>`;
      }
      function citeHTML(b) { return `<div class="cites blk"><span class="lbl">${PC.t('ac.sources')}</span>${b.items.map(c => `<a class="cite" href="${c[0] === 'rfp' || c[0] === 'ekyc' || c[0] === 'rec' ? PC.href('artifacts') : PC.href('artifacts/' + c[0])}"><i data-lucide="file-text"></i><b>${esc(c[1])}</b><span class="text-faint">${esc(c[2])}</span></a>`).join('')}</div>`; }
      function artHTML(b, mi, bi) {
        const href = PC.href(b.id ? 'artifacts/' + b.id : 'artifacts');
        const created = b.action === 'created';
        return `<div class="acard blk"><span class="file-tile ${created ? 'md' : ''}"><i data-lucide="${b.icon}"></i></span>
          <div class="grow"><div class="t">${esc(b.title)}</div><div class="s"><span class="badge ${created ? 'badge-purple' : b.applied ? 'badge-success' : 'badge-warning'}">${created ? PC.t('ac.art.created') : b.applied ? PC.t('ac.art.applied') : PC.t('ac.art.edited') + ' · ' + PC.t('ac.proposed')}</span><span>${esc(b.ver)}</span><span class="text-faint">·</span><span>${esc(b.sum)}</span></div></div>
          <div class="acts"><a class="btn btn-secondary btn-sm" href="${href}"><i data-lucide="arrow-up-right" class="icon-sm"></i>${PC.t('ac.open')}</a>${!created && !b.applied ? `<button class="btn btn-primary btn-sm" data-apply="${mi}:${bi}"><i data-lucide="check" class="icon-sm"></i>${PC.t('ac.apply')}</button>` : ''}</div></div>`;
      }
      function diffHTML(b) {
        let o = b.from, n = b.from;
        const rows = b.lines.map(l => { const t = l[0]; const a = t === '+' ? '' : o++, c = t === '-' ? '' : n++; return `<div class="diff-line ${t === '+' ? 'add' : t === '-' ? 'del' : ''}"><span>${a}</span><span>${c}</span><span>${t === ' ' ? '  ' : t + ' '}${esc(l[1])}</span></div>`; }).join('');
        const add = b.lines.filter(l => l[0] === '+').length, del = b.lines.filter(l => l[0] === '-').length;
        return `<div class="dif blk"><div class="diff"><div class="diff-header"><i data-lucide="file-diff" class="icon-sm"></i><b>${esc(b.file)}</b><span style="margin-left:auto" class="text-success">+${add}</span><span class="text-danger">−${del}</span></div>${rows}</div></div>`;
      }
      function planHTML(b, mi, bi) {
        const done = b.items.filter(i => i[0]).length;
        return `<div class="plan blk"><div class="plan-h"><i data-lucide="list-checks" class="icon-sm"></i>${esc(b.title)}<span class="n">${PC.t('ac.plan.n', { a: done, b: b.items.length })}</span><div class="progress"><span style="width:${Math.round(done / b.items.length * 100)}%"></span></div></div>
          ${b.items.map((it, k) => `<label class="plan-i ${it[0] ? 'done' : ''}"><input type="checkbox" data-plan="${mi}:${bi}:${k}" ${it[0] ? 'checked' : ''}><span>${esc(it[1])}</span></label>`).join('')}
          ${b.actions ? `<div class="plan-f"><button class="btn btn-ai btn-sm" data-start><i data-lucide="play" class="icon-sm"></i>${PC.t('ac.plan.start')}</button><a class="btn btn-secondary btn-sm" href="${PC.href(b.task ? 'feature?id=' + b.task : 'development')}"><i data-lucide="arrow-up-right" class="icon-sm"></i>${PC.t('ac.plan.task')}</a></div>` : ''}</div>`;
      }
      function blockHTML(b, mi, bi) {
        if (b.t === 'tx') return `<div class="md">${md(b.md)}</div>`;
        if (b.t === 'tool') return toolHTML(b, false);
        if (b.t === 'cite') return citeHTML(b);
        if (b.t === 'art') return artHTML(b, mi, bi);
        if (b.t === 'diff') return diffHTML(b);
        if (b.t === 'plan') return planHTML(b, mi, bi);
        return '';
      }
      function msgHTML(m, mi, s) {
        if (m.role === 'user') return `<div class="m user"><div class="m-body">${(m.chips && m.chips.length) ? `<div class="u-chips">${m.chips.map(c => `<span class="chip static"><i data-lucide="${c[0]}"></i>${esc(c[1])}</span>`).join('')}</div>` : ''}<div class="bubble">${esc(m.text)}</div><div class="m-meta"><span>${m.time}</span></div></div></div>`;
        return `<div class="m"><span class="avatar avatar-ai"><i data-lucide="sparkles" style="width:14px;height:14px"></i></span><div class="m-body"><div class="m-meta"><b>${PC.t('ac.assistant')}</b><span class="cli-b ${s.cli}">${CLI[s.cli].name}</span><span>${m.time}</span></div>${m.blocks.map((b, bi) => blockHTML(b, mi, bi)).join('')}
          <div class="m-acts"><button class="btn btn-ghost btn-sm btn-icon" data-act="copy" data-i18n-tip="ac.copy"><i data-lucide="copy" class="icon-sm"></i></button><button class="btn btn-ghost btn-sm btn-icon" data-act="up" data-i18n-tip="ac.good"><i data-lucide="thumbs-up" class="icon-sm"></i></button><button class="btn btn-ghost btn-sm btn-icon" data-act="regen" data-i18n-tip="ac.regen"><i data-lucide="rotate-ccw" class="icon-sm"></i></button></div></div></div>`;
      }

      /* ===================== history popover ===================== */
      const scopeName = scope => scope === '__general' ? PC.t('chat.general') : PC.project(scope).name.split(' — ')[0];
      function scopeAv(scope) {
        if (scope === '__general') return '<span class="sc-av none"><i data-lucide="globe"></i></span>';
        const pr = PC.project(scope);
        return `<span class="sc-av project-avatar" style="background:${pr.color}">${pr.short}</span>`;
      }
      function histCount(sc) { return state.sessions.filter(x => x.messages.length && (sc === 'all' || x.scope === sc)).length; }
      function histChip(sc, inner) { return `<button type="button" class="hf ${sc === 'all' ? 'all' : ''} ${state.filter === sc ? 'is-on' : ''}" data-f="${sc}">${inner}<span class="n">${histCount(sc)}</span></button>`; }
      function histFilters() { return histChip('all', PC.t('ac.hist.all')) + SCOPES.map(sc => histChip(sc, scopeAv(sc) + esc(scopeName(sc)))).join(''); }
      function histActBtn(a) { return `<button class="btn btn-ghost btn-icon btn-sm ${a[0] === 'del' ? 'danger' : ''}" data-h="${a[0]}" data-tip="${PC.t(a[2])}"><i data-lucide="${a[1]}" class="icon-sm"></i></button>`; }
      function histRowMain(s) {
        if (state.edit === s.id) return `<input class="input grow" id="hr-edit" value="${esc(s.title)}"><div class="hr-acts"><button class="btn btn-ghost btn-sm" data-h="cancel">${PC.t('common.cancel')}</button><button class="btn btn-primary btn-sm" data-h="save">${PC.t('common.save')}</button></div>`;
        if (state.confirm === s.id) return `<span class="hr-confirm">${PC.t('ac.hist.confirm')}</span><div class="hr-acts"><button class="btn btn-ghost btn-sm" data-h="cancel">${PC.t('common.cancel')}</button><button class="btn btn-danger btn-sm" data-h="del-ok"><i data-lucide="trash-2" class="icon-sm"></i>${PC.t('ac.delete')}</button></div>`;
        const acts = [['pin', s.pinned ? 'pin-off' : 'pin', s.pinned ? 'ac.unpin' : 'ac.pin'], ['rename', 'pencil', 'ac.rename'], ['move', 'folder-input', 'ac.hist.move'], ['del', 'trash-2', 'ac.delete']];
        return `<div class="hr-main"><div class="hr-t">${s.pinned ? '<i data-lucide="pin"></i>' : ''}<span class="truncate">${esc(s.title)}</span></div><div class="hr-s truncate">${esc(scopeName(s.scope))} · ${CLI[s.cli].name} · ${PC.t('ac.msgs', { n: s.messages.length })}</div></div>
          <span class="hr-time">${timeLabel(s)}</span><div class="hr-acts">${acts.map(histActBtn).join('')}</div>`;
      }
      function histMoveRow(s) {
        if (state.moving !== s.id) return '';
        return `<div class="hr-move">${SCOPES.map(sc => `<button type="button" class="hf ${s.scope === sc ? 'is-on' : ''}" data-h="move-to" data-sc="${sc}">${scopeAv(sc)}${esc(scopeName(sc))}</button>`).join('')}</div>`;
      }
      function histRow(s) {
        const mode = state.edit === s.id ? 'is-editing' : state.confirm === s.id ? 'is-confirm' : state.moving === s.id ? 'is-moving' : '';
        return `<div class="hr ${s.id === state.cur ? 'is-active' : ''} ${mode}" data-open="${s.id}">${scopeAv(s.scope)}${histRowMain(s)}${histMoveRow(s)}</div>`;
      }
      function histVisible(s, q) { return (s.messages.length || s.id === state.cur) && (state.filter === 'all' || s.scope === state.filter) && (!q || s.title.toLowerCase().includes(q)); }
      function renderList() {
        const el = $('#hist-list'); if (!el) return;
        const q = state.q.trim().toLowerCase();
        const list = state.sessions.filter(s => histVisible(s, q)).sort((a, b) => new Date(b.at) - new Date(a.at));
        el.innerHTML = ['pinned', 'today', 'yesterday', 'week', 'older'].map(g => {
          const items = list.filter(s => groupOf(s) === g);
          return items.length ? `<div class="hg">${PC.t('ac.' + g)}</div>` + items.map(histRow).join('') : '';
        }).join('') || `<div class="hist-empty">${PC.t('ac.nomatch')}</div>`;
        $('#hist-scopes').innerHTML = histFilters();
        PC.refresh(el.closest('.hist'));
        const ed = $('#hr-edit');
        if (ed) { ed.focus(); ed.select(); ed.onkeydown = onRenameKey; }
      }
      function onRenameKey(e) {
        if (e.key === 'Enter') renameFrom(e.target);
        if (e.key === 'Escape') { e.stopPropagation(); state.edit = null; renderList(); }
      }
      function openHistory(anchor) {
        state.edit = state.confirm = state.moving = null;
        const conv = $('.conv').getBoundingClientRect();
        const pop = PC.popover(anchor, `<div class="hist"><div class="hist-top"><div class="input-group grow"><i data-lucide="search"></i><input class="input" id="hist-q" placeholder="${PC.t('ac.hist.q')}" value="${esc(state.q)}" style="height:32px"></div>
          <button type="button" class="btn btn-primary btn-sm" data-h="new"><i data-lucide="square-pen" class="icon-sm"></i>${PC.t('as.new')}</button></div>
          <div class="hist-scopes" id="hist-scopes"></div><div class="hist-list" id="hist-list"></div></div>`, () => {});
        const w = Math.min(680, conv.width - 32);
        pop.style.width = w + 'px';
        pop.style.left = Math.max(conv.left + 16, Math.min(window.innerWidth - w - 8, anchor.getBoundingClientRect().left - 8)) + 'px';
        renderList();
        const q = $('#hist-q', pop); q.focus();
        q.oninput = () => { state.q = q.value; renderList(); };
        pop.addEventListener('click', e => histClick(e, pop));
        pop.addEventListener('keydown', e => { if (e.key === 'Escape' && !state.edit) pop.remove(); });
      }
      function histClick(e, pop) {
        const f = e.target.closest('[data-f]');
        if (f) { state.filter = f.dataset.f; renderList(); return; }
        const b = e.target.closest('[data-h]'), row = e.target.closest('[data-open]');
        if (!b) { if (row && !row.matches('.is-editing, .is-confirm, .is-moving')) { pop.remove(); openSession(row.dataset.open); } return; }
        if (b.dataset.h === 'new') { pop.remove(); newChat(); return; }
        histAction(b.dataset.h, row && state.sessions.find(x => x.id === row.dataset.open), b);
      }
      function histAction(act, s, b) {
        if (act === 'save') return renameFrom($('#hr-edit'));
        if (act === 'del-ok') return deleteChat(s);
        if (act === 'pin') { s.pinned = !s.pinned; save(); }
        else if (act === 'rename') { state.edit = s.id; state.confirm = state.moving = null; }
        else if (act === 'del') { state.confirm = s.id; state.edit = state.moving = null; }
        else if (act === 'move') { state.moving = state.moving === s.id ? null : s.id; state.edit = state.confirm = null; }
        else if (act === 'move-to') { state.moving = null; setScope(s, b.dataset.sc); }
        else state.edit = state.confirm = state.moving = null;
        renderList();
      }
      function renameFrom(input) {
        const s = state.sessions.find(x => x.id === state.edit), v = input.value.trim();
        state.edit = null;
        if (s && v && v !== s.title) { s.title = v; save(); if (s.id === state.cur) renderHead(); PC.toast(PC.t('ac.renamed')); }
        renderList();
      }
      function deleteChat(s) {
        state.sessions = state.sessions.filter(x => x.id !== s.id); state.confirm = null; save();
        PC.toast(PC.t('ac.deleted'), { icon: 'trash-2' });
        if (state.cur !== s.id) return renderList();
        const next = state.sessions.filter(x => x.messages.length).sort((a, c) => new Date(c.at) - new Date(a.at))[0];
        if (next) openSession(next.id); else newChat(s.scope);
      }
      function setScope(s, scope) {
        if (s.scope === scope) return;
        s.scope = scope; s.phase = scope === '__general' ? null : PC.project(scope).phase;
        if (scope === '__general') s.attached = [];
        save();
        if (s.id === state.cur) { useScope(scope); renderAll(); }
        PC.toast(PC.t(s.messages.length ? 'ac.moved' : 'ac.scope.changed', { p: esc(scopeName(scope)) }), { icon: 'folder-input', tone: 'success' });
      }
      function scopeItem(sc) {
        const s = S(), n = state.sessions.filter(x => x.messages.length && x.scope === sc).length;
        const sub = sc === '__general' ? `<span class="text-subtle" style="display:block;font-size:11px">${PC.t('ac.scope.none')}</span>` : '';
        return `<button class="menu-item sc-item" data-v="${sc}">${scopeAv(sc)}<span class="grow truncate">${esc(scopeName(sc))}${sub}</span><span class="count">${n}</span>${s.scope === sc ? '<i data-lucide="check"></i>' : '<span style="width:16px"></span>'}</button>`;
      }
      function scopePicker(anchor) {
        const projects = SCOPES.filter(sc => sc !== '__general').map(scopeItem).join('');
        const pop = PC.popover(anchor, `<div class="menu-label">${PC.t('ac.scope.projects')}</div>${projects}<div class="menu-sep"></div>${scopeItem('__general')}`, v => setScope(S(), v));
        pop.style.width = '300px';
        pop.style.left = Math.max(8, anchor.getBoundingClientRect().left) + 'px';
      }

      /* ===================== header, thread, composer ===================== */
      function renderHead() {
        const s = S();
        $('#c-head').innerHTML = `<div class="grow" style="min-width:0"><button type="button" class="h-title" id="h-title" data-i18n-tip="ac.hist"><h3 class="truncate">${esc(s.title)}</h3><i data-lucide="chevron-down" class="icon-sm"></i></button>
            <div class="sub"><button type="button" class="scope-pick" id="h-scope" data-i18n-tip="ac.scope.switch">${scopeAv(s.scope)}<span class="truncate">${esc(scopeName(s.scope))}</span><i data-lucide="chevron-down" class="icon-sm"></i></button>${s.phase ? phaseChip(s.phase) : ''}<span class="cli-b ${s.cli}">${CLI[s.cli].name}</span><span class="mono" style="font-size:11px">${CLI[s.cli].model}</span><span class="text-faint">·</span><span class="row gap-1" style="color:var(--success-fg)"><i data-lucide="circle-check" class="icon-sm"></i>${PC.t(GEN ? 'ac.gen.saved' : 'ac.saved')}</span></div></div>
          <button class="btn btn-ghost btn-icon" id="h-export" data-i18n-tip="ac.export"><i data-lucide="download"></i></button>
          <button class="btn btn-secondary btn-sm" id="h-new"><i data-lucide="square-pen" class="icon-sm"></i><span>${PC.t('as.new')}</span></button>`;
        PC.refresh($('#c-head'));
        $('#h-title').onclick = e => openHistory(e.currentTarget);
        $('#h-scope').onclick = e => scopePicker(e.currentTarget);
        $('#h-new').onclick = () => newChat();
        $('#h-export').onclick = e => PC.popover(e.currentTarget, `<button class="menu-item" data-v="md"><i data-lucide="file-code-2"></i>${PC.t('ac.export.md')}</button><button class="menu-item" data-v="json"><i data-lucide="braces"></i>${PC.t('ac.export.json')}</button>`, exportTranscript);
      }
      function renderThread(keepScroll) {
        const s = S(), th = $('#thread'), prev = th.scrollTop;
        if (!s.messages.length) {
          const sg = GEN ? [['scale', 1], ['mail', 2], ['lightbulb', 3], ['terminal', 4]].map(x => [x[0], PC.t('ac.gen.sg' + x[1]), PC.t('ac.gen.sg' + x[1] + '.d'), PC.t('ac.gen.sg' + x[1] + '.p')])
            : (D.suggestions[p.id] || []).map(x => [x[0], T(x[1]), T(x[2]), T(x[3])]);
          th.innerHTML = `<div class="hero"><div class="orb"><i data-lucide="sparkles"></i></div><h2>${PC.t('ac.empty.title')}</h2><p>${GEN ? PC.t('ac.gen.empty.sub') : PC.t('ac.empty.sub', { name: p.name.split(' — ')[0] })}</p><div class="sg-grid">${sg.map(x => `<div class="sg" data-fill="${esc(x[3])}"><span class="file-tile"><i data-lucide="${x[0]}" class="icon-sm"></i></span><div><b>${esc(x[1])}</b><span class="d">${esc(x[2])}</span></div></div>`).join('')}</div></div>`;
        } else th.innerHTML = `<div class="t-in" id="t-in">${s.messages.map((m, i) => msgHTML(m, i, s)).join('')}</div>`;
        PC.refresh(th);
        th.style.scrollBehavior = 'auto'; th.scrollTop = keepScroll ? prev : th.scrollHeight; th.style.scrollBehavior = '';
      }
      function renderComposer() {
        const s = S();
        $('#ta').placeholder = GEN ? PC.t('ac.ph.gen') : PC.t('ac.ph.' + state.mode);
        $('.cmp-hint').textContent = PC.t(GEN ? 'ac.hint.gen' : 'ac.hint');
        const MI = { ask: 'message-circle', edit: 'file-pen-line', agent: 'bot' };
        $('#b-mode').className = 'pill mode-' + state.mode; $('#b-mode').innerHTML = `<i data-lucide="${MI[state.mode]}" class="icon-sm"></i>${PC.t('as.mode.' + state.mode)}<i data-lucide="chevron-down" class="icon-sm"></i>`;
        $('#b-cli').innerHTML = `<span class="dot dot-success" style="width:6px;height:6px"></span>${CLI[s.cli].name} · <span class="mono" style="font-size:11px">${CLI[s.cli].model}</span><i data-lucide="chevron-down" class="icon-sm"></i>`;
        renderMeter();
        // general chats: plain Q&A only — no artifacts to mention, no edit/agent modes, no project commands
        ['#b-mode', '#b-at', '#b-slash'].forEach(id => $(id).classList.toggle('hidden', GEN));
        const ch = $('#cmp-chips'); ch.classList.toggle('hidden', !state.chips.length);
        ch.innerHTML = state.chips.map((c, i) => `<span class="chip"><i data-lucide="${c.icon}"></i>${esc(c.label)}<button data-rm="${i}"><i data-lucide="x" class="icon-sm"></i></button></span>`).join('');
        PC.refresh($('#cmp'));
        $$('[data-rm]', ch).forEach(b => b.onclick = () => { state.chips.splice(+b.dataset.rm, 1); renderComposer(); });
        const busy = !!state.stream; const sb = $('#b-send');
        sb.className = 'sendb' + (busy ? ' stop' : ''); sb.innerHTML = `<i data-lucide="${busy ? 'square' : 'arrow-up'}"></i>`; sb.title = busy ? PC.t('ac.stop') : ''; PC.refresh(sb);
      }
      /* ===================== usage strip ===================== */
      function renderMeter() {
        const s = S(), pct = Math.min(100, ctxUsed(s) / CLI[s.cli].win * 100), el = $('#b-usage');
        el.innerHTML = `${PC.usage.ring(pct, 14)}<span>${PC.t('use.context')} <b>${Math.round(pct)}%</b></span>`
          + PC.usage.get(s.cli).windows.map(usageWindowLabel).join('')
          + '<i data-lucide="chevron-up" class="icon-sm" style="margin-left:auto"></i>';
        el.setAttribute('data-tip', PC.t('ac.quota.tip', { cli: CLI[s.cli].name }));
        PC.refresh(el);
      }
      function usageWindowLabel(x) {
        const v = Math.round(x.used), tone = PC.usage.tone(v);
        return `<span class="u-sep"></span><span class="${tone ? 'text-' + (v >= 95 ? 'danger' : 'warning') : ''}">${PC.t('use.w.' + x.k + '.short')} <b>${v}%</b></span>`;
      }
      function usageHtml(s) {
        const w = CLI[s.cli].win, u = ctxUsed(s), pct = u / w * 100, lim = PC.usage.get(s.cli), n = x => x.toLocaleString('en-US');
        const warn = pct >= 80 ? `<div class="cx-warn"><i data-lucide="triangle-alert"></i><div>${PC.t('use.compact.warn')}<div class="row gap-2" style="margin-top:8px"><button class="btn btn-secondary btn-sm" id="x-compact"><i data-lucide="fold-vertical" class="icon-sm"></i>${PC.t('use.compact')}</button><button class="btn btn-ghost btn-sm" id="x-newchat"><i data-lucide="square-pen" class="icon-sm"></i>${PC.t('as.new')}</button></div></div></div>` : '';
        return `<div class="cx-h"><span>${PC.t('use.context')}</span><span class="text-subtle" style="text-transform:none;letter-spacing:0;font-weight:500">${fmtK(u)} / ${fmtK(w)} · ${Math.round(pct)}%</span></div>
            <div class="tokbar"><i class="cr" style="width:${s.ctx.cr / w * 100}%"></i><i class="nw" style="width:${s.ctx.nw / w * 100}%"></i><i class="ou" style="width:${s.ctx.o / w * 100}%"></i></div>
            <div class="kv"><span class="k"><i class="dotk cr"></i>${PC.t('use.cached')}</span><span class="v">${n(s.ctx.cr)}</span></div>
            <div class="kv"><span class="k"><i class="dotk nw"></i>${PC.t('use.new')}</span><span class="v">${n(s.ctx.nw)}</span></div>
            <div class="kv"><span class="k"><i class="dotk ou"></i>${PC.t('use.out')}</span><span class="v">${n(s.ctx.o)}</span></div>
            <div class="u-sub">${s.ctx.at ? PC.t('use.last', { t: PC.usage.clock(s.ctx.at) }) + ' · ' : ''}${PC.t('use.compact.hint')}</div>${warn}
          <div class="cx-h"><span>${PC.t('use.limits')} · ${CLI[s.cli].name}</span><span class="row gap-1"><span class="badge">${esc(lim.plan)}</span><button class="btn btn-ghost btn-icon btn-sm" id="x-refresh" data-i18n-tip="use.refresh" style="margin:-6px -6px -6px 0"><i data-lucide="refresh-cw" class="icon-sm"></i></button></span></div>
            ${PC.usage.rows(s.cli)}
            <div class="u-sub" style="margin-top:8px">${PC.t('use.updated', { t: PC.usage.clock(lim.at) })}</div>
            <div class="u-sub">${PC.t('use.account')}</div>
            <div class="src">${PC.t('use.src')}: ${esc(lim.src)}</div>
          <div class="cx-h">${PC.t('ac.ctx.totals')}</div>
            <div class="kv"><span class="k">${PC.t('ac.ctx.in')}</span><span class="v">${n(s.tok.i)}</span></div>
            <div class="kv"><span class="k">${PC.t('ac.ctx.out')}</span><span class="v">${n(s.tok.o)}</span></div>
            <div class="kv"><span class="k">${PC.t('ac.ctx.cache')}</span><span class="v">${n(s.tok.c)}</span></div>
            <div class="kv"><span class="k">${PC.t('ac.ctx.cost')}</span><span class="v">$${((s.tok.i * 15 + s.tok.o * 75 + s.tok.c * 1.5) / 1e6).toFixed(2)}</span></div>`;
      }
      function pathRow(v) { return `<div class="path"><span>${esc(v)}</span><button class="btn btn-ghost btn-icon btn-sm" data-copy="${esc(v)}" style="--_h:22px"><i data-lucide="copy" class="icon-sm"></i></button></div>`; }
      function attachedRow(id) {
        const a = artOf(id); if (!a) return '';
        return `<div class="a-row"><span class="file-tile"><i data-lucide="${a[2]}" class="icon-sm"></i></span><a href="${PC.href('artifacts/' + a[0])}" class="truncate">${esc(a[1])}</a><button class="btn btn-ghost btn-icon btn-sm x" data-detach="${id}"><i data-lucide="x" class="icon-sm"></i></button></div>`;
      }
      function attachedHtml(s) {
        if (GEN) return '';
        return `<div class="cx-h">${PC.t('ac.ctx.attached')}<button class="btn btn-ghost btn-sm" id="x-add" style="margin:-6px -8px -6px 0"><i data-lucide="plus" class="icon-sm"></i>${PC.t('ac.ctx.add')}</button></div>${s.attached.map(attachedRow).join('') || `<div class="text-xs text-faint">${PC.t('ac.ctx.none')}</div>`}`;
      }
      function chatContextHtml(s) {
        const phases = GEN ? '' : `<div class="kv"><span class="k">${PC.t('ac.ctx.phase')}</span><span class="v">${phaseChip(s.phase)}</span></div><div class="kv"><span class="k">${PC.t('ac.ctx.pphase')}</span><span class="v">${phaseChip(p.phase)}</span></div>`;
        return `<div class="cx-h">${PC.t('ac.context')}</div>
            <div class="kv"><span class="k">${PC.t(GEN ? 'ac.ctx.scope' : 'ac.ctx.project')}</span><span class="v row gap-1">${scopeAv(s.scope)}<span class="truncate">${esc(scopeName(s.scope))}</span></span></div>${phases}
            <div class="kv"><span class="k">${PC.t('ac.messages')}</span><span class="v">${s.messages.length}</span></div>
          ${attachedHtml(s)}
          <div class="cx-h">${PC.t('ac.ctx.runtime')}</div>
            <div class="kv"><span class="k">${PC.t('ac.ctx.cli')}</span><span class="v">${CLI[s.cli].name} <span class="text-faint" style="font-weight:400">${CLI[s.cli].ver}</span></span></div>
            <div class="kv"><span class="k">${PC.t('ac.ctx.model')}</span><span class="v mono" style="font-size:12px">${CLI[s.cli].model}</span></div>
          <div class="cx-h">${PC.t(GEN ? 'ac.gen.dir' : 'ac.ctx.dir')}</div>${pathRow(PROJ_DIR)}
          <div class="cx-h"><span>${PC.t(GEN ? 'ac.gen.home' : 'ac.ctx.home')}</span><span class="badge badge-success"><i data-lucide="shield-check"></i>${PC.t(GEN ? 'ac.gen.isolated' : 'ac.isolated')}</span></div>${pathRow(homeOf(s.cli))}
            <div class="note"><i data-lucide="lock-keyhole"></i><span>${PC.t(GEN ? 'ac.gen.home.note' : 'ac.ctx.home.note')}</span></div>
          <div class="cx-h">${PC.t('ac.ctx.sid')}</div>${pathRow(s.sid)}
          <div class="cx-h">${PC.t('ac.ctx.chat')}</div>${pathRow(chatOf(s))}
            <div class="note"><i data-lucide="folder-open"></i><span>${PC.t(GEN ? 'ac.gen.chat.note' : 'ac.ctx.chat.note')}</span></div>
          <div class="row gap-2" style="margin-top:12px"><button class="btn btn-secondary btn-sm grow" data-exp="md"><i data-lucide="file-code-2" class="icon-sm"></i>Markdown</button><button class="btn btn-secondary btn-sm grow" data-exp="json"><i data-lucide="braces" class="icon-sm"></i>JSON</button></div>`;
      }
      function openUsage() {
        const strip = $('#b-usage'), s = S();
        const pop = PC.popover(strip, `<div class="ctx-pop"><div>${usageHtml(s)}</div><div>${chatContextHtml(s)}</div></div>`, () => {});
        const r = $('#cmp').getBoundingClientRect();
        pop.style.width = r.width + 'px'; pop.style.left = r.left + 'px';
        pop.style.top = Math.max(8, strip.getBoundingClientRect().top - pop.offsetHeight - 6) + 'px';
        bindUsage(pop, s);
      }
      function copyText(v) {
        try { if (navigator.clipboard) navigator.clipboard.writeText(v); } catch (e) { /* ignore */ }
        PC.toast(PC.t('ac.copied'));
      }
      function attachTo(s, id) {
        if (!s.attached.includes(id)) { s.attached.push(id); save(); }
        openUsage();
      }
      function detachFrom(s, id) { s.attached = s.attached.filter(x => x !== id); save(); openUsage(); }
      function bindUsage(pop, s) {
        const xc = $('#x-compact', pop), xn = $('#x-newchat', pop), xa = $('#x-add', pop);
        if (xc) xc.onclick = () => compactChat(pop, s);
        if (xn) xn.onclick = () => { pop.remove(); newChat(); };
        if (xa) xa.onclick = e => mentionPopover(e.currentTarget, id => attachTo(s, id));
        $('#x-refresh', pop).onclick = () => refreshUsage(pop, s);
        $$('[data-detach]', pop).forEach(b => { b.onclick = () => detachFrom(s, b.dataset.detach); });
        $$('[data-copy]', pop).forEach(b => { b.onclick = () => copyText(b.dataset.copy); });
        $$('[data-exp]', pop).forEach(b => { b.onclick = () => exportTranscript(b.dataset.exp); });
      }
      function compactChat(pop, s) {
        const w = CLI[s.cli].win;
        s.ctx = { cr: Math.round(w * .05), nw: Math.round(w * .02), o: 0, at: nowIso() };
        pop.remove(); save(); renderMeter(); PC.toast(PC.t('use.compacted'), { icon: 'fold-vertical' });
      }
      function refreshUsage(pop, s) {
        const l = PC.usage.get(s.cli); l.at = nowIso();
        pop.remove(); PC.usage.set(s.cli, l); PC.toast(PC.t('use.refreshed'), { icon: 'refresh-cw' });
      }
      function renderCtx() { if (document.querySelector('.popover .ctx-pop')) openUsage(); }
      function mentionPopover(anchor, pick) {
        PC.popover(anchor, `<div class="menu-label">${PC.t('ac.mention.title')}</div>` + ARTL.map(a => `<button class="menu-item" data-v="${a[0]}"><i data-lucide="${a[2]}"></i><span class="truncate" style="max-width:240px">${esc(a[1])}</span></button>`).join(''), pick);
      }

      /* ===================== export ===================== */
      function transcriptMd(s) {
        const lines = [`# ${s.title}`, '', GEN ? '- Scope: general (no project)' : `- Project: ${p.name}`, `- Phase: ${s.phase || '—'}`, `- CLI: ${CLI[s.cli].name} (${CLI[s.cli].model})`, `- CLI profile: ${homeOf(s.cli)}`, `- Chat history: ${chatOf(s)}`, `- CLI session: ${s.sid}`, ''];
        s.messages.forEach(m => {
          if (m.role === 'user') { lines.push(`### You · ${m.time}`, '', m.text, ''); return; }
          lines.push(`### Assistant · ${m.time}`, '');
          m.blocks.forEach(b => {
            if (b.t === 'tx') lines.push(b.md, '');
            else if (b.t === 'tool') lines.push('```', '$ ' + b.cmd, ...(b.out || []).map(o => o[1]), '```', '');
            else if (b.t === 'cite') lines.push('Sources: ' + b.items.map(c => `${c[1]} (${c[2]})`).join('; '), '');
            else if (b.t === 'art') lines.push(`> Artifact ${b.action}: **${b.title}** (${b.ver})`, '');
            else if (b.t === 'diff') lines.push('```diff', ...b.lines.map(l => (l[0] === ' ' ? ' ' : l[0]) + l[1]), '```', '');
            else if (b.t === 'plan') lines.push(`**${b.title}**`, ...b.items.map(i => `- [${i[0] ? 'x' : ' '}] ${i[1]}`), '');
          });
        });
        return lines.join('\n');
      }
      function exportTranscript(fmt) {
        const s = S();
        const body = fmt === 'json' ? JSON.stringify({ id: s.id, title: s.title, project: p.id, phase: s.phase, cli: s.cli, model: CLI[s.cli].model, home: homeOf(s.cli), cliSession: s.sid, tokens: s.tok, messages: s.messages }, null, 2) : transcriptMd(s);
        const name = s.title.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase() + '.' + fmt;
        try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: fmt === 'json' ? 'application/json' : 'text/markdown' })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); } catch (e) { /* ignore */ }
        PC.toast(PC.t('ac.exported', { f: esc(name) }), { tone: 'success', icon: 'download' });
      }

      /* ===================== replies (simulated CLI) ===================== */
      const CMDS = [['summarize', 'file-text'], ['brd', 'file-text'], ['stories', 'list-checks'], ['estimate', 'calculator'], ['adr', 'git-pull-request-arrow'], ['scaffold', 'folder-tree'], ['plan', 'kanban']];

      /* ===================== replies for projects other than Lotus Pay (no Lotus-specific facts) ===================== */
      function replyContext(text, s, cwd) {
        const X = (en, v) => PC.lang === 'vi' ? v : en;
        const t = text.replace(/^\/\w+\s*/, '').trim() || X('the current project context', 'ngữ cảnh dự án hiện tại');
        const short = t.length > 60 ? t.slice(0, 60) + '…' : t;
        const bin = s.cli === 'codex' ? 'codex exec' : 'claude -p';
        const mk = (label, o, dur) => tool(label, `${bin} "${short.replace(/"/g, "'")}" ${s.cli === 'codex' ? '--cd' : '--cwd'} ${cwd}`, o, dur);
        return { X, t, short, mk };
      }
      function genericReply(text, cmd, mode, s) {
        const { X, t, short, mk } = replyContext(text, s, PROJ_DIR);
        const name = p.name.split(' — ')[0], F = D.facts[p.id];
        const early = p.phase === 'initial';
        if (early && (cmd === 'scaffold' || cmd === 'plan' || mode === 'agent')) return { tool: mk(X('Check phase gate', 'Kiểm tra cổng giai đoạn'), out(['info', 'phase  ' + PC.t('phase.initial') + ' (in progress)'], ['warn', 'gate   ' + PC.L(p.state.scaffolding.gate)]), '1.2s'), md: X('Agent work is not available yet for **' + name + '**. ' + PC.L(p.state.scaffolding.gate) + '. I can keep helping with the Initial phase: requirements, scope and estimates.', 'Chưa thể giao việc cho agent ở **' + name + '**. ' + PC.L(p.state.scaffolding.gate) + '. Mình vẫn hỗ trợ được giai đoạn Khởi tạo: yêu cầu, scope và ước lượng.'), extra: [] };
        if (!early && !p.repo && (cmd === 'scaffold' || mode === 'agent')) return { tool: mk(X('Check repository', 'Kiểm tra repository'), out(['info', 'phase  ' + PC.t('phase.release') + ' (not started)'], ['warn', 'repo   ' + X('not connected', 'chưa kết nối')]), '0.9s'), md: X('**' + name + '** has no repository yet. Create a new one or link an empty folder on the Scaffolding page; then I can draft the architecture and run the scaffolding steps.', '**' + name + '** chưa có repository. Hãy tạo mới hoặc liên kết một thư mục trống ở trang Scaffolding; sau đó mình có thể soạn kiến trúc và chạy các bước scaffolding.'), extra: [] };
        if (cmd === 'summarize') return { tool: mk(X('Read project artifacts', 'Đọc tài liệu dự án'), out(['info', 'read  ' + p.artifacts + ' artifacts and sources'], ['ok', 'done']), '7.6s'), md: PC.L(F.sum), extra: [] };
        if (cmd === 'brd' && PC.phaseStatus('initial', p) === 'skipped') return { tool: mk(X('Check phase', 'Kiểm tra giai đoạn'), out(['warn', 'phase  ' + PC.t('phase.initial') + ' (skipped)']), '0.6s'), md: X('**' + name + '** started at Scaffolding, so the Initial phase is skipped and has no BRD. I can summarise the requirements from the client documents instead, or draft the architecture from them.', '**' + name + '** bắt đầu từ Scaffolding nên giai đoạn Khởi tạo đã được bỏ qua và không có BRD. Mình có thể tóm tắt yêu cầu từ tài liệu khách hàng, hoặc soạn kiến trúc từ các tài liệu đó.'), extra: [] };
        if (cmd === 'brd') return { tool: mk(X('Draft BRD', 'Soạn BRD'), out(['info', 'read  sources and meeting notes'], ['ok', 'save  BRD → Draft']), '18.4s'), md: X('I drafted an outline of the BRD for **' + name + '** from the available sources, with each requirement linked to its source. Please review the priorities first.', 'Mình đã soạn bản phác thảo BRD cho **' + name + '** từ các nguồn hiện có, mỗi yêu cầu đều dẫn nguồn. Bạn xem lại mức ưu tiên trước nhé.'), extra: [art(null, 'Business Requirements Doc (outline)', 'file-text', 'created', 'Draft', X('outline · sources linked', 'phác thảo · có dẫn nguồn'))] };
        if (cmd === 'stories') return { tool: mk(X('Write user stories', 'Viết user story'), out(['info', 'read  requirements'], ['ok', 'save  stories']), '12.0s'), md: X('Draft stories for **' + t + '**, each with Given/When/Then acceptance criteria, are ready as an artifact. Review them before they feed Development.', 'Các user story cho **' + t + '**, mỗi story có tiêu chí chấp nhận Given/When/Then, đã sẵn sàng dưới dạng tài liệu. Hãy review trước khi đưa vào giai đoạn Phát triển.'), extra: [art(null, 'User stories – ' + short, 'list-checks', 'created', 'Draft', X('acceptance criteria included', 'có tiêu chí chấp nhận'))] };
        if (cmd === 'estimate') return { tool: mk(X('Estimate effort', 'Ước lượng effort'), out(['info', 'read  scope and requirements'], ['ok', 'done']), '9.8s'), md: X('A first estimate for **' + t + '** will be a range, not a number, until the open questions are answered. I would give a low, expected and high case and list the assumptions behind each.', 'Ước lượng đầu tiên cho **' + t + '** nên là một khoảng, chưa phải một con số, cho tới khi các câu hỏi mở được trả lời. Mình sẽ đưa kịch bản thấp, kỳ vọng và cao kèm giả định cho từng kịch bản.'), extra: [] };
        if (cmd === 'adr') return { tool: mk(X('Write ADR', 'Viết ADR'), out(['info', 'read  architecture artifacts'], ['ok', 'save  ADR → Draft']), '13.1s'), md: X('I drafted an ADR for **' + t + '** with context, decision, alternatives and consequences. Confirm the consequences section with your tech lead.', 'Mình đã soạn một ADR cho **' + t + '** gồm bối cảnh, quyết định, phương án thay thế và hệ quả. Bạn xác nhận phần hệ quả với tech lead nhé.'), extra: [art(null, 'ADR · ' + short, 'git-pull-request-arrow', 'created', 'Draft', X('Status: Proposed', 'Trạng thái: Đề xuất'))] };
        if (cmd === 'plan' || cmd === 'scaffold' || mode === 'agent') return { tool: mk(X('Create plan', 'Tạo kế hoạch'), out(['info', 'read  repo and artifacts'], ['ok', 'done  5 steps']), '8.7s'), md: X('Here is the plan for **' + t + '**. It runs in a dedicated git worktree; nothing reaches your main branch until you review the pull request.', 'Đây là kế hoạch cho **' + t + '**. Nó chạy trong git worktree riêng; không có gì chạm vào nhánh chính cho tới khi bạn review pull request.'), extra: [plan(X('Agent plan', 'Kế hoạch cho agent'), [[false, X('Create worktree from the main branch', 'Tạo worktree từ nhánh chính')], [false, X('Generate or update the files', 'Sinh hoặc cập nhật các file')], [false, X('Run lint, unit and e2e', 'Chạy lint, unit và e2e')], [false, X('Collect evidence for review', 'Thu thập bằng chứng để review')]], true)] };
        if (mode === 'edit') return { tool: mk(X('Propose edit', 'Đề xuất chỉnh sửa'), out(['info', 'read  attached artifacts'], ['ok', 'diff  proposed']), '5.2s'), md: X('The proposed change is ready for **' + t + '**. It is not applied until you click **Apply changes**.', 'Thay đổi đề xuất cho **' + t + '** đã sẵn sàng. Nó chưa được áp dụng cho tới khi bạn bấm **Áp dụng thay đổi**.'), extra: [] };
        return { tool: mk(X('Search project context', 'Tìm trong ngữ cảnh dự án'), out(['info', 'search  ' + p.artifacts + ' artifacts and sources'], ['ok', 'done']), '6.0s'), md: X('Regarding **' + short + '**: ', 'Về **' + short + '**: ') + PC.L(F.ans), extra: [] };
      }
      function generalReply(text, s) {
        const vi = PC.lang === 'vi', X = (en, v) => vi ? v : en;
        const short = text.length > 60 ? text.slice(0, 60) + '…' : text;
        const bin = s.cli === 'codex' ? 'codex exec' : 'claude -p';
        return { tool: tool(X('Answer (no project context)', 'Trả lời (không ngữ cảnh dự án)'), `${bin} "${short.replace(/"/g, "'")}"`, out(['info', 'cwd   ' + PROJ_DIR + ' (empty)'], ['ok', 'done']), '4.1s'),
          md: X('Here is a short answer to **' + short + '**. This chat has no project, so I did not read any project files — if it belongs to a project, pick it next to the chat title so the next answers can use its artifacts.', 'Đây là câu trả lời ngắn cho **' + short + '**. Vì chat này không thuộc dự án nên mình không đọc file dự án nào — nếu nội dung thuộc một dự án, chọn dự án cạnh tiêu đề chat để các câu trả lời sau dùng được tài liệu của dự án đó.'), extra: [] };
      }
      function makeReply(text, cmd, mode, s) {
        if (GEN) return generalReply(text, s);
        const scripted = D.scriptedReplies[p.id];
        if (!scripted) return genericReply(text, cmd, mode, s);
        return scripted(Object.assign({ cmd, mode }, blocks, replyContext(text, s, homeOf(s.cli))));
      }

      /* ===================== sending & streaming ===================== */
      function send(text) {
        const s = S(); text = (text || '').trim();
        if (state.stream) { stopStream(); return; }
        if (!text && !state.chips.length) return;
        const cm = text.match(/^\/(\w+)/), cmd = cm && CMDS.some(c => c[0] === cm[1]) ? cm[1] : null;
        const chips = state.chips.map(c => [c.icon, c.label]);
        state.chips.forEach(c => { if (c.art && !s.attached.includes(c.art)) s.attached.push(c.art); });
        s.messages.push({ role: 'user', time: hhmm(new Date()), text: text || chips.map(c => c[1]).join(', '), chips });
        if (s.messages.length === 1 && /^New chat|^Chat mới$/.test(s.title)) s.title = (text || chips[0][1]).replace(/^\/\w+\s*/, '').slice(0, 52) || s.title;
        s.at = nowIso(); state.chips = [];
        $('#ta').value = ''; $('#ta').style.height = ''; closeMenu();
        renderThread(); renderHead(); save();
        reply(text, cmd, s);
      }
      let timers = [];
      const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
      function reply(text, cmd, s) {
        const rep = makeReply(text, cmd, state.mode, s);
        const st = state.stream = { s, rep, partial: '', done: false };
        renderComposer();
        const inner = $('#t-in'), node = PC.h(`<div class="m"><span class="avatar avatar-ai"><i data-lucide="sparkles" style="width:14px;height:14px"></i></span><div class="m-body"><div class="m-meta"><b>${PC.t('ac.assistant')}</b><span class="cli-b ${s.cli}">${CLI[s.cli].name}</span></div><div class="live"><div class="typing"><i></i><i></i><i></i></div></div></div></div>`);
        inner.appendChild(node); PC.refresh(node); scrollEnd();
        const live = $('.live', node);
        later(() => { live.innerHTML = toolHTML(rep.tool, true); PC.refresh(live); scrollEnd();
          later(() => {
            live.innerHTML = toolHTML(rep.tool, false) + '<div class="md caret" id="stream-md"></div>'; PC.refresh(live);
            const el = $('#stream-md'), full = rep.md; let i = 0;
            const iv = setInterval(() => {
              i = Math.min(full.length, i + 3); st.partial = full.slice(0, i); el.innerHTML = md(st.partial); scrollEnd(true);
              if (i >= full.length) { clearInterval(iv); el.classList.remove('caret'); extras(); }
            }, 18); st.iv = iv;
            function extras() { let k = 0; const nxt = () => { if (k >= rep.extra.length) return finish(); live.insertAdjacentHTML('beforeend', blockHTML(rep.extra[k], -1, -1)); PC.refresh(live); k++; scrollEnd(); later(nxt, 380); }; nxt(); }
          }, 1000);
        }, 650);
      }
      function scrollEnd(soft) { const th = $('#thread'); if (!soft || th.scrollHeight - th.scrollTop - th.clientHeight < 140) { th.style.scrollBehavior = 'auto'; th.scrollTop = th.scrollHeight; th.style.scrollBehavior = ''; } }
      function finish() {
        const st = state.stream; if (!st) return; const { s, rep } = st;
        s.messages.push({ role: 'ai', time: hhmm(new Date()), blocks: [rep.tool, tx(st.partial || rep.md), ...rep.extra] });
        const di = 700 + Math.round(rep.md.length * .6), dout = Math.round(rep.md.length / 3.2) + 120;
        s.tok.i += di; s.tok.o += dout; s.tok.c += 1800;
        // end of turn (Stop hook / result event): the whole previous prompt is now cache read, plus the new input and output
        const at = nowIso(); s.ctx = { cr: ctxUsed(s), nw: di, o: dout, at };
        PC.usage.record(s.cli, at);   // also fires pc:usage → meter + limits re-render
        state.stream = null; timers = []; save(); renderThread(); renderComposer(); renderCtx();
      }
      function stopStream() { const st = state.stream; if (!st) return; clearInterval(st.iv); timers.forEach(clearTimeout); timers = []; if (!st.partial) st.partial = rep0(st); finish(); }
      const rep0 = st => st.rep.md.slice(0, 40) + '…';

      /* ===================== slash / mention menu ===================== */
      function closeMenu() { const m = $('#cmp-menu'); if (m) m.remove(); state.menu = null; }
      function openMenu(kind, items) {
        closeMenu(); if (!items.length) return;
        state.menu = { kind, items, on: 0 };
        const m = PC.h(`<div class="cmp-menu" id="cmp-menu"><div class="menu-label">${PC.t(kind === 'cmd' ? 'ac.cmd.title' : 'ac.mention.title')}</div>${items.map((it, i) => kind === 'cmd'
          ? `<div class="mi ${i === 0 ? 'is-on' : ''}" data-i="${i}"><span class="file-tile"><i data-lucide="${it[1]}" class="icon-sm"></i></span><code>/${it[0]}</code><span class="d">${PC.t('ac.cmd.' + it[0])}</span></div>`
          : `<div class="mi ${i === 0 ? 'is-on' : ''}" data-i="${i}"><span class="file-tile"><i data-lucide="${it[2]}" class="icon-sm"></i></span><span class="truncate">${esc(it[1])}</span></div>`).join('')}</div>`);
        $('#cmp-wrap').appendChild(m); PC.refresh(m);
        m.onmousedown = e => e.preventDefault();
        m.onclick = e => { const it = e.target.closest('[data-i]'); if (it) choose(+it.dataset.i); };
      }
      function moveMenu(d) { const mn = state.menu; if (!mn) return; mn.on = (mn.on + d + mn.items.length) % mn.items.length; $$('#cmp-menu .mi').forEach((e, i) => e.classList.toggle('is-on', i === mn.on)); const on = $('#cmp-menu .is-on'); on && on.scrollIntoView({ block: 'nearest' }); }
      function choose(i) {
        const mn = state.menu; if (!mn) return; const it = mn.items[i], ta = $('#ta');
        if (mn.kind === 'cmd') { ta.value = '/' + it[0] + ' '; }
        else { ta.value = ta.value.replace(/@[^\s@]*$/, ''); state.chips.push({ icon: it[2], label: it[1], art: it[0] }); renderComposer(); }
        closeMenu(); ta.focus(); ta.dispatchEvent(new Event('input'));
      }
      function syncMenu() {
        const v = $('#ta').value, mc = v.match(/^\/(\w*)$/), mm = v.match(/(?:^|\s)@([^\s@]*)$/);
        if (mc) openMenu('cmd', CMDS.filter(c => c[0].startsWith(mc[1].toLowerCase())));
        else if (mm) openMenu('art', ARTL.filter(a => a[1].toLowerCase().includes(mm[1].toLowerCase())).slice(0, 8));
        else closeMenu();
      }

      /* ===================== session actions ===================== */
      function openSession(id) {
        if (state.stream) return;
        state.cur = id; state.chips = []; useScope(S().scope);
        PC.setSub(id);
        try { localStorage.setItem('pc.assistant.page.cur', id); } catch (e) { /* ignore */ }
        renderAll();
      }
      function newChat(scope) {
        if (state.stream) return;
        scope = scope || (S() ? S().scope : PC.data.currentProjectId);
        const ex = state.sessions.find(s => !s.messages.length && s.scope === scope);
        if (ex) { openSession(ex.id); $('#ta').focus(); return; }
        const id = 'n' + Date.now().toString(36), cli = S() ? S().cli : 'claude';
        state.sessions.unshift({ id, scope, title: PC.t('ac.newchat'), phase: scopeProject(scope).phase, cli, at: nowIso(), pinned: false, attached: [], sid: (cli === 'codex' ? 'cdx_' : 'ses_') + Math.random().toString(16).slice(2, 14).toUpperCase(), tok: { i: 0, o: 0, c: 0 }, ctx: { cr: 0, nw: 0, o: 0, at: null }, messages: [] });
        save(); openSession(id); $('#ta').focus();
      }
      function queryScope() {
        const q = route.params.get('scope'); if (!q) return null;
        return q === 'general' ? '__general' : SCOPES.includes(q) ? q : null;
      }
      function initialChat() {
        const h = PC.route.sub; let last = null;
        try { last = localStorage.getItem('pc.assistant.page.cur'); } catch (e) { /* ignore */ }
        const pick = [h, last].find(id => id && state.sessions.some(s => s.id === id));
        const scope = queryScope() || PC.data.currentProjectId;
        const newest = list => list.slice().sort((a, b) => new Date(b.at) - new Date(a.at))[0];
        return pick || (newest(state.sessions.filter(s => s.scope === scope)) || newest(state.sessions)).id;
      }

      function renderAll() { renderHead(); renderThread(); renderComposer(); renderList(); }

      /* ===================== boot ===================== */
      PC.onReady(() => {
        state.cur = initialChat(); useScope(S().scope);
        if (route.sub === 'new') setTimeout(() => newChat(queryScope() || S().scope), 0);
        const ta = $('#ta');
        $('#thread').onclick = e => {
          const tg = e.target.closest('[data-tool]'); if (tg) { tg.parentElement.classList.toggle('is-open'); return; }
          const f = e.target.closest('[data-fill]'); if (f) { ta.value = f.dataset.fill; ta.focus(); ta.dispatchEvent(new Event('input')); return; }
          const ap = e.target.closest('[data-apply]'); if (ap) { const [mi, bi] = ap.dataset.apply.split(':').map(Number), b = S().messages[mi] && S().messages[mi].blocks[bi]; if (b) { b.applied = true; save(); renderThread(true); PC.toast(PC.t('ac.apply.toast'), { icon: 'check-circle-2', tone: 'success' }); } return; }
          const st = e.target.closest('[data-start]'); if (st) { PC.toast(PC.t('ac.plan.started'), { icon: 'git-branch' }); return; }
          const ac = e.target.closest('[data-act]'); if (ac) { const m = ac.closest('.m-body'); if (ac.dataset.act === 'copy') { try { navigator.clipboard && navigator.clipboard.writeText(m.innerText); } catch (err) { /* ignore */ } PC.toast(PC.t('ac.copied')); } else if (ac.dataset.act === 'up') PC.toast(PC.t('ac.thanks'), { icon: 'thumbs-up' }); else PC.toast(PC.t('ac.regen.toast'), { icon: 'rotate-ccw' }); }
        };
        $('#thread').addEventListener('change', e => { const c = e.target.closest('[data-plan]'); if (!c) return; const [mi, bi, k] = c.dataset.plan.split(':').map(Number), b = S().messages[mi] && S().messages[mi].blocks[bi]; if (b) { b.items[k][0] = c.checked; save(); renderThread(true); } });
        ta.addEventListener('input', () => { ta.style.height = 'auto'; ta.style.height = Math.min(200, ta.scrollHeight) + 'px'; syncMenu(); });
        ta.addEventListener('keydown', e => {
          if (state.menu) { if (e.key === 'ArrowDown') { e.preventDefault(); moveMenu(1); return; } if (e.key === 'ArrowUp') { e.preventDefault(); moveMenu(-1); return; } if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); choose(state.menu.on); return; } if (e.key === 'Escape') { closeMenu(); return; } }
          if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(ta.value); }
        });
        $('#b-send').onclick = () => send(ta.value);
        $('#b-slash').onclick = () => { ta.focus(); ta.value = '/'; ta.dispatchEvent(new Event('input')); };
        $('#b-at').onclick = e => mentionPopover(e.currentTarget, id => { const a = artOf(id); if (!state.chips.some(c => c.art === id)) state.chips.push({ icon: a[2], label: a[1], art: id }); renderComposer(); ta.focus(); });
        $('#b-attach').onclick = () => $('#f-in').click();
        $('#f-in').onchange = e => { Array.from(e.target.files).forEach(f => state.chips.push({ icon: 'paperclip', label: f.name })); e.target.value = ''; renderComposer(); PC.toast(PC.t('ac.attached'), { icon: 'paperclip' }); };
        $('#b-mode').onclick = e => PC.popover(e.currentTarget, [['ask', 'message-circle'], ['edit', 'file-pen-line'], ['agent', 'bot']].map(m => `<button class="menu-item" data-v="${m[0]}" style="min-width:250px"><i data-lucide="${m[1]}"></i><span class="grow"><b style="font-weight:500">${PC.t('as.mode.' + m[0])}</b><span class="text-subtle" style="display:block;font-size:11px">${PC.t('ac.mode.' + m[0] + '.d')}</span></span>${state.mode === m[0] ? '<i data-lucide="check"></i>' : ''}</button>`).join(''), v => { state.mode = v; renderComposer(); });
        $('#b-cli').onclick = e => PC.popover(e.currentTarget, `<div class="menu-label">${PC.t('ac.cli.pick')}</div>` + PC.data.cli.map(c => `<button class="menu-item" data-v="${c.id}" style="min-width:260px"><span class="dot dot-success"></span><span class="grow"><b style="font-weight:500">${c.name}</b><span class="text-subtle mono" style="display:block;font-size:11px">${c.model}</span></span>${S().cli === c.id ? '<i data-lucide="check"></i>' : ''}</button>`).join(''), v => { const s = S(); if (s.cli !== v) { s.cli = v; save(); renderAll(); PC.toast(PC.t('ac.cli.switched', { cli: CLI[v].name }), { icon: 'terminal' }); } });
        $('#b-usage').onclick = openUsage;
        document.addEventListener('mousedown', e => { if (state.menu && !e.target.closest('#cmp-menu, #ta')) closeMenu(); });
        document.addEventListener('pc:route', e => { const hh = e.detail.sub; if (hh === 'new') newChat(); else if (hh && hh !== state.cur && state.sessions.some(s => s.id === hh)) openSession(hh); });
        document.addEventListener('pc:usage', () => { if (state.cur) { renderMeter(); renderCtx(); } });
        document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'h') { e.preventDefault(); openHistory($('#h-title')); } });
        renderAll();
      });
      document.addEventListener('pc:lang', () => { if (state.cur) { closeMenu(); renderAll(); } });
    })();
  
  },
});
