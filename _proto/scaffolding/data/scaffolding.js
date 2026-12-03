(function () {
  const sub = (id, d, owns, x) => Object.assign({ id, d, owns }, x || {});
  const task = (c, d, verify, subs, x) => Object.assign({ c, d, verify, subs, state: 'pending', sha: null }, x || {});
  const dod = (c, how, x) => Object.assign({ c, how, res: null }, x || {});
  const dec = (q, opts, pick, round) => ({ q, opts, pick, round });
  const group = (title, rows) => ({ title, rows });
  const svc = (name, d, tech) => ({ name, d, tech });
  const proj = (name, d, state) => ({ name, d, state });
  const JAVA = 'Java 21 · Spring Boot 3.3';

  PC.data.scaffolding = {
    'mekong': {
      lang: 'EN', stage: 'build', dir: '.procheck\\scaffolding',
      design: {
        ver: 'v2', state: 'approved', approvedOn: '2026-11-14',
        inputs: { artifacts: ['brd', 'scope', 'estimation', 'sow'], sources: [] },
        history: [['v1', '2026-11-12', 'Draft', 'Changes requested: add the storefront BFF to §3.2'], ['v2', '2026-11-14', 'Approved', '']],
        decisions: [
          dec('Architecture style', ['Keep the 4 deployables, modular inside', 'Split into more microservices'], 0, 1),
          dec('Existing code', ['Keep it in place and add around it', 'Move it into a new layout'], 0, 1),
          dec('Event bus', ['Azure Service Bus', 'Kafka'], 0, 1),
          dec('Infrastructure as code', ['Bicep', 'Terraform'], 0, 1),
          dec('Local development', ['Dev container with PostgreSQL and the Service Bus emulator', 'Shared dev environment in Azure'], 0, 2),
        ],
        context: 'Omnichannel retail platform for Mekong Retail: storefront, ordering, inventory and pricing for 120 stores and the web shop. The existing Java and React code is kept and extended.',
        services: [
          group('Catalog', [svc('inventory-service', 'Catalog data, changed together with stock in the warehouse flow', JAVA)]),
          group('Ordering', [svc('order-service', 'Order lifecycle: an order, its payment and the customer change in one transaction', JAVA)]),
          group('Checkout', [svc('order-service', 'Basket to order and payment, in the same transaction as the order', JAVA)]),
          group('Customer', [svc('order-service', 'Customer profile, changed with the order it belongs to', JAVA)]),
          group('Inventory', [svc('inventory-service', 'Stock levels, updated by the warehouse flow', JAVA)]),
          group('Fulfilment', [svc('inventory-service', 'Picking and dispatch, update stock and catalog together', JAVA)]),
          group('Pricing', [svc('pricing-engine', 'Price calculation: hot path at campaign peaks, scales on its own', JAVA)]),
          group('Promotions', [svc('pricing-engine', 'Campaign rules evaluated with the price, on the same hot path', JAVA)]),
          group('Entry point', [svc('storefront-web', 'The only entry point for shoppers', 'BFF · React 18 · Vite')]),
        ],
        codebase: [
          group('Java 21 / Spring Boot 3.3', [proj('order-service/', 'Ordering, Checkout, Customer', 'existing'), proj('inventory-service/', 'Inventory, Fulfilment, Catalog', 'existing'), proj('pricing-engine/', 'Pricing, Promotions', 'existing'), proj('shared-kernel/', 'Shared contracts and the event bus abstraction', 'existing'), proj('service-defaults/', 'Health, tracing, Problem Details', 'new')]),
          group('React 18 / Vite', [proj('storefront-web/', 'BFF and web app', 'existing')]),
          group('Playwright / TypeScript', [proj('tests/e2e/', 'Smoke tests: storefront loads, order API health', 'new')]),
          group('Bicep', [proj('infra/bicep/', 'core · data · apps', 'new')]),
          group('Azure DevOps Pipelines', [proj('.azure-pipelines/', 'templates · services · web', 'new')]),
          group('Containers', [proj('.devcontainer/', 'JDK 21, Node 22, pnpm, Azure CLI', 'new'), proj('deploy/docker-compose/', 'PostgreSQL 16 · Service Bus emulator', 'new')]),
          group('Markdown', [proj('docs/adr/', 'Architecture decision records', 'new')]),
        ],
        constraints: ['REST with URL versioning /api/v{n}, RFC 7807 errors, one OpenAPI document per service', 'No service reads another service\'s schema; integration through Service Bus events', 'Existing code is not moved or deleted', 'Integration tests use Testcontainers'],
      },
      repo: { path: 'D:\\src\\mekong-omni', kind: 'existing', base: 'main', branch: 'scaffold/initial', remote: 'dev.azure.com/mekong-retail/omnichannel/_git/mekong-omni' },
      env: [['JDK', '>= 21', '21.0.5 (Temurin)', 'ok'], ['Maven', '>= 3.9', '3.9.9', 'ok'], ['Node.js', '>= 20', '22.11.0', 'ok'], ['pnpm', '>= 9', '9.12.3', 'ok'], ['Azure CLI + Bicep', '>= 2.60', '2.67.0 · bicep 0.31', 'ok'], ['Container runtime', 'Docker-compatible', 'Podman 5.3 (docker shim)', 'ok'], ['Git', 'any', '2.47.1', 'ok']],
      tasks: [
        task('chore(repo): add editorconfig, ownership and docs/adr', 'Root conventions around the existing modules.', 'mvn -q -B validate → exit 0',
          [sub('1.1', 'Root files: .editorconfig, CODEOWNERS, docs/README.md, docs/adr with ADR-001…005 from the overview.', ['repository root files', 'docs/']), sub('1.2', 'Align the parent pom.xml: Java 21, Spring Boot 3.3 BOM, Spotless plugin (not enforced yet).', ['pom.xml', 'build/'])], { state: 'done', sha: '4c1d9e2' }),
        task('feat(shared): add service-defaults and shared-kernel contracts', 'Cross-cutting plumbing every service uses.', 'mvn -q -B -pl shared-kernel,service-defaults -am install → BUILD SUCCESS',
          [sub('2.1', 'service-defaults: actuator health, OpenTelemetry, Problem Details, URL versioning.', ['service-defaults/']), sub('2.2', 'shared-kernel: IntegrationEvent and EventBus abstraction with a Service Bus implementation.', ['shared-kernel/src/main/java/.../events/'])], { state: 'done', sha: '9a7f3b1' }),
        task('chore(infra): add Bicep modules for dev and staging', 'Infrastructure as code for the environments that were built by hand.', 'az bicep build --file infra/bicep/main.bicep → no errors',
          [sub('3.1', 'Network, Key Vault and Log Analytics.', ['infra/bicep/core/']), sub('3.2', 'PostgreSQL flexible server (schema per service) and Service Bus namespace.', ['infra/bicep/data/']), sub('3.3', 'One App Service per deployable, main.bicep and parameter files.', ['infra/bicep/apps/', 'infra/bicep/main.bicep'])], { state: 'done', sha: '8c6e0a2' }),
        task('ci: add Azure Pipelines templates for services and storefront', 'Replace the classic pipeline with YAML templates; keep the API trigger.', 'az pipelines validate --yaml-path azure-pipelines.yml && mvn -q -B verify → valid, BUILD SUCCESS',
          [sub('4.1', 'One pipeline per service: build, test, publish the container.', ['.azure-pipelines/services/'], { check: 'mvn -q -B verify -pl order-service -am', ok: 'Tests run: 214, Failures: 0 · BUILD SUCCESS' }),
            sub('4.2', 'storefront-web pipeline: pnpm install, build, Playwright smoke.', ['.azure-pipelines/web/'], { check: 'pnpm --dir storefront-web build', ok: 'built in 12.4s' }),
            sub('4.3', 'Shared templates, environments (dev, staging with approval) and the root azure-pipelines.yml.', ['.azure-pipelines/templates/', 'azure-pipelines.yml'], { check: 'az pipelines validate --yaml-path azure-pipelines.yml', ok: '6 pipeline files validated',
              block: { tool: 'Bash', cmd: 'az pipelines validate --yaml-path azure-pipelines.yml --org https://dev.azure.com/mekong-retail', opts: ['Yes', 'Yes, and don\'t ask again for az pipelines', 'No, tell the agent what to do instead'] } })], { state: 'running' }),
        task('chore(dev): add dev container with PostgreSQL and the Service Bus emulator', 'Same toolchain for developers and agents.', 'docker compose -f deploy/docker-compose/docker-compose.yml config -q → exit 0',
          [sub('5.1', '.devcontainer with JDK 21, Node 22, pnpm, Azure CLI.', ['.devcontainer/']), sub('5.2', 'docker-compose with PostgreSQL 16 and the Service Bus emulator, healthchecks.', ['deploy/docker-compose/'])]),
        task('test: unify lint rules and add Playwright smoke tests', 'One lint setup for every module and a smoke test per app.', 'mvn -q -B verify && pnpm --dir storefront-web lint && pnpm --dir tests/e2e exec playwright test --list',
          [sub('6.1', 'Checkstyle and Spotless rules shared by all Maven modules.', ['build/quality/']), sub('6.2', 'ESLint flat config and Prettier for storefront-web.', ['storefront-web/eslint.config.js', 'storefront-web/.prettierrc']), sub('6.3', 'Playwright project: storefront loads, order API health.', ['tests/e2e/'])]),
      ],
      dod: [
        dod('All Maven modules build', 'mvn -B verify → BUILD SUCCESS'), dod('Storefront builds', 'pnpm --dir storefront-web build → exit 0'),
        dod('Bicep compiles for dev and staging', 'az bicep build --file infra/bicep/main.bicep → no errors'), dod('Pipelines validate', 'az pipelines validate --yaml-path azure-pipelines.yml'),
        dod('Dev container starts', 'devcontainer up --workspace-folder . → postgres and servicebus healthy', { flaky: true }),
        dod('Services start locally', 'mvn -pl order-service spring-boot:run; curl :8081/actuator/health → 200'),
        dod('Existing tests still pass', 'mvn -B test → 0 failures'), dod('Lint passes', 'Checkstyle + ESLint → 0 errors'),
        dod('No existing file was removed', 'git diff --diff-filter=D main...scaffold/initial → empty'), dod('Every task is committed', 'git status --porcelain empty; 6 scaffolding commits'),
      ],
      oos: ['New business features, entities or endpoints', 'Moving existing modules into a new layout', 'Real deployments; Bicep and pipelines are only validated', 'Event definitions and consumers (only the bus abstraction)'],
    },
    'red-river': {
      lang: 'VI', stage: 'design', dir: '.procheck\\scaffolding',
      design: {
        ver: null, state: 'none', inputs: { artifacts: [], sources: ['rfp', 'func-req', 'ops-handbook', 'enrolment-sheet'] },
        questions: [
          dec('Kiểu kiến trúc', [['Modular monolith trên NestJS', 'Một deployable, module theo bounded context. Phù hợp đội nhỏ và phạm vi RFP.'], ['Microservices theo context', 'Triển khai độc lập, nhưng vận hành phức tạp hơn nhiều.']], null, 1),
          dec('Gom context thành service', [['api (Tài khoản, Lớp học, Bài tập, Báo cáo) + live (Lớp trực tuyến)', 'Live class có tải và vòng đời riêng nên tách ra.'], ['Một service cho tất cả', 'Đơn giản nhất, nhưng LiveKit sẽ chung tiến trình với API.']], null, 1),
          dec('Frontend', [['Next.js PWA, ưu tiên di động', 'Phụ huynh dùng điện thoại là chính (RFP §2.3).'], ['React SPA, app native làm sau', 'Hai codebase khi có app.']], null, 1),
          dec('Hạ tầng', [['Cloud tại Việt Nam với Terraform', 'Dữ liệu học sinh phải lưu trong nước (RFP §5.1).'], ['AWS Singapore', 'Không đáp ứng yêu cầu lưu trữ trong nước.']], null, 1),
        ],
        history: [],
        context: 'Cổng học tập cho Red River Edu: lớp học, bài tập, lớp trực tuyến và báo cáo cho phụ huynh, ưu tiên di động.',
        services: [
          group('Tài khoản', [svc('api', 'Tài khoản, cùng một giao dịch và cùng đội phát triển với Lớp học', 'NestJS 10 · PostgreSQL 16')]),
          group('Lớp học', [svc('api', 'Lớp học, module riêng trong cùng một deployable', 'NestJS 10 · PostgreSQL 16')]),
          group('Bài tập', [svc('api', 'Bài tập, module riêng trong cùng một deployable', 'NestJS 10 · PostgreSQL 16')]),
          group('Báo cáo', [svc('api', 'Báo cáo cho phụ huynh, đọc dữ liệu qua module', 'NestJS 10 · PostgreSQL 16')]),
          group('Lớp trực tuyến', [svc('live', 'Tải và vòng đời riêng, dùng LiveKit tự vận hành', 'NestJS 10 · LiveKit')]),
          group('Điểm vào', [svc('web', 'Một điểm vào cho học sinh, giáo viên và phụ huynh', 'Next.js 14 · PWA')]),
        ],
        codebase: [
          group('NestJS 10 / TypeScript', [proj('apps/api/', 'Module theo context'), proj('apps/live/', 'Service cấp token LiveKit')]),
          group('Next.js 14 / TypeScript', [proj('apps/web/', 'PWA ưu tiên di động')]),
          group('TypeScript dùng chung', [proj('packages/contracts/', 'DTO dùng chung'), proj('packages/config/', 'eslint, tsconfig'), proj('tests/e2e/', 'Playwright smoke')]),
          group('Terraform', [proj('infra/terraform/', 'Mạng, PostgreSQL, Kubernetes, LiveKit')]),
          group('Docker Compose', [proj('deploy/docker-compose/', 'PostgreSQL 16 cho môi trường local')]),
          group('GitHub Actions', [proj('.github/workflows/', 'verify, e2e, deploy dev')]),
        ],
        constraints: ['REST, phiên bản qua URL /api/v{n}, lỗi theo RFC 7807, OpenAPI', 'Dữ liệu học sinh lưu tại Việt Nam', 'Module NestJS tự đăng ký, không import chéo module', 'pnpm workspace, không dùng npm/yarn'],
      },
      repo: null, newRepo: 'repository', linkRepo: 'D:\\src\\red-river-portal',
      env: [['Node.js', '>= 22', '22.11.0', 'ok'], ['pnpm', '>= 9', '—', 'missing', '9.14.2'], ['Container runtime', 'Docker-compatible', 'Docker Desktop 4.36', 'ok'], ['Terraform', '>= 1.9', '1.5.7', 'outdated', '1.10.1'], ['Git', 'any', '2.47.1', 'ok']],
      tasks: [
        task('chore(repo): thêm cấu hình workspace gốc và hạ tầng local', 'Công cụ gốc (pnpm, tsconfig) và docker-compose cho PostgreSQL.', 'pnpm install && docker compose -f deploy/docker-compose/docker-compose.yml config -q',
          [sub('1.1', 'File gốc: .gitignore, .editorconfig, package.json, pnpm-workspace.yaml, README.', ['file gốc', 'docs/']), sub('1.2', 'docker-compose với PostgreSQL 16, healthcheck, .env.example.', ['deploy/docker-compose/'])]),
        task('feat(shared): thêm package contracts và config', 'Thư viện dùng chung cho mọi app.', 'pnpm -r --filter "./packages/*" build',
          [sub('2.1', 'DTO dùng chung, xuất ra từ OpenAPI.', ['packages/contracts/']), sub('2.2', 'eslint, prettier, tsconfig dùng chung.', ['packages/config/'])]),
        task('feat(api): dựng khung NestJS modular monolith', 'API với module rỗng cho từng context.', 'pnpm --filter api build && pnpm --filter api test',
          [sub('3.1', 'Host NestJS: config, health, OpenAPI, Problem Details, /api/v1/ping.', ['apps/api/src/app/'], { block: { tool: 'Bash', cmd: 'pnpm add @nestjs/terminus @nestjs/swagger --filter api', opts: ['Có', 'Có, không hỏi lại với pnpm add', 'Không, bảo agent làm cách khác'] } }), sub('3.2', 'Module Tài khoản, Lớp học, Bài tập (rỗng, tự đăng ký).', ['apps/api/src/modules/learning/']), sub('3.3', 'Module Báo cáo (rỗng).', ['apps/api/src/modules/reports/'])]),
        task('feat(web): dựng khung Next.js PWA và live service', 'App web rỗng và service cấp token LiveKit.', 'pnpm --filter web build && pnpm --filter live build',
          [sub('4.1', 'Next.js PWA: layout, đăng nhập, trang gọi /api/v1/ping.', ['apps/web/']), sub('4.2', 'Service cấp token LiveKit, health.', ['apps/live/'])]),
        task('chore(infra): thêm Terraform và GitHub Actions', 'Hạ tầng dạng mã và pipeline.', 'terraform -chdir=infra/terraform validate',
          [sub('5.1', 'Terraform: mạng, PostgreSQL, Kubernetes, LiveKit.', ['infra/terraform/']), sub('5.2', 'Workflow verify, e2e, deploy dev.', ['.github/workflows/'])]),
        task('test: thêm unit test và Playwright smoke', 'Mỗi tầng một smoke test.', 'pnpm -r test && pnpm --filter e2e exec playwright test --list',
          [sub('6.1', 'Jest cho các module API.', ['apps/api/test/']), sub('6.2', 'Playwright: web tải được, API ping 200.', ['tests/e2e/'])]),
      ],
      dod: [
        dod('Mọi package build thành công', 'pnpm -r build → exit 0'), dod('Hạ tầng local chạy', 'docker compose up -d → postgres healthy'),
        dod('Chạy được ở local', 'pnpm dev; curl :3000/api/v1/ping → 200', { flaky: true }), dod('Web được phục vụ', 'curl :3001 → 200'),
        dod('Unit test đạt', 'pnpm -r test → all pass'), dod('Terraform hợp lệ', 'terraform validate → Success'),
        dod('Repository sạch, đủ commit', 'git status --porcelain rỗng; 6 commit scaffolding'),
      ],
      oos: ['Entity, nghiệp vụ và endpoint ngoài /health và /api/v1/ping', 'Màn hình ngoài khung app và trang ping', 'Triển khai thật lên cloud (Terraform chỉ validate)', 'Tích hợp SMS/Zalo'],
    },
  };
})();
