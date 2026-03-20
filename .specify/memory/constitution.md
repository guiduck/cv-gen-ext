<!--
Sync Impact Report
Version change: template -> 1.0.0
Modified principles:
- [PRINCIPLE_1_NAME] -> I. KISS and Clean Code First
- [PRINCIPLE_2_NAME] -> II. Functional Style and Early Returns
- [PRINCIPLE_3_NAME] -> III. Simple UX and Responsive Layouts
- [PRINCIPLE_4_NAME] -> IV. Minimal Dependencies and Locked Stack
- [PRINCIPLE_5_NAME] -> V. No Automated Testing
Added sections:
- Product Constraints
- Workflow and Review Rules
Removed sections:
- None
Templates requiring updates:
- ✅ /home/guiduck/cv-extension/.specify/templates/plan-template.md
- ✅ /home/guiduck/cv-extension/.specify/templates/spec-template.md
- ✅ /home/guiduck/cv-extension/.specify/templates/tasks-template.md
- ✅ /home/guiduck/cv-extension/.cursor/commands/speckit.plan.md
- ✅ /home/guiduck/cv-extension/.cursor/commands/speckit.specify.md
- ✅ /home/guiduck/cv-extension/.cursor/commands/speckit.tasks.md
- ✅ /home/guiduck/cv-extension/.cursor/commands/speckit.implement.md
- ✅ /home/guiduck/cv-extension/README.md
Follow-up TODOs:
- Tailwind is not yet declared in the current package manifests; once added, its version MUST be sourced from package.json and treated as authoritative.
-->
# CV Copilot Constitution

## Core Principles

### I. KISS and Clean Code First
All implementation MUST default to the simplest approach that satisfies the current
requirement. Code MUST stay small, readable, and easy to change. Abstractions,
indirection, and premature generalization MUST be rejected unless a current use case
cannot be solved cleanly without them. File structure, naming, and control flow MUST
optimize for comprehension over cleverness.

### II. Functional Style and Early Returns
Code SHOULD prefer functional patterns such as pure helpers, explicit inputs and
outputs, small composable functions, and minimal shared mutable state. Early return
patterns MUST be used whenever they reduce nesting and make failure paths clearer.
Branches, guards, and validation flows MUST be written so the happy path is obvious.

### III. Simple UX and Responsive Layouts
User experience MUST stay simple, direct, and low-friction. Interfaces MUST prioritize
clarity, fast comprehension, and responsive behavior across common desktop and laptop
viewports, with mobile-friendly layouts whenever a view can reasonably shrink. UI work
MUST avoid decorative complexity that does not improve task completion.

### IV. Minimal Dependencies and Locked Stack
The project MUST minimize dependencies and add new packages only when there is clear,
current value that cannot be achieved reasonably with the existing stack. The approved
core stack is `Plasmo`, `Fastify`, `React`, and `Tailwind`, with actual versions
defined by the relevant `package.json` files. New implementation plans, specs, and code
MUST not substitute alternative frontend or backend frameworks without an explicit
constitution amendment.

### V. No Automated Testing
Automated tests of any kind are prohibited for this project. This includes unit tests,
integration tests, end-to-end tests, snapshot tests, and any generated test harnesses.
This rule supersedes all default framework guidance, template suggestions, and agent
prompts that would normally recommend or create tests. Validation MUST instead rely on
clear acceptance criteria, manual verification steps, and focused runtime checks during
development.

## Product Constraints

- The repository MUST remain organized as a root workspace with `web` for the extension
  and `api` for the backend unless an explicit architecture change is approved.
- The browser extension frontend MUST use `Plasmo` and `React`.
- The backend MUST use `Fastify`.
- Styling work MUST use the `Tailwind` version declared in `package.json` once Tailwind
  is added to the repository.
- Dependency count, bundle size, and configuration surface SHOULD be kept as small as
  practical.
- Documentation and planning artifacts MUST describe manual validation instead of test
  suites.

## Workflow and Review Rules

- Every spec, plan, task list, and implementation review MUST check for constitution
  compliance before adding complexity.
- Reviews MUST reject unnecessary dependencies, nested control flow that could be
  simplified with early returns, and UX choices that create avoidable friction.
- Generated tasks MUST describe manual validation and acceptance checks instead of test
  implementation.
- If a requirement appears to need a different framework, a larger dependency surface,
  or an automated testing workflow, the correct action is to amend the constitution or
  simplify the requirement rather than bypass this document.

## Governance

This constitution is the highest-priority project guidance and overrides conflicting
instructions in templates, commands, checklists, and generated plans. Amendments MUST
be explicit, documented, and propagated to dependent artifacts in the same change.

Versioning policy:

- MAJOR: Removes or materially redefines a core principle or governance rule.
- MINOR: Adds a new principle or materially expands project constraints.
- PATCH: Clarifies wording without changing project obligations.

Compliance review expectations:

- Every planning artifact MUST confirm the approved stack, the no-testing rule, and the
  simplicity-first requirement.
- Every implementation review MUST verify KISS, early returns where appropriate,
  responsive UX intent, and minimal dependency usage.
- Any exception MUST be documented with rationale before work proceeds.

**Version**: 1.0.0 | **Ratified**: 2026-03-18 | **Last Amended**: 2026-03-18
