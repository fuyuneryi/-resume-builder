import { prepare, prepareWithSegments, layoutWithLines, type PreparedTextWithSegments } from '@chenglou/pretext'
import type { Renderer, RenderMetrics } from './types'
import { parseBlocks, type Block, type TextSegment } from './markdown-blocks'

// Font definitions matching DOM mode CSS
const FONTS = {
  h1: 'bold 28px Georgia, "Times New Roman", serif',
  h2: '600 18px Georgia, "Times New Roman", serif',
  h3: '600 15px "Segoe UI", "Helvetica Neue", system-ui, sans-serif',
  body: '14px "Segoe UI", "Helvetica Neue", system-ui, sans-serif',
  bodyBold: 'bold 14px "Segoe UI", "Helvetica Neue", system-ui, sans-serif',
  bodyItalic: 'italic 14px "Segoe UI", "Helvetica Neue", system-ui, sans-serif',
  listItem: '14px "Segoe UI", "Helvetica Neue", system-ui, sans-serif',
} as const

const LINE_HEIGHTS = {
  h1: 36,
  h2: 28,
  h3: 24,
  body: 22,
  listItem: 22,
} as const

const PADDING = 40
const LIST_INDENT = 20

interface CachedBlock {
  block: Block
  prepared: PreparedTextWithSegments
  font: string
  lineHeight: number
}

export class CanvasRenderer implements Renderer {
  private canvas: HTMLCanvasElement | null = null
  private ctx: CanvasRenderingContext2D | null = null
  private cache: CachedBlock[] = []
  private lastContent = ''

  render(content: string, container: HTMLElement, width: number): RenderMetrics {
    const t0 = performance.now()

    // Parse phase
    const t1 = performance.now()
    const blocks = parseBlocks(content)
    const t2 = performance.now()
    const parseTime = t2 - t1

    // Prepare + Layout phase
    const innerWidth = width - PADDING * 2
    const prepared = this.prepareBlocks(blocks, content)
    const layoutResult = this.layoutBlocks(prepared, innerWidth)
    const t3 = performance.now()
    const layoutTime = t3 - t2

    // Paint phase
    const totalHeight = layoutResult.totalHeight + PADDING * 2
    this.ensureCanvas(container, width, totalHeight)
    this.paint(layoutResult.lines, width, totalHeight)
    const t4 = performance.now()
    const paintTime = t4 - t3

    return {
      parseTime,
      layoutTime,
      paintTime,
      totalTime: t4 - t0,
    }
  }

  private prepareBlocks(blocks: Block[], content: string): CachedBlock[] {
    // Only re-prepare if content changed
    if (content !== this.lastContent) {
      this.cache = blocks.map((block) => {
        const { font, lineHeight } = this.getBlockStyle(block)
        const text = this.getBlockText(block)
        const prepared = prepareWithSegments(text, font)
        return { block, prepared, font, lineHeight }
      })
      this.lastContent = content
    }
    return this.cache
  }

  private getBlockStyle(block: Block): { font: string; lineHeight: number } {
    switch (block.type) {
      case 'heading':
        if (block.level === 1) return { font: FONTS.h1, lineHeight: LINE_HEIGHTS.h1 }
        if (block.level === 2) return { font: FONTS.h2, lineHeight: LINE_HEIGHTS.h2 }
        return { font: FONTS.h3, lineHeight: LINE_HEIGHTS.h3 }
      case 'paragraph':
        return { font: FONTS.body, lineHeight: LINE_HEIGHTS.body }
      case 'list':
        return { font: FONTS.listItem, lineHeight: LINE_HEIGHTS.listItem }
      case 'hr':
        return { font: FONTS.body, lineHeight: 20 }
    }
  }

  private getBlockText(block: Block): string {
    switch (block.type) {
      case 'heading':
      case 'paragraph':
        return block.segments.map((s) => s.text).join('')
      case 'list':
        return block.items.map((segs) => segs.map((s) => s.text).join('')).join('\n')
      case 'hr':
        return ''
    }
  }

