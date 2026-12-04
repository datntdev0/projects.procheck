import type { DesignDirectory } from '@features/projects/scaffolding.model';

/** One line of the codebase tree (`codebaseTreeHTML` in _proto/scaffolding/screens/scaffolding.js): the branch drawing, then the directory it describes. */
export interface TreeLine {
  label: string;
  padding: string;
  directory: DesignDirectory | null;
}

interface TreeNode {
  children: Map<string, TreeNode>;
  directory: DesignDirectory | null;
}

const COMMENT_GAP = 2;

function node(): TreeNode {
  return { children: new Map(), directory: null };
}

function childOf(parent: TreeNode, name: string): TreeNode {
  const existing = parent.children.get(name);
  if (existing) return existing;
  const created = node();
  parent.children.set(name, created);
  return created;
}

function insert(root: TreeNode, directory: DesignDirectory): TreeNode {
  const parts = directory.path.replace(/\\/g, '/').split('/').filter(Boolean);
  parts.reduce(childOf, root).directory = directory;
  return root;
}

function branches(parent: TreeNode, prefix: string): Omit<TreeLine, 'padding'>[] {
  const children = [...parent.children];
  return children.flatMap(([name, child], i) => {
    const last = i === children.length - 1;
    return [{ label: `${prefix}${last ? '└── ' : '├── '}${name}/`, directory: child.directory }, ...branches(child, prefix + (last ? '    ' : '│   '))];
  });
}

export function codebaseTree(directories: DesignDirectory[]): TreeLine[] {
  const lines = [{ label: '.', directory: null }, ...branches(directories.reduce(insert, node()), '')];
  const width = Math.max(...lines.map((line) => line.label.length)) + COMMENT_GAP;
  return lines.map((line) => ({ ...line, padding: line.directory ? ' '.repeat(width - line.label.length) : '' }));
}
