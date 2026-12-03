# Plan: Phase Scaffolding (Design · Plan · Build · Verify)

> Trạng thái: **DRAFT v2**: M0 đã xong (mục 5, M0). Các câu hỏi ở mục 9 vẫn chưa chốt.
> Ngày: 2026-12-03 · Nhánh đề xuất: `feature/scaffolding-*`, mỗi milestone một nhánh, tách từ `develop`
> Dựa trên: `_plans/agent-orchestrator.md` (kiến trúc agent), `_plans/artifact-generation.md` (git của project, phiên bản artifact), `_plans/phase-customization.md`
> Prototype: `_proto/2.scaffolding.html` (`_proto/scaffolding/screens/scaffolding.js`, `_proto/scaffolding/data/scaffolding.js`)

## 1. Bối cảnh

Phase Scaffolding (id `release` trong `ProjectPhase`) lấy kết quả đã chốt ở Initial làm đầu vào. Từ đó nó thiết kế kiến trúc, lập kế hoạch và dựng codebase trong repository của khách hàng, rồi kiểm chứng kết quả theo Definition of Done (DoD).

**Code hiện tại đã có:**

| Phần | Ở đâu |
|---|---|
| Phiên agent sống lâu (ClaudeHost), xin quyền và câu hỏi qua `can_use_tool`, AskBroker (policy, audit) | `desktop/src/agents/{host,claude/host,asks/*}.rs` |
| Thẻ xin quyền và câu hỏi trong chat | `angular/components/asks/*`, `components/chats/chat-items.component.ts` |
| Registry phiên agent theo owner, dừng phiên idle rồi resume | `desktop/src/agents/registry.rs` |
| Tạo artifact Initial (oneshot), phiên bản bằng git, trạng thái Draft/Review/Approved | `features/projects/artifacts/{generate,history,catalog}.rs` |
| Liên kết repository có sẵn trên máy | `features/projects/repository.rs` (`link`, `inspect`) |
| Customization và defaults của Initial, theo ngôn ngữ tài liệu | `features/projects/customization/*`, `resources/defaults/initial/{vi,en}` |
| Màn hình "phase bị bỏ qua" khi project bắt đầu từ phase sau | `angular/pages/project/phase-skipped.component.ts` |

**Chưa có:**

- Trang Scaffolding: route `scaffolding` vẫn là "coming soon".
- Run nhiều agent: `HostRegistry` mới gắn mỗi owner (chat id) với một phiên.
- MCP server `procheck` cho master. Các CLI hiện chạy với `--strict-mcp-config` và không có server nào.
- Worktree, nhánh scaffolding, tạo repository mới.
- Defaults, skill và template cho Scaffolding.
- CodexHost: Codex vẫn chạy bằng `codex exec`.

## 2. Nguyên tắc

1. **Lát dọc.** Mỗi milestone có đủ backend và UI, và chạy được end-to-end. Không làm xong hết backend rồi mới làm UI.
2. **Ra giá trị sớm với một agent.** Design và Plan chỉ cần **một** phiên agent qua host đang có. Run nhiều agent (orchestrator) chỉ cần từ stage Build.
3. **Orchestrator làm song song.** M3 không phụ thuộc M1 hay M2, nên có thể bắt đầu ngay sau M0.
4. **Dữ liệu cho UI phải có cấu trúc.** Những gì UI hiện hoặc cập nhật (task, `owns`, verify, DoD, môi trường) lưu ở JSON. Markdown là bản để người đọc. Xem mục 9, Q1.
5. **Giữ các nguyên tắc của `agent-orchestrator.md`**: fail closed, chỉ master commit, subagent sở hữu thư mục không giao nhau, file là giao thức giữa các agent, CLI home cô lập.
6. **Người dùng quyết các bước không đảo ngược được.** Duyệt design, duyệt plan và merge nhánh scaffolding đều do người dùng bấm.

## 3. Luồng của phase

