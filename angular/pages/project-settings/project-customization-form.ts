import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';

import {
  ArtifactCustomization,
  CustomizationView,
  PhaseCustomization,
  ScaffoldingCustomization,
  StageCustomization,
  StepCustomization,
  TEMPLATE_MAX_BYTES,
  TemplateChange,
  TemplateContent,
  TemplatePhase,
  TemplateRef,
} from '@features/projects/customization.model';
import { CustomizationService } from '@features/projects/customization.service';
import { injectCurrentProject } from '@layout/current-project';
import { DesktopIpcError } from '@shared/desktop/desktop-ipc-error';

import { StagedTemplate, TemplateView } from './sections/customization/customization.model';
import type { ProjectSaveResult } from './project-settings-form';

export type CustomizationStatus = 'loading' | 'ready' | 'error';

/** Why a picked file was not staged as a template. */
export type TemplateUploadResult = 'ok' | 'templateType' | 'templateTooLarge' | 'unreadable';

interface TemplateSlot {
  id: string;
  template: TemplateRef | null;
}

/** `a-` + 8 lowercase hex characters, the id of an artifact added in the UI. */
function newArtifactId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return `a-${Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')}`;
}

function artifactsOf(phase: PhaseCustomization | null): ArtifactCustomization[] {
  return phase?.steps.flatMap((s) => s.artifacts) ?? [];
}

function stagesOf(phase: ScaffoldingCustomization | null): StageCustomization[] {
  return phase?.stages ?? [];
}

function templateKey(phase: TemplatePhase, id: string): string {
  return `${phase}/${id}`;
}

function parseTemplateKey(key: string): { phase: TemplatePhase; id: string } {
  const at = key.indexOf('/');
  return { phase: key.slice(0, at) as TemplatePhase, id: key.slice(at + 1) };
}

/** Compares everything the user can edit; template refs are ignored (they follow the staged changes). */
function samePhase(a: PhaseCustomization, b: PhaseCustomization): boolean {
  const key = (phase: PhaseCustomization) =>
    JSON.stringify([phase.prompt, phase.steps.map((s) => [s.id, s.instructions, s.artifacts.map((x) => [x.id, x.name])])]);
  return key(a) === key(b);
}

function sameScaffolding(a: ScaffoldingCustomization, b: ScaffoldingCustomization): boolean {
  const key = (phase: ScaffoldingCustomization) => JSON.stringify([phase.prompt, phase.stages.map((s) => [s.id, s.instructions])]);
  return key(a) === key(b);
}

/**
 * Edits of the phase customization (Initial: prompt, step instructions, artifacts, templates; Scaffolding: prompt,
 * stage instructions, templates), saved to `.procheck\settings.json` and `.procheck\templates\` through the save bar.
 * Provided by the page. Uploaded files are held here until Save, so Discard drops them.
 */
@Injectable()
export class ProjectCustomizationForm {
  private readonly service = inject(CustomizationService);

  readonly project = injectCurrentProject();
  private readonly projectId = computed(() => this.project()?.id ?? null);
  readonly status = signal<CustomizationStatus>('loading');
  readonly saving = signal(false);

  private readonly view = signal<CustomizationView | null>(null);
  private readonly draft = signal<PhaseCustomization | null>(null);
  private readonly scaffoldingDraft = signal<ScaffoldingCustomization | null>(null);
  private readonly staged = signal<Record<string, StagedTemplate>>({});

  private readonly saved = computed(() => this.view()?.customization?.phases.initial ?? null);
  private readonly savedScaffolding = computed(() => this.view()?.customization?.phases.scaffolding ?? null);

  /** Bundled defaults in the project's document language. */
  readonly defaults = computed(() => this.view()?.defaults ?? null);
  readonly scaffoldingDefaults = computed(() => this.view()?.scaffoldingDefaults ?? null);
  /** The phase being edited; `null` when the project has no customization. */
  readonly phase = computed(() => this.draft() ?? this.saved());
  readonly scaffolding = computed(() => this.scaffoldingDraft() ?? this.savedScaffolding());

  /** Template changes that still apply: those of artifacts and stages that are still in their phase. */
  private readonly changes = computed<TemplateChange[]>(() =>
    Object.entries(this.staged())
      .map(([key, change]) => ({ ...parseTemplateKey(key), change }))
      .filter(({ phase, id }) => this.slots(phase, 'current').some((slot) => slot.id === id))
      .map(({ phase, id: artifactId, change }): TemplateChange => {
        if (change.action === 'upload') return { action: 'upload', phase, artifactId, name: change.name, content: change.content };
        return { action: change.action, phase, artifactId };
      }),
  );

