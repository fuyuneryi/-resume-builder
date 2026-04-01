import { marked } from 'marked'

export interface TextSegment {
  text: string
  bold: boolean
  italic: boolean
}

export type Block =
  | { type: 'heading'; level: 1 | 2 | 3; segments: TextSegment[] }
  | { type: 'paragraph'; segments: TextSegment[] }
  | { type: 'list'; ordered: boolean; items: TextSegment[][] }
  | { type: 'hr' }

function extractSegments(text: string): TextSegment[] {
  const segments: TextSegment[] = []
  // Match bold (**text** or __text__) and italic (*text* or _text_)
  const regex = /(\*\*|__)(.*?)\1|(\*|_)(.*?)\3|([^*_]+)/g
  let match: RegExpExecArray | null

  while ((match = regex.exec(text)) !== null) {
    if (match[1]) {
      // Bold
      segments.push({ text: match[2], bold: true, italic: false })
    } else if (match[3] && match[3] === '*') {
      // Italic (single *)
      segments.push({ text: match[4], bold: false, italic: true })
    } else if (match[5]) {
      segments.push({ text: match[5], bold: false, italic: false })
    }
  }

  return segments.length > 0 ? segments : [{ text, bold: false, italic: false }]
}

export function parseBlocks(markdown: string): Block[] {
  const tokens = marked.lexer(markdown)
  const blocks: Block[] = []

  for (const token of tokens) {
    switch (token.type) {
      case 'heading': {
        const level = Math.min(token.depth, 3) as 1 | 2 | 3
        const segments = extractSegments(token.text)
        blocks.push({ type: 'heading', level, segments })
        break
      }
      case 'paragraph': {
        const text = token.tokens
          ?.map((t) => {
            if (t.type === 'text') return t.text
            if (t.type === 'strong') return `**${t.text}**`
            if (t.type === 'em') return `*${t.text}*`
            return t.raw
          })
          .join('') ?? token.text
        const segments = extractSegments(text)
        blocks.push({ type: 'paragraph', segments })
        break
      }
      case 'list': {
        const items = token.items.map((item) => {
          const text = item.tokens
            ?.map((t) => {
              if (t.type === 'text') {
                // item.text may contain sub-tokens
                const subText =
                  'tokens' in t
                    ? (t.tokens as { type: string; text: string; raw: string }[])
                        .map((st) => {
                          if (st.type === 'strong') return `**${st.text}**`
                          if (st.type === 'em') return `*${st.text}*`
                          return st.text
                        })
                        .join('')
                    : t.text
                return subText
              }
              if (t.type === 'strong') return `**${t.text}**`
              if (t.type === 'em') return `*${t.text}*`
              return t.raw ?? t.text
            })
            .join('') ?? item.text
          return extractSegments(text)
        })
        blocks.push({ type: 'list', ordered: token.ordered, items })
        break
      }
      case 'hr': {
        blocks.push({ type: 'hr' })
        break
      }
    }
  }

  return blocks
}
