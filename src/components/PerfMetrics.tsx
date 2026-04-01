import { useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useAppStore, computePerfStats, type PerfStats } from '@/store'

function MetricRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-4 text-xs">
      <span className="w-16 text-muted-foreground">{label}</span>
      <span className="font-mono">{value}</span>
    </div>
  )
}

export function PerfMetrics() {
  const mode = useAppStore((s) => s.renderMode)
  // Select individual arrays for stable references
  const domSamples = useAppStore((s) => s.samples.dom)
  const canvasSamples = useAppStore((s) => s.samples.canvas)

  const domStats = useMemo(() => {
    if (domSamples.length === 0) return null
    return computePerfStats('dom', { dom: domSamples, canvas: canvasSamples })
  }, [domSamples, canvasSamples])

  const canvasStats = useMemo(() => {
    if (canvasSamples.length === 0) return null
    return computePerfStats('canvas', { dom: domSamples, canvas: canvasSamples })
  }, [domSamples, canvasSamples])

  const currentStats = mode === 'dom' ? domStats : canvasStats

  return (
    <Card className="bg-white/50 backdrop-blur-sm border-border">
      <CardHeader className="py-2 px-3">
        <CardTitle className="text-xs font-medium flex items-center justify-between">
          <span>Performance Metrics</span>
          <span className="text-muted-foreground font-normal">
            {currentStats ? `${currentStats.count} samples` : 'No data'}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="py-2 px-3 space-y-1">
        {currentStats ? (
          <>
            <MetricRow label="Parse" value={`${currentStats.avg.parseTime.toFixed(3)}ms`} />
            <MetricRow label="Layout" value={`${currentStats.avg.layoutTime.toFixed(3)}ms`} />
            <MetricRow label="Paint" value={`${currentStats.avg.paintTime.toFixed(3)}ms`} />
            <MetricRow label="Total" value={`${currentStats.avg.totalTime.toFixed(3)}ms`} />
          </>
        ) : (
          <p className="text-xs text-muted-foreground">Type in editor to collect metrics</p>
        )}

        {domStats && canvasStats && (
          <div className="mt-2 pt-2 border-t border-border">
            <div className="text-xs font-medium mb-1">Comparison (avg total)</div>
            <ComparisonRow
              label="DOM"
              value={domStats.avg.totalTime}
              faster={domStats.avg.totalTime < canvasStats.avg.totalTime}
            />
            <ComparisonRow
              label="Canvas"
              value={canvasStats.avg.totalTime}
              faster={canvasStats.avg.totalTime < domStats.avg.totalTime}
            />
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function ComparisonRow({ label, value, faster }: { label: string; value: number; faster: boolean }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="w-16 text-muted-foreground">{label}</span>
      <span className={`font-mono ${faster ? 'text-green-600 font-bold' : 'text-muted-foreground'}`}>
        {value.toFixed(3)}ms
      </span>
      {faster && <span className="text-green-600 text-[10px]">FASTER</span>}
    </div>
  )
}
