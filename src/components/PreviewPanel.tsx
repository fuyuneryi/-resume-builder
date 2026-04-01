import { useEffect, useRef } from 'react'
import { useAppStore } from '@/store'
import { DomRenderer } from '@/renderers/dom-renderer'
import { CanvasRenderer } from '@/renderers/canvas-renderer'
import type { Renderer } from '@/renderers/types'
import { ModeSwitch } from './ModeSwitch'
import { ZoomSlider } from './ZoomSlider'
import { PerfMetrics } from './PerfMetrics'

export function PreviewPanel() {
  const containerRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const rendererRef = useRef<Renderer | null>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const mode = useAppStore((s) => s.renderMode)
  const markdownContent = useAppStore((s) => s.markdownContent)
  const zoom = useAppStore((s) => s.zoom)
  const addSample = useAppStore((s) => s.addSample)

  // Keep latest values in refs for use inside effects without extra deps
  const contentRef = useRef(markdownContent)
  contentRef.current = markdownContent
  const zoomRef = useRef(zoom)
  zoomRef.current = zoom
  const modeRef = useRef(mode)
  modeRef.current = mode
  const addSampleRef = useRef(addSample)
  addSampleRef.current = addSample

  const doRender = (overrideMode?: 'dom' | 'canvas') => {
    const r = rendererRef.current
    const c = containerRef.current
    if (!r || !c) return

    const scrollEl = scrollRef.current
    const width = scrollEl ? scrollEl.clientWidth / zoomRef.current : 600
    const metrics = r.render(contentRef.current, c, width)
    addSampleRef.current(overrideMode ?? modeRef.current, metrics)
  }

  // Create/destroy renderer on mode change
  useEffect(() => {
    rendererRef.current?.destroy()
    // Clear container
    if (containerRef.current) {
      containerRef.current.innerHTML = ''
    }
    rendererRef.current = mode === 'dom' ? new DomRenderer() : new CanvasRenderer()
    doRender(mode)
    return () => {
      rendererRef.current?.destroy()
      rendererRef.current = null
    }
  }, [mode]) // eslint-disable-line react-hooks/exhaustive-deps

  // Debounced render on content change
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => doRender(), 150)
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [markdownContent]) // eslint-disable-line react-hooks/exhaustive-deps

  // Immediate render on zoom change
  useEffect(() => {
    doRender()
  }, [zoom]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="h-full flex flex-col">
      {/* Controls */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-border bg-panel">
        <ModeSwitch />
        <ZoomSlider />
      </div>

      {/* Preview area */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-auto bg-page p-4"
      >
        <div
          className="origin-top-left"
          style={{ transform: `scale(${zoom})`, transformOrigin: 'top left' }}
        >
          <div
            ref={containerRef}
            className="bg-panel rounded-lg shadow-sm border border-border min-h-[200px]"
          />
        </div>
      </div>

      {/* Metrics */}
      <div className="border-t border-border p-2">
        <PerfMetrics />
      </div>
    </div>
  )
}
