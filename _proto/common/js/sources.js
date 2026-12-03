/* Procheck prototype — project sources (files the user adds to <project dir>\sources\).
   Shared by sources.html (table) and artifacts.html (derived-from links, generate modal).

   PC.srcKinds            kind registry: icon, tile, extensions, default category, AI read mode
   PC.srcKind(kind)       one kind (falls back to "other")
   PC.srcKindOf(name)     detect kind from a file name
   PC.srcCats             categories shown as filters in sources.html
   PC.srcModes            what Procheck extracts for the Assistant per AI read mode
   PC.srcItem(...)        builds one source record (used by <phase>/data/sources.js)
   PC.sources()           sources of the current project, read from PC.data.sources (mutable array, same reference per project)
   PC.srcArtifact(id)     [icon, title] of an artifact a source is used in
*/
(function () {
  const PC = window.PC;

  PC.srcCats = ['docs', 'meet', 'media', 'data', 'design', 'code', 'other'];

  PC.srcModes = {
    text: { icon: 'scan-text', tone: 'success' },
    transcribe: { icon: 'captions', tone: 'success' },
    vision: { icon: 'scan-eye', tone: 'success' },
    data: { icon: 'table-2', tone: 'success' },
    code: { icon: 'code-xml', tone: 'success' },
    unpack: { icon: 'package-open', tone: 'success' },
    store: { icon: 'archive', tone: '' },
  };

  PC.srcKinds = {
    pdf: { icon: 'file-text', tile: 'pdf', ext: ['pdf'], cat: 'docs', mode: 'text', unit: 'pages' },
    doc: { icon: 'file-type-2', tile: 'doc', ext: ['doc', 'docx', 'odt', 'rtf'], cat: 'docs', mode: 'text', unit: 'pages' },
    slide: { icon: 'presentation', tile: 'slide', ext: ['ppt', 'pptx', 'odp', 'key'], cat: 'docs', mode: 'text', unit: 'slides' },
    md: { icon: 'notebook-pen', tile: 'md', ext: ['md', 'markdown'], cat: 'docs', mode: 'text', unit: 'pages' },
    text: { icon: 'file-type', tile: '', ext: ['txt', 'log'], cat: 'docs', mode: 'text', unit: 'lines' },
    html: { icon: 'globe', tile: 'doc', ext: ['html', 'htm', 'mhtml'], cat: 'docs', mode: 'text', unit: 'pages' },
    email: { icon: 'mail', tile: 'email', ext: ['eml', 'msg'], cat: 'docs', mode: 'text', unit: 'msgs' },
    transcript: { icon: 'captions', tile: 'md', ext: ['vtt', 'srt'], cat: 'meet', mode: 'text', unit: 'min' },
    audio: { icon: 'audio-lines', tile: 'audio', ext: ['m4a', 'mp3', 'wav', 'ogg', 'flac', 'aac'], cat: 'meet', mode: 'transcribe', unit: 'min' },
    video: { icon: 'film', tile: 'video', ext: ['mp4', 'mov', 'webm', 'mkv', 'avi'], cat: 'meet', mode: 'transcribe', unit: 'min' },
    image: { icon: 'image', tile: 'image', ext: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'heic', 'bmp'], cat: 'media', mode: 'vision', unit: '' },
    sheet: { icon: 'sheet', tile: 'sheet', ext: ['xlsx', 'xls', 'ods', 'numbers'], cat: 'data', mode: 'data', unit: 'sheets' },
    csv: { icon: 'table', tile: 'sheet', ext: ['csv', 'tsv'], cat: 'data', mode: 'data', unit: 'rows' },
    json: { icon: 'braces', tile: 'mono', ext: ['json', 'yaml', 'yml', 'xml', 'toml'], cat: 'data', mode: 'data', unit: '' },
    diagram: { icon: 'workflow', tile: 'design', ext: ['drawio', 'vsdx', 'puml', 'mmd', 'bpmn', 'excalidraw'], cat: 'design', mode: 'text', unit: 'pages' },
    design: { icon: 'pen-tool', tile: 'design', ext: ['fig', 'sketch', 'xd', 'psd', 'ai'], cat: 'design', mode: 'store', unit: '' },
    code: { icon: 'code-xml', tile: 'mono', ext: ['js', 'ts', 'java', 'cs', 'py', 'sql', 'go', 'kt', 'swift', 'php', 'rb', 'sh', 'ps1', 'c', 'cpp', 'rs'], cat: 'code', mode: 'code', unit: 'lines' },
    archive: { icon: 'file-archive', tile: 'archive', ext: ['zip', '7z', 'tar', 'gz', 'rar'], cat: 'code', mode: 'unpack', unit: 'files' },
    other: { icon: 'file', tile: '', ext: [], cat: 'other', mode: 'store', unit: '' },
  };

  PC.srcKind = kind => PC.srcKinds[kind] || PC.srcKinds.other;

  PC.srcKindOf = function (name) {
    const ext = (String(name).split('.').pop() || '').toLowerCase();
    return Object.keys(PC.srcKinds).find(k => PC.srcKinds[k].ext.includes(ext)) || 'other';
  };

  PC.srcItem = (id, kind, name, size, meta, date, used, opt) => Object.assign(
    { id, kind, name, size, meta, date, by: 'ME', used: used || [], cat: PC.srcKind(kind).cat, status: 'indexed' },
    opt || {});

  const ARTS = {
    'meeting-kickoff': ['mic', 'Meeting notes – Kickoff'], 'meeting-notes': ['mic', 'Meeting notes'],
    brd: ['file-text', 'Business Requirements Doc'], scope: ['target', 'Scope Definition'], estimation: ['calculator', 'Effort Estimation'],
    sow: ['file-signature', 'Statement of Work'], c4: ['network', 'Solution Architecture (C4)'], 'tech-stack': ['layers', 'Tech Stack Decision'],
    'repo-structure': ['folder-tree', 'Repository Structure'], cicd: ['workflow', 'CI/CD Pipeline Spec'], infra: ['cloud', 'Infra plan'],
    'spec-kyc': ['file-text', 'Feature spec – Merchant KYC'], 'spec-settlement': ['file-text', 'Feature spec – Settlement Report'],
    'test-strategy': ['flask-conical', 'Test strategy'], 'release-notes': ['megaphone', 'Release notes'],
  };

  PC.srcArtifact = id => ARTS[id] || (/^adr-\d+$/.test(id) ? ['git-pull-request-arrow', id.toUpperCase()] : ['file-text', id]);

  const cache = {};
  PC.sources = function () {
    const id = PC.project().id;
    if (!cache[id]) cache[id] = (PC.data.sources || {})[id] || [];
    return cache[id];
  };
})();
