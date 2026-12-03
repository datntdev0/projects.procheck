## Target repository

The scaffold is built in a git worktree of the target repository: {worktree} (branch {branch}, from {base}). Read it to see what exists; do not change it in this stage.

## Plan file

Besides the document, write artifacts/scaffolding/plan.json. Procheck checks it, shows it to the user and runs the Build stage from it:

```json
{
  "environment": [{ "tool": "node", "minVersion": "20.11" }],
  "tasks": [{
    "id": 1,
    "commit": "chore(repo): lay out the monorepo",
    "summary": "What this task delivers",
    "verify": "pnpm -r build",
    "subtasks": [{ "id": "1.1", "summary": "What one agent does", "owns": ["apps/web/"] }]
  }],
  "dod": [{ "criterion": "The app builds", "how": "pnpm -r build" }],
  "outOfScope": ["What the scaffold does not do"]
}
```

- Tasks run in order and end with one commit each; `verify` is the command that proves the task works, run in the worktree.
- Subtasks of one task run in parallel, one agent each: the paths they own must not overlap. Subtask ids start with their task id (`1.1`, `1.2`).
- `environment` lists every tool the scaffold needs on this PC with its lowest version. Procheck checks them itself.
- `dod` is the definition of done, checked in the Verify stage: one line per criterion, each with the command or check that proves it.
