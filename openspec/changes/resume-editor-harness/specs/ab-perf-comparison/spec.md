## ADDED Requirements

### Requirement: Render mode toggle
The system SHALL provide a toggle control (shadcn/ui ToggleGroup) that switches the preview panel between DOM rendering mode and Canvas+Pretext rendering mode. Only one mode SHALL be active at a time.

#### Scenario: Switch from DOM to Canvas
- **WHEN** user selects "Canvas" mode while "DOM" mode is active
- **THEN** the DOM renderer is destroyed, the Canvas renderer initializes, and the preview displays Canvas-rendered content

#### Scenario: Switch from Canvas to DOM
- **WHEN** user selects "DOM" mode while "Canvas" mode is active
- **THEN** the Canvas renderer is destroyed, the DOM renderer initializes, and the preview displays HTML-rendered content

#### Scenario: Mode switch preserves content
- **WHEN** user switches render mode with existing markdown content
- **THEN** the same markdown content is rendered in the new mode without data loss

### Requirement: Performance metrics display
The system SHALL display a metrics panel showing render performance statistics for the currently active mode. Metrics SHALL include: parse time, layout time, paint time, and total time, each showing moving average (last 50 samples), min, max, and p95.

#### Scenario: Metrics panel shows current mode stats
- **WHEN** the metrics panel is visible
- **THEN** it displays the statistics for whichever render mode is currently active (DOM or Canvas)

#### Scenario: Stats update after each render
- **WHEN** a render completes in either mode
- **THEN** the metrics panel updates with the new sample included in the moving average

#### Scenario: Distribution statistics computed
- **WHEN** at least 5 samples exist for a mode
- **THEN** the panel displays min, max, average, and p95 values for each timing metric

### Requirement: Side-by-side metric comparison
The system SHALL provide a comparison view that shows key metrics (average total time) for both DOM and Canvas modes simultaneously, making the performance difference immediately visible.

#### Scenario: Both modes show comparison after switching
- **WHEN** user has rendered in both DOM and Canvas modes at least once
- **THEN** the metrics panel shows a comparison row with average total time for each mode, highlighting which is faster
