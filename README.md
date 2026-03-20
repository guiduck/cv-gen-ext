# CV Copilot Monorepo

`CV Copilot` is a Chrome extension plus API that helps users write better form inputs, tailor their resume to a job description, and eventually generate ATS-friendly CVs from a structured profile extracted from their existing resume.

This repository is intentionally split into two apps:

- `web`: a `Plasmo + React` Chrome extension
- `api`: a `Fastify + TypeScript` backend

That split matches the product architecture:

- the extension runs in the browser, interacts with forms, and provides the user UI
- the API owns AI calls, CV parsing, profile normalization, storage, and resume generation

## Engineering constraints

This repository follows a few non-negotiable implementation rules:

- keep the product and code simple
- prefer clean code, functional composition, and early returns
- design UI flows to be simple and responsive
- keep dependencies minimal
- use `Plasmo`, `Fastify`, `React`, and the `Tailwind` version declared in `package.json`
- do not add automated tests; use manual validation steps instead

Note: `Tailwind` is not yet declared in the current package manifests. When it is added,
the declared package version becomes the source of truth for this repo.

## Why this stack

### `Plasmo` for the extension

Chrome extensions are not regular React apps. They need:

- a Manifest V3 build
- a popup page
- a background service worker
- content scripts
- permissions and host permissions
- runtime messaging

`Plasmo` makes that easier by giving you a React-friendly developer experience while still mapping cleanly onto extension concepts.

### `Fastify` for the backend

For this product, the backend is mostly an API layer. It does not need server-side rendering, routing for a public website, or a complex web app shell. `Fastify` is a strong fit because it is:

- lightweight
- fast
- easy to structure
- great for typed request/response schemas
- easy to evolve into a larger service later

If you later decide to build a customer dashboard or a marketing site, you can still add a separate web app or migrate part of the stack. For the MVP, `Fastify` keeps the backend focused.

## Product vision

The product has three major feature areas.

### 1. AI autocomplete on third-party websites

When the extension is enabled and the user is typing into supported form fields on another website:

- the content script detects the active input
- it gathers safe field context such as label, name, and nearby form context
- it sends that context to the background script
- the background script calls the API
- the API uses the user's stored profile data and AI prompting to generate a suggestion
- the content script displays the suggestion and lets the user accept it

Examples:

- job application answers
- summary fields
- profile forms
- short professional bio inputs

### 2. CV upload and profile extraction

The user uploads an existing CV in `PDF` or `DOCX`.

The backend should:

- extract the raw text
- clean it
- convert it into a structured profile
- store that profile in the database

Recommended normalized profile shape:

- identity basics
- headline
- summary
- core skills
- experience entries
- education
- certifications
- achievements
- projects
- keywords

This structured profile becomes the source of truth for all future AI features.

### 3. ATS-friendly CV generation from a job description

The user supplies:

- a job description
- a target role
- their structured profile

The backend should generate:

- an ATS-friendly resume summary
- relevant skills
- tailored bullet points
- matched keywords
- a complete structured resume document

The important implementation detail is to generate structured sections first, then render them into a simple ATS-safe template.

## Current bootstrap status

This repository currently includes:

- a root workspace configuration
- a bootstrapped Fastify API
- a bootstrapped Plasmo extension
- a popup for extension settings
- a background script that calls the API
- a content script that requests autocomplete suggestions
- mock endpoints for CV parsing, autocomplete, and ATS resume generation

The AI and storage integrations are not wired yet. The current code is intentionally shaped like the final product, but the route handlers still return mock data so you can iterate quickly on product and developer workflow first.

## Repository layout

```text
.
├── api
│   ├── src
│   │   ├── app.ts
│   │   ├── server.ts
│   │   ├── config
│   │   │   └── env.ts
│   │   └── routes
│   │       ├── health.ts
│   │       └── product.ts
│   └── .env.example
├── web
│   ├── background.ts
│   ├── popup.tsx
│   └── contents
│       └── autocomplete.ts
├── package.json
└── README.md
```

## How the extension works

### `popup.tsx`

The popup is the operator UI for the extension. Right now it lets the user set:

- `apiBaseUrl`
- `profileSummary`
- `enabled`

Later it can also support:

- auth state
- CV upload initiation
- job description paste box
- generate-resume action
- usage status and error logs

### `background.ts`

The background script is the central broker. It:

- loads extension settings from storage
- listens for messages from content scripts
- calls the backend API
- returns autocomplete suggestions back to the page

This is the correct place for cross-tab logic and central request orchestration.

### `contents/autocomplete.ts`

The content script:

- watches focused text inputs and textareas
- reads basic field metadata
- sends typed text and field context to the background script
- shows a lightweight floating suggestion
- lets the user accept the suggestion with `Tab`

It currently targets common plain text inputs. Rich editors and iframe-heavy apps should be treated as a later phase.

## How the API works

### `GET /health`

Simple health endpoint for local checks.

### `POST /v1/autocomplete/suggest`

This is the first core product endpoint.

Expected future behavior:

- accept field context and current text
- load the user's normalized profile
- optionally load a job-specific context
- ask the model for a short completion
- return a concise, form-safe suggestion

Current behavior:

