## 1. Project Scaffolding

- [x] 1.1 Initialize Vite + React 18 + TypeScript project via `npm create vite@latest`
- [x] 1.2 Install dependencies: `@chenglou/pretext`, `marked`, `zustand`, `@codemirror/view`, `@codemirror/state`, `@codemirror/lang-markdown`, `@codemirror/theme-one-dark`
- [x] 1.3 Install dev dependencies: `tailwindcss`, `@tailwindcss/vite`, `typescript`
- [x] 1.4 Configure Tailwind CSS with Vite plugin and warm-paper design tokens (background: `#f5f1ea`, panel: `#fffdf8`, ink: `#201b18`)
- [ ] 1.5 Initialize shadcn/ui with `npx shadcn@latest init` and add components: `button`, `card`, `slider`, `toggle-group`
- [ ] 1.6 Create Zustand store (`store.ts`) with slices: editor (markdownContent), preview (renderMode, zoom), perf (samples, addSample, getStats)

## 2. Editor Panel

- [ ] 2.1 Create `EditorPanel.tsx` — CodeMirror 6 wrapper component that reads/writes `markdownContent` from Zustand store
- [ ] 2.2 Configure CodeMirror extensions: `markdown()`, `oneDark` theme, `EditorView.updateListener` for onChange sync
- [ ] 2.3 Create `resume-template.ts` — pre-filled resume Markdown with sample data (name, contact, experience, education, skills)

## 3. App Layout

- [ ] 3.1 Create `App.tsx` — left-right split layout using flex, EditorPanel left, PreviewPanel right
- [ ] 3.2 Apply warm-paper design tokens to root layout: `#f5f1ea` background, panel backgrounds `#fffdf8`
- [ ] 3.3 Set initial state: load resume template into store, default renderMode='dom', zoom=1.0

## 4. DOM Renderer

- [ ] 4.1 Create `renderers/types.ts` — `Renderer` interface and `RenderMetrics` type (parseTime, layoutTime, paintTime, totalTime)
- [ ] 4.2 Create `renderers/dom-renderer.ts` — implements `Renderer.render()` using `marked.parse()` + `dangerouslySetInnerHTML`
- [ ] 4.3 Add resume-style CSS: Georgia serif headings, sans-serif body, section spacing, paper-white background on preview content
- [ ] 4.4 Measure and report DOM render metrics: wrap `marked.parse()` for parseTime, wrap DOM mutation for totalTime via `performance.now()`

## 5. Markdown Block Parser

- [ ] 5.1 Create `renderers/markdown-blocks.ts` — parse `marked.lexer()` tokens into `Block[]` (heading, paragraph, list)
- [ ] 5.2 Implement `TextSegment` extraction for inline bold (`**text**`) within paragraphs and list items
- [ ] 5.3 Handle edge cases: empty blocks, consecutive paragraphs, nested bold markers

## 6. Canvas + Pretext Renderer

- [ ] 6.1 Create `renderers/canvas-renderer.ts` — implements `Renderer` interface with Canvas 2D rendering
- [ ] 6.2 Implement `prepare()` phase: call `pretext.prepare(text, font)` for each block, cache `PreparedText` objects, invalidate on content change
- [ ] 6.3 Implement `layout()` phase: call `pretext.layout(prepared, width, lineHeight)` to get line breaks per block
- [ ] 6.4 Implement Canvas draw loop: iterate blocks, set font per block type (Georgia serif for headings, sans-serif for body), `ctx.fillText()` per line with correct y-offset
- [ ] 6.5 Implement list rendering: bullet markers (•) for unordered, number markers for ordered, with indentation
- [ ] 6.6 Implement bold rendering: detect bold `TextSegment`s, switch to bold font variant for those segments using `pretext.prepareWithSegments()` or separate `fillText` calls
- [ ] 6.7 Measure and report Canvas metrics: parseTime (lexer), layoutTime (pretext prepare+layout), paintTime (Canvas draw calls) via `performance.now()`
- [ ] 6.8 Implement `destroy()` — clean up Canvas element and prepared text cache

## 7. Preview Panel + Mode Switch

- [ ] 7.1 Create `PreviewPanel.tsx` — container that holds the active renderer, mode switch, zoom slider, and metrics panel
- [ ] 7.2 Create `ModeSwitch.tsx` — shadcn ToggleGroup switching between "DOM" and "Canvas", updates store `renderMode`
- [ ] 7.3 Implement renderer lifecycle: mount/unmount correct renderer on mode change, destroy previous renderer, pass container ref to new renderer

## 8. Performance Metrics Panel

- [ ] 8.1 Create `utils/perf.ts` — utility functions: moving average (last 50 samples), min, max, p95 computation
- [ ] 8.2 Create `PerfMetrics.tsx` — shadcn Card displaying current mode metrics: parse, layout, paint, total times with avg/min/max/p95
- [ ] 8.3 Add comparison row: when both modes have ≥1 sample, show average total time side-by-side with faster mode highlighted

## 9. Zoom Control

- [ ] 9.1 Create `ZoomSlider.tsx` — shadcn Slider (range 0.5–2.0, step 0.1, default 1.0), updates store `zoom`
- [ ] 9.2 Implement DOM mode zoom: CSS `transform: scale()` on preview content wrapper, `transform-origin: top left`
- [ ] 9.3 Implement Canvas mode zoom: recalculate effective canvas width, re-run `pretext.layout()` with new width, redraw
- [ ] 9.4 Ensure zoom triggers immediate render (no debounce) and persists across mode switches

## 10. Integration + Debounce

- [ ] 10.1 Add 150ms debounce on editor content changes before triggering re-render (use `useEffect` with `setTimeout` or `lodash.debounce`)
- [ ] 10.2 Ensure mode switch and zoom changes bypass debounce and render immediately
- [ ] 10.3 Verify both renderers handle empty content gracefully (no crashes, empty preview)
