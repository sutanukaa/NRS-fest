# Festival Platform --- Project Skill File

## 1. Project mission

Build a visually bold, animation-rich promotional website for college
festivals, paired with a secure, easy-to-use admin content management
system (CMS).

The public site should feel like an immersive digital festival campaign
rather than a conventional college website. It should communicate the
festival identity, dates, venue, event lineup, cultural and academic
tracks, memories from previous editions, and ticket/pass information.

The admin CMS must allow a small, explicitly approved group of Google
accounts to manage festival content without editing code.

**Working reference:** ECSTACY '26 / NRS Medical College screenshots
supplied by the user. Treat these as visual and information-architecture
inspiration, not as permission to copy their exact branding, copy,
images, or assets. The final festival name, logo, copy, colours,
imagery, and event data must remain configurable.

## 2. Non-negotiable working rules

1.  Read the existing repository before making changes. Preserve useful
    existing work.
2.  Do not repeatedly re-analyse the entire repository on every task.
    Inspect only relevant files and dependencies.
3.  Do not replace working code just to impose a preferred architecture.
4.  Build in small, verifiable phases. After each phase, run lint, type
    checks, and the relevant build/tests.
5.  Never claim a feature works unless it has been implemented and
    verified.
6.  Do not invent event names, dates, prices, venues, contact details,
    or admin email addresses. Use clearly labelled demo
    content/placeholders until the owner supplies real content.
7.  Do not hardcode content that the admin is expected to edit.
8.  Keep public pages fast, responsive, accessible, and usable with
    reduced motion.
9.  Avoid giant monolithic components. Use reusable components and clear
    domain boundaries.
10. Ask before introducing paid services, external APIs, or
    infrastructure that creates ongoing costs.

## 3. Product shape

There are two connected applications within one Next.js project:

### A. Public festival website

A visitor can: - Discover the festival and its identity. - See dates,
venue, organiser information, and highlights. - Explore festival
tracks/wings (for example, academic and cultural). - Browse event cards
and event detail/poster views. - Browse a scrapbook/archive of previous
editions. - View ticket/pass information and follow the configured
booking or registration action. - Contact organisers through configured
contact channels.

Public visitors must not be able to edit content or access admin data.

### B. Admin CMS

An authorised administrator can: - Sign in with Google. - Access the
dashboard only if their verified Google email is in the server-side
allowlist. - Create, edit, reorder, publish, unpublish, and archive
events. - Upload, replace, and remove festival images/posters. - Edit
public page sections, festival metadata, navigation labels, links, and
contact information. - Manage festival editions and scrapbook entries. -
Preview changes before publishing. - See clear save/publish status and
validation errors.

The CMS should be designed for non-developer organisers. Prefer clear
forms, previews, safe defaults, and helpful validation over technical
controls.

## 4. Visual direction

Use the supplied screenshots as the primary visual reference.

### Overall character

-   Loud, playful, editorial, youthful, high-energy festival identity.
-   A deliberate mix of cream/off-white and near-black section
    backgrounds.
-   Accent colours such as electric lime, hot pink, cyan, and orange.
-   Oversized, heavy display typography with compact line-height.
-   Handwritten/script accents for small labels and annotations.
-   Thick dark borders, offset shadows, rounded rectangular cards,
    sticker-like badges.
-   Subtle dotted or grid-like backgrounds.
-   Marquee/ticker strips, poster grids, bold CTAs, and layered
    decorative shapes.
-   Rich photographic event imagery, not generic stock imagery where
    real assets are available.

### Visual restraint

-   The design should feel expressive, not chaotic.
-   Keep readable line lengths and strong contrast.
-   Use a consistent spacing, radius, border, shadow, and typography
    system.
-   Avoid generic SaaS dashboard styling on the public website.
-   The admin interface may be calmer and more utilitarian, while
    retaining the festival brand accents.
-   Do not use emoji as a substitute for designed icons or real artwork.
-   Do not invent logos or use unlicensed third-party imagery. Use
    supplied assets or clearly marked placeholders.

### Suggested design tokens

Create central CSS variables rather than scattering values: - `--ink`:
near-black / deep navy - `--paper`: warm cream - `--lime`: electric
lime - `--pink`: hot pink - `--cyan`: bright cyan - `--orange`: vivid
orange - `--violet`: optional supporting accent - `--border`: thick
near-black border - `--shadow-offset`: bold offset shadow

