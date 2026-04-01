## ADDED Requirements

### Requirement: Markdown to HTML rendering
The system SHALL parse Markdown content using `marked.parse()` and render the resulting HTML into the preview panel via `dangerouslySetInnerHTML`. This serves as the baseline rendering mode for performance comparison.

#### Scenario: Markdown renders as formatted HTML
- **WHEN** render mode is "dom" and markdown content is set
- **THEN** the preview panel displays formatted HTML with proper heading levels, paragraphs, lists, and bold text

#### Scenario: Content updates trigger re-render
- **WHEN** markdown content changes while in DOM mode
- **THEN** the preview panel updates to reflect the new content in real-time

### Requirement: Resume-style CSS formatting
The system SHALL apply resume-appropriate CSS styling to the DOM-rendered HTML, including: serif fonts for headings, sans-serif for body, appropriate margins and line heights, and a paper-like background.

#### Scenario: Headings use serif font
- **WHEN** DOM mode renders a heading (h1, h2, h3)
- **THEN** headings display in Georgia or serif font with appropriate sizing

#### Scenario: Content has resume layout
- **WHEN** DOM mode renders the resume template
- **THEN** the output has clear visual hierarchy with sections separated by spacing, contact info at top, and a paper-white background

### Requirement: DOM render performance measurement
The system SHALL measure and report timing for DOM rendering, broken into: parse time (Markdown → HTML), and total render time (including DOM mutation and reflow).

#### Scenario: Metrics captured on each render
- **WHEN** a DOM render completes
- **THEN** `parseTime` and `totalTime` are recorded in milliseconds via `performance.now()`

#### Scenario: Metrics reported to store
- **WHEN** DOM render metrics are captured
- **THEN** they are added to the Zustand store's `samples.dom` array
