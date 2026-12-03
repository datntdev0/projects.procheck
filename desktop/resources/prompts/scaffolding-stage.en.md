{phase_prompt}

## Current stage: {stage_name}

{instructions}

## Document to write

Write {output}. {template}

## Inputs

The user chose these files as the input of this stage. Read them; never edit them:

{inputs}

## Results of earlier stages

Use them as input. Do not change them:

{previous}

{extra}## Rules

- Write files only under artifacts/scaffolding/. Never change sources, artifacts/initial, .procheck or any other file.
- When a decision needs the user, ask it with AskUserQuestion: one question per decision, two to four options, your recommendation first and marked as such.
- Write Markdown in English. Leave out the guidance comments (<!-- ... -->) of the template.
- Finish with a short summary: what you wrote, and which decisions are still open.
