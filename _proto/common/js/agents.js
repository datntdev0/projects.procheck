/* Procheck prototype — simulated agent sessions (master + subagents), shared by Scaffolding and Development.
   Each agent replays a script: { l: [cls, text] } prints a line, { act } runs code, { wait, label } waits for a
   condition, { block } stops on a permission request the user answers in the pane.

   PC.agents.line(cls, text)        one script line
   PC.agents.make(o)                a new agent ({ name, role, model, owns, script, … })
   PC.agents.step(a)                advance one script item
   PC.agents.panes(list, view)      pane grid; view = { focus, role(a) → label, wide(a) → bool }
   PC.agents.draw(list)             refresh terminals and status labels without re-rendering
   PC.agents.answer / send / interrupt / stop   user actions on one agent
   Pane buttons use data-act = focus · answer · send · esc · stop · restart · brief · report, with data-name.
*/
(function () {
  const PC = window.PC;
  const L2 = (en, vi) => PC.L({ en, vi });
  const FINITE_ROLES = ['sub', 'tester', 'fixer', 'reviewer'];
  const LEAD_ROLES = ['master', 'architect'];
  const LIVE = ['working', 'waiting', 'blocked'];

  const line = (cls, text) => ({ l: [cls, text] });

  function make(o) {
    return Object.assign({ status: 'working', lines: [], script: [], idx: 0, t0: Date.now(), block: null, model: 'sonnet', kind: 'Claude Code', owns: [], wait: null }, o);
  }

  function finish(a) {
    a.status = FINITE_ROLES.includes(a.role) ? 'done' : 'idle';
    a.wait = null;
  }

  function step(a) {
    if (a.held || a.status === 'blocked' || a.status === 'stopped' || a.status === 'done') return;
    if (a.status === 'idle' && a.idx >= a.script.length) return;
    const it = a.script[a.idx];
    if (!it) { finish(a); return; }
    if (it.wait) {
      if (it.wait()) { a.idx++; a.wait = null; a.status = 'working'; } else { a.wait = it.label; a.status = 'waiting'; }
      return;
    }
    a.idx++; a.status = 'working';
    if (it.block) { a.status = 'blocked'; a.block = it.block; return; }
    if (it.act) { it.act(); return; }
    a.lines.push(it.l);
  }

  function elapsed(a) {
    const s = Math.max(0, Math.round((Date.now() - a.t0) / 1000));
    return s >= 3600 ? Math.floor(s / 3600) + 'h ' + Math.floor(s % 3600 / 60) + 'm' : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  function statusLabel(a) {
    if (a.status === 'waiting') return a.wait || L2('Waiting', 'Đang chờ');
    return { working: L2('Working', 'Đang làm'), blocked: L2('Needs you', 'Cần bạn'), done: L2('Done', 'Xong'), idle: L2('Idle', 'Rảnh'), stopped: L2('Stopped', 'Đã dừng') }[a.status];
  }

  function termHTML(a) {
    const caret = a.status === 'working' || a.status === 'waiting' ? '<span class="caret"></span>' : '';
    return a.lines.map(l => `<span class="t-line ${l[0]}">${PC.esc(l[1])}</span>`).join('') + caret;
  }

  function askHTML(a) {
    if (a.status !== 'blocked') return '';
    const opts = a.block.opts.map((o, i) => `<button class="btn ${i === 0 ? 'btn-primary' : 'btn-secondary'} btn-sm" data-act="answer" data-name="${a.name}" data-i="${i}"><span class="kbd">${i + 1}</span>${PC.esc(o)}</button>`).join('');
    return `<div class="ask"><div class="q"><i data-lucide="shield-question"></i><div>${L2('Wants to run', 'Muốn chạy')} <b>${PC.esc(a.block.tool)}</b><code>${PC.esc(a.block.cmd)}</code></div></div><div class="opts">${opts}</div></div>`;
  }

  function ownsHTML(a) {
    if (!a.owns.length) return '';
    const chips = a.owns.map(o => `<span class="own">${PC.esc(o)}</span>`).join('');
    const report = a.status === 'done' ? ` · <a href="javascript:void(0)" data-act="report" data-name="${a.name}">Report</a>` : '';
    const docs = a.role === 'sub' ? `<span class="grow"></span><a href="javascript:void(0)" data-act="brief" data-name="${a.name}">Brief</a>${report}` : '';
    return `<div class="pane-own">${L2('Owns', 'Sở hữu')}<span class="chips">${chips}</span>${docs}</div>`;
  }

  function footHTML(a) {
    const live = LIVE.includes(a.status);
    const ctl = live ? `<button class="btn btn-ghost btn-sm" data-act="stop" data-name="${a.name}"><i data-lucide="square"></i>${L2('Stop', 'Dừng')}</button>`
      : LEAD_ROLES.includes(a.role) ? '' : `<button class="btn btn-ghost btn-sm" data-act="restart" data-name="${a.name}"><i data-lucide="rotate-ccw"></i>${L2('Restart', 'Chạy lại')}</button>`;
    return `<div class="pane-f"><input class="input" data-msg="${a.name}" placeholder="${PC.esc(L2(`Message ${a.name}…`, `Nhắn ${a.name}…`))}">
      <button class="btn btn-secondary btn-sm" data-act="send" data-name="${a.name}"><i data-lucide="send"></i></button>
      <button class="btn btn-ghost btn-sm" data-act="esc" data-name="${a.name}" ${a.status === 'working' ? '' : 'disabled'} title="${L2('Interrupt (Esc)', 'Ngắt (Esc)')}"><span class="kbd">Esc</span></button>${ctl}</div>`;
  }

  function paneHTML(a, view) {
    const focused = view.focus === a.name;
    return `<div class="pane is-${a.status} ${view.wide(a) ? 'is-wide' : ''}" data-pane="${a.name}">
      <div class="pane-h"><span class="st"></span><b>${a.name}</b><span class="role">${PC.esc(view.role(a))} · ${a.kind} · ${a.model}</span>
        <span class="lbl" id="lbl-${a.name}">${PC.esc(statusLabel(a))} · ${elapsed(a)}</span>
        <button class="btn btn-ghost btn-icon btn-sm" data-act="focus" data-name="${a.name}" title="${L2('Focus', 'Phóng to')}"><i data-lucide="${focused ? 'minimize-2' : 'maximize-2'}"></i></button></div>
      ${ownsHTML(a)}
      <div class="terminal" id="term-${a.name}">${termHTML(a)}</div>
      ${askHTML(a)}
      ${footHTML(a)}
    </div>`;
  }

  const defaultWide = a => LEAD_ROLES.includes(a.role);

  function panes(list, view) {
    const v = Object.assign({ focus: null, wide: defaultWide }, view);
    const shown = v.focus ? list.filter(a => a.name === v.focus) : list;
    return `<div class="panes ${v.focus ? 'is-focus' : ''}">${shown.map(a => paneHTML(a, v)).join('')}</div>`;
  }

  function drawOne(a) {
    const el = document.getElementById('term-' + a.name);
    if (el) {
      const stick = el.scrollTop + el.clientHeight >= el.scrollHeight - 30;
      el.innerHTML = termHTML(a);
      if (stick) el.scrollTop = el.scrollHeight;
    }
    const lb = document.getElementById('lbl-' + a.name);
    if (lb) lb.textContent = statusLabel(a) + ' · ' + elapsed(a);
  }

  function draw(list) { list.forEach(drawOne); }

  function answer(a, i) {
    a.lines.push(['t-dim', '  ❯ ' + a.block.opts[i]]);
    if (i === a.block.opts.length - 1) {
      a.lines.push(['t-warn', L2('  ! Declined. Skipping that command and noting it in the report.', '  ! Bị từ chối. Bỏ qua lệnh đó và ghi vào report.')]);
      a.idx += a.block.skip || 3;
    }
    a.block = null; a.status = 'working';
  }

  function send(a, text) {
    a.lines.push(['t-cmd', '> ' + text]);
    a.script.splice(a.idx, 0, line('t-dim', L2('● Noted. Applying it from the next step.', '● Đã ghi nhận. Áp dụng từ bước tiếp theo.')));
    if (a.status === 'idle' || a.status === 'done') a.status = 'working';
    a.held = false;
  }

  function interrupt(a) {
    a.lines.push(['t-warn', L2('  ⎿ Interrupted by you · waiting for input', '  ⎿ Bạn đã ngắt · đang chờ nhập')]);
    a.status = 'idle'; a.held = true;
  }

  function stop(a) {
    a.lines.push(['t-err', '[procheck] ' + L2('process stopped by you', 'bạn đã dừng tiến trình')]);
    a.status = 'stopped'; a.block = null;
  }

  function keptInputs() {
    const kept = {};
    document.querySelectorAll('[data-msg]').forEach(i => { if (i.value) kept[i.dataset.msg] = i.value; });
    const el = document.activeElement;
    return { kept, active: el && el.dataset ? el.dataset.msg : null };
  }

  function restoreInputs(state) {
    document.querySelectorAll('[data-msg]').forEach(i => { if (state.kept[i.dataset.msg]) i.value = state.kept[i.dataset.msg]; });
    const el = state.active && document.querySelector(`[data-msg="${state.active}"]`);
    if (el) el.focus();
    document.querySelectorAll('.pane .terminal').forEach(t => { t.scrollTop = t.scrollHeight; });
  }

  PC.agents = { line, make, step, elapsed, statusLabel, panes, draw, answer, send, interrupt, stop, keptInputs, restoreInputs };
})();
