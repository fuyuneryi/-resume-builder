## ADDED Requirements

### Requirement: Canvas-based resume rendering with Pretext text measurement
The system SHALL render resume content onto an HTML5 Canvas element using the `@chenglou/pretext` library for text measurement and `ctx.fillText()` for drawing. The Canvas renderer SHALL produce visually comparable output to the DOM renderer.

#### Scenario: Canvas renders resume content
- **WHEN** render mode is "canvas" and markdown content is set
- **THEN** a Canvas element displays the resume with headings, paragraphs, lists, and bold text visibly differentiated

#### Scenario: Canvas matches DOM visual structure
- **WHEN** the same markdown content is rendered in both DOM and Canvas modes
- **THEN** the Canvas output shows the same heading hierarchy, paragraph structure, and list formatting as the DOM output (minor font rendering differences acceptable)

### Requirement: Two-phase rendering with Pretext
The system SHALL use pretext's `prepare()` API for one-time text measurement and `layout()` API for width-dependent line breaking. Prepared text SHALL be cached and only re-computed when markdown content changes, not on width changes.

#### Scenario: prepare() caches across renders
- **WHEN** the canvas width changes (e.g., zoom) but markdown content is unchanged
- **THEN** the renderer reuses cached `PreparedText` objects and only calls `layout()` with the new width

#### Scenario: Content change triggers re-prepare
- **WHEN** the markdown content changes
- **THEN** new `PreparedText` objects are created via `pretext.prepare()` for each text block

### Requirement: Markdown block-level layout engine
The system SHALL implement a layout engine that parses `marked.lexer()` tokens into a block model (headings, paragraphs, lists) and renders each block with appropriate font, size, spacing, and positioning on the Canvas.

#### Scenario: Headings rendered with correct font
- **WHEN** a heading token (h1, h2, h3) is encountered
- **THEN** it is rendered with Georgia/serif at sizes proportional to heading level (h1 largest, h3 smallest)

#### Scenario: Lists rendered with bullets/numbers
- **WHEN** a list token is encountered
- **THEN** unordered lists render with bullet markers and ordered lists render with number markers, each item on a new line with indentation

#### Scenario: Bold text segments
- **WHEN** inline bold Markdown (`**text**`) is encountered within a paragraph
- **THEN** the bold segment is rendered with a heavier font weight on the Canvas

### Requirement: Canvas render performance measurement
The system SHALL measure and report timing for Canvas rendering, broken into: parse time (Markdown → blocks), layout time (pretext prepare + layout), and paint time (Canvas draw calls).

#### Scenario: Three-phase metrics captured
- **WHEN** a Canvas render completes
- **THEN** `parseTime`, `layoutTime`, and `paintTime` are recorded in milliseconds via `performance.now()`

#### Scenario: Metrics reported to store
- **WHEN** Canvas render metrics are captured
- **THEN** they are added to the Zustand store's `samples.canvas` array
