# Product Requirements Document
## WillBuilds.ai — Terminal-Inspired Portfolio UX Redesign

**Product:** WillBuilds.ai  
**Project Type:** Frontend UX/UI refactor and information architecture improvement  
**Primary Objective:** Improve usability, content discoverability, and visual consistency while preserving the website's existing terminal-inspired visual identity.  
**Target Audience:** Experienced full-stack engineer  
**Priority:** Medium–High  
**Implementation Approach:** Incremental refactor of the existing application; avoid a complete rewrite unless technically necessary.

---

# 1. Executive Summary

## 1.1 Project Overview

WillBuilds.ai is a personal portfolio and digital workspace showcasing software projects, AI experiments, technical explorations, and personal writing.

The existing website uses an old-school terminal-inspired aesthetic. This visual identity should remain a defining characteristic of the product.

The objective is to improve the website's information architecture, navigation, visual hierarchy, and interaction design without sacrificing its distinctive appearance.

The redesign should combine the visual language of a retro computer terminal with the usability and organizational clarity of a modern developer tool.

This is primarily a usability and presentation project, not a rebranding exercise.

## 1.2 Problem Statement

The current website's layout and organization are not as intuitive or visually cohesive as desired.

The redesign should address the following problems:

- Visitors may not immediately understand how the site's content is organized.
- Projects, experiments, and other content may compete for attention without a clear hierarchy.
- Navigation and interactive elements should communicate their purpose more clearly.
- Project listings should follow a consistent presentation pattern.
- The interface should remain usable on both desktop and mobile devices.
- The terminal aesthetic should feel intentional rather than cluttered or unnecessarily difficult to navigate.

These are design objectives to validate against the current implementation, not assumptions that every listed problem is necessarily present.

## 1.3 Product Vision

Create a minimal, terminal-inspired personal website that feels like exploring a well-organized developer workspace.

Visitors should be able to understand the site, discover relevant projects, and navigate between sections without needing familiarity with command-line interfaces.

The design should feel:

- Technical.
- Minimalist.
- Personal.
- Retro-inspired.
- Intuitive.
- Fast.
- Consistent.

### Core design principle

**The website should look like a terminal, but nobody should need to understand a terminal to use it.**

---

# 2. Goals and Non-Goals

## 2.1 Primary Goals

### G1. Improve information architecture

Organize the website into four primary content categories:

1. Projects
2. Lab
3. Notes
4. About

Each category must have a clearly defined purpose.

### G2. Improve navigation

Make it immediately apparent how visitors can navigate the site.

Use conventional clickable navigation controls styled to match the existing terminal aesthetic.

Command-line interactions may be supported as an optional enhancement, but they must not be required for normal navigation.

### G3. Improve project discoverability

Standardize project listings and individual project pages.

Make it easy for visitors to understand what a project does, its current status, its relevant technologies or domains, and where to explore it further.

### G4. Establish a consistent design system

Create reusable components and styling conventions to ensure that navigation, section headings, project entries, buttons, tags, and page layouts remain consistent.

### G5. Preserve the existing visual identity

Retain the existing terminal-inspired design language wherever practical.

Do not replace the site with a generic portfolio template or conventional corporate website aesthetic.

### G6. Improve responsive usability

Ensure the interface works across desktop, tablet, and mobile screen sizes without sacrificing readability or introducing unnecessary horizontal scrolling.

## 2.2 Secondary Goals

- Improve accessibility and keyboard navigation.
- Establish a maintainable structure for adding new projects.
- Support lightweight project filtering and search.
- Improve internal navigation between projects and content categories.
- Preserve existing search-engine visibility and important inbound links.
- Keep page loads and interactions lightweight.

## 2.3 Non-Goals

The following are outside the initial scope unless the engineer identifies a compelling technical reason to include them:

- Rebuilding the application from scratch.
- Changing the domain or brand identity.
- Replacing the existing technology stack.
- Introducing a database or CMS solely for this redesign.
- Building a full command-line emulator.
- Adding user accounts, authentication, or personalization.
- Introducing elaborate animations, CRT effects, scanlines, or heavy visual effects.
- Rewriting project content unnecessarily.
- Building a complex content management system.
- Reworking individual project applications that are linked from the portfolio.
- Adding a blog publishing platform if the existing content architecture can support Notes without one.

