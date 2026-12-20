# Algebra foundation implementation plan

> **For agentic workers:** Use superpowers:executing-plans for the approved first stage. Steps use checkbox syntax.

**Goal** Prepare a local, testable handoff for Persian algebra OCR without generating lessons or a UI.

**Architecture** Keep raw page data in the local workspace. Validate authored Markdown and its typed index independently before either future build.

**Tech stack** TypeScript, Node.js, Zod, KaTeX, Python and PyMuPDF for local page images.

**Spec** [Approved scope and file contracts](../../contracts.md). Stage one ends before Gemini reads the pilot images.

## Global Constraints

- Use original filenames and 1-based PDF numbers. Never write to Resources or publish source files.
- Preserve teaching order, separation of authorship and the two hints per exercise.
- No network in study data checks. No OCR, live site, dependency on cloud APIs or UI.

## Review Focus

- Invalid TeX and broken delimiters must identify the exact file.
- A multi-page proof may share a page with an unrelated table.
- Prerequisites may not form cycles. Duplicate IDs and missing references fail.
- An ambiguous symbol is flagged and never promoted as reviewed.
- Interrupted or outdated jobs must preserve good pages and report missing or stale ones.

### Task 1: Validate typed course data

**Files** package.json, tsconfig.json, src/course.ts, src/math.ts, scripts/validate.ts, content/, tests/course.test.ts and tests/fixtures/.
**Interfaces** loadCourse(root: string) checks metadata, Markdown and links. math checks are shared with task 2.

- [x] Test a valid linked sample and mutations including duplicate ID, loop, unknown link, broken formula, incomplete hints and multi-page references.
- [x] Run `node --test tests/course.test.ts` and verify the missing validator.
- [x] Implement the contract with Zod, a reference index and KaTeX. Keep fixtures separate.
- [x] Run `npm run check` and verify a clean empty course plus a passing test suite.
- [x] Commit the validated course foundation.

### Task 2: Prepare resumable Gemini jobs

**Files** src/ocr.ts, scripts/ocr.ts, scripts/render.py, jobs/, tests/ocr.test.ts.
**Interfaces** inspectJob(root: string, id: string) checks inputs and work/ocr. Read course source metadata from task 1.

- [x] Test range, invalid tables, uncertainty, stale fingerprints, completed jobs and an interrupted batch.
- [x] Run `node --test tests/ocr.test.ts` and confirm failure.
- [x] Implement status, prepare and check with read-only sources and versioned per-page outputs.
- [x] Run `npm run check` and pilot preparation twice. Expect four pages pending with no duplicated work.
- [x] Commit the handoff tools only.

### Task 3: Deliver the Persian workflow

**Files** README.md, docs/contracts.md, instructions/gemini/, tests/handoff.test.ts.
**Interfaces** Document commands from tasks 1 and 2. A fresh agent starts from the pilot instructions.

- [x] Test the required local links and starter job definition before writing guides.
- [x] Write Persian instructions, worked format examples, failure recovery, stage boundaries and next step.
- [x] Run `npm run check`, verify local source identity and confirm an incomplete real OCR batch is not marked done.
- [x] Commit the guides and review all tracked files against the scope.