  readonly dirty = computed(() => {
    const saved = this.saved();
    if (!saved) return false;
    const draft = this.draft();
    const savedScaffolding = this.savedScaffolding();
    const scaffoldingDraft = this.scaffoldingDraft();
    return (
      (!!draft && !samePhase(draft, saved)) ||
      (!!scaffoldingDraft && !!savedScaffolding && !sameScaffolding(scaffoldingDraft, savedScaffolding)) ||
      this.changes().length > 0
    );
  });
  /** An artifact has no name; the save bar cannot save then. */
  readonly invalid = computed(() => this.dirty() && artifactsOf(this.phase()).some((a) => !a.name.trim()));

  constructor() {
    effect(() => {
      const id = this.projectId();
      if (id) untracked(() => void this.load(id));
    });
  }

  async load(id: string | null = this.projectId()): Promise<void> {
    if (!id) return;
    this.status.set('loading');
    this.view.set(null);
    this.discard();
    try {
      const view = await this.service.get(id);
      if (this.projectId() !== id) return;
      this.view.set(view);
      this.status.set('ready');
    } catch (error) {
      if (this.projectId() !== id) return;
      console.error('Could not load the project customization', error);
      this.status.set('error');
    }
  }

  prompt(phase: TemplatePhase): string {
    return (phase === 'initial' ? this.phase()?.prompt : this.scaffolding()?.prompt) ?? '';
  }

  defaultPrompt(phase: TemplatePhase): string | null {
    return (phase === 'initial' ? this.defaults()?.prompt : this.scaffoldingDefaults()?.prompt) ?? null;
  }

  setPrompt(phase: TemplatePhase, prompt: string): void {
    if (phase === 'initial') this.update((current) => ({ ...current, prompt }));
    else this.updateScaffolding((current) => ({ ...current, prompt }));
  }

  setInstructions(stepId: string, instructions: string): void {
    this.updateStep(stepId, (step) => ({ ...step, instructions }));
  }

  setStageInstructions(stageId: string, instructions: string): void {
    this.updateScaffolding((current) => ({ ...current, stages: current.stages.map((s) => (s.id === stageId ? { ...s, instructions } : s)) }));
  }

  addArtifact(stepId: string): void {
    this.updateStep(stepId, (step) => ({ ...step, artifacts: [...step.artifacts, { id: newArtifactId(), name: '', template: null }] }));
  }

  renameArtifact(artifactId: string, name: string): void {
    this.updateArtifacts((artifact) => (artifact.id === artifactId ? { ...artifact, name } : artifact));
  }

  removeArtifact(artifactId: string): void {
    this.update((phase) => ({ ...phase, steps: phase.steps.map((s) => ({ ...s, artifacts: s.artifacts.filter((a) => a.id !== artifactId) })) }));
    this.unstage('initial', artifactId);
  }

  /** Checks and reads a picked `.md` file and stages it as the template; nothing changes unless it resolves to `ok`. */
  async stageUpload(phase: TemplatePhase, id: string, file: File): Promise<TemplateUploadResult> {
    if (!file.name.toLowerCase().endsWith('.md')) return 'templateType';
    if (file.size > TEMPLATE_MAX_BYTES) return 'templateTooLarge';
    let content: string;
    try {
      content = await file.text();
    } catch (error) {
      console.error('Could not read the template file', error);
      return 'unreadable';
    }
    this.stage(phase, id, { action: 'upload', name: file.name, content, size: file.size });
    return 'ok';
  }

  removeTemplate(phase: TemplatePhase, id: string): void {
    if (this.slotTemplate(phase, 'saved', id)) this.stage(phase, id, { action: 'remove' });
    else this.unstage(phase, id);
  }

  /** Puts the bundled template back; when the saved one already is the untouched default, it only drops the staged change. */
  restoreTemplate(phase: TemplatePhase, id: string): void {
    if (this.slotTemplate(phase, 'saved', id)?.origin === 'default') this.unstage(phase, id);
    else this.stage(phase, id, { action: 'restoreDefault' });
  }

  /** The phase goes back to the bundled defaults: prompt, instructions, artifacts and their templates. */
  resetPhase(phase: TemplatePhase): void {
    if (phase === 'initial') {
      const defaults = this.defaults();
      if (!defaults) return;
      this.draft.set(structuredClone(defaults));
    } else {
      const defaults = this.scaffoldingDefaults();
      if (!defaults) return;
      this.scaffoldingDraft.set(structuredClone(defaults));
    }
    const staged = Object.fromEntries(Object.entries(this.staged()).filter(([key]) => parseTemplateKey(key).phase !== phase));
    for (const slot of this.slots(phase, 'defaults')) {
      const saved = this.slotTemplate(phase, 'saved', slot.id);
      if (slot.template) {
        if (saved?.origin !== 'default') staged[templateKey(phase, slot.id)] = { action: 'restoreDefault' };
      } else if (saved) {
        staged[templateKey(phase, slot.id)] = { action: 'remove' };
      }
    }
    this.staged.set(staged);
  }

