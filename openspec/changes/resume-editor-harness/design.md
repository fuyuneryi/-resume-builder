---
schema: design
---

## Context

We are building a resume editor demo from scratch in an empty project directory. The primary purpose is benchmarking `@chenglou/pretext` text measurement library against standard DOM rendering for document-heavy UIs. There is no existing codebase — this is a greenfield project.

Key constraint: this is a **performance benchmark first**, resume editor second. Every architectural decision must preserve the ability to accurately measure and compare rendering performance between two pipelines.

The project uses Harness Engineering methodology: Planner → Generator → Evaluator in a GAN-style feedback loop with sprint contracts.

## Goals / Non-Goals

**Goals:**
- Accurate, reproducible performance comparison between DOM and Canvas+Pretext rendering
- Real-time preview that updates as user types in Markdown editor
- Self-explanatory demo that clearly shows performance differences
- Clean separation between rendering modes so neither pollutes the other's measurements
- Harness sprint structure that enables automated evaluation per sprint

**Non-Goals:**
- Production-grade resume editing (no save, no export, no templates)
- Natural language editing commands
- Backend infrastructure or user authentication
- Cross-browser optimization (Chrome is sufficient for benchmark)
- Pixel-perfect match between DOM and Canvas output (performance is the metric)

## Decisions

### D1: Rendering Mode Isolation via Strategy Pattern

**Decision**: Each rendering mode (DOM, Canvas+Pretext) implements a common `Renderer` interface. The preview panel delegates to the active renderer based on mode selection.

**Rationale**: Prevents cross-contamination of performance measurements. DOM mode should not trigger Canvas setup, and vice versa. The strategy pattern gives each renderer its own lifecycle.

**Interface**:
```typescript
interface Renderer {
  render(content: string, container: HTMLElement, width: number): RenderMetrics;
  destroy(): void;
}

interface RenderMetrics {
  parseTime: number;    // Markdown parsing time (ms)
  layoutTime: number;   // Text measurement / HTML generation time (ms)
  paintTime: number;    // DOM repaint or Canvas draw time (ms)
  totalTime: number;    // End-to-end (ms)
}
```

**Alternatives considered**:
- *Single component with if/else*: Tighter coupling, harder to measure independently
- *Separate routes*: Overkill, loses the instant toggle UX

### D2: Pre-rendered Canvas via Offscreen Measurement

**Decision**: Canvas renderer uses a two-phase approach matching pretext's API: `prepare()` is called once when content changes (cacheable), `layout()` is called on resize (pure arithmetic).

**Rationale**: This mirrors the real-world benefit of pretext — expensive measurement happens once, relayout on width change is near-free. We measure each phase separately to show where the gain comes from.

**Implementation**:
1. `marked.lexer()` → flat token list (headings, paragraphs, lists, bold)
2. For each text token: `pretext.prepare(text, font)` → cached `PreparedText`
3. On render: `pretext.layout(prepared, canvasWidth, lineHeight)` → line breaks
4. `ctx.fillText(line.text, x, y)` per line

**Font mapping**: Map Markdown heading levels to font sizes/weights. Use `pretext.prepare()` with the correct font string for each level.

**Alternatives considered**:
- *Canvas measureText() per word*: Defeats the purpose, this is the baseline we're beating
- *Pre-text + DOM hybrid*: Mixing concerns, pollutes benchmark

### D3: Performance Measurement via `performance.now()` with Multi-Sample Averaging

**Decision**: Each render call wraps its phases with `performance.now()`. We accumulate the last N samples (default: 50) and display moving average, min, max, and p95.

**Rationale**: Single measurements are noisy (GC pauses, JIT compilation). Multi-sample averaging gives statistically meaningful numbers. Showing distribution (min/max/p95) makes the comparison honest.

**Storage in Zustand**:
```typescript
interface PerfStore {
  domMetrics: MetricSample[];
  canvasMetrics: MetricSample[];
  addSample: (mode: 'dom' | 'canvas', metrics: RenderMetrics) => void;
  getStats: (mode: 'dom' | 'canvas') => PerfStats;
}
```

### D4: State Management — Minimal Zustand Store

**Decision**: Single Zustand store with three slices: editor state, preview state, perf state.

```typescript
interface AppStore {
  // Editor
  markdownContent: string;
  setMarkdownContent: (content: string) => void;

  // Preview
  renderMode: 'dom' | 'canvas';
  zoom: number; // 0.5 to 2.0
  setRenderMode: (mode: 'dom' | 'canvas') => void;
  setZoom: (zoom: number) => void;

  // Performance
  samples: Record<'dom' | 'canvas', RenderMetrics[]>;
  addSample: (mode: 'dom' | 'canvas', metrics: RenderMetrics) => void;
}
```