Exact values and fonts should be selected during the design-system phase
and centralised.

## 5. Public information architecture

Build the site as configurable sections. A suggested homepage order:

1.  **Sticky header**
    -   Festival logo/wordmark and edition badge.
    -   Navigation links to major sections.
    -   Prominent Box Office / Get Pass CTA.
    -   Mobile navigation drawer.
2.  **Hero**
    -   Festival dates and venue/location badges.
    -   Large multi-line festival headline.
    -   Short introduction.
    -   Primary and secondary CTAs.
    -   Feature artwork or animated visual composition.
    -   Optional stats such as days, events, participants; only show
        when supplied.
3.  **Festival identity / overview**
    -   Festival story and organiser/college context.
    -   Edition highlights.
    -   Optional audience/community feature cards.
4.  **Two wings / festival tracks**
    -   Separate academic and cultural (or configurable) tracks.
    -   Each track has its own colour, description, events, and CTA.
5.  **Event lineup**
    -   Responsive poster/card grid.
    -   Filters by track/category.
    -   Event title, image, date/time, venue, short description, and
        details CTA.
    -   Event detail modal or dedicated route.
    -   Empty state when no events are published.
6.  **Scrapbook / previous editions**
    -   Edition selector/filter.
    -   Image/video memory cards.
    -   Optional captions and memory detail view.
    -   Use optimised responsive images.
7.  **Passes / Box Office**
    -   Configurable pass types, prices, inclusions, and eligibility.
    -   Clear note when sales are not enabled.
    -   CTA destination is configurable. Do not imply payments are
        integrated unless they are.
    -   If a registration form is required, define it as a separate
        approved scope.
8.  **Contact / footer**
    -   Organiser contacts, venue/address, social links, FAQs, policies.
    -   All values editable in CMS.

The exact sections must be configurable. Do not force empty sections
onto the public page.

## 6. Admin CMS information architecture

Suggested routes: - `/admin/login` - `/admin` - `/admin/festival` -
`/admin/pages` - `/admin/events` - `/admin/events/new` -
`/admin/events/[id]` - `/admin/scrapbook` - `/admin/media` -
`/admin/settings`

### Dashboard

-   Festival status and edition.
-   Published/draft event counts.
-   Recent content updates.
-   Quick actions: add event, upload media, edit homepage.
-   Do not invent analytics or visitor counts.

### Event editor

Fields should include: - Title - Slug (generated from title, editable
with collision validation) - Short description - Full description / rich
text or safe structured content - Category / wing - Poster/cover image -
Gallery images (optional) - Start and end date/time - Venue -
Eligibility / audience (optional) - Registration URL or CTA
configuration - Featured flag - Display order - Draft/published/archived
status

### Homepage/page editor

-   Edit hero title, subtitle, labels, badges, CTA labels and
    destinations.
-   Enable/disable optional sections.
-   Edit section headings, descriptions, and featured content.
-   Reorder sections where supported.
-   Preview before publishing.

### Media manager

-   Upload image files.
-   Show preview, filename, dimensions, and alt text.
-   Replace or remove an asset.
-   Validate file type and size.
-   Store media through a configured storage provider; do not store
    large image blobs directly in relational database rows.
-   Prevent deleting media that is still referenced, or show a clear
    confirmation and replacement workflow.

### Publishing model

-   Draft content must not appear on the public site.
-   Publish/unpublish actions must be explicit.
-   Validate required fields before publishing.
-   Provide success/error feedback.
-   Record `createdAt`, `updatedAt`, and author/editor identifiers.
-   Consider a simple revision/audit history for important content
    changes.

## 7. Authentication and authorisation

The requested authentication model is Google sign-in with a preset list
of allowed Gmail/Google accounts.

### Required security behaviour

-   Use a trusted authentication library/provider compatible with the
    selected Next.js version.
-   Google OAuth credentials must be server-side environment variables.
-   Do not build custom password authentication.
-   Do not trust an email address sent from the browser.
-   Validate the provider's verified email claim on the server.
-   Enforce the allowlist on the server for every admin route and every
    admin mutation/API action.
-   A successful Google login does **not** automatically grant admin
    access.
-   Users outside the allowlist must receive an access-denied state and
    must not be able to read or mutate admin data.
-   Do not expose the allowlist in public client-side JavaScript.
-   Use secure, HTTP-only, same-site cookies/session handling as
    supported by the auth library.
