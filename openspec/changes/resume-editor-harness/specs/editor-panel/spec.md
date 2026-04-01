## ADDED Requirements

### Requirement: Markdown editor with pre-filled resume template
The system SHALL display a CodeMirror 6 editor on the left panel, pre-filled with a complete resume Markdown template on initial load. The template SHALL include realistic sample data (name, contact info, experience, education, skills).

#### Scenario: Initial load shows pre-filled resume
- **WHEN** the application loads
- **THEN** the CodeMirror editor displays a complete resume Markdown template with sample data including at minimum: a heading with name, contact info section, work experience section, education section, and skills section

#### Scenario: Editor supports Markdown syntax highlighting
- **WHEN** user types Markdown syntax (headings, bold, lists)
- **THEN** the editor applies syntax highlighting appropriate for Markdown

### Requirement: Real-time content synchronization
The system SHALL synchronize editor content to the Zustand store on every change, triggering a debounced (150ms) re-render of the preview panel.

#### Scenario: Typing updates store
- **WHEN** user types or deletes text in the editor
- **THEN** the Zustand store `markdownContent` is updated within 150ms

#### Scenario: Content propagated to preview
- **WHEN** the Zustand store `markdownContent` changes
- **THEN** the active renderer (DOM or Canvas) re-renders the preview with the new content

### Requirement: Split-pane layout
The system SHALL render a left-right split layout with the editor occupying the left half and the preview panel occupying the right half. The split SHALL be resizable via CSS flex layout.

#### Scenario: Layout renders on load
- **WHEN** the application loads
- **THEN** the page shows a left panel (editor) and right panel (preview) side by side

#### Scenario: Panels maintain ratio on resize
- **WHEN** the browser window is resized
- **THEN** both panels remain visible and the layout adjusts proportionally
