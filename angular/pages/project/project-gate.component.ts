import { ChangeDetectionStrategy, Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { ButtonComponent } from '@components/button/button.component';
import { EmptyStateComponent } from '@components/empty-state/empty-state.component';
import { IconComponent } from '@components/icon/icon.component';
import { ToastService } from '@components/toast/toast.service';
import { phaseState } from '@features/projects/project-phases';
import { ProjectsService } from '@features/projects/projects.service';
import { injectCurrentPhase } from '@layout/breadcrumbs';
import { injectCurrentProjectId } from '@layout/current-project';
import { DesktopIpcError } from '@shared/desktop/desktop-ipc-error';
import { I18nService } from '@shared/i18n/i18n.service';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

import { PhaseSkippedComponent } from './phase-skipped.component';

/**
 * Wraps every project page: shows its content only for a project with a readable `procheck.json`,
 * otherwise a "not found" or "folder missing" state (which can remove the project from the list). A phase page the project skipped shows that instead. Marks the project as opened.
 */
@Component({
  selector: 'pc-project-gate',
  imports: [ButtonComponent, EmptyStateComponent, IconComponent, PhaseSkippedComponent, RouterLink, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (projects.loaded()) {
      @if (project(); as current) {
        @if (current.manifest; as manifest) {
          @if (skippedPhase(); as phase) {
            <pc-phase-skipped [projectId]="current.id" [phase]="phase" [start]="manifest.phase" />
          } @else {
            <ng-content />
          }
        } @else {
          <pc-empty-state icon="triangle-alert" [title]="'proj.missing.title' | t" [description]="'proj.missing.desc' | t: { dir: current.dir }">
            <a pcButton routerLink="/projects"><pc-icon name="layout-grid" /> {{ 'soon.back' | t }}</a>
            <button pcButton variant="danger" type="button" data-testid="proj-missing-remove" [disabled]="removing()" (click)="remove(current.id)">
              <pc-icon name="list-x" /> {{ 'ps.d.remove.btn' | t }}
            </button>
          </pc-empty-state>
        }
      } @else {
        <pc-empty-state icon="folder" [title]="'proj.nf.title' | t" [description]="'proj.nf.desc' | t">
          <a pcButton routerLink="/projects"><pc-icon name="layout-grid" /> {{ 'soon.back' | t }}</a>
        </pc-empty-state>
      }
    }
  `,
})
export class ProjectGateComponent {
  protected readonly projects = inject(ProjectsService);
  private readonly projectId = injectCurrentProjectId();

  private readonly phase = injectCurrentPhase();
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly i18n = inject(I18nService);

  protected readonly removing = signal(false);

  protected readonly project = computed(() => this.projects.find(this.projectId()));
  protected readonly skippedPhase = computed(() => {
    const phase = this.phase();
    const start = this.project()?.manifest?.phase;
    return phase && start && phaseState(start, phase) === 'skipped' ? phase : null;
  });

  constructor() {
    effect(() => {
      const id = this.projectId();
      if (id && this.projects.loaded()) untracked(() => void this.markOpened(id));
    });
  }

  protected async remove(id: string): Promise<void> {
    this.removing.set(true);
    try {
      await this.projects.remove(id);
      this.toast.show(this.i18n.t('ps.d.removed'), { icon: 'list-x' });
      await this.router.navigate(['/projects']);
    } catch (error) {
      const reason = error instanceof DesktopIpcError ? error.reason : String(error);
      this.toast.show(this.i18n.t('ps.d.failed', { reason }), { icon: 'circle-alert', tone: 'danger', duration: 6000 });
    } finally {
      this.removing.set(false);
    }
  }

  private async markOpened(id: string): Promise<void> {
    if (!this.projects.find(id)) return;
    try {
      await this.projects.open(id);
    } catch (error) {
      console.error(`Could not open project ${id}`, error);
    }
  }
}
