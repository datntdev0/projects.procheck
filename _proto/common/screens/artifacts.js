PC.screen('artifacts', {
  shell: 'project',
  crumb: 'nav.artifacts',
  css: `
    /* ===== Artifacts — 3-pane manager. Page-only styles, semantic tokens only ===== */
    .ar-wrap { container-type: inline-size; container-name: ar; height: 100%; }
    .ar { height: 100%; display: grid; grid-template-columns: 276px minmax(0, 1fr); position: relative; overflow: hidden; }
    .ar.meta-open { grid-template-columns: 276px minmax(0, 1fr) 300px; }
    .ph-c-initial { --ph: var(--phase-initial); --ph-fg: var(--brand-fg); }
    .ph-c-release { --ph: var(--phase-release); --ph-fg: var(--accent-purple); }
    .ph-c-sdlc { --ph: var(--phase-sdlc); --ph-fg: var(--accent-teal-fg); }

    /* ---- left list pane ---- */
    .lp { display: flex; flex-direction: column; min-width: 0; min-height: 0; border-right: 1px solid var(--border-default); background: var(--bg-surface); }
    /* plain glyphs instead of colored file tiles (rule 5) */
    .ar .file-tile, .tpl .file-tile, .chk-list .file-tile { background: none !important; border: 0 !important; color: var(--fg-subtle) !important; width: 18px; height: 18px; border-radius: 0; flex-shrink: 0; }
    .lp-top { padding: var(--space-3); display: flex; flex-direction: column; gap: var(--space-3); background: var(--bg-surface); border-bottom: 1px solid var(--border-default); }
    .lp-actions { display: flex; gap: var(--space-2); }
    .lp-actions .btn { flex: 1; padding: 0 var(--space-2); }
    .lp-list { flex: 1; overflow: auto; padding: 0 0 var(--space-6); }
    .grp + .grp { border-top: 1px solid var(--border-default); }
    .grp-h { display: flex; align-items: center; gap: 8px; width: 100%; border: 0; background: none; cursor: pointer; padding: 12px var(--space-4) 6px; font-size: var(--text-2xs); font-weight: var(--weight-semibold); text-transform: uppercase; letter-spacing: .08em; color: var(--fg-subtle); }
    .grp-h .pdot { width: 7px; height: 7px; border-radius: 50%; background: var(--ph); }
    .grp-h .chev { margin-left: auto; transition: transform var(--dur-fast); }
    .grp.is-closed .chev { transform: rotate(-90deg); } .grp.is-closed .grp-items { display: none; }
    .grp-h .count { font-weight: var(--weight-medium); color: var(--fg-faint); }
    /* list = ruled rows; active row = tint + 3px brand stripe */
    .it { display: flex; align-items: flex-start; gap: 10px; width: 100%; text-align: left; border: 0; border-top: 1px solid var(--border-subtle); background: none; cursor: pointer; padding: 9px var(--space-4); border-radius: 0; position: relative; }
    .grp-items .it:first-child { border-top-color: transparent; }
    .it:hover { background: var(--bg-hover); }
    .it.is-active { background: var(--brand-soft); }
    .it.is-active::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: var(--brand); }
    .it .file-tile { margin-top: 1px; }
    .it .t { font-size: var(--text-sm); font-weight: var(--weight-medium); color: var(--fg-strong); line-height: 1.3; }
    .it .s { font-size: var(--text-2xs); color: var(--fg-subtle); display: flex; align-items: center; gap: 6px; margin-top: 1px; }
    .it.is-active .t { color: var(--brand-fg); }
    .it .new { margin-left: auto; }
    .st-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--fg-faint); flex-shrink: 0; }
    .st-dot.approved { background: var(--success); } .st-dot.review { background: var(--warning); } .st-dot.draft { background: var(--fg-faint); }
    .ar-empty { height: 100%; display: flex; align-items: center; justify-content: center; padding: var(--space-8); }
    .ar-empty .box { max-width: 460px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: var(--space-3); }
    .ar-empty .rec { display: flex; align-items: flex-start; gap: 10px; text-align: left; padding: 12px 0 0; margin-top: var(--space-2); border-top: 1px solid var(--border-default); font-size: var(--text-sm); width: 100%; }
    .lp-empty { padding: var(--space-8) var(--space-4); text-align: center; color: var(--fg-subtle); font-size: var(--text-sm); }

    /* ---- center ---- */
    .cp { display: flex; flex-direction: column; min-width: 0; min-height: 0; background: var(--bg-surface); }
    .cp-head { padding: var(--space-3) var(--space-5) 0; border-bottom: 1px solid var(--border-default); background: var(--bg-surface); }
    .cp-title { display: flex; align-items: center; gap: var(--space-3); min-width: 0; }
    .cp-title .file-tile { width: 20px; height: 20px; align-self: flex-start; margin-top: 3px; }
    .cp-title h3 { font-size: var(--text-lg); line-height: 1.3; }
    .cp-sub { font-size: var(--text-xs); color: var(--fg-subtle); display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-top: 2px; }
    .cp-tools { display: flex; align-items: center; gap: var(--space-2); padding: 10px 0; flex-wrap: wrap; }
    .cp-tools .sp { flex: 1; }
    .vbtn { gap: 6px; }
    .vbtn .by { color: var(--fg-subtle); font-weight: var(--weight-regular); }
    .ai-mark { color: var(--fg-default); font-weight: var(--weight-medium); }
    .cp-body { flex: 1; overflow: auto; min-height: 0; position: relative; }
    .banner { display: flex; align-items: center; gap: var(--space-3); padding: 8px var(--space-5); font-size: var(--text-xs); background: var(--bg-surface); border-bottom: 1px solid var(--border-default); box-shadow: inset 3px 0 0 var(--warning); color: var(--fg-default); }
    .banner > svg { color: var(--warning-fg); }
    .banner.ai { box-shadow: inset 3px 0 0 var(--brand); } .banner.ai > svg { color: var(--brand-fg); }
    .banner .sp { flex: 1; }

    /* rendered document */
    .adoc { max-width: 780px; margin: 0 auto; padding: var(--space-8) var(--space-10) var(--space-16); font-size: 14px; line-height: 1.7; color: var(--fg-default); }
    .adoc h1 { font-size: 26px; margin-bottom: 6px; letter-spacing: -.01em; }
    .adoc h2 { font-size: 18px; margin: 32px 0 10px; padding-top: 4px; font-weight: var(--weight-semibold); }
    .adoc h3 { margin: 22px 0 6px; }
    .adoc p { margin: 0 0 12px; } .adoc ul, .adoc ol { margin: 0 0 14px; padding-left: 22px; } .adoc li { margin: 3px 0; }
    .adoc li::marker { color: var(--fg-faint); }
    .adoc code { font-size: 12px; padding: 1px 6px; border-radius: var(--radius-xs); background: var(--bg-surface-3); color: var(--fg-default); }
    .adoc .code { margin: 0 0 14px; }
    .adoc hr { margin: 24px 0; }
    .adoc .tbl { margin: 8px 0 18px; }
    .adoc table { width: 100%; border-collapse: collapse; font-size: var(--text-sm); line-height: 1.5; }
    .adoc th { text-align: left; font-size: var(--text-xs); font-weight: var(--weight-medium); color: var(--fg-subtle); background: var(--bg-surface-2); padding: 9px 12px; border-bottom: 1px solid var(--border-default); white-space: nowrap; }
    .adoc td { padding: 10px 12px; border-bottom: 1px solid var(--border-subtle); vertical-align: top; }
    .adoc tr:last-child td { border-bottom: 0; }
    .adoc td code { font-weight: var(--weight-medium); color: var(--fg-default); background: none; padding: 0; white-space: nowrap; }
    /* notices: flat bar with a 3px tone stripe (rule 8) */
    .adoc .callout { --ct: var(--info); --ct-fg: var(--info-fg); display: flex; gap: 12px; padding: 10px 14px; margin: 0 0 16px; border-radius: var(--radius-md); border: 1px solid var(--border-default); border-left: 3px solid var(--ct); background: var(--bg-surface); font-size: var(--text-sm); line-height: 1.6; }
    .adoc .callout svg { margin-top: 3px; flex-shrink: 0; color: var(--ct-fg); }
    .adoc .callout.warning { --ct: var(--warning); --ct-fg: var(--warning-fg); }
    .adoc .callout.ai { --ct: var(--brand); --ct-fg: var(--brand-fg); }
    .adoc [data-src] { border-radius: var(--radius-xs); transition: background var(--dur-fast); cursor: text; }
    .adoc [data-src]:hover { background: var(--bg-hover); }
    .adoc .is-picked { background: var(--brand-soft) !important; box-shadow: 0 0 0 2px var(--brand-soft-2); }
    .adoc .ai-busy { background: linear-gradient(90deg, var(--bg-surface-3) 25%, var(--bg-surface-2) 50%, var(--bg-surface-3) 75%); background-size: 200% 100%; animation: shimmer 1.2s infinite; }
    .adoc .doc-lead { color: var(--fg-muted); }
    .c-mark { display: inline-flex; align-items: center; justify-content: center; gap: 3px; margin-left: 8px; height: 20px; min-width: 20px; padding: 0 6px; border-radius: var(--radius-xs); border: 0; cursor: pointer; vertical-align: middle; font-size: 10px; font-weight: 600; background: var(--warning-soft); color: var(--warning-fg); }
    .c-mark svg { width: 11px; height: 11px; }
    .c-mark.done { background: var(--bg-surface-3); color: var(--fg-subtle); }
    .ai-suggest { margin: 4px 0 14px; padding: 10px 14px; border-radius: var(--radius-md); border: 1px solid var(--border-default); border-left: 3px solid var(--brand); background: var(--bg-surface); font-size: var(--text-sm); line-height: 1.6; }
    .ai-suggest .k { display: flex; align-items: center; gap: 6px; font-size: var(--text-2xs); font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--brand-fg); margin-bottom: 6px; }
    .ai-suggest .old { color: var(--fg-subtle); text-decoration: line-through; margin-bottom: 4px; font-size: var(--text-xs); }
    .ai-suggest .new { color: var(--fg-strong); }
    .ai-suggest .acts { display: flex; gap: 6px; margin-top: 10px; }

    /* floating AI mini-toolbar */
    .ai-bar { position: fixed; z-index: var(--z-dropdown); display: flex; align-items: center; gap: 2px; padding: 4px; border-radius: var(--radius-lg); background: var(--bg-inverse); color: var(--fg-inverse); box-shadow: var(--shadow-lg); animation: popIn var(--dur-fast) var(--ease-out); }
    .ai-bar button { height: 28px; padding: 0 9px; border: 0; border-radius: var(--radius-sm); background: transparent; color: inherit; font-size: var(--text-xs); font-weight: var(--weight-medium); display: inline-flex; align-items: center; gap: 6px; cursor: pointer; white-space: nowrap; }
    .ai-bar button:hover { background: color-mix(in srgb, var(--fg-inverse) 14%, transparent); }
    .ai-bar button.ask { background: var(--brand); color: var(--fg-on-brand); }
    .ai-bar .sep { width: 1px; height: 16px; background: color-mix(in srgb, var(--fg-inverse) 22%, transparent); margin: 0 3px; }
    .ai-bar svg { width: 13px; height: 13px; }

    /* editor + diff */
    .md-edit { display: block; width: 100%; height: 100%; min-height: 100%; border: 0; resize: none; outline: none; padding: var(--space-6) var(--space-8); background: var(--bg-surface); color: var(--fg-default); font-family: var(--font-mono); font-size: 12.5px; line-height: 1.75; tab-size: 2; }
    .dv { padding: var(--space-5); max-width: 980px; margin: 0 auto; }
    .dv .diff { margin-top: var(--space-3); }
    .dv .diff-line { white-space: pre-wrap; word-break: break-word; }
    .dv .diff-line > span:nth-child(-n+2) { white-space: nowrap; }
    .dv .fold { padding: 4px 12px; color: var(--fg-subtle); background: var(--bg-surface-2); font-size: var(--text-xs); font-family: var(--font-sans); border-top: 1px dashed var(--border-subtle); border-bottom: 1px dashed var(--border-subtle); cursor: pointer; }
    .dv .fold:hover { color: var(--brand-fg); }
    .dv .sum { display: flex; align-items: center; gap: var(--space-3); font-size: var(--text-sm); }
    .dv .sum .add { color: var(--success-fg); font-weight: 600; } .dv .sum .del { color: var(--danger-fg); font-weight: 600; }

    /* meta pane */
    .meta { display: none; flex-direction: column; min-height: 0; border-left: 1px solid var(--border-default); background: var(--bg-surface); overflow: auto; }
    .ar.meta-open .meta { display: flex; }
    .m-sec { padding: var(--space-4); border-bottom: 1px solid var(--border-subtle); }
    .m-h { display: flex; align-items: center; justify-content: space-between; font-size: var(--text-2xs); font-weight: var(--weight-semibold); text-transform: uppercase; letter-spacing: .08em; color: var(--fg-subtle); margin-bottom: var(--space-2); }
    .m-row { display: flex; align-items: flex-start; gap: 10px; padding: 7px 8px; margin: 0 -8px; border-radius: var(--radius-sm); font-size: var(--text-sm); color: var(--fg-default); text-decoration: none !important; cursor: pointer; border: 0; background: none; width: calc(100% + 16px); text-align: left; }
    .m-row:hover { background: var(--bg-hover); }
    .m-row .file-tile { margin-top: 1px; }
    .m-row .s { font-size: var(--text-2xs); color: var(--fg-subtle); }
    .m-empty { font-size: var(--text-xs); color: var(--fg-faint); padding: 4px 0; }
    .hist { list-style: none; padding: 0; margin: 0; }
    .hist li { position: relative; padding: 0 0 14px 22px; cursor: pointer; }
    .hist li::before { content: ""; position: absolute; left: 4px; top: 6px; bottom: -6px; width: 2px; background: var(--border-default); }
    .hist li:last-child::before { display: none; }
    .hist li::after { content: ""; position: absolute; left: 0; top: 4px; width: 10px; height: 10px; border-radius: 50%; background: var(--bg-surface); border: 2px solid var(--border-strong); }
    .hist li.cur::after { border-color: var(--brand); background: var(--brand); }
    .hist li.ai.cur::after { background: var(--brand); }
    .hist .t { font-size: var(--text-sm); font-weight: var(--weight-medium); color: var(--fg-strong); }
    .hist .s { font-size: var(--text-xs); color: var(--fg-subtle); }
    /* comments: ruled lines, not boxes */
    .cm { padding: 8px 0; font-size: var(--text-xs); }
    .cm + .cm { border-top: 1px solid var(--border-subtle); }
    .m-h + .cm { padding-top: 0; }
    .cm b { color: var(--fg-strong); } .cm q { display: block; margin-top: 2px; color: var(--fg-muted); quotes: none; }
    .tone-1 { background: var(--brand); } .tone-2 { background: var(--accent-purple); } .tone-3 { background: var(--accent-magenta); } .tone-4 { background: var(--accent-teal); color: var(--gray-900); } .tone-ai { background: var(--brand); }
    .avatar.xs { width: 22px; height: 22px; font-size: 9px; border-width: 1.5px; }

    /* modals */
    .tpl-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--space-2); }
    .tpl { text-align: left; padding: 10px 12px; border: 1px solid var(--border-default); border-radius: var(--radius-md); background: var(--bg-surface); cursor: pointer; display: flex; flex-direction: column; gap: 4px; }
    .tpl:hover { border-color: var(--border-strong); background: var(--bg-surface-2); }
    .tpl.is-on { border-color: var(--brand); background: var(--brand-soft); box-shadow: inset 0 0 0 1px var(--brand); }
    .tpl .n { font-size: var(--text-sm); font-weight: var(--weight-semibold); color: var(--fg-strong); }
    .tpl .d { font-size: var(--text-2xs); color: var(--fg-subtle); line-height: 1.4; }
    .tpl.is-on .file-tile { color: var(--brand-fg) !important; }
    .chk-list { display: flex; flex-direction: column; border: 1px solid var(--border-default); border-radius: var(--radius-md); max-height: 150px; overflow: auto; }
    .chk-list label { display: flex; align-items: center; gap: 10px; padding: 7px 12px; font-size: var(--text-sm); cursor: pointer; border-bottom: 1px solid var(--border-subtle); }
    .chk-list label:last-child { border-bottom: 0; } .chk-list label:hover { background: var(--bg-hover); }
    .gen-steps { list-style: none; padding: 0; margin: var(--space-4) 0 0; display: flex; flex-direction: column; gap: 10px; }
    .gen-steps li { display: flex; align-items: center; gap: 10px; font-size: var(--text-sm); color: var(--fg-subtle); }
    .gen-steps li.done { color: var(--fg-default); } .gen-steps li.done svg { color: var(--success); } .gen-steps li.cur { color: var(--fg-strong); font-weight: 500; }
    .gen-steps .ic { width: 18px; height: 18px; display: inline-flex; align-items: center; justify-content: center; }

    /* container-driven responsiveness: assistant panel is open by default so canvas is often < 1100px */
    @container ar (max-width: 1100px) {
      .ar.meta-open { grid-template-columns: 276px minmax(0, 1fr); }
      .meta { position: absolute; right: 0; top: 0; bottom: 0; width: 300px; z-index: 5; box-shadow: var(--shadow-lg); }
    }
    @container ar (max-width: 820px) {
      .ar, .ar.meta-open { grid-template-columns: 236px minmax(0, 1fr); }
      .adoc { padding: var(--space-6) var(--space-5) var(--space-12); }
      .btn-lbl { display: none; }
    }
    @media (max-width: 760px) { .tpl-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  `,
  html: `
  <main class="canvas"><div class="canvas-inner flush">
    <div class="ar-wrap"><div class="ar meta-open" id="ar">
      <aside class="lp">
        <div class="lp-top">
          <div class="lp-actions">
            <a class="btn btn-secondary btn-sm" href="#/sources?upload=1" style="text-decoration:none"><i data-lucide="upload"></i><span data-i18n="ar.upload"></span></a>
            <button class="btn btn-ai btn-sm" id="btn-gen"><i data-lucide="sparkles"></i><span data-i18n="ar.generate"></span></button>
          </div>
          <div class="input-group"><i data-lucide="search"></i><input class="input" id="lp-q" data-i18n-placeholder="ar.search" style="height:32px"></div>
        </div>
        <div class="lp-list" id="lp-list"></div>
      </aside>
      <section class="cp" id="cp"></section>
      <aside class="meta" id="meta"></aside>
    </div></div>
  </div></main>
`,
  mount(route) {
    PC.i18n.extend({
      en: {
        'ar.empty.t': 'No generated artifacts yet', 'ar.empty.d': 'Artifacts are documents the Assistant drafts from your sources: meeting notes, BRD, scope, estimation. Nothing has been generated for this project yet.', 'ar.empty.list': 'Generated documents will appear here.', 'ar.empty.cta': 'Generate first artifact',
        'ar.empty.rec': 'Recommended first: Meeting notes', 'ar.empty.rec.d': 'Built from the intro call transcript. Every later artifact builds on it.', 'ar.empty.meta': 'Select an artifact to see its sources, linked tasks, comments and history.', 'ar.empty.ctx': '{n} sources',
        'ar.sg.first1': 'Summarize the intro call', 'ar.sg.first2': 'Draft discovery questions',
        'ar.skip.t': 'No artifacts yet', 'ar.skip.d': 'This project started at Scaffolding, so the Initial phase was skipped: there is no meeting notes, BRD, scope, estimate or SOW. The first artifacts are the C4 architecture and ADRs drafted from your client documents.', 'ar.skip.list': 'Architecture and ADRs from Scaffolding will appear here.', 'ar.skip.cta': 'Draft architecture',
        'ar.skip.rec': 'Recommended first: Solution architecture (C4)', 'ar.skip.rec.d': 'Drafted from the RFP and the client requirements draft. The ADRs build on it.', 'ar.skip.sg1': 'Summarize the client RFP', 'ar.skip.sg2': 'Which tech stack fits the RFP?',
        'ar.tpl.notes': 'Meeting notes', 'ar.tpl.notes.d': 'Attendees, decisions, actions',
        'ar.upload': 'Upload', 'ar.generate': 'Generate', 'ar.search': 'Search artifacts…',
        'ar.none': 'No results for this search.',
        'ar.new': 'New',
        'ar.st.draft': 'Draft', 'ar.st.review': 'In review', 'ar.st.approved': 'Approved', 'ar.status': 'Status',
        'ar.mode.preview': 'Preview', 'ar.mode.edit': 'Edit markdown', 'ar.mode.diff': 'Diff vs previous',
        'ar.version': 'Version', 'ar.versions': 'Version history', 'ar.latest': 'latest', 'ar.by': 'by', 'ar.assistant': 'Assistant',
        'ar.export': 'Export', 'ar.export.docx': 'Word (.docx)', 'ar.export.pdf': 'PDF (.pdf)', 'ar.export.md': 'Markdown (.md)', 'ar.export.pptx': 'PowerPoint (.pptx)', 'ar.export.html': 'HTML (.html)',
        'ar.export.start': 'Exporting “{t}” as {f}…', 'ar.export.done': 'Saved to Downloads/{n}',
        'ar.details': 'Details', 'ar.ask': 'Ask AI', 'ar.words': '{n} words', 'ar.updated': 'Updated {t}',
        'ar.t.today': 'today', 'ar.t.now': 'just now', 'ar.t.day': '{n} d ago', 'ar.t.week': '{n} w ago', 'ar.t.month': '{n} mo ago',
        'ar.unsaved': 'Unsaved changes', 'ar.save': 'Save as v{n}', 'ar.discard': 'Discard', 'ar.saved': 'Saved as v{n}', 'ar.discarded': 'Changes discarded',
        'ar.viewing.old': 'You are viewing v{v} (read-only).', 'ar.restore': 'Restore this version', 'ar.back.latest': 'Back to latest', 'ar.restored': 'v{v} restored as v{n}',
        'ar.diff.title': 'Changes in v{b} → v{a}', 'ar.diff.none': 'This is the first version — there is nothing to compare yet.', 'ar.diff.fold': '{n} unchanged lines', 'ar.diff.same': 'No differences between these versions.',
        'ar.ai.ask': 'Ask AI', 'ar.ai.rewrite': 'Rewrite', 'ar.ai.expand': 'Expand', 'ar.ai.comment': 'Comment',
        'ar.ai.suggest.rewrite': 'AI rewrite', 'ar.ai.suggest.expand': 'AI expansion', 'ar.ai.accept': 'Accept', 'ar.ai.discard': 'Discard', 'ar.ai.retry': 'Try again',
        'ar.ai.applied': 'Change applied to the draft', 'ar.ai.quote': 'About this passage: “{q}”', 'ar.ai.reply': 'I looked at that passage together with the linked sources. Suggested direction: make it measurable, name an owner and cite the source requirement. Want me to apply this as a tracked edit?',
        'ar.ai.comment.added': 'Comment added', 'ar.comment.resolve': 'Resolve', 'ar.comment.resolved': 'Comment resolved', 'ar.comment.reply': 'Reply sent',
        'ar.meta.from': 'Derived from', 'ar.meta.tasks': 'Linked tasks', 'ar.meta.history': 'History', 'ar.meta.comments': 'Comments', 'ar.meta.none.src': 'No source documents linked.', 'ar.meta.none.tasks': 'No linked tasks yet.', 'ar.meta.none.comments': 'No open comments.',
        'ar.meta.type': 'Details', 'ar.meta.generated': 'Generated by',
        'ar.gen.title': 'Generate artifact', 'ar.gen.tpl': 'Template', 'ar.gen.name': 'Title', 'ar.gen.sources': 'Sources & context', 'ar.gen.cli': 'CLI & model', 'ar.gen.instr': 'Extra instructions (optional)', 'ar.gen.instr.ph': 'e.g. focus on merchant-facing requirements, keep it under 4 pages…', 'ar.gen.go': 'Generate', 'ar.gen.lang': 'Language',
        'ar.gen.s1': 'Reading {n} sources', 'ar.gen.s2': 'Outlining sections', 'ar.gen.s3': 'Drafting content', 'ar.gen.s4': 'Self-review & consistency check', 'ar.gen.s5': 'Saving artifact as Draft',
        'ar.gen.running': 'Running {cli} with this project’s context…', 'ar.gen.done': '“{t}” created as Draft', 'ar.gen.note': 'Generated by {cli} · {model} from {n} sources. Review before approving.',
        'ar.tpl.brd': 'BRD', 'ar.tpl.brd.d': 'Business requirements & objectives', 'ar.tpl.srs': 'SRS', 'ar.tpl.srs.d': 'Software requirements spec', 'ar.tpl.stories': 'User stories', 'ar.tpl.stories.d': 'Stories with acceptance criteria',
        'ar.tpl.est': 'Estimation', 'ar.tpl.est.d': 'Effort & timeline breakdown', 'ar.tpl.sow': 'SOW', 'ar.tpl.sow.d': 'Statement of work', 'ar.tpl.arch': 'Architecture', 'ar.tpl.arch.d': 'C4 views & quality attributes',
        'ar.tpl.adr': 'ADR', 'ar.tpl.adr.d': 'Architecture decision record', 'ar.tpl.test': 'Test plan', 'ar.tpl.test.d': 'Scope, strategy, exit criteria',
        'ar.sg.tighten': 'Tighten NFRs', 'ar.sg.ac': 'Add acceptance criteria', 'ar.sg.vi': 'Translate to Vietnamese', 'ar.sg.summ': 'Summarize for the client', 'ar.sg.trace': 'Check traceability to the BRD',
        'ar.as.reply.sg': 'Working on it with the current document as context. I will propose changes as a tracked edit so you can accept them in the editor.',
      },
      vi: {
        'ar.empty.t': 'Chưa có tài liệu nào được tạo', 'ar.empty.d': 'Tài liệu là các bản Trợ lý soạn từ nguồn của bạn: biên bản họp, BRD, phạm vi, ước tính. Dự án này chưa có tài liệu nào được tạo.', 'ar.empty.list': 'Các tài liệu được tạo sẽ hiện ở đây.', 'ar.empty.cta': 'Tạo tài liệu đầu tiên',
        'ar.empty.rec': 'Nên làm trước: Biên bản họp', 'ar.empty.rec.d': 'Tạo từ transcript cuộc gọi giới thiệu. Mọi tài liệu sau đều dựa trên nó.', 'ar.empty.meta': 'Chọn một tài liệu để xem nguồn, task liên quan, bình luận và lịch sử.', 'ar.empty.ctx': '{n} nguồn',
        'ar.sg.first1': 'Tóm tắt cuộc gọi giới thiệu', 'ar.sg.first2': 'Soạn câu hỏi discovery',
        'ar.skip.t': 'Chưa có tài liệu nào', 'ar.skip.d': 'Dự án bắt đầu từ Scaffolding nên giai đoạn Khởi tạo đã được bỏ qua: không có biên bản họp, BRD, phạm vi, ước lượng hay SOW. Tài liệu đầu tiên sẽ là kiến trúc C4 và các ADR soạn từ tài liệu khách hàng.', 'ar.skip.list': 'Kiến trúc và ADR từ Scaffolding sẽ hiện ở đây.', 'ar.skip.cta': 'Soạn kiến trúc',
        'ar.skip.rec': 'Nên làm trước: Kiến trúc giải pháp (C4)', 'ar.skip.rec.d': 'Soạn từ RFP và bản nháp yêu cầu của khách hàng. Các ADR dựa trên nó.', 'ar.skip.sg1': 'Tóm tắt RFP của khách hàng', 'ar.skip.sg2': 'Công nghệ nào phù hợp với RFP?',
        'ar.tpl.notes': 'Biên bản họp', 'ar.tpl.notes.d': 'Người dự, quyết định, việc cần làm',
        'ar.upload': 'Tải lên', 'ar.generate': 'Tạo mới', 'ar.search': 'Tìm tài liệu…',
        'ar.none': 'Không có kết quả phù hợp.',
        'ar.new': 'Mới',
        'ar.st.draft': 'Bản nháp', 'ar.st.review': 'Đang review', 'ar.st.approved': 'Đã duyệt', 'ar.status': 'Trạng thái',
        'ar.mode.preview': 'Xem trước', 'ar.mode.edit': 'Sửa markdown', 'ar.mode.diff': 'So với bản trước',
        'ar.version': 'Phiên bản', 'ar.versions': 'Lịch sử phiên bản', 'ar.latest': 'mới nhất', 'ar.by': 'bởi', 'ar.assistant': 'Trợ lý',
        'ar.export': 'Xuất file', 'ar.export.docx': 'Word (.docx)', 'ar.export.pdf': 'PDF (.pdf)', 'ar.export.md': 'Markdown (.md)', 'ar.export.pptx': 'PowerPoint (.pptx)', 'ar.export.html': 'HTML (.html)',
        'ar.export.start': 'Đang xuất “{t}” sang {f}…', 'ar.export.done': 'Đã lưu vào Downloads/{n}',
        'ar.details': 'Chi tiết', 'ar.ask': 'Hỏi AI', 'ar.words': '{n} từ', 'ar.updated': 'Cập nhật {t}',
        'ar.t.today': 'hôm nay', 'ar.t.now': 'vừa xong', 'ar.t.day': '{n} ngày trước', 'ar.t.week': '{n} tuần trước', 'ar.t.month': '{n} tháng trước',
        'ar.unsaved': 'Có thay đổi chưa lưu', 'ar.save': 'Lưu thành v{n}', 'ar.discard': 'Bỏ thay đổi', 'ar.saved': 'Đã lưu thành v{n}', 'ar.discarded': 'Đã bỏ các thay đổi',
        'ar.viewing.old': 'Bạn đang xem v{v} (chỉ đọc).', 'ar.restore': 'Khôi phục phiên bản này', 'ar.back.latest': 'Về bản mới nhất', 'ar.restored': 'Đã khôi phục v{v} thành v{n}',
        'ar.diff.title': 'Thay đổi từ v{b} → v{a}', 'ar.diff.none': 'Đây là phiên bản đầu tiên — chưa có gì để so sánh.', 'ar.diff.fold': '{n} dòng không đổi', 'ar.diff.same': 'Hai phiên bản không có khác biệt.',
        'ar.ai.ask': 'Hỏi AI', 'ar.ai.rewrite': 'Viết lại', 'ar.ai.expand': 'Mở rộng', 'ar.ai.comment': 'Bình luận',
        'ar.ai.suggest.rewrite': 'AI viết lại', 'ar.ai.suggest.expand': 'AI mở rộng', 'ar.ai.accept': 'Chấp nhận', 'ar.ai.discard': 'Bỏ qua', 'ar.ai.retry': 'Thử lại',
        'ar.ai.applied': 'Đã áp dụng thay đổi vào bản nháp', 'ar.ai.quote': 'Về đoạn này: “{q}”', 'ar.ai.reply': 'Mình đã xem đoạn này cùng các nguồn liên quan. Hướng đề xuất: làm cho đo lường được, chỉ định người phụ trách và dẫn nguồn yêu cầu gốc. Bạn muốn mình áp dụng thành một chỉnh sửa có theo dõi không?',
        'ar.ai.comment.added': 'Đã thêm bình luận', 'ar.comment.resolve': 'Đã xử lý', 'ar.comment.resolved': 'Đã đánh dấu xử lý bình luận', 'ar.comment.reply': 'Đã gửi phản hồi',
        'ar.meta.from': 'Được tạo từ', 'ar.meta.tasks': 'Task liên quan', 'ar.meta.history': 'Lịch sử', 'ar.meta.comments': 'Bình luận', 'ar.meta.none.src': 'Chưa liên kết tài liệu nguồn.', 'ar.meta.none.tasks': 'Chưa có task liên quan.', 'ar.meta.none.comments': 'Không có bình luận đang mở.',
        'ar.meta.type': 'Chi tiết', 'ar.meta.generated': 'Tạo bởi',
        'ar.gen.title': 'Tạo tài liệu', 'ar.gen.tpl': 'Mẫu', 'ar.gen.name': 'Tiêu đề', 'ar.gen.sources': 'Nguồn & ngữ cảnh', 'ar.gen.cli': 'CLI & model', 'ar.gen.instr': 'Hướng dẫn thêm (tuỳ chọn)', 'ar.gen.instr.ph': 'VD: tập trung vào yêu cầu phía merchant, giữ dưới 4 trang…', 'ar.gen.go': 'Tạo', 'ar.gen.lang': 'Ngôn ngữ',
        'ar.gen.s1': 'Đọc {n} nguồn', 'ar.gen.s2': 'Lập dàn ý các phần', 'ar.gen.s3': 'Soạn nội dung', 'ar.gen.s4': 'Tự rà soát & kiểm tra nhất quán', 'ar.gen.s5': 'Lưu tài liệu ở trạng thái Draft',
        'ar.gen.running': 'Đang chạy {cli} với ngữ cảnh của dự án…', 'ar.gen.done': 'Đã tạo “{t}” ở trạng thái Draft', 'ar.gen.note': 'Tạo bởi {cli} · {model} từ {n} nguồn. Hãy xem lại trước khi duyệt.',
        'ar.tpl.brd': 'BRD', 'ar.tpl.brd.d': 'Yêu cầu & mục tiêu nghiệp vụ', 'ar.tpl.srs': 'SRS', 'ar.tpl.srs.d': 'Đặc tả yêu cầu phần mềm', 'ar.tpl.stories': 'User stories', 'ar.tpl.stories.d': 'Story kèm tiêu chí chấp nhận',
        'ar.tpl.est': 'Ước lượng', 'ar.tpl.est.d': 'Phân rã effort & timeline', 'ar.tpl.sow': 'SOW', 'ar.tpl.sow.d': 'Bản mô tả công việc', 'ar.tpl.arch': 'Kiến trúc', 'ar.tpl.arch.d': 'Góc nhìn C4 & thuộc tính chất lượng',
        'ar.tpl.adr': 'ADR', 'ar.tpl.adr.d': 'Bản ghi quyết định kiến trúc', 'ar.tpl.test': 'Kế hoạch kiểm thử', 'ar.tpl.test.d': 'Phạm vi, chiến lược, tiêu chí hoàn tất',
        'ar.sg.tighten': 'Siết chặt NFR', 'ar.sg.ac': 'Thêm tiêu chí chấp nhận', 'ar.sg.vi': 'Dịch sang tiếng Việt', 'ar.sg.summ': 'Tóm tắt cho khách hàng', 'ar.sg.trace': 'Kiểm tra truy vết tới BRD',
        'ar.as.reply.sg': 'Mình đang xử lý với tài liệu hiện tại làm ngữ cảnh. Mình sẽ đề xuất thay đổi dạng chỉnh sửa có theo dõi để bạn chấp nhận trong trình soạn thảo.',
      }
    });

    (function () {
      const $ = (s, r) => (r || document).querySelector(s);
      const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
      const esc = PC.esc;
      const L = (en, vi) => ({ en, vi });
      const T = o => (o && typeof o === 'object') ? (o[PC.lang] || o.en) : o;
      const NOW = new Date('2026-11-23T10:00:00');
      const MEM = { ME: ['You', 1], CC: ['Claude Code', 'ai'], CX: ['Codex', 'ai'], AI: ['Assistant', 'ai'] };
      const who = c => c === 'AI' ? PC.t('ar.assistant') : c === 'ME' ? PC.t('as.you') : MEM[c][0];
      const av = (c, cls) => `<span class="avatar ${cls || ''} tone-${MEM[c][1]}" title="${esc(who(c))}">${c === 'AI' ? '<i data-lucide="sparkles" style="width:11px;height:11px"></i>' : c}</span>`;
      const byLine = c => c === 'AI' ? `<span class="ai-mark">✦ ${PC.t('ar.assistant')}</span>` : esc(who(c));
      const daysAgo = iso => Math.round((NOW - new Date(iso + 'T10:00:00')) / 864e5);
      const rel = iso => { if (iso === 'now') return PC.t('ar.t.now'); const d = daysAgo(iso); if (d <= 0) return PC.t('ar.t.today'); if (d < 7) return PC.t('ar.t.day', { n: d }); if (d < 30) return PC.t('ar.t.week', { n: Math.round(d / 7) }); return PC.t('ar.t.month', { n: Math.round(d / 30) }); };
      const longDate = iso => iso === 'now' ? PC.t('ar.t.now') : new Intl.DateTimeFormat(PC.lang === 'vi' ? 'vi-VN' : 'en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(iso + 'T10:00:00'));

      const sectionOf = ([h, ...items]) => ({ h, items });
      const bullets = it => it.filter(x => x.startsWith('- '));
      function buildMd(title, lead, sections, drop) {
        const secs = sections.map(s => ({ h: s.h, items: s.items.slice() }));
        let k = drop || 0;
        for (let i = secs.length - 1; i >= 0 && k > 0; i--) {
          const it = secs[i].items;
          while (k > 0 && it.length && it[it.length - 1].startsWith('- ') && bullets(it).length > 1) { it.pop(); k--; }
          if (k > 0) break;
        }
        let md = '# ' + title + '\n' + lead + '\n';
        secs.forEach(s => { md += '\n## ' + s.h + '\n' + s.items.join('\n') + '\n'; });
        return md;
      }
      const adrDoc = d => ({ title: 'ADR-00' + d.n + ' · ' + d.title, lead: '**Status:** ' + d.status + ' · **Date:** ' + d.date + ' · **Deciders:** You, Claude Code',
        sections: [['Context', d.context], ['Decision', d.decision], ['Alternatives considered', ...d.alternatives], ['Consequences', ...d.consequences]].map(sectionOf) });

      const PH = ['initial', 'release', 'sdlc'];

      function mdsFromLatest(latestMd, earlierEdits) {
        const mds = [latestMd];
        for (let i = earlierEdits.length - 1; i >= 0; i--) mds.unshift(earlierEdits[i].reduce((m, [nw, old]) => m.replace(nw, old), mds[0]));
        return mds;
      }
      function derivedMds(raw) {
        const d = raw.adr ? adrDoc(raw.adr) : { title: raw.title, lead: raw.doc.lead, sections: raw.doc.sections.map(sectionOf) };
        return raw.vers.map((v, k) => buildMd(d.title, d.lead, d.sections, raw.vers.length - 1 - k));
      }
      function buildArtifact(raw) {
        const mds = raw.latestMd ? mdsFromLatest(raw.latestMd, raw.earlierEdits) : derivedMds(raw);
        return Object.assign({}, raw, {
          vers: raw.vers.map(([who, date, note], i) => ({ v: i + 1, who, date, note, md: mds[i] })),
          cm: (raw.comments || []).map(c => Object.assign({ done: false }, c)),
        });
      }

      const PID = PC.project().id;
      const SET = (PC.data.artifacts || {})[PID] || { selected: null, items: [] };
      const ART = SET.items.map(buildArtifact), SRC = PC.sources();
      const byId = id => ART.find(a => a.id === id);

      const srcById = id => SRC.find(s => s.id === id);
      const srcTile = (s, px) => `<span class="file-tile ${PC.srcKind(s.kind).tile}" style="width:${px}px;height:${px}px"><i data-lucide="${PC.srcKind(s.kind).icon}" class="icon-sm"></i></span>`;

      const TPL = [
        { id: 'notes', icon: 'mic', ph: 'initial', name: 'Meeting notes', secs: ['Attendees', 'Key discussion points', 'Decisions', 'Action items'] },
        { id: 'brd', icon: 'file-text', ph: 'initial', name: 'Business Requirements Doc', secs: ['Executive summary', 'Business objectives', 'Stakeholders', 'Functional requirements', 'Non-functional requirements', 'Assumptions & constraints'] },
        { id: 'srs', icon: 'file-code-2', ph: 'initial', name: 'Software Requirements Spec', secs: ['Purpose', 'System overview', 'Functional requirements', 'Interfaces', 'Quality attributes'] },
        { id: 'stories', icon: 'list-checks', ph: 'sdlc', name: 'User stories', secs: ['Epics', 'Stories', 'Acceptance criteria', 'Open questions'] },
        { id: 'est', icon: 'calculator', ph: 'initial', name: 'Effort Estimation', secs: ['Summary', 'Breakdown', 'Assumptions', 'Risks'] },
        { id: 'sow', icon: 'file-signature', ph: 'initial', name: 'Statement of Work', secs: ['Parties', 'Deliverables', 'Commercials', 'Terms'] },
        { id: 'arch', icon: 'network', ph: 'release', name: 'Architecture overview', secs: ['Context', 'Containers', 'Quality attributes', 'Risks'] },
        { id: 'adr', icon: 'git-pull-request-arrow', ph: 'release', name: 'ADR', secs: ['Context', 'Decision', 'Alternatives considered', 'Consequences'] },
        { id: 'test', icon: 'flask-conical', ph: 'sdlc', name: 'Test plan', secs: ['Scope', 'Strategy', 'Environments', 'Exit criteria'] },
      ];

      /* ================= state ================= */
      const state = { sel: byId(route.sub) ? route.sub : SET.selected, ver: null, mode: 'preview', q: '', closed: {}, draft: {}, meta: true, genSeq: 0 };
      const cur = () => byId(state.sel);
      const PNAME = PC.project().name.split(' — ')[0];
      const verIdx = a => state.ver == null ? a.vers.length - 1 : state.ver;
      const mdOf = a => (state.draft[a.id] != null && verIdx(a) === a.vers.length - 1) ? state.draft[a.id] : a.vers[verIdx(a)].md;
      const words = md => (md.replace(/[#>*|`\-\[\]!]/g, ' ').match(/\S+/g) || []).length;

      /* ================= markdown ================= */
      const inl = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, '$1<i>$2</i>');
      const CALL = { NOTE: 'info', WARNING: 'triangle-alert', AI: 'sparkles' };
      function cell(c) {
        const t = c.trim();
        if (/^(Must|Should|Could|Won't)$/.test(t)) return `<span class="badge ${t === 'Must' ? 'badge-danger' : t === 'Should' ? 'badge-warning' : ''}">${t}</span>`;
        if (/^(BRD-FR|NFR|BO)-\d+$/.test(t)) return `<code>${esc(t)}</code>`;
        return inl(t);
      }
      function renderMd(md) {
        const lines = md.replace(/\r/g, '').split('\n'); let out = '', i = 0;
        const src = s => ` data-src="${esc(s)}"`;
        while (i < lines.length) {
          const ln = lines[i];
          if (!ln.trim()) { i++; continue; }
          if (ln.startsWith('```')) { let j = i + 1, buf = []; while (j < lines.length && !lines[j].startsWith('```')) buf.push(lines[j++]); out += `<pre class="code">${esc(buf.join('\n'))}</pre>`; i = j + 1; continue; }
          let m;
          if ((m = ln.match(/^(#{1,3}) (.*)$/))) { out += `<h${m[1].length}${m[1].length > 1 ? src(m[2]) : ''}>${inl(m[2])}</h${m[1].length}>`; i++; continue; }
          if (/^---+$/.test(ln.trim())) { out += '<hr>'; i++; continue; }
          if (ln.startsWith('>')) { let j = i, buf = []; while (j < lines.length && lines[j].startsWith('>')) buf.push(lines[j++].replace(/^>\s?/, '')); let txt = buf.join(' '), kind = 'note'; const t = txt.match(/^\[!(\w+)\]\s*/); if (t) { kind = t[1].toLowerCase(); txt = txt.slice(t[0].length); } out += `<div class="callout ${kind}"><i data-lucide="${CALL[kind.toUpperCase()] || 'info'}"></i><div data-src="${esc(txt)}">${inl(txt)}</div></div>`; i = j; continue; }
          if (ln.startsWith('|')) {
            let j = i, rows = []; while (j < lines.length && lines[j].startsWith('|')) rows.push(lines[j++]);
            const split = r => r.replace(/^\||\|$/g, '').split('|');
            const head = split(rows[0]), body = rows.slice(2).map(split);
            out += `<div class="tbl table-wrap"><table><thead><tr>${head.map(c => `<th>${esc(c.trim())}</th>`).join('')}</tr></thead><tbody>${body.map(r => `<tr>${r.map(c => `<td${c.trim().length > 14 ? src(c.trim()) : ''}>${cell(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; i = j; continue;
          }
          if (/^- /.test(ln)) { let j = i, it = []; while (j < lines.length && /^- /.test(lines[j])) it.push(lines[j++].slice(2)); out += '<ul>' + it.map(t => `<li${src(t)}>${inl(t)}</li>`).join('') + '</ul>'; i = j; continue; }
          let j = i, buf = []; while (j < lines.length && lines[j].trim() && !/^(#{1,3} |>|\||- |```)/.test(lines[j])) buf.push(lines[j++]); if (!buf.length) buf.push(lines[j++]);
          const lead = out.startsWith('<h1') && out.indexOf('<p') < 0;
          buf.forEach(t => { out += `<p${lead ? ' class="doc-lead"' : ''}${src(t)}>${inl(t)}</p>`; }); i = j;
        }
        return out;
      }

      /* ================= diff ================= */
      function lineDiff(a, b) {
        const x = a.split('\n'), y = b.split('\n'), n = x.length, m = y.length;
        const dp = Array.from({ length: n + 1 }, () => new Int16Array(m + 1));
        for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = x[i] === y[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
        const out = []; let i = 0, j = 0;
        while (i < n && j < m) { if (x[i] === y[j]) { out.push({ t: ' ', s: x[i], a: i + 1, b: j + 1 }); i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) { out.push({ t: '-', s: x[i], a: i + 1 }); i++; } else { out.push({ t: '+', s: y[j], b: j + 1 }); j++; } }
        while (i < n) { out.push({ t: '-', s: x[i], a: i + 1 }); i++; } while (j < m) { out.push({ t: '+', s: y[j], b: j + 1 }); j++; }
        return out;
      }
      function renderDiff(a) {
        const vi = verIdx(a); if (vi === 0) return `<div class="empty"><div class="empty-icon"><i data-lucide="git-compare"></i></div><div>${PC.t('ar.diff.none')}</div></div>`;
        const d = lineDiff(a.vers[vi - 1].md, mdOf(a)); const add = d.filter(l => l.t === '+').length, del = d.filter(l => l.t === '-').length;
        if (!add && !del) return `<div class="empty"><div class="empty-icon"><i data-lucide="equal"></i></div><div>${PC.t('ar.diff.same')}</div></div>`;
        let html = '', k = 0;
        while (k < d.length) {
          if (d[k].t === ' ') { let e = k; while (e < d.length && d[e].t === ' ') e++; const run = d.slice(k, e), first = k === 0, last = e === d.length;
            const keepHead = first ? 0 : 2, keepTail = last ? 0 : 2;
            if (run.length > keepHead + keepTail + 3) { run.slice(0, keepHead).forEach(l => html += dl(l)); html += `<div class="fold" data-fold="${esc(JSON.stringify(run.slice(keepHead, run.length - keepTail).map(l => [l.a, l.b, l.s])))}"><i data-lucide="unfold-vertical" class="icon-sm" style="display:inline;vertical-align:-3px"></i> ${PC.t('ar.diff.fold', { n: run.length - keepHead - keepTail })}</div>`; run.slice(run.length - keepTail).forEach(l => html += dl(l)); }
            else run.forEach(l => html += dl(l));
            k = e; } else { html += dl(d[k]); k++; }
        }
        function dl(l) { return `<div class="diff-line ${l.t === '+' ? 'add' : l.t === '-' ? 'del' : ''}"><span>${l.a || ''}</span><span>${l.b || ''}</span><span>${l.t === ' ' ? '  ' : l.t + ' '}${esc(l.s)}</span></div>`; }
        return `<div class="dv"><div class="sum"><b>${PC.t('ar.diff.title', { b: vi, a: vi + 1 })}</b><span class="add">+${add}</span><span class="del">−${del}</span><span class="text-subtle">· ${byLine(a.vers[vi].who)}</span></div><div class="diff">${html}</div></div>`;
      }

      /* ================= LEFT LIST ================= */
      function stBadge(st) { return `<span class="st-dot ${st}"></span>${PC.t('ar.st.' + st)}`; }
      function renderList() {
        const el = $('#lp-list'), q = state.q.trim().toLowerCase();
        let html = '';
        PH.forEach(ph => {
          const items = ART.filter(a => a.ph === ph && (!q || a.title.toLowerCase().includes(q)));
          if (!items.length) return;
          html += `<div class="grp ph-c-${ph} ${state.closed[ph] && !q ? 'is-closed' : ''}"><button class="grp-h" data-grp="${ph}"><span class="pdot"></span>${PC.t('phase.' + ph)}<span class="count">${items.length}</span><i data-lucide="chevron-down" class="icon-sm chev"></i></button><div class="grp-items">
            ${items.map(a => `<button class="it ${state.sel === a.id ? 'is-active' : ''}" data-id="${a.id}"><span class="file-tile ${a.icon === 'mic' ? 'audio' : ''}"><i data-lucide="${a.icon}" class="icon-sm"></i></span><span class="grow"><span class="t truncate" style="display:block">${esc(a.title)}</span><span class="s">v${a.vers.length}<span class="text-faint">·</span>${stBadge(a.st)}</span></span>${a.fresh ? `<span class="badge badge-purple new">${PC.t('ar.new')}</span>` : ''}</button>`).join('')}</div></div>`;
        });
        el.innerHTML = html || (!ART.length ? `<div class="lp-empty"><div class="empty-icon" style="margin:0 auto var(--space-3)"><i data-lucide="sparkles"></i></div><b style="display:block;color:var(--fg-strong);margin-bottom:4px">${emptyT('t')}</b>${emptyT('list')}<div style="margin-top:var(--space-3)">${firstCta('btn-sm')}</div></div>` : `<div class="lp-empty">${PC.t('ar.none')}</div>`);
        PC.refresh(el);
      }

      /* ================= CENTER ================= */
      function modeSeg() {
        return `<div class="segmented" id="seg">${[['preview', 'eye'], ['edit', 'file-pen-line'], ['diff', 'git-compare']].map(([m, ic]) => `<button data-mode="${m}" title="${PC.t('ar.mode.' + m)}" class="${state.mode === m ? 'is-active' : ''}"><i data-lucide="${ic}" class="icon-sm"></i><span class="btn-lbl">${PC.t('ar.mode.' + m)}</span></button>`).join('')}</div>`;
      }
      const SKIPPED = PC.phaseStatus('initial') === 'skipped';
      const emptyT = k => PC.t((SKIPPED ? 'ar.skip.' : 'ar.empty.') + k);
      const openFirst = () => openGenerate(SRC.length ? SRC[SRC.length - 1].id : null, 'notes');
      function firstCta(cls) {
        if (SKIPPED) return `<a class="btn btn-ai ${cls}" href="${PC.href('scaffolding/design')}" style="text-decoration:none"><i data-lucide="network"></i>${emptyT('cta')}</a>`;
        return `<button class="btn btn-ai ${cls}" data-first="1"><i data-lucide="sparkles"></i>${emptyT('cta')}</button>`;
      }
      function renderCenter() {
        if (!cur()) {
          const cp0 = $('#cp');
          cp0.innerHTML = `<div class="cp-body"><div class="ar-empty"><div class="box"><span class="empty-icon"><i data-lucide="sparkles"></i></span><h3>${emptyT('t')}</h3><p class="text-muted" style="margin:0">${emptyT('d')}</p>
            <div class="row gap-2 wrap" style="justify-content:center">${firstCta('is-primary')}<a class="btn btn-secondary" href="#/sources?upload=1" style="text-decoration:none"><i data-lucide="upload"></i>${PC.t('ar.upload')}</a></div>
            <div class="rec"><span class="file-tile ${SKIPPED ? '' : 'audio'}"><i data-lucide="${SKIPPED ? 'network' : 'mic'}" class="icon-sm"></i></span><span class="grow"><b>${emptyT('rec')}</b><span class="text-xs text-subtle" style="display:block">${emptyT('rec.d')}</span></span></div></div></div></div>`;
          PC.refresh(cp0); const fb = cp0.querySelector('[data-first]'); if (fb) fb.onclick = openFirst; return;
        }
        const a = cur(), vi = verIdx(a), v = a.vers[vi], latest = vi === a.vers.length - 1, dirty = latest && state.draft[a.id] != null && state.draft[a.id] !== a.vers[a.vers.length - 1].md;
        const cp = $('#cp');
        cp.innerHTML = `<div class="cp-head">
          <div class="row between gap-3">
            <div class="cp-title"><span class="file-tile"><i data-lucide="${a.icon}"></i></span><div class="grow" style="min-width:0"><h3 class="truncate">${esc(a.title)}</h3>
              <div class="cp-sub"><span class="phase-chip phase-${a.ph}">${PC.t('phase.' + a.ph)}</span><span>${PC.t('ar.updated', { t: rel(v.date) })}</span><span class="text-faint">·</span><span>${PC.t('ar.by')} ${byLine(v.who)}</span><span class="text-faint">·</span><span>${PC.t('ar.words', { n: words(mdOf(a)) })}</span></div></div></div>
            <div class="row gap-2">
              <button class="btn btn-ghost btn-icon" id="btn-meta" data-i18n-tip="ar.details"><i data-lucide="panel-right"></i></button>
              <button class="btn btn-secondary" id="btn-export"><i data-lucide="download"></i><span class="btn-lbl">${PC.t('ar.export')}</span><i data-lucide="chevron-down" class="icon-sm"></i></button>
            </div>
          </div>
          <div class="cp-tools">${modeSeg()}
            <button class="btn btn-secondary btn-sm vbtn" id="btn-ver"><i data-lucide="history" class="icon-sm"></i>v${v.version || v.v}${latest ? ` <span class="by">· ${PC.t('ar.latest')}</span>` : ''}<i data-lucide="chevron-down" class="icon-sm"></i></button>
            <button class="btn btn-secondary btn-sm" id="btn-status"><span class="st-dot ${a.st}"></span>${PC.t('ar.st.' + a.st)}<i data-lucide="chevron-down" class="icon-sm"></i></button>
            <span class="sp"></span>
            ${dirty ? `<span class="badge badge-warning"><i data-lucide="circle-dot"></i>${PC.t('ar.unsaved')}</span><button class="btn btn-ghost btn-sm" id="btn-discard">${PC.t('ar.discard')}</button><button class="btn btn-primary btn-sm" id="btn-save"><i data-lucide="save" class="icon-sm"></i>${PC.t('ar.save', { n: a.vers.length + 1 })}</button>` : ''}
            <button class="btn btn-ai btn-sm" id="btn-ask-doc"><i data-lucide="sparkles" class="icon-sm"></i><span class="btn-lbl">${PC.t('ar.ask')}</span></button>
          </div></div>
          ${!latest ? `<div class="banner"><i data-lucide="lock" class="icon-sm"></i><span>${PC.t('ar.viewing.old', { v: v.v })}</span><span class="sp"></span><button class="btn btn-secondary btn-sm" id="btn-restore">${PC.t('ar.restore')}</button><button class="btn btn-ghost btn-sm" id="btn-latest">${PC.t('ar.back.latest')}</button></div>` : ''}
          <div class="cp-body" id="cp-body"></div>`;
        const body = $('#cp-body');
        if (state.mode === 'preview') { body.innerHTML = `<article class="adoc" id="doc">${renderMd(mdOf(a))}</article>`; decorateComments(a); }
        else if (state.mode === 'edit') { body.innerHTML = `<textarea class="md-edit" id="md-edit" spellcheck="false" ${latest ? '' : 'readonly'}></textarea>`; $('#md-edit').value = mdOf(a); }
        else body.innerHTML = renderDiff(a);
        PC.refresh(cp);
        bindCenter(a);
      }

      function decorateComments(a) {
        const doc = $('#doc'); if (!doc || verIdx(a) !== a.vers.length - 1) return;
        a.cm.forEach((c, i) => {
          const hit = $$('[data-src]', doc).find(e => e.textContent.includes(c.at)); if (!hit) return;
          let host = hit.closest('tr') ? hit.closest('tr').lastElementChild : hit;
          host.insertAdjacentHTML('beforeend', `<button class="c-mark ${c.done ? 'done' : ''}" data-cm="${i}"><i data-lucide="message-square"></i>1</button>`);
        });
      }

      function bindCenter(a) {
        const on = (id, fn) => { const e = $(id); if (e) e.onclick = fn; };
        $$('#seg [data-mode]').forEach(b => b.onclick = () => { if (state.mode === 'edit') captureEdit(a); state.mode = b.dataset.mode; renderCenter(); });
        on('#btn-meta', toggleMeta);
        on('#btn-export', e => PC.popover(e.currentTarget, [['docx', 'file-type-2', 'DOCX'], ['pdf', 'file-text', 'PDF'], ['md', 'file-code-2', 'MD'], ['pptx', 'presentation', 'PPTX'], ['html', 'globe', 'HTML']].map(x => `<button class="menu-item" data-v="${x[0]}"><i data-lucide="${x[1]}"></i><span>${PC.t('ar.export.' + x[0])}</span></button>`).join(''), f => exportAs(a, f)));
        on('#btn-ver', e => PC.popover(e.currentTarget, `<div class="menu-label">${PC.t('ar.versions')}</div>` + a.vers.slice().reverse().map(v => `<button class="menu-item" data-v="${v.v - 1}" style="min-width:250px"><span class="grow"><b>v${v.v}</b> ${v.v === a.vers.length ? `<span class="text-subtle">· ${PC.t('ar.latest')}</span>` : ''}<span class="text-subtle" style="display:block;font-size:11px">${byLine(v.who)} · ${longDate(v.date)}</span></span>${verIdx(a) === v.v - 1 ? '<i data-lucide="check"></i>' : ''}</button>`).join(''), i => { if (state.mode === 'edit') captureEdit(a); state.ver = +i === a.vers.length - 1 ? null : +i; renderAll(); }));
        on('#btn-status', e => PC.popover(e.currentTarget, ['draft', 'review', 'approved'].map(s => `<button class="menu-item" data-v="${s}"><span class="st-dot ${s}"></span>${PC.t('ar.st.' + s)}${a.st === s ? '<i data-lucide="check" style="margin-left:auto"></i>' : ''}</button>`).join(''), s => { a.st = s; PC.toast(PC.t('ar.status') + ': ' + PC.t('ar.st.' + s)); renderAll(); }));
        on('#btn-save', () => { captureEdit(a); const md = state.draft[a.id]; a.vers.push({ v: a.vers.length + 1, who: 'ME', date: 'now', note: 'Manual edit', md }); delete state.draft[a.id]; state.ver = null; a.st = a.st === 'approved' ? 'review' : a.st; PC.toast(PC.t('ar.saved', { n: a.vers.length })); renderAll(); });
        on('#btn-discard', () => { delete state.draft[a.id]; PC.toast(PC.t('ar.discarded'), { icon: 'undo-2' }); renderAll(); });
        on('#btn-restore', () => { const v = a.vers[verIdx(a)]; a.vers.push({ v: a.vers.length + 1, who: 'ME', date: 'now', note: 'Restored v' + v.v, md: v.md }); PC.toast(PC.t('ar.restored', { v: v.v, n: a.vers.length })); state.ver = null; renderAll(); });
        on('#btn-latest', () => { state.ver = null; renderAll(); });
        on('#btn-ask-doc', () => askAI(PC.t('ar.sg.tighten') + ' — ' + a.title, null));
        const ed = $('#md-edit'); if (ed) ed.oninput = () => { state.draft[a.id] = ed.value; const dirtyNow = ed.value !== a.vers[a.vers.length - 1].md; if (dirtyNow !== !!$('#btn-save')) { const pos = ed.selectionStart; renderCenter(); const e2 = $('#md-edit'); if (e2) { e2.focus(); e2.setSelectionRange(pos, pos); } } };
        $$('.fold', $('#cp-body')).forEach(f => f.onclick = () => { const rows = JSON.parse(f.dataset.fold); f.outerHTML = rows.map(r => `<div class="diff-line"><span>${r[0] || ''}</span><span>${r[1] || ''}</span><span>  ${esc(r[2])}</span></div>`).join(''); });
        const doc = $('#doc'); if (doc) bindDoc(a, doc);
      }
      function captureEdit(a) { const ed = $('#md-edit'); if (ed && verIdx(a) === a.vers.length - 1) { if (ed.value !== a.vers[a.vers.length - 1].md) state.draft[a.id] = ed.value; else delete state.draft[a.id]; } }

      /* ---- inline AI affordances ---- */
      let bar = null, picked = null;
      function closeBar() { if (bar) { bar.remove(); bar = null; } if (picked) { picked.classList.remove('is-picked'); picked = null; } }
      function showBar(rect, target, text) {
        closeBar(); picked = target; if (target) target.classList.add('is-picked');
        bar = PC.h(`<div class="ai-bar"><button class="ask" data-a="ask"><i data-lucide="sparkles"></i>${PC.t('ar.ai.ask')}</button><button data-a="rewrite"><i data-lucide="pen-line"></i>${PC.t('ar.ai.rewrite')}</button><button data-a="expand"><i data-lucide="maximize-2"></i>${PC.t('ar.ai.expand')}</button><span class="sep"></span><button data-a="comment"><i data-lucide="message-square-plus"></i>${PC.t('ar.ai.comment')}</button></div>`);
        document.body.appendChild(bar); PC.refresh(bar);
        const w = bar.offsetWidth; bar.style.left = Math.max(8, Math.min(innerWidth - w - 8, rect.left + rect.width / 2 - w / 2)) + 'px'; bar.style.top = Math.max(52, rect.top - 44) + 'px';
        bar.onmousedown = e => e.preventDefault();
        bar.onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; const act = b.dataset.a, tg = target, tx = text; closeBar(); aiAction(act, tg, tx); };
      }
      function bindDoc(a, doc) {
        const latest = verIdx(a) === a.vers.length - 1;
        doc.addEventListener('mouseup', e => {
          if (e.target.closest('.c-mark, .ai-suggest, button')) return;
          setTimeout(() => {
            const sel = getSelection(); const blk = e.target.closest('[data-src]');
            if (sel && !sel.isCollapsed && doc.contains(sel.anchorNode) && sel.toString().trim().length > 2) { const r = sel.getRangeAt(0).getBoundingClientRect(); showBar(r, blk, sel.toString()); }
            else if (blk && latest) showBar(blk.getBoundingClientRect(), blk, blk.textContent);
            else closeBar();
          }, 0);
        });
        doc.addEventListener('click', e => { const m = e.target.closest('[data-cm]'); if (m) openComment(a, m); });
        $('#cp-body').addEventListener('scroll', closeBar, { passive: true });
      }
      document.addEventListener('mousedown', e => { if (bar && !bar.contains(e.target) && !e.target.closest('#doc')) closeBar(); });

      const REWRITES = [[/\bshould be able to\b/gi, 'must be able to'], [/\bshould\b/g, 'must'], [/\bvery easy to use\b/gi, 'usable by a first-time merchant owner without training'], [/\bvery\b ?/gi, ''], [/\bin order to\b/gi, 'to'], [/\bquickly\b/gi, 'within the agreed latency target'], [/\bhighly available\b/gi, 'available 99.9% of the time'], [/\bstay(s)? below\b/gi, 'is kept under']];
      function fakeRewrite(s) { let o = s; REWRITES.forEach(([r, t]) => { o = o.replace(r, t); }); if (o === s) o = s.replace(/^(The |A )/, '').replace(/^./, c => c.toUpperCase()).replace(/\.$/, '') + ', with an accountable owner and a measurable target.'; return o; }
      function fakeExpand(s) { return s.replace(/\.$/, '') + '. This applies to every merchant tier, is traceable to a test scenario in the test strategy, and any exception needs product-owner approval.'; }
      function aiAction(act, target, text) {
        const a = cur(); const q = (text || '').trim();
        if (act === 'ask') return askAI(PC.t('ar.ai.quote', { q: q.length > 90 ? q.slice(0, 90) + '…' : q }), '<p>' + PC.t('ar.ai.reply') + '</p>');
        if (act === 'comment') { PC.toast(PC.t('ar.ai.comment.added'), { icon: 'message-square-plus' }); return; }
        if (!target) return; const raw = target.dataset.src;
        target.classList.add('ai-busy');
        setTimeout(() => {
          target.classList.remove('ai-busy');
          const nw = act === 'rewrite' ? fakeRewrite(raw) : fakeExpand(raw);
          const box = PC.h(`<div class="ai-suggest"><div class="k"><i data-lucide="sparkles" class="icon-sm"></i>${PC.t('ar.ai.suggest.' + act)}</div><div class="old">${inl(raw)}</div><div class="new">${inl(nw)}</div>
            <div class="acts"><button class="btn btn-primary btn-sm" data-s="ok"><i data-lucide="check" class="icon-sm"></i>${PC.t('ar.ai.accept')}</button><button class="btn btn-ghost btn-sm" data-s="no">${PC.t('ar.ai.discard')}</button><button class="btn btn-ghost btn-sm" data-s="again"><i data-lucide="rotate-ccw" class="icon-sm"></i>${PC.t('ar.ai.retry')}</button></div></div>`);
          const anchor = target.closest('tr') ? target.closest('.tbl') : (target.closest('li') ? target.closest('ul') : (target.closest('.callout') || target));
          anchor.insertAdjacentElement('afterend', box); PC.refresh(box);
          box.onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; if (b.dataset.s === 'again') { box.remove(); aiAction(act, target, text); return; }
            box.remove(); if (b.dataset.s === 'ok') { const md = mdOf(a); if (md.includes(raw)) { state.draft[a.id] = md.replace(raw, () => nw); PC.toast(PC.t('ar.ai.applied'), { icon: 'sparkles' }); renderCenter(); } } };
        }, 1100);
      }
      function openComment(a, btn) {
        const c = a.cm[+btn.dataset.cm];
        const pop = PC.popover(btn, `<div style="width:270px;padding:6px 8px 8px"><div class="row gap-2" style="margin-bottom:6px">${av(c.who, 'xs')}<b class="text-sm">${who(c.who)}</b></div><div class="text-sm" style="line-height:1.55">${esc(c.t)}</div>
          <div class="row gap-2" style="margin-top:10px"><button class="btn btn-secondary btn-sm" data-v="reply"><i data-lucide="reply" class="icon-sm"></i>${PC.t('ar.ai.ask')}</button><button class="btn btn-soft btn-sm" data-v="resolve"><i data-lucide="check" class="icon-sm"></i>${PC.t('ar.comment.resolve')}</button></div></div>`, v => {
          if (v === 'resolve') { c.done = true; PC.toast(PC.t('ar.comment.resolved')); renderAll(); }
          else askAI(c.t, '<p>' + PC.t('ar.ai.reply') + '</p>');
        });
      }

      function askAI(userText, replyHtml) {
        const AS = PC.assistant, d = new Date(), time = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
        AS.open(); AS.msgsLocked = true; if (!AS.msgs) AS.msgs = [];
        AS.push({ role: 'user', time, text: esc(userText) });
        AS.reply(replyHtml || '<p>' + PC.t('ar.as.reply.sg') + '</p>', { time, tool: 'claude -p ' + PC.cliFlags('claude') });
      }
      function exportAs(a, f) {
        const name = a.title.replace(/[^\w\-]+/g, '_') + '.' + f;
        PC.toast(PC.t('ar.export.start', { t: esc(a.title), f: f.toUpperCase() }), { icon: 'loader-circle' });
        setTimeout(() => PC.toast(PC.t('ar.export.done', { n: esc(name) }), { tone: 'success' }), 1400);
      }

      /* ================= META PANE ================= */
      function renderMeta() {
        const el = $('#meta');
        const a = cur();
        if (!a) { el.innerHTML = `<div class="m-sec"><div class="m-h">${PC.t('ar.meta.type')}</div><div class="m-empty">${PC.t('ar.empty.meta')}</div></div>`; PC.refresh(el); return; }
        const vi = verIdx(a);
        const open = a.cm.filter(c => !c.done);
        el.innerHTML = `<div class="m-sec"><div class="m-h">${PC.t('ar.meta.from')}<span class="badge">${a.src.length}</span></div>${a.src.length ? a.src.map(id => srcById(id)).filter(Boolean).map(s => `<a class="m-row" href="${PC.href('sources/' + s.id)}">${srcTile(s, 26)}<span class="grow"><span class="truncate" style="display:block">${esc(s.name)}</span><span class="s">${esc(s.size)}</span></span></a>`).join('') : `<div class="m-empty">${PC.t('ar.meta.none.src')}</div>`}</div>
          <div class="m-sec"><div class="m-h">${PC.t('ar.meta.tasks')}<span class="badge">${a.tasks.length}</span></div>${a.tasks.length ? a.tasks.map(t => `<a class="m-row" href="${PC.href('feature?id=' + t[0])}"><span class="file-tile"><i data-lucide="square-check-big" class="icon-sm"></i></span><span class="grow"><span class="truncate" style="display:block">${esc(t[1])}</span><span class="s mono">${t[0]}</span></span></a>`).join('') : `<div class="m-empty">${PC.t('ar.meta.none.tasks')}</div>`}</div>
          <div class="m-sec"><div class="m-h">${PC.t('ar.meta.comments')}<span class="badge">${open.length}</span></div>${open.length ? open.map(c => `<div class="cm"><b>${who(c.who)}</b><q>${esc(c.t)}</q></div>`).join('') : `<div class="m-empty">${PC.t('ar.meta.none.comments')}</div>`}</div>
          <div class="m-sec" style="border-bottom:0"><div class="m-h">${PC.t('ar.meta.history')}</div><ul class="hist">${a.vers.slice().reverse().map(v => `<li class="${v.who === 'AI' ? 'ai' : ''} ${v.v - 1 === vi ? 'cur' : ''}" data-hv="${v.v - 1}"><div class="t">v${v.v} <span class="text-subtle" style="font-weight:400">· ${byLine(v.who)}</span></div><div class="s">${esc(v.note)}</div><div class="s">${longDate(v.date)}</div></li>`).join('')}</ul></div>`;
        PC.refresh(el);
        $$('[data-hv]', el).forEach(b => b.onclick = () => { const a = cur(), i = +b.dataset.hv; state.ver = i === a.vers.length - 1 ? null : i; renderAll(); });
      }

      /* ================= selection & assistant context ================= */
      function setAssistant() {
        const ph = PC.project().name.split(' — ')[0];
        const a = cur();
        if (!a) { PC.assistant.setContext([{ icon: 'folder', label: ph }, { icon: 'paperclip', label: PC.t('ar.empty.ctx', { n: SRC.length }) }, { icon: 'cpu', label: 'claude-opus-5-5' }]); PC.assistant.setSuggestions(SKIPPED ? [PC.t('ar.skip.sg1'), PC.t('ar.skip.sg2')] : [PC.t('ar.sg.first1'), PC.t('ar.sg.first2')]); return; }
        PC.assistant.setContext([{ icon: 'folder', label: ph }, { icon: a.icon, label: a.title + ' · v' + a.vers.length }, { icon: 'cpu', label: 'claude-opus-5-5' }]);
        PC.assistant.setSuggestions([PC.t('ar.sg.tighten'), PC.t('ar.sg.ac'), PC.t('ar.sg.vi'), PC.t(a.id === 'brd' ? 'ar.sg.trace' : 'ar.sg.summ')]);
      }
      function renderAll() { renderList(); renderCenter(); renderMeta(); setAssistant(); }
      function selectArt(id, fromUrl) { if (!byId(id)) return; if (state.mode === 'edit') captureEdit(cur()); state.sel = id; state.ver = null; state.q = ''; $('#lp-q').value = ''; state.closed[byId(id).ph] = false; if (!fromUrl) PC.setSub(id); renderAll(); }
      function toggleMeta() { state.meta = !state.meta; $('#ar').classList.toggle('meta-open', state.meta); }

      /* ================= GENERATE modal ================= */
      function openGenerate(srcPreset, tplId) {
        const preset = srcPreset ? [].concat(srcPreset) : SRC.slice(0, 3).map(x => x.id);
        let tpl = TPL.find(t => t.id === (tplId || (ART.length ? 'brd' : 'notes')));
        const cli = PC.data.cli;
        const m = PC.modal({ title: PC.t('ar.gen.title'), width: 760,
          body: `<div id="g-setup">
            <div class="label" style="margin-bottom:8px">${PC.t('ar.gen.tpl')}</div>
            <div class="tpl-grid" id="g-tpls">${TPL.map(t => `<button type="button" class="tpl ${t.id === tpl.id ? 'is-on' : ''}" data-t="${t.id}"><span class="file-tile"><i data-lucide="${t.icon}" class="icon-sm"></i></span><span class="n">${PC.t('ar.tpl.' + t.id)}</span><span class="d">${PC.t('ar.tpl.' + t.id + '.d')}</span></button>`).join('')}</div>
            <div class="grid grid-2" style="margin-top:16px;gap:16px">
              <div class="field"><label class="label">${PC.t('ar.gen.name')}</label><input class="input" id="g-title" value=""><div class="hint">${PC.t('ar.gen.lang')}: ${PC.lang === 'vi' ? 'Tiếng Việt' : 'English'}</div></div>
              <div class="field"><label class="label">${PC.t('ar.gen.cli')}</label><select class="select" id="g-cli">${cli.map(c => `<option value="${c.id}">${c.name} · ${c.model}</option>`).join('')}</select></div>
            </div>
            <div class="field" style="margin-top:16px"><label class="label">${PC.t('ar.gen.sources')}</label><div class="chk-list" id="g-src">${SRC.filter(s => s.status !== 'failed').map(s => `<label><input type="checkbox" value="${s.id}" ${preset.includes(s.id) ? 'checked' : ''} style="accent-color:var(--brand)">${srcTile(s, 22)}<span class="grow truncate">${esc(s.name)}</span><span class="text-xs text-subtle">${s.size}</span></label>`).join('')}</div></div>
            <div class="field" style="margin-top:16px"><label class="label">${PC.t('ar.gen.instr')}</label><textarea class="textarea" id="g-ins" style="min-height:60px" placeholder="${esc(PC.t('ar.gen.instr.ph'))}"></textarea></div>
          </div>
          <div id="g-run" class="hidden"><div class="row gap-3"><span class="spinner" id="g-spin"></span><b id="g-run-t"></b></div><div class="progress progress-ai" style="margin-top:14px"><span id="g-bar" style="width:4%"></span></div><ul class="gen-steps" id="g-steps"></ul></div>`,
          actions: [{ label: PC.t('common.cancel'), kind: 'ghost' }, { label: PC.t('ar.gen.go'), kind: 'ai', icon: 'sparkles', onClick: ov => { run(ov); return false; } }] });
        const ov = m.el, title = $('#g-title', ov);
        const setTitle = () => { title.value = PC.t('ar.tpl.' + tpl.id) + ' – ' + PNAME; };
        setTitle();
        $('#g-tpls', ov).onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; tpl = TPL.find(t => t.id === b.dataset.t); $$('.tpl', ov).forEach(x => x.classList.toggle('is-on', x === b)); setTitle(); };
        function run(ov) {
          const picked = $$('#g-src input:checked', ov).map(i => i.value), cliId = $('#g-cli', ov).value, c = cli.find(x => x.id === cliId), name = title.value.trim() || tpl.name;
          $('#g-setup', ov).classList.add('hidden'); $('#g-run', ov).classList.remove('hidden'); $$('.modal-footer .btn', ov).forEach(b => b.disabled = true);
          $('#g-run-t', ov).textContent = PC.t('ar.gen.running', { cli: c.name });
          const steps = [PC.t('ar.gen.s1', { n: picked.length }), PC.t('ar.gen.s2'), PC.t('ar.gen.s3'), PC.t('ar.gen.s4'), PC.t('ar.gen.s5')];
          const ul = $('#g-steps', ov); let i = 0;
          const draw = () => { ul.innerHTML = steps.map((s, k) => `<li class="${k < i ? 'done' : k === i ? 'cur' : ''}"><span class="ic">${k < i ? '<i data-lucide="check-circle-2"></i>' : k === i ? '<span class="spinner" style="width:14px;height:14px"></span>' : '<i data-lucide="circle" style="color:var(--fg-faint)"></i>'}</span>${s}</li>`).join(''); PC.refresh(ul); $('#g-bar', ov).style.width = Math.round((i + .4) / steps.length * 100) + '%'; };
          draw();
          const t = setInterval(() => { i++; if (i >= steps.length) { clearInterval(t); $('#g-bar', ov).style.width = '100%'; finish(); } else draw(); }, 850);
          function finish() {
            const id = 'gen-' + (++state.genSeq);
            const secs = tpl.secs.map((h, k) => sectionOf([h, k === tpl.secs.length - 1 ? '- ' + (PC.lang === 'vi' ? 'Cần người phụ trách xác nhận nội dung này' : 'To be confirmed by the document owner') + '\n- ' + (PC.lang === 'vi' ? 'Bổ sung số liệu từ nguồn đã chọn' : 'Add figures from the selected sources') : (PC.lang === 'vi' ? 'Nội dung phần “' + h + '” được soạn từ ' + picked.length + ' nguồn đã chọn; vui lòng rà soát.' : 'Draft content for “' + h + '” compiled from ' + picked.length + ' selected sources. Please review.')]));
            const flat = secs.map(s => ({ h: s.h, items: s.items.join('\n').split('\n') }));
            const md = buildMd(name, `> [!AI] ${PC.t('ar.gen.note', { cli: c.name, model: c.model, n: picked.length })}`, flat, 0);
            const a = { id, ph: tpl.ph, icon: tpl.icon, st: 'draft', title: name, src: picked.filter(x => srcById(x)), tasks: [], fresh: true, cm: [], vers: [{ v: 1, who: 'AI', date: 'now', note: 'Generated with ' + c.name + ' (' + c.model + ')', md }] };
            ART.push(a); picked.forEach(sid => { const s = srcById(sid); if (s) s.used.push(id); });
            setTimeout(() => { m.close(); state.q = ''; $('#lp-q').value = ''; state.closed[a.ph] = false; state.sel = id; state.ver = null; state.mode = 'preview'; renderAll(); PC.toast(PC.t('ar.gen.done', { t: esc(name) }), { icon: 'sparkles', tone: 'success' }); PC.setSub(id); }, 500);
          }
        }
      }

      /* ================= boot ================= */
      PC.onReady(() => {
        if (route.sub === 'sources') { PC.go('sources'); return; }
        $('#lp-list').onclick = e => {
          const g = e.target.closest('[data-grp]'); if (g) { state.closed[g.dataset.grp] = !state.closed[g.dataset.grp]; renderList(); return; }
          const it = e.target.closest('[data-id]'); if (it) return selectArt(it.dataset.id);
          const fb = e.target.closest('[data-first]'); if (fb) return openFirst();
        };
        $('#lp-q').oninput = e => { state.q = e.target.value; renderList(); };
        $('#btn-gen').onclick = () => openGenerate();
        const wrap = $('.ar-wrap'); let wasNarrow = null;
        const fit = () => { const narrow = wrap.clientWidth <= 1100; if (narrow !== wasNarrow) { wasNarrow = narrow; state.meta = !narrow; $('#ar').classList.toggle('meta-open', state.meta); } };
        fit(); if (window.ResizeObserver) new ResizeObserver(fit).observe(wrap);
        renderAll();
        const gen = route.params.get('gen');
        if (gen) openGenerate(gen.split(',').filter(srcById));
      });
      document.addEventListener('pc:route', e => { const h = e.detail.sub; if (h && byId(h) && h !== state.sel) selectArt(h, true); });
      document.addEventListener('pc:lang', () => { closeBar(); renderAll(); });
    })();
  
  },
});
