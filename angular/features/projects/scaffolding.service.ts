import { Injectable, inject } from '@angular/core';

import { DesktopIpcService } from '@shared/desktop/desktop-ipc.service';

import { ScaffoldingView } from './scaffolding.model';

/** The Scaffolding phase of a project: its stage and the gate the Initial phase opens. */
@Injectable({ providedIn: 'root' })
export class ScaffoldingService {
  private readonly ipc = inject(DesktopIpcService);

  view(id: string): Promise<ScaffoldingView> {
    return this.ipc.invoke<ScaffoldingView>('projects_scaffolding_get', { id });
  }
}
