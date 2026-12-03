import type { Locator, Page } from '@playwright/test';

/** Scaffolding phase (`/projects/:id/scaffolding[/:stage]`): the locked state or the stage strip. */
export class ScaffoldingPage {
  readonly root: Locator;
  readonly locked: Locator;
  readonly lockedCta: Locator;
  readonly stages: Locator;
  readonly error: Locator;
  readonly inputs: Locator;
  readonly inputsStart: Locator;
  readonly session: Locator;
  readonly review: Locator;
  readonly reviewDoc: Locator;
  readonly approve: Locator;

  constructor(private readonly page: Page) {
    this.root = page.getByTestId('scaffolding-page');
    this.locked = page.getByTestId('scaffolding-locked');
    this.lockedCta = page.getByTestId('scaffolding-locked-cta');
    this.stages = page.getByTestId('scaffolding-stages');
    this.error = page.getByTestId('scaffolding-error');
    this.inputs = page.getByTestId('sc-inputs');
    this.inputsStart = page.getByTestId('sc-inputs-start');
    this.session = page.getByTestId('sc-session');
    this.review = page.getByTestId('sc-review');
    this.reviewDoc = page.getByTestId('sc-review-doc');
    this.approve = page.getByTestId('sc-review-approve');
  }

  async open(): Promise<void> {
    await this.page.getByTestId('nav-project-scaffolding').click();
    await this.root.waitFor();
  }

  stage(id: string): Locator {
    return this.page.getByTestId(`scaffolding-stage-${id}`);
  }

  panel(id: string): Locator {
    return this.page.getByTestId(`scaffolding-panel-${id}`);
  }

  input(path: string): Locator {
    return this.inputs.locator(`input[data-path="${path}"]`);
  }

  prerequisite(stepId: string): Locator {
    return this.page.getByTestId(`scaffolding-pre-${stepId}`);
  }
}
