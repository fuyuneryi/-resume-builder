---
name: Resume Editor with Pretext Benchmark
status: active
created: 2026-03-31
schema: proposal
---

# Resume Editor with Pretext Benchmark

## Summary

Build a demo resume editing website with a left Markdown editor (CodeMirror) and right real-time preview panel. The primary purpose is to benchmark `@chenglou/pretext` Canvas rendering performance against standard DOM rendering via an A/B toggle. Built using Harness Engineering methodology (Planner → Generator → Evaluator).

## Motivation

Test whether `@chenglou/pretext`'s two-phase text measurement API (`prepare` + `layout`) provides measurable rendering performance gains over DOM-based HTML rendering for document-heavy UIs like resumes.

## Scope

### In Scope (Demo Phase)
- Split-pane layout: left editor, right preview
- CodeMirror 6 Markdown editor with pre-filled resume template
- DOM rendering mode (baseline) — Markdown → HTML via `marked`
- Canvas + Pretext rendering mode — Markdown → text measurement via `pretext` → Canvas 2D `fillText`
- A/B toggle to switch between modes with real-time performance metrics
- Zoom control (slider) on preview panel
- Performance metrics panel: render time, layout time, total time

### Out of Scope (Future)
- Multiple resume templates
- Natural language editing commands
- PDF export
- Backend / user accounts
- Drag-and-drop layout editing

## Technical Stack

| Layer | Choice | Rationale |
|-------|--------|-----------|
| Framework | React 18 + TypeScript | User preference |
| Build | Vite | Fast dev server, HMR |
| UI Library | shadcn/ui + Tailwind CSS | Zero runtime overhead, critical for perf benchmark |
| Editor | CodeMirror 6 + `@codemirror/lang-markdown` | Lightweight, extensible |
| Markdown Parse | `marked` | Fast, well-maintained |
| Text Measurement | `@chenglou/pretext` | The library being benchmarked |
| Canvas Rendering | Canvas 2D API | Direct `fillText` per line |
| State Management | Zustand | Minimal, performant |
| Perf Measurement | `performance.now()` + custom hooks | Sub-millisecond accuracy |

## Architecture Overview

```
┌──────────────────────────────────────────────────────────────┐
│  App                                                          │
│  ┌────────────────────────┬─────────────────────────────────┐│
│  │  EditorPanel           │  PreviewPanel                    ││
│  │  ┌──────────────────┐  │  ┌───────────────────────────┐  ││
│  │  │  CodeMirror 6    │  │  │  Mode Switch (A/B)        │  ││
│  │  │  Markdown Editor │  │  ├───────────────────────────┤  ││
│  │  │                  │  │  │  [DOM mode]               │  ││
│  │  │  - pre-filled    │──┼─▶│    Markdown → HTML        │  ││
│  │  │    resume content│  │  │    → dangerouslySetInner  │  ││
│  │  │                  │  │  │                           │  ││
│  │  │                  │  │  │  [Canvas mode]            │  ││
│  │  │                  │  │  │    Markdown → AST →       │  ││
│  │  │                  │  │  │    pretext.measure →      │  ││
│  │  │                  │  │  │    ctx.fillText           │  ││
│  │  └──────────────────┘  │  ├───────────────────────────┤  ││
│  │                        │  │  Zoom Slider               │  ││
│  │                        │  │  Perf Metrics Panel         │  ││
│  └────────────────────────┴──┴─────────────────────────────┘│
└──────────────────────────────────────────────────────────────┘
```

## Rendering Pipeline Comparison

### Mode A: DOM (Baseline)
```
Markdown text → marked.parse() → HTML string → dangerouslySetInnerHTML → Browser reflow/repaint
```

### Mode B: Canvas + Pretext
```
Markdown text → marked.lexer() → Token[]
  → For each text token:
      pretext.prepare(text, font)     // one-time measurement (~19ms/500 texts)
      pretext.layout(prepared, width, lineHeight)  // pure arithmetic (~0.0002ms/text)
  → Canvas ctx.fillText() per line
```

## Harness Engineering Execution Plan

### Agent Roles

| Role | Responsibility | Tool |
|------|---------------|------|
| **Planner** | Expand this proposal into full spec | Document generation |
| **Generator** | Build features per Sprint contract | Code writing (Vite, React, etc.) |
| **Evaluator** | QA each Sprint via browser testing | Playwright MCP |

### Sprint Breakdown

#### Sprint 1: Project Skeleton + Editor
- **Contract**: Vite + React + TS project initialized; CodeMirror editor renders pre-filled resume Markdown; left-right split layout
- **Done when**: Can type in editor, see Markdown text update

#### Sprint 2: DOM Rendering Mode
- **Contract**: Right panel renders Markdown as formatted HTML resume using `marked`; styled with resume-appropriate CSS
- **Done when**: Editor content changes → preview updates in real-time

#### Sprint 3: Canvas + Pretext Rendering
- **Contract**: Right panel renders same resume content via Canvas 2D using pretext text measurement; visual output matches DOM mode
- **Done when**: Canvas mode displays readable, structured resume matching DOM mode layout

#### Sprint 4: A/B Toggle + Performance Metrics
- **Contract**: Toggle button switches between DOM/Canvas; metrics panel shows render time, layout time per mode
- **Done when**: Switching modes shows different perf numbers; Canvas mode demonstrably different from DOM

#### Sprint 5: Zoom + Polish
- **Contract**: Zoom slider scales preview panel; responsive layout; edge cases handled
- **Done when**: Zoom works smoothly in both modes; no layout breakage

### Grading Criteria (Per Sprint)

| Dimension | 0 | 1 | 2 | 3 | 4 |
|-----------|---|---|---|---|---|
| Functionality | Broken | Barely works | Core works | Full contract met | Exceeds contract |
| Performance Accuracy | No metrics | Basic timing | Millisecond-level | Multi-sample avg | Statistically significant |
| Visual Fidelity | Unrecognizable | Basic layout | Clear structure | Precise spacing | Pixel-perfect |
| Code Quality | No structure | Basic components | Full TS types | Clean state mgmt | Extensible architecture |

**Pass threshold**: ≥ 3 on each dimension. Below 3 → feedback to Generator for fix loop.

## Design Language

Inspired by pretext's demo page aesthetic:
- Background: `#f5f1ea` (warm paper)
- Panel: `#fffdf8` (off-white)
- Text: `#201b18` (warm dark)
- Headings: Georgia / serif
- Body: system-ui / sans-serif

## Risks

1. **Canvas text rendering quality** — Canvas `fillText` may differ from DOM text rendering (subpixel AA, font hinting). Mitigation: accept minor visual differences, focus on performance comparison.
2. **Pretext measurement accuracy** — pretext measures in isolation; real DOM has additional layout costs. Mitigation: this is exactly what we're benchmarking.
3. **Markdown → Canvas mapping complexity** — Rich Markdown (lists, headers, bold) needs custom layout logic on Canvas. Mitigation: start with a subset (headers, paragraphs, lists, bold).

## Success Criteria

- [ ] Both rendering modes display the same resume content
- [ ] Performance metrics show measurable difference between DOM and Canvas modes
- [ ] A/B toggle works seamlessly
- [ ] Zoom control works for both modes
- [ ] Demo is presentable and self-explanatory
