PC.data.initial = (function () {
  const L = (en, vi) => ({ en, vi });
  const pad2 = n => String(n).padStart(2, '0');
  const pt = (t, en, vi) => ({ t, tx: L(en, vi) });
  const mkReqs = (fr, nfr, must, should) => {
    const ids = [];
    for (let i = 1; i <= nfr; i++) ids.push({ id: 'NFR-' + pad2(i), ty: 'nfr' });
    for (let i = 1; i <= fr; i++) ids.push({ id: 'FR-' + pad2(i), ty: 'fr' });
    return ids.map((r, i) => Object.assign(r, { p: i < must ? 'must' : i < must + should ? 'should' : 'could' }));
  };
  const RL = (k, n) => ({ k, n });
  const fd_ = (t, en, vi, extra) => Object.assign({ t, tx: L(en, vi) }, extra || {});
  const NS = { st: 'not_started', v: 0, date: null };
  const DS = {};

  DS['saigon-tms'] = {
    firstRun: true, started: '2026-11-19', contract: null, crs: 0,
    roles: ['opsdir', 'dispatch', 'kms'], ids: {},
    sources: ['RFP – Transport Management System.pdf', 'Current dispatch process.xlsx'],
    ver: {}, arts: { meeting: NS, disc: NS, brd: NS, scope: NS, est: NS, sow: NS },
    meet: [
      { id: 'm1', date: '2026-11-19', type: 'kickoff', dur: 42, where: null, roles: ['opsdir', 'kms'], title: L('Intro call with Operations Director', 'Cuộc gọi giới thiệu với Giám đốc vận hành'),
        files: [{ k: 'transcript', n: 'Intro call transcript.vtt' }], pts: null },
    ],
    x: {
      m1: {
        pts: [
          pt('pain', 'Dispatchers assign trucks by phone and Excel; double-bookings happen several times a week.', 'Điều phối viên giao xe qua điện thoại và Excel; trùng lịch xảy ra nhiều lần mỗi tuần.'),
          pt('pain', 'Customers have no live view of their shipments and keep calling the dispatch desk for ETAs.', 'Khách hàng không theo dõi được lô hàng theo thời gian thực nên liên tục gọi bàn điều phối hỏi ETA.'),
          pt('constraint', 'Fleet of about 140 trucks across three depots: Ho Chi Minh City, Da Nang and Hanoi.', 'Đội xe khoảng 140 xe tại ba kho: TP.HCM, Đà Nẵng và Hà Nội.'),
          pt('assumption', 'Drivers use company-issued Android phones in the cab.', 'Tài xế dùng điện thoại Android do công ty cấp.'),
          pt('action', 'Schedule a workshop with the dispatch team in the week of 30 Nov.', 'Lên lịch workshop với đội điều phối trong tuần 30/11.'),
        ],
        sugg: [
          { q: L('How many trips does dispatch handle per day in peak season, and what growth is expected?', 'Điều phối xử lý bao nhiêu chuyến mỗi ngày vào mùa cao điểm và dự kiến tăng trưởng bao nhiêu?'), blocking: false },
          { q: L('Which ERP and accounting system must the TMS integrate with, and who owns that integration?', 'TMS phải tích hợp với ERP và hệ thống kế toán nào, và ai chịu trách nhiệm tích hợp?'), blocking: true, blocks: 'scope' },
          { q: L('Do customers need a self-service tracking portal in Release 1?', 'Khách hàng có cần cổng tự theo dõi lô hàng ngay ở release đầu tiên không?'), blocking: false },
        ],
        cand: L('Candidate: dispatchers see all trucks and driver status on a live map (new).', 'Ứng viên: điều phối viên xem toàn bộ xe và trạng thái tài xế trên bản đồ trực tiếp (mới).'),
      },
    },
    genQ: [
      { q: L('Which carrier types are used (own fleet, subcontractors) and how are subcontractors paid?', 'Đang dùng những loại nhà vận tải nào (xe nhà, thầu phụ) và thầu phụ được thanh toán ra sao?'), req: null },
      { q: L('Are there cold-chain or customs constraints that affect route planning?', 'Có ràng buộc chuỗi lạnh hoặc hải quan nào ảnh hưởng đến lập lộ trình không?'), req: null },
      { q: L('Which devices do drivers use, and is connectivity reliable on long-haul routes?', 'Tài xế dùng thiết bị nào và kết nối có ổn định trên các tuyến đường dài không?'), req: null },
      { q: L('What does success look like in 12 months (on-time delivery rate, fewer empty runs)?', 'Thành công sau 12 tháng được đo thế nào (tỷ lệ giao đúng hẹn, giảm xe chạy rỗng)?'), req: null },
      { q: L('Who approves route and tariff changes, and how often do tariffs change?', 'Ai duyệt thay đổi tuyến và biểu giá, và biểu giá thay đổi bao lâu một lần?'), req: null },
    ],
    reqs: [], nfrs: [], cov: { src: 0, est: 0 }, q: [],
    sc: { und: [], in: [], later: [], out: [] }, asm: [], risk: [],
    cr: { title: L('', '') },
    ai: {
      questions: L('<p>Draft agenda for the dispatch workshop:</p><ol><li>Walk through one real day of dispatch, from order to proof of delivery.</li><li>Peak-season volumes per depot and growth plan.</li><li>ERP and accounting integration: owner, API, data ownership.</li><li>What drivers need on their phones, with or without signal.</li></ol>', '<p>Gợi ý chương trình workshop với đội điều phối:</p><ol><li>Đi qua một ngày điều phối thực tế, từ đơn hàng đến chứng từ giao nhận.</li><li>Sản lượng mùa cao điểm theo từng kho và kế hoạch tăng trưởng.</li><li>Tích hợp ERP và kế toán: đầu mối, API, quyền sở hữu dữ liệu.</li><li>Tài xế cần gì trên điện thoại, khi có và không có sóng.</li></ol>'),
      summ: L('<p><b>Intro call 19 Nov — summary</b></p><ul><li>Dispatch runs on phone calls and Excel; double-bookings are frequent.</li><li>About 140 trucks across three depots.</li><li>Open: ERP integration owner and customer tracking portal.</li></ul>', '<p><b>Cuộc gọi giới thiệu 19/11 — tóm tắt</b></p><ul><li>Điều phối chạy bằng điện thoại và Excel; trùng lịch xảy ra thường xuyên.</li><li>Khoảng 140 xe tại ba kho.</li><li>Còn mở: đầu mối tích hợp ERP và cổng theo dõi cho khách hàng.</li></ul>'),
    },
  };

  DS['viethealth'] = {
    started: '2026-10-28', contract: null, crs: 0,
    roles: ['sponsor', 'cmo', 'clinicops', 'itsec', 'kms'], ids: {},
    sources: ['Clinic operations overview.pdf', 'Patient journey map.png', 'Current HIS integration spec.docx'],
    ver: {}, arts: { meeting: { st: 'approved', v: 3, date: '2026-11-12' }, disc: { st: 'approved', v: 2, date: '2026-11-13' }, brd: { st: 'review', v: 1, date: '2026-11-17' }, scope: { st: 'draft', v: 1, date: '2026-11-20' }, est: NS, sow: NS },
    meet: [
      { id: 'm3', date: '2026-11-18', type: 'workshop', dur: 50, where: null, roles: ['itsec', 'clinicops', 'kms'], title: L('IT security & compliance session', 'Buổi làm việc về bảo mật CNTT & tuân thủ'),
        files: [{ k: 'notes', n: 'IT security session notes.md' }], pts: null },
      { id: 'm2', date: '2026-11-04', type: 'workshop', dur: 95, where: 'VietHealth main clinic, Phu Nhuan', roles: ['cmo', 'clinicops', 'kms'], title: L('Clinical workflow workshop', 'Workshop quy trình khám chữa bệnh'),
        files: [{ k: 'audio', n: 'Clinical workflow workshop.m4a' }, { k: 'transcript', n: 'Clinical workflow workshop.vtt' }],
        pts: [
          pt('pain', 'Patients wait 25 minutes on average at the front desk before seeing a doctor.', 'Bệnh nhân chờ trung bình 25 phút ở quầy tiếp đón trước khi gặp bác sĩ.'),
          pt('decision', 'Video consultations cover follow-up visits only; first visits stay in the clinic.', 'Khám video chỉ dành cho tái khám; lần khám đầu vẫn tại phòng khám.'),
          pt('req', 'Doctors need the full patient history from the HIS visible during the video call.', 'Bác sĩ cần xem đầy đủ lịch sử bệnh nhân từ HIS trong lúc khám video.'),
          pt('constraint', 'Prescriptions must be signed by the doctor; a paper fallback is required until the legal scope is clear.', 'Đơn thuốc phải do bác sĩ ký; cần phương án giấy dự phòng cho đến khi rõ phạm vi pháp lý.'),
        ] },
      { id: 'm1', date: '2026-10-28', type: 'kickoff', dur: 52, where: 'VietHealth HQ, District 3', roles: ['sponsor', 'cmo', 'clinicops', 'kms'], title: L('Kickoff', 'Khởi động dự án'),
        files: [{ k: 'transcript', n: 'Kickoff transcript.vtt' }, { k: 'notes', n: 'Meeting notes – Kickoff 2026-10-28', link: 'meeting-notes' }],
        pts: [
          pt('decision', 'Build a telemedicine platform for 12 clinics: booking, video visits, e-prescription and payments.', 'Xây nền tảng khám từ xa cho 12 phòng khám: đặt lịch, khám video, đơn thuốc điện tử và thanh toán.'),
          pt('constraint', 'Patient data must stay in Vietnam and comply with Decree 13/2023 on personal data protection.', 'Dữ liệu bệnh nhân phải lưu tại Việt Nam và tuân thủ Nghị định 13/2023 về bảo vệ dữ liệu cá nhân.'),
          pt('decision', 'Integrate with the existing HIS for patient records.', 'Tích hợp với HIS hiện có để lấy hồ sơ bệnh nhân.'),
          pt('pain', '30% of chronic-care patients skip follow-up visits.', '30% bệnh nhân mạn tính bỏ lỡ lịch tái khám.'),
        ] },
    ],
    x: {
      m3: {
        pts: [
          pt('constraint', 'Patient records must be stored in Vietnam and every access must be logged (Decree 13/2023).', 'Hồ sơ bệnh nhân phải lưu tại Việt Nam và mọi truy cập phải được ghi log (Nghị định 13/2023).'),
          pt('req', 'Role-based access with MFA for doctors and clinic staff.', 'Phân quyền theo vai trò kèm MFA cho bác sĩ và nhân viên phòng khám.'),
          pt('decision', 'A security review of the video provider is required before contract signing.', 'Cần rà soát bảo mật nhà cung cấp video trước khi ký hợp đồng.'),
          pt('action', 'IT security lead sends the hosting policy and the pen-test checklist.', 'Trưởng bảo mật CNTT gửi chính sách lưu trữ và checklist pen-test.'),
        ],
        sugg: [
          { q: L('Is a penetration test by an approved third party required before go-live?', 'Có bắt buộc pen-test bởi bên thứ ba được chấp thuận trước khi go-live không?'), blocking: false, req: 'NFR-04' },
          { q: L('Will staff sign in through the clinic directory or a new identity provider?', 'Nhân viên đăng nhập qua danh bạ của phòng khám hay nhà cung cấp định danh mới?'), blocking: false, req: 'NFR-02' },
        ],
        cand: L('Candidate: all access to medical records is logged and exportable for audits (extends NFR-04).', 'Ứng viên: mọi truy cập hồ sơ y tế được ghi log và xuất được cho kiểm toán (mở rộng NFR-04).'),
      },
    },
    genQ: [],
    reqs: mkReqs(22, 9, 17, 10), cov: { src: 28, est: 0, scopeFR: 14 },
    nfrs: [
      { id: 'NFR-01', cat: L('Privacy', 'Quyền riêng tư'), tx: L('Patient data stored only in Vietnam-region infrastructure', 'Dữ liệu bệnh nhân chỉ lưu trên hạ tầng tại Việt Nam'), tgt: '100%' },
      { id: 'NFR-02', cat: L('Availability', 'Tính sẵn sàng'), tx: L('Video consultation uptime during clinic hours', 'Uptime dịch vụ khám video trong giờ làm việc'), tgt: '99.5%' },
      { id: 'NFR-03', cat: L('Performance', 'Hiệu năng'), tx: L('p95 time to join a video consultation', 'Thời gian vào phòng khám video p95'), tgt: '< 5 s' },
      { id: 'NFR-04', cat: L('Auditability', 'Khả năng kiểm toán'), tx: L('Access to medical records logged and retained', 'Truy cập hồ sơ y tế được ghi log và lưu trữ'), tgt: '10 years' },
    ],
    q: [
      { id: 'Q-01', src: 'm1', st: 'answered', blocking: false, req: 'FR-01', q: L('Which clinics are part of release 1?', 'Những phòng khám nào thuộc release 1?'), a: L('12 clinics in Ho Chi Minh City; Hanoi clinics follow later.', '12 phòng khám tại TP.HCM; các phòng khám Hà Nội sẽ theo sau.') },
      { id: 'Q-02', src: 'm1', st: 'answered', blocking: false, req: 'NFR-01', q: L('Which video providers are acceptable for compliance?', 'Nhà cung cấp video nào được chấp nhận về tuân thủ?'), a: L('Hosted in Vietnam or self-hosted. No providers that process media only abroad.', 'Đặt tại Việt Nam hoặc tự triển khai. Không dùng nhà cung cấp chỉ xử lý media ở nước ngoài.') },
      { id: 'Q-03', src: 'm2', st: 'open', blocking: true, blocks: 'scope', req: 'FR-14', q: L('Is e-prescription legally valid for chronic-disease refills under current Ministry of Health rules, and which drug categories are excluded?', 'Đơn thuốc điện tử có hợp lệ cho cấp lại thuốc bệnh mạn tính theo quy định hiện hành của Bộ Y tế không, và nhóm thuốc nào bị loại trừ?'), a: null },
      { id: 'Q-04', srcLabel: L('Current HIS integration spec.docx', 'Current HIS integration spec.docx'), st: 'open', blocking: true, blocks: 'scope', req: 'FR-09', q: L('Who owns the HIS integration, VietHealth IT or the HIS vendor, and is a write API available?', 'Ai chịu trách nhiệm tích hợp HIS, IT VietHealth hay nhà cung cấp HIS, và có API ghi dữ liệu không?'), a: null },
      { id: 'Q-05', src: 'm2', st: 'open', blocking: false, req: 'FR-05', q: L('Do doctors use their own devices, or will clinics provide tablets?', 'Bác sĩ dùng thiết bị cá nhân hay phòng khám cấp máy tính bảng?'), a: null },
      { id: 'Q-06', src: 'm2', st: 'open', blocking: false, req: 'FR-12', q: L('Should patients upload photos (for example skin conditions) before a consultation?', 'Bệnh nhân có được tải ảnh (ví dụ tình trạng da) trước buổi khám không?'), a: null },
      { id: 'Q-07', src: 'm1', st: 'open', blocking: false, req: 'FR-18', q: L('Which payment methods must be supported (bank card, e-wallets, QR)?', 'Cần hỗ trợ những phương thức thanh toán nào (thẻ ngân hàng, ví điện tử, QR)?'), a: null },
      { id: 'Q-08', src: 'm2', st: 'answered', blocking: false, req: 'FR-07', q: L('Can a nurse join a video consultation?', 'Điều dưỡng có được tham gia buổi khám video không?'), a: L('Yes, as a second participant with view-only access to the record.', 'Có, với vai trò người tham gia thứ hai và chỉ được xem hồ sơ.') },
      { id: 'Q-09', src: 'm1', st: 'assumption', blocking: false, req: 'NFR-02', q: L('How many consultations per day are expected at launch?', 'Dự kiến bao nhiêu ca khám mỗi ngày khi ra mắt?'), a: L('Assume 250 per day across 12 clinics, peaking at 40 concurrent calls.', 'Giả định 250 ca mỗi ngày trên 12 phòng khám, cao điểm 40 cuộc gọi đồng thời.') },
    ],
    sc: {
      und: [
        { id: 'u1', tx: L('E-prescription issued and signed inside the platform', 'Đơn thuốc điện tử được kê và ký ngay trên nền tảng'), req: ['FR-14', 'FR-15'], blockedBy: 'Q-03' },
        { id: 'u2', tx: L('Two-way HIS integration (write visit notes back to the HIS)', 'Tích hợp HIS hai chiều (ghi lại ghi chú khám vào HIS)'), req: ['FR-09', 'FR-10'], blockedBy: 'Q-04' },
        { id: 'u3', tx: L('Photo upload before a consultation', 'Tải ảnh trước buổi khám'), req: ['FR-12'], blockedBy: 'Q-06' },
      ],
      in: [
        { id: 's1', tx: L('Patient registration and clinic selection', 'Đăng ký bệnh nhân và chọn phòng khám'), req: ['FR-01', 'FR-02'] },
        { id: 's2', tx: L('Appointment booking with reminders', 'Đặt lịch khám kèm nhắc lịch'), req: ['FR-03', 'FR-04', 'FR-05'] },
        { id: 's3', tx: L('One-to-one video consultation for follow-up visits', 'Khám video 1-1 cho tái khám'), req: ['FR-06', 'FR-07', 'FR-08'] },
        { id: 's4', tx: L('Read-only patient history for doctors', 'Xem lịch sử bệnh nhân (chỉ đọc) cho bác sĩ'), req: ['FR-11'] },
      ],
      later: [
        { id: 's5', tx: L('Wearable device data import', 'Nhập dữ liệu từ thiết bị đeo'), req: [] },
        { id: 's6', tx: L('English-language patient interface', 'Giao diện bệnh nhân tiếng Anh'), req: [] },
      ],
      out: [
        { id: 's7', tx: L('Insurance claim processing', 'Xử lý bồi thường bảo hiểm'), req: [] },
        { id: 's8', tx: L('Pharmacy delivery logistics', 'Logistics giao thuốc'), req: [] },
      ],
    },
    asm: [
      { id: 'A-01', tx: L('Every consultation room has at least 10 Mbps of stable internet.', 'Mỗi phòng khám có internet ổn định tối thiểu 10 Mbps.'), ok: true },
      { id: 'A-02', tx: L('Doctors use the web app on clinic PCs; no native mobile app in release 1.', 'Bác sĩ dùng ứng dụng web trên máy tính phòng khám; release 1 không có app mobile native.'), ok: false },
      { id: 'A-03', tx: L('The HIS vendor exposes a read API for patient records.', 'Nhà cung cấp HIS mở API đọc hồ sơ bệnh nhân.'), ok: true },
    ],
    risk: [
      { id: 'R-01', sev: 'high', tx: L('The legal scope of e-prescription is unconfirmed (Q-03) and may remove a Must feature.', 'Phạm vi pháp lý của đơn thuốc điện tử chưa xác nhận (Q-03) và có thể loại bỏ một tính năng Must.'), mit: L('Escalate to client legal; design prescriptions as an optional module.', 'Chuyển cho pháp chế phía khách hàng; thiết kế đơn thuốc như module tuỳ chọn.') },
      { id: 'R-02', sev: 'high', tx: L('HIS integration ownership is unclear (Q-04); vendor lead time is unknown.', 'Trách nhiệm tích hợp HIS chưa rõ (Q-04); thời gian phản hồi của nhà cung cấp chưa biết.'), mit: L('Agree an owner and a vendor SLA before freezing scope.', 'Thống nhất đầu mối và SLA với nhà cung cấp trước khi chốt phạm vi.') },
      { id: 'R-03', sev: 'med', tx: L('Video quality may drop on weak clinic networks.', 'Chất lượng video có thể giảm trên mạng yếu tại phòng khám.'), mit: L('Adaptive bitrate and an audio-only fallback.', 'Bitrate thích ứng và chế độ chỉ âm thanh dự phòng.') },
    ],
    cr: { title: L('', '') },
    ai: {
      gaps: L('<p>I compared BRD v1 with the meeting notes and found <b>3 gaps</b>:</p><ul><li><b>FR-14</b> e-prescription has no legal basis yet (Q-03 is blocking).</li><li><b>FR-09</b> HIS write-back: owner and API are unknown (Q-04 is blocking).</li><li><b>NFR-04</b> audit retention is not confirmed for video recordings.</li></ul><p>Want me to prepare the two blocking questions for the next client call?</p>', '<p>Mình đã đối chiếu BRD v1 với biên bản họp và thấy <b>3 lỗ hổng</b>:</p><ul><li><b>FR-14</b> đơn thuốc điện tử chưa có cơ sở pháp lý (Q-03 đang chặn).</li><li><b>FR-09</b> ghi ngược vào HIS: chưa rõ đầu mối và API (Q-04 đang chặn).</li><li><b>NFR-04</b> thời gian lưu log chưa xác nhận cho bản ghi video.</li></ul><p>Bạn muốn mình chuẩn bị hai câu hỏi chặn cho buổi họp khách hàng tới không?</p>'),
      questions: L('<p>Draft agenda for the next VietHealth call:</p><ol><li>Ministry of Health position on e-prescription for chronic refills, and excluded drug categories (Q-03).</li><li>HIS integration: who owns it, which API, which timeline (Q-04).</li><li>Payment methods for consultations (Q-07).</li><li>Doctor devices: own or clinic tablets (Q-05).</li></ol>', '<p>Gợi ý chương trình cho buổi họp VietHealth tới:</p><ol><li>Quan điểm của Bộ Y tế về đơn thuốc điện tử khi cấp lại thuốc mạn tính và các nhóm thuốc loại trừ (Q-03).</li><li>Tích hợp HIS: ai chịu trách nhiệm, API nào, tiến độ ra sao (Q-04).</li><li>Phương thức thanh toán cho ca khám (Q-07).</li><li>Thiết bị của bác sĩ: cá nhân hay máy tính bảng phòng khám (Q-05).</li></ol>'),
      summ: L('<p><b>IT security session 18 Nov — summary</b></p><ul><li>Records stay in Vietnam; every access is logged.</li><li>MFA for doctors and clinic staff.</li><li>Security review of the video provider before signing.</li></ul><p>Insights are not extracted yet, so this is a first read of the notes.</p>', '<p><b>Buổi bảo mật CNTT 18/11 — tóm tắt</b></p><ul><li>Hồ sơ lưu tại Việt Nam; mọi truy cập đều được ghi log.</li><li>MFA cho bác sĩ và nhân viên phòng khám.</li><li>Rà soát bảo mật nhà cung cấp video trước khi ký.</li></ul><p>Insight chưa được trích xuất nên đây chỉ là lần đọc đầu tiên của biên bản.</p>'),
    },
  };

  const PLAN = {
    'saigon-tms': { ms: [], est: null },
    'viethealth': {
      ms: [
        { id: 'M1', st: 'draft', date: '2027-01-29', sp: '1–2', h: 820, name: L('Platform & HIS integration spike', 'Nền tảng & thử nghiệm tích hợp HIS'), d: L('Vietnam-region infrastructure, identity and a read-only link to the current HIS.', 'Hạ tầng tại Việt Nam, định danh và kết nối chỉ-đọc tới HIS hiện có.'), del: [L('Infrastructure in VN region', 'Hạ tầng vùng VN'), L('HIS read adapter', 'Adapter đọc HIS')], acc: L('A test patient record is read from the HIS staging system with an audit entry.', 'Đọc được hồ sơ bệnh nhân thử từ HIS staging và có ghi nhật ký truy cập.') },
        { id: 'M2', st: 'draft', date: '2027-03-26', sp: '3–5', h: 1400, name: L('Video consultation pilot in 2 clinics', 'Thí điểm khám từ xa tại 2 phòng khám'), d: L('Booking, video consultation and e-prescription for two pilot clinics.', 'Đặt lịch, khám qua video và kê đơn điện tử cho hai phòng khám thí điểm.'), del: [L('Patient booking app', 'App đặt lịch cho bệnh nhân'), L('Video consultation', 'Khám qua video'), L('E-prescription', 'Kê đơn điện tử')], acc: L('50 real consultations completed in the pilot with p95 join time under 5 s.', '50 ca khám thật hoàn tất trong thí điểm với thời gian vào phòng p95 dưới 5 giây.') },
        { id: 'M3', st: 'draft', date: '2027-05-14', sp: '6', h: 780, name: L('Rollout to all clinics', 'Triển khai tới mọi phòng khám'), d: L('Hardening, security review and rollout to the remaining clinics.', 'Hoàn thiện, rà soát bảo mật và triển khai tới các phòng khám còn lại.'), del: [L('Security & privacy review', 'Rà soát bảo mật & quyền riêng tư'), L('Clinic rollout kit', 'Bộ tài liệu triển khai phòng khám')], acc: L('IT security sign-off and all clinics live for one week without P1 incidents.', 'IT security ký duyệt và mọi phòng khám chạy một tuần không có sự cố P1.') },
      ],
      est: { rom: true, low: 2600, likely: 3000, high: 3600, team: 6, sprints: 6, wk: 2, model: L('To be agreed', 'Chưa thống nhất'),
        areas: [[L('Video consultation & e-prescription', 'Khám qua video & kê đơn điện tử'), 900], [L('Booking & patient app', 'Đặt lịch & app bệnh nhân'), 700], [L('HIS integration', 'Tích hợp HIS'), 650], [L('Security, privacy & audit', 'Bảo mật, quyền riêng tư & kiểm toán'), 400], [L('QA & PM', 'QA & PM'), 350]],
        team: [RL('tl', 1), RL('eng', 3), RL('qa', 1), RL('po', 1)],
        asm: [L('Patient data stays on Vietnam-region infrastructure (NFR-01).', 'Dữ liệu bệnh nhân nằm trên hạ tầng tại Việt Nam (NFR-01).'), L('The HIS vendor provides a staging environment before sprint 1.', 'Nhà cung cấp HIS cung cấp môi trường staging trước sprint 1.'), L('Range widens until the blocking questions on HIS write-back are answered.', 'Khoảng ước tính còn rộng cho đến khi các câu hỏi chặn về ghi ngược HIS được trả lời.')] },
    },
  };

  const DOCS = {
    'saigon-tms': [
      { n: 'RFP – Transport Management System.pdf', k: 'rfp', date: '2026-11-17', from: 'opsdir', an: false, x: {
        sum: L('RFP for a TMS covering dispatch, live tracking, proof of delivery and ERP integration. Go-live is requested before Tet 2027.', 'RFP cho hệ thống TMS gồm điều phối, theo dõi trực tiếp, chứng từ giao nhận và tích hợp ERP. Yêu cầu go-live trước Tết 2027.'),
        f: [
          fd_('req', 'Live GPS tracking of every truck, with the ETA shared with customers.', 'Theo dõi GPS trực tiếp mọi xe, chia sẻ ETA cho khách hàng.'),
          fd_('constraint', 'Go-live before the Tet holiday (early February 2027).', 'Go-live trước Tết (đầu tháng 2/2027).'),
          fd_('constraint', 'Fleet of 180 trucks across 4 depots.', 'Đội xe 180 xe tại 4 kho.', { cf: { tx: L('Intro call: about 140 trucks across 3 depots.', 'Cuộc gọi giới thiệu: khoảng 140 xe tại 3 kho.'), qn: L('Should we size for 140 trucks in 3 depots (intro call) or 180 trucks in 4 depots (RFP)?', 'Nên định cỡ cho 140 xe tại 3 kho (cuộc gọi giới thiệu) hay 180 xe tại 4 kho (RFP)?'), blocking: true, blocks: 'scope' } }),
          fd_('system', 'Orders and invoices come from SAP Business One.', 'Đơn hàng và hoá đơn đến từ SAP Business One.'),
          fd_('stake', 'Finance approves carrier invoices but did not join the intro call.', 'Phòng Tài chính duyệt hoá đơn nhà vận tải nhưng không tham dự cuộc gọi giới thiệu.'),
        ] } },
      { n: 'Current dispatch process.xlsx', k: 'data', date: '2026-11-18', from: 'dispatch', an: false, x: {
        sum: L('October dispatch log: about 1,150 trips per day, trucks assigned by hand per depot.', 'Nhật ký điều phối tháng 10: khoảng 1.150 chuyến mỗi ngày, xe được giao thủ công theo từng kho.'),
        f: [
          fd_('pain', '22% of return trips run empty.', '22% chuyến về chạy rỗng.'),
          fd_('constraint', 'Peak of 1,600 trips per day in the week before Tet.', 'Cao điểm 1.600 chuyến mỗi ngày vào tuần trước Tết.'),
          fd_('rule', 'Trucks over 10 tonnes cannot enter inner districts between 06:00 and 21:00.', 'Xe trên 10 tấn không được vào nội thành từ 06:00 đến 21:00.'),
          fd_('term', '"Chuyến ghép" — one trip that combines orders from several customers.', '"Chuyến ghép" — một chuyến gộp đơn hàng của nhiều khách hàng.'),
        ] } },
    ],
    'viethealth': [
      { n: 'Drug formulary 2026.xlsx', k: 'data', date: '2026-11-21', from: 'cmo', an: false, x: {
        sum: L('Approved drug list with 1,240 items; 46 are flagged as controlled substances.', 'Danh mục thuốc được duyệt gồm 1.240 mục; 46 mục được đánh dấu là thuốc kiểm soát đặc biệt.'),
        f: [
          fd_('rule', '46 controlled drugs require an in-person prescription.', '46 thuốc kiểm soát đặc biệt bắt buộc kê đơn trực tiếp.', { cf: { tx: L('Clinical workshop assumed e-prescription for every chronic-disease refill.', 'Workshop lâm sàng giả định kê đơn điện tử cho mọi lần tái kê thuốc bệnh mạn tính.'), q: 'Q-03' } }),
          fd_('req', 'An e-prescription is checked against the formulary before the doctor signs it.', 'Đơn thuốc điện tử được đối chiếu với danh mục thuốc trước khi bác sĩ ký.'),
          fd_('term', '"Thuốc kê đơn" (prescription-only) and "thuốc không kê đơn" (over the counter).', '"Thuốc kê đơn" và "thuốc không kê đơn" (OTC).'),
        ] } },
      { n: 'Current HIS integration spec.docx', k: 'spec', date: '2026-11-14', from: 'itsec', an: true,
        sum: L('HIS vendor API: read endpoints for patient records; write endpoints are listed as "planned".', 'API của nhà cung cấp HIS: có endpoint đọc hồ sơ bệnh nhân; endpoint ghi được ghi là "dự kiến".'),
        f: [
          fd_('system', 'HIS read API for patient records and visit history (REST, OAuth2).', 'API đọc HIS cho hồ sơ bệnh nhân và lịch sử khám (REST, OAuth2).'),
          fd_('system', 'The write API for visit notes is "planned for HIS v8".', 'API ghi ghi chú khám "dự kiến có ở HIS v8".', { cf: { tx: L('Clinical workshop expects visit notes to be written back to the HIS.', 'Workshop lâm sàng mong muốn ghi chú khám được ghi ngược vào HIS.'), q: 'Q-04' } }),
          fd_('constraint', 'API calls are limited to 20 requests per second per clinic.', 'Giới hạn 20 request mỗi giây cho mỗi phòng khám.', { ok: false }),
        ] },
      { n: 'Patient journey map.png', k: 'image', date: '2026-11-04', from: 'cmo', an: true,
        sum: L('Patient journey from booking to follow-up, with six pain points marked by the clinical team.', 'Hành trình bệnh nhân từ đặt lịch đến tái khám, với sáu điểm đau do đội lâm sàng đánh dấu.'),
        f: [
          fd_('pain', 'Patients wait 45 minutes on average for a 10-minute follow-up.', 'Bệnh nhân chờ trung bình 45 phút cho một lần tái khám 10 phút.'),
          fd_('req', 'Patients get a reminder and a join link 15 minutes before the consultation.', 'Bệnh nhân nhận nhắc lịch và link vào phòng 15 phút trước buổi khám.'),
        ] },
      { n: 'Clinic operations overview.pdf', k: 'process', date: '2026-10-29', from: 'clinicops', an: true,
        sum: L('Operating model of the clinic network: opening hours, staff roles and visit volumes per clinic.', 'Mô hình vận hành chuỗi phòng khám: giờ mở cửa, vai trò nhân sự và lượt khám theo từng phòng khám.'),
        f: [
          fd_('constraint', '18 clinics: 12 in Ho Chi Minh City and 6 in Hanoi.', '18 phòng khám: 12 tại TP.HCM và 6 tại Hà Nội.', { cf: { tx: L('Kickoff limited release 1 to the 12 Ho Chi Minh City clinics.', 'Buổi khởi động giới hạn release 1 ở 12 phòng khám TP.HCM.'), q: 'Q-01' } }),
          fd_('pain', 'Follow-up visits are 40% of all visits and mostly need no physical examination.', 'Tái khám chiếm 40% lượt khám và phần lớn không cần khám trực tiếp.'),
          fd_('stake', 'Each clinic has a head nurse who manages the daily schedule.', 'Mỗi phòng khám có điều dưỡng trưởng quản lý lịch hằng ngày.'),
        ] },
    ],
  };

  return { datasets: DS, plans: PLAN, docs: DOCS, blankArtifact: NS };
})();
