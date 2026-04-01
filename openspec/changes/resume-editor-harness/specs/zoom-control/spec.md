## ADDED Requirements

### Requirement: Zoom slider control
The system SHALL provide a zoom slider (range 50% to 200%, default 100%) that scales the preview panel content. The zoom SHALL apply CSS `transform: scale()` for DOM mode and Canvas width recalculation for Canvas mode.

#### Scenario: Zoom in DOM mode
- **WHEN** render mode is "dom" and user adjusts the zoom slider
- **THEN** the preview content scales via CSS transform without affecting layout of surrounding elements

#### Scenario: Zoom in Canvas mode
- **WHEN** render mode is "canvas" and user adjusts the zoom slider
- **THEN** the Canvas element is redrawn at the new effective width, with pretext `layout()` recalculated for the new width

#### Scenario: Zoom default is 100%
- **WHEN** the application loads
- **THEN** the zoom slider is set to 100% and content displays at natural size

#### Scenario: Zoom persists across mode switch
- **WHEN** user changes zoom level then switches render mode
- **THEN** the new mode applies the same zoom level

### Requirement: Zoom immediate rendering
Zoom changes SHALL render immediately (no debounce), unlike editor content changes which use 150ms debounce.

#### Scenario: Zoom renders without delay
- **WHEN** user moves the zoom slider
- **THEN** the preview updates on each slider movement without perceptible delay

#### Scenario: Zoom does not affect editor
- **WHEN** user adjusts the zoom slider
- **THEN** only the preview panel scales; the editor panel remains unchanged