---

# 3. Preliminary Technical Audit

Before implementation, inspect the existing application.

The engineer should not assume that the current architecture matches the proposed structure.

## 3.1 Audit Requirements

Inspect and document:

- Frontend framework and version.
- Routing implementation.
- Styling system and existing design tokens.
- Current component architecture.
- Project and content data structures.
- Existing page inventory.
- Existing navigation behavior.
- Responsive layout behavior.
- Accessibility issues.
- Current build and deployment workflow.
- Analytics or existing measurement tools, if present.
- Existing SEO metadata and URL structure.
- External links and integrations.

## 3.2 Required Audit Deliverable

Produce a concise implementation plan identifying:

1. Existing components that can be reused.
2. Components requiring modification.
3. New components required.
4. Existing routes that should remain unchanged.
5. Content that needs recategorization.
6. Technical risks or architectural constraints.
7. The smallest practical set of changes that accomplishes the redesign.

The engineer should flag significant architectural issues before beginning a rewrite.

---

# 4. Information Architecture

## 4.1 Primary Navigation

The primary navigation should contain four destinations:

| Navigation Item | Proposed Route | Purpose |
|---|---|---|
| Projects | `/projects` | Completed and active software projects |
| Lab | `/lab` | Experiments, prototypes, and work in progress |
| Notes | `/notes` | Writing, technical insights, and lessons learned |
| About | `/about` | Personal background, skills, interests, and contact information |

The homepage should remain accessible through the site logo or a dedicated Home navigation item.

These routes are proposed defaults. If the existing application already uses meaningful URLs, preserve them when practical and implement redirects if routes must change.

## 4.2 Category Definitions

### Projects

Purpose: Showcase software and other tangible work.

Include:
- Completed applications.
- Published websites.
- Useful tools.
- Production-ready automations.
- Substantial projects that demonstrate technical ability.

Each project should have a consistent presentation and an accurate status.

### Lab

Purpose: Provide a home for exploration and experimentation.

Include:
- Prototypes.
- Experimental AI applications.
- Early-stage product ideas with working implementations.
- Technical proofs of concept.
- Projects that are not yet ready to be presented as completed work.

A project should not be considered unfinished merely because it is still evolving. Status should reflect actual functionality.

### Notes

Purpose: Present written content.

Include:
- Technical articles.
- Development lessons.
- Observations about software and AI.
- Project retrospectives.
- Other relevant writing.

Individual notes should have a consistent, readable article layout.

### About

Purpose: Explain who the site owner is and what they do.

Include:
- Short professional introduction.
- Relevant background and skills.
- Current interests or areas of exploration.
- Links to relevant professional profiles.
- Contact information or a clear contact action.

The page should remain concise and consistent with the rest of the site.

## 4.3 Content Categorization

Every content item should have one primary location.

Optional tags may identify secondary attributes such as technology, domain, or project type.

Avoid duplicating entire content records across categories.

Where an item legitimately belongs in more than one context, use a canonical content record and reference it from the relevant listings.

---

# 5. Visual Design Requirements

## 5.1 Preserve the Existing Aesthetic

The redesign should retain the site's recognizable terminal-inspired appearance.

Preserve existing visual elements that contribute positively to its identity, including applicable examples such as:

- Monospace typography.
- Dark backgrounds.
- Terminal prompts.
- Text-based dividers.
- Restrained accent colors.
- Command-line-inspired labels.
- Minimal decoration.

The engineer should first identify the visual elements that already work well rather than replacing them wholesale.

## 5.2 Visual Hierarchy

Create a clear distinction between:

1. Site navigation.
2. Page titles.
3. Section headings.
4. Primary content.
5. Supporting metadata.
6. Interactive controls.

Use font size, weight, spacing, and contrast to establish hierarchy.

Do not depend exclusively on color to distinguish elements.

## 5.3 Proposed Color System

Retain the current palette if it already supports readability and a coherent aesthetic.

Otherwise, establish a restrained palette using:

