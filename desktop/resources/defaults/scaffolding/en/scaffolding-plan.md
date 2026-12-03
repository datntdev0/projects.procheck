# Scaffolding Plan

<!-- Structure guide for the AI writer. Build on the approved architecture overview. Keep every section and heading; the comments say what each section must contain. Remove these guidance comments and every {placeholder} from the final output. -->

- **Project:** {project}
- **Client:** {client}
- **Date:** {date}

## 1. Executive Summary

<!--
Two to three sentences: what will be scaffolded (which services, apps and shared libraries from the architecture overview), and what "scaffolded" means here: builds, starts locally, no business logic.
Then the source document and the target repository, as below.
-->

- **Source:** Architecture overview
- **Repository:** `{absolute path}` (branch `{branch}`)

## 2. Environment Prerequisites

| Tool   | Required | Installed | Status                   |
| ------ | -------- | --------- | ------------------------ |
| {Tool} | {>= x.y} | {x.y.z}   | {OK / Missing / Outdated} |

<!-- One row per tool the tech stack needs (SDKs, runtimes, package managers, container runtime, CLIs). "Installed" comes from real version checks. Every row must be OK before the build starts. -->

## 3. Scaffolding Tasks

<!--
Tasks run in order, one commit per task. Subtasks inside a task run in parallel, so each subtask must own a disjoint set of directories. A task is ticked after its Verify passes and its commit is made.
Commit messages follow Conventional Commits.
-->

### - [ ] Task 1: `{type(scope): message}`

{What this task sets up, one sentence.}

| Subtask | Description   | Owns directories |
| ------- | ------------- | ---------------- |
| 1.1     | {Description} | `{path/}`        |
| 1.2     | {Description} | `{path/}`        |

**Verify:** `{command}` → {expected result}

### - [ ] Task 2: `{type(scope): message}`

**Depends on:** Task 1

{What this task sets up, one sentence.}

| Subtask | Description   | Owns directories |
| ------- | ------------- | ---------------- |
| 2.1     | {Description} | `{path/}`        |

**Verify:** `{command}` → {expected result}

## 4. Definition of Done

| #   | Criterion                                | How to verify                         | Result        |
| --- | ---------------------------------------- | ------------------------------------- | ------------- |
| 1   | All sub-projects build successfully      | `{build command}`                     | {Pass / Fail} |
| 2   | Project starts successfully in local dev | `{start command}` + {health check URL} |               |
| 3   | {Criterion}                              | {...}                                 |               |

<!-- The tester agent runs every row and fills "Result". Done only when every row is Pass. -->

## 5. Out of Scope

<!-- What this scaffolding deliberately does not include, e.g. business entities, endpoints, UI screens, real deployments. -->

- {...}
