/* Development feature detail per project and feature id: PC.data.feature[pid][id]. Document content is EN.
   stage: design · implement · verify · gateway · review · devtest · done, or queued (not started); a feature without an entry falls back to its PC.data.features item.
   run: { cli, master, sub, parallel, base, started } · spec: { desc, points, ac: [[criterion, how the tester checks it]], arts: [[title, kind]], related }
   plan (design.md): { ver, state (none · drafting · draft · approved), history: [[v, when, status, note]], reads, questions, decisions, design, tasks }
   verify: { checks: [[kind, command, detail]] (unit and e2e run in Verify), fail: [row failing on attempt 1], notes: { row: failure }, fix, fixCmd, cov, e2e, shots, media }
   gate: { fail: { rule: detail }, fixed: { rule: detail }, fix: [fixer lines], fixCmd, findings: [[severity, file:line, text]] } · rules: build, lint, coverage, sast, secrets, deps, reviewer
   review: { when, summary: [lead, bullets], notes, diff (@@file path | A/M | +add | -del, @@hunk, @@more n), rerun, pr: { title, ci: [[check, detail]], remote: [[who, bot | owner, when, file, text]] } }
   devtest: { build, commit, smoke: [[test, seconds]], explore: [checklist], fail: [row failing on dev] }
   act: [[event, when, arg, comment]]
   PC.data.featureDefaults[pid] = { run: { claude, codex }, checks, gate, ci, devtest, prUrl, today }: used where a feature has no entry or field. */
