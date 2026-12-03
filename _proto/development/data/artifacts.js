(function () {
  const S = (h, ...items) => [h, ...items];

  const linkedFeatures = (pid, raw) => {
    const set = (PC.data.features || {})[pid];
    const extra = raw.featureIds || [];
    return set ? set.items.filter(f => f.art === raw.title || extra.includes(f.id)).map(f => [f.id, f.title]) : [];
  };

  const withFeatures = (pid, items) => items.map(raw => Object.defineProperty(raw, 'tasks', { enumerable: true, get: () => linkedFeatures(pid, raw) }));

  const adrDoc = (status, date, context, decision, alternatives, consequences) => ({
    lead: '**Status:** ' + status + ' · **Date:** ' + date + ' · **Deciders:** You, Claude Code',
    sections: [S('Context', context), S('Decision', decision), S('Alternatives considered', ...alternatives), S('Consequences', ...consequences)],
  });

  const BRD_V3 = `# Business Requirements Document
**Lotus Pay — Merchant Portal** · Client: Lotus Financial Group · Version 3.0 · Status: Approved

> [!NOTE] Baseline agreed in the SOW signed on 29 Aug 2026. Changes after sign-off follow the change-request process (CR-01, CR-02).

## 1. Executive summary
Lotus Financial Group wants a self-service portal so that merchants can onboard, upload KYC documents and reconcile settlements in order to reduce average onboarding time from 9 days to 2 days. The portal replaces the current email-and-spreadsheet process handled by 14 operations staff.
Release 1 targets 1,200 existing merchants and must be live before the January 2027 peak season. The solution should be very easy to use for non-technical merchant owners.

## 2. Business objectives
- Cut merchant onboarding time from 9 days to 2 days (BO-1)
- Reduce manual settlement reconciliation effort by 60% (BO-2)
- Meet State Bank e-KYC requirements for remote merchant identification (BO-3)
- Give finance operations a real-time view of payouts and disputes (BO-4)

## 3. Stakeholders
| Role | Party | Responsibility |
|---|---|---|
| Executive sponsor | Lotus Financial Group | Budget and SOW sign-off |
| Product owner | You (KMS) | Backlog and priorities |
| Finance operations lead | Lotus Finance Operations | Settlement rules and UAT |
| Compliance officer | Lotus Compliance | KYC and audit requirements |

## 4. Functional requirements
| ID | Requirement | Priority | Source |
|---|---|---|---|
| BRD-FR-01 | Merchants can self-register with business license and tax ID | Must | Kickoff §2 |
| BRD-FR-02 | The system should be able to verify the business license against the national registry | Must | RFP §4.1 |
| BRD-FR-03 | Merchants upload KYC documents (ID, license, bank letter) as PDF or JPG up to 10 MB each | Must | e-KYC circular |
| BRD-FR-04 | Operations staff review KYC submissions with approve, reject and request-info actions | Must | Kickoff §3 |
| BRD-FR-05 | Merchants view settlement statements by day, week and month | Must | Finance interview |
| BRD-FR-06 | Merchants export settlement reports to CSV and XLSX | Should | Finance interview |
| BRD-FR-07 | Webhook notifications for payout and dispute events with automatic retry | Should | RFP §6 |
| BRD-FR-08 | Role-based access for owner, finance and developer roles | Must | RFP §5 |
| BRD-FR-09 | Merchants download an audit log of KYC decisions (added by CR-02) | Could | CR-02 |

## 5. Non-functional requirements
| ID | Category | Requirement | Target |
|---|---|---|---|
| NFR-01 | Security | All PII is encrypted at rest (AES-256) and in transit (TLS 1.3) | 100% |
| NFR-02 | Availability | 99.9% monthly uptime for merchant-facing APIs, excluding planned maintenance | 99.9% |
| NFR-03 | Performance | p95 API latency stays below 400 ms at 500 concurrent merchants | < 400 ms |
| NFR-04 | Auditability | Every KYC decision is retained for 7 years with actor and timestamp | 7 years |
| NFR-05 | Localization | Vietnamese and English user interface | 2 languages |

## 6. Assumptions & constraints
- Lotus Identity (Keycloak) is the only identity provider.
- The VNPT eKYC sandbox is available from 1 Oct 2026.
- Client UAT is completed within 3 working days per release batch.

> [!WARNING] The e-KYC provider caps sandbox calls at 100 per minute, which affects automated e2e testing. Tracked as risk R-01.

## 7. Out of scope
- Native mobile applications
- Multi-currency settlement
- Merchant lending products

## 8. Acceptance & sign-off
Each Must requirement needs at least one passing e2e scenario and sign-off from the product owner. Approval of this document by Lotus Financial Group is recorded in the Statement of Work.
`;
  const BRD_BACK = [
    [
      ['Version 2.0', 'Version 1.0'],
      ['| Compliance officer | Lotus Compliance | KYC and audit requirements |\n', ''],
      ['| BRD-FR-06 | Merchants export settlement reports to CSV and XLSX | Should |', '| BRD-FR-06 | Merchants export settlement reports to CSV and XLSX | Could |'],
      ['- Give finance operations a real-time view of payouts and disputes (BO-4)\n', ''],
    ],
    [
      ['Version 3.0', 'Version 2.0'],
      ['| NFR-02 | Availability | 99.9% monthly uptime for merchant-facing APIs, excluding planned maintenance | 99.9% |', '| NFR-02 | Availability | The system should be highly available | 99.9% |'],
      ['| NFR-03 | Performance | p95 API latency stays below 400 ms at 500 concurrent merchants | < 400 ms |', '| NFR-03 | Performance | The portal should respond quickly | fast |'],
      ['| BRD-FR-09 | Merchants download an audit log of KYC decisions (added by CR-02) | Could | CR-02 |\n', ''],
    ],
  ];


  const LOTUS = [
    { id: 'brd', ph: 'initial', icon: 'file-text', st: 'approved', title: 'Business Requirements Doc', src: ['rfp', 'rec-kickoff', 'process-doc', 'ekyc-circular', 'interview-fin'], featureIds: ['LP-142', 'LP-151'],
      vers: [['AI', '2026-08-17', 'Generated from RFP and kickoff transcript'], ['ME', '2026-08-19', 'Added settlement requirements and stakeholder table'], ['AI', '2026-11-16', 'Tightened NFR-02/03, added BRD-FR-09 per CR-02']],
      latestMd: BRD_V3, earlierEdits: BRD_BACK,
      comments: [{ at: 'NFR-03', who: 'CX', t: 'Can we confirm the load profile with Lotus infra before we lock 500 concurrent merchants?' }, { at: 'BRD-FR-09', who: 'ME', t: 'Client confirmed this in the 10 Nov call. Priority stays Could for release 1.' }] },
    { id: 'scope', ph: 'initial', icon: 'target', st: 'approved', title: 'Scope Definition – Release 1', src: ['rfp', 'rec-kickoff'],
      vers: [['AI', '2026-08-21', 'Generated from BRD v2'], ['ME', '2026-08-22', 'Confirmed MoSCoW with the client']],
      doc: { lead: '**Release:** Release 1 (MVP) · **Linked:** BRD v3, SOW', sections: [
        S('Goal', 'Release 1 delivers merchant onboarding, KYC review, settlement statements and exports for 1,200 existing merchants.'),
        S('In scope (Must)', '- Self-registration and KYC document upload', '- Operations KYC review workflow', '- Settlement statements and CSV/XLSX export', '- Role-based access', '- Webhook notifications'),
        S('Release 1 boundary', 'The release ends when all Must requirements pass e2e and UAT is signed. Should and Could items move to release 2 unless capacity remains.'),
        S('Change control', '- Changes up to 10% of baseline effort are handled inside the agreed plan', '- Larger changes require a signed change request')] } },
    { id: 'estimation', ph: 'initial', icon: 'calculator', st: 'approved', title: 'Effort Estimation', src: ['volume-forecast'],
      vers: [['AI', '2026-08-25', 'Generated from scope definition'], ['CC', '2026-08-26', 'Adjusted QA effort after review']],
      doc: { lead: '**Total:** 2,140 hours · **Team:** 6 · **Duration:** 16 weeks to MVP', sections: [
        S('Effort by area', '| Area | Hours | Share |', '|---|---|---|', '| Merchant onboarding & KYC | 620 | 29% |', '| Settlement & reporting | 540 | 25% |', '| Platform, auth & infrastructure | 480 | 22% |', '| QA & e2e automation | 320 | 15% |', '| PM & documentation | 180 | 9% |', ''),
        S('Assumptions', '- Team of 6: 1 tech lead, 3 engineers, 1 QA, 1 product owner', '- Agents deliver up to 6 features in parallel under human review; a typical feature takes 2 to 3 days from design to merge', '- Client UAT within 3 working days')] } },
    { id: 'sow', ph: 'initial', icon: 'file-signature', st: 'approved', title: 'Statement of Work', src: ['rfp'],
      vers: [['AI', '2026-08-27', 'Generated from scope and estimation'], ['ME', '2026-08-29', 'Legal review applied; signed']],
      doc: { lead: '**Contract ref:** LFG-KMS-2026-014 · **Signed:** 29 Aug 2026', sections: [
        S('Parties', 'Lotus Financial Group (Client) and KMS Technology (Vendor).'),
        S('Deliverables', '- Merchant Portal Release 1 (web)', '- Source code, CI/CD and infrastructure as code', '- Technical and user documentation', '- Release notes per release'),
        S('Commercials', 'Time-and-materials with a not-to-exceed cap of 2,140 hours for Release 1.'),
        S('Signatures', '- Signed by Lotus Financial Group on 29 Aug 2026', '- Signed by KMS Technology on 29 Aug 2026')] } },
    { id: 'c4', ph: 'release', icon: 'network', st: 'approved', title: 'Solution Architecture (C4)', src: ['legacy-api', 'rfp', 'legacy-sdk'],
      vers: [['AI', '2026-09-03', 'Generated from BRD and tech constraints'], ['CC', '2026-09-04', 'Added worker container'], ['CC', '2026-09-05', 'Aligned with ADR-001..003']],
      doc: { lead: '**Level:** Context + Container · **Notation:** C4 model', sections: [
        S('System context', 'Merchants and operations staff use the portal. It integrates with Lotus Identity for sign-in, VNPT eKYC for identity verification and the core settlement ledger.', '```\n[Merchant] --> [Portal SPA] --> [API (NestJS)] --> [PostgreSQL]\n                                     |--> [Keycloak]\n                                     |--> [VNPT eKYC]\n```'),
        S('Containers', '- Portal SPA (Angular 19)', '- API (NestJS modular monolith)', '- Worker (settlement jobs and webhooks)', '- PostgreSQL 16 with transactional outbox', '- Keycloak (Lotus Identity)')] } },
    { id: 'adr-001', ph: 'release', icon: 'git-pull-request-arrow', st: 'approved', title: 'ADR-001 · Modular monolith', src: [], vers: [['CC', '2026-09-02', 'Accepted']],
      doc: adrDoc('Accepted', '2 Sep 2026', 'The MVP team has six people and one deployable target. Operational overhead of microservices would slow delivery.', 'Build a modular monolith with enforced module boundaries (Nx), extracting services only when a module needs independent scaling.', ['- Microservices from day one — rejected: operational cost', '- Single unstructured monolith — rejected: coupling risk'], ['- Faster delivery and simpler debugging', '- Module boundaries are checked in CI to keep extraction possible']) },
    { id: 'adr-002', ph: 'release', icon: 'git-pull-request-arrow', st: 'approved', title: 'ADR-002 · PostgreSQL + outbox', src: [], vers: [['CC', '2026-09-05', 'Accepted']],
      doc: adrDoc('Accepted', '5 Sep 2026', 'Settlement events must be published reliably without distributed transactions.', 'Use PostgreSQL 16 and a transactional outbox table consumed by the worker.', ['- Kafka as primary store — rejected: complexity', '- Dual writes — rejected: inconsistency risk'], ['- Exactly-once effect through idempotent consumers', '- Outbox lag must be monitored']) },
    { id: 'adr-003', ph: 'release', icon: 'git-pull-request-arrow', st: 'approved', title: 'ADR-003 · Angular + Nx monorepo', src: [], vers: [['ME', '2026-09-11', 'Accepted']],
      doc: adrDoc('Accepted', '11 Sep 2026', 'Front end and API share types and need consistent tooling and CI caching.', 'Use an Nx monorepo with Angular 19 for the portal and NestJS for the API, sharing a typed contracts library.', ['- Separate repositories — rejected: contract drift', '- React — rejected: team Angular expertise'], ['- Single toolchain and affected-only CI', '- Larger repo; needs code-owner rules']) },
    { id: 'adr-004', ph: 'release', icon: 'git-pull-request-arrow', st: 'approved', title: 'ADR-004 · OIDC via Keycloak', src: ['legacy-api'], vers: [['AI', '2026-09-17', 'Drafted from identity constraints'], ['ME', '2026-09-18', 'Accepted']],
      doc: adrDoc('Accepted', '18 Sep 2026', 'Lotus mandates single sign-on through its existing Keycloak realm for all merchant-facing apps.', 'Authenticate with OIDC authorization code + PKCE against Lotus Identity; map realm roles to portal roles.', ['- Custom auth — rejected: audit exposure', '- Social login — rejected: not allowed by compliance'], ['- No password storage in the portal', '- Dependency on Lotus Identity availability', '- Role mapping documented in the spec']) },
    { id: 'spec-kyc', ph: 'sdlc', icon: 'file-text', st: 'approved', title: 'Spec · KYC onboarding', src: ['ekyc-circular', 'process-doc', 'kyc-flow', 'portal-walkthrough', 'kyc-mail'],
      vers: [['AI', '2026-10-06', 'Generated from BRD FR-01..04'], ['ME', '2026-10-09', 'Added reject reasons'], ['AI', '2026-10-21', 'Updated for VNPT eKYC provider decision']],
      doc: { lead: '**Epic:** Merchant onboarding · **BRD:** FR-01, FR-02, FR-03, FR-04, FR-09 · **Features:** LP-142', sections: [
        S('Overview', 'Merchants submit identity and business documents; operations staff review and decide. Verification is delegated to the VNPT eKYC API.'),
        S('Acceptance criteria', '- Upload accepts PDF and JPG up to 10 MB and rejects other types with a clear message', '- Each submission shows status: submitted, in review, approved, rejected', '- Rejected submissions show the reason and allow re-upload', '- Every decision stores actor, timestamp and reason for 7 years')] } },
    { id: 'api-settlement', ph: 'sdlc', icon: 'file-code-2', st: 'approved', title: 'API · Settlement reports', src: ['volume-forecast', 'interview-fin', 'legacy-api', 'settlement-export'],
      vers: [['AI', '2026-10-27', 'Generated from BRD FR-05, FR-06'], ['ME', '2026-11-05', 'Added streaming export requirement']],
      doc: { lead: '**Base path:** /v1/settlements · **Auth:** OIDC bearer, role finance or owner · **Features:** LP-151', sections: [
        S('Endpoints', '| Method | Path | Purpose |', '|---|---|---|', '| GET | /v1/settlements | List statements by day, week or month |', '| GET | /v1/settlements/{id} | One statement with its lines |', '| POST | /v1/settlements/exports | Start a CSV or XLSX export |', '| GET | /v1/settlements/exports/{id} | Export status and download link |', ''),
        S('Export rules', '- Export streams rows and never loads the full statement in memory', '- Exports above 100,000 rows are delivered by e-mail link', '- Statements load in under 2 seconds for 10,000 rows')] } },
    { id: 'api-webhooks', ph: 'sdlc', icon: 'file-code-2', st: 'approved', title: 'API · Webhooks v2', src: ['webhook-sample', 'legacy-api'],
      vers: [['AI', '2026-10-30', 'Generated from the legacy webhook samples'], ['CX', '2026-11-12', 'Added retry schedule and signature header']],
      doc: { lead: '**Events:** payout.completed, payout.failed, dispute.opened, dispute.closed · **Features:** LP-160', sections: [
        S('Delivery', '- Each delivery is a POST with the header `X-Lotus-Delivery` so merchants can de-duplicate', '- Payloads are signed with HMAC-SHA256 in `X-Lotus-Signature`', '- A 2xx answer within 10 seconds counts as delivered'),
        S('Retries', '- Retry after 30 s, 2 min, 10 min, 1 h and 6 h with 20% jitter', '- After 5 failed attempts the delivery moves to the dead-letter table with the last response and error')] } },
    { id: 'api-refunds', ph: 'sdlc', icon: 'file-code-2', st: 'review', title: 'API · Refunds', src: ['acquirer-refund'],
      vers: [['AI', '2026-11-18', 'Generated from the acquirer refund API'], ['CC', '2026-11-22', 'Added partial refund rules and idempotency']],
      comments: [{ at: 'Idempotency', who: 'CC', t: 'The acquirer keeps idempotency keys for 24 hours only, so retries after that window create a second refund unless we store the key ourselves.' }],
      doc: { lead: '**Base path:** /v1/payments/{id}/refunds · **Auth:** OIDC bearer, role finance or owner · **Features:** LP-158', sections: [
        S('Endpoints', '| Method | Path | Purpose |', '|---|---|---|', '| POST | /v1/payments/{id}/refunds | Create a full or partial refund |', '| GET | /v1/payments/{id}/refunds | List refunds of a payment |', '| GET | /v1/refunds/{id} | Refund status |', ''),
        S('Rules', '- The sum of refunds never exceeds the captured amount', '- Every request needs an `Idempotency-Key`; the same key returns the first result', '- A refund goes through pending, succeeded or failed; failures keep the acquirer reason code'),
        S('Errors', '- 409 when the payment is not captured yet', '- 422 when the amount exceeds the refundable balance')] } },
    { id: 'api-public', ph: 'sdlc', icon: 'file-code-2', st: 'approved', title: 'API · Public API guidelines', src: ['legacy-api', 'pentest'],
      vers: [['AI', '2026-11-08', 'Generated from the pen-test findings and the legacy API reference'], ['ME', '2026-11-10', 'Fixed the limit tiers']],
      doc: { lead: '**Scope:** every endpoint under /v1 · **Features:** LP-155', sections: [
        S('Rate limits', '- 60 requests per minute for sandbox keys and 600 per minute for production keys', '- Limits are counted per API key and per endpoint group'),
        S('Responses', '- A throttled call returns 429 with a `Retry-After` header', '- Every response carries `X-RateLimit-Limit`, `X-RateLimit-Remaining` and `X-RateLimit-Reset`')] } },
    { id: 'adr-009', ph: 'sdlc', icon: 'git-pull-request-arrow', st: 'approved', title: 'ADR-009 · Audit trail', src: ['ekyc-circular', 'kyc-mail'],
      vers: [['CC', '2026-11-04', 'Drafted from the e-KYC retention rules'], ['ME', '2026-11-06', 'Accepted']],
      doc: adrDoc('Accepted', '6 Nov 2026', 'Compliance needs every KYC decision and merchant admin action kept for 7 years, and an auditor must be able to prove the log was not altered.', 'Write audit events to an append-only PostgreSQL table with a hash chain, partitioned by month, and export closed months to cold storage.', ['- Application logs only — rejected: no tamper evidence', '- A dedicated event store — rejected: another system to operate for a team of six'], ['- Tamper evidence with no new infrastructure', '- Writes are synchronous with the business transaction', '- Monthly partitions keep queries fast and archiving simple']) },
    { id: 'adr-011', ph: 'sdlc', icon: 'git-pull-request-arrow', st: 'review', title: 'ADR-011 · Secrets management', src: ['pentest'],
      vers: [['AI', '2026-11-22', 'Drafted from the pen-test findings'], ['CC', '2026-11-23', 'Added the key rotation procedure']],
      comments: [{ at: 'Decision', who: 'CC', t: 'API key rotation (LP-161) depends on this: merchants need an overlap window where old and new keys both work.' }],
      doc: adrDoc('Proposed — awaiting your approval', '23 Nov 2026', 'The pen test found long-lived API keys in environment files. Merchants also cannot rotate their own API keys.', 'Keep platform secrets in Azure Key Vault and issue merchant API keys as hashed values with an expiry; rotation creates a new key and keeps the old one valid for 72 hours.', ['- Keep secrets in the pipeline variables — rejected: broad access and no audit', '- HashiCorp Vault — rejected: another system to operate'], ['- Secrets leave the repository and the pipelines', '- Merchants can rotate keys without downtime', '- Key Vault outage blocks new deployments, not running services']) },
    { id: 'spec-admin-security', ph: 'sdlc', icon: 'shield-check', st: 'review', title: 'Spec · Admin security', src: ['pentest'],
      vers: [['AI', '2026-11-19', 'Generated from the pen-test report'], ['ME', '2026-11-21', 'Made TOTP mandatory for owners']],
      doc: { lead: '**Epic:** Platform security · **Features:** LP-163', sections: [
        S('Overview', 'Merchant admins sign in through Lotus Identity. This spec adds a second factor and session limits for the admin role.'),
        S('Acceptance criteria', '- Owners and admins enrol a TOTP authenticator at first sign-in', '- Ten recovery codes are shown once and stored hashed', '- Five wrong codes lock the account for 15 minutes', '- Every enrolment, reset and lock is written to the audit trail')] } },
    { id: 'ui-dashboard', ph: 'sdlc', icon: 'layout-dashboard', st: 'draft', title: 'UI spec · Dashboard', src: ['brand-deck', 'dashboard-mock'],
      vers: [['AI', '2026-11-20', 'Generated from the dashboard mockups']],
      doc: { lead: '**Screen:** Merchant dashboard · **Features:** LP-171', sections: [
        S('Layout', '- Revenue chart for the last 7, 30 and 90 days with a comparison to the previous period', '- Payout and refund tiles above the chart', '- A table of the ten latest transactions'),
        S('States', '- Empty state for merchants with no transactions yet', '- Chart skeleton while data loads, retry message on failure')] } },
    { id: 'spec-disputes', ph: 'sdlc', icon: 'file-text', st: 'draft', title: 'Spec · Disputes', src: ['dispute-rules'],
      vers: [['AI', '2026-11-19', 'Generated from the card network dispute rules']],
      doc: { lead: '**Epic:** Disputes · **Features:** LP-178', sections: [
        S('Overview', 'Merchants answer chargebacks inside the network deadline. The portal shows open disputes, collects evidence and submits it to the acquirer.'),
        S('Acceptance criteria', '- A dispute shows the reason code and a countdown to the response deadline', '- Merchants upload evidence files up to 10 MB each', '- Submitted evidence is read-only and written to the audit trail')] } },
  ];

  const MEKONG = [
    {
      id: 'meeting-notes', ph: 'initial', icon: 'mic', st: 'approved', title: 'Meeting notes – Kickoff 2026-07-21', src: ['kickoff-m4a', 'store-interview'], tasks: [],
      vers: [['AI', '2026-07-23', 'Generated from the kickoff recording'], ['ME', '2026-07-30', 'Added store operations interview and action owners']],
      doc: { lead: '**Date:** 21 Jul 2026 · **Location:** Mekong Retail HQ, Tan Binh · **Recorded:** 55 min', sections: [
        ['Key discussion points', '- Pain: online and in-store stock differ; 8% of online orders are cancelled for stock errors', '- Pain: store staff cannot see online reservations while serving walk-in customers', '- Constraint: phase 1 must go live before the mid-year sale 2027'],
        ['Decisions', '- Extend the existing platform instead of rebuilding it', '- 60 stores and the web shop are in scope for release 1'],
      ] },
    },
    {
      id: 'brd', ph: 'initial', icon: 'file-text', st: 'approved', title: 'BRD v2 · Ordering', src: ['rfp', 'arch-overview', 'pos-erp-spec', 'store-process', 'kickoff-m4a'], tasks: [],
      vers: [['AI', '2026-08-28', 'Generated from RFP and kickoff notes'], ['ME', '2026-09-12', 'Added ship-from-store and promotion requirements']],
      doc: { lead: '**Mekong Retail — Omnichannel** · Version 2.0 · Status: Approved', sections: [
        ['Objectives', '- Show one reliable stock figure across web, app and stores (BO-1)', '- Cut online order cancellations caused by stock errors from 8% to 2% (BO-2)', '- One customer profile and loyalty balance across all channels (BO-3)'],
        ['Key requirements', '| ID | Category | Requirement | Target |', '|---|---|---|---|', '| NFR-01 | Performance | p95 latency of the stock availability API | < 200 ms |', '| NFR-02 | Freshness | Stock change visible across all channels | < 60 s |', '| NFR-03 | Availability | Click-and-collect ordering uptime | 99.9% |', ''],
      ] },
    },
    {
      id: 'scope', ph: 'initial', icon: 'target', st: 'approved', title: 'Scope Definition – Release 1', src: ['rfp', 'store-process'], tasks: [],
      vers: [['AI', '2026-09-08', 'Generated from BRD v1'], ['ME', '2026-09-10', 'Confirmed MoSCoW with the client']],
      doc: { lead: '**Release:** Release 1 · **Linked:** BRD v2, SOW', sections: [
        ['In scope', '- Unified stock availability across web, app and stores', '- Click-and-collect with store pick lists', '- Order orchestration with ship-from-store', '- One customer profile and loyalty balance', '- POS integration for stock and loyalty', '- Promotion engine shared by web and POS'],
        ['Out of scope', '- Third-party marketplace integration (release 2)', '- POS hardware and ERP replacement'],
      ] },
    },
    {
      id: 'estimation', ph: 'initial', icon: 'calculator', st: 'approved', title: 'Effort Estimation', src: ['stock-sheet'], tasks: [],
      vers: [['AI', '2026-09-29', 'Generated from scope definition']],
      doc: { lead: '**Total:** 3,480 hours · **Team:** 8 · **Duration:** 24 weeks to MVP', sections: [
        ['Effort by area', '| Area | Hours | Share |', '|---|---|---|', '| Stock and event pipeline | 940 | 27% |', '| Click-and-collect and store apps | 820 | 24% |', '| Order orchestration | 720 | 21% |', '| POS and loyalty integration | 560 | 16% |', '| QA, performance and PM | 440 | 12% |', ''],
      ] },
    },
    {
      id: 'sow', ph: 'initial', icon: 'file-signature', st: 'approved', title: 'SOW · Omnichannel v1.0', src: ['rfp'], tasks: [],
      vers: [['AI', '2026-10-05', 'Generated from scope and estimation'], ['ME', '2026-10-10', 'Legal review applied; signed']],
      doc: { lead: '**Contract ref:** MR-KMS-2026-021 · **Signed:** 10 Oct 2026', sections: [
        ['Parties', 'Mekong Retail JSC (Client) and KMS Technology (Vendor).'],
        ['Commercials', 'Time-and-materials with a not-to-exceed cap of 3,480 hours for Release 1.'],
      ] },
    },
    {
      id: 'c4', ph: 'release', icon: 'network', st: 'approved', title: 'Architecture overview', src: ['arch-overview', 'pos-erp-spec'], tasks: [],
      vers: [['AI', '2026-10-14', 'Generated from the existing architecture overview'], ['ME', '2026-11-25', 'Updated for ADR-004 and ADR-005; approved']],
      doc: { lead: '**Level:** Context + Container · **Mode:** Brownfield extension of the existing platform', sections: [
        ['System context', 'Customers use the web shop and mobile app; store staff use tablets and the vendor POS. The new services wrap the existing order and inventory monolith.', '```\n[Web / App] --> [API gateway] --> [Order service (existing)] --> [PostgreSQL]\n[Store tablets] -----^        |--> [Stock service (new)] --> [Event bus]\n[POS (vendor)] <--- poll/decrement ---+\n```'],
        ['Containers', '- Order service (existing Spring Boot, wrapped by a strangler facade)', '- Stock service (new, event-sourced availability)', '- Event bus (Azure Service Bus, ADR-004)', '- Store pick-list app (React 18, offline-capable, ADR-005)'],
      ] },
    },
    {
      id: 'adr-001', ph: 'release', icon: 'git-pull-request-arrow', st: 'approved', title: 'ADR-001 · Strangler facade around the order service', src: [], tasks: [],
      vers: [['CC', '2026-10-13', 'Accepted']],
      adr: { n: 1, title: 'Strangler facade around the order service', date: '13 Oct 2026', status: 'Accepted',
        context: 'The existing Spring Boot order service works and carries business rules we do not want to rewrite.',
        decision: 'Add a facade in front of the order service and move capabilities behind it one at a time.',
        alternatives: ['- Rewrite the order service — rejected: schedule and risk', '- Leave it untouched — rejected: cannot expose stock events'],
        consequences: ['- Incremental delivery with no big-bang cut-over', '- Characterisation tests are needed before each move'] },
    },
    {
      id: 'adr-002', ph: 'release', icon: 'git-pull-request-arrow', st: 'approved', title: 'ADR-002 · Change-data-capture for stock events', src: ['arch-overview'], tasks: [],
      vers: [['CC', '2026-10-15', 'Accepted']],
      adr: { n: 2, title: 'Change-data-capture for stock events', date: '15 Oct 2026', status: 'Accepted',
        context: 'The POS offers no push events, and the nightly batch leaves stock up to 24 hours stale.',
        decision: 'Capture changes on the stock tables with logical replication and publish them as events.',
        alternatives: ['- Dual writes from the application — rejected: inconsistency risk', '- More frequent batches — rejected: still minutes of delay'],
        consequences: ['- Near-real-time stock without touching the POS', '- Replication lag must be monitored'] },
    },
    {
      id: 'adr-003', ph: 'release', icon: 'git-pull-request-arrow', st: 'approved', title: 'ADR-003 · Keep Azure DevOps and Azure Container Apps', src: [], tasks: [],
      vers: [['ME', '2026-10-17', 'Accepted']],
      adr: { n: 3, title: 'Keep Azure DevOps and Azure Container Apps', date: '17 Oct 2026', status: 'Accepted',
        context: 'The client already runs pipelines and hosting on Azure and has operations staff for it.',
        decision: 'Keep Azure DevOps pipelines and host new services on Azure Container Apps in Southeast Asia.',
        alternatives: ['- GitHub Actions — rejected: second toolchain for the client', '- AKS — rejected: operational overhead for 8 engineers'],
        consequences: ['- No new tooling for the client IT team', '- Region is fixed to Southeast Asia (data residency)'] },
    },
    { id: 'adr-004', ph: 'release', icon: 'git-pull-request-arrow', st: 'approved', title: 'ADR-004 · Event bus (Service Bus)', src: ['stock-sheet', 'arch-overview', 'pos-erp-spec', 'pos-collection'],
      vers: [['AI', '2026-11-20', 'Drafted from the stock sync requirements (NFR-02)'], ['CC', '2026-11-23', 'Added throughput comparison and operating cost estimate'], ['ME', '2026-11-24', 'Approved']],
      comments: [{ at: 'operating cost', who: 'CC', t: 'The cost model assumes 1.5M events per day at peak (Q-05). Kafka needs about about eight more operations hours per month.' }],
      adr: { n: 4, title: 'Event bus (Service Bus)', date: '24 Nov 2026', status: 'Accepted',
        context: 'Stock changes must reach every channel within 60 seconds (NFR-02). The stock service publishes about 1.5 million events per day at peak (3x normal at Black Friday). The client already runs on Azure and has no Kafka experience.',
        decision: 'Use Azure Service Bus (Premium tier) with topics per domain event. Revisit Kafka only if sustained throughput exceeds 10 million events per day.',
        alternatives: ['- Kafka on Confluent Cloud — rejected for now: roughly 2.3x the operating cost and about eight more operations hours per month', '- Self-hosted Kafka on AKS — rejected: operational overhead for a team of 8', '- Azure Event Hubs — rejected: weaker per-message ordering and dead-lettering'],
        consequences: ['- Managed service, no new operations skills for the client', '- Ordering guaranteed per session key (store id), which is enough for stock', '- Lock-in to Azure messaging; an outbox keeps producers portable', '- MR-108 publishes OrderPlaced to the bus as one of the first features'] } },
    { id: 'adr-005', ph: 'release', icon: 'git-pull-request-arrow', st: 'approved', title: 'ADR-005 · Offline mode for the pick-list tablet app', src: ['tablet-mock'],
      vers: [['CC', '2026-11-26', 'Accepted']],
      adr: { n: 5, title: 'Offline mode for the pick-list tablet app', date: '26 Nov 2026', status: 'Accepted',
        context: 'Store back rooms have weak Wi-Fi, and pickers must keep working when the connection drops for a few minutes.',
        decision: 'The tablet app keeps the open pick lists in IndexedDB and syncs picked quantities through a queue when the connection returns.',
        alternatives: ['- Online only — rejected: pickers stop work on every drop', '- A native app with its own database — rejected: a second codebase for the team'],
        consequences: ['- Pick lists stay usable offline', '- Conflicting edits are resolved by the server with the latest scan winning'] } },
    { id: 'api-catalogue', ph: 'sdlc', icon: 'file-code-2', st: 'approved', title: 'API · Catalogue', src: ['stock-schema', 'catalogue-sample'],
      vers: [['AI', '2026-11-27', 'Generated from the BRD and the catalogue export'], ['ME', '2026-11-29', 'Added filter and sort parameters']],
      doc: { lead: '**Base path:** /v1/catalogue · **Auth:** public read, no token · **Features:** MR-104, MR-105', sections: [
        ['Endpoints', '| Method | Path | Purpose |', '|---|---|---|', '| GET | /v1/products | Search and filter products with paging |', '| GET | /v1/products/{sku} | One product with variants and stock per channel |', '| GET | /v1/categories | Category tree |', ''],
        ['Search and filters', '- `q` matches name, brand and SKU; `category`, `brand`, `price_min`, `price_max` and `in_stock` narrow the result', '- `sort` accepts price, newest and popularity; the page size is capped at 48', '- p95 latency stays below 200 ms (NFR-01)'],
      ] } },
    { id: 'api-orders', ph: 'sdlc', icon: 'file-code-2', st: 'approved', title: 'API · Orders', src: ['pos-erp-spec', 'vnpay-guide'],
      vers: [['AI', '2026-11-27', 'Generated from the BRD ordering requirements'], ['ME', '2026-11-29', 'Added VNPay and COD payment methods']],
      doc: { lead: '**Base path:** /v1/carts and /v1/orders · **Auth:** customer token · **Features:** MR-106, MR-107, MR-108, MR-114', sections: [
        ['Endpoints', '| Method | Path | Purpose |', '|---|---|---|', '| POST | /v1/carts | Create a cart |', '| PUT | /v1/carts/{id}/items | Replace the cart items |', '| POST | /v1/orders | Place an order from a cart |', '| GET | /v1/orders/{id} | Order status |', ''],
        ['Rules', '- Checkout reserves stock before it calls the payment provider', '- Payment methods are VNPay and cash on delivery', '- Placing an order publishes OrderPlaced to the event bus (ADR-004)'],
      ] } },
    { id: 'ui-storefront', ph: 'sdlc', icon: 'layout-dashboard', st: 'review', title: 'UI spec · Storefront', src: ['storefront-mock'],
      vers: [['AI', '2026-11-28', 'Generated from the storefront redesign'], ['ME', '2026-11-30', 'Added the stock badge on cards']],
      doc: { lead: '**Screens:** product listing, product detail · **Features:** MR-105', sections: [
        ['Listing', '- Grid of product cards with image, price and a stock badge for the chosen store', '- Filters on the left on desktop and in a sheet on mobile'],
        ['Detail', '- Variant picker, price, stock per channel and an add-to-cart button', '- Related products below the fold'],
      ] } },
  ];

  PC.data.artifacts = {
    'lotus-pay': { selected: 'spec-kyc', items: withFeatures('lotus-pay', LOTUS) },
    'mekong': { selected: 'api-catalogue', items: withFeatures('mekong', MEKONG) },
  };
})();
