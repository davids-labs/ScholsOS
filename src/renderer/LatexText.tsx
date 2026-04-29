import React from 'react'
import katex from 'katex'

type Segment =
  | { type: 'text'; value: string }
  | { type: 'math'; value: string; displayMode: boolean }

type Delimiter = {
  open: string
  close: string
  displayMode: boolean
}

const DELIMITERS: Delimiter[] = [
  { open: '$$', close: '$$', displayMode: true },
  { open: '\\[', close: '\\]', displayMode: true },
  { open: '\\(', close: '\\)', displayMode: false },
  { open: '$', close: '$', displayMode: false }
]

function isEscaped(input: string, index: number) {
  let slashCount = 0
  for (let cursor = index - 1; cursor >= 0 && input[cursor] === '\\'; cursor -= 1) {
    slashCount += 1
  }
  return slashCount % 2 === 1
}

function delimiterAt(input: string, index: number) {
  for (const delimiter of DELIMITERS) {
    if (!input.startsWith(delimiter.open, index)) continue
    if (delimiter.open.startsWith('$') && isEscaped(input, index)) continue
    if (delimiter.open === '$' && input[index + 1] === '$') continue
    return delimiter
  }
  return null
}

function findClosing(input: string, from: number, delimiter: Delimiter) {
  let cursor = from
  while (cursor < input.length) {
    const found = input.indexOf(delimiter.close, cursor)
    if (found === -1) return -1
    if (!delimiter.close.startsWith('$') || !isEscaped(input, found)) return found
    cursor = found + delimiter.close.length
  }
  return -1
}

function parseLatexText(input: string): Segment[] {
  const segments: Segment[] = []
  let cursor = 0
  let textStart = 0

  while (cursor < input.length) {
    const delimiter = delimiterAt(input, cursor)
    if (!delimiter) {
      cursor += 1
      continue
    }

    const contentStart = cursor + delimiter.open.length
    const contentEnd = findClosing(input, contentStart, delimiter)
    if (contentEnd === -1) {
      cursor += delimiter.open.length
      continue
    }

    if (cursor > textStart) {
      segments.push({ type: 'text', value: input.slice(textStart, cursor) })
    }

    segments.push({
      type: 'math',
      value: input.slice(contentStart, contentEnd),
      displayMode: delimiter.displayMode
    })

    cursor = contentEnd + delimiter.close.length
    textStart = cursor
  }

  if (textStart < input.length) {
    segments.push({ type: 'text', value: input.slice(textStart) })
  }

  return segments
}

function renderMath(value: string, displayMode: boolean) {
  return katex.renderToString(value, {
    displayMode,
    output: 'htmlAndMathml',
    strict: 'ignore',
    throwOnError: false,
    trust: false
  })
}

export const LatexText = React.memo(function LatexText({
  children,
  className,
  fallback = 'No text captured yet.'
}: {
  children?: string | null
  className?: string
  fallback?: string
}) {
  const content = String(children ?? '').trim()
  const segments = React.useMemo(() => parseLatexText(content), [content])

  if (!content) {
    return <span className={className}>{fallback}</span>
  }

  return (
    <span className={['latex-text', className].filter(Boolean).join(' ')}>
      {segments.map((segment, index) => {
        if (segment.type === 'text') {
          return <React.Fragment key={index}>{segment.value}</React.Fragment>
        }

        const html = renderMath(segment.value, segment.displayMode)
        return (
          <span
            key={index}
            className={segment.displayMode ? 'latex-display' : 'latex-inline'}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        )
      })}
    </span>
  )
})
