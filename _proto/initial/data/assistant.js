/* Assistant mock data of the Initial app: seeded chat transcripts, attachable artifacts, empty-state suggestions and scripted answers per project.
   Transcript factories take the project directory (for the CLI commands shown in tool calls) and the screen's message-block builders. */
(function () {
  const L = (en, vi) => ({ en, vi });

  const general = (PROJ_DIR, { tx, cite, art, dif, plan, tool, U, A, out }) => [
    { id: 'g1', title: 'Tauri vs Electron for a desktop app', phase: null, cli: 'claude', at: '2026-11-23T10:05', pinned: false, def: true, attached: [], sid: 'ses_01JB8E4T9K2GQA', tok: { i: 18400, o: 3200, c: 9600 },
      messages: [
        U('10:03', 'For a local desktop tool that wraps CLI processes, should I pick Tauri or Electron?'),
        A('10:05', tx('For a tool that mostly **spawns CLI processes and reads their output**, Tauri is the better default:\n\n| Criterion | Tauri | Electron |\n|---|---|---|\n| Installer size | ~10 MB | ~90 MB |\n| Memory at idle | Low (system WebView) | High (bundled Chromium) |\n| Process control | Rust `std::process` / plugin-shell | Node `child_process` |\n| Rendering consistency | Depends on WebView2 / WebKit | Identical everywhere |\n\nPick Electron only if you need pixel-identical rendering on every OS or rely on Node-only libraries.')) ] },
    { id: 'g2', title: 'Viết email follow-up sau buổi demo', phase: null, cli: 'claude', at: '2026-11-22T17:40', pinned: false, attached: [], sid: 'ses_01JB7Z6C3M8PLE', tok: { i: 9200, o: 2100, c: 4800 },
      messages: [
        U('17:38', 'Viết giúp mình email follow-up ngắn sau buổi demo sản phẩm, nhờ khách xác nhận các điểm cần chỉnh.'),
        A('17:40', tx('**Tiêu đề:** Tóm tắt buổi demo và các điểm cần anh/chị xác nhận\n\nChào anh/chị,\n\nCảm ơn anh/chị đã dành thời gian tham gia buổi demo hôm nay. Bên em tóm tắt các điểm cần xác nhận:\n\n1. Bổ sung bộ lọc theo chi nhánh trên màn hình báo cáo.\n2. Giới hạn dung lượng file tải lên là 10 MB.\n3. Lịch UAT dự kiến bắt đầu từ thứ Hai tuần sau.\n\nAnh/chị phản hồi giúp em trước thứ Năm để bên em kịp cập nhật kế hoạch nhé.\n\nTrân trọng.')) ] },
    { id: 'g3', title: 'Regex for Vietnamese phone numbers', phase: null, cli: 'codex', at: '2026-11-20T14:15', pinned: false, attached: [], sid: 'cdx_5d17b0e93a4c', tok: { i: 7600, o: 1300, c: 3900 },
      messages: [
        U('14:14', 'Regex that validates Vietnamese mobile numbers, with or without +84.'),
        A('14:15', tx('`^(?:\\+84|0)(?:3|5|7|8|9)\\d{8}$`\n\n- `+84` or a leading `0`\n- a valid mobile prefix (3, 5, 7, 8, 9)\n- then exactly 8 digits\n\nStrip spaces and dots before matching, e.g. `0912 345 678` → `0912345678`.')) ] },
    { id: 'g4', title: 'PERT vs T-shirt sizing', phase: null, cli: 'claude', at: '2026-11-12T09:30', pinned: true, attached: [], sid: 'ses_01JAZ3R5W1N7KD', tok: { i: 11300, o: 2600, c: 6200 },
      messages: [
        U('09:28', 'When should I use PERT instead of T-shirt sizing for early estimates?'),
        A('09:30', tx('Use **T-shirt sizing** when scope is still fuzzy and you only need relative size to prioritise. Switch to **PERT** (optimistic, most likely, pessimistic) once you can list the work items, because it gives a range and makes the uncertainty visible to the client: `E = (O + 4M + P) / 6`.')) ] },
  ];

  const saigon = (PROJ_DIR, { tx, cite, art, dif, plan, tool, U, A, out }) => [
    { id: 'sg1', title: 'Kick-off prep', phase: 'initial', cli: 'claude', at: '2026-11-23T09:05', pinned: false, def: true, attached: ['rfp', 'dispatch'], sid: 'ses_01JB8A3N5T2KQX', tok: { i: 14200, o: 2300, c: 7600 },
      messages: [
        U('09:05', 'Help me prepare the kick-off with Saigon Logistics. What should I clarify from the RFP and the intro call?', [['file-text', 'RFP – Transport Management System.pdf'], ['table-2', 'Current dispatch process.xlsx']]),
        A('09:06',
          tool('Read 2 sources', 'claude -p "Prepare kick-off questions from the RFP and the dispatch process" --cwd ' + PROJ_DIR, out(['info', 'read  RFP – Transport Management System.pdf (31 pages)'], ['info', 'read  Current dispatch process.xlsx (4 sheets)'], ['warn', 'note  intro call transcript has no insights yet'], ['ok', 'done  7 open topics']), '11.2s'),
          tx('This project is just starting, so the kick-off is the best moment to settle the basics. From the RFP and the dispatch spreadsheet I would clarify **seven topics**:\n\n1. **Scope boundary** — does the TMS replace dispatch only, or also billing and driver payroll?\n2. **Integrations** — the RFP names three carriers (§5.2) but gives no API details.\n3. **Fleet size and growth** — the spreadsheet lists 118 trucks; the RFP assumes 200 by year 2.\n4. **Proof of delivery** — paper today; is a driver mobile app in scope?\n5. **Go-live date** — Q2 2027 in the RFP, but the peak season starts in March.\n6. **Data migration** — how many years of dispatch history must be kept?\n7. **Decision makers** — who signs off scope and who is the day-to-day contact?'),
          cite(['rfp', 'RFP – Transport Management System', '§2, §5'], ['dispatch', 'Current dispatch process', 'Sheet 2 – Daily plan']),
          plan('Before the kick-off', [[false, 'Extract insights from the intro call'], [false, 'Draft discovery questions for the Ops Director'], [false, 'Agree the attendee list and the agenda']])),
        U('09:14', 'Draft the discovery questions for topics 1 to 3 first.'),
        A('09:15', tx('Here is a first set for the Ops Director:\n\n- *Scope*: "Which of these should Release 1 cover: dispatch planning, tracking, proof of delivery, billing?"\n- *Integrations*: "For each of the three carriers, who owns the API and is there a sandbox?"\n- *Fleet*: "How many vehicles will be added each year, and do subcontracted trucks need accounts?"\n\nI can turn them into a one-page agenda for the call.')) ] },
    { id: 'sg2', title: 'RFP summary', phase: 'initial', cli: 'claude', at: '2026-11-21T14:30', pinned: false, attached: ['rfp'], sid: 'ses_01JB7Q9D4M6WRE', tok: { i: 11800, o: 1900, c: 6100 },
      messages: [
        U('14:30', '/summarize the RFP in one page: goals, scope, constraints, timeline.', [['file-text', 'RFP – Transport Management System.pdf']]),
        A('14:31', tool('Read RFP', 'claude -p "Summarize the RFP" --cwd ' + PROJ_DIR, out(['info', 'read  RFP – Transport Management System.pdf (31 pages)'], ['ok', 'done']), '9.4s'),
          tx('**Saigon Logistics TMS — RFP summary**\n\n- **Goal**: replace spreadsheet-based dispatch with one Transport Management System.\n- **Scope**: route planning, driver assignment, shipment tracking, proof of delivery and carrier integration.\n- **Constraints**: Vietnamese and English UI, on-premises data store, integration with the existing ERP.\n- **Timeline**: vendor selection in December, go-live targeted for Q2 2027.\n- **Gaps**: no budget range, no integration details, no definition of "real-time" tracking.'),
          cite(['rfp', 'RFP – Transport Management System', 'whole document'])) ] },
  ];

  const vietHealth = (PROJ_DIR, { tx, cite, art, dif, plan, tool, U, A, out }) => [
    { id: 'vh1', title: 'Rà soát BRD v1 — kê đơn điện tử & HIS', phase: 'initial', cli: 'claude', at: '2026-11-23T08:50', pinned: false, def: true, attached: ['brd', 'scope'], sid: 'ses_01JB8C1R7V4NKD', tok: { i: 36400, o: 5200, c: 20100 },
      messages: [
        U('08:50', 'Rà soát giúp mình BRD v1: phần kê đơn điện tử và tích hợp HIS đã đủ rõ để chốt scope chưa? Đối chiếu với tài liệu IT security.', [['file-text', 'BRD v1'], ['file-text', 'Current HIS integration spec.docx']]),
        A('08:51',
          tool('Đọc 3 tài liệu', 'claude -p "Review BRD v1 e-prescription and HIS integration" --cwd ' + PROJ_DIR, out(['info', 'read  BRD v1 (31 yêu cầu)'], ['info', 'read  Current HIS integration spec.docx (18 trang)'], ['info', 'read  Ghi chú buổi IT security & compliance (chưa trích ý chính)'], ['ok', 'done  2 điểm blocking · 3 điểm cần làm rõ']), '16.8s'),
          tx('Mình đã đối chiếu 31 yêu cầu. Có **2 điểm blocking** làm chưa thể chốt scope:\n\n1. **Kê đơn điện tử (BRD-FR-14 → FR-17)** — BRD giả định phòng khám được phép kê đơn điện tử cho thuốc kê đơn, nhưng chưa có xác nhận pháp lý về chữ ký số và liên thông đơn thuốc quốc gia.\n2. **Tích hợp HIS (BRD-FR-22)** — spec HIS hiện tại chỉ có giao diện HL7 v2 một chiều; chưa rõ **bên nào** chịu trách nhiệm xây adapter hai chiều.\n\nVà **3 điểm cần làm rõ**: thời gian lưu hồ sơ bệnh án điện tử, vai trò bác sĩ thay thế khi ngoài giờ, và dung lượng tối đa của video tư vấn.'),
          cite(['brd', 'BRD v1', '§4.3, §5'], ['his', 'Current HIS integration spec', '§2, §6']),
          dif('BRD v1 · §4.3 BRD-FR-14', 88, [[' ', '| ID | Priority | Requirement |'], ['-', '| BRD-FR-14 | Must | Doctors issue e-prescriptions for prescription-only drugs. |'], ['+', '| BRD-FR-14 | Must* | Doctors issue e-prescriptions for prescription-only drugs. *Pending legal confirmation (blocking question Q3). |']]),
          art('brd', 'BRD v1', 'file-text', 'edited', 'v1 → v1.1', 'FR-14 ghi chú pháp lý', false)),
        U('09:02', 'Đồng ý, nhưng đừng áp dụng vội. Soạn trước câu hỏi cho khách hàng về hai điểm blocking.'),
        A('09:03', tx('Mình soạn hai câu hỏi blocking để gửi khách hàng:\n\n- **Q3 · Pháp lý kê đơn điện tử**: "Phòng khám đã có xác nhận của pháp chế về chữ ký số cho đơn thuốc điện tử và liên thông đơn thuốc quốc gia chưa? Nếu chưa, bao giờ có?"\n- **Q6 · Trách nhiệm adapter HIS**: "Đội IT của VietHealth hay nhà cung cấp HIS sẽ xây adapter hai chiều? Có môi trường sandbox HIS không?"\n\nCả hai đã được thêm vào danh sách câu hỏi (5 mở, 2 blocking).'), plan('Trước khi chốt scope', [[true, 'Rà soát BRD v1'], [true, 'Soạn câu hỏi blocking Q3 và Q6'], [false, 'Gửi câu hỏi cho khách hàng'], [false, 'Cập nhật BRD sau khi có trả lời']])) ] },
    { id: 'vh2', title: 'Questions for IT security session', phase: 'initial', cli: 'claude', at: '2026-11-21T16:10', pinned: false, attached: ['meeting-notes'], sid: 'ses_01JB7S2E8K5PXM', tok: { i: 17900, o: 3100, c: 9400 },
      messages: [
        U('16:10', 'The IT security and compliance session notes are uploaded. Which questions are still unanswered, and which should we ask the clinic\'s IT team next?', [['mic', 'IT security & compliance session (notes)']]),
        A('16:11', tool('Read session notes', 'claude -p "List unanswered security questions" --cwd ' + PROJ_DIR, out(['info', 'read  IT security & compliance session (notes, 3 pages)'], ['ok', 'done  9 topics · 6 unanswered']), '8.1s'),
          tx('The notes cover 9 topics, but **6 are still unanswered**. Suggested questions for the clinic\'s IT team:\n\n1. Where must patient data be hosted (on-premises, Vietnam region, or any cloud region)?\n2. Which standard applies to health records: Circular 46, ISO 27001, or both?\n3. How long must audit logs of record access be kept?\n4. Is single sign-on with the clinic\'s directory required for doctors?\n5. Who approves penetration tests, and is a test in the sandbox allowed?\n6. What is the incident reporting window towards the Ministry of Health?\n\nQuestions 1 and 2 affect the architecture, so I would ask them first.'),
          cite(['meeting-notes', 'IT security & compliance session', 'p. 1–3'])) ] },
    { id: 'vh3', title: 'Scope options', phase: 'initial', cli: 'claude', at: '2026-11-20T10:00', pinned: false, attached: ['scope', 'brd'], sid: 'ses_01JB6X4H2B9TQC', tok: { i: 22300, o: 3600, c: 12200 },
      messages: [
        U('10:00', 'Give me three scope options for release 1 of the telemedicine platform with effort and risk.'),
        A('10:01', tx('Three options, from smallest to largest:\n\n| Option | Includes | Est. effort | Main risk |\n|---|---|---|---|\n| A · Core | Booking, video consult, patient profile | ~14 weeks | Low |\n| B · Core + e-prescription | A plus e-prescription and pharmacy hand-off | ~20 weeks | Legal confirmation pending |\n| C · Full | B plus two-way HIS integration | ~28 weeks | HIS ownership unclear |\n\nBecause the two blocking questions concern exactly the items that separate B and C from A, I recommend **committing to A** in the SOW and pricing B and C as options.'),
          art('scope', 'Scope Definition – Release 1', 'target', 'edited', 'v1', 'Options A / B / C added as a draft', false),
          plan('Decide the scope', [[true, 'Draft options A, B and C'], [false, 'Resolve blocking questions Q3 and Q6'], [false, 'Choose the scope for the SOW']])) ] },
  ];

  PC.data.assistant = {
    sessions: {
      '__general': general,
      'saigon-tms': saigon,
      'viethealth': vietHealth,
    },
    artifacts: {
      '__general': [],
      'saigon-tms': [['rfp', 'RFP – Transport Management System.pdf', 'file-text'], ['dispatch', 'Current dispatch process.xlsx', 'table-2'], ['intro', 'Intro call with Ops Director (transcript)', 'mic']],
      'viethealth': [['meeting-notes', 'Meeting notes', 'mic'], ['brd', 'BRD v1', 'file-text'], ['scope', 'Scope Definition – Release 1', 'target'], ['his', 'Current HIS integration spec.docx', 'file-text'], ['estimation', 'Effort Estimation', 'calculator'], ['sow', 'Statement of Work', 'file-signature']],
    },
    suggestions: {
      'saigon-tms': [['calendar-check', L('Prepare the kick-off', 'Chuẩn bị kick-off'), L('Questions and agenda from the RFP', 'Câu hỏi và agenda từ RFP'), L('Prepare the kick-off: list the questions I should ask from the RFP and the dispatch process.', 'Chuẩn bị kick-off: liệt kê các câu hỏi tôi nên hỏi dựa trên RFP và quy trình điều xe.')], ['file-search', L('Summarize the RFP', 'Tóm tắt RFP'), L('Goals, scope, constraints, timeline', 'Mục tiêu, phạm vi, ràng buộc, tiến độ'), L('/summarize the RFP in one page.', '/summarize RFP trong một trang.')], ['mic', L('Extract insights from the intro call', 'Trích ý chính cuộc gọi intro'), L('Decisions, risks, open questions', 'Quyết định, rủi ro, câu hỏi mở'), L('Extract insights from the intro call transcript.', 'Trích ý chính từ transcript cuộc gọi intro.')], ['files', L('Summarize latest documents', 'Tóm tắt tài liệu mới nhất'), L('What changed in the last 7 days', 'Thay đổi trong 7 ngày qua'), L('/summarize the documents changed in the last 7 days', '/summarize các tài liệu thay đổi trong 7 ngày qua')]],
      'viethealth': [['file-search', L('Review the BRD for gaps', 'Rà soát BRD tìm thiếu sót'), L('Cross-check against sources', 'Đối chiếu với tài liệu nguồn'), L('Review BRD v1 for gaps and contradictions.', 'Rà soát BRD v1 tìm điểm thiếu và mâu thuẫn.')], ['target', L('Compare scope options', 'So sánh các phương án scope'), L('Effort and risk per option', 'Effort và rủi ro mỗi phương án'), L('Compare scope options for release 1 with effort and risk.', 'So sánh các phương án scope cho release 1 kèm effort và rủi ro.')], ['circle-help', L('Prepare blocking questions', 'Soạn câu hỏi blocking'), L('For the next client call', 'Cho buổi gọi khách hàng tiếp theo'), L('Prepare the 2 blocking questions for the next client call.', 'Soạn 2 câu hỏi blocking cho buổi gọi khách hàng tiếp theo.')], ['calculator', L('Draft an estimate', 'Soạn bản ước lượng'), L('From the BRD requirements', 'Từ các yêu cầu trong BRD'), L('/estimate release 1 scope option A', '/estimate release 1 phương án scope A')]],
    },
    facts: {
      'saigon-tms': { sum: L('The project has 2 source documents (the RFP and the current dispatch process) and 1 intro-call transcript without insights yet. The biggest unknowns are the integration scope with the three carriers and the go-live date, which clashes with the March peak season.', 'Dự án có 2 tài liệu nguồn (RFP và quy trình điều xe hiện tại) và 1 transcript cuộc gọi intro chưa có insight. Ẩn số lớn nhất là phạm vi tích hợp với ba hãng vận tải và ngày go-live, vốn trùng mùa cao điểm tháng 3.'), ans: L('From the RFP and the dispatch process: the main open points are the scope boundary (dispatch only, or billing too), the carrier integrations and the go-live date. I would settle these in the kick-off before drafting requirements.', 'Từ RFP và quy trình điều xe: các điểm mở chính là ranh giới phạm vi (chỉ điều xe hay cả thanh toán), tích hợp hãng vận tải và ngày go-live. Mình sẽ chốt các điểm này trong kick-off trước khi soạn yêu cầu.') },
      'viethealth': { sum: L('BRD v1 is in review (31 requirements) and the scope is a draft. 5 questions are open, 2 are blocking: the legality of e-prescriptions and who owns the HIS integration. The IT security session still needs its insights extracted.', 'BRD v1 đang review (31 yêu cầu) và scope đang ở bản nháp. 5 câu hỏi còn mở, 2 câu blocking: tính pháp lý của kê đơn điện tử và bên chịu trách nhiệm tích hợp HIS. Buổi IT security vẫn cần trích ý chính.'), ans: L('Scope cannot be frozen until the two blocking questions are answered. Meanwhile I would price option A (core only) and keep e-prescription and HIS integration as priced options.', 'Chưa thể chốt scope cho tới khi hai câu hỏi blocking được trả lời. Trong lúc đó mình sẽ báo giá phương án A (chỉ phần lõi) và để kê đơn điện tử, tích hợp HIS thành các phương án có giá riêng.') },
    },
    scriptedReplies: {
    },
  };
})();