**Rationale**: Zustand is minimal, has no boilerplate, and won't interfere with rendering measurements. No async operations, no middleware complexity.

### D5: Component Tree

```
App
├── EditorPanel
│   └── CodeMirror (controlled via store)
├── PreviewPanel
│   ├── ModeSwitch (shadcn ToggleGroup)
│   ├── RenderContainer
│   │   ├── DomRenderer (when mode='dom')
│   │   └── CanvasRenderer (when mode='canvas')
│   ├── ZoomSlider (shadcn Slider)
│   └── PerfMetrics (shadcn Card)
└── (no shared layout components — keep it flat)
```

**Rationale**: Flat component tree minimizes React overhead from the performance measurements. No context providers, no HOCs, no render props that could add noise.

### D6: Canvas Markdown Layout Engine — Block-Level Only

**Decision**: For the Canvas renderer, implement a simplified block-level layout engine that handles: headings (h1-h3), paragraphs, unordered lists, ordered lists, and inline bold. No tables, no images, no code blocks in v1.

**Block model**:
```typescript
type Block =
  | { type: 'heading'; level: 1|2|3; text: string }
  | { type: 'paragraph'; segments: TextSegment[] }
  | { type: 'list'; ordered: boolean; items: TextSegment[][] };

interface TextSegment {
  text: string;
  bold: boolean;
}
```

**Rationale**: Resume templates primarily use headings, paragraphs, and lists. Supporting these covers 95% of resume content. Adding tables/images would significantly increase complexity without changing the benchmark result.

**Alternatives considered**:
- *Full Markdown AST support*: Overkill for a resume, delays the benchmark
- *Plain text only*: Loses the visual comparison with DOM mode

### D7: Debounced Rendering with Immediate Feedback

**Decision**: Editor input triggers rendering after a 150ms debounce, but mode switching and zoom changes render immediately.

**Rationale**: Typing generates rapid state changes — rendering on every keystroke would skew performance metrics (forcing GC, queuing microtasks). 150ms debounce is imperceptible to users but lets the browser settle between renders. Mode switch and zoom should feel instant since they're user-initiated discrete actions.

### D8: File Structure

```
src/
├── main.tsx                    # Entry point
├── App.tsx                     # Root layout
├── store.ts                    # Zustand store
├── components/
│   ├── EditorPanel.tsx         # CodeMirror wrapper
│   ├── PreviewPanel.tsx        # Preview container + controls
│   ├── ModeSwitch.tsx          # A/B toggle
│   ├── ZoomSlider.tsx          # Zoom control
│   └── PerfMetrics.tsx         # Performance display
├── renderers/
│   ├── types.ts                # Renderer interface
│   ├── dom-renderer.ts         # DOM mode implementation
│   ├── canvas-renderer.ts      # Canvas + Pretext mode
│   └── markdown-blocks.ts      # Markdown → Block[] parser
├── utils/
│   └── perf.ts                 # Performance measurement utilities
├── data/
│   └── resume-template.ts      # Pre-filled resume content
└── styles/
    └── globals.css             # Tailwind + base styles
```

**Rationale**: Separation of renderers into their own directory keeps the benchmark logic isolated. The `markdown-blocks.ts` module is shared between renderers but the actual rendering implementations are completely independent.

## Risks / Trade-offs

**[Canvas text quality]** → Canvas `fillText` uses different text rendering than DOM (no subpixel antialiasing in some browsers, different font hinting). This means visual output WILL differ slightly. Mitigation: document this as expected behavior, make the perf numbers the star of the demo, not visual fidelity.

**[Pretext `system-ui` warning]** → Pretext docs warn that `system-ui` is unsafe on macOS. Mitigation: use explicit font stacks (`"Segoe UI", "Helvetica Neue", sans-serif` on Windows; `Georgia, serif` for headings).

**[Canvas resize performance]** → Window resize triggers Canvas redraw. If pretext's `layout()` cache is not utilized properly, this could show misleadingly bad Canvas numbers. Mitigation: ensure `prepare()` results are cached across renders; only `layout()` reruns on width change.

**[Markdown parsing asymmetry]** → DOM mode uses `marked.parse()` (string → HTML), Canvas mode uses `marked.lexer()` (string → tokens). These have different parsing costs. Mitigation: measure parse time separately from render time so the comparison is fair — both modes show parse + render breakdown.

**[React reconciliation overhead]** → Both modes run inside React. React's virtual DOM diff adds overhead to both modes equally. Mitigation: this is a constant factor that cancels out in the A/B comparison. For Canvas mode, we can further isolate by using a ref-based imperative update path that bypasses React render cycle.

## Open Questions

- Should we add a "batch render" mode that renders 100 times and shows average, to amplify the performance difference? This would make the benchmark more dramatic but less realistic.
- Should the resume template include a photo/avatar? Canvas image rendering adds complexity but tests a different code path.