  /** The template with its staged change applied. */
  template(phase: TemplatePhase, id: string): TemplateView | null {
    const change = this.staged()[templateKey(phase, id)];
    if (change?.action === 'upload') return { name: change.name, size: change.size, origin: 'custom', pending: true, previewable: true };
    if (change?.action === 'remove') return null;
    if (change?.action === 'restoreDefault') {
      const ref = this.slotTemplate(phase, 'defaults', id);
      return ref && { name: ref.name, size: ref.size, origin: 'default', pending: true, previewable: false };
    }
    const ref = this.slotTemplate(phase, 'saved', id);
    return ref && { name: ref.name, size: ref.size, origin: ref.origin, pending: false, previewable: true };
  }

  /** There is a bundled template and the current one is not the untouched default. */
  canRestore(phase: TemplatePhase, id: string): boolean {
    return !!this.slotTemplate(phase, 'defaults', id) && this.template(phase, id)?.origin !== 'default';
  }

  /** Content of the template: the staged file, or else the saved one read from the project. */
  async readTemplate(phase: TemplatePhase, id: string): Promise<TemplateContent> {
    const change = this.staged()[templateKey(phase, id)];
    if (change?.action === 'upload') return { name: change.name, content: change.content };
    const projectId = this.projectId();
    if (!projectId) throw new Error('No project');
    return this.service.readTemplate(projectId, phase, id);
  }

  discard(): void {
    this.draft.set(null);
    this.scaffoldingDraft.set(null);
    this.staged.set({});
  }

  async save(): Promise<ProjectSaveResult> {
    const id = this.projectId();
    const phase = this.phase();
    if (!id || !phase) return { ok: false, code: 'notFound', message: '' };
    this.saving.set(true);
    try {
      const initial: PhaseCustomization = {
        ...phase,
        steps: phase.steps.map((s) => ({ ...s, artifacts: s.artifacts.map((a) => ({ ...a, name: a.name.trim() })) })),
      };
      const customization = await this.service.save(id, { schemaVersion: 1, phases: { initial, scaffolding: this.scaffolding() } }, this.changes());
      if (this.projectId() === id) {
        this.view.update((view) => view && { ...view, customization });
        this.discard();
      }
      return { ok: true };
    } catch (error) {
      const failure = error instanceof DesktopIpcError ? error : null;
      return { ok: false, code: failure?.code ?? null, message: failure?.reason ?? String(error) };
    } finally {
      this.saving.set(false);
    }
  }

  private slots(phase: TemplatePhase, source: 'current' | 'saved' | 'defaults'): TemplateSlot[] {
    if (phase === 'initial') {
      return artifactsOf(source === 'current' ? this.phase() : source === 'saved' ? this.saved() : this.defaults());
    }
    return stagesOf(source === 'current' ? this.scaffolding() : source === 'saved' ? this.savedScaffolding() : this.scaffoldingDefaults());
  }

  private slotTemplate(phase: TemplatePhase, source: 'saved' | 'defaults', id: string): TemplateRef | null {
    return this.slots(phase, source).find((slot) => slot.id === id)?.template ?? null;
  }

  private stage(phase: TemplatePhase, id: string, change: StagedTemplate): void {
    this.staged.update((staged) => ({ ...staged, [templateKey(phase, id)]: change }));
  }

  private unstage(phase: TemplatePhase, id: string): void {
    this.staged.update(({ [templateKey(phase, id)]: _dropped, ...rest }) => rest);
  }

  private update(change: (phase: PhaseCustomization) => PhaseCustomization): void {
    const phase = this.phase();
    if (phase) this.draft.set(change(phase));
  }

  private updateScaffolding(change: (phase: ScaffoldingCustomization) => ScaffoldingCustomization): void {
    const phase = this.scaffolding();
    if (phase) this.scaffoldingDraft.set(change(phase));
  }

  private updateStep(stepId: string, change: (step: StepCustomization) => StepCustomization): void {
    this.update((phase) => ({ ...phase, steps: phase.steps.map((s) => (s.id === stepId ? change(s) : s)) }));
  }

  private updateArtifacts(change: (artifact: ArtifactCustomization) => ArtifactCustomization): void {
    this.update((phase) => ({ ...phase, steps: phase.steps.map((s) => ({ ...s, artifacts: s.artifacts.map(change) })) }));
  }
}
