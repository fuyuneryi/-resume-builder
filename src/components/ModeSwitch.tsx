import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useAppStore } from '@/store'

export function ModeSwitch() {
  const mode = useAppStore((s) => s.renderMode)
  const setMode = useAppStore((s) => s.setRenderMode)

  return (
    <ToggleGroup
      value={[mode]}
      onValueChange={(val) => {
        if (val.length > 0) {
          setMode(val[0] as 'dom' | 'canvas')
        }
      }}
      className="bg-white/50 rounded-lg border border-border"
    >
      <ToggleGroupItem value="dom" className="text-xs px-3 py-1">
        DOM
      </ToggleGroupItem>
      <ToggleGroupItem value="canvas" className="text-xs px-3 py-1">
        Canvas + Pretext
      </ToggleGroupItem>
    </ToggleGroup>
  )
}
