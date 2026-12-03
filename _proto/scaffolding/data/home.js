PC.data.home = {
  attention: [
    { project: 'mekong', tone: 'warning', icon: 'git-pull-request-arrow', id: 'ADR-004', route: 'scaffolding/design', cta: 'home.att.approve', ago: ['hour', 2],
      title: { en: 'ADR-004 awaiting approval', vi: 'ADR-004 chờ duyệt' },
      meta: { en: 'Event bus: Azure Service Bus vs Kafka · agent waits on you', vi: 'Event bus: Azure Service Bus hay Kafka · agent đang chờ bạn' } },
    { project: 'red-river', tone: 'info', icon: 'folder-plus', id: 'REPO', route: 'scaffolding/plan', cta: 'home.att.setup', ago: ['hour', 1],
      title: { en: 'Scaffolding ready to start', vi: 'Sẵn sàng bắt đầu Scaffolding' },
      meta: { en: 'Initial skipped · 4 client documents · no repository yet', vi: 'Đã bỏ qua Khởi tạo · 4 tài liệu khách hàng · chưa có repository' } },
  ],
  last: {
    'red-river': { en: 'Started at Scaffolding · Initial skipped · no repository yet', vi: 'Bắt đầu từ Scaffolding · đã bỏ qua Khởi tạo · chưa có repository' },
    'mekong': { en: 'ADR-004 awaiting your approval · agent running CI/CD 60%', vi: 'ADR-004 chờ bạn duyệt · agent đang chạy CI/CD 60%' },
  },
};
