# BlackPearl Figma Design Audit

> **Status: PARTIAL — this is not a completed visual design audit.**
>
> The Figma MCP Starter-plan tool-call limit was reached during inspection. Metadata
> identifies all ten screen frames, but only five were visually inspected. The
> remaining five screens and exact design-system details must be reviewed before
> implementation.

## Scope and source

- Figma file: [BlackPearl design](https://www.figma.com/design/3zie0rQnV9NdcABPPr8lEO/Untitled?node-id=0-1)
- Inspection surface: official Figma Remote MCP server.
- Work performed: read-only metadata and screenshot inspection.
- No Figma content or repository source code was changed as part of this audit.

## Figma connection and access

- The Figma MCP server responded to `whoami`; the account was authenticated as
  **Shamsiddin**.
- The reported plan was **Starter**, with a **View** seat.
- Metadata for the file and some screenshots were accessible.
- Additional design-context and screenshot calls were blocked with the server
  response: “You've reached the Figma MCP tool call limit on the Starter plan.”
- `get_variable_defs` also returned: “You currently have nothing selected. You
  need to select a layer first before using this tool.”
- The authenticated identity was confirmed, but further visual inspection and
  design-token retrieval could not be completed. The quota must become available
  again or be increased before resuming the audit.

## Frame inventory

The file metadata identifies ten frames on `Page 1`. Each frame is 1440 × 1000 px.
Descriptions below are based on frame names and retrieved layer/text metadata;
they are not all visually verified.

| Frame | Figma node | Description from available metadata | Visual audit |
|---|---:|---|---|
| BlackPearl / Dashboard | `5:2` | Learning overview: words learned, daily goal, streak, accuracy, weekly progress, focus, continued learning, recent words, quick actions and activity. | Inspected |
| BlackPearl / Personal Learning Setup | `5:90` | Language pair, proficiency, learning goals, daily target, vocabulary preferences and personalization preview. | Awaiting visual inspection |
| BlackPearl / Interactive Word Trainer | `5:173` | Quiz progress and question, session tools, matching pairs and sentence challenge. | Awaiting visual inspection |
| BlackPearl / Review Planner | `5:238` | Calendar, due-today and upcoming reviews, statistics and review session. | Awaiting visual inspection |
| BlackPearl / Pronunciation Studio | `5:371` | Word search and pronunciation, waveform, similar sounds and practice history. | Awaiting visual inspection |
| BlackPearl / History & Activity | `5:475` | Activity summary/chart, filters, recently viewed words and recent sessions. | Inspected |
| BlackPearl / Administration | `5:536` | User, role, language and dictionary summaries and management areas, plus audit activity. | Inspected |
| BlackPearl / Favorites & Collections | `5:606` | Favorites overview, collections, selected collection, word details and create-collection action. | Inspected |
| BlackPearl / Help & Support | `5:658` | Help search, getting-started and learning guides, FAQs and support contact. | Inspected |
| BlackPearl / Login | `5:718` | Login card with email, password, remember-me, password recovery, sign-in and create-account controls, plus promotional copy. | Awaiting visual inspection |

## Screens visually inspected

Screenshots were available for:

1. **Dashboard** — sidebar, page header, KPI cards, weekly bar chart, focus and
   continue-learning cards, recent words, quick actions and activity panel.
2. **History & Activity** — activity summary, bar chart, filter panel, recently
   viewed words and recent sessions.
3. **Administration** — summary cards for users, roles, languages and
   dictionaries; user/role management, dictionary/language settings and audit
   activity sections.
4. **Favorites & Collections** — saved-vocabulary overview, collection list,
   selected collection, word detail and create-collection button.
5. **Help & Support** — help search, guides, FAQ and support-contact areas.

The Figma metadata also contains labels and structure for the other five frames,
but screenshots for those screens could not be retrieved after the MCP quota
limit was reached.

## Confirmed visual findings

The following observations are limited to the five rendered screens:

- The desktop canvas is 1440 × 1000 px. The recurring sidebar is positioned at
  approximately x=24, y=24 and measures 224 × 952 px. Main content begins around
  x=286.
- The authenticated application layout uses BlackPearl branding, numbered
  navigation (01–09), a `UZ / EN / RU` language selector, and a top area with
  search and profile controls.
- The visible style is dark navy with dark blue surfaces, fine blue borders,
  light headings, muted blue-gray supporting text and brighter blue accents.
- The layout uses a large, subtle circular ambient background shape behind the
  main content.
- Cards appear as dark, mostly opaque surfaces with restrained borders and
  rounded corners; the renders do not establish exact blur or transparency
  tokens.
- Raster sampling of the inspected screenshots found dominant colors
  `#080F1E` (page background) and `#0E182B` (surface). `#0E192C` and `#0D182B`
  also occur frequently in the rendered surfaces. `#1F4EB5` is a prominent
  chart accent in the Dashboard screenshot.

These are observed screenshot colors, **not verified Figma variables or a
complete palette**. Sampled values can include antialiasing and rendered effects.

## Details still unverified

The following require renewed Figma MCP access and inspection of all ten frames:

- Visual details of Personal Learning Setup, Interactive Word Trainer, Review
  Planner, Pronunciation Studio and Login.
- Exact color variables, typography family and weights, type scale, spacing
  tokens, radii, border values, shadows, blur and opacity.
- Reusable Figma component definitions, variants, component properties and any
  Code Connect mappings.
- Responsive layouts and breakpoints; the available frame metadata is desktop
  sized and does not establish mobile/tablet behavior.
- Interaction states, hover/focus behavior, transitions and animations.
- Whether values and user details shown in designs are example content; they
  must not be presented as real product data.
- The Login frame's visual composition. Metadata identifies promotional copy
  and a Login card at x=760, y=110, sized 520 × 760 px, suggesting a separate
  layout from authenticated screens. This difference is not visually confirmed.

No missing values should be guessed in implementation.

## Existing frontend context

The existing frontend is a React 19, TypeScript and Vite application. It already
uses React Router, TanStack Query, React Hook Form, Zod, i18next and
`react-i18next`. Existing routes include `/login`, `/dictionary`, `/vocabulary`,
`/progress` and `/profile`. Uzbek, English and Russian translations and a shared
authenticated layout are present.

The login screen already calls the sign-in API and contains validation, token
session handling, loading states and user-facing error handling. These behaviors
must be preserved while changing its visual presentation.

Existing API service modules cover authentication, users, dictionaries/words,
word lists and learning progress. The presence of an API service does not mean a
new Figma screen's complete data or interactions are supported. Verify every
screen's required API contract before wiring it. Do not invent endpoints or
replace unavailable data with mock values.

## Proposed implementation plan

This plan is preparatory only. Do not implement until the user explicitly
approves.

1. **Complete the Figma audit**
   - Reopen the five pending screens and obtain visual references for all ten.
   - Retrieve design context, variables, component definitions and relevant
     layout/effect properties wherever the server permits.
   - Record exact values only when returned by Figma; mark unavailable values
     explicitly.
   - Compare Login with the authenticated shell and document responsive behavior
     and interaction states where represented.
2. **Map designs to existing routes and behavior**
   - Map all ten screens to distinct routes without replacing the existing
     application or breaking current routes.
   - Preserve login validation, API request, token handling, error handling and
     post-login navigation.
   - For every screen, map required reads/writes to confirmed backend contracts
     and existing service functions. Flag API gaps before deciding how the
     screen should behave.
3. **Adapt the shared design foundation**
   - Apply verified Figma tokens to the existing global styles and reusable UI
     components.
   - Adapt the authenticated sidebar, active navigation, topbar, language
     selector and profile controls to the inspected shell.
   - Build the Login as its own layout, reusing existing form logic and suitable
     shared controls.
4. **Implement screens in workflow order**
   - Foundation and navigation, then Login and Dashboard.
   - Personal Learning Setup and the learning flows: Trainer, Review Planner
     and Pronunciation Studio.
   - History & Activity and Favorites & Collections.
   - Help & Support and Administration, with permission checks and confirmed
     contracts.
   - Keep each screen distinct; do not turn all routes into a shared dashboard
     template.
5. **Preserve localization and real-data integrity**
   - Extend the existing Uzbek, English and Russian localization resources.
   - Use real backend responses where supported; otherwise clearly handle
     unavailable data and do not fabricate statistics, users, words or API
     responses.
6. **Validate after implementation approval**
   - Run build, type-check, lint and available tests.
   - Verify all routes, existing authentication behavior and API integrations.
   - Check responsive layouts at 375, 768, 1024 and 1440 px, keyboard/accessibility
     behavior, reduced-motion handling and browser errors.
   - Compare rendered screens with the Figma references and report any remaining
     mismatches.

## Approval gate

This document records a **PARTIAL audit** and a proposed plan only. No UI
implementation, source-code changes, dependency changes, backend changes or API
changes are authorized by this document. Wait for explicit user approval before
starting implementation.
