PC.i18n.extend({
  en: { 'ws.b.answer': 'Needs answer', 'ws.dev.progress': 'Features', 'ws.dev.counts': '<b>{a} of {b}</b> done<br>{c} in flight · {d} queued', 'ws.dev.shipped': 'Shipped per week', 'ws.dev.lead': 'Lead time per stage', 'ws.dev.gate': 'Gate pass rate', 'ws.dev.empty': 'No data yet', 'ws.dev.sub': 'Development · {a} features in flight · {b} queued' },
  vi: { 'ws.b.answer': 'Cần trả lời', 'ws.dev.progress': 'Feature', 'ws.dev.counts': '<b>{a}/{b}</b> đã xong<br>{c} đang chạy · {d} đang chờ', 'ws.dev.shipped': 'Đã giao mỗi tuần', 'ws.dev.lead': 'Thời gian mỗi chặng', 'ws.dev.gate': 'Tỉ lệ qua cổng', 'ws.dev.empty': 'Chưa có dữ liệu', 'ws.dev.sub': 'Phát triển · {a} feature đang chạy · {b} đang chờ' },
});

(function () {
  const L = (en, vi) => ({ en, vi });

  PC.data.overview = {
    'lotus-pay': {
      work: [
        { id: 'LP-155', ic: 'loader-circle', tone: 'running', title: L('Rate limiting on public API', 'Giới hạn tốc độ cho API công khai'), sub: L('Implement · master + 2 subagents · 1 asks permission to run a migration', 'Triển khai · master + 2 subagent · 1 xin quyền chạy migration'), badge: ['teal', 'ws.b.running'], agent: 'claude', pct: 33, live: true, to: 'feature/implement?id=LP-155' },
        { id: 'LP-161', ic: 'message-circle-question', tone: 'review', title: L('Merchant API key rotation', 'Xoay vòng API key của merchant'), sub: L('Design · the master asks how long old keys stay valid', 'Thiết kế · master hỏi khoá cũ còn hiệu lực bao lâu'), badge: ['warning', 'ws.b.answer'], agent: 'claude', to: 'feature/design?id=LP-161' },
        { id: 'LP-158', ic: 'drafting-compass', tone: 'review', title: L('Refund API: partial and full refunds', 'Refund API: hoàn tiền một phần và toàn phần'), sub: L('Design v1 ready · 3 plan tasks · waiting for your approval', 'Thiết kế v1 sẵn sàng · 3 task · đang chờ bạn duyệt'), badge: ['warning', 'ws.b.approval'], agent: 'claude', to: 'feature/design?id=LP-158' },
        { id: 'LP-159', ic: 'flask-conical', tone: 'failed', title: L('Fix pagination off-by-one on transactions list', 'Sửa lỗi lệch 1 khi phân trang danh sách giao dịch'), sub: L('Verify failed · 4 of 6 checks passed · attempt 1', 'Kiểm chứng thất bại · đạt 4/6 · lần 1'), badge: ['failed', 'ws.b.failed'], agent: 'codex', to: 'feature/verify?id=LP-159' },
        { id: 'LP-151', ic: 'shield-x', tone: 'failed', title: L('Settlement report export (CSV and XLSX)', 'Xuất báo cáo đối soát (CSV và XLSX)'), sub: L('Gateway failed · 5 of 7 rules · coverage 71% < 80%, 1 high SAST finding', 'Cổng thất bại · đạt 5/7 quy tắc · độ phủ 71% < 80%, 1 lỗi SAST cao'), badge: ['failed', 'ws.b.failed'], agent: 'codex', to: 'feature/gateway?id=LP-151' },
        { id: 'LP-142', ic: 'git-pull-request', tone: 'review', title: L('Merchant KYC document upload', 'Upload tài liệu KYC của merchant'), sub: L('PR #318 · gate passed · 14 files · tests 12/12', 'PR #318 · đã qua cổng · 14 file · test 12/12'), badge: ['warning', 'ws.b.review'], agent: 'claude', to: 'feature/review?id=LP-142' },
        { id: 'LP-144', ic: 'loader-circle', tone: 'running', title: L('Fix timezone offset in payout dates', 'Sửa lệch múi giờ ở ngày chi trả'), sub: L('Dev Test · PR #316 merged · smoke tests running on dev', 'Dev Test · PR #316 đã merge · đang chạy smoke test trên dev'), badge: ['teal', 'ws.b.running'], agent: 'codex', pct: 55, live: true, cls: 'teal', to: 'feature/devtest?id=LP-144' },
      ],
      arts: [
        { id: 'api-refunds', title: 'API · Refunds', v: 'v2', st: 'review', ph: 'sdlc', ai: true, t: ['hour', 3], icon: 'file-code-2' },
        { id: 'adr-011', title: 'ADR-011 · Secrets management', v: 'v2', st: 'review', ph: 'sdlc', ai: true, t: ['hour', 5], icon: 'git-pull-request-arrow' },
        { id: 'spec-admin-security', title: 'Spec · Admin security', v: 'v2', st: 'review', ph: 'sdlc', t: ['day', 1], icon: 'shield-check' },
        { id: 'spec-kyc', title: 'Spec · KYC onboarding', v: 'v3', st: 'approved', ph: 'sdlc', ai: true, t: ['day', 2], icon: 'file-text' },
        { id: 'api-settlement', title: 'API · Settlement reports', v: 'v2', st: 'approved', ph: 'sdlc', t: ['day', 3], icon: 'file-code-2' },
      ],
      decisions: [
        { date: '2026-11-23', pending: true, t: L('Platform secrets in Key Vault; merchant API keys hashed with rotation', 'Secret nền tảng trong Key Vault; API key của merchant được băm và có xoay vòng'), note: L('ADR-011 · awaiting your approval', 'ADR-011 · chờ bạn duyệt'), art: 'adr-011', chip: 'ADR-011' },
        { date: '2026-11-06', t: L('Audit events go to an append-only table with a hash chain', 'Sự kiện kiểm toán ghi vào bảng chỉ thêm, có chuỗi băm'), note: L('ADR-009', 'ADR-009'), art: 'adr-009', chip: 'ADR-009' },
        { date: '2026-10-21', t: L('Use VNPT eKYC as KYC provider', 'Chọn VNPT eKYC làm nhà cung cấp KYC'), note: L('Agreed with client · replaces in-house OCR', 'Thống nhất với khách hàng · thay OCR tự xây'), art: 'spec-kyc', chip: 'Spec' },
        { date: '2026-09-18', t: L('OIDC via Lotus Identity (Keycloak)', 'OIDC qua Lotus Identity (Keycloak)'), note: L('ADR-004', 'ADR-004'), art: 'adr-004', chip: 'ADR-004' },
        { date: '2026-09-02', t: L('Modular monolith over microservices for MVP', 'Modular monolith thay vì microservices cho MVP'), note: L('ADR-001', 'ADR-001'), art: 'adr-001', chip: 'ADR-001' },
      ],
      risks: [
        { sev: 'high', t: L('KYC vendor sandbox rate limits may block verify runs', 'Giới hạn rate của sandbox KYC có thể chặn các lượt kiểm chứng'), mit: L('Record and replay fixtures in CI; request a higher quota', 'Dùng fixture record/replay trong CI; xin tăng hạn mức') },
        { sev: 'high', t: L('The acquirer keeps refund idempotency keys for 24 hours only (LP-158)', 'Acquirer chỉ giữ idempotency key của hoàn tiền trong 24 giờ (LP-158)'), mit: L('Store the key on our side and answer repeats from it', 'Lưu key phía mình và trả lời các yêu cầu lặp từ đó') },
        { sev: 'med', t: L('Settlement export slow above 1M rows', 'Xuất báo cáo đối soát chậm khi trên 1 triệu dòng'), mit: L('Stream from a read replica; add pagination', 'Stream từ read replica; thêm phân trang') },
        { sev: 'low', t: L('Client UAT availability in December', 'Khách hàng khó sắp xếp UAT vào tháng 12'), mit: L('Fix the UAT slots before release 1.3 is cut', 'Chốt lịch UAT trước khi cắt release 1.3') },
      ],
      sdlcSteps: [['review', L('Design · 2 need you', 'Thiết kế · 2 cần bạn')], ['active', L('Implement · 1 live', 'Triển khai · 1 chạy')], ['review', L('Verify · 1 failed', 'Kiểm chứng · 1 lỗi')], ['review', L('Gateway · 1 failed', 'Gateway · 1 lỗi')], ['review', L('PR & Review · 1 open', 'PR & Review · 1 chờ')], ['active', L('Dev Test · 1 live', 'Dev Test · 1 chạy')]],
      phase: { sdlc: {
        cur: L('3 features done · 7 in flight · 6 queued', '3 feature xong · 7 đang chạy · 6 đang chờ'),
        next: L('Answer LP-161, approve the LP-158 design, answer the LP-155 subagent, review PR #318 and sign off LP-144.', 'Trả lời LP-161, duyệt thiết kế LP-158, trả lời subagent của LP-155, review PR #318 và nghiệm thu LP-144.'),
      } },
      devM: {
        shipped: { weeks: [0, 1, 1, 2], note: L('merged PRs per week', 'PR đã merge mỗi tuần') },
        leadTime: { total: '1d 8h', note: L('median from Start to merge', 'trung vị từ lúc Start đến khi merge'), stages: [[L('Design', 'Thiết kế'), 5.5], [L('Implement', 'Triển khai'), 11], [L('Verify', 'Kiểm chứng'), 2.5], [L('Gateway', 'Gateway'), 1], [L('PR & Review', 'PR & Review'), 9], [L('Dev Test', 'Dev Test'), 3]] },
        gate: { pct: 83, note: L('First-time pass · <b>5 of 6</b> gate runs passed', 'Qua cổng ngay lần đầu · <b>5/6</b> lượt chạy cổng đạt') },
        spend: [{ id: 'claude', amt: 29.40, runs: 14 }, { id: 'codex', amt: 12.40, runs: 9 }],
      },
      suggest: [['Which feature needs me first?', 'Why did LP-151 fail the gateway?', 'Summarize what is on dev'], ['Feature nào cần mình xử lý trước?', 'Vì sao LP-151 không qua cổng?', 'Tóm tắt những gì đang trên dev']],
    },
    'mekong': {
      work: [
        { id: 'MR-104', ic: 'play', tone: 'info', title: L('Product catalogue API with search and filters', 'API danh mục sản phẩm có tìm kiếm và bộ lọc'), sub: L('Queued · API · Catalogue is approved · start the master agent', 'Đang chờ · API · Catalogue đã duyệt · bắt đầu agent master'), badge: ['outline', 'ws.b.ready'], to: 'feature/design?id=MR-104&start=1' },
        { id: 'MR-108', ic: 'play', tone: 'info', title: L('Publish OrderPlaced to Service Bus', 'Phát hành OrderPlaced lên Service Bus'), sub: L('Queued · ADR-004 is accepted · does not touch the catalogue service', 'Đang chờ · ADR-004 đã chốt · không đụng service danh mục'), badge: ['outline', 'ws.b.ready'], to: 'feature/design?id=MR-108&start=1' },
        { id: 'MR-107', ic: 'play', tone: 'info', title: L('Checkout with VNPay and COD', 'Thanh toán VNPay và COD'), sub: L('Queued · API · Orders is approved', 'Đang chờ · API · Orders đã duyệt'), badge: ['outline', 'ws.b.ready'], to: 'feature/design?id=MR-107&start=1' },
        { id: 'DEV', ic: 'git-fork', tone: 'info', title: L('Development console', 'Bảng điều khiển Phát triển'), sub: L('16 features queued · up to 4 run in parallel', '16 feature đang chờ · chạy song song tối đa 4'), badge: ['outline', 'ws.b.todo'], to: 'development' },
      ],
      arts: [
        { id: 'ui-storefront', title: 'UI spec · Storefront', v: 'v2', st: 'review', ph: 'sdlc', ai: true, t: ['day', 1], icon: 'layout-dashboard' },
        { id: 'api-orders', title: 'API · Orders', v: 'v2', st: 'approved', ph: 'sdlc', ai: true, t: ['day', 2], icon: 'file-code-2' },
        { id: 'api-catalogue', title: 'API · Catalogue', v: 'v2', st: 'approved', ph: 'sdlc', ai: true, t: ['day', 3], icon: 'file-code-2' },
        { id: 'adr-005', title: 'ADR-005 · Offline mode for the pick-list tablet app', v: 'v1', st: 'approved', ph: 'release', ai: true, t: ['day', 6], icon: 'git-pull-request-arrow' },
        { id: 'adr-004', title: 'ADR-004 · Event bus (Service Bus)', v: 'v3', st: 'approved', ph: 'release', ai: true, t: ['day', 8], icon: 'git-pull-request-arrow' },
      ],
      decisions: [
        { date: '2026-11-26', t: L('The pick-list tablet app works offline and syncs through a queue', 'Ứng dụng pick-list trên tablet chạy offline và đồng bộ qua hàng đợi'), note: L('ADR-005', 'ADR-005'), art: 'adr-005', chip: 'ADR-005' },
        { date: '2026-11-24', t: L('Azure Service Bus (Premium) is the event bus', 'Azure Service Bus (Premium) là event bus'), note: L('ADR-004', 'ADR-004'), art: 'adr-004', chip: 'ADR-004' },
        { date: '2026-10-17', t: L('Keep Azure DevOps and Azure Container Apps', 'Giữ Azure DevOps và Azure Container Apps'), note: L('ADR-003', 'ADR-003'), art: 'adr-003', chip: 'ADR-003' },
        { date: '2026-10-15', t: L('Change-data-capture publishes stock events', 'Change-data-capture phát hành sự kiện tồn kho'), note: L('ADR-002', 'ADR-002'), art: 'adr-002', chip: 'ADR-002' },
        { date: '2026-10-13', t: L('Strangler facade around the order service', 'Strangler facade bao quanh order service'), note: L('ADR-001', 'ADR-001'), art: 'adr-001', chip: 'ADR-001' },
      ],
      risks: [
        { sev: 'med', t: L('The legacy inventory job has thin tests, so MR-109 may touch flaky areas', 'Job tồn kho cũ ít test, MR-109 có thể chạm vào vùng không ổn định'), mit: L('Write characterisation tests first; the plan must list them', 'Viết characterisation test trước; kế hoạch phải liệt kê chúng') },
        { sev: 'med', t: L('The POS sends stock every 15 minutes while NFR-02 asks for under 60 seconds', 'POS gửi tồn kho mỗi 15 phút trong khi NFR-02 yêu cầu dưới 60 giây'), mit: L('Capture changes with CDC (ADR-002) instead of waiting for the POS', 'Bắt thay đổi bằng CDC (ADR-002) thay vì chờ POS') },
        { sev: 'med', t: L('Agents have not run on this repository yet, so review time is unknown', 'Agent chưa chạy trên repository này nên chưa biết thời gian review'), mit: L('Start with MR-104 and MR-108, then measure lead time before running more features', 'Bắt đầu với MR-104 và MR-108, rồi đo lead time trước khi chạy thêm feature') },
        { sev: 'low', t: L('Client demo slot for the first features is not fixed', 'Chưa chốt lịch demo các feature đầu tiên với khách hàng'), mit: L('Ask the client for a slot to demo the first merged features', 'Xin khách hàng một lịch để demo các feature đầu tiên đã merge') },
      ],
      sdlcSteps: [['todo', L('Design', 'Thiết kế')], ['todo', L('Implement', 'Triển khai')], ['todo', L('Verify', 'Kiểm chứng')], ['todo', L('Gateway', 'Gateway')], ['todo', L('PR & Review', 'PR & Review')], ['todo', L('Dev Test', 'Dev Test')]],
      phase: { sdlc: {
        cur: L('0 features done · 0 in flight · 16 queued', '0 feature xong · 0 đang chạy · 16 đang chờ'),
        next: L('Start MR-104; the master agent asks its questions and drafts a design for you to approve before anything is built.', 'Bắt đầu MR-104; agent master hỏi các câu cần thiết và soạn thiết kế để bạn duyệt trước khi build.'),
      } },
      devM: {
        shipped: { weeks: [], note: L('merged PRs per week', 'PR đã merge mỗi tuần') },
        leadTime: { total: null, note: L('Measured after the first feature is merged', 'Được tính sau khi feature đầu tiên được merge'), stages: [] },
        gate: { pct: null, note: L('No feature has reached the gateway yet', 'Chưa có feature nào đến cổng chất lượng') },
        spend: [{ id: 'claude', amt: 0, runs: 0 }, { id: 'codex', amt: 0, runs: 0 }],
      },
      suggest: [['Which features can run in parallel first?', 'What will the MR-104 design cover?', 'What does MR-109 depend on?'], ['Feature nào có thể chạy song song trước?', 'Thiết kế MR-104 sẽ gồm những gì?', 'MR-109 phụ thuộc vào đâu?']],
    },
  };
})();