| Token | Intended Use |
|---|---|
| `--color-background` | Primary page background |
| `--color-surface` | Secondary surfaces or highlighted regions |
| `--color-text-primary` | Main readable content |
| `--color-text-secondary` | Supporting descriptions and metadata |
| `--color-accent` | Primary interactive elements and highlights |
| `--color-border` | Dividers and panel outlines |
| `--color-success` | Successful states |
| `--color-warning` | Warnings or attention states |
| `--color-error` | Errors and failed states |

Preferred direction: near-black or charcoal backgrounds, off-white primary text, muted secondary text, and one restrained accent such as terminal green or amber.

These are design guidelines, not a requirement to introduce a new palette if the current one is already effective.

## 5.4 Typography

Use a monospace typeface consistent with the existing brand.

Establish consistent styles for:

- Page headings.
- Section headings.
- Project names.
- Body text.
- Metadata.
- Tags.
- Navigation.
- Buttons.

Body text must remain comfortably readable. Avoid making all text small simply to imitate an old terminal.

Use a consistent line height and maintain adequate spacing between paragraphs and sections.

## 5.5 Spacing and Borders

Establish a reusable spacing scale.

Use:
- Consistent horizontal alignment.
- Predictable spacing between sections.
- Subtle dividers between project entries.
- Limited use of boxed containers.
- Clear separation between primary and supporting information.

Avoid placing a border around every element.

The design should feel like an organized terminal workspace, not a collection of nested boxes.

## 5.6 Motion and Effects

Animations must be optional enhancements rather than prerequisites for accessing content.

Requirements:
- No mandatory typing animation before content becomes available.
- No excessive glow effects.
- No continuous background animation.
- No unnecessary transitions that delay navigation.
- Respect the user's reduced-motion preference.

---

# 6. Homepage Requirements

## 6.1 Purpose

The homepage must communicate the site's identity, showcase selected work, and provide clear paths to the rest of the website.

## 6.2 Required Sections

### Section A: Header and Navigation

Display:
- Site identity: WillBuilds.ai.
- Primary navigation.
- Current navigation state where applicable.
- Optional lightweight terminal-inspired status indicator, if it fits the existing design.

The header should occupy minimal vertical space.

The site logo should link to the homepage.

Navigation elements must be genuine links or buttons with appropriate semantics.

### Section B: Introduction

Present a concise introduction.

Proposed content direction:

```text
$ whoami

Will
Software Engineer / AI Builder

I build useful software, experiment with AI, and turn
ideas into working products.
```

This text is illustrative and should be reconciled with the site's existing copy.

Requirements:
- Identify the site owner.
- Explain the general focus of the site.
- Remain concise.
- Avoid long autobiographical content on the homepage.

Optional primary actions:
- Explore Projects.
- Read Notes.

At least one clear route to the projects section must be visible without extensive scrolling.

### Section C: Featured Projects

Display a small selection of the most relevant projects.

Requirements:
- Use a list-first layout rather than oversized promotional cards.
- Display project names prominently.
- Include concise descriptions.
- Display relevant tags.
- Display project status when useful.
- Provide an obvious link to each project detail page or live destination.
- Include a link to view all projects.

Featured projects should be selected through an explicit data field or configuration rather than hard-coded separately into the presentation component.

If no projects are marked as featured, use a sensible fallback or omit the section gracefully.

### Section D: Recent Notes or Activity

Display recent writing or other meaningful updates.

Requirements:
- Show a small number of recent items.
- Display title and a concise summary or metadata.
- Link directly to the full content.
- Provide a link to all notes.

Do not display fabricated activity, placeholder dates, or static updates that imply ongoing maintenance when none has occurred.

If there is insufficient content, omit the section or use an appropriate alternative.

### Section E: Contact

Include a simple contact call to action.

The section should match the terminal-inspired design and make it easy to find the existing contact method.

Do not add a new form or backend service unless necessary.

### Section F: Footer

Include appropriate existing secondary links and copyright information.

Keep the footer compact.

---

# 7. Projects Page Requirements

## 7.1 Purpose

Create a single, organized destination for discovering the owner's software projects.

## 7.2 Page Structure

The page should contain:

1. Breadcrumb or page-context indicator.
2. Page title and short description.
3. Search field.
4. Category filters, if supported by the content volume.
5. Project count or equivalent results indicator.
6. Project list.
7. Empty-state messaging when appropriate.

