PC.data.workflowPresets = {
  initial: {
    mekong: (cfg, def) => {
      cfg.steps.requirements.arts[0].file = { name: 'KMS BRD template v4.docx', size: '84 KB', updated: '2026-07-20' };
      cfg.steps.requirements.arts.push({ id: 'nfr', name: 'NFR catalogue', file: { name: 'NFR checklist.xlsx', size: '22 KB', updated: '2026-08-02' } });
      cfg.steps.requirements.instr = def.INSTR.requirements.en + '\nCheck every NFR against the existing brownfield architecture and say which service it touches.';
      cfg.steps.scope.arts.push({ id: 'risk', name: 'Risk register', file: null });
      cfg.steps.estimation.arts.push({ id: 'plan', name: 'Milestone plan', file: null });
      cfg.steps.signoff.arts[0].file = { name: 'Mekong Retail SOW template.docx', size: '126 KB', updated: '2026-09-28' };
      cfg.steps.signoff.arts.push({ id: 'proposal', name: 'Proposal deck', file: { name: 'KMS proposal master.pptx', size: '2.4 MB', updated: '2026-06-11' } });
      return cfg;
    },
  },
};