| Stage | Agent | Đầu ra | Cổng sang stage sau |
|---|---|---|---|
| Design | Một agent kiến trúc (skill `scaffolding-design`), hỏi qua `AskUserQuestion` | `architecture-overview.md` (artifact, có phiên bản) | Người dùng duyệt → `Approved` |
| Plan | Master (skill `scaffolding-build`, bước 1–5) | Repo đích, bảng môi trường, `plan.json` và `scaffolding-plan.md` | Môi trường OK hết, và người dùng duyệt plan |
| Build | Master + subagent theo task (bước 6) | Mỗi task một commit trên `scaffold/initial` | Mọi task đã tick |
| Verify | Tester + fixer (bước 7) | Kết quả từng dòng DoD, kèm bằng chứng | Mọi dòng Pass → `Done` → mở SDLC |

## 4. Lưu trữ

```
<project dir>\
  artifacts\
    scaffolding\
      architecture-overview.md        ← artifact, theo dõi bằng git của project
      scaffolding-plan.md             ← render từ plan.json
  .procheck\
    scaffolding.json                  ← trạng thái phase (mục 4.1)
    scaffolding\
      plan.json                       ← plan có cấu trúc (mục 4.2)
      briefs\_context.md, subtask-x.y.md
      reports\subtask-x.y.md
    templates\scaffolding\            ← skill + template, seed từ defaults
    runs\<run-id>\
      run.json, events.jsonl, asks.jsonl
    worktrees\scaffold\               ← worktree của repo đích, nhánh scaffold/initial
```

`.gitignore` của project bỏ qua thêm `.procheck/scaffolding/briefs/`, `.procheck/scaffolding/reports/` và `.procheck/scaffolding.json`. Thư mục `runs/` và `worktrees/` đã bị bỏ qua sẵn. `plan.json` được theo dõi để có lịch sử phiên bản của plan.

### 4.1 `scaffolding.json`

```jsonc
{
  "stage": "design | plan | build | verify | done",
  "design": { "inputs": ["artifact:brd", "source:rfp"], "round": 2, "runId": "…" },
  "repo": { "path": "D:\\src\\x", "kind": "existing | new", "base": "main", "branch": "scaffold/initial" },
  "environment": [{ "tool": "JDK", "required": ">= 21", "installed": "21.0.5", "status": "ok | missing | outdated" }],
  "plan": { "state": "none | draft | approved | done", "version": 2 },
  "build": { "runId": "…", "status": "running | paused | interrupted | done", "pauseAfterTask": false }
}
```

### 4.2 `plan.json`

```jsonc
{
  "tasks": [{
    "id": 1, "commit": "chore(repo): …", "summary": "…", "verify": "mvn -q -B validate",
    "state": "pending | running | done", "sha": null,
    "subtasks": [{ "id": "1.1", "summary": "…", "owns": ["docs/"] }]
  }],
  "dod": [{ "criterion": "…", "how": "mvn -B verify", "result": null, "evidence": null }],
  "outOfScope": ["…"]
}
```

## 5. Các milestone

### M0: Nền tảng (chưa cần agent) ✅

| # | Việc | Ghi chú |
|---|---|---|
| 0.1 | Defaults Scaffolding: `resources/defaults/scaffolding/{vi,en}` gồm skill `scaffolding-design`, `scaffolding-build`, template architecture overview, plan và brief | Lấy từ `Projects\Scaffolding`. Seed vào `.procheck/templates/scaffolding/` khi tạo project, và lúc mở Scaffolding lần đầu với project tạo trước tính năng này |
| 0.2 | Tổng quát hoá customization: Initial dùng "step", Scaffolding dùng 4 stage cố định, mỗi stage có instructions và template | `customization/defaults.rs` đang gắn với Initial |
| 0.3 | Trạng thái phase: `scaffolding.json`, command `scaffolding_state`, điều kiện mở khoá từ Initial | Mục 9, Q4 |
| 0.4 | Khung trang: route `scaffolding/:stage`, header, thanh stage (có badge trạng thái), màn hình khoá có danh sách điều kiện tiên quyết, stage rỗng | Theo `lockedHTML`, `stripHTML` của prototype. Dùng lại `phase-skipped` |