## 7.3 Project Data Model

Where consistent with the current application architecture, use a normalized project object similar to:

```typescript
type ProjectStatus =
  | "live"
  | "in-development"
  | "experimental"
  | "archived";

type Project = {
  id: string;
  slug: string;
  title: string;
  description: string;
  longDescription?: string;
  status: ProjectStatus;
  featured?: boolean;
  category: string;
  tags: string[];
  technologies?: string[];
  thumbnail?: string;
  liveUrl?: string;
  sourceUrl?: string;
  createdAt?: string;
  updatedAt?: string;
};
```

This is a proposed schema, not a mandate to introduce TypeScript or replace the current data model.

Adapt the implementation to the existing stack.

Use a separate project category or taxonomy only where it improves organization.

Avoid duplicating information already represented by tags or status fields.

## 7.4 Project List Item

Each project entry must support:

- Project name.
- Short description.
- Relevant tags.
- Status, where applicable.
- Link to the project's detail page or destination.

Optional:
- Thumbnail.
- Last-updated date.
- Technology metadata.

Visual requirements:
- Clear separation between entries.
- Consistent alignment.
- Full-row highlighting on hover where appropriate.
- Obvious clickable elements.
- Adequate spacing for touch interaction.

The list should remain readable without images.

## 7.5 Search

Provide client-side search when the project dataset is small enough that server-side search is unnecessary.

Search must:
- Match project titles.
- Match descriptions.
- Match relevant tags.
- Update results without requiring a page reload.
- Ignore capitalization.
- Handle leading and trailing whitespace.
- Provide a clear way to reset the query.

When no results match, display an informative empty state and a way to clear the search.

## 7.6 Filtering

Where useful, support filtering by project type or domain.

Potential filter dimensions:
- Type: Web App, Tool, Automation, Experiment.
- Domain: AI, Education, Productivity, Outdoors.

These are examples, not mandatory taxonomy values.

Requirements:
- Filters must be derived from actual project data.
- Active filters must be visually identifiable.
- Multiple filters should have clearly defined behavior.
- Search and filters must work together.
- Provide an easy way to clear active filters.

Do not implement an elaborate filtering system if the current project inventory is too small to justify it.

---

# 8. Individual Project Page Requirements

## 8.1 Purpose

Present each project in a consistent format that explains its purpose, implementation, and current state.

## 8.2 Required Content

Where information is available, support the following fields:

- Project name.
- Short summary.
- Current status.
- Overview.
- Problem or motivation.
- Solution.
- Relevant technical details.
- Tags or technologies.
- Live demo link.
- Source repository link.
- Return navigation to the Projects or Lab listing.

Not every project needs every section.

The presentation should gracefully omit unavailable optional information rather than display empty headings or placeholder content.

## 8.3 Layout

Use a consistent page structure inspired by a README file or terminal directory.

For example:

```text
WILLBUILDS.AI / PROJECTS / PROJECT-NAME
────────────────────────────────────────────

PROJECT: Project Name
STATUS: Live

OVERVIEW
────────────────────────────────────────────
A concise explanation of the project.

PROBLEM
────────────────────────────────────────────
The problem the project addresses.

SOLUTION
────────────────────────────────────────────
How the project addresses that problem.

TECHNOLOGY
────────────────────────────────────────────
[ TECHNOLOGY ] [ DOMAIN ] [ PROJECT TYPE ]

PROJECT LINKS
────────────────────────────────────────────
[ LIVE DEMO ] [ SOURCE CODE ]

[ ← BACK TO PROJECTS ]
```

Use the actual project content and available links.

Where appropriate, support a screenshot, video, or live demo preview without allowing media to overwhelm the text.

---

# 9. Lab, Notes, and About Requirements

## 9.1 Lab

The Lab page should use a consistent list layout.

Each item may include:
- Title.
- Summary.
- Status.
- Tags.
- Link to a detail page or external destination.

Possible statuses:
- Exploring.
- Prototype.
- In Development.
- Paused.
- Archived.

Only use statuses that are meaningful for the actual content.

