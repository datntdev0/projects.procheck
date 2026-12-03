(function () {
  const artifactOf = id => (((PC.data.artifacts || {})[PC.project().id] || {}).items || []).find(a => a.id === id);
  const registryArtifact = PC.srcArtifact;
  PC.srcArtifact = id => { const a = artifactOf(id); return a ? [a.icon, a.title] : registryArtifact(id); };

  const src = PC.srcItem;

  PC.data.sources = {
    'lotus-pay': [
      src('rfp', 'pdf', 'RFP – Lotus Merchant Portal.pdf', '2.4 MB', 38, '2026-08-12', ['brd', 'scope', 'sow', 'c4']),
      src('rec-kickoff', 'audio', 'Kickoff recording 2026-08-14.m4a', '46 MB', 48, '2026-08-14', ['brd', 'scope']),
      src('process-doc', 'doc', 'Current merchant onboarding process.docx', '312 KB', 9, '2026-08-13', ['brd', 'spec-kyc']),
      src('volume-forecast', 'sheet', 'Merchant volume forecast 2026.xlsx', '88 KB', 3, '2026-08-16', ['estimation', 'api-settlement']),
      src('ekyc-circular', 'pdf', 'State Bank e-KYC circular.pdf', '1.1 MB', 22, '2026-08-15', ['brd', 'spec-kyc', 'adr-009']),
      src('legacy-api', 'pdf', 'Legacy settlement API reference.pdf', '960 KB', 41, '2026-08-20', ['c4', 'adr-004', 'api-settlement', 'api-public']),
      src('interview-fin', 'audio', 'Finance Ops interview.m4a', '31 MB', 32, '2026-08-18', ['brd', 'api-settlement']),
      src('portal-walkthrough', 'video', 'Current portal walkthrough.mp4', '184 MB', 14, '2026-08-21', ['spec-kyc']),
      src('kyc-mail', 'email', 'RE: KYC record retention period.eml', '64 KB', 6, '2026-08-22', ['spec-kyc', 'adr-009']),
      src('brand-deck', 'slide', 'Lotus brand guidelines.pptx', '12.6 MB', 28, '2026-08-25', ['ui-dashboard']),
      src('wireframes', 'design', 'Merchant portal wireframes.fig', '38 MB', null, '2026-09-02', [], { status: 'stored' }),
      src('kyc-flow', 'diagram', 'KYC approval flow.drawio', '142 KB', 2, '2026-09-04', ['spec-kyc']),
      src('webhook-sample', 'json', 'Webhook payload samples.json', '18 KB', null, '2026-09-18', ['api-webhooks']),
      src('settlement-export', 'csv', 'Settlement export sample.csv', '2.1 MB', 18400, '2026-09-18', ['api-settlement']),
      src('legacy-sdk', 'archive', 'Legacy settlement SDK.zip', '7.4 MB', 126, '2026-09-20', ['c4']),
      src('acquirer-refund', 'pdf', 'Acquirer refund API v2.pdf', '1.6 MB', 27, '2026-11-10', ['api-refunds']),
      src('pentest', 'pdf', 'Penetration test report Q3 2026.pdf', '2.2 MB', 34, '2026-10-28', ['spec-admin-security', 'adr-011', 'api-public']),
      src('dispute-rules', 'doc', 'Card network dispute rules.docx', '540 KB', 16, '2026-11-12', ['spec-disputes']),
      src('dashboard-mock', 'design', 'Dashboard revenue mockups.fig', '24 MB', null, '2026-11-14', ['ui-dashboard'], { status: 'stored' }),
    ],
    'mekong': [
      src('rfp', 'pdf', 'RFP – Mekong Omnichannel.pdf', '2.9 MB', 34, '2026-07-15', ['brd', 'scope', 'sow']),
      src('arch-overview', 'pdf', 'Current architecture overview.pdf', '1.4 MB', 29, '2026-08-19', ['c4', 'adr-001', 'adr-004']),
      src('pos-erp-spec', 'doc', 'POS and ERP integration spec.docx', '780 KB', 18, '2026-08-20', ['brd', 'adr-004']),
      src('store-process', 'doc', 'Store operations process.docx', '420 KB', 11, '2026-08-05', ['brd', 'scope']),
      src('stock-sheet', 'sheet', 'Stock sync volumes 2026.xlsx', '96 KB', 3, '2026-08-21', ['adr-004', 'estimation']),
      src('kickoff-m4a', 'audio', 'Kickoff recording 2026-07-21.m4a', '52 MB', 55, '2026-07-21', ['meeting-notes', 'brd']),
      src('store-interview', 'audio', 'Store operations interview.m4a', '36 MB', 40, '2026-08-05', ['brd']),
      src('pos-collection', 'json', 'POS API collection.postman.json', '46 KB', null, '2026-10-02', ['adr-004']),
      src('stock-schema', 'code', 'stock_tables.sql', '12 KB', 340, '2026-10-03', ['adr-002', 'api-catalogue']),
      src('tablet-mock', 'design', 'Pick-list tablet mockups.fig', '22 MB', null, '2026-10-06', ['adr-005'], { status: 'stored' }),
      src('storefront-mock', 'design', 'Storefront redesign.fig', '31 MB', null, '2026-11-18', ['ui-storefront'], { status: 'stored' }),
      src('catalogue-sample', 'json', 'Catalogue export sample.json', '1.8 MB', null, '2026-11-20', ['api-catalogue']),
      src('vnpay-guide', 'pdf', 'VNPay integration guide.pdf', '1.2 MB', 36, '2026-11-24', ['api-orders']),
    ],
  };
})();