**Xong khi:** mở được trang Scaffolding, thấy đúng trạng thái khoá hoặc mở, và chuyển được giữa các stage.

**Đã làm (2026-12-03):**
- 0.1: Không seed skill thành file riêng. Nội dung skill được chuyển thành `prompt` của phase và `instructions` của từng stage trong `resources/defaults/scaffolding/{vi,en}/customization.json`, cùng cách làm với Initial. Template `architecture-overview.md` (stage design) và `scaffolding-plan.md` (stage plan) được seed vào `.procheck/templates/scaffolding/<stage>.md`.
- 0.2: `customization.phases.scaffolding` là trường tuỳ chọn (`prompt`, `stages[]` gồm `id`, `instructions`, `template`). Lúc tạo project thì seed luôn. Project cũ được seed lần đầu khi mở Scaffolding (`customization::ensure_scaffolding`, có commit `settings: customization`). Lưu customization của Initial thì giữ nguyên phần Scaffolding.
- 0.3: Command `projects_scaffolding_get` trả về `access` (`open` / `locked` / `skipped`), `stage` (đọc từ `.procheck/scaffolding.json`, mặc định là `design`) và `prerequisites` (5 bước Initial, `signoff` là cổng). Q4 chốt theo đề xuất. M0 chưa ghi `scaffolding.json`; việc file này có được theo dõi bằng git hay không sẽ quyết ở M1, khi bắt đầu ghi.
- 0.4: Route `scaffolding` và `scaffolding/:stage` (route con, nên trang không bị dựng lại khi đổi stage), có màn hình khoá, thanh stage và stage rỗng. Có e2e `playwright/desktop/scaffolding.spec.ts`.
- 0.2 (UI): Project settings → Customization có nút chuyển Initial / Scaffolding. Phần Scaffolding sửa được prompt, instructions và template của 4 stage; save gửi cả hai phase, mỗi thay đổi template có `phase`. Điều khiển file template tách thành `pc-template-file`, dùng chung cho artifact và stage.

### M1: Stage Design ✅

| # | Việc | Ghi chú |
|---|---|---|
| 1.1 | Đổi khoá của `HostRegistry` từ chat id sang khoá chung `chat:<id>` / `run:<id>/<agent>` | Làm luôn ở đây để M3 không phải refactor lại |
| 1.2 | Chọn đầu vào: artifact Initial đã duyệt, sources, upload (file upload được thêm luôn vào sources) | Dùng lại `ArtifactsStore`, `SourcesStore`. Khoá chỉnh sửa khi agent đã chạy với các đầu vào này |
| 1.3 | Chạy agent kiến trúc qua ClaudeHost, cwd là thư mục project, chỉ được ghi vào `artifacts/scaffolding/` | Chạy qua host chứ không qua oneshot, vì cần `AskUserQuestion` |
| 1.4 | Component "agent session view": log có cấu trúc, thẻ xin quyền và câu hỏi, gửi tin nhắn, Interrupt, Stop | Dùng lại `chat-items`, `permission-card`, `question-card`. M4 sẽ dùng lại component này |
| 1.5 | Review: hiện `architecture-overview.md` (quyết định, service, codebase, ràng buộc), Approve / Request changes kèm lời nhắn → vòng mới, lịch sử phiên bản | Dùng lại `history.rs` và trạng thái artifact. Commit theo quy ước `scaffolding/design: …` |

**Xong khi:** từ các artifact Initial, agent hỏi người dùng các quyết định, viết overview, người dùng yêu cầu sửa một vòng rồi duyệt.