If the current application has a unified project model, Lab can use that model with a different category or collection rather than introducing an entirely separate implementation.

## 9.2 Notes

The Notes index should display:
- Title.
- Summary or excerpt.
- Publication date, when available.
- Relevant tags, when useful.
- Link to the full note.

Individual notes should use a readable article layout with consistent typography and spacing.

If the site already has a working content or blog system, reuse it.

Do not introduce a separate publishing platform solely for the redesign.

## 9.3 About

The About page should contain:
- A concise introduction.
- Relevant professional background.
- Skills and interests.
- Links to existing professional profiles.
- Contact information or a contact action.

Keep the visual presentation consistent with the rest of the website.

The About page should communicate the person behind the work without becoming a long, unstructured résumé.

---

# 10. Reusable Component Architecture

Implement the redesign using reusable components appropriate to the existing framework.

Suggested components:

| Component | Responsibility |
|---|---|
| `SiteHeader` | Site identity and primary navigation |
| `PrimaryNavigation` | Navigation links and active state |
| `TerminalSection` | Consistent section headings and separators |
| `Breadcrumbs` | Page context and back navigation |
| `ProjectList` | Collection of project entries |
| `ProjectListItem` | Standardized project presentation |
| `ProjectTag` | Category and metadata labels |
| `ProjectStatus` | Consistent status indicator |
| `ProjectFilters` | Search and filtering controls |
| `TerminalButton` | Consistent button and action styling |
| `SiteFooter` | Secondary navigation and contact links |

The final component structure should reflect the actual application.

Do not create unnecessary abstractions for components that are used only once and are unlikely to be reused.

## 10.1 Design Tokens

Where supported by the existing styling architecture, define reusable tokens for:
- Colors.
- Typography.
- Spacing.
- Borders.
- Content width.
- Breakpoints.
- Interactive states.

The goal is to make future visual adjustments possible without modifying many unrelated components.

---

# 11. Responsive Design Requirements

## 11.1 Desktop

On larger screens:
- Display primary navigation horizontally.
- Use a centered content container with a comfortable maximum width.
- Keep project names, descriptions, tags, and actions aligned where practical.
- Preserve generous spacing between major sections.
- Avoid excessive empty space or oversized typography.

## 11.2 Tablet

At intermediate widths:
- Allow project metadata and tags to wrap.
- Reduce horizontal padding where necessary.
- Prevent navigation from overlapping or becoming cramped.
- Maintain consistent visual hierarchy.

## 11.3 Mobile

On mobile:
- Use a compact navigation pattern appropriate to the existing site.
- Stack project information vertically where necessary.
- Allow tags to wrap naturally.
- Use adequately sized touch targets.
- Prevent decorative borders and terminal formatting from causing horizontal overflow.
- Ensure the main content remains readable at narrow viewport widths.

Do not attempt to reproduce fixed-width terminal windows on mobile.

Preserve the terminal visual language rather than the terminal's physical dimensions.

---

# 12. Accessibility Requirements

Accessibility is a core requirement, not a later enhancement.

The redesign should target WCAG 2.2 Level AA where applicable.

Requirements:
- Semantic HTML.
- Logical heading hierarchy.
- Keyboard-accessible navigation and controls.
- Visible focus indicators.
- Sufficient text contrast.
- Accessible names for interactive elements.
- Appropriate labels for search inputs.
- Clear distinction between links and buttons.
- No color-only communication of status.
- Reduced-motion support.
- Meaningful alternative text for informative images.
- Appropriate mobile touch-target sizing.

Use native HTML elements wherever possible rather than implementing custom interaction patterns unnecessarily.

---

# 13. Performance Requirements

The redesign should not introduce unnecessary dependencies or heavy frontend effects.

Requirements:
- Avoid large animation libraries unless already needed.
- Optimize project images and previews.
- Prevent unnecessary rerenders in search and filtering.
- Preserve efficient route loading.
- Avoid introducing a database for static content.
- Maintain or improve existing loading performance.
- Avoid layout shifts caused by images without defined dimensions.
- Preserve existing caching and deployment optimizations.

Measure performance against the current site where practical.

A reasonable target is a Lighthouse performance score of 90 or higher on representative pages under controlled test conditions, provided this is achievable without disproportionate effort.