(function () {
  const sub = (id, d, owns, x) => Object.assign({ id, d, owns }, x || {});
  const task = (c, d, verify, subs, x) => Object.assign({ c, d, verify, subs, state: 'pending', sha: null }, x || {});
  const comp = (icon, n, p, d) => ({ icon, n, p, d });
  const box = (t, s, tone, label) => [t, s, tone || '', label || ''];
  const under = (t, s, tone, at, label, up) => [t, s, tone || '', at, label || '', !!up];
  const q = (text, opts) => ({ q: text, opts });
  const shot = (cap, h, sub, rows, cta) => ({ cap, h, sub, rows, cta: cta || '' });
  const LP_CLAUDE = { cli: 'claude', master: 'opus', sub: 'sonnet', parallel: 3, base: 'develop' };
  const NX = (tag, unit, e2e, x) => [['lint', 'npx nx lint api web', '0 errors · 2 warnings'], ['type', 'npx tsc --noEmit -p tsconfig.base.json', '0 errors'], ['unit', 'npx nx test api --testPathPattern=' + tag, unit], ['e2e', 'npx nx e2e web-e2e --grep @' + tag, e2e], ['build', 'npx nx build api web', (x && x.build) || '41s']];
  const MVN = [['lint', 'mvn -q -B spotless:check -pl inventory-service', 'clean'], ['type', 'mvn -q -B -pl inventory-service compile', '0 errors'], ['unit', 'mvn -q -B -pl inventory-service verify', '38/38 · Testcontainers'], ['e2e', 'pnpm --dir tests/e2e test --grep @catalog', '6/6 · 9.8s'], ['build', 'mvn -q -B -pl inventory-service -am package', 'BUILD SUCCESS · 52s']];

  const LP142_DIFF = `
@@file apps/api/src/kyc/kyc.controller.ts | A | 64 | 0
@@hunk -0,0 +1,64 export class KycController
+import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Post, UseGuards } from '@nestjs/common';
+import { MerchantAdminGuard } from '../auth/merchant-admin.guard';
+import { KycService } from './kyc.service';
+import { CompleteUploadDto, KycDocumentDto, PresignUploadDto } from '@lotus/shared';
+
+@Controller({ path: 'merchants/:merchantId/kyc/documents', version: '1' })
+@UseGuards(MerchantAdminGuard)
+export class KycController {
+  constructor(private readonly kyc: KycService) {}
+
+  @Post()
+  presign(
+    @Param('merchantId', ParseUUIDPipe) merchantId: string,
+    @Body() dto: PresignUploadDto,
+  ) {
+    return this.kyc.createUpload(merchantId, dto);
+  }
+
+  @Post(':docId/complete')
+  @HttpCode(202)
+  complete(@Param('docId', ParseUUIDPipe) docId: string, @Body() dto: CompleteUploadDto) {
+    return this.kyc.completeUpload(docId, dto);
+  }
+
+  @Get()
+  list(@Param('merchantId', ParseUUIDPipe) merchantId: string): Promise<KycDocumentDto[]> {
+    return this.kyc.list(merchantId);
+  }
+
+  @Delete(':docId')
+  @HttpCode(204)
+  remove(@Param('docId', ParseUUIDPipe) docId: string) {
+    return this.kyc.remove(docId);
+  }
+}
@@more 34
@@file apps/api/src/kyc/kyc.service.ts | A | 78 | 0
@@hunk -0,0 +1,78 export class KycService
+@Injectable()
+export class KycService {
+  constructor(
+    @InjectRepository(KycDocument) private readonly docs: Repository<KycDocument>,
+    private readonly storage: KycStorageService,
+    private readonly audit: AuditService,
+  ) {}
+
+  async createUpload(merchantId: string, dto: PresignUploadDto) {
+    const doc = await this.docs.save(
+      this.docs.create({ merchantId, type: dto.type, fileName: dto.fileName, mimeType: dto.mimeType, sizeBytes: dto.sizeBytes }),
+    );
+    const key = \`kyc/\${merchantId}/\${doc.id}\`;
+    await this.docs.update(doc.id, { storageKey: key });
+    const uploadUrl = await this.storage.presignPut(key, dto.mimeType, dto.sizeBytes);
+    await this.audit.record('kyc.upload_started', { merchantId, docId: doc.id });
+    return { docId: doc.id, uploadUrl, expiresAt: new Date(Date.now() + 300_000).toISOString() };
+  }
@@more 56
@@file apps/api/src/storage/kyc-storage.service.ts | A | 52 | 0
@@hunk -0,0 +1,52 export class KycStorageService
+@Injectable()
+export class KycStorageService {
+  private readonly s3 = new S3Client({ region: this.config.getOrThrow('AWS_REGION') });
+
+  constructor(private readonly config: ConfigService) {}
+
+  async presignPut(key: string, mime: string, size: number): Promise<string> {
+    const cmd = new PutObjectCommand({
+      Bucket: this.config.getOrThrow('KYC_BUCKET'),
+      Key: key,
+      ContentType: mime,
+      ContentLength: size,
+      ServerSideEncryption: 'aws:kms',
+      SSEKMSKeyId: this.config.getOrThrow('KYC_KMS_KEY_ID'),
+    });
+    return getSignedUrl(this.s3, cmd, { expiresIn: 300 });
+  }
+}
@@more 34
@@file apps/api/src/kyc/kyc.module.ts | A | 14 | 0
@@hunk -0,0 +1,14 export class KycModule
+@Module({
+  imports: [TypeOrmModule.forFeature([KycDocument]), ConfigModule, AuditModule],
+  controllers: [KycController],
+  providers: [KycService, KycStorageService, VirusScanService],
+  exports: [KycService],
+})
+export class KycModule {}
@@more 7
@@file apps/api/src/kyc/kyc.service.spec.ts | A | 58 | 0
@@hunk -0,0 +1,58 describe('KycService')
+describe('KycService', () => {
+  it('creates a pending document and returns a presigned URL', async () => {
+    const res = await service.createUpload(MERCHANT_ID, validDto);
+    expect(res.uploadUrl).toContain('X-Amz-Signature');
+    expect(docs.save).toHaveBeenCalledWith(expect.objectContaining({ status: 'pending_upload' }));
+  });
+
+  it('rejects files above 10 MB', async () => {
+    await expect(service.createUpload(MERCHANT_ID, { ...validDto, sizeBytes: 10_485_761 })).rejects.toThrow(BadRequestException);
+  });
+});
@@more 48
@@file apps/api/src/migrations/1732100000000-CreateKycDocuments.ts | A | 34 | 0
@@hunk -0,0 +1,34 export class CreateKycDocuments1732100000000
+export class CreateKycDocuments1732100000000 implements MigrationInterface {
+  async up(q: QueryRunner): Promise<void> {
+    await q.query(\`CREATE TYPE kyc_status AS ENUM ('pending_upload','scanning','accepted','rejected')\`);
+    await q.query(\`
+      CREATE TABLE kyc_documents (
+        id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
+        merchant_id  uuid NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
+        type         text NOT NULL,
+        file_name    text NOT NULL,
+        size_bytes   integer NOT NULL CHECK (size_bytes <= 10485760),
+        storage_key  text UNIQUE,
+        status       kyc_status NOT NULL DEFAULT 'pending_upload',
+        created_at   timestamptz NOT NULL DEFAULT now()
+      )\`);
+    await q.query(\`CREATE INDEX ix_kyc_documents_merchant ON kyc_documents (merchant_id)\`);
+  }
@@more 17
@@file apps/api/src/app.module.ts | M | 3 | 1
@@hunk -9,7 +9,9 import { Module } from '@nestjs/common';
 import { ConfigModule } from '@nestjs/config';
 import { HealthModule } from './health/health.module';
+import { AuditModule } from './audit/audit.module';
+import { KycModule } from './kyc/kyc.module';

 @Module({
-  imports: [ConfigModule.forRoot(), HealthModule],
+  imports: [ConfigModule.forRoot(), HealthModule, AuditModule, KycModule],
 })
@@file libs/shared/src/lib/kyc.dto.ts | A | 30 | 0
@@hunk -0,0 +1,30 export const KYC_MAX_BYTES
+export const KYC_MAX_BYTES = 10 * 1024 * 1024;
+export const KYC_ALLOWED_MIME = ['application/pdf', 'image/jpeg', 'image/png'] as const;
+
+export enum KycDocumentType {
+  BusinessLicence = 'business_licence',
+  TaxCertificate = 'tax_certificate',
+  DirectorId = 'director_id',
+}
+
+export class PresignUploadDto {
+  @IsEnum(KycDocumentType) type!: KycDocumentType;
+  @IsString() @MaxLength(180) fileName!: string;
+  @IsIn(KYC_ALLOWED_MIME) mimeType!: (typeof KYC_ALLOWED_MIME)[number];
+  @IsInt() @Max(KYC_MAX_BYTES) sizeBytes!: number;
+}
@@more 13
@@file libs/shared/src/index.ts | M | 1 | 0
@@hunk -2,3 +2,4 export * from './lib/dto/merchant.dto';
 export * from './lib/dto/merchant.dto';
 export * from './lib/dto/transaction.dto';
+export * from './lib/kyc.dto';
 export * from './lib/pagination';
@@file apps/web/src/app/kyc/kyc-upload.component.ts | A | 110 | 0
@@hunk -0,0 +1,110 export class KycUploadComponent
+@Component({
+  selector: 'lp-kyc-upload',
+  standalone: true,
+  imports: [NgFor, NgIf, DocumentSlotComponent],
+  templateUrl: './kyc-upload.component.html',
+  changeDetection: ChangeDetectionStrategy.OnPush,
+})
+export class KycUploadComponent {
+  private readonly api = inject(KycApi);
+  readonly slots = signal<DocumentSlot[]>(REQUIRED_SLOTS);
+  readonly allAccepted = computed(() => this.slots().every((s) => s.status === 'accepted'));
+
+  async onFileSelected(slot: DocumentSlot, file: File) {
+    const error = validateKycFile(file);
+    if (error) return this.patch(slot.type, { status: 'error', error });
+
+    this.patch(slot.type, { status: 'uploading', progress: 0, fileName: file.name });
+    const { docId, uploadUrl } = await this.api.presign(slot.type, file);
+    await this.api.put(uploadUrl, file, (p) => this.patch(slot.type, { progress: p }));
+    await this.api.complete(docId);
+    this.patch(slot.type, { status: 'scanning', docId });
+  }
+@@more 88
@@file apps/web/src/app/kyc/kyc-upload.component.html | A | 66 | 0
@@hunk -0,0 +1,66 section.kyc
+<section class="kyc">
+  <h2 i18n>Business verification</h2>
+  <p class="kyc__hint" i18n>Upload PDF, JPG or PNG files up to 10 MB each.</p>
+  <lp-document-slot
+    *ngFor="let slot of slots()"
+    [slot]="slot"
+    (fileSelected)="onFileSelected(slot, $event)"
+    (retry)="onRetry(slot)"
+    (remove)="onRemove(slot)" />
+  <button class="btn btn-primary" [disabled]="!allAccepted()" (click)="submit()" i18n>Submit for review</button>
+</section>
@@more 55
@@file apps/web/src/app/app.routes.ts | M | 6 | 2
@@hunk -12,8 +12,12 export const routes: Routes = [
   { path: 'dashboard', loadComponent: () => import('./dashboard/dashboard.component') },
-  // TODO(LP-142): wire KYC step into onboarding
-  { path: 'onboarding', loadComponent: () => import('./onboarding/onboarding.component') },
+  {
+    path: 'onboarding/kyc',
+    canActivate: [merchantAdminGuard],
+    loadComponent: () => import('./kyc/kyc-upload.component').then((m) => m.KycUploadComponent),
+  },
+  { path: 'onboarding', redirectTo: 'onboarding/kyc', pathMatch: 'full' },
   { path: 'settings', loadComponent: () => import('./settings/settings.component') },
@@file apps/web/src/app/merchant/merchant-profile.component.html | M | 12 | 45
@@hunk -48,52 +48,19 section.profile__documents
-<section class="profile__documents profile__documents--placeholder">
-  <h3>Documents</h3>
-  <div class="placeholder">
-    <img src="assets/img/coming-soon.svg" alt="" />
-    <p>Document upload is coming soon.</p>
-    <button class="btn" disabled>Upload</button>
-  </div>
-  <!-- legacy mailto flow, removed in LP-142 -->
-  <a href="mailto:kyc@lotuspay.example">Send documents by email</a>
-</section>
+<section class="profile__documents">
+  <h3 i18n>Verification documents</h3>
+  <lp-kyc-status-list [merchantId]="merchant().id" />
+  <a routerLink="/onboarding/kyc" class="btn btn-secondary" i18n>Manage documents</a>
+</section>
@@more 38
@@file apps/web-e2e/src/kyc-upload.spec.ts | A | 84 | 0
@@hunk -0,0 +1,84 test.describe('merchant KYC upload')
+test.describe('merchant KYC upload @kyc', () => {
+  test('rejects files larger than 10 MB', async ({ kyc }) => {
+    await kyc.upload('business_licence', 'fixtures/huge-10mb-plus.pdf');
+    await expect(kyc.slot('business_licence')).toContainText('File exceeds 10 MB');
+  });
+
+  test('marks document as accepted after virus scan completes', async ({ kyc }) => {
+    test.setTimeout(30_000);
+    await kyc.upload('business_licence', 'fixtures/business-licence.pdf');
+    await expect(kyc.slot('business_licence')).toContainText('Scanning');
+    // ClamAV container loads its signature DB on cold start (~12s)
+    await expect(kyc.slot('business_licence')).toContainText('Accepted', { timeout: 20_000 });
+  });
+
+  test('replaces a rejected document', async ({ kyc }) => {
+    await kyc.seedDocument('tax_certificate', { status: 'rejected', reason: 'Image is blurry' });
+    await kyc.replace('tax_certificate', 'fixtures/tax-certificate.pdf');
+    await expect(kyc.slot('tax_certificate')).toContainText('Scanning');
+  });
+});
@@more 62
  </script>
`;

  const LP151_DIFF = `
@@file apps/api/src/settlement/export/settlement-export.service.ts | A | 74 | 0
@@hunk -0,0 +1,74 export class SettlementExportService
+@Injectable()
+export class SettlementExportService {
+  constructor(
+    private readonly report: SettlementReportQuery,
+    private readonly links: ExportLinkService,
+  ) {}
+
+  async create(merchantId: string, dto: CreateExportDto): Promise<ExportCreated> {
+    assertRange(dto.from, dto.to, MAX_EXPORT_DAYS);
+    const rows = await this.report.rows(merchantId, dto.from, dto.to);
+    const writer = dto.format === 'xlsx' ? new XlsxWriter() : new CsvWriter();
+    const file = await writer.write(REPORT_COLUMNS, rows, { tz: dto.timeZone });
+    return this.links.store(merchantId, file, dto.format);
+  }
+}
@@more 58
@@file apps/api/src/settlement/export/csv.writer.ts | A | 46 | 0
@@hunk -0,0 +36,10 const escapeCell
+const FORMULA_START = /^[=+\\-@]/;
+
+export const escapeCell = (value: string) =>
+  FORMULA_START.test(value) ? "'" + value : value;
+
+export class CsvWriter implements ReportWriter {
+  async write(columns: Column[], rows: Row[], o: WriteOptions) {
+    return toCsv([columns.map(c => c.label), ...rows.map(r => columns.map(c => escapeCell(c.format(r, o))))]);
+  }
+}
@@file apps/api/src/settlement/export/csv.writer.spec.ts | A | 61 | 0
@@hunk -0,0 +1,8 describe CsvWriter
+describe('CsvWriter', () => {
+  it('escapes cells that start with a formula character', async () => {
+    const csv = await new CsvWriter().write(COLUMNS, [row({ note: '=HYPERLINK("x")' })], OPTS);
+    expect(csv).toContain("'=HYPERLINK");
+  });
+
+  it('keeps 2 decimals and the currency', async () => {
+    expect(await new CsvWriter().write(COLUMNS, [row({ amount: 1200 })], OPTS)).toContain('1200.00,VND');
@@more 53
@@file apps/api/src/settlement/export/xlsx.writer.ts | A | 38 | 0
@@hunk -0,0 +1,6 export class XlsxWriter
+export class XlsxWriter implements ReportWriter {
+  async write(columns: Column[], rows: Row[], o: WriteOptions) {
+    const book = new Workbook();
+    const sheet = book.addWorksheet(SHEET_NAME);
+    sheet.columns = columns.map(c => ({ header: c.label, key: c.key, numFmt: c.numFmt }));
+    rows.forEach(r => sheet.addRow(Object.fromEntries(columns.map(c => [c.key, c.value(r, o)]))));
@@more 32
@@file apps/web/src/app/settlement/export-menu.component.ts | A | 52 | 0
@@hunk -0,0 +1,5 export class ExportMenuComponent
+@Component({ selector: 'lp-export-menu', standalone: true, templateUrl: './export-menu.component.html' })
+export class ExportMenuComponent {
+  readonly period = input.required<Period>();
+  readonly busy = signal(false);
+  private readonly api = inject(SettlementApi);
@@more 47
@@file apps/web-e2e/src/settlement-export.spec.ts | A | 66 | 0
@@hunk -0,0 +1,4 test.describe settlement export
+test.describe('settlement export @settlement', () => {
+  test('exports the current period as CSV', async ({ page }) => {
+    await page.goto('/settlement?from=2026-11-01&to=2026-11-30');
+    await page.getByRole('button', { name: 'Export' }).click();
@@more 62
`;
  const LP144_DIFF = `
@@file apps/api/src/payouts/payouts.repository.ts | M | 6 | 3
@@hunk -31,9 +31,12 async list
   async list(merchantId: string, q: PayoutQuery): Promise<Page<Payout>> {
     const rows = await this.repo.find({ where: { merchantId }, order: { payoutDate: 'DESC' }, skip: q.offset, take: q.size });
-    return page(rows.map(r => ({ ...r, payoutDate: r.payoutDate.toISOString() })), q);
+    return page(rows.map(r => ({ ...r, payoutDate: toPlainDate(r.payoutDate, r.merchantTimeZone) })), q);
   }
@@file apps/api/src/mail/payout.mailer.ts | M | 3 | 2
@@hunk -18,6 +18,7 render
-    const date = format(payout.payoutDate, 'dd/MM/yyyy');
+    const date = formatPlainDate(payout.payoutDate);
@@file libs/shared/src/lib/dates.ts | A | 14 | 0
@@hunk -0,0 +1,6 toPlainDate
+export const toPlainDate = (d: Date, tz: string) =>
+  new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
+
+export const formatPlainDate = (iso: string) => iso.split('-').reverse().join('/');
@@file apps/web/src/app/payouts/payouts-list.component.html | M | 1 | 1
@@hunk -22,3 +22,3 payout row
-      <td>{{ p.payoutDate | date: 'dd/MM/yyyy' }}</td>
+      <td>{{ p.payoutDate | plainDate }}</td>
`;
  const LP163_DIFF = `
@@file apps/api/src/auth/totp/totp.service.ts | A | 71 | 0
@@hunk -0,0 +1,71 export class TotpService
+@Injectable()
+export class TotpService {
+  constructor(
+    @InjectRepository(AdminTotp) private readonly totp: Repository<AdminTotp>,
+    private readonly secrets: KmsSecretsService,
+    private readonly audit: AuditService,
+  ) {}
+
+  async enrol(adminId: string): Promise<TotpEnrolment> {
+    const secret = authenticator.generateSecret(20);
+    const recovery = Array.from({ length: 10 }, () => randomBytes(5).toString('hex'));
+    await this.totp.upsert({ adminId, secret: await this.secrets.encrypt(secret), recovery: recovery.map(hash), confirmed: false }, ['adminId']);
+    return { otpauth: authenticator.keyuri(adminId, 'Lotus Pay', secret), recovery };
+  }
+
+  async verify(adminId: string, code: string): Promise<boolean> {
+    const row = await this.totp.findOneByOrFail({ adminId });
+    if (row.lockedUntil && row.lockedUntil > new Date()) throw new TooManyAttemptsException(row.lockedUntil);
+    const ok = authenticator.check(code, await this.secrets.decrypt(row.secret)) || this.useRecovery(row, code);
+    await this.track(row, ok);
+    return ok;
+  }
@@more 48
@@file apps/api/src/auth/totp/totp.controller.ts | A | 38 | 0
@@hunk -0,0 +1,38 export class TotpController
+@Controller({ path: 'admins/me/totp', version: '1' })
+@UseGuards(MerchantAdminGuard)
+export class TotpController {
+  constructor(private readonly totp: TotpService) {}
+
+  @Post()
+  enrol(@CurrentAdmin() admin: Admin) {
+    return this.totp.enrol(admin.id);
+  }
+
+  @Post('confirm')
+  @HttpCode(204)
+  confirm(@CurrentAdmin() admin: Admin, @Body() dto: TotpCodeDto) {
+    return this.totp.confirm(admin.id, dto.code);
+  }
+}
@@more 22
@@file apps/api/src/migrations/1732600000000-AddAdminTotp.ts | A | 26 | 0
@@hunk -0,0 +1,26 export class AddAdminTotp
+export class AddAdminTotp1732600000000 implements MigrationInterface {
+  async up(q: QueryRunner) {
+    await q.query(\`CREATE TABLE admin_totp (
+      admin_id uuid PRIMARY KEY REFERENCES merchant_admins(id) ON DELETE CASCADE,
+      secret bytea NOT NULL,
+      recovery text[] NOT NULL,
+      confirmed boolean NOT NULL DEFAULT false,
+      failed_attempts smallint NOT NULL DEFAULT 0,
+      locked_until timestamptz
+    )\`);
+  }
@@more 14
@@file apps/api/src/auth/auth.service.ts | M | 14 | 3
@@hunk -41,9 +41,20 async signIn
   async signIn(dto: SignInDto): Promise<SignInResult> {
     const admin = await this.admins.verifyPassword(dto.email, dto.password);
-    return this.issueSession(admin);
+    if (!(await this.totp.isEnabled(admin.id))) return this.issueSession(admin);
+    return { challenge: 'totp', ticket: await this.tickets.create(admin.id, '5m') };
+  }
+
+  async completeChallenge(dto: TotpChallengeDto): Promise<SignInResult> {
+    const adminId = await this.tickets.consume(dto.ticket);
+    if (!(await this.totp.verify(adminId, dto.code))) throw new UnauthorizedException('Invalid code');
+    return this.issueSession(await this.admins.get(adminId));
   }
@@file apps/web/src/app/security/two-factor-setup.component.ts | A | 64 | 0
@@hunk -0,0 +1,64 export class TwoFactorSetupComponent
+@Component({
+  selector: 'lp-two-factor-setup',
+  standalone: true,
+  imports: [QrCodeComponent, OtpInputComponent, RecoveryCodesComponent],
+  templateUrl: './two-factor-setup.component.html',
+})
+export class TwoFactorSetupComponent {
+  private readonly api = inject(TotpApi);
+  readonly enrolment = signal<TotpEnrolment | null>(null);
+  readonly step = signal<'scan' | 'confirm' | 'codes'>('scan');
+
+  async start() { this.enrolment.set(await this.api.enrol()); }
+
+  async confirm(code: string) {
+    await this.api.confirm(code);
+    this.step.set('codes');
+  }
+}
@@more 42
@@file apps/web-e2e/src/auth/two-factor.spec.ts | A | 58 | 0
@@hunk -0,0 +1,58 test.describe
+test.describe('@2fa two-factor sign-in', () => {
+  test('enrols an authenticator app', async ({ page, totp }) => {
+    await page.goto('/settings/security');
+    await page.getByRole('button', { name: 'Set up two-factor' }).click();
+    await page.getByLabel('6-digit code').fill(totp.now());
+    await expect(page.getByText('10 recovery codes')).toBeVisible();
+  });
+
+  test('locks the account after 5 wrong codes', async ({ page }) => {
+    for (let i = 0; i < 5; i++) await signInWithCode(page, '000000');
+    await expect(page.getByRole('alert')).toHaveText(/locked for 15 minutes/);
+  });
+});
@@more 40
`;

  const LP159_DIFF = `
@@file apps/api/src/transactions/transactions.repository.ts | M | 9 | 5
@@hunk -58,14 +58,18 async list
   async list(merchantId: string, q: TransactionQuery): Promise<Page<Transaction>> {
     const where = this.filters(merchantId, q);
     const [rows, total] = await Promise.all([
       this.repo.find({
         where,
         order: { createdAt: 'DESC', id: 'DESC' },
-        skip: q.page * q.size,
+        skip: (q.page - 1) * q.size,
         take: q.size,
       }),
-      this.repo.count({ where: { merchantId } }),
+      this.repo.count({ where }),
     ]);
-    return { rows, total, page: q.page, pages: Math.ceil(total / q.size) + 1 };
+    return { rows, total, page: q.page, pages: Math.max(1, Math.ceil(total / q.size)) };
   }
@@file apps/web/src/app/transactions/transactions-list.component.ts | M | 4 | 4
@@hunk -72,8 +72,8 onPage
   onPage(event: PageEvent) {
-    this.query.update(q => ({ ...q, page: event.pageIndex, size: event.pageSize }));
+    this.query.update(q => ({ ...q, page: event.pageIndex + 1, size: event.pageSize }));
   }

-  readonly range = computed(() => \`\${this.query().page * this.query().size + 1}–\${(this.query().page + 1) * this.query().size}\`);
+  readonly range = computed(() => rangeLabel(this.page()));
@@file apps/api/src/transactions/transactions.repository.spec.ts | A | 44 | 0
@@hunk -0,0 +1,44 describe
+describe('TransactionsRepository.list', () => {
+  it('starts page 2 right after the last row of page 1', async () => {
+    const p1 = await repo.list(merchant, { page: 1, size: 25 });
+    const p2 = await repo.list(merchant, { page: 2, size: 25 });
+    expect(p2.rows[0].id).toBe(seeded[25].id);
+    expect(p2.rows.map(r => r.id)).not.toContain(p1.rows[24].id);
+  });
+
+  it('counts with the same filters as the rows', async () => {
+    const page = await repo.list(merchant, { page: 1, size: 25, status: 'settled' });
+    expect(page.total).toBe(seeded.filter(t => t.status === 'settled').length);
+  });
+});
@@more 28
`;

  const MR104_DIFF = `
@@file inventory-service/src/main/java/vn/mekong/inventory/catalog/api/ProductController.java | A | 48 | 0
@@hunk -0,0 +1,48 public class ProductController
+@RestController
+@RequestMapping("/api/v1/products")
+@RequiredArgsConstructor
+public class ProductController {
+    private final ProductSearchService search;
+
+    @GetMapping
+    public PageResponse<ProductView> list(@Valid ProductQuery query) {
+        return search.find(query);
+    }
+
+    @GetMapping("/{sku}")
+    public ProductView get(@PathVariable String sku) {
+        return search.bySku(sku).orElseThrow(() -> new ProductNotFoundException(sku));
+    }
+}
@@more 31
@@file inventory-service/src/main/java/vn/mekong/inventory/catalog/search/ProductSearchRepository.java | A | 86 | 0
@@hunk -0,0 +1,86 public class ProductSearchRepository
+@Repository
+@RequiredArgsConstructor
+public class ProductSearchRepository {
+    private final NamedParameterJdbcTemplate jdbc;
+
+    public Page<ProductView> find(ProductQuery q) {
+        var sql = new SearchSql("catalog.product_search")
+            .textMatch("search_vector", q.text())
+            .eq("category_id", q.category())
+            .in("brand", q.brands())
+            .between("price", q.minPrice(), q.maxPrice())
+            .flag("in_stock", q.inStock())
+            .orderBy(q.sort());
+        return sql.page(jdbc, q.page(), q.size(), ProductView.MAPPER);
+    }
+}
@@more 70
@@file inventory-service/src/main/java/vn/mekong/inventory/catalog/domain/ProductView.java | A | 22 | 0
@@hunk -0,0 +1,22 public record ProductView
+public record ProductView(
+    String sku,
+    String name,
+    String brand,
+    String categoryId,
+    BigDecimal price,
+    boolean inStock,
+    String imageUrl
+) {
+    public static final RowMapper<ProductView> MAPPER = (rs, i) -> new ProductView(
+        rs.getString("sku"), rs.getString("name"), rs.getString("brand"), rs.getString("category_id"),
+        rs.getBigDecimal("price"), rs.getBoolean("in_stock"), rs.getString("image_url"));
+}
@@file inventory-service/src/main/resources/db/migration/V14__product_search.sql | A | 31 | 0
@@hunk -0,0 +1,31 product_search
+CREATE EXTENSION IF NOT EXISTS unaccent;
+
+CREATE MATERIALIZED VIEW catalog.product_search AS
+SELECT p.sku, p.name, p.brand, p.category_id, pr.price, (s.on_hand > 0) AS in_stock, p.image_url, p.created_at,
+       to_tsvector('simple', unaccent(p.name || ' ' || p.brand || ' ' || p.sku)) AS search_vector
+FROM catalog.product p
+JOIN pricing_read.current_price pr ON pr.sku = p.sku
+LEFT JOIN inventory.stock_summary s ON s.sku = p.sku
+WHERE p.active;
+
+CREATE INDEX ix_product_search_vector ON catalog.product_search USING gin (search_vector);
@@more 19
@@file inventory-service/src/test/java/vn/mekong/inventory/catalog/ProductSearchIT.java | A | 64 | 0
@@hunk -0,0 +1,64 class ProductSearchIT
+@SpringBootTest(webEnvironment = RANDOM_PORT)
+@Testcontainers
+class ProductSearchIT {
+    @Container static PostgreSQLContainer<?> db = new PostgreSQLContainer<>("postgres:16");
+
+    @Test
+    void findsAccentedNamesWithoutAccents() {
+        var page = client.get("/api/v1/products?text=ao thun").retrieve(PAGE);
+        assertThat(page.items()).extracting(ProductView::name).contains("Áo thun cotton basic");
+    }
+
+    @Test
+    void combinesFiltersWithAnd() {
+        var page = client.get("/api/v1/products?brand=Canifa&inStock=true&maxPrice=300000").retrieve(PAGE);
+        assertThat(page.items()).allMatch(p -> p.inStock() && p.price().intValue() <= 300000);
+    }
+}
@@more 46
@@file docs/openapi/inventory-service.yaml | M | 58 | 2
@@hunk -12,6 +12,62 paths
 paths:
-  /api/v1/stock: {}
+  /api/v1/products:
+    get:
+      summary: Search and filter the catalogue
+      parameters:
+        - { name: text, in: query, schema: { type: string } }
+        - { name: category, in: query, schema: { type: string } }
+        - { name: brand, in: query, schema: { type: array, items: { type: string } } }
+        - { name: page, in: query, schema: { type: integer, minimum: 1 } }
+        - { name: size, in: query, schema: { type: integer, maximum: 100 } }
+      responses:
+        '200': { $ref: '#/components/responses/ProductPage' }
+        '400': { $ref: '#/components/responses/Problem' }
@@more 44
`;

  PC.data.feature = {
    'lotus-pay': {
      'LP-142': {
        stage: 'review',
        run: Object.assign({ started: '21 Nov 14:32' }, LP_CLAUDE),
        spec: {
          desc: ['As a merchant admin I want to upload my company\'s KYC documents (business licence, tax certificate, director ID) during onboarding so that Lotus Pay can verify my business and activate my merchant account.'],
          points: ['Supports PDF, JPG, PNG, up to **10 MB** per document.', 'Files are encrypted at rest (S3 + SSE-KMS) and virus-scanned before acceptance.', 'Status flow: `pending_upload` → `scanning` → `accepted` / `rejected`.', 'Merchants can replace a rejected document.'],
          ac: [
            ['A merchant admin can upload PDF, JPG or PNG files up to 10 MB for each required document type.', 'e2e #1, #2'],
            ['Files larger than 10 MB or with an unsupported type are rejected with a clear inline error.', 'e2e #3, #4'],
            ['Upload shows progress, can be retried after a network error and survives a page reload.', 'e2e #5, #6, #12'],
            ['Every file is virus-scanned before the document is marked "Accepted".', 'e2e #7 · unit KycService'],
            ['Merchants can see the status of each document and replace a rejected one.', 'e2e #8, #9'],
            ['Uploads emit an audit event and are only accessible to the owning merchant.', 'e2e #10, #11'],
          ],
          arts: [['Spec · KYC onboarding v1.3', 'spec'], ['Merchant service OpenAPI', 'api'], ['ADR-007 · Document storage (S3 + SSE-KMS)', 'adr'], ['Onboarding wireframes', 'ui']],
          related: ['LP-163', 'LP-173', 'LP-151'],
        },
        plan: {
          ver: 2, state: 'approved',
          history: [['v1', '21 Nov 13:48', 'Draft', 'Changes requested: upload straight to S3 with presigned URLs; the API never proxies the file bytes.'], ['v2', '21 Nov 14:20', 'Approved', '']],
          reads: ['artifacts\\spec-kyc-onboarding.md  (v1.3)', 'artifacts\\merchant-service.openapi.yaml', 'docs\\adr\\ADR-007-document-storage.md', 'apps\\api\\src\\merchants\\  (12 files)'],
          design: {
            summary: 'The browser requests a **presigned PUT URL** from the API and uploads the file **straight to S3**; the API only stores metadata and drives the status machine `pending_upload → scanning → accepted | rejected`. Scan verdicts return via an HMAC-signed callback. Every transition emits an audit event.',
            arch: { top: [box('Angular', 'KycUploadComponent', 'brand', '1 presign'), box('NestJS API', 'KycController', 'teal'), box('KycService', 'status machine', 'teal'), box('PostgreSQL', 'kyc_documents', 'purple')], bottom: [under('S3 bucket', 'SSE-KMS · kyc/{m}/{doc}', '', 1, '2 PUT file'), under('Virus scanner', 'ClamAV / Lambda', '', 2, '3 verdict', true)] },
            comps: [
              comp('component', 'KycUploadComponent', 'apps/web/src/app/kyc', 'Standalone Angular component using signals; one slot per required document with progress, retry and replace.'),
              comp('server', 'KycController · KycService', 'apps/api/src/kyc', 'REST endpoints under /v1/merchants/:id/kyc/documents plus the status machine and audit events.'),
              comp('hard-drive-upload', 'KycStorageService', 'apps/api/src/storage', 'Creates short-lived presigned PUT URLs; objects are encrypted with a dedicated KMS key.'),
              comp('shield-check', 'VirusScanService', 'apps/api/src/kyc', 'Triggers scanning and accepts HMAC-signed verdict callbacks from the scanner.'),
            ],
            api: [['POST', '/v1/merchants/{id}/kyc/documents', 'Create an upload and get a presigned URL', '201 { docId, uploadUrl, expiresAt }'], ['POST', '/v1/merchants/{id}/kyc/documents/{docId}/complete', 'Confirm the upload and start scanning', '202 { status: "scanning" }'], ['GET', '/v1/merchants/{id}/kyc/documents', 'List documents with status', '200 KycDocument[]'], ['DELETE', '/v1/merchants/{id}/kyc/documents/{docId}', 'Remove a document (soft delete)', '204'], ['POST', '/internal/kyc/scan-result', 'Scanner callback (HMAC-signed)', '204']],
            model: { name: 'kyc_documents', rows: [['id', 'uuid', 'PK, default gen_random_uuid()'], ['merchant_id', 'uuid', 'FK → merchants.id · indexed · ON DELETE CASCADE'], ['type', 'text', 'business_licence | tax_certificate | director_id'], ['file_name', 'text', 'max 180 chars'], ['size_bytes', 'integer', 'CHECK ≤ 10 485 760'], ['storage_key', 'text', 'UNIQUE · kyc/{merchant_id}/{id}'], ['status', 'kyc_status', 'pending_upload (default) | scanning | accepted | rejected'], ['reject_reason', 'text', 'nullable'], ['created_at / reviewed_at', 'timestamptz', 'reviewed_at nullable']] },
          },
          tasks: [
            task('feat(kyc): add kyc_documents table, entity and shared DTOs', 'Data layer shared by the API and the web app.', 'npx nx run api:migration-check && npx nx build shared → exit 0',
              [sub('1.1', 'Migration for kyc_status and kyc_documents; KycDocument entity and repository.', ['apps/api/src/migrations/', 'apps/api/src/kyc/entities/']), sub('1.2', 'DTOs and validation constants (types, 10 MB limit) exported from libs/shared.', ['libs/shared/src/lib/kyc.dto.ts', 'libs/shared/src/index.ts'])], { state: 'done', sha: '5e2a91c' }),
            task('feat(kyc): presigned upload API, storage and scan callback', 'Endpoints, status machine, audit events and the S3 storage service.', 'npx nx test api --testPathPattern=kyc → 14 passed',
              [sub('2.1', 'KycController and KycService: create, complete, list, delete; status machine, audit events, unit tests.', ['apps/api/src/kyc/', 'apps/api/src/app.module.ts']), sub('2.2', 'KycStorageService: presigned PUT URLs (5 min TTL), SSE-KMS key, key layout kyc/{merchantId}/{docId}.', ['apps/api/src/storage/'])], { state: 'done', sha: 'c81f0d7' }),
            task('feat(kyc): KYC upload page and e2e scenarios', 'The upload page, its route and the Playwright scenarios.', 'npx nx build web && npx nx e2e web-e2e --grep @kyc → 12 passed',
              [sub('3.1', 'KycUploadComponent: three slots, progress, cancel, retry, replace; client-side validation.', ['apps/web/src/app/kyc/']), sub('3.2', 'Route and the link from the merchant profile.', ['apps/web/src/app/app.routes.ts', 'apps/web/src/app/merchant/']), sub('3.3', 'Playwright scenarios tagged @kyc (12).', ['apps/web-e2e/src/'])], { state: 'done', sha: '2b6e4a9' }),
          ],
        },
        verify: {
          checks: NX('kyc', '14/14 · 3.1s', '12/12 · 47.2s', { build: '38s' }),
          cov: ['+3.2%', 'statements · 78.4% → 81.6%'],
          e2e: [['shows the three required document slots', 1.8], ['uploads a valid PDF business licence', 3.2], ['rejects files larger than 10 MB', 2.1], ['rejects unsupported file types', 1.4], ['shows upload progress and completes', 3.9], ['retries a failed upload after a network error', 4.6], ['marks document as accepted after virus scan completes', 14.8], ['shows rejected status with the reason', 2.3], ['replaces a rejected document', 5.1], ['blocks access to another merchant\'s document', 1.9], ['writes an audit event on upload', 2.7], ['persists upload state across a page reload', 3.4]],
          shots: [
            shot('Empty state', 'Business verification', 'Upload PDF, JPG or PNG up to 10 MB each', [['Business licence', 'Drop file or browse', '', 'empty'], ['Tax certificate', 'Drop file or browse', '', 'empty'], ['Director ID', 'Drop file or browse', '', 'empty']]),
            shot('Uploading', 'Business verification', 'Upload PDF, JPG or PNG up to 10 MB each', [['Business licence', 'business-licence.pdf', '2.4 MB · 64%', 'upload'], ['Tax certificate', 'Drop file or browse', '', 'empty'], ['Director ID', 'Drop file or browse', '', 'empty']]),
            shot('Validation error', 'Business verification', 'Upload PDF, JPG or PNG up to 10 MB each', [['Business licence', 'File exceeds 10 MB', 'huge-scan.pdf · 14.2 MB — choose a smaller file', 'err'], ['Tax certificate', 'Drop file or browse', '', 'empty'], ['Director ID', 'Drop file or browse', '', 'empty']]),
            shot('All accepted', 'Business verification', 'Upload PDF, JPG or PNG up to 10 MB each', [['Business licence', 'business-licence.pdf', 'Accepted', 'ok'], ['Tax certificate', 'tax-2025.pdf', 'Accepted', 'ok'], ['Director ID', 'director-id.jpg', 'Scanning…', 'scan']], 'Submit for review'),
          ],
          media: [['activity', 'Playwright trace', 'trace.zip · 2.1 MB'], ['video', 'Screen recording', 'kyc-upload.webm · 00:47']],
        },
        review: {
          when: '21 Nov 14:51',
          summary: ['Implemented merchant KYC document upload end-to-end following plan v2. Merchants upload PDF/JPG/PNG (≤ 10 MB) **straight to S3** via short-lived presigned URLs; the API only stores metadata and drives the status machine (pending → scanning → accepted/rejected).',
            ['**API**: 4 endpoints under `/v1/merchants/:id/kyc/documents`, guarded by `MerchantAdminGuard`, audit event on every status change.', '**Web**: `KycUploadComponent` (signals, standalone) with progress, retry and replace.', '**Data**: migration creates `kyc_documents` and the `kyc_status` enum.', '**Tests**: 14 new unit tests, 12 Playwright e2e (all pass), coverage +3.2%.']],
          notes: ['Virus scan uses a ClamAV container in CI; production will use the existing scanner Lambda (tracked in LP-173).', 'HEIC is not supported, per the compliance doc; the UI copy says so.', 'Test #7 is slow (14.8s) because of the ClamAV cold start.'],
          diff: LP142_DIFF,
          pr: {
            title: 'feat(kyc): merchant KYC document upload (LP-142)',
            remote: [['codecov[bot]', 'bot', '21 Nov 15:03', null, 'Coverage on new code 84.6% (target 80%). Project coverage 78.4% → 81.6%.'], ['code owner · platform', 'owner', '22 Nov 09:12', 'apps/api/src/storage/kyc-storage.service.ts', 'Is the 5-minute TTL on the presigned URL enough for 10 MB uploads on slow mobile networks?']],
          },
          rerun: ['~ apps/web/src/app/kyc/kyc-upload.component.ts', '+ apps/web/src/assets/i18n/kyc.vi.json', '~ apps/web-e2e/src/kyc-upload.spec.ts'],
        },
        act: [['created', '20 Nov 09:10', 'Spec · KYC onboarding v1.3'], ['started', '21 Nov 13:40', 'Claude Code · opus'], ['plan', '21 Nov 13:48', 'v1'],
          ['comment', '21 Nov 13:55', null, 'Upload straight to S3 with presigned URLs — the API should never proxy the file bytes.'], ['plan', '21 Nov 14:02', 'v2'], ['approved', '21 Nov 14:20', 'v2'],
          ['commit', '21 Nov 14:37', 'Task 1 · 5e2a91c'], ['commit', '21 Nov 14:41', 'Task 2 · c81f0d7'], ['commit', '21 Nov 14:46', 'Task 3 · 2b6e4a9'], ['verified', '21 Nov 14:51', '8/8'], ['gate', '21 Nov 14:58', '7/7'], ['pr', '21 Nov 14:59', '318'],
          ['comment', '22 Nov 08:40', 'kyc.dto.ts', 'Are the allowed MIME types the ones compliance approved?'], ['reply', '22 Nov 08:41', null, 'Yes — PDF, JPEG and PNG only, per compliance doc §4.2. HEIC is intentionally not supported.']],
      },

      'LP-155': {
        stage: 'implement',
        run: Object.assign({ started: '23 Nov 10:52' }, LP_CLAUDE),
        spec: {
          desc: ['Protect the public API from abuse and noisy integrations: limit requests per API key, tell clients how much budget is left, and keep serving when the limiter itself has a problem.'],
          points: ['Default limit: **100 requests per minute** per API key; the merchant plan can raise it.', 'Sliding window, shared across API instances through Redis.', 'Fail open when Redis is unavailable, with an alert to ops.'],
          ac: [
            ['Each API key is limited to 100 requests per minute by default; limits are configurable per merchant plan.', 'unit RateLimiter · e2e #1'],
            ['Requests over the limit get 429 Too Many Requests with a Retry-After header and an RFC 7807 body.', 'e2e #2, #3'],
            ['Every response carries RateLimit-Limit, RateLimit-Remaining and RateLimit-Reset headers.', 'e2e #4'],
            ['Limits are shared across API instances, and the API keeps serving when Redis is down (fail open, alert raised).', 'e2e #5 · Testcontainers Redis stop'],
            ['Rate-limit hits are logged with the merchant id and exported as the api_rate_limited_total metric.', 'unit MetricsService'],
          ],
          arts: [['API · Public API guidelines', 'api'], ['ADR-012 · Redis for shared state', 'adr']],
          related: ['LP-161', 'LP-160'],
        },
        plan: {
          ver: 1, state: 'approved', history: [['v1', '23 Nov 10:49', 'Approved', '']],
          design: {
            summary: 'A global **RateLimitGuard** resolves the API key, asks the **sliding-window limiter** in Redis for a token and writes the `RateLimit-*` headers. Over the limit it throws a 429 Problem Details with `Retry-After`. If Redis does not answer within 50 ms the request passes and a fail-open counter raises an alert.',
            arch: { top: [box('API client', 'API key', '', 'request'), box('RateLimitGuard', 'NestJS global guard', 'teal'), box('SlidingWindowLimiter', 'libs/rate-limit', 'teal'), box('Redis', 'ZSET per key', 'purple')], bottom: [under('PlanLimitsService', 'merchant_plans', 'brand', 1, 'limit'), under('Metrics', 'api_rate_limited_total', '', 2, 'hits')] },
            comps: [comp('shield', 'RateLimitGuard', 'apps/api/src/common/rate-limit', 'Global guard: resolves the API key, takes a token, writes RateLimit-* headers, throws 429.'), comp('timer', 'SlidingWindowLimiter', 'libs/rate-limit', 'Redis ZSET sliding window, one Lua script per call; 50 ms timeout, then fail open.'), comp('sliders-horizontal', 'PlanLimitsService', 'apps/api/src/plans', 'Reads the per-plan limit with a 60 s cache; default 100 requests per minute.'), comp('activity', 'RateLimitMetrics', 'apps/api/src/metrics', 'Counter api_rate_limited_total and the fail-open alert.')],
            api: [['ALL', '/v1/*', 'Every public endpoint is rate limited by API key', '429 Problem Details + Retry-After'], ['GET', '/v1/limits', 'Current limit and remaining budget for the calling key', '200 { limit, remaining, resetAt }']],
            model: { name: 'merchant_plans', rows: [['rate_limit_per_min', 'integer', 'NOT NULL DEFAULT 100 · CHECK 10..10000 (new column)'], ['burst', 'integer', 'NOT NULL DEFAULT 20 (new column)']] },
          },
          tasks: [
            task('feat(api): add a sliding-window rate limiter backed by Redis', 'The limiter library and the Redis connection it uses.', 'npx nx test rate-limit → 18 passed',
              [sub('1.1', 'SlidingWindowLimiter with the Lua script and the 50 ms fail-open timeout; unit tests.', ['libs/rate-limit/']), sub('1.2', 'Redis module: connection, health check and test container setup.', ['apps/api/src/infra/redis/'])], { state: 'done', sha: 'b3e91c4' }),
            task('feat(api): enforce limits per API key with 429 and RateLimit headers', 'Guard, headers and per-plan limits.', 'npx nx test api --testPathPattern=rate-limit → passed',
              [sub('2.1', 'RateLimitGuard: API key resolution, RateLimit-* headers, 429 Problem Details with Retry-After.', ['apps/api/src/common/rate-limit/']),
                sub('2.2', 'Per-plan limits: migration for merchant_plans and PlanLimitsService with a 60 s cache.', ['apps/api/src/plans/', 'apps/api/src/migrations/'], { block: { tool: 'Bash', cmd: 'npx typeorm migration:run -d apps/api/src/data-source.ts', opts: ['Yes', 'Yes, and allow typeorm for this task', 'No, skip it'] }, check: 'npx nx test api --testPathPattern=plans', ok: '9 passed, 9 total' })]),
            task('feat(ops): rate-limit metrics, fail-open alert and e2e coverage', 'Observability and the end-to-end scenarios.', 'npx nx e2e api-e2e --grep @rate-limit → 5 passed',
              [sub('3.1', 'Counter api_rate_limited_total and the fail-open alert rule.', ['apps/api/src/metrics/', 'ops/alerts/']), sub('3.2', 'e2e scenarios: limit, 429, headers, shared budget, Redis down.', ['apps/api-e2e/src/rate-limit/'])]),
          ],
        },
        verify: { checks: [['lint', 'npx nx lint api', '—'], ['type', 'npx tsc --noEmit -p tsconfig.base.json', '—'], ['unit', 'npx nx test api rate-limit', '—'], ['e2e', 'npx nx e2e api-e2e --grep @rate-limit', '—'], ['build', 'npx nx build api', '—']] },
        act: [['created', '17 Nov 15:02', 'API · Public API guidelines'], ['started', '23 Nov 10:21', 'Claude Code · opus'], ['plan', '23 Nov 10:40', 'v1'], ['approved', '23 Nov 10:49', 'v1'], ['commit', '23 Nov 11:12', 'Task 1 · b3e91c4']],
      },

      'LP-158': {
        stage: 'design',
        run: Object.assign({ started: '23 Nov 10:05' }, LP_CLAUDE),
        spec: {
          desc: ['Merchants need to refund a payment from the portal and through the API, fully or in several partial refunds, without ever refunding more than was captured.'],
          points: ['Refunds go to the payment service provider (PSP) asynchronously; the PSP confirms through a webhook.', 'Every refund is idempotent on the `Idempotency-Key` header.', 'The settlement report picks refunds up as negative lines.'],
          ac: [
            ['A merchant can refund a captured payment fully or partially, several times, up to the captured amount.', 'unit RefundService · e2e #1, #2'],
            ['A refund above the remaining refundable amount is rejected with 422 and a Problem Details body.', 'e2e #3'],
            ['Repeating a request with the same Idempotency-Key returns the first refund and creates nothing new.', 'e2e #4'],
            ['Refund status moves pending → succeeded | failed from the PSP webhook; the merchant gets refund.updated.', 'e2e #5 · PSP sandbox'],
            ['Every refund writes an audit event with the admin who asked for it.', 'unit AuditService'],
          ],
          arts: [['API · Refunds', 'api'], ['ADR-009 · Audit trail', 'adr'], ['API · Webhooks v2', 'api']],
          related: ['LP-160', 'LP-151', 'LP-178'],
        },
        plan: {
          ver: 1, state: 'draft', history: [['v1', '23 Nov 10:31', 'Draft', '']],
          reads: ['artifacts\\api-refunds.md  (v1.1)', 'docs\\adr\\ADR-009-audit-trail.md', 'apps\\api\\src\\payments\\  (18 files)', 'apps\\api\\src\\psp\\  (7 files)'],
          decisions: [['Where do refunds live?', ['A refunds table linked to payments', 'Columns on the payments table'], 0], ['How are PSP failures retried?', ['Outbox with exponential backoff (reuses LP-160)', 'Retry inline in the request'], 0]],
          design: {
            summary: 'A **refunds** table records each refund against its payment. `RefundService` checks the remaining refundable amount inside a row lock on the payment, stores the refund as **pending** and hands it to the PSP through the **outbox**. The PSP webhook settles it; the merchant gets `refund.updated` through Webhooks v2.',
            arch: { top: [box('Portal / API client', 'Idempotency-Key', 'brand', 'POST refund'), box('RefundsController', 'NestJS', 'teal'), box('RefundService', 'row lock · limits', 'teal'), box('PostgreSQL', 'refunds · outbox', 'purple')], bottom: [under('PSP adapter', 'outbox worker', '', 2, 'send'), under('PSP webhook', '/internal/psp/refunds', '', 1, 'settle', true)] },
            comps: [comp('undo-2', 'RefundService', 'apps/api/src/refunds', 'Validates the amount under a row lock, applies idempotency and writes the outbox entry.'), comp('plug', 'PspRefundAdapter', 'apps/api/src/psp', 'Sends refunds to the PSP from the outbox with backoff; maps PSP errors.'), comp('webhook', 'RefundWebhookHandler', 'apps/api/src/psp', 'Verifies the PSP signature and moves the refund to succeeded or failed.'), comp('layout-list', 'RefundDialogComponent', 'apps/web/src/app/payments', 'Refund dialog on the payment detail page with the remaining amount.')],
            api: [['POST', '/v1/payments/{id}/refunds', 'Create a full or partial refund (Idempotency-Key)', '202 Refund'], ['GET', '/v1/payments/{id}/refunds', 'List the refunds of a payment', '200 Refund[]'], ['GET', '/v1/refunds/{refundId}', 'Get one refund', '200 Refund'], ['POST', '/internal/psp/refunds', 'PSP webhook (signed)', '204']],
            model: { name: 'refunds', rows: [['id', 'uuid', 'PK'], ['payment_id', 'uuid', 'FK → payments.id · indexed'], ['amount_minor', 'bigint', 'CHECK > 0'], ['currency', 'char(3)', 'same as the payment'], ['status', 'refund_status', 'pending | succeeded | failed'], ['idempotency_key', 'text', 'UNIQUE (merchant_id, idempotency_key)'], ['psp_ref', 'text', 'nullable until the PSP answers'], ['requested_by', 'uuid', 'FK → merchant_admins.id'], ['created_at / settled_at', 'timestamptz', 'settled_at nullable']] },
          },
          tasks: [
            task('feat(refunds): refunds table, entity and RefundService', 'Data layer and the amount rules.', 'npx nx test api --testPathPattern=refunds → passed',
              [sub('1.1', 'Migration for refund_status and refunds; Refund entity.', ['apps/api/src/migrations/', 'apps/api/src/refunds/entities/']), sub('1.2', 'RefundService: remaining amount under a row lock, idempotency, outbox entry; unit tests.', ['apps/api/src/refunds/'])]),
            task('feat(refunds): refunds API and PSP adapter', 'Endpoints, the outbox worker and the PSP webhook.', 'npx nx test api --testPathPattern="refunds|psp" → passed',
              [sub('2.1', 'RefundsController: create, list, get; Problem Details for 422.', ['apps/api/src/refunds/http/']), sub('2.2', 'PspRefundAdapter and the signed webhook handler.', ['apps/api/src/psp/']), sub('2.3', 'Refund dialog on the payment detail page.', ['apps/web/src/app/payments/'])]),
            task('test(refunds): e2e against the PSP sandbox and webhook events', 'End-to-end scenarios and the refund.updated event.', 'npx nx e2e web-e2e --grep @refunds → passed',
              [sub('3.1', 'refund.updated in Webhooks v2.', ['apps/api/src/webhooks/events/']), sub('3.2', 'Playwright scenarios tagged @refunds.', ['apps/web-e2e/src/refunds/'])]),
          ],
        },
        verify: { checks: NX('refunds', '—', '—') },
        act: [['created', '18 Nov 11:20', 'API · Refunds'], ['started', '23 Nov 10:05', 'Claude Code · opus'], ['asked', '23 Nov 10:12', '2'], ['answered', '23 Nov 10:20', '2'], ['plan', '23 Nov 10:31', 'v1']],
      },

      'LP-161': {
        stage: 'design',
        run: Object.assign({ started: '23 Nov 11:31' }, LP_CLAUDE),
        spec: {
          desc: ['Merchants must be able to rotate their API keys without downtime, as required by ADR-011. Today a key can only be revoked, which breaks the integration until the new key is deployed.'],
          points: ['A merchant admin creates a new key; the old one keeps working for a grace period.', 'Keys are stored hashed; the plain key is shown once.', 'Rotation and revocation are audited.'],
          ac: [
            ['A merchant admin can create a new API key while the current one keeps working.', 'e2e #1'],
            ['The old key stops working after the grace period, or at once when revoked.', 'e2e #2, #3'],
            ['The plain key is shown once; only a SHA-256 hash and the last 4 characters are stored.', 'unit ApiKeyService'],
            ['Creating, rotating and revoking a key each write an audit event.', 'unit AuditService'],
          ],
          arts: [['ADR-011 · Secrets management', 'adr'], ['API · Public API guidelines', 'api']],
          related: ['LP-155', 'LP-163'],
        },
        plan: {
          ver: 0, state: 'drafting', history: [],
          reads: ['artifacts\\adr-011-secrets-management.md  (Approved)', 'artifacts\\api-public-guidelines.md', 'apps\\api\\src\\api-keys\\  (6 files)'],
          questions: [q('How long should the old key keep working after a rotation?', [['24 hours grace period', 'Both keys work for 24 h; the old key is revoked automatically after that.'], ['Revoke the old key at once', 'Simplest, but the integration breaks until the new key is deployed.'], ['The merchant chooses (1 h – 7 days)', 'More flexible; adds a setting and its validation.']])],
          design: {
            summary: 'API keys get a **generation**: rotating creates generation n+1 and schedules the expiry of generation n after the **grace period**. Keys are stored as a SHA-256 hash plus the last 4 characters. A nightly job and the auth guard both honour `expires_at`, so an expired key fails even if the job is late.',
            arch: { top: [box('Portal', 'API keys page', 'brand', 'rotate'), box('ApiKeysController', 'NestJS', 'teal'), box('ApiKeyService', 'generations · hash', 'teal'), box('PostgreSQL', 'api_keys', 'purple')], bottom: [under('ApiKeyGuard', 'checks expires_at', '', 2, 'verify', true), under('Expiry job', 'nightly', '', 3, 'revoke')] },
            comps: [comp('key-round', 'ApiKeyService', 'apps/api/src/api-keys', 'Creates, rotates and revokes keys; hashes with SHA-256 and keeps the last 4 characters.'), comp('shield', 'ApiKeyGuard', 'apps/api/src/common/auth', 'Rejects revoked keys and keys past expires_at.'), comp('clock', 'ApiKeyExpiryJob', 'apps/api/src/jobs', 'Revokes keys past their grace period and writes the audit event.'), comp('layout-list', 'ApiKeysComponent', 'apps/web/src/app/settings/api-keys', 'Lists keys with their generation, shows a new key once, rotate and revoke actions.')],
            api: [['POST', '/v1/api-keys', 'Create a key (plain key returned once)', '201 { id, key, last4 }'], ['POST', '/v1/api-keys/{id}/rotate', 'Create the next generation; old one expires after the grace period', '201 { id, key, expiresAt }'], ['DELETE', '/v1/api-keys/{id}', 'Revoke at once', '204'], ['GET', '/v1/api-keys', 'List keys (no secrets)', '200 ApiKey[]']],
            model: { name: 'api_keys', rows: [['id', 'uuid', 'PK'], ['merchant_id', 'uuid', 'FK → merchants.id · indexed'], ['generation', 'integer', 'UNIQUE (merchant_id, generation)'], ['key_hash', 'bytea', 'SHA-256 · UNIQUE'], ['last4', 'char(4)', ''], ['expires_at', 'timestamptz', 'nullable · set on rotation'], ['revoked_at', 'timestamptz', 'nullable']] },
          },
          tasks: [
            task('feat(api-keys): key generations, hashing and expiry', 'Data model, service and the guard.', 'npx nx test api --testPathPattern=api-keys → passed',
              [sub('1.1', 'Migration: generation, key_hash, last4, expires_at on api_keys.', ['apps/api/src/migrations/']), sub('1.2', 'ApiKeyService and ApiKeyGuard with unit tests.', ['apps/api/src/api-keys/', 'apps/api/src/common/auth/'])]),
            task('feat(api-keys): rotate endpoint, expiry job and settings page', 'API, nightly job and the portal page.', 'npx nx build api web → exit 0',
              [sub('2.1', 'Rotate and revoke endpoints; nightly expiry job.', ['apps/api/src/api-keys/http/', 'apps/api/src/jobs/']), sub('2.2', 'API keys page: show once, rotate, revoke.', ['apps/web/src/app/settings/api-keys/'])]),
            task('test(api-keys): e2e for rotation and the grace period', 'End-to-end scenarios with a fake clock.', 'npx nx e2e web-e2e --grep @api-keys → passed',
              [sub('3.1', 'Playwright scenarios tagged @api-keys.', ['apps/web-e2e/src/api-keys/'])]),
          ],
        },
        verify: { checks: NX('api-keys', '—', '—') },
        act: [['created', '19 Nov 16:45', 'ADR-011 · Secrets management'], ['started', '23 Nov 11:31', 'Claude Code · opus']],
      },

      'LP-159': {
        stage: 'verify',
        run: { cli: 'codex', master: 'gpt-6-luna', sub: 'gpt-6-luna-mini', parallel: 2, base: 'develop', started: '23 Nov 09:40' },
        spec: {
          desc: ['On the transactions list, page 2 starts one row too late and the last page shows a row from the previous page. The total in the footer also ignores the status filter.'],
          points: ['Reported by Lotus Financial ops on 20 Nov (ticket OPS-4471).', 'Affects the portal and `GET /v1/transactions`.'],
          ac: [
            ['Page 2 starts right after the last row of page 1: no gap, no duplicate.', 'unit repository · e2e #1'],
            ['The last page shows only the remaining rows and the total matches the active filters.', 'e2e #2, #3'],
            ['The page query parameter stays 1-based and backward compatible for API clients.', 'unit controller'],
          ],
          arts: [['API · Settlement reports', 'api']],
          related: ['LP-140', 'LP-165'],
        },
        plan: {
          ver: 1, state: 'approved', history: [['v1', '23 Nov 09:46', 'Approved', '']],
          design: {
            summary: 'The repository multiplies the **1-based** page by the size, so every page after the first skips one page boundary row, and the count query does not reuse the filters. Fix the offset in one place, reuse the `where` for the count, and make the web paginator send 1-based pages.',
            comps: [comp('database', 'TransactionsRepository', 'apps/api/src/transactions', 'Offset (page - 1) × size; count with the same filters.'), comp('table', 'TransactionsListComponent', 'apps/web/src/app/transactions', 'Sends 1-based pages and computes the range label from the API page.')],
            api: [['GET', '/v1/transactions?page&size&status', 'Unchanged contract; page stays 1-based', '200 Page<Transaction>']],
          },
          tasks: [
            task('fix(transactions): 1-based offset and filtered count in the list query', 'API and web paginator.', 'npx nx test api --testPathPattern=transactions → passed',
              [sub('1.1', 'Repository offset and count; regression tests.', ['apps/api/src/transactions/']), sub('1.2', 'Paginator sends 1-based pages; range label.', ['apps/web/src/app/transactions/'])], { state: 'done', sha: 'e47c2d0' }),
          ],
        },
        verify: {
          attempt: 1,
          checks: [['unit', 'npx nx test api --testPathPattern=transactions', '11/11 · 2.4s'], ['e2e', 'npx nx e2e web-e2e --grep @transactions', '9/9 · 21.6s']],
          fail: [1, 4],
          notes: { 1: 'Page 3 of 3 shows 24 rows, expected 23 (total 73); footer total 81 with status = settled.', 4: '2 of 9 failed: last page row count · footer total with a status filter' },
          fix: ['● Read  .procheck\\features\\LP-159\\evidence\\verify.md', '● Read  apps\\api\\src\\transactions\\transactions.repository.ts', '  ~ count({ where: { merchantId } }) → count({ where })', '  ~ pages: Math.ceil(total / size) + 1 → Math.max(1, Math.ceil(total / size))'],
          fixCmd: 'npx nx test api --testPathPattern=transactions',
          cov: ['+0.6%', 'transactions module · 84.1% → 84.7%'],
          e2e: [['page 2 starts after the last row of page 1', 2.1], ['last page shows only the remaining rows', 2.4], ['footer total follows the status filter', 1.9], ['changing the page size keeps the first row', 2.2], ['deep link ?page=3 opens page 3', 1.7], ['empty filter result shows the empty state', 1.2], ['sorts by date then id', 2.6], ['keeps the page after a refresh', 3.1], ['API: page=0 is rejected with 400', 0.8]],
          shots: [
            shot('Page 2', 'Transactions', 'Settled · 73 results', [['Rows 26–50', 'TX-2026-11-0026 … TX-2026-11-0050', '25 rows', 'ok'], ['Previous page last row', 'TX-2026-11-0025', 'not repeated', 'ok']]),
            shot('Last page', 'Transactions', 'Settled · 73 results', [['Rows 51–73', 'TX-2026-11-0051 … TX-2026-11-0073', '23 rows', 'ok'], ['Footer', '51–73 of 73', '', 'ok']]),
          ],
          media: [['activity', 'Playwright trace', 'trace.zip · 1.4 MB']],
        },
        review: {
          when: 'after the fix',
          summary: ['Fixed the off-by-one on the transactions list. The repository now computes the offset from the 1-based page, the count reuses the same filters, and the web paginator sends 1-based pages.',
            ['**API**: offset `(page - 1) × size`, filtered count, `pages` never below 1.', '**Web**: paginator and range label follow the API page.', '**Tests**: 2 new repository tests; e2e @transactions 9/9 after the fixer\'s change.']],
          notes: ['The first attempt failed 2 checks: the count still ignored the status filter. The fixer changed only the count query.', 'API clients that sent page=0 now get 400; no merchant integration does that (checked in the access logs of the last 30 days).'],
          diff: LP159_DIFF,
          pr: { title: 'fix(transactions): 1-based offset and filtered count (LP-159)' },
        },
        act: [['created', '20 Nov 16:12', 'OPS-4471'], ['started', '23 Nov 09:40', 'Codex · gpt-6-luna'], ['plan', '23 Nov 09:44', 'v1'], ['approved', '23 Nov 09:46', 'v1'], ['commit', '23 Nov 10:02', 'Task 1 · e47c2d0'], ['failed', '23 Nov 10:09', '3/5']],
      },

      'LP-151': {
        stage: 'gateway',
        run: { cli: 'codex', master: 'gpt-6-luna', sub: 'gpt-6-luna-mini', parallel: 2, base: 'develop', started: '19 Nov 14:05' },
        spec: {
          desc: ['Finance teams of our merchants reconcile settlements in spreadsheets. Let them export a settlement report for any period as CSV or XLSX, with the same columns and totals as the screen.'],
          points: ['Up to **31 days** per export; larger ranges are split by month.', 'Amounts keep 2 decimals and the merchant currency; dates are in the merchant time zone.', 'Exports are generated server-side and downloaded with a short-lived link.'],
          ac: [
            ['A merchant admin can export the settlements of a chosen period as CSV or XLSX from the settlement report page.', 'e2e #1, #2'],
            ['The file has the same columns, row count and totals as the report on screen.', 'unit SettlementExportService · e2e #3'],
            ['Amounts keep 2 decimals, the currency column and the merchant time zone.', 'unit csv.writer, xlsx.writer'],
            ['Ranges over 31 days are rejected with a clear message.', 'e2e #4'],
            ['Only admins of the owning merchant can download the file; the link expires after 5 minutes.', 'e2e #5 · unit ExportLinkService'],
          ],
          arts: [['API · Settlement reports', 'api'], ['ADR-007 · Document storage (S3 + SSE-KMS)', 'adr']],
          related: ['LP-165', 'LP-159', 'LP-142'],
        },
        plan: {
          ver: 1, state: 'approved', history: [['v1', '19 Nov 14:18', 'Approved', '']],
          design: {
            summary: '`SettlementExportService` reuses the **report query** of the settlement page, streams the rows into a **CSV or XLSX writer**, stores the file in S3 and returns a **5-minute download link**. The web page adds an Export menu next to the period picker.',
            arch: { top: [box('Angular', 'SettlementReportPage', 'brand', 'export'), box('ExportController', 'NestJS', 'teal'), box('SettlementExportService', 'csv · xlsx writers', 'teal'), box('PostgreSQL', 'settlements', 'purple')], bottom: [under('S3 bucket', 'exports/{m}/{id}', '', 2, 'file'), under('ExportLinkService', 'signed URL · 5 min', '', 1, 'link')] },
            comps: [
              comp('file-spreadsheet', 'SettlementExportService', 'apps/api/src/settlement/export', 'Runs the report query and streams rows to the chosen writer.'),
              comp('table', 'CsvWriter · XlsxWriter', 'apps/api/src/settlement/export', 'Same columns as the screen; 2 decimals, currency, merchant time zone.'),
              comp('link', 'ExportLinkService', 'apps/api/src/storage', 'Signed S3 link that expires after 5 minutes.'),
              comp('download', 'Export menu', 'apps/web/src/app/settlement', 'CSV or XLSX for the current period; shows progress and errors.'),
            ],
            api: [['POST', '/v1/merchants/{id}/settlements/exports', 'Create an export for a period and format', '201 { exportId, url, expiresAt }'], ['GET', '/v1/merchants/{id}/settlements/exports/{exportId}', 'Export status and a fresh link', '200 { status, url }']],
          },
          tasks: [
            task('feat(settlement): export service with CSV and XLSX writers', 'API, writers and the download link.', 'npx nx test api --testPathPattern=settlement → passed',
              [sub('1.1', 'SettlementExportService, ExportController and the period check.', ['apps/api/src/settlement/export/']), sub('1.2', 'ExportLinkService: signed S3 link, 5 minutes.', ['apps/api/src/storage/'])], { state: 'done', sha: '7a1c3e2' }),
            task('feat(settlement): export menu on the settlement report page', 'Web menu and e2e scenarios.', 'npx nx e2e web-e2e --grep @settlement → passed',
              [sub('2.1', 'Export menu, progress and errors.', ['apps/web/src/app/settlement/']), sub('2.2', 'Playwright scenarios tagged @settlement.', ['apps/web-e2e/src/'])], { state: 'done', sha: '3f9d0b8' }),
          ],
        },
        verify: {
          checks: NX('settlement', '12/12 · 2.6s', '5/5 · 18.4s'),
          e2e: [['exports the current period as CSV', 3.1], ['exports the current period as XLSX', 3.6], ['totals in the file match the screen', 4.2], ['rejects a range over 31 days', 1.8], ['another merchant cannot open the link', 2.1]],
          shots: [
            shot('Export menu', 'Settlement report', 'Nov 1 – Nov 30 · VND', [['Export', 'CSV (comma separated)', '', 'ok'], ['', 'XLSX (Excel)', '', 'ok']], 'Export'),
            shot('Range too long', 'Settlement report', 'Oct 1 – Nov 30 · VND', [['Period', 'Choose 31 days or fewer', 'The range has 61 days', 'err']]),
          ],
          media: [['activity', 'Playwright trace', 'trace.zip · 1.2 MB'], ['file-spreadsheet', 'Sample export', 'settlements-2026-11.xlsx · 48 KB']],
        },
        gate: {
          fail: { coverage: '71.2% on new code (< 80%) · writers untested', sast: '1 high · CSV formula injection in csv.writer.ts:41' },
          fixed: { coverage: '86.0% on new code', sast: '0 high · 0 medium' },
          fix: ['● Read  .procheck\\features\\LP-151\\evidence\\gate.md', '● Read  apps\\api\\src\\settlement\\export\\csv.writer.ts', '  ~ apps/api/src/settlement/export/csv.writer.ts  escape cells that start with = + - @', '  + apps/api/src/settlement/export/csv.writer.spec.ts  (9 tests)', '  + apps/api/src/settlement/export/xlsx.writer.spec.ts  (6 tests)'],
          fixCmd: 'npx nx test api --coverage --testPathPattern=settlement/export',
          findings: [['note', 'apps/api/src/settlement/export/settlement-export.service.ts:57', 'Loads one month into memory; fine up to the 31-day limit (about 31,000 rows). Stream if the limit grows.'], ['nit', 'apps/api/src/settlement/export/xlsx.writer.ts:12', 'SHEET_NAME should be a module constant, per the naming conventions.']],
        },
        review: {
          summary: ['Added settlement exports as CSV and XLSX following the approved design. The export reuses the report query, so the file always matches the screen.',
            ['**API**: `POST /v1/merchants/:id/settlements/exports` with a 5-minute signed link.', '**Web**: Export menu next to the period picker.', '**Security**: CSV cells that start with `= + - @` are escaped (found by the gate).', '**Tests**: 27 unit tests, 5 e2e; coverage on new code 86%.']],
          notes: ['The gate failed once: coverage on new code was 71% and Semgrep flagged CSV formula injection. The fixer added writer tests and escaping.', 'XLSX uses exceljs, already a dependency of the reports module.'],
          diff: LP151_DIFF,
          pr: { title: 'feat(settlement): export settlement reports as CSV and XLSX (LP-151)' },
        },
        act: [['created', '15 Nov 10:02', 'API · Settlement reports'], ['started', '19 Nov 14:05', 'Codex · gpt-6-luna'], ['plan', '19 Nov 14:12', 'v1'], ['approved', '19 Nov 14:18', 'v1'],
          ['commit', '19 Nov 14:39', 'Task 1 · 7a1c3e2'], ['commit', '19 Nov 14:55', 'Task 2 · 3f9d0b8'], ['verified', '19 Nov 15:04', '10/10'], ['gatefail', '19 Nov 15:11', '5/7']],
      },

      'LP-144': {
        stage: 'devtest',
        run: { cli: 'codex', master: 'gpt-6-luna', sub: 'gpt-6-luna-mini', parallel: 2, base: 'develop', started: '17 Nov 09:20' },
        spec: {
          desc: ['Payout dates on the payouts list and in the payout e-mail are shown one day early for merchants in Asia/Ho_Chi_Minh, because the API formats the UTC midnight of the payout date.'],
          points: ['Reported by two merchants on 16 Nov (OPS-4402).', 'Affects `GET /v1/payouts`, the payouts list and the payout e-mail.'],
          ac: [
            ['The payouts list shows the payout date in the merchant time zone.', 'e2e #1'],
            ['The payout e-mail shows the same date as the list.', 'unit PayoutMailer'],
            ['The API returns payout dates as plain dates (YYYY-MM-DD), not UTC timestamps.', 'unit PayoutsController · e2e #2'],
          ],
          arts: [['API · Settlement reports', 'api']],
          related: ['LP-165', 'LP-151'],
        },
        plan: {
          ver: 1, state: 'approved', history: [['v1', '17 Nov 09:31', 'Approved', '']],
          design: {
            summary: 'Payout dates are calendar dates, not instants. Store and return them as **`date`** (`YYYY-MM-DD`), format them with the **merchant time zone** only where a time is shown, and reuse one formatter in the web app and the mailer.',
            comps: [comp('calendar', 'PayoutsRepository', 'apps/api/src/payouts', 'Returns payout_date as a plain date.'), comp('mail', 'PayoutMailer', 'apps/api/src/mail', 'Formats the date with the shared formatter.'), comp('table', 'PayoutsListComponent', 'apps/web/src/app/payouts', 'Shows the plain date; no time zone shift.')],
            api: [['GET', '/v1/payouts', 'payoutDate becomes YYYY-MM-DD', '200 Page<Payout>']],
          },
          tasks: [
            task('fix(payouts): return payout dates as plain dates in the merchant time zone', 'API, mailer and list.', 'npx nx test api --testPathPattern=payouts → passed',
              [sub('1.1', 'Repository, controller and mailer.', ['apps/api/src/payouts/', 'apps/api/src/mail/']), sub('1.2', 'Payouts list and the shared date formatter.', ['apps/web/src/app/payouts/', 'libs/shared/src/lib/dates.ts'])], { state: 'done', sha: '91be4f3' }),
          ],
        },
        verify: {
          checks: NX('payouts', '18/18 · 2.9s', '6/6 · 14.2s'),
          e2e: [['shows the payout date in the merchant time zone', 2.4], ['API returns plain dates', 1.1], ['date matches between list and detail', 2.6], ['sorts payouts by date', 2.2], ['filters payouts by month', 3.1], ['shows the empty state', 1.2]],
          shots: [shot('Payouts list', 'Payouts', 'Asia/Ho_Chi_Minh · VND', [['Payout 25 Nov', '25/11/2026 · 128,400,000 ₫', 'Paid', 'ok'], ['Payout 18 Nov', '18/11/2026 · 96,250,000 ₫', 'Paid', 'ok']])],
          media: [['activity', 'Playwright trace', 'trace.zip · 0.9 MB']],
        },
        gate: { findings: [['nit', 'libs/shared/src/lib/dates.ts:8', 'Add a short example to the formatter name test; otherwise matches the design.']] },
        review: {
          when: '18 Nov 10:05',
          summary: ['Payout dates are now plain calendar dates, so they no longer shift by a day in Asia/Ho_Chi_Minh.', ['**API**: `payoutDate` is `YYYY-MM-DD`.', '**Web and e-mail**: one shared formatter.', '**Tests**: 3 new unit tests; e2e @payouts 6/6.']],
          notes: ['API clients that parsed `payoutDate` as a timestamp still work: a plain date parses as UTC midnight.'],
          diff: LP144_DIFF,
          pr: { title: 'fix(payouts): plain payout dates in the merchant time zone (LP-144)', remote: [['code owner · payments', 'owner', '18 Nov 11:20', 'apps/api/src/payouts/payouts.repository.ts', 'Looks right. Please keep the column type change out of this PR; it is a separate migration.'], ['Procheck', 'bot', '18 Nov 11:24', null, 'Answered by the master: the column stays timestamptz; only the API format changes.']] },
        },
        devtest: {
          build: '#1287', commit: '91be4f3',
          explore: ['Open Payouts as a merchant in Asia/Ho_Chi_Minh and compare the latest payout date with the bank statement.', 'Open the latest payout e-mail on dev Mailpit and check the date.', 'Switch the merchant to Asia/Singapore and reload Payouts.'],
        },
        act: [['created', '16 Nov 17:40', 'OPS-4402'], ['started', '17 Nov 09:20', 'Codex · gpt-6-luna'], ['plan', '17 Nov 09:27', 'v1'], ['approved', '17 Nov 09:31', 'v1'], ['commit', '17 Nov 09:58', 'Task 1 · 91be4f3'],
          ['verified', '17 Nov 10:06', '9/9'], ['gate', '17 Nov 10:13', '7/7'], ['pr', '17 Nov 10:14', '316'], ['merged', '18 Nov 14:02', '316'], ['deployed', '18 Nov 14:11', '#1287']],
      },

      'LP-163': {
        stage: 'queued',
        run: LP_CLAUDE,
        spec: {
          desc: ['Merchant admins can move money and change payout accounts, so their sign-in needs a second factor. Add time-based one-time passwords (TOTP) with an authenticator app, as required by the admin security spec.'],
          points: ['Works with any RFC 6238 authenticator (Google Authenticator, Microsoft Authenticator, 1Password).', '10 one-time recovery codes at enrolment.', 'Mandatory for admins of merchants with payouts enabled, from the next sign-in.'],
          ac: [
            ['A merchant admin can enrol an authenticator app by scanning a QR code and confirming a 6-digit code.', 'e2e #1'],
            ['After enrolment, sign-in asks for a TOTP code; a wrong code is rejected and 5 wrong codes lock the account for 15 minutes.', 'e2e #2, #3'],
            ['The admin gets 10 one-time recovery codes at enrolment; each works once.', 'e2e #4 · unit TotpService'],
            ['TOTP secrets are encrypted at rest with the KMS key from ADR-011 and never returned by the API after enrolment.', 'unit TotpService · API response check'],
            ['Enrolling, disabling and using a recovery code each write an audit event.', 'unit AuditService · e2e #5'],
          ],
          arts: [['Spec · Admin security', 'spec'], ['ADR-011 · Secrets management', 'adr'], ['ADR-009 · Audit trail', 'adr']],
          related: ['LP-161', 'LP-173', 'LP-138'],
        },
        plan: {
          ver: 0, state: 'none', history: [],
          reads: ['artifacts\\spec-admin-security.md  (v2.0)', 'docs\\adr\\ADR-011-secrets-management.md', 'apps\\api\\src\\auth\\  (14 files)', 'apps\\web\\src\\app\\auth\\  (9 files)'],
          design: {
            summary: 'Enrolment creates a TOTP secret, encrypts it with the **KMS key from ADR-011** and returns it once as an `otpauth://` URI for the QR code, with 10 hashed **recovery codes**. Sign-in becomes two steps: the password returns a short-lived **challenge ticket**, and the TOTP code exchanges it for the session. Five wrong codes lock the admin for 15 minutes.',
            arch: { top: [box('Angular', 'TwoFactorSetup · LoginOtp', 'brand', 'enrol / code'), box('AuthController', 'challenge ticket', 'teal'), box('TotpService', 'otplib · lockout', 'teal'), box('PostgreSQL', 'admin_totp', 'purple')], bottom: [under('KMS', 'secret encryption', '', 2, 'encrypt'), under('AuditService', 'ADR-009', '', 1, 'events')] },
            comps: [comp('key-round', 'TotpService', 'apps/api/src/auth/totp', 'Generates and encrypts secrets, checks codes and recovery codes, counts failures and locks.'), comp('log-in', 'AuthService', 'apps/api/src/auth', 'Password step returns a 5-minute challenge ticket when TOTP is enabled.'), comp('qr-code', 'TwoFactorSetupComponent', 'apps/web/src/app/security', 'QR code, confirm step and the recovery codes to download.'), comp('rectangle-ellipsis', 'LoginOtpComponent', 'apps/web/src/app/auth', 'Second sign-in step with the 6-digit input and the recovery-code link.')],
            api: [['POST', '/v1/admins/me/totp', 'Start enrolment: otpauth URI and recovery codes (once)', '201 { otpauth, recovery[] }'], ['POST', '/v1/admins/me/totp/confirm', 'Confirm with a 6-digit code', '204'], ['POST', '/v1/auth/challenge', 'Exchange ticket + code for a session', '200 Session · 401 · 429'], ['DELETE', '/v1/admins/me/totp', 'Disable (needs a current code)', '204']],
            model: { name: 'admin_totp', rows: [['admin_id', 'uuid', 'PK · FK → merchant_admins.id'], ['secret', 'bytea', 'KMS-encrypted'], ['recovery', 'text[]', '10 SHA-256 hashes; used ones removed'], ['confirmed', 'boolean', 'default false'], ['failed_attempts', 'smallint', 'reset on success'], ['locked_until', 'timestamptz', 'nullable']] },
          },
          tasks: [
            task('feat(auth): TOTP secrets, recovery codes and admin_totp table', 'Data model and the TOTP service.', 'npx nx test api --testPathPattern=totp → passed',
              [sub('1.1', 'TotpService: secrets with KMS, code and recovery-code checks, lockout; unit tests.', ['apps/api/src/auth/totp/']), sub('1.2', 'Migration for admin_totp.', ['apps/api/src/migrations/'])]),
            task('feat(auth): require a TOTP code at admin sign-in', 'Two-step sign-in and the setup page.', 'npx nx build api web → exit 0',
              [sub('2.1', 'AuthService and AuthController: challenge ticket and the code step.', ['apps/api/src/auth/auth.service.ts', 'apps/api/src/auth/auth.controller.ts']), sub('2.2', 'Setup page and the sign-in code step.', ['apps/web/src/app/security/', 'apps/web/src/app/auth/'])]),
            task('test(auth): e2e for enrolment, sign-in and recovery codes', 'End-to-end scenarios with a TOTP fixture.', 'npx nx e2e web-e2e --grep @2fa → passed',
              [sub('3.1', 'Playwright scenarios tagged @2fa with a TOTP fixture.', ['apps/web-e2e/src/auth/'])]),
          ],
        },
        verify: {
          checks: NX('totp', '16/16 · 2.8s', '5/5 · 18.4s'),
          cov: ['+1.9%', 'statements · 81.6% → 83.5%'],
          e2e: [['enrols an authenticator app', 4.2], ['asks for a code at sign-in', 3.1], ['locks the account after 5 wrong codes', 4.8], ['signs in with a recovery code once', 3.6], ['writes audit events', 2.7]],
          shots: [
            shot('Scan the QR code', 'Two-factor authentication', 'Scan with your authenticator app, then enter the code', [['Authenticator app', 'otpauth://totp/Lotus Pay:ops@lotus', 'QR shown', 'ok'], ['6-digit code', 'Enter the code from the app', '', 'empty']]),
            shot('Recovery codes', 'Two-factor authentication', 'Save these codes somewhere safe', [['Recovery codes', '10 codes · each works once', 'Download', 'ok'], ['Status', 'Two-factor is on', 'Enabled', 'ok']], 'Done'),
            shot('Account locked', 'Sign in', 'Enter the code from your authenticator app', [['6-digit code', 'Too many wrong codes', 'Locked for 15 minutes', 'err']]),
          ],
          media: [['activity', 'Playwright trace', 'trace.zip · 1.8 MB'], ['video', 'Screen recording', 'two-factor.webm · 00:38']],
        },
        review: {
          summary: ['Added TOTP two-factor sign-in for merchant admins following the approved plan. Secrets are encrypted with the KMS key from ADR-011 and are never returned after enrolment; sign-in is now password, then a 6-digit code exchanged for the session.',
            ['**API**: `TotpService` (enrol, confirm, verify, lockout), challenge ticket in `AuthService`.', '**Web**: setup page with QR code and recovery codes; second sign-in step.', '**Data**: `admin_totp` table.', '**Tests**: 16 unit tests, 5 Playwright e2e (all pass), coverage +1.9%.']],
          notes: ['Enforcement for merchants with payouts is behind the flag `admin.totp.required`, off until support has the runbook.', 'Clock drift: codes are accepted one step before and after (±30 s).'],
          diff: LP163_DIFF,
          pr: { title: 'feat(auth): TOTP two-factor sign-in for merchant admins (LP-163)' },
        },
        act: [['created', '19 Nov 10:30', 'Spec · Admin security'], ['comment', '21 Nov 17:05', null, 'Keep the enforcement behind a flag until support has the runbook.']],
      },
    },

    'mekong': {
      'MR-104': {
        stage: 'queued',
        run: { cli: 'claude', master: 'opus', sub: 'sonnet', parallel: 3, base: 'develop' },
        spec: {
          desc: ['Shoppers and the storefront need one catalogue API: list products with free-text search, filters and paging. It is the first feature of the MVP and unblocks the storefront pages (MR-105) and the cart (MR-106).'],
          points: ['Lives in **inventory-service** (bounded context Catalog, see the architecture overview).', 'Read model in PostgreSQL; no new infrastructure.', 'Vietnamese text search must ignore accents.'],
          ac: [
            ['GET /api/v1/products returns active products with paging (page, size ≤ 100) and the total count.', 'integration ProductSearchIT · e2e #1'],
            ['Free-text search matches name, brand and SKU, accent-insensitive ("ao thun" finds "Áo thun").', 'integration ProductSearchIT · e2e #2'],
            ['Filters: category, brand, price range and in-stock; filters combine with AND.', 'integration ProductSearchIT · e2e #3, #4'],
            ['Sorting by relevance, price and newest; p95 latency under 300 ms on 50,000 products.', 'k6 tests/perf/catalog-search.js'],
            ['Errors use RFC 7807 Problem Details; the endpoint is in the service\'s OpenAPI document.', 'e2e #5, #6 · openapi lint'],
          ],
          arts: [['API · Catalogue', 'api'], ['Architecture overview', 'adr'], ['UI spec · Storefront', 'ui']],
          related: ['MR-105', 'MR-106', 'MR-111'],
        },
        plan: {
          ver: 0, state: 'none', history: [],
          reads: ['artifacts\\api-catalogue.md  (v1.0)', 'docs\\2.architecture-overview.md  §3 Catalog', 'inventory-service\\src\\main\\java\\vn\\mekong\\inventory\\  (41 files)', 'inventory-service\\src\\main\\resources\\db\\migration\\  (V1–V13)'],
          design: {
            summary: 'A **materialized view** `catalog.product_search` joins products, current prices and stock, with an accent-free `tsvector` and a GIN index. `ProductSearchRepository` builds one parameterised query from the filters; `ProductController` exposes `GET /api/v1/products` with RFC 7807 errors. The view refreshes on the `PriceChanged` and `StockChanged` events.',
            arch: { top: [box('storefront-web', 'BFF', 'brand', 'GET products'), box('ProductController', 'inventory-service', 'teal'), box('ProductSearchRepository', 'JDBC · SearchSql', 'teal'), box('PostgreSQL', 'catalog.product_search', 'purple')], bottom: [under('Service Bus', 'PriceChanged · StockChanged', '', 3, 'refresh', true)] },
            comps: [comp('server', 'ProductController', 'catalog/api', 'GET /api/v1/products and /{sku}; validation and Problem Details.'), comp('search', 'ProductSearchRepository', 'catalog/search', 'One parameterised query for text, filters, sort and paging.'), comp('database', 'product_search view', 'db/migration/V14', 'Materialized view with unaccent tsvector and GIN index.'), comp('refresh-cw', 'SearchViewRefresher', 'catalog/search', 'Refreshes the view concurrently on price and stock events.')],
            api: [['GET', '/api/v1/products?text&category&brand&minPrice&maxPrice&inStock&sort&page&size', 'Search and filter the catalogue', '200 PageResponse<ProductView>'], ['GET', '/api/v1/products/{sku}', 'One product', '200 ProductView · 404 Problem']],
            model: { name: 'catalog.product_search', rows: [['sku', 'text', 'unique index'], ['name / brand', 'text', ''], ['category_id', 'text', 'indexed'], ['price', 'numeric(12,0)', 'VND, from pricing_read.current_price'], ['in_stock', 'boolean', 'on_hand > 0'], ['search_vector', 'tsvector', 'unaccent(name, brand, sku) · GIN']] },
          },
          tasks: [
            task('feat(catalog): product search read model and Flyway migration', 'The view, the domain record and the refresher.', 'mvn -q -B -pl inventory-service flyway:validate compile → BUILD SUCCESS',
              [sub('1.1', 'V14 migration: unaccent, product_search view, GIN index.', ['inventory-service/src/main/resources/db/migration/']), sub('1.2', 'ProductView record and SearchViewRefresher on Service Bus events.', ['inventory-service/src/main/java/vn/mekong/inventory/catalog/domain/'])]),
            task('feat(catalog): GET /api/v1/products with search, filters and paging', 'Controller and the search query.', 'mvn -q -B -pl inventory-service test → passed',
              [sub('2.1', 'ProductController, ProductQuery validation and Problem Details.', ['inventory-service/src/main/java/vn/mekong/inventory/catalog/api/']), sub('2.2', 'ProductSearchRepository with SearchSql.', ['inventory-service/src/main/java/vn/mekong/inventory/catalog/search/'])]),
            task('test(catalog): Testcontainers integration tests, OpenAPI and k6 check', 'Integration tests, contract and performance.', 'mvn -q -B -pl inventory-service verify → BUILD SUCCESS',
              [sub('3.1', 'ProductSearchIT with Testcontainers PostgreSQL and 50,000 seeded products.', ['inventory-service/src/test/java/vn/mekong/inventory/catalog/']), sub('3.2', 'OpenAPI paths and the k6 script.', ['docs/openapi/', 'tests/perf/'])]),
          ],
        },
        verify: {
          checks: MVN,
          cov: ['+4.1%', 'inventory-service · 61.2% → 65.3%'],
          e2e: [['lists products with paging', 1.4], ['finds accented names without accents', 1.6], ['filters by brand and in-stock', 1.5], ['filters by price range', 1.3], ['returns 400 Problem Details for size=500', 0.9], ['returns 404 Problem Details for an unknown SKU', 0.8]],
          shots: [],
          media: [['file-json', 'API responses', 'responses.json · 14 samples'], ['gauge', 'k6 report', 'catalog-search.html · p95 212 ms']],
        },
        review: {
          summary: ['Added the catalogue search API to inventory-service following the approved plan: `GET /api/v1/products` with accent-insensitive text search, filters, sorting and paging, backed by a materialized view.',
            ['**API**: `ProductController` with validation and RFC 7807 errors.', '**Data**: Flyway V14 creates `catalog.product_search` with a GIN index.', '**Tests**: 38 tests incl. Testcontainers integration; k6 p95 212 ms on 50,000 products.']],
          notes: ['The view refreshes concurrently on PriceChanged and StockChanged; a price change shows within about 2 seconds.', 'No UI in this task: the evidence is API responses and the k6 report.'],
          diff: MR104_DIFF,
          pr: { title: 'feat(catalog): product search API with filters and paging (MR-104)' },
        },
        act: [['created', '1 Dec 09:10', 'SOW · Omnichannel v1.0']],
      },
    },
  };

  const CODEX = { cli: 'codex', master: 'gpt-6-luna', sub: 'gpt-6-luna-mini', parallel: 2, base: 'develop' };
  const GATE_NX = [['build', 'npx nx build api web', '41s', 'build.log'], ['lint', 'npx nx lint api web · tsc --noEmit', '0 errors · 2 warnings', 'lint.sarif'], ['coverage', 'npx nx affected -t test --coverage', '86% on new code', 'coverage' + '\\' + 'lcov-report'],
    ['sast', 'CodeQL · Semgrep p/owasp-top-ten', '0 high · 0 medium', 'codeql.sarif'], ['secrets', 'gitleaks detect --log-opts develop..HEAD', '0 leaks', 'gitleaks.json'], ['deps', 'npm audit --omit=dev · license-checker', '0 high CVEs · licences OK', 'deps.json'], ['reviewer', 'reviewer agent · conventions + design.md', '0 blocking', 'review.md']];
  const GATE_MVN = [['build', 'mvn -B -am package', 'BUILD SUCCESS · 52s', 'build.log'], ['lint', 'mvn spotless:check · compile -Werror', 'clean', 'spotless.txt'], ['coverage', 'mvn verify · JaCoCo (new code)', '88% on new code', 'jacoco' + '\\' + 'index.html'],
    ['sast', 'CodeQL · Semgrep p/java', '0 high · 0 medium', 'codeql.sarif'], ['secrets', 'gitleaks detect --log-opts develop..HEAD', '0 leaks', 'gitleaks.json'], ['deps', 'OWASP dependency-check · licences', '0 high CVEs · licences OK', 'dependency-check.html'], ['reviewer', 'reviewer agent · conventions + design.md', '0 blocking', 'review.md']];
  const EXPLORE = ['Walk through the main path of the feature on dev as a real user.', 'Try one edge case from the acceptance criteria.', 'Check the screens or messages in Vietnamese.'];
  PC.data.featureDefaults = {
    'lotus-pay': {
      run: { claude: LP_CLAUDE, codex: CODEX }, checks: NX('{tag}', 'Passed', 'Passed'), gate: GATE_NX,
      ci: [['ci / build', '3m 12s'], ['ci / test', '4m 48s'], ['CodeQL', '2m 05s'], ['procheck / gate', '7/7']],
      devtest: { build: '#1291', smoke: [['health check /api/health', 0.4], ['merchant admin signs in', 2.8], ['dashboard loads', 1.9], ['transactions list loads', 2.2]], explore: EXPLORE },
      prUrl: 'github.com/lotus-fin/lotus-pay-portal/pull/{n}', today: '23 Nov',
    },
    'mekong': {
      run: { claude: { cli: 'claude', master: 'opus', sub: 'sonnet', parallel: 3, base: 'develop' }, codex: CODEX }, checks: MVN.map(c => [c[0], c[1].replace('@catalog', '@{tag}'), 'Passed']), gate: GATE_MVN,
      ci: [['ci-build', '4m 40s'], ['ci-test', '6m 02s'], ['CodeQL', '3m 18s'], ['procheck / gate', '7/7']],
      devtest: { build: '#212', smoke: [['health check /actuator/health', 0.3], ['storefront home loads', 1.6], ['catalogue API answers', 0.6]], explore: EXPLORE },
      prUrl: 'dev.azure.com/mekong-retail/omnichannel/_git/mekong-omni/pullrequest/{n}', today: '2 Dec',
    },
  };
})();