**Đã làm (2026-12-03):**
- 1.1: Không đổi khoá của `HostRegistry`. Phiên của một stage là một chat (id riêng) nên dùng chung `HostRegistry`, `ChatRuns`, `AskBroker` với chat; khoá `run:<id>/<agent>` để dành cho M3, khi có nhiều agent trong một run.
- 1.2: `ScaffoldingView.candidates` liệt kê file Initial (đánh dấu đã duyệt, được chọn sẵn) và sources. `projects_scaffolding_start` chỉ nhận đường dẫn có trong danh sách này, lưu vào `scaffolding.json` (`stages.design.inputs`) và commit `scaffolding/design: inputs`. Đầu vào bị khoá sau khi bắt đầu. Chưa có upload trong trang: nút "Thêm nguồn" dẫn sang trang Sources.
- 1.3: Phiên lưu trong `.procheck/chats/scaffolding/` (đã bị `.gitignore`), chạy qua `runner::send` của chat với `ToolAccess::Agent { write_dir: "artifacts/scaffolding" }`. Policy của `AskBroker` tách thư mục đọc (cả project) và thư mục ghi (`artifacts/scaffolding/`): ghi ngoài thư mục này và mọi lệnh Bash đều hỏi người dùng. Lượt đầu gửi brief dựng từ `resources/prompts/scaffolding-stage.{vi,en}.md`.
- 1.4: `pc-agent-session` (brief gập lại, tin nhắn, tool call, thẻ quyền và câu hỏi, trả lời, Stop). Stop và trả lời dùng `chats_stop` / `chats_answer` với id phiên.
- 1.5: `pc-stage-review` hiện tài liệu và phiên bản (số commit). Mỗi lượt agent làm đổi tài liệu được commit thành một vòng (`scaffolding/design: claude · <model> · round N`, trailer `Procheck-Stage`, `Procheck-Round`) và bỏ duyệt cũ. "Yêu cầu sửa" gửi lời nhắn vào cùng phiên. "Duyệt" commit sửa tay của người dùng, ghi `approved` và chuyển phase sang Plan (`scaffolding/design: approved`).

### M2: Stage Plan (chỉ có master, chưa có subagent) ✅

| # | Việc | Ghi chú |
|---|---|---|
| 2.1 | Repo đích: link repo có sẵn hoặc tạo mới (`git init` + commit đầu) | Mở rộng `repository.rs`. Repo phải sạch, hoặc người dùng xác nhận |
| 2.2 | Worktree: thêm các hàm `worktree_add`, `worktree_remove`, `worktree_list` vào `infra/git.rs`, tạo `.procheck/worktrees/scaffold` trên nhánh `scaffold/initial` từ nhánh base | Không đụng working tree của người dùng |
| 2.3 | Kiểm tra môi trường: agent khai báo tool và phiên bản tối thiểu, Procheck tự chạy lệnh dò phiên bản và so sánh. Có nút Recheck | Procheck tự dò, không để agent tự báo kết quả |
| 2.4 | Master viết plan qua MCP `plan_write` (hoặc ghi `plan.json` rồi Procheck validate), Procheck render ra `scaffolding-plan.md` | Mục 9, Q1. Nếu M3 chưa xong thì dùng phương án ghi file |
| 2.5 | UI plan: task, subtask, `owns`, lệnh verify, DoD, phần ngoài phạm vi. Approve / Request changes | Kiểm tra `owns` không giao nhau trong cùng một task trước khi cho duyệt |

**Xong khi:** có plan được duyệt, môi trường đều OK, worktree đã sẵn sàng.

