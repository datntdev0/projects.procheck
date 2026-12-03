import type { ToastService } from '@components/toast/toast.service';
import { DesktopIpcError } from '@shared/desktop/desktop-ipc-error';
import type { I18nService } from '@shared/i18n/i18n.service';
import type { TranslationKey } from '@shared/i18n/locales/en';

const KNOWN_ERRORS = ['noTarget', 'planInvalid', 'environmentNotReady', 'notRepository', 'repositoryNotFound', 'noCommits', 'gitMissing', 'unfinished'];

export function reportStageError(toast: ToastService, i18n: I18nService, key: TranslationKey, error: unknown): void {
  const code = error instanceof DesktopIpcError ? error.code : null;
  const known = code && KNOWN_ERRORS.includes(code) ? i18n.t(`sc.err.code.${code}` as TranslationKey) : null;
  const reason = known ?? (error instanceof DesktopIpcError ? error.reason : String(error));
  toast.show(i18n.t(key, { reason }), { icon: 'circle-alert', tone: 'danger', duration: 6000 });
}
