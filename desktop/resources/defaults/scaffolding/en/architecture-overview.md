# Architecture Overview

<!-- Structure guide for the AI writer. Build on the approved Initial-phase documents (BRD, scope, estimation, SOW) and the answers to your questions. Keep every section and heading; the comments say what each section must contain. Remove these guidance comments and every {placeholder} from the final output. -->

- **Project:** {project}
- **Client:** {client}
- **Date:** {date}

## 1. Executive Summary

<!--
Two short paragraphs:
1. What the system is, who it serves, and which apps make it up. Cite the Initial-phase documents it is based on.
2. The architectural approach in one sentence (e.g. bounded contexts grouped into services), why it was chosen, and what this document is used for (scaffolding, team alignment).
-->

## 2. Business Boundary

<!-- One sentence: the system is split into bounded contexts; each owns its data and talks to others only through defined interfaces or events. -->

### 2.1. Bounded Contexts

| #   | Bounded Context | Responsibility |
| --- | --------------- | -------------- |
| 1   | {Context}       | {Responsibilities, comma-separated} |

<!-- List the shared/platform contexts first (Tenancy, Identity, Permission...), then the business contexts in rough upstream → downstream order, then cross-cutting ones (Notification, Audit...). -->

### 2.2. Context Map

```mermaid
flowchart TB
    A[{UpstreamContext}] -->|{Data passed}| B[{DownstreamContext}]
    B -->|{Data passed}| EXT([{External system}])
```

<!-- Arrows point from upstream to downstream; label each arrow with the data that flows. Draw external systems as rounded nodes, connected to the context that integrates with them. Leave the shared contexts out of the diagram (or show them once at the top) and say so below. -->

## 3. Architecture Design

<!-- One paragraph: architecture style (microservices / modular monolith), how many services the contexts are grouped into, how frontends reach the backend, and how authentication works. For a modular monolith, read "service" as "module" throughout. -->

### 3.1. Technical Stack

| Component   | Technology | Notes |
| ----------- | ---------- | ----- |
| Backend     | {...}      |       |
| Frontend    | {...}      |       |
| Database    | {...}      |       |
| {Component} | {...}      |       |

<!-- One row per significant component: identity, gateway, messaging, caching, client generation, local development, testing... Only what the design actually uses. -->

### 3.2. Services

| Service       | Bounded Contexts | Serves Apps |
| ------------- | ---------------- | ----------- |
| **{Service}** | {Contexts}       | {Apps}      |

<!-- One bullet per service explaining WHY these contexts are grouped together: tight two-way coupling, shared reference data, a different audience or security profile, or ownership of an external integration. -->

- **{Service}:** {grouping rationale}

### 3.3. Communication

- **Frontend → Backend:** {how clients reach the backend and authenticate, e.g. gateway, BFF, direct}
- **Service → Service:** {sync and/or async mechanism, e.g. HTTP, gRPC, message broker}
- **External:** {each external integration and the service that owns it}

## 4. Component Diagram

### 4.1. Container Diagram

```mermaid
flowchart TB
    U1([{User role}])

    subgraph Apps[Frontend - {Framework}]
        A_X[{App}]
    end

    A_IDP[{Identity provider}]
    GW[{Entry point}]

    subgraph Services[Backend - {Runtime}]
        S_X[{Service}]
    end

    DB[({Database})]
    X_EXT([{External system}])

    U1 --> A_X
    A_X -.->|Sign in| A_IDP
    A_X --> GW
    GW --> S_X
    S_X --> DB
    S_X --> X_EXT
```

<!-- Users → apps → entry point → services → database / external systems. Drop nodes the design does not have (e.g. no gateway, no separate identity provider). Dashed arrows for sign-in redirects. Add bullets for what the diagram cannot show. -->

- {Note}

### 4.2. Service Internal Structure

<!-- How one service is split into projects, layers or modules, and which way references point. Mark the one part other services may depend on (its public contract), if any. If services differ in structure, show the common shape and note the exceptions. -->

```mermaid
flowchart TB
    P1[{Part}<br/>{Responsibility}]
    P2[{Part}<br/>{Responsibility}]
    P3[{Public contract}<br/>{Responsibility}]
    OTHER[Other services]

    P1 --> P2
    P2 --> P3
    OTHER -->|{How it is consumed}| P3
```

- **{Part}:** {responsibility}

## 5. Codebase Structure

<!-- The top-level folders, expanded down to the app / service / library level, with a short comment on each. Show where deployment config, docs, source, shared code and each kind of test live. For an existing repository, mark what already exists and what is new. -->

```
{folder}/                # {purpose}
├── {folder}/            # {purpose}
└── {folder}/            # {purpose}
```

Notes:
- `{path}`: {what the tree comments cannot say}

## 6. Constraints

<!-- Rules every contributor must follow, grouped by area. Short bullets only. -->

**API:**
- {...}

**Code Design:**
- {...}

**Testing:**
- {...}

**Local Development:**
- {...}

## 7. Decisions

<!-- One row per decision the human made in the question rounds: the question, the option picked and the main alternative. -->

| #   | Decision   | Chosen   | Alternative |
| --- | ---------- | -------- | ----------- |
| 1   | {Question} | {Option} | {Option}    |