**Đã làm (2026-12-03):**
- 2.1: `scaffolding/target.rs`. Liên kết repo có sẵn (phải có ít nhất một commit; repo có thay đổi chưa commit thì chỉ cảnh báo, vì worktree không đụng tới chúng) hoặc tạo `<project>\repository\` bằng `git init` và một commit rỗng. Đường dẫn được ghi vào `procheck.json` (`repository`) để SDLC dùng chung. Đổi repo đích chỉ được khi phiên Plan chưa bắt đầu.
- 2.2: `git worktree add -B scaffold/initial .procheck/worktrees/scaffold <base>`. Hàm worktree nằm trong `target.rs` thay vì `infra/git.rs`, vì `infra/git.rs` chỉ lo chạy git. Có kiểm tra worktree còn được đăng ký và còn trên đĩa.
- 2.3: `scaffolding/environment.rs`. Agent chỉ khai báo `environment: [{ tool, minVersion }]` trong `plan.json`. Procheck dùng bảng lệnh dò phiên bản của riêng mình (node, npm, pnpm, yarn, java, mvn, gradle, dotnet, python, go, cargo, docker, git) và so sánh theo từng số. Công cụ lạ là `unknown`: không chặn, người dùng tự kiểm tra. Kiểm tra lại sau mỗi vòng của Plan, khi bấm Recheck và lúc duyệt.
- 2.4 (Q1): dùng phương án file. Agent viết `artifacts/scaffolding/plan.json` (schema có trong brief, `resources/prompts/scaffolding-plan.{vi,en}.md`) cùng với `scaffolding-plan.md` theo template; Procheck không render markdown từ JSON. `plan.json` nằm trong `artifacts/scaffolding/` (thư mục agent được ghi) thay vì `.procheck/scaffolding/`, và có lịch sử theo vòng như tài liệu.
- 2.5: `scaffolding/plan.rs` kiểm tra plan: có task và DoD, id task không trùng, task có `verify` và subtask, id subtask bắt đầu bằng id task, mỗi subtask có `owns`, và `owns` trong một task không chồng nhau (`src` chứa `src/a`, không phân biệt `\` / `/` và hoa thường). UI hiện task, subtask, `owns`, lệnh verify, DoD, phần ngoài phạm vi, các lỗi của plan và bảng môi trường. Duyệt chỉ được khi plan không lỗi, worktree sẵn sàng và môi trường không thiếu hay quá cũ.

### M3: Orchestrator backend ✅

Theo `agent-orchestrator.md` mục 3. Bước 1 của plan đó (ClaudeHost + AskBroker) đã xong.

| # | Việc | Ghi chú |
|---|---|---|
| 3.1 | RunStore: `run.json`, `events.jsonl`, `asks.jsonl`. Event cấp run đẩy lên UI (`run.progress`, `agent.state`, `agent.ask`) | |
| 3.2 | Agent registry của run: tên, role, model, `owns`, state machine (`starting`, `working`, `asking`, `idle`, `done`, `exited`), giới hạn song song (mặc định 4) | Dựng trên `HostRegistry` đã đổi khoá ở 1.1 |
| 3.3 | MCP server `procheck`: binary chạy `--mcp orchestrator --run <id>`, nói chuyện với app qua kênh cục bộ | Mục 9, Q3 |
| 3.4 | Tool cho master: `agent_spawn`, `agent_prompt`, `agent_wait`, `agent_read`, `agent_interrupt`, `agent_stop`, `run_verify`, `run_commit`, `plan_tick`, `dod_set` | `run_verify` và `run_commit` chạy trong worktree, lưu output làm bằng chứng |
| 3.5 | Policy theo `owns`: tự cho phép ghi trong thư mục sở hữu và lệnh build/test trong worktree; từ chối git ghi và ghi ngoài `owns`, kèm lời nhắn lý do | Mở rộng `asks/policy.rs`. Mục 9, Q5 |
| 3.6 | Pause sau task hiện tại: lúc đó `agent_spawn` của task sau trả về `paused` | |
| 3.7 | Contract test với một fake CLI phát `control_request` và gọi MCP | Bắt buộc, vì giao thức host chưa có tài liệu chính thức |

**Xong khi:** một test tích hợp với fake CLI chạy được master → spawn 2 subagent → verify → commit → tick.

**Đã làm (2026-12-03):**
- 3.1: `features/orchestrator/store.rs`. Mỗi run nằm trong `.procheck\runs\scaffolding\<run>\` (tách khỏi log của Initial ở `runs\*.json`): `run.json`, `events.jsonl`, `asks.jsonl` (audit của AskBroker), `mcp.json`, `verify\task-N-k.log`. Event và câu hỏi đẩy lên UI qua sự kiện Tauri `orchestrator:notice` (`event` / `ask`).
- 3.2: `orchestrator/run.rs` và `agent.rs`. Agent của run không dùng `HostRegistry` của chat mà do run giữ: tên, role, model, `owns`, task, state machine. Mỗi agent có một luồng bơm event riêng. Giới hạn 4 agent song song (không tính master). Hai agent đang chạy không được có `owns` chồng nhau.
- 3.3 (Q3): binary của Procheck chạy `--mcp orchestrator --run <id>` (trước khi Tauri khởi động), nói MCP qua stdio và chuyển từng lời gọi tool về app qua **loopback TCP** kèm token của run (khác Q3 là named pipe: TCP 127.0.0.1 đủ dùng, không cần thêm crate, và token chỉ nằm trong `mcp.json` của run). Master được khởi động với `--mcp-config <run>/mcp.json` và `mcp__procheck` trong `--allowedTools`. Đã thử với Claude Code 2.1.332 thật: tool được gọi không cần xin quyền.
- 3.4: `orchestrator/tools.rs`. `run_verify` chạy lệnh `verify` của task bằng `cmd /C` trong worktree và lưu output; `run_commit` chạy `git add -A` rồi commit với message của task và trailer `Procheck-Task`, ghi SHA vào `plan.json`; `plan_tick` cần task đã commit; `dod_set` ghi kết quả và bằng chứng vào `plan.json` (`scaffolding/workspace.rs`). Master không có tool trả lời thay người dùng.
- 3.5 (Q5): `orchestrator/owns.rs`, tách khỏi `asks/policy.rs` vì policy của run cần worktree và `owns` của từng agent. Cho phép: đọc trong worktree và `artifacts/scaffolding/`, sửa file dưới `owns`, lệnh build/test đơn (npm, pnpm, cargo, dotnet, mvn, gradle, go, …) không nối lệnh. Từ chối kèm lý do: sửa ngoài `owns`, git ghi (commit, push, checkout, reset, …). Còn lại đưa cho người dùng. Hàm `contains` / `overlap` của `owns` dùng chung với kiểm tra plan.
- 3.6: cờ `pauseAfterTask` của run; `agent_spawn` của task chưa bắt đầu trả `paused` và run chuyển sang `paused`.
- 3.7: `orchestrator/tests.rs` dùng fake host (phát `can_use_tool` và kết thúc lượt theo script trong brief) và gọi tool qua đúng đường MCP → bridge TCP → tool: master spawn 2 subagent, policy cho/không cho, `agent_wait`, verify, commit, tick; câu hỏi chờ người dùng; pause; token giả bị từ chối.
- Thêm (đáng ra thuộc 4.1): `projects_scaffolding_build` khởi động run với prompt master `resources/prompts/scaffolding-build.{vi,en}.md`, và các command `orchestrator_{run,answer,prompt,interrupt,pause,stop}`. Khi app thoát, run đang chạy thành `interrupted`.

### M4: Stage Build ✅

| # | Việc | Ghi chú |
|---|---|---|
| 4.1 | Start build: tạo run, khởi động master với skill `scaffolding-build` và đường dẫn plan | |
| 4.2 | Danh sách task (trạng thái, SHA) và lưới agent. Chọn một agent để xem session view (1.4) | |
| 4.3 | Hàng đợi "cần bạn": badge trên agent và trên stage, thông báo hệ thống | |
| 4.4 | Can thiệp: gửi tin nhắn cho agent hoặc master, Interrupt, Stop, Restart (spawn lại với cùng brief rồi báo master), Pause sau task | |
| 4.5 | Bảng lịch sử agent, xem brief và report của từng subtask | |

Làm trước một lát mỏng: plan 1 task, 1 subagent. Chạy ổn rồi mới bật chạy song song.

**Xong khi:** plan mẫu nhiều task chạy hết, mỗi task một commit, và người dùng xử lý được một yêu cầu xin quyền giữa chừng.

**Đã làm (2026-12-03):**
- 4.1: nút **Start build** gọi `projects_scaffolding_build`. Master chạy với prompt `scaffolding-build.{vi,en}.md` (worktree, đường dẫn tuyệt đối của plan, `plan.json` và thiết kế). Agent của run được đọc thêm `artifacts/scaffolding/` vì cwd của chúng là worktree.
- 4.2: `pages/scaffolding/build-stage.component.ts`: danh sách task (trạng thái, SHA) bên trái, lưới agent bên phải; chọn một agent để xem log của nó (`run-agent.component.ts`). Log là dòng sự kiện có cấu trúc (spawn, prompt, tool, quyết định policy kèm lý do, câu trả lời, verify, commit), không dùng lại `pc-agent-session` vì run không có transcript chat. Lựa chọn agent được giữ khi run cập nhật.
- 4.3: badge "Cần bạn" trên agent và số yêu cầu đang chờ trên đầu run; yêu cầu xin quyền và câu hỏi dùng lại `pc-permission-card` / `pc-question-card`. Chưa có thông báo hệ thống (notification của OS).
- 4.4: nhắn cho agent hoặc master, Interrupt, Pause sau task / Tiếp tục, Stop. Chưa có Restart một subagent: dừng nó rồi nhắn master.
- 4.5: log của từng agent chứa brief (prompt đầu tiên) và câu trả lời cuối; chưa có file `briefs/` và `reports/` riêng.
- Sự kiện của run đến UI qua `orchestrator:notice` (`BuildService`), snapshot đọc bằng `orchestrator_run`. Run trên đĩa đang `running` mà không còn trong bộ nhớ được hiện là **Interrupted**.
- E2E: run được seed trên đĩa (không có fake CLI): trạng thái, task, lưới agent, log và lý do policy.

### M5: Verify, resume và bàn giao ✅

| # | Việc | Ghi chú |
|---|---|---|
| 5.1 | Bảng DoD cập nhật trực tiếp qua `dod_set`, có bằng chứng cho từng dòng | |
| 5.2 | Vòng tester và fixer: dòng nào fail thì spawn fixer, commit, rồi tester chạy lại các dòng fail | |
| 5.3 | Run đang `running` khi app tắt được hiện là **Interrupted**. Resume: mở lại master bằng `--resume <session>`, master đọc các task đã tick rồi chạy tiếp | |
| 5.4 | Bàn giao: tóm tắt commit, gợi ý merge `scaffold/initial` (người dùng tự bấm, hoặc tự merge bên ngoài), dọn worktree, plan chuyển sang `Done`, mở khoá SDLC | |

**Xong khi:** mọi dòng DoD Pass, phase chuyển sang `done`, và resume chạy được sau khi khởi động lại app.

**Đã làm (2026-12-03):**
- 5.1: Verify dùng chung màn hình run với Build; bên trái là bảng DoD (kết quả, bằng chứng), cập nhật khi master gọi `dod_set`.
- 5.2: prompt `scaffolding-verify.{vi,en}.md`: master khởi động một `tester` (role `tester` không sở hữu đường dẫn nào, nên không sửa được file), ghi từng dòng bằng `dod_set`, cho `fixer` sửa dòng fail rồi `run_commit` với message riêng (`run_commit` nhận `task` hoặc `message`), tester kiểm tra lại.
- 5.3: **Resume** (`projects_scaffolding_resume`) mở lại cùng run id: token và `mcp.json` mới, master chạy với `--resume <session>` và prompt `scaffolding-resume.{vi,en}.md`; agent cũ được giữ trong lịch sử với trạng thái `exited`/`done`. Có test tích hợp với fake host.
- 5.4: **Continue to Verify** khi mọi task `done`, **Finish scaffolding** khi mọi dòng DoD `pass` (`projects_scaffolding_finish`): kết thúc run, commit `artifacts/scaffolding` vào lịch sử project, stage chuyển tiếp. Finish Verify ghi `handoff` (repo, nhánh, base, danh sách commit `base..scaffold/initial`), xoá worktree (nhánh giữ lại) và stage thành `done`. Màn hình bàn giao gợi ý merge; Procheck không merge.
- Chưa làm: chuyển `phase` của project sang `sdlc` (phần SDLC chưa có, và Scaffolding sẽ thành `skipped` nếu chuyển). Việc này để cho feature SDLC.
- E2E: Verify → Finish với repo git thật: bàn giao hiện commit, worktree bị xoá, nhánh còn, state `done`.

### Để sau

- CodexHost (`codex app-server`) cho subagent dùng Codex. Trước mắt mọi agent của Scaffolding dùng Claude.
- Hook `PermissionRequest` dự phòng cho TUI.
- UI chỉnh customization của Scaffolding trong Project settings (4 stage, instructions, template).
- Test Playwright cho cả luồng, dùng fake CLI.

## 6. Thứ tự và phụ thuộc

```
M0 ──┬── M1 (Design) ── M2 (Plan) ──┬── M4 (Build) ── M5 (Verify)
     └── M3 (Orchestrator) ─────────┘