- validates input
- returns mock suggestion data

### `POST /v1/cv/parse`

Expected future behavior:

- accept uploaded file metadata and extracted text
- run CV extraction prompt
- produce structured profile JSON
- store the result

Current behavior:

- validates request shape
- returns mock structured profile data

### `POST /v1/resume/generate`

Expected future behavior:

- accept target role, job description, and profile data
- extract keywords and requirements from the job description
- generate a tailored ATS-friendly structured resume
- render/export as HTML or PDF

Current behavior:

- validates request shape
- returns mock ATS resume data

## Local development

### Install dependencies

Run from the repository root:

```bash
npm install
```

### Start the API

```bash
npm run dev:api
```

The API runs on `http://localhost:3001` by default.

### Start the extension

In a second terminal:

```bash
npm run dev:web
```

Then load the generated development extension in Chrome.

Typical flow:

1. Open `chrome://extensions`
2. Enable developer mode
3. Load the generated extension build folder produced by Plasmo

### Type checking

```bash
npm run typecheck
```

## Environment variables

The API includes `api/.env.example`.

Planned variables:

- `PORT`
- `HOST`
- `OPENAI_API_KEY`
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`

Later you will likely also want:

- `SUPABASE_SERVICE_ROLE_KEY`
- `OPENAI_MODEL_AUTOCOMPLETE`
- `OPENAI_MODEL_RESUME`

## Recommended roadmap

### Phase 1: local skeleton

- finish local API and extension wiring
- verify popup -> background -> API -> content script flow
- keep mock responses until the extension UX feels right

### Phase 2: CV ingestion

- add PDF and DOCX parsing
- add upload endpoint
- extract normalized profile JSON
- persist profile JSON in the database

### Phase 3: real AI suggestions

- integrate OpenAI on the backend
- add structured output schemas
- make autocomplete suggestions short and field-aware
- add guardrails for unsafe or irrelevant completions

### Phase 4: ATS resume generation

- parse job descriptions
- extract role requirements and keywords
- generate structured resume output
- render an ATS-safe HTML/PDF template

### Phase 5: production readiness

- user accounts
- per-user profile storage
- request logging
- retry logic
- rate limiting
- analytics
- feature flags

## Suggested data model

At the start, keep the data model simple.

### `users`

- id
- email
- created_at

### `profiles`

- id
- user_id
- source_file_name
- source_file_type
- raw_text
- structured_profile_json
- created_at
- updated_at

### `job_descriptions`

- id
- user_id
- title
- company
- raw_text
- extracted_requirements_json

### `generated_resumes`

- id
- user_id
- profile_id
- job_description_id
- structured_resume_json
- rendered_html
- created_at

## AI implementation notes

For the first working version, do not over-engineer retrieval.

Start with:

1. upload CV
2. extract raw text
3. convert to structured profile JSON
4. store that JSON
5. use that JSON as the primary context for autocomplete and resume generation

Only add embeddings or vector search when you actually need:

- multi-document retrieval
- long application history
- portfolio and cover-letter search
- multiple CV versions

## ATS guidance

To stay ATS-friendly:

- use a single-column layout
- use standard headings
- avoid tables and multi-column structures
- avoid icons and decorative glyphs
- use plain bullet points
- keep section names conventional

Generate structured data first, then render it in a safe template.

## Using GitHub Spec Kit in this repo

Yes, you can use GitHub Spec Kit from the root folder that contains both `web` and `api`.

That is the recommended approach for this repo because the product spans both apps. A single root-level spec gives you one source of truth for:

- product goals
- flows across popup, background, content scripts, and API
- shared terminology
- user stories
- milestones

Recommended approach:

- use the root folder for product-wide specs
- describe frontend and backend workstreams inside the same spec
- add app-specific technical notes under `web` and `api` only when needed

When to use separate specs:

- if the extension and the backend become independently managed products
- if a later dashboard app grows into its own large surface area

For now, root-level spec ownership is the cleanest choice.

## Cursor and Vercel best-practices guidance

If you want Vercel-style React performance guidance in Cursor, the most useful official starting point is:

- `vercel-labs/cursor-plugin`

Link:

- [https://github.com/vercel-labs/cursor-plugin](https://github.com/vercel-labs/cursor-plugin)

Notes:

- this is closer to Cursor guidance and agent context than a normal npm package
- for a plain `Plasmo + React` extension, use the React-oriented guidance and ignore Next-specific rules
- for this project, Cursor rules may be more useful than a full "skill" because they can apply automatically while coding

If you want to install external skills into Cursor/Codex-style environments, the general pattern is:

1. identify the GitHub repo and path for the skill or rule package
2. install it into your local skills directory
3. restart the agent or editor so the new skill is available

If you want, the next step can be to install a specific external skill or create project-local Cursor rules for:

- React extension UI patterns
- Fastify API conventions
- AI endpoint and schema conventions

## Immediate next tasks

The best next implementation steps are:

1. add real `multipart` upload handling to the API
2. add PDF and DOCX text extraction
3. integrate OpenAI on the backend with structured schemas
4. store parsed profile JSON in Supabase
5. improve the content-script suggestion UI and acceptance behavior
