import { marked } from 'marked'
import type { Renderer, RenderMetrics } from './types'

export class DomRenderer implements Renderer {
  private wrapper: HTMLDivElement | null = null

  render(content: string, container: HTMLElement, width: number): RenderMetrics {
    const t0 = performance.now()

    // Parse phase
    const t1 = performance.now()
    const html = marked.parse(content) as string
    const t2 = performance.now()
    const parseTime = t2 - t1

    // Layout + Paint phase
    if (!this.wrapper) {
      this.wrapper = document.createElement('div')
      this.wrapper.className = 'resume-dom-content'
      container.appendChild(this.wrapper)
    }

    this.wrapper.style.width = `${width}px`
    this.wrapper.innerHTML = html

    const t3 = performance.now()

    return {
      parseTime,
      layoutTime: 0, // DOM doesn't separate layout from paint
      paintTime: t3 - t2,
      totalTime: t3 - t0,
    }
  }

  destroy(): void {
    this.wrapper?.remove()
    this.wrapper = null
  }
}
