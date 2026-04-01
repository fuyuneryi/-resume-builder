import { Slider } from '@/components/ui/slider'
import { useAppStore } from '@/store'

export function ZoomSlider() {
  const zoom = useAppStore((s) => s.zoom)
  const setZoom = useAppStore((s) => s.setZoom)

  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-muted-foreground w-8">50%</span>
      <Slider
        value={[zoom]}
        onValueChange={(v: number | number[]) => setZoom(Array.isArray(v) ? v[0] : v)}
        min={0.5}
        max={2.0}
        step={0.1}
        className="w-32"
      />
      <span className="text-xs text-muted-foreground w-8">200%</span>
      <span className="text-xs font-mono bg-muted px-2 py-0.5 rounded">
        {Math.round(zoom * 100)}%
      </span>
    </div>
  )
}