-   Protect against CSRF and validate all mutation inputs.
-   Re-check authorisation in server actions/API handlers; hiding admin
    buttons is not security.
-   Provide logout.
-   Do not commit secrets, OAuth credentials, service keys, or real
    admin email addresses to Git.

### Allowlist configuration

Use a server-only environment variable or server-side database table,
for example: `ADMIN_EMAILS=organiser1@gmail.com,organiser2@gmail.com`

This is a placeholder configuration only. The owner must provide the
actual authorised addresses through deployment secrets/environment
configuration.

Normalise email addresses (trim and lowercase) before comparison.
Require the identity provider's email verification claim to be true.

### Authorisation roles

Start with a simple allowlist-based `admin` role. Do not add complex
RBAC unless requested. Keep the design extensible for future roles such
as editor and super-admin.

## 8. Suggested technical architecture

Use the existing repository's conventions where possible. If starting
fresh, preferred baseline:

-   Next.js with App Router.
-   TypeScript with strict mode.
-   React.
-   Tailwind CSS plus CSS variables/design tokens.
-   Framer Motion or Motion for purposeful animation.
-   A suitable icon library such as Lucide.
-   PostgreSQL for structured content.
-   Prisma or Drizzle ORM, chosen after checking repository and
    deployment constraints.
-   Auth.js/NextAuth or another well-supported Google OAuth integration
    compatible with the chosen Next.js version.
-   Object storage for uploaded images (provider to be selected; keep
    provider-specific logic behind a small storage module).
-   Zod for server-side validation and typed form schemas.

Do not install every suggested package blindly. Inspect the repository
and select compatible versions. Explain any significant architecture
choice before adding dependencies.

### Domain boundaries

Keep code organised around clear responsibilities: - `auth`: sign-in,
session, admin allowlist checks. - `festival`: festival/edition metadata
and public settings. - `events`: event CRUD and publication. - `pages`:
homepage sections and content. - `media`: upload, storage, metadata. -
`scrapbook`: editions and memories. - `public`: read-only queries for
published content. - `admin`: protected UI and mutations.

Example structure (adapt to the repo; do not force it if a better
existing structure is present):

``` text
src/
  app/
    (public)/
    admin/
    api/
  components/
    layout/
    public/
    admin/
    ui/
  features/
    auth/
    festival/
    events/
    pages/
    media/
    scrapbook/
  lib/
    auth/
    db/
    storage/
    validation/
  styles/
```

### Data model starting point

Design and review a schema before implementing database mutations.
Likely entities: - `FestivalEdition` - `FestivalSettings` -
`PageSection` - `Event` - `EventCategory` or category enum/config -
`ScrapbookEntry` - `MediaAsset` - `AdminAuditLog` (recommended)

Use stable IDs, timestamps, sensible indexes, unique slugs, and explicit
publication status. Avoid storing derived values that can be calculated.

## 9. Animation and interaction standards

Animations should support the festival experience, not obstruct it.

Allowed patterns: - Smooth section reveals. - Staggered event-card
entrances. - Marquee/ticker movement. - Hover/tap poster interactions. -
Subtle parallax or floating decorative stickers. - Animated
underline/highlight transitions. - Modal and navigation transitions. -
Small ambient motion in hero artwork.

Requirements: - Respect `prefers-reduced-motion`. - Avoid
scroll-jacking. - Avoid large layout shifts. - Avoid animating expensive
properties such as layout dimensions when transforms/opacity suffice. -
Do not make essential content visible only after an animation. - Provide
touch-friendly equivalents for hover interactions. - Keep animation
duration and easing consistent. - Avoid autoplay audio. If any media
plays, user action must initiate it.

## 10. Responsive and accessibility standards

-   Design mobile-first and verify narrow phone, tablet, laptop, and
    wide desktop layouts.
-   No horizontal overflow.
-   Header/navigation must work on touch devices.
-   Buttons and form controls must be keyboard accessible.
-   Visible focus states.
-   Semantic headings and landmarks.
-   Correct labels and error messages for form fields.
-   Alt text for meaningful images; decorative images should be hidden
    from assistive technology.
-   Maintain sufficient text/background contrast, including coloured
    cards and badges.
-   Do not communicate status through colour alone.
-   Dialogs must manage focus and support Escape where appropriate.

## 11. Performance and SEO

-   Use Next.js image optimisation for raster images where supported.
-   Use responsive image sizes and avoid loading full-resolution images
    into small cards.