```

## 7. Ngoài phạm vi

- Triển khai thật lên cloud: IaC và pipeline chỉ được validate.
- Viết code nghiệp vụ (entity, endpoint) ngoài khung và các endpoint health.
- Tự động merge hoặc tạo PR.
- Sửa architecture overview hay plan ngay trong app: mở bằng VS Code như với artifact Initial.

## 8. Rủi ro

| Rủi ro | Giảm thiểu |
|---|---|
| Giao thức host của Claude đổi theo phiên bản CLI | Pin phiên bản trong `tools.manifest.json`, chạy contract test (3.7) mỗi lần nâng |
| Subagent ghi đè lên nhau | Validate `owns` lúc duyệt plan (2.5), policy chặn ghi ngoài `owns` (3.5) |
| Run dài, app bị tắt giữa chừng | RunStore + resume (5.3), fail closed với các yêu cầu đang chờ |
| Lệnh verify hoặc DoD chạy lâu hay bị treo | Timeout cho mỗi lệnh trong `run_verify`, output lưu làm bằng chứng |
| Chi phí token của nhiều agent song song | Giới hạn song song, model sonnet cho subagent, hiện usage theo run |

## 9. Câu hỏi cần chốt

| # | Câu hỏi | Đề xuất |
|---|---|---|
| Q1 | Plan lấy bản nào làm chuẩn: JSON hay Markdown? | `plan.json` là bản chuẩn, Markdown được render ra. Parse ngược từ Markdown dễ vỡ |
| Q2 | Owner key của registry | Đổi sang `chat:<id>` / `run:<id>/<agent>` ngay ở M1 (1.1) |
| Q3 | Kênh giữa MCP process và app | Named pipe (Windows), sau này hook dự phòng dùng chung kênh này |
| Q4 | Điều kiện mở khoá từ Initial | Mặc định cần SOW (`signoff/sow`) Approved. Project bắt đầu thẳng từ Scaffolding thì không cần cổng, chỉ cần chọn đầu vào |
| Q5 | Lệnh nào subagent được tự chạy trong worktree | Build, test, lint tự cho phép. Cài package hỏi người dùng lần đầu, có lựa chọn "cho phép cả phiên" |
| Q6 | Repo mới tạo ở đâu | Mặc định `<project dir>\repository\` (đã có trong `.gitignore`), người dùng đổi được |
