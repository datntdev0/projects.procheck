(function () {
  PC.data.artifacts = {
    'red-river': { selected: null, items: [] },
    'mekong': { selected: 'adr-004', items: [
      {
        id: 'meeting-notes', ph: 'initial', icon: 'mic', st: 'approved', title: 'Meeting notes – Kickoff 2026-07-21', src: ['kickoff-m4a', 'store-interview'], tasks: [],
        vers: [['AI', '2026-07-23', 'Generated from the kickoff recording'], ['ME', '2026-07-30', 'Added store operations interview and action owners']],
        doc: { lead: '**Date:** 21 Jul 2026 · **Location:** Mekong Retail HQ, Tan Binh · **Recorded:** 55 min', sections: [
          ['Key discussion points', '- Pain: online and in-store stock differ; 8% of online orders are cancelled for stock errors', '- Pain: store staff cannot see online reservations while serving walk-in customers', '- Constraint: phase 1 must go live before the mid-year sale 2027'],
          ['Decisions', '- Extend the existing platform instead of rebuilding it', '- 60 stores and the web shop are in scope for release 1'],
        ] },
      },
      {
        id: 'discovery-report', ph: 'initial', icon: 'compass', st: 'approved', title: 'Discovery report', src: ['kickoff-m4a', 'store-interview', 'rfp', 'arch-overview', 'store-process'], tasks: [],
        vers: [['AI', '2026-07-31', 'Synthesised from the kickoff, the store interview, the RFP and the architecture overview'], ['ME', '2026-08-06', 'Grouped findings by channel']],
        doc: { lead: '**Mekong Retail — Omnichannel** · Based on 2 meetings and 3 client documents', sections: [
          ['1. Summary', 'Mekong Retail loses online orders because web and store stock differ. The platform is extended, not rebuilt, and release 1 covers 60 stores and the web shop before the mid-year sale 2027.'],
          ['2. Findings by theme', '**Pain points**', '- 8% of online orders are cancelled for stock errors *(F-01 · Kickoff)*', '- Store staff cannot see online reservations *(F-02 · Kickoff)*', '**Constraints**', '- Go-live before the mid-year sale 2027 *(F-03 · Kickoff)*', '- The POS sends stock to the ERP only every 15 minutes *(F-09 · Architecture overview.pdf)*'],
          ['3. Conflicts', '- The RFP asks for real-time stock; the POS batch interval is 15 minutes → Q-02, answered: under 60 seconds is accepted'],
          ['4. Requirement candidates', '- 11 findings read as requirements and feed the BRD.'],
        ] },
      },
      {
        id: 'brd', ph: 'initial', icon: 'file-text', st: 'approved', title: 'Business Requirements Doc', src: ['rfp', 'arch-overview', 'pos-erp-spec', 'store-process', 'kickoff-m4a'], tasks: [],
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
        doc: { lead: '**Total:** 3,480 hours · **Team:** 8 · **Duration:** 6 sprints to MVP', sections: [
          ['Effort by area', '| Area | Hours | Share |', '|---|---|---|', '| Stock and event pipeline | 940 | 27% |', '| Click-and-collect and store apps | 820 | 24% |', '| Order orchestration | 720 | 21% |', '| POS and loyalty integration | 560 | 16% |', '| QA, performance and PM | 440 | 12% |', ''],
        ] },
      },
      {
        id: 'sow', ph: 'initial', icon: 'file-signature', st: 'approved', title: 'Statement of Work', src: ['rfp'], tasks: [],
        vers: [['AI', '2026-10-05', 'Generated from scope and estimation'], ['ME', '2026-10-10', 'Legal review applied; signed']],
        doc: { lead: '**Contract ref:** MR-KMS-2026-021 · **Signed:** 10 Oct 2026', sections: [
          ['Parties', 'Mekong Retail JSC (Client) and KMS Technology (Vendor).'],
          ['Commercials', 'Time-and-materials with a not-to-exceed cap of 3,480 hours for Release 1.'],
        ] },
      },
      {
        id: 'c4', ph: 'release', icon: 'network', st: 'approved', title: 'Solution Architecture (C4)', src: ['arch-overview', 'pos-erp-spec'], tasks: [],
        vers: [['AI', '2026-10-14', 'Generated from the existing architecture overview'], ['CC', '2026-10-16', 'Added the stock event pipeline container'], ['ME', '2026-10-18', 'Approved']],
        doc: { lead: '**Level:** Context + Container · **Mode:** Brownfield extension of the existing platform', sections: [
          ['System context', 'Customers use the web shop and mobile app; store staff use tablets and the vendor POS. The new services wrap the existing order and inventory monolith.', '```\n[Web / App] --> [API gateway] --> [Order service (existing)] --> [PostgreSQL]\n[Store tablets] -----^        |--> [Stock service (new)] --> [Event bus]\n[POS (vendor)] <--- poll/decrement ---+\n```'],
          ['Containers', '- Order service (existing Spring Boot, wrapped by a strangler facade)', '- Stock service (new, event-sourced availability)', '- Event bus (decision pending: ADR-004)', '- Store pick-list app (React 18)'],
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
      {
        id: 'adr-004', ph: 'release', icon: 'git-pull-request-arrow', st: 'review', title: 'ADR-004 · Event bus: Azure Service Bus vs Kafka', src: ['stock-sheet', 'arch-overview', 'pos-erp-spec'], tasks: [],
        vers: [['AI', '2026-11-20', 'Drafted from the stock sync requirements (NFR-02)'], ['CC', '2026-11-23', 'Added throughput comparison and operating cost estimate']],
        comments: [{ at: 'operating cost', who: 'CC', t: 'The cost model assumes 1.5M events per day at peak (Q-05). Kafka needs about two more operations hours per sprint.' }],
        adr: { n: 4, title: 'Event bus: Azure Service Bus vs Kafka', date: '23 Nov 2026', status: 'Proposed — awaiting your approval',
          context: 'Stock changes must reach every channel within 60 seconds (NFR-02). The stock service publishes about 1.5 million events per day at peak (3x normal at Black Friday). The client already runs on Azure and has no Kafka experience.',
          decision: 'Use Azure Service Bus (Premium tier) with topics per domain event. Revisit Kafka only if sustained throughput exceeds 10 million events per day.',
          alternatives: ['- Kafka on Confluent Cloud — rejected for now: roughly 2.3x the operating cost and two more operations hours per sprint', '- Self-hosted Kafka on AKS — rejected: operational overhead for a team of 8', '- Azure Event Hubs — rejected: weaker per-message ordering and dead-lettering'],
          consequences: ['- Managed service, no new operations skills for the client', '- Ordering guaranteed per session key (store id), which is enough for stock', '- Lock-in to Azure messaging; an outbox keeps producers portable', '- The dev-container and CI/CD steps wait for this decision'] },
      },
      {
        id: 'tech-stack', ph: 'release', icon: 'layers', st: 'approved', title: 'Tech Stack Decision', src: [], tasks: [],
        vers: [['AI', '2026-10-19', 'Generated from ADR-001..003'], ['ME', '2026-10-20', 'Approved']],
        doc: { lead: '**Owner:** You · **Linked:** ADR-001, ADR-002, ADR-003', sections: [
          ['Stack summary', '| Layer | Choice | Why |', '|---|---|---|', '| Existing services | Java 21, Spring Boot | Already in production |', '| Store and web UI | React 18 | Existing front-end skills |', '| Data | PostgreSQL | Existing; supports logical replication |', '| Messaging | Azure Service Bus (pending ADR-004) | Managed, fits Azure estate |', '| Delivery | Azure DevOps, Azure Container Apps | Client standard |', ''],
        ] },
      },
      {
        id: 'repo-structure', ph: 'release', icon: 'folder-tree', st: 'approved', title: 'Repository Structure', src: [], tasks: [],
        vers: [['AI', '2026-10-21', 'Generated scaffolding plan for the existing repository'], ['CC', '2026-10-22', 'Approved after the structure step']],
        doc: { lead: '**Repository:** D:\\src\\mekong-omni · **Mode:** existing (brownfield), branch main', sections: [
          ['New modules', '```\nservices/\n  order/         existing Spring Boot (unchanged)\n  stock/         new stock service\n  facade/        strangler facade\napps/\n  pickup-tablet/ React 18 store pick-list app\ninfra/           IaC for Container Apps\n```'],
          ['Conventions', '- Trunk-based development with short-lived branches', '- Agents work in git worktrees under .procheck\\worktrees'],
        ] },
      },
    ] },
  };
})();