-   Lazy-load below-the-fold imagery.
-   Reserve image dimensions/aspect ratios to prevent layout shifts.
-   Prefer server components for public read-only pages unless client
    interactivity is needed.
-   Keep client components focused and small.
-   Avoid unnecessary client-side fetching for static public content.
-   Cache published public content appropriately and
    invalidate/revalidate after publishing.
-   Add metadata, Open Graph images, canonical URLs, sitemap, and robots
    configuration.
-   Use descriptive page titles and event-specific metadata.
-   Target strong Core Web Vitals, especially on mobile networks.

## 12. Data and content safety

-   Render user/admin content safely; sanitise or use structured
    rich-text content.
-   Validate all server mutations with schemas.
-   Validate image MIME type, extension, and file size server-side.
-   Do not accept arbitrary executable uploads.
-   Restrict storage access and use signed uploads/URLs where
    appropriate.
-   Do not expose draft content through public endpoints, search,
    metadata, or cached responses.
-   Ensure public queries explicitly filter to published content.
-   Ensure admin queries and mutations require server-verified
    authorisation.
-   Add rate limiting to sensitive auth and upload endpoints where
    practical.

## 13. Testing and quality gates

At minimum: - TypeScript type check. - ESLint. - Production build. -
Unit tests for allowlist matching and publication rules. - Auth tests:
allowed verified account, unlisted account, unverified email,
unauthenticated user. - Server mutation tests proving non-admin users
cannot create/update/delete. - Public query tests proving drafts are
hidden. - Event validation tests. - Responsive manual QA. - Keyboard
navigation and reduced-motion checks.

Never treat a client-side route guard as sufficient authorisation.

## 14. Development phases

### Phase 0 --- Repository and architecture reconnaissance

-   Inspect package manager, Next.js version, app structure, existing
    styling, and deployment setup.
-   Identify existing code worth retaining.
-   Report proposed architecture and any important unknowns.
-   Do not begin feature implementation until the project plan is
    approved.

### Phase 1 --- Frontend foundation and design system

-   Set up typography, colour tokens, spacing, shadows, borders, and
    reusable UI primitives.
-   Build the public header, mobile navigation, buttons, badges, cards,
    section wrappers, and footer.
-   Establish animation and reduced-motion conventions.
-   Use local mock data only.
-   No real OAuth, database, or storage integration in this phase unless
    explicitly requested.

### Phase 2 --- Public festival experience

-   Build homepage sections and event lineup using typed mock data.
-   Build event detail presentation and scrapbook/archive.
-   Build responsive pass/Box Office presentation.
-   Add interactions and animation.
-   Verify desktop and mobile.

### Phase 3 --- Admin UI prototype

-   Build dashboard, event list/editor, homepage editor, media manager,
    and settings UI.
-   Use mock data and clear loading/empty/error states.
-   Make forms usable and responsive.
-   Do not imply mock authentication is secure.

### Phase 4 --- Backend and persistence

-   Confirm database, ORM, storage, and deployment providers.
-   Implement schema and migrations.
-   Implement CRUD, media upload, publication workflow, and public read
    queries.
-   Add validation, audit fields, and cache invalidation.

### Phase 5 --- Google OAuth and admin security

-   Configure Google OAuth.
-   Add server-only allowlist.
-   Protect admin routes and every mutation.
-   Add denied-access and logout flows.
-   Test the complete authorisation matrix.

### Phase 6 --- Hardening and launch

-   Test build, lint, types, permissions, responsiveness, accessibility,
    performance, SEO, and image handling.
-   Verify production environment variables and OAuth redirect URLs.
-   Prepare a deployment checklist.
-   Do not deploy or connect paid services without approval.

## 15. How the coding agent should report progress

After each phase or meaningful task, report: 1. What was implemented. 2.
Files/components created or modified. 3. What was tested and the actual
result. 4. Known limitations or unfinished work. 5. Current completion
estimate for the agreed phase.

Keep reports concise and factual. Never report 100% completion when
tests, integrations, or acceptance criteria remain outstanding.

## 16. First task instruction

When this skill file is added to the repository, the first task is
**Phase 0 only**.

Inspect the repository and return: - Current framework/version and
package manager. - Existing app structure and design system. - Existing
useful components/assets. - Recommended architecture for public site and
admin CMS. - Authentication, database, and image-storage decisions that
require owner approval. - A phased implementation plan.

Do not start building the frontend until the owner explicitly approves
Phase 1.