  private layoutBlocks(
    cached: CachedBlock[],
    innerWidth: number
  ): { lines: PaintLine[]; totalHeight: number } {
    const lines: PaintLine[] = []
    let y = PADDING

    for (const { block, prepared, font, lineHeight } of cached) {
      if (block.type === 'hr') {
        lines.push({ type: 'hr', y })
        y += 20
        continue
      }

      if (block.type === 'list') {
        const items = block.items
        // Layout all items as one text, split by newline
        const result = layoutWithLines(prepared, innerWidth - LIST_INDENT, lineHeight)
        let itemIndex = 0
        let lineInItem = 0

        for (const line of result.lines) {
          const prefix = lineInItem === 0
            ? (block.ordered ? `${itemIndex + 1}. ` : '• ')
            : '  '
          lines.push({
            type: 'text',
            text: line.text,
            x: PADDING + LIST_INDENT,
            y,
            font,
            lineHeight,
            prefix,
            bold: false,
          })
          y += lineHeight
          lineInItem++
          // Simple heuristic: newlines separate items
          if (line.text === '' || line.end.segmentIndex > 0) {
            // For now, advance item on each line with bullet logic
          }
        }
        // Actually, let me render list items individually for proper numbering
        // Redo with per-item layout
        lines.length = lines.length - result.lines.length
        y -= result.lines.length * lineHeight

        for (let i = 0; i < items.length; i++) {
          const itemText = items[i].map((s) => s.text).join('')
          if (!itemText) continue
          const itemPrepared = prepareWithSegments(itemText, font)
          const itemResult = layoutWithLines(itemPrepared, innerWidth - LIST_INDENT, lineHeight)

          for (let li = 0; li < itemResult.lines.length; li++) {
            const prefix = li === 0
              ? (block.ordered ? `${i + 1}. ` : '• ')
              : '   '
            const lineText = itemResult.lines[li].text
            // Check for bold segments in this line
            const hasBold = items[i].some((s) => s.bold)

            lines.push({
              type: 'text',
              text: lineText,
              x: PADDING + LIST_INDENT,
              y,
              font,
              lineHeight,
              prefix,
              bold: hasBold,
            })
            y += lineHeight
          }
        }
        y += 4 // spacing after list
        continue
      }

      // Heading or paragraph
      if (block.type === 'heading') {
        const spaceBefore = block.level === 1 ? 0 : block.level === 2 ? 20 : 12
        y += spaceBefore
      }

      const text = block.segments.map((s) => s.text).join('')
      if (!text) continue

      const result = layoutWithLines(prepared, innerWidth, lineHeight)
      const boldSegments = block.segments.filter((s) => s.bold)

      for (const line of result.lines) {
        lines.push({
          type: 'text',
          text: line.text,
          x: PADDING,
          y,
          font,
          lineHeight,
          prefix: '',
          bold: boldSegments.length > 0 && text === boldSegments.map((s) => s.text).join(''),
        })
        y += lineHeight
      }

      if (block.type === 'heading' && block.level === 2) {
        y += 4 // extra space after h2
      }
    }

    return { lines, totalHeight: y + PADDING }
  }

  private ensureCanvas(container: HTMLElement, width: number, height: number) {
    if (!this.canvas) {
      this.canvas = document.createElement('canvas')
      this.canvas.style.display = 'block'
      this.canvas.style.background = '#fffdf8'
      container.appendChild(this.canvas)
    }

    const dpr = window.devicePixelRatio || 1
    this.canvas.width = width * dpr
    this.canvas.height = height * dpr
    this.canvas.style.width = `${width}px`
    this.canvas.style.height = `${height}px`

    this.ctx = this.canvas.getContext('2d')!
    this.ctx.scale(dpr, dpr)
  }

  private paint(lines: PaintLine[], _width: number, _height: number) {
    const ctx = this.ctx!
    ctx.clearRect(0, 0, this.canvas!.width, this.canvas!.height)
    ctx.fillStyle = '#fffdf8'
    ctx.fillRect(0, 0, this.canvas!.width, this.canvas!.height)
    ctx.textBaseline = 'top'

    for (const line of lines) {
      if (line.type === 'hr') {
        ctx.strokeStyle = '#e5e4e7'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(PADDING, line.y)
        ctx.lineTo(this.canvas!.width / (window.devicePixelRatio || 1) - PADDING, line.y)
        ctx.stroke()
        continue
      }

      const font = line.bold
        ? line.font.replace(/^(\d+px)/, 'bold $1').replace(/^bold\s+bold\s+/, 'bold ')
        : line.font
      ctx.font = font
      ctx.fillStyle = '#201b18'

      let x = line.x
      if (line.prefix) {
        ctx.fillText(line.prefix, x, line.y)
        x += ctx.measureText(line.prefix).width
      }

      ctx.fillText(line.text, x, line.y)
    }
  }

  destroy(): void {
    this.canvas?.remove()
    this.canvas = null
    this.ctx = null
    this.cache = []
    this.lastContent = ''
  }
}

interface PaintLine {
  type: 'text' | 'hr'
  text?: string
  x?: number
  y: number
  font?: string
  lineHeight?: number
  prefix?: string
  bold?: boolean
}