Accessibility, SEO, and best practices should also be checked with appropriate tools, rather than treating one Lighthouse score as proof of quality.

---

# 14. SEO and URL Compatibility

Preserve existing search-engine visibility and inbound links.

Requirements:
- Retain existing URLs where practical.
- If URLs change, implement appropriate permanent redirects.
- Preserve meaningful page titles and descriptions.
- Ensure important pages are crawlable.
- Use canonical URLs where appropriate.
- Preserve relevant Open Graph metadata.
- Ensure images have suitable alternative text.
- Avoid creating duplicate indexable pages for filtered project combinations unless there is an explicit SEO reason.

Do not sacrifice existing discoverability for cleaner route names.

---

# 15. Data and Content Management

The site should be easy to maintain as new projects are added.

## 15.1 Source of Truth

Use the existing content source where practical.

If project data is currently embedded throughout multiple components, consolidate it into a maintainable structure.

Depending on the current stack, this may be:
- A TypeScript or JavaScript data file.
- Markdown or MDX content.
- An existing CMS.
- An existing database-backed model.

Do not introduce new infrastructure without a demonstrated need.

## 15.2 Adding a Project

Adding a new project should ideally require:
1. Creating or updating a project record.
2. Supplying its title and description.
3. Assigning its category, tags, and status.
4. Providing relevant links.
5. Optionally marking it as featured.

The project should then automatically appear in the appropriate listings.

Avoid maintaining separate hard-coded project lists for the homepage and Projects page.

---

# 16. Functional Acceptance Criteria

The redesign is considered functionally complete when the following conditions are satisfied.

### Navigation

- [ ] All primary navigation items lead to the correct destinations.
- [ ] The current section is clearly indicated.
- [ ] The site logo links to the homepage.
- [ ] Breadcrumbs or equivalent navigation are available where useful.
- [ ] Navigation works with a keyboard.
- [ ] Existing important routes remain functional.

### Homepage

- [ ] The introduction clearly identifies the site's purpose.
- [ ] Featured projects are rendered from the project's underlying data source.
- [ ] Each featured project has a working destination.
- [ ] The homepage provides a clear route to all projects.
- [ ] Recent notes or activity appear only when appropriate content exists.
- [ ] Contact information is easy to find.
- [ ] The layout is visually consistent with the rest of the site.

### Projects

- [ ] All intended projects appear in the correct category.
- [ ] Each project entry uses a consistent layout.
- [ ] Search returns relevant results.
- [ ] Search is case-insensitive.
- [ ] Filters update the results correctly.
- [ ] Search and filtering work together.
- [ ] Empty results display a useful message.
- [ ] Users can clear active filters.
- [ ] Project links work correctly.

### Individual Project Pages

- [ ] Available project information is presented consistently.
- [ ] Missing optional fields do not produce empty sections.
- [ ] External links are valid and clearly labeled.
- [ ] Users can return to the relevant listing.
- [ ] Existing project functionality is preserved.

### Responsive Behavior

- [ ] The site is usable at common desktop widths.
- [ ] The site is usable at tablet widths.
- [ ] The site is usable at mobile widths.
- [ ] No unintended horizontal overflow occurs.
- [ ] Navigation and controls remain usable on touch devices.

### Visual Consistency

- [ ] The terminal-inspired identity remains recognizable.
- [ ] Typography and spacing are consistent.
- [ ] Interactive elements have clear hover and focus states.
- [ ] Borders and accent colors are used consistently.
- [ ] The interface does not depend on decorative animation to communicate information.

### Quality and Compatibility

- [ ] Existing routes and important inbound links continue to work.
- [ ] No new critical accessibility regressions are introduced.
- [ ] No console errors or broken interactions remain.
- [ ] SEO metadata remains valid.
- [ ] The existing build and deployment workflow continues to function.

---

# 17. Implementation Plan

Implement in phases so the existing site remains functional throughout development.

## Phase 1: Audit and Design Decisions

Tasks:
- Inspect the existing site and codebase.
- Inventory pages and project content.
- Identify reusable components and styling conventions.
- Confirm the actual project taxonomy.
- Document existing routes and integrations.
- Identify the smallest practical refactor.

