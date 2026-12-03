(function () {
  const file = (name, size, updated) => ({ name, size, updated });
  const addArt = (step, id, name, f) => step.arts.push({ id, name, file: f || null });
  const extend = (cfg, def, step, text) => { cfg.steps[step].instr = def.INSTR[step].en + '\n' + text; };

  const initialLotus = (cfg) => {
    cfg.steps.requirements.arts[0].file = file('KMS BRD template v4.docx', '84 KB', '2026-07-20');
    cfg.steps.signoff.arts[0].file = file('Lotus SOW template.docx', '118 KB', '2026-08-18');
    return cfg;
  };

  const initialMekong = (cfg, def) => {
    cfg.steps.requirements.arts[0].file = file('KMS BRD template v4.docx', '84 KB', '2026-07-20');
    addArt(cfg.steps.requirements, 'nfr', 'NFR catalogue', file('NFR checklist.xlsx', '22 KB', '2026-08-02'));
    extend(cfg, def, 'requirements', 'Check every NFR against the existing brownfield architecture and say which service it touches.');
    addArt(cfg.steps.scope, 'risk', 'Risk register');
    addArt(cfg.steps.estimation, 'plan', 'Milestone plan');
    cfg.steps.signoff.arts[0].file = file('Mekong Retail SOW template.docx', '126 KB', '2026-09-28');
    addArt(cfg.steps.signoff, 'proposal', 'Proposal deck', file('KMS proposal master.pptx', '2.4 MB', '2026-06-11'));
    return cfg;
  };

  const releaseLotus = (cfg, def) => {
    extend(cfg, def, 'structure', 'Keep the Nx workspace tags (scope and type) in sync with the module boundaries.');
    addArt(cfg.steps.iac, 'tf', 'Terraform module catalogue', file('terraform-modules.md', '9 KB', '2026-09-24'));
    return cfg;
  };

  const releaseMekong = (cfg, def) => {
    extend(cfg, def, 'structure', 'The repository already exists: add structure around the code and never move existing services.');
    addArt(cfg.steps.cicd, 'pipelines', 'Pipeline templates', file('azure-pipelines-templates.yml', '14 KB', '2026-11-12'));
    return cfg;
  };

  const sdlcLotus = (cfg, def) => {
    extend(cfg, def, 'design', 'Link the API contract and ADRs the feature touches, and name every Nx project the design changes.');
    extend(cfg, def, 'verify', 'Run `nx affected -t lint test e2e` and replay the KYC sandbox from recorded fixtures, never the live sandbox.');
    addArt(cfg.steps.verify, 'trace', 'Playwright trace', file('playwright-trace-guide.md', '6 KB', '2026-10-09'));
    extend(cfg, def, 'gateway', 'Rules: build, lint and typecheck, coverage of at least 80% on new code, CodeQL, gitleaks and npm audit with no high findings, and a reviewer agent against the Nx module boundaries.');
    addArt(cfg.steps.gateway, 'rules', 'Gateway rules', file('quality-gate.yml', '4 KB', '2026-10-05'));
    addArt(cfg.steps.review, 'pr', 'Pull request template', file('PR template.md', '3 KB', '2026-10-01'));
    extend(cfg, def, 'devtest', 'Run the smoke suite and the feature acceptance tests against https://dev.lotuspay.vn with the sandbox merchant account.');
    return cfg;
  };

  const sdlcMekong = (cfg, def) => {
    extend(cfg, def, 'design', 'Stay inside the strangler facade: new behaviour goes behind it, existing services only get contract tests.');
    extend(cfg, def, 'verify', 'Run `mvn verify` for backend changes and Vitest for the storefront; attach the Service Bus test run when events change.');
    extend(cfg, def, 'gateway', 'Rules: build, lint, coverage of at least 75% on new code, Semgrep, gitleaks, OWASP dependency check and a reviewer agent against the facade conventions.');
    addArt(cfg.steps.review, 'pr', 'Pull request template', file('Azure DevOps PR template.md', '3 KB', '2026-11-26'));
    extend(cfg, def, 'devtest', 'Run the smoke suite and the feature acceptance tests against https://dev.mekongretail.vn after the cd-dev pipeline finishes.');
    return cfg;
  };

  PC.data.workflowPresets = {
    initial: { 'lotus-pay': initialLotus, mekong: initialMekong },
    release: { 'lotus-pay': releaseLotus, mekong: releaseMekong },
    sdlc: { 'lotus-pay': sdlcLotus, mekong: sdlcMekong },
  };
})();
