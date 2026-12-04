import type { InputCandidate } from '@features/projects/scaffolding.model';
import { SourceRecord, sourceVisual } from '@features/sources/sources.model';
import { formatBytes } from '@shared/format/bytes';
import type { I18nService } from '@shared/i18n/i18n.service';

/** One input as `resolveInput` in _proto/scaffolding/screens/scaffolding.js shows it: icon, name, kind and size, version. */
export interface InputRow {
  path: string;
  kind: InputCandidate['kind'];
  icon: string;
  name: string;
  sub: string;
  version: string | null;
}

const SOURCES_PREFIX = 'sources/';

function fileName(path: string): string {
  return path.split(/[\\/]/).pop() ?? path;
}

function sourceRow(path: string, record: SourceRecord | undefined, i18n: I18nService): InputRow {
  const visual = sourceVisual(record?.kind ?? 'other');
  const sub = record ? `${i18n.t(`src.k.${record.kind}`)} · ${formatBytes(record.bytes)}` : path;
  return { path, kind: 'source', icon: visual.icon, name: fileName(path), sub, version: null };
}

function artifactRow(path: string, candidate: InputCandidate | undefined, i18n: I18nService): InputRow {
  const sub = i18n.t(candidate?.approved ? 'sc.in.artifact' : 'sc.in.artifact.draft');
  const version = candidate?.version ? `v${candidate.version}` : null;
  return { path, kind: 'artifact', icon: 'file-check', name: fileName(path), sub, version };
}

export function inputRows(paths: string[], candidates: InputCandidate[], sources: SourceRecord[], i18n: I18nService): InputRow[] {
  return paths.map((path) => {
    const candidate = candidates.find((c) => c.path === path);
    if (path.startsWith(SOURCES_PREFIX) || candidate?.kind === 'source') return sourceRow(path, sources.find((s) => SOURCES_PREFIX + s.path === path), i18n);
    return artifactRow(path, candidate, i18n);
  });
}

/** The inputs the agent starts from unless the user changes them: the approved Initial documents, or the sources when none is approved. */
export function defaultInputs(candidates: InputCandidate[]): string[] {
  const approved = candidates.filter((c) => c.approved).map((c) => c.path);
  return approved.length ? approved : candidates.filter((c) => c.kind === 'source').map((c) => c.path);
}

export function sourcePath(record: SourceRecord): string {
  return SOURCES_PREFIX + record.path;
}