Deliverable: A concise technical implementation plan.

## Phase 2: Design System and Navigation

Tasks:
- Establish design tokens.
- Refine typography and spacing.
- Standardize terminal-inspired buttons and section headings.
- Implement or refactor the header and navigation.
- Establish responsive behavior.
- Verify keyboard interaction and focus states.

Deliverable: A consistent visual foundation.

## Phase 3: Homepage

Tasks:
- Implement the introductory section.
- Add the featured projects section.
- Add recent notes or activity when appropriate.
- Refine the contact section and footer.
- Ensure featured projects use the shared content source.

Deliverable: A clear, usable homepage.

## Phase 4: Projects and Project Details

Tasks:
- Standardize the project data structure.
- Implement the Projects index.
- Add search and appropriate filters.
- Standardize project entries.
- Refine individual project pages.
- Preserve existing project links and content.

Deliverable: A consistent project-discovery experience.

## Phase 5: Lab, Notes, and About

Tasks:
- Apply the shared design system.
- Organize existing content into the appropriate sections.
- Standardize listing and detail layouts.
- Verify navigation between sections.

Deliverable: A consistent experience across the site.

## Phase 6: Testing and Refinement

Tasks:
- Test desktop, tablet, and mobile layouts.
- Test keyboard navigation.
- Check accessibility and contrast.
- Verify search and filtering.
- Check routes and external links.
- Validate SEO metadata.
- Run the existing build and test suite.
- Compare performance against the original site.
- Fix regressions.

Deliverable: A tested, production-ready redesign.

---

# 18. Success Metrics

Where analytics are available, establish a baseline before making changes.

Evaluate the redesign using:

| Metric | Desired Outcome |
|---|---|
| Project discoverability | Visitors can reach the Projects page immediately |
| Navigation usability | Fewer navigation errors and clearer paths between sections |
| Project engagement | Increased interaction with project detail pages or demos |
| Contact discoverability | Visitors can easily locate the contact action |
| Mobile usability | No critical mobile layout or interaction issues |
| Accessibility | No new critical accessibility regressions |
| Performance | No meaningful performance degradation |
| Maintainability | New projects can be added without modifying multiple unrelated components |

Avoid interpreting changes in analytics without considering traffic volume and other factors.

The primary success criterion is a more intuitive, cohesive experience—not maximizing the number of animations, components, or features.

---

# 19. Engineering Constraints and Decision-Making

The engineer has discretion over implementation details, provided the product goals and acceptance criteria are met.

Specifically:

1. Preserve the existing framework and deployment architecture unless there is a compelling reason not to.
2. Reuse existing functionality where it is sound.
3. Avoid introducing dependencies without a clear benefit.
4. Do not create unnecessary backend infrastructure.
5. Preserve existing content and links unless a change is explicitly approved.
6. Prefer simple, maintainable solutions over elaborate abstractions.
7. Validate assumptions about the current website before making architectural changes.
8. Flag scope-expanding changes before implementing them.
9. Prioritize navigation, hierarchy, and content organization over decorative enhancements.
10. Keep the visual identity recognizable throughout the refactor.

If a proposed requirement conflicts with the existing architecture, choose the smallest practical adjustment that satisfies the intended user experience and document the trade-off.

---

# 20. Final Product Definition

The completed WillBuilds.ai website should feel like a thoughtfully organized digital workspace.

Visitors should immediately understand:
- Who the site belongs to.
- What kind of work it showcases.
- Where to find completed projects.
- Where to explore experiments.
- Where to read written content.
- How to learn more about the owner or make contact.

The terminal-inspired aesthetic should remain a defining feature, supported by restrained colors, monospace typography, clean separators, and subtle interaction details.

The website should not require users to learn terminal commands, decipher ambiguous navigation, or scroll through an unstructured collection of content.

The final result should be **minimal, distinctive, intuitive, responsive, and easy to maintain**.

The priority order is:

1. Information architecture.
2. Navigation clarity.
3. Project discoverability.
4. Visual hierarchy.
5. Responsive usability.
6. Accessibility.
7. Performance.
8. Decorative polish.

Build the simplest implementation that achieves these outcomes while preserving the site's existing character.