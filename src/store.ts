import { create } from 'zustand'

export type RenderMode = 'dom' | 'canvas'

export interface RenderMetrics {
  parseTime: number
  layoutTime: number
  paintTime: number
  totalTime: number
}

export interface PerfStats {
  avg: RenderMetrics
  min: RenderMetrics
  max: RenderMetrics
  p95: RenderMetrics
  count: number
}

const MAX_SAMPLES = 50

function computeStats(samples: RenderMetrics[]): PerfStats | null {
  if (samples.length === 0) return null

  const keys: (keyof RenderMetrics)[] = ['parseTime', 'layoutTime', 'paintTime', 'totalTime']
  const sorted: Record<keyof RenderMetrics, number[]> = {
    parseTime: [], layoutTime: [], paintTime: [], totalTime: [],
  }

  for (const s of samples) {
    for (const k of keys) {
      sorted[k].push(s[k])
    }
  }

  for (const k of keys) {
    sorted[k].sort((a, b) => a - b)
  }

  const avgOf = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length
  const p95Of = (arr: number[]) => arr[Math.floor(arr.length * 0.95)]

  const makeMetrics = (fn: (arr: number[]) => number): RenderMetrics => ({
    parseTime: fn(sorted.parseTime),
    layoutTime: fn(sorted.layoutTime),
    paintTime: fn(sorted.paintTime),
    totalTime: fn(sorted.totalTime),
  })

  return {
    avg: makeMetrics(avgOf),
    min: makeMetrics((arr) => arr[0]),
    max: makeMetrics((arr) => arr[arr.length - 1]),
    p95: makeMetrics(p95Of),
    count: samples.length,
  }
}

interface AppStore {
  markdownContent: string
  setMarkdownContent: (content: string) => void
  renderMode: RenderMode
  zoom: number
  setRenderMode: (mode: RenderMode) => void
  setZoom: (zoom: number) => void
  samples: Record<RenderMode, RenderMetrics[]>
  addSample: (mode: RenderMode, metrics: RenderMetrics) => void
}

export const useAppStore = create<AppStore>((set) => ({
  markdownContent: '',
  setMarkdownContent: (content) => set({ markdownContent: content }),
  renderMode: 'dom',
  zoom: 1.0,
  setRenderMode: (mode) => set({ renderMode: mode }),
  setZoom: (zoom) => set({ zoom }),
  samples: { dom: [], canvas: [] },
  addSample: (mode, metrics) =>
    set((state) => {
      const current = state.samples[mode]
      const updated = [...current, metrics].slice(-MAX_SAMPLES)
      return { samples: { ...state.samples, [mode]: updated } }
    }),
}))

// Standalone stats computation — use with useMemo in components
export function computePerfStats(mode: RenderMode, samples: Record<RenderMode, RenderMetrics[]>): PerfStats | null {
  return computeStats(samples[mode])
}
