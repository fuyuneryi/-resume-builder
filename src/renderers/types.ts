export interface RenderMetrics {
  parseTime: number
  layoutTime: number
  paintTime: number
  totalTime: number
}

export interface Renderer {
  render(content: string, container: HTMLElement, width: number): RenderMetrics
  destroy(): void
}
