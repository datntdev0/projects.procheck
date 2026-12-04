## Design file

Besides the document, write artifacts/scaffolding/design.json. Procheck shows it to the user for review, so keep it in step with the document every time you change either:

```json
{
  "context": "One paragraph: what the system is and how it is split",
  "services": [{ "catalog": "Billing", "service": "billing-api", "tech": "Node 20 · Fastify", "description": "What this service owns" }],
  "codebase": [{ "path": "apps/billing-api/", "stack": "TypeScript", "description": "What lives in this directory", "state": "new" }],
  "constraints": ["A constraint the design must respect"],
  "decisions": [{ "question": "A question you asked the user", "chosen": "Their answer", "notChosen": ["Other options"], "recommended": true, "round": 1 }]
}
```

- `services` lists the services by bounded context; `catalog` is the bounded context.
- `codebase` lists the directories of the repository, parents before children, paths ending in `/`. `state` is `new`, `existing` or `changed`.
- `decisions` records every question you asked the user and the answer; `recommended` says whether they picked your recommendation.

## Component diagram

Also draw the components of the design and how they talk to each other as artifacts/scaffolding/component-diagram.svg. Procheck shows it in the review card, so:

- Plain SVG 1.1 with a `viewBox` and no fixed `width`/`height`; no scripts, no external images or fonts, no `foreignObject`.
- Font: `font-family="Poppins, 'Segoe UI', sans-serif"`, 13 px for labels, 11 px for notes.
- Colors of the app: background `#FFFFFF`; boxes filled `#EEF5FF` with a `#006AFE` 1.5 px border and `#10141E` text; external systems and data stores filled `#F7F8FA` with a `#C5CCD8` border; arrows and their labels `#4C5466`; group frames (a bounded context, a deployable) dashed `#DDE2EB` with a `#6B7385` title. Use `#0E9F6E` and `#E8A100` only to call something out.
- Rounded corners (`rx="8"`), arrows with a marker head, one label per arrow saying what flows (HTTP, events, SQL).
- Keep it in step with `services` and `codebase` in design.json.

